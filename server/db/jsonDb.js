// server/db/jsonDb.js
// Drop-in replacement for MySQL — stores all data in data.json
// Uses atomic write pattern so data survives crashes.

const fs   = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data.json');

// ── Initial schema ────────────────────────────────────────────────
const EMPTY = {
  users:               [],   // { id, full_name, email, password_hash, phone, role, tier, email_verified, phone_verified, created_at }
  email_verifications: [],   // { id, user_id, token, expires_at, used }
  phone_verifications: [],   // { id, phone, otp_code, expires_at, used, created_at }
  _nextId: { users: 1, email_verifications: 1, phone_verifications: 1 }
};

// ── Load / save ───────────────────────────────────────────────────
function load() {
  try {
    if (!fs.existsSync(DATA_FILE)) return JSON.parse(JSON.stringify(EMPTY));
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return JSON.parse(JSON.stringify(EMPTY));
  }
}

function save(data) {
  const tmp = DATA_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, DATA_FILE);
}

// ── Auto-increment helper ─────────────────────────────────────────
function nextId(data, table) {
  const id = data._nextId[table] || 1;
  data._nextId[table] = id + 1;
  return id;
}

// ── Public API ────────────────────────────────────────────────────
const db = {

  // ── Users ───────────────────────────────────────────────────────
  findUserByEmail(email) {
    return load().users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  },

  findUserByPhone(phone) {
    return load().users.find(u => u.phone === phone) || null;
  },

  findUserById(id) {
    return load().users.find(u => u.id === Number(id)) || null;
  },

  getAllUsers() {
    return [...load().users].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  createUser({ full_name, email, password_hash, phone, role = 'User',
               email_verified = 0, phone_verified = 0 }) {
    const data = load();
    const user = {
      id: nextId(data, 'users'),
      full_name,
      email,
      password_hash,
      phone,
      role,
      tier: 'standard',
      email_verified: email_verified ? 1 : 0,
      phone_verified:  phone_verified  ? 1 : 0,
      created_at: new Date().toISOString(),
    };
    data.users.push(user);
    save(data);
    return user;
  },

  updateUser(id, fields) {
    const data = load();
    const idx  = data.users.findIndex(u => u.id === Number(id));
    if (idx === -1) return null;
    data.users[idx] = { ...data.users[idx], ...fields };
    save(data);
    return data.users[idx];
  },

  deleteUser(id) {
    const data = load();
    const before = data.users.length;
    data.users = data.users.filter(u => u.id !== Number(id));
    save(data);
    return data.users.length < before;
  },

  // ── Email verifications ──────────────────────────────────────────
  createEmailToken(user_id, token) {
    const data = load();
    // Invalidate old unused tokens for this user
    data.email_verifications.forEach(ev => {
      if (ev.user_id === Number(user_id) && !ev.used) ev.used = 1;
    });
    const record = {
      id: nextId(data, 'email_verifications'),
      user_id: Number(user_id),
      token,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      used: 0,
    };
    data.email_verifications.push(record);
    save(data);
    return record;
  },

  findEmailToken(token) {
    const data = load();
    const now  = new Date();
    return data.email_verifications.find(
      ev => ev.token === token && !ev.used && new Date(ev.expires_at) > now
    ) || null;
  },

  markEmailTokenUsed(id) {
    const data = load();
    const ev   = data.email_verifications.find(e => e.id === Number(id));
    if (ev) { ev.used = 1; save(data); }
  },

  // ── Phone / OTP verifications ────────────────────────────────────
  createOtp(phone, otp_code) {
    const data = load();
    // Invalidate old OTPs for this phone
    data.phone_verifications.forEach(pv => {
      if (pv.phone === phone && !pv.used) pv.used = 1;
    });
    const record = {
      id: nextId(data, 'phone_verifications'),
      phone,
      otp_code,
      expires_at:  new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      used: 0,
      created_at: new Date().toISOString(),
    };
    data.phone_verifications.push(record);
    save(data);
    return record;
  },

  findOtp(phone, otp_code) {
    const data = load();
    const now  = new Date();
    // Most recent valid OTP for this phone
    return [...data.phone_verifications]
      .reverse()
      .find(pv =>
        pv.phone    === phone &&
        pv.otp_code === otp_code &&
        !pv.used &&
        new Date(pv.expires_at) > now
      ) || null;
  },

  markOtpUsed(id) {
    const data = load();
    const pv   = data.phone_verifications.find(p => p.id === Number(id));
    if (pv) { pv.used = 1; save(data); }
  },
};

module.exports = db;
