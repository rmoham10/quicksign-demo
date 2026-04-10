import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { BASE_CSS } from '../components/styles';

export default function HomePage() {
  return (
    <>
      <Header variant="public" />

      {/* HERO */}
      <section className="hero">
        <div className="hero-left">
          <h1>Create Accounts<br />in Seconds ⚡</h1>
          <p>
            Secure user creation with instant email and phone verification.
            Built for admins, employees, and modern teams.
          </p>
          <div className="hero-btns">
            <Link to="/signup" className="btn-primary">Get Started 🚀</Link>
            <Link to="/signin" className="btn-outline">Sign In</Link>
          </div>
        </div>
        <div className="hero-right">
          <div className="float-card">📩 Email Verified ✔</div>
          <div className="float-card" style={{ animationDelay: '0.4s' }}>📱 Phone Verified ✔</div>
          <div className="float-card" style={{ animationDelay: '0.8s' }}>👤 Account Created ✔</div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="steps-sec">
        <h2>How It Works</h2>
        <div className="step-grid">
          {[
            { icon: '👤', title: 'Create Account', desc: 'Enter your name, email, phone and password.' },
            { icon: '📩', title: 'Verify',         desc: 'Confirm email link then enter SMS code.' },
            { icon: '🚀', title: 'Access Dashboard', desc: 'Instantly access your role-based dashboard.' },
          ].map(s => (
            <div className="step-card" key={s.title}>
              <span className="step-icon">{s.icon}</span>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ROLES */}
      <section className="roles-sec">
        <h2>User Roles</h2>
        <div className="role-grid">
          {[
            { icon: '🛡️', title: 'Admin',    desc: 'Creates and manages all user accounts.' },
            { icon: '👔', title: 'Employee', desc: 'Manages daily operations and services.' },
            { icon: '🧑', title: 'User',     desc: 'Creates and manages a personal account.' },
          ].map(r => (
            <div className="role-card" key={r.title}>
              <span className="role-icon">{r.icon}</span>
              <h3>{r.title}</h3>
              <p>{r.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-sec">
        <h2>Ready to Create Your Account?</h2>
        <Link to="/signup" className="btn-primary">Sign Up Now</Link>
      </section>

      <Footer variant="full" />

      <style>{`
        ${BASE_CSS}

        /* HERO */
        .hero {
          min-height: 100vh;
          display: flex; align-items: center; justify-content: space-around;
          flex-wrap: wrap; gap: 40px;
          background: linear-gradient(135deg,#7c3aed,#ff006e);
          color: #fff; padding: 110px 40px 60px;
        }
        .hero-left { max-width: 560px; }
        .hero-left h1 { font-size: clamp(2rem,5vw,3.2rem); margin-bottom: 18px; line-height: 1.15; }
        .hero-left p  { font-size: clamp(15px,2vw,18px); margin-bottom: 28px; opacity: 0.92; line-height: 1.6; }
        .hero-btns { display: flex; flex-wrap: wrap; gap: 14px; }

        .btn-primary {
          padding: 12px 28px; border-radius: 30px;
          background: #fff; color: #7c3aed; font-weight: 700;
          text-decoration: none; font-size: 15px; transition: transform 0.2s, box-shadow 0.2s;
        }
        .btn-primary:hover { transform: scale(1.06); box-shadow: 0 6px 18px rgba(0,0,0,0.2); color: #5b21b6; }
        .btn-outline {
          padding: 12px 28px; border-radius: 30px;
          border: 2px solid #fff; color: #fff; text-decoration: none;
          font-size: 15px; font-weight: 600; transition: background 0.2s;
        }
        .btn-outline:hover { background: rgba(255,255,255,0.15); }

        .hero-right { display: flex; flex-direction: column; gap: 16px; }
        .float-card {
          background: #fff; color: #111; padding: 14px 22px;
          border-radius: 16px; font-weight: 600; font-size: 15px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.15);
          animation: float 3s ease-in-out infinite;
        }
        @keyframes float {
          0%,100% { transform: translateY(0); }
          50%      { transform: translateY(-10px); }
        }

        /* STEPS */
        .steps-sec { padding: 80px 40px; text-align: center; background: #f8f8f8; }
        .steps-sec h2 { font-size: clamp(1.5rem,3vw,2rem); margin-bottom: 40px; }
        .step-grid {
          display: grid; gap: 24px;
          grid-template-columns: repeat(auto-fit, minmax(220px,1fr));
        }
        .step-card {
          background: #fff; padding: 32px 24px; border-radius: 20px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.08);
        }
        .step-icon { font-size: 36px; }
        .step-card h3 { margin: 12px 0 8px; font-size: 1.1rem; }
        .step-card p  { font-size: 14px; color: #555; line-height: 1.5; }

        /* ROLES */
        .roles-sec { padding: 80px 40px; text-align: center; }
        .roles-sec h2 { font-size: clamp(1.5rem,3vw,2rem); margin-bottom: 40px; }
        .role-grid {
          display: grid; gap: 24px;
          grid-template-columns: repeat(auto-fit, minmax(200px,1fr));
        }
        .role-card {
          background: #fff; padding: 32px 24px; border-radius: 20px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.08);
        }
        .role-icon { font-size: 36px; }
        .role-card h3 { margin: 12px 0 8px; font-size: 1.1rem; }
        .role-card p  { font-size: 14px; color: #555; line-height: 1.5; }

        /* CTA */
        .cta-sec {
          padding: 80px 40px; text-align: center;
          background: linear-gradient(135deg,#7c3aed,#ff006e);
          color: #fff; display: flex; flex-direction: column;
          align-items: center; gap: 28px;
        }
        .cta-sec h2 { font-size: clamp(1.4rem,3vw,2rem); }

        @media (max-width: 640px) {
          .hero { padding: 90px 20px 50px; justify-content: center; text-align: center; }
          .hero-btns { justify-content: center; }
          .hero-right { display: none; }
          .steps-sec, .roles-sec, .cta-sec { padding: 60px 20px; }
        }
      `}</style>
    </>
  );
}
