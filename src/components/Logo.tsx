import { Link } from 'react-router-dom';

export default function Logo() {
  return (
    <Link to="/">
      <div className="logo-wrap" aria-label="SmartMail">
        {/* mail icon */}
        <svg width="28" height="28" viewBox="0 0 24 24" className="logo-icon" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="3" ry="3" fill="none" stroke="currentColor" strokeWidth="1.6"/>
          <path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
        <span className="logo-text">SmartMail</span>
      </div>
    </Link>
  );
}
