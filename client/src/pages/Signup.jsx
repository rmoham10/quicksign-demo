import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { BASE_CSS } from '../components/styles';

export default function Signup() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [serverError, setServerError] = useState('');
  const [loading, setLoading]         = useState(false);
  const [demoToken, setDemoToken]     = useState('');
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setServerError(''); setLoading(true);
    try {
      const res = await api.post('/auth/signup', data);
      setDemoToken(res.data.demo_verify_token);
      // Brief pause so user can see the token, then auto-navigate
      setTimeout(() => {
        navigate('/verify-email', {
          state: { email: data.email, phone: data.phone, demoToken: res.data.demo_verify_token }
        });
      }, 2500);
    } catch (err) {
      setServerError(err.response?.data?.error || 'Something went wrong');
    } finally { setLoading(false); }
  };

  return (
    <>
      <Header variant="signup" />
      <div className="qs-bg">
        <div className="qs-center">
          <div className="qs-card">
            <h2 className="qs-title">Create your account</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="qs-form">
              <Field label="Full Name" error={errors.full_name?.message}>
                <input placeholder="Jane Doe"
                  {...register('full_name', { required: 'Full name required' })} />
              </Field>
              <Field label="Email" error={errors.email?.message}>
                <input type="email" placeholder="you@example.com"
                  {...register('email', {
                    required: 'Email required',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' }
                  })} />
              </Field>
              <Field label="Password" error={errors.password?.message}>
                <input type="password" placeholder="Minimum 8 characters"
                  {...register('password', {
                    required: 'Password required',
                    minLength: { value: 8, message: 'At least 8 characters' }
                  })} />
              </Field>
              <Field label="Phone Number" error={errors.phone?.message}>
                <input placeholder="+1234567890"
                  {...register('phone', {
                    required: 'Phone required',
                    pattern: { value: /^\+[1-9]\d{7,14}$/, message: 'Use format +12345678900' }
                  })} />
              </Field>
              {serverError && <p className="qs-err">{serverError}</p>}
              <button type="submit" className="qs-btn" disabled={loading}>
                {loading ? 'Creating account…' : 'Sign Up'}
              </button>
            </form>

            {demoToken && (
              <div className="qs-demo-box">
                <strong>🎉 Account created! Redirecting…</strong>
                Demo verify token: <code>{demoToken}</code>
              </div>
            )}

            <p className="qs-sub-text">
              Already have an account? <Link to="/signin">Sign In</Link>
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
