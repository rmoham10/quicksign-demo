import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { BASE_CSS } from '../components/styles';

export default function Signin() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [serverError, setServerError] = useState('');
  const [loading, setLoading]         = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setServerError(''); setLoading(true);
    try {
      const res = await api.post('/auth/signin', data);
      localStorage.setItem('quicksign_token', res.data.token);
      localStorage.setItem('quicksign_user',  JSON.stringify(res.data.user));
      const role = res.data.user?.role;
      if (role === 'Admin')    navigate('/admin-dashboard');
      else if (role === 'Employee') navigate('/employee-dashboard');
      else navigate('/dashboard');
    } catch (err) {
      const e = err.response?.data;
      if (e?.needsEmailVerification)
        navigate('/verify-email', { state: { email: e.email } });
      else if (e?.needsVerification) {
        try { await api.post('/auth/send-otp', { phone: e.phone }); } catch {}
        navigate('/verify-phone', { state: { phone: e.phone } });
      } else setServerError(e?.error || 'Something went wrong');
    } finally { setLoading(false); }
  };

  return (
    <>
      <Header variant="auth" />
      <div className="qs-bg">
        <div className="qs-center">
          <div className="qs-card">
            <h2 className="qs-title">Sign in to your account</h2>

            {/* Demo hint */}
            <div className="qs-demo-box" style={{ marginBottom: 18 }}>
              <strong>🔑 Demo Admin credentials</strong>
              Email: admin@quicksign.com<br />Password: Admin1234!
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="qs-form">
              <Field label="Email" error={errors.email?.message}>
                <input type="email" placeholder="you@example.com"
                  {...register('email', { required: 'Email required' })} />
              </Field>
              <Field label="Password" error={errors.password?.message}>
                <input type="password" placeholder="Your password"
                  {...register('password', { required: 'Password required' })} />
              </Field>
              {serverError && <p className="qs-err">{serverError}</p>}
              <button type="submit" className="qs-btn" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
            <p className="qs-sub-text">
              No account? <Link to="/signup">Sign Up</Link>
            </p>
          </div>
        </div>
      </div>
      <Footer variant="full" />
      <style>{`
        ${BASE_CSS}
        @media (max-width:640px){ .qs-center { padding:90px 16px 32px; } }
      `}</style>
    </>
  );
}

function Field({ label, error, children }) {
  return (
    <div className="qs-field">
      <label>{label}</label>
      {children}
      {error && <p className="qs-err">{error}</p>}
    </div>
  );
}
