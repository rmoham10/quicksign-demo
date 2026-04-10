import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

/**
 * variant:
 *   'public'    — Home, About, Contact, Sign In, Sign Up pill
 *   'auth'      — Home, About, Contact, Sign Up pill  (on Signin page)
 *   'signup'    — Home, About, Contact, Sign In pill  (on Signup page)
 *   'verify'    — Home, About, Contact, Sign Up pill  (mid-flow, no Sign In)
 *   'logo-only' — logo only (VerifyPhone)
 */
export default function Header({ variant = 'public' }) {
  const [open, setOpen] = useState(false);

  // Close menu on route change / outside click
  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener('popstate', close);
    return () => window.removeEventListener('popstate', close);
  }, []);

  const logoOnly = variant === 'logo-only';

  return (
    <header className="qs-header">
      <div className="qs-logo">
        <Link to="/" onClick={() => setOpen(false)}>QuickSign</Link>
      </div>

      {!logoOnly && (
        <>
          {/* Hamburger — visible on mobile */}
          <button
            className="qs-hamburger"
            aria-label="Toggle menu"
            onClick={() => setOpen(o => !o)}
          >
            <span style={open ? { transform: 'rotate(45deg) translate(5px,5px)' } : {}} />
            <span style={open ? { opacity: 0 } : {}} />
            <span style={open ? { transform: 'rotate(-45deg) translate(5px,-5px)' } : {}} />
          </button>

          {/* Nav drawer — always rendered, shown via CSS class */}
          <nav className={`qs-nav${open ? ' open' : ''}`} onClick={() => setOpen(false)}>
            <ul className="qs-nav-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/contact">Contact</Link></li>

              {/* Sign In — hide on auth (already there) and verify (mid-flow) */}
              {variant !== 'auth' && variant !== 'verify' && variant !== 'signup' && (
                <li><Link to="/signin">Sign In</Link></li>
              )}

              {/* Sign Up pill — hide on signup page */}
              {variant !== 'signup' && (
                <li><Link to="/signup" className="qs-pill">Sign Up</Link></li>
              )}

              {/* Sign In pill — only on signup page */}
              {variant === 'signup' && (
                <li><Link to="/signin" className="qs-pill">Sign In</Link></li>
              )}
            </ul>
          </nav>
        </>
      )}
    </header>
  );
}
