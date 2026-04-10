import { Link } from 'react-router-dom';

/** variant: 'full' | 'minimal' */
export default function Footer({ variant = 'full' }) {
  return (
    <footer className="qs-footer">
      <h3>QuickSign</h3>
      <p>Fast • Secure • Modern User Management</p>
      {variant === 'full' && (
        <div className="qs-footer-links">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>
      )}
      <p className="qs-copyright">
        © {new Date().getFullYear()} QuickSign. All rights reserved.
      </p>
    </footer>
  );
}
