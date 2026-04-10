// server/routes/auth.js
// All MySQL queries replaced with jsonDb calls.
// Email verification: token is returned in API response (demo mode — no real email needed).
// Phone OTP: code is returned in API response (demo mode — no Twilio needed).

const router  = require('express').Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db      = require('../db/jsonDb');
const auth    = require('../middleware/authMiddleware');

const SECRET  = process.env.JWT_SECRET || 'quicksign-demo-secret';

// ── Role guard ────────────────────────────────────────────────────
const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role))
    return res.status(403).json({ error: 'Forbidden: insufficient role' });
  next();
};

// ── JWT helper ────────────────────────────────────────────────────
function issueToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, tier: user.tier, role: user.role },
    SECRET,
    { expiresIn: '7d' }
  );
}

// ── Safe user object (no password hash) ──────────────────────────
function safeUser(u) {
  const { password_hash, ...rest } = u;
  return rest;
}

// =================================================================
// PUBLIC ROUTES
// =================================================================

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  const { full_name, email, password, phone } = req.body;
  if (!full_name || !email || !password || !phone)
    return res.status(400).json({ error: 'All fields are required' });
  if (password.length < 8)
    return res.status(400).json({ error: 'Password must be at least 8 characters' });

  try {
    if (db.findUserByEmail(email))
      return res.status(409).json({ error: 'Email already registered' });
    if (db.findUserByPhone(phone))
      return res.status(409).json({ error: 'Phone number already in use' });

    const password_hash = await bcrypt.hash(password, 12);
    const user  = db.createUser({ full_name, email, password_hash, phone, role: 'User' });
    const token = uuidv4();
    db.createEmailToken(user.id, token);

    // DEMO MODE: return the verification token directly so no email needed
    res.status(201).json({
      message: 'Account created! For this demo, use the token below to verify your email.',
      demo_verify_token: token,
      email,
      phone,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/auth/resend-email-verification
router.post('/resend-email-verification', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  try {
    const user = db.findUserByEmail(email);
    if (!user) return res.status(404).json({ error: 'No account found with this email' });
    if (user.email_verified) return res.status(400).json({ error: 'Email already verified' });

    const token = uuidv4();
    db.createEmailToken(user.id, token);

    res.json({
      message: 'New verification token generated.',
      demo_verify_token: token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/auth/verify-auth-email?token=<uuid>
router.get('/verify-auth-email', async (req, res) => {
  const { token } = req.query;
  if (!token) return res.status(400).json({ error: 'Token is required' });

  try {
    const ev = db.findEmailToken(token);
    if (!ev) return res.status(400).json({ error: 'This link is invalid or has expired.' });

    const user = db.findUserById(ev.user_id);
    if (!user) return res.status(400).json({ error: 'User not found.' });
    if (user.email_verified) return res.status(400).json({ error: 'Email is already verified.' });

    db.markEmailTokenUsed(ev.id);
    db.updateUser(user.id, { email_verified: 1 });

    res.json({
      message: 'Email verified! Proceed to phone verification.',
      email: user.email,
      phone: user.phone,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/auth/check-email-verified
router.post('/check-email-verified', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  const user = db.findUserByEmail(email);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ verified: !!user.email_verified });
});

// PUT /api/auth/change-email
router.put('/change-email', async (req, res) => {
  const { oldEmail, newEmail } = req.body;
  if (!oldEmail || !newEmail) return res.status(400).json({ error: 'Both emails required' });
  try {
    if (db.findUserByEmail(newEmail))
      return res.status(409).json({ error: 'Email already in use.' });
    const user = db.findUserByEmail(oldEmail);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    db.updateUser(user.id, { email: newEmail, email_verified: 0 });
    const token = uuidv4();
    db.createEmailToken(user.id, token);

    res.json({ message: 'Email updated.', demo_verify_token: token });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/auth/change-phone
router.put('/change-phone', async (req, res) => {
  const { oldPhone, newPhone } = req.body;
  if (!oldPhone || !newPhone) return res.status(400).json({ error: 'Both phones required' });
  try {
    if (db.findUserByPhone(newPhone))
      return res.status(409).json({ error: 'Phone already in use.' });
    const user = db.findUserByPhone(oldPhone);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    db.updateUser(user.id, { phone: newPhone, phone_verified: 0 });
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    db.createOtp(newPhone, otp);

    res.json({ message: 'Phone updated.', demo_otp: otp });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/auth/send-otp
router.post('/send-otp', async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone is required' });

  try {
    const user = db.findUserByPhone(phone);
    if (!user) return res.status(404).json({ error: 'No account with this phone number' });

    if (user.role === 'User' && !user.email_verified)
      return res.status(403).json({
        error: 'Please verify your email before verifying your phone.',
        needsEmailVerification: true,
      });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    db.createOtp(phone, otp);

    // DEMO MODE: return OTP in response
    res.json({ message: 'OTP sent', demo_otp: otp });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) return res.status(400).json({ error: 'Phone and OTP required' });

  try {
    const pv = db.findOtp(phone, otp);
    if (!pv) return res.status(400).json({ error: 'Invalid or expired OTP' });

    db.markOtpUsed(pv.id);
    db.updateUser(db.findUserByPhone(phone).id, { phone_verified: 1 });

    const user = db.findUserByPhone(phone);
    res.json({ token: issueToken(user), user: safeUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/auth/user-status
router.get('/user-status', (req, res) => {
  const { email, phone } = req.query;
  const user = email ? db.findUserByEmail(email) : db.findUserByPhone(phone);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ email_verified: user.email_verified, phone_verified: user.phone_verified });
});

// POST /api/auth/signin
router.post('/signin', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email and password required' });

  try {
    const user = db.findUserByEmail(email);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    if (user.role === 'User') {
      if (!user.email_verified)
        return res.status(403).json({
          error: 'Please verify your email address.',
          email: user.email,
          needsEmailVerification: true,
        });
      if (!user.phone_verified)
        return res.status(403).json({
          error: 'Phone not verified',
          phone: user.phone,
          needsVerification: true,
        });
    }

    res.json({ token: issueToken(user), user: safeUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// =================================================================
// PROTECTED ROUTES
// =================================================================

// GET /api/auth/me
router.get('/me', auth, (req, res) => {
  const user = db.findUserById(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(safeUser(user));
});

// PUT /api/auth/profile
router.put('/profile', auth, (req, res) => {
  const { full_name } = req.body;
  if (!full_name) return res.status(400).json({ error: 'full_name is required' });
  const user = db.updateUser(req.user.id, { full_name });
  res.json({ message: 'Profile updated', user: safeUser(user) });
});

// DELETE /api/auth/account
router.delete('/account', auth, (req, res) => {
  db.deleteUser(req.user.id);
  res.json({ message: 'Account deleted' });
});

// =================================================================
// ADMIN ROUTES
// =================================================================

// POST /api/auth/admin/create-account
router.post('/admin/create-account', auth, requireRole('Admin'), async (req, res) => {
  const { full_name, email, password, phone, role } = req.body;
  if (!full_name || !email || !password || !phone || !role)
    return res.status(400).json({ error: 'All fields are required' });
  if (!['Employee', 'Admin'].includes(role))
    return res.status(400).json({ error: 'Role must be Employee or Admin' });
  if (password.length < 8)
    return res.status(400).json({ error: 'Password must be at least 8 characters' });

  try {
    if (db.findUserByEmail(email))
      return res.status(409).json({ error: 'Email already registered' });
    if (db.findUserByPhone(phone))
      return res.status(409).json({ error: 'Phone number already in use' });

    const password_hash = await bcrypt.hash(password, 12);
    const user = db.createUser({
      full_name, email, password_hash, phone, role,
      email_verified: 1, phone_verified: 1,
    });
    res.status(201).json({ message: `${role} account created successfully`, user: safeUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/auth/admin/users
router.get('/admin/users', auth, requireRole('Admin'), (req, res) => {
  res.json(db.getAllUsers().map(safeUser));
});

// DELETE /api/auth/admin/users/:id
router.delete('/admin/users/:id', auth, requireRole('Admin'), (req, res) => {
  const targetId = Number(req.params.id);
  if (targetId === req.user.id)
    return res.status(400).json({ error: 'Cannot delete your own account via this endpoint' });
  const user = db.findUserById(targetId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  db.deleteUser(targetId);
  res.json({ message: 'User deleted' });
});

module.exports = router;
