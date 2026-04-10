import { useEffect, useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { BASE_CSS } from '../components/styles';

export default function Contact() {
  const [show, setShow] = useState(false);
  useEffect(() => { setTimeout(() => setShow(true), 60); }, []);

  return (
    <>
      <Header variant="public" />
      <div className="qs-bg">
        <div className="qs-center">
          <div className={`qs-card qs-card-md contact-card ${show ? 'in' : ''}`} style={{ textAlign: 'center' }}>
            <h2 className={`qs-title fade-item ${show ? 'in' : ''}`} style={{ transitionDelay: '0.1s' }}>
              Contact Us
            </h2>
            <p className={`contact-sub fade-item ${show ? 'in' : ''}`} style={{ transitionDelay: '0.25s' }}>
              Have questions or need help? We're here to support you anytime.
            </p>
            <div className="contact-rows">
              {[
                { label: 'Email',         val: 'support@quicksign.com',       delay: '0.4s' },
                { label: 'Phone',         val: '+1 123 456 7890',              delay: '0.55s' },
                { label: 'Support Hours', val: 'Mon – Fri | 9 AM – 6 PM',     delay: '0.7s' },
              ].map(r => (
                <p key={r.label} className={`contact-row fade-item ${show ? 'in' : ''}`} style={{ transitionDelay: r.delay }}>
                  <strong>{r.label}:</strong> {r.val}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer variant="full" />
      <style>{`
        ${BASE_CSS}
        .contact-card { opacity:0; transform:translateY(28px); transition: opacity 0.8s, transform 0.8s; }
        .contact-card.in { opacity:1; transform:translateY(0); }
        .fade-item { opacity:0; transform:translateY(16px); transition: opacity 0.6s ease, transform 0.6s ease; }
        .fade-item.in { opacity:1; transform:translateY(0); }
        .contact-sub { font-size:15px; margin-bottom:24px; opacity:0.9; color:#fff; }
        .contact-rows { display:flex; flex-direction:column; gap:12px; }
        .contact-row  { font-size:15px; color:#fff; }
        .contact-row strong { color:#b79eff; margin-right:6px; }
        @media (max-width:640px){ .qs-center { padding:90px 16px 32px; } }
      `}</style>
    </>
  );
}
