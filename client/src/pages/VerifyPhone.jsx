import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { BASE_CSS } from '../components/styles';

export default function VerifyPhone() {
  const { state }  = useLocation();
  const phone      = state?.phone;
  const navigate   = useNavigate();

  const [digits,   setDigits]   = useState(['','','','','','']);
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const [demoOtp,  setDemoOtp]  = useState(state?.demoOtp || '');
  const [resendMsg,setResendMsg]= useState('');
  const [cooldown, setCooldown] = useState(30);
  const [timeLeft, setTimeLeft] = useState(300);
  const [verified, setVerified] = useState(false);
  const refs = useRef([]);

  // Fetch OTP if we don't have it yet (page loaded fresh)
  useEffect(() => {
    if (!demoOtp && phone) {
      api.post('/auth/send-otp', { phone })
        .then(r => { if (r.data.demo_otp) setDemoOtp(r.data.demo_otp); })
        .catch(() => {});
    }
  }, []);

  // OTP expiry timer
  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = setInterval(() => setTimeLeft(p => p - 1), 1000);
    return () => clearInterval(t);
  }, [timeLeft]);

  // Resend cooldown
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown(p => Math.max(0, p - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const fmt = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  const handleChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...digits]; next[i] = val; setDigits(next);
    if (val && i < 5) refs.current[i+1]?.focus();
  };
  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i-1]?.focus();
  };

  const handleVerify = async () => {
    const otp = digits.join('');
    if (otp.length < 6) return setError('Enter all 6 digits');
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/auth/verify-otp', { phone, otp });
      localStorage.setItem('quicksign_token', data.token);
      localStorage.setItem('quicksign_user',  JSON.stringify(data.user));
      setVerified(true);
      setTimeout(() => {
        const role = data.user?.role;
        if (role === 'Admin')    navigate('/admin-dashboard');
        else if (role === 'Employee') navigate('/employee-dashboard');
        else navigate('/dashboard');
      }, 1200);
    } catch (err) {
      setError(err.response?.data?.error || 'Verification failed');
    } finally { setLoading(false); }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    try {
      const res = await api.post('/auth/send-otp', { phone });
      if (res.data.demo_otp) setDemoOtp(res.data.demo_otp);
      setResendMsg('New code sent!');
      setCooldown(45); setTimeLeft(300);
      setTimeout(() => setResendMsg(''), 3000);
    } catch (err) { setError(err.response?.data?.error || 'Could not resend'); }
  };

  return (
    <>
      <Header variant="logo-only" />
      <div className="qs-bg">
        <div className="qs-center">
          <div className="qs-card" style={{ textAlign: 'center' }}>
            {verified ? (
              <><div className="icon-ok">✓</div><h2 className="qs-title">Verified!</h2><p style={{color:'#fff'}}>Redirecting…</p></>
            ) : (
              <>
                <h2 className="qs-title">Verify your phone</h2>
                <p className="vp-sub">We sent a 6-digit code to <strong>{phone}</strong></p>

                {/* Demo OTP prominently shown */}
                {demoOtp && (
                  <div className="qs-demo-box" style={{ marginBottom: 20 }}>
                    <strong>📱 Demo OTP Code:</strong>
                    <span style={{ fontSize: 26, letterSpacing: 8, display:'block', marginTop:4, color:'#ffd97d' }}>
                      {demoOtp}
                    </span>
                    <p style={{ fontSize:11, marginTop:4, color:'rgba(255,255,255,0.6)' }}>
                      (In production this arrives by SMS)
                    </p>
                  </div>
                )}

                {/* Steps */}
                <div className="vp-steps">
                  {[
                    { label: 'Email verified ✅', done: true },
                    { label: 'Verify phone',      done: false },
                  ].map((s,i) => (
                    <div className="vp-step" key={i}>
                      <div className={`vp-dot ${s.done ? 'done' : ''}`}>{s.done ? '✓' : i+1}</div>
                      <span>{s.label}</span>
                    </div>
                  ))}
                </div>

                {/* OTP inputs */}
                <div className="otp-row">
                  {digits.map((d,i) => (
                    <input key={i} ref={el => refs.current[i]=el}
                      className="otp-box" maxLength={1} value={d} inputMode="numeric"
                      onChange={e => handleChange(i, e.target.value)}
                      onKeyDown={e => handleKeyDown(i, e)} />
                  ))}
                </div>

                <p className="vp-timer">Expires in: <strong>{fmt(timeLeft)}</strong></p>
                {error    && <p className="qs-err" style={{marginBottom:8}}>{error}</p>}
                {resendMsg && <p style={{color:'#6ee7b7',fontSize:13,marginBottom:8}}>{resendMsg}</p>}

                <button className="qs-btn" onClick={handleVerify} disabled={loading}>
                  {loading ? 'Verifying…' : 'Verify'}
                </button>

                <p className="vp-resend">
                  Didn't receive it?{' '}
                  {cooldown > 0
                    ? <span style={{color:'#aaa'}}>Resend in {cooldown}s</span>
                    : <span className="vp-link" onClick={handleResend}>Resend code</span>
                  }
                </p>
              </>
            )}
          </div>
        </div>
      </div>
      <Footer variant="minimal" />
      <style>{`
        ${BASE_CSS}
        .vp-sub  { color:#fff; font-size:14px; margin-bottom:16px; }
        .vp-steps { text-align:left; background:rgba(255,255,255,0.1); border-radius:12px; padding:12px 16px; margin-bottom:18px; display:flex; flex-direction:column; gap:8px; }
        .vp-step  { display:flex; align-items:center; gap:10px; }
        .vp-dot   { width:24px; height:24px; border-radius:50%; background:#534AB7; color:#fff; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:700; flex-shrink:0; }
        .vp-dot.done { background:#16a34a; }
        .vp-step span { font-size:13px; color:#fff; }
        .otp-row { display:flex; justify-content:center; gap:10px; margin-bottom:14px; }
        .otp-box { width:46px; height:54px; text-align:center; font-size:22px; font-weight:700; border-radius:12px; border:none; outline:none; background:rgba(255,255,255,0.22); color:#fff; box-shadow:inset 0 2px 5px rgba(0,0,0,0.2); font-family:Poppins,sans-serif; }
        .otp-box:focus { background:rgba(255,255,255,0.32); }
        .vp-timer { color:#ffe; font-size:13px; margin-bottom:12px; }
        .vp-resend { font-size:13px; color:#fff; margin-top:14px; }
        .vp-link  { color:#b79eff; cursor:pointer; font-weight:700; }
        .vp-link:hover { color:#ff006e; }
        .icon-ok  { width:60px; height:60px; border-radius:50%; background:#d1fae5; color:#10b981; font-size:28px; font-weight:700; display:flex; align-items:center; justify-content:center; margin:0 auto 14px; }
        @media (max-width:640px){ .qs-center { padding:90px 16px 32px; } .otp-box { width:40px; height:48px; font-size:18px; } }
        @media (max-width:360px){ .otp-box { width:34px; height:42px; gap:6px; font-size:16px; } .otp-row { gap:6px; } }
      `}</style>
    </>
  );
}
