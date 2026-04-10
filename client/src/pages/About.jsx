import Header from '../components/Header';
import Footer from '../components/Footer';
import { BASE_CSS } from '../components/styles';

export default function About() {
  return (
    <>
      <Header variant="public" />
      <div className="qs-bg">
        <div className="qs-center">
          <div className="qs-card qs-card-wide">
            <h2 className="qs-title">About QuickSign</h2>
            <p>QuickSign is a modern user management platform designed to make authentication and user administration simple, secure, and fast. Our goal is to provide developers and organizations with reliable tools to manage users efficiently.</p>
            <p>We focus on delivering secure authentication workflows including email verification, role-based access control, and multi-step validation. These features help ensure every user interaction remains safe and trustworthy.</p>
            <p>With QuickSign, administrators can create and manage users, assign roles, and monitor access in an organized way — whether you're building an internal dashboard or a full-scale application.</p>
            <p>Our mission is to build tools that are fast, secure, and easy to use while maintaining modern design standards and smooth user experiences.</p>
          </div>
        </div>
      </div>
      <Footer variant="full" />
      <style>{`
        ${BASE_CSS}
        .qs-card p { margin-bottom: 16px; line-height: 1.75; opacity: 0.93; font-size: 15px; }
        .qs-card p:last-child { margin-bottom: 0; }
        @media (max-width: 640px) { .qs-center { padding: 90px 16px 32px; } }
      `}</style>
    </>
  );
}
