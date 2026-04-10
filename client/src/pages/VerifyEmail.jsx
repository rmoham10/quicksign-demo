import { useRef, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../api/axios';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { BASE_CSS } from '../components/styles';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const { state }      = useLocation();
  const navigate       = useNavigate();

  const token      = searchParams.get('token');
  const email      = state?.email;
  const phone      = state?.phone;
  const demoToken  = state?.demoToken;

  const [status,    setStatus]    = useState('idle');
  const [message,   setMessage]   = useState('');
  const [resendMsg, setResendMsg] = useState('');
  const [resendErr, setResendErr] = useState('');
  const [resendLoading, setResendLoading] = useState(false);
  const [newDemo,   setNewDemo]   = useState('');
  const [stepStatus, setStepStatus] = useState({ email: 'pending', phone: 'pending' });
  const [cooldown,  setCooldown]  = useState(0);
  const hasRun = useRef(false);

  // Cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown(p => Math.max(0, p - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  // Auto-verify when token is in URL
  useEffect(() => {
    if (!token || hasRun.current) return;
    hasRun.current = true;
    setStatus('loading');

    api.get(`/auth/verify-auth-email?token=${token}`)
      .then(async res => {
        setStatus('success');
        setMessage(res.data.message);
        setStepStatus(p => ({ ...p, email: 'done' }));
        const userPhone = phone || res.data.phone;
        if (userPhone) {
          try {
            const otpRes = await api.post('/auth/send-otp', { phone: userPhone });
            // Show demo OTP briefly then redirect
            if (otpRes.data.demo_otp) {
              setMessage(`Email verified! Demo OTP for phone: ${otpRes.data.demo_otp}`);
            }
          } catch {}
          setTimeout(() => navigate('/verify-phone', { state: { phone: userPhone } }), 2000);
        } else {
          setTimeout(() => navigate('/signin'), 2000);
        }
      })
      .catch(err => {
        setStatus('error');
        setMessage(err.response?.data?.error || 'Link invalid or expired.');
      });
  }, [token]);

  const handleResend = async () => {
    if (cooldown > 0 || !email) return;
    setResendMsg(''); setResendErr(''); setResendLoading(true);
    try {
      const res = await api.post('/auth/resend-email-verification', { email });
      setNewDemo(res.data.demo_verify_token || '');
      setResendMsg('New token generated!');
      setCooldown(60);
    } catch (err) {
      setResendErr(err.response?.data?.error || 'Could not resend.');
    } finally { setResendLoading(false); }
  };

  const steps = [
    { key: 'email',     label: 'Verify email — use the token below' },
    { key: 'phone',     label: 'Verify phone — enter the SMS code' },
    { key: 'dashboard', label: "You're in — access your dashboard" },
  ];

  const tokenToShow = newDemo || demoToken;

  return (
    <>
      <Header variant="verify" />
      <div className="qs-bg">
        <div className="qs-center">
          <div className="qs-card qs-card-md" style={{ textAlign: 'center' }}>

            {/* ── Token callback mode ── */}
            {token ? (
              <>
                {status === 'loading' && (
                  <><div className="spinner-wrap"><div className="spinner" /></div>
                    <h2 className="qs-title">Verifying your email…</h2>
                    <p className="ve-sub">Just a moment, please.</p>
                  </>
                )}
                {status === 'success' && (
                  <><div className="icon-circle ok">✓</div>
                    <h2 className="qs-title">Email verified!</h2>
                    <p className="ve-sub">{message}</p>
                    <p className="ve-sub" style={{ fontSize:12, color:'#aaa' }}>Redirecting…</p>
                  </>
                )}
                {status === 'error' && (
                  <><div className="icon-circle err">✕</div>
                    <h2 className="qs-title">Verification failed</h2>
                    <p className="ve-sub">{message}</p>
                    <Link to="/signup" className="qs-btn" style={{ display:'block', marginTop:12, textDecoration:'none', textAlign:'center', padding:'12px' }}>
                      Back to Sign Up
                    </Link>
                  </>
                )}
              </>
            ) : (
              <>
                {/* ── Awaiting verification mode ── */}
                <div style={{ fontSize: 52, marginBottom: 14 }}>✉️</div>
                <h2 className="qs-title">Check your email</h2>
                <p className="ve-sub">
                  We sent a verification link to <strong>{email || 'your email'}</strong>.
                </p>

                {/* Demo token box — most important for demo */}
                {tokenToShow && (
                  <div className="qs-demo-box" style={{ marginBottom: 20 }}>
                    <strong>🔑 Demo Mode — click the link below to verify:</strong>
                    <a
                      href={`/verify-email?token=${tokenToShow}`}
                      style={{ color:'#ffd97d', display:'block', marginTop:6, wordBreak:'break-all' }}
                    >
                      /verify-email?token={tokenToShow}
                    </a>
                    <p style={{ marginTop:8, fontSize:12, color:'rgba(255,255,255,0.6)' }}>
                      (In production this would arrive by email)
                    </p>
                  </div>
                )}

                {/* Steps tracker */}
                <div className="ve-steps">
                  {steps.map((s, i) => (
                    <div className="ve-step" key={s.key}>
                      <div className={`ve-dot ${stepStatus[s.key] === 'done' ? 'done' : ''}`}>
                        {stepStatus[s.key] === 'done' ? '✓' : s.key === 'dashboard' ? '…' : i + 1}
                      </div>
                      <span>{stepStatus[s.key] === 'done'
                        ? s.key === 'email' ? 'Email verified ✅' : 'Phone verified ✅'
                        : s.label}</span>
                    </div>
                  ))}
                </div>

                <hr className="ve-hr" />
                <p style={{ fontSize:13, color:'#ccc', marginBottom:10 }}>Didn't receive it?</p>
                {resendMsg && <p style={{ color:'#6ee7b7', fontSize:13, marginBottom:8 }}>{resendMsg}</p>}
                {resendErr && <p style={{ color:'#fca5a5', fontSize:13, marginBottom:8 }}>{resendErr}</p>}
                <button className="qs-btn" onClick={handleResend}
                  disabled={resendLoading || cooldown > 0 || !email}>
                  {resendLoading ? 'Generating…' : cooldown > 0 ? `Wait ${cooldown}s` : 'Resend / New token'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      <Footer variant="full" />
      <style>{`
        ${BASE_CSS}
        .ve-sub { color:#fff; font-size:14px; margin-bottom:14px; line-height:1.5; }
        .ve-steps { text-align:left; background:rgba(255,255,255,0.1); border-radius:12px; padding:14px 18px; margin-bottom:20px; display:flex; flex-direction:column; gap:10px; }
        .ve-step  { display:flex; align-items:center; gap:12px; }
        .ve-dot   { width:26px; height:26px; border-radius:50%; background:#534AB7; color:#fff; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; flex-shrink:0; }
        .ve-dot.done { background:#16a34a; }
        .ve-step span { font-size:13px; color:#fff; }
        .ve-hr { border:none; border-top:1px solid rgba(255,255,255,0.2); margin:0 0 16px; }
        .icon-circle { width:56px; height:56px; border-radius:50%; font-size:24px; font-weight:700; display:flex; align-items:center; justify-content:center; margin:0 auto 14px; }
        .icon-circle.ok  { background:#d1fae5; color:#10b981; }
        .icon-circle.err { background:#fee2e2; color:#ef4444; }
        .spinner-wrap { display:flex; justify-content:center; margin-bottom:18px; }
        .spinner { width:40px; height:40px; border:3px solid rgba(255,255,255,0.2); border-top:3px solid #fff; border-radius:50%; animation:spin 0.8s linear infinite; }
        @keyframes spin { to { transform:rotate(360deg); } }
        @media (max-width:640px){ .qs-center { padding:90px 16px 32px; } }
      `}</style>
    </>
  );
}
