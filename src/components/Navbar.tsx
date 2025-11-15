import { Link, useLocation } from 'react-router-dom';
import Logo from './Logo';
import '../styles/navbar.css';

type Props = {
  showLogin?: boolean; // optional prop if we want to force login button
};

export default function Navbar({ showLogin }: Props) {
  const location = useLocation();
  const path = location.pathname;

  // Determine which CTA button should display
  const showLoginButton =
    showLogin || path === '/pricing' || path === '/docs' || path === '/register';

  return (
    <nav className="navbar container">
      {/* Logo */}
      <Logo />

      {/* Navigation links */}
      <ul className="nav-links">
        <li>
          <Link to="/features">Features</Link>
        </li>
        <li>
          <Link to="/pricing">Pricing</Link>
        </li>
        <li>
          <a href="#how-it-works">How It Works</a>
        </li>
        <li>
          <Link to="/docs">Docs</Link>
        </li>
        <li>
          <Link to="/login" className="btn-link">Sign In</Link>
        </li>
      </ul>

      {/* CTA Button (Login or Get Started) */}
      <div className="nav-cta">
        {showLoginButton ? (
          <Link to="/login" className="btn-secondary small">
            Login
          </Link>
        ) : (
          <Link to="/register" className="btn-primary small">
            Get Started
          </Link>
        )}
      </div>
    </nav>
  );
}
