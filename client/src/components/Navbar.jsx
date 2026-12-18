import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar-header">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={closeMenu} aria-label="SKYHIGH Hotel Dashboard">
          <img
            src="/skyhigh-emblem.png"
            alt="SKYHIGH emblem"
            className="navbar-emblem-img"
          />
          <span className="navbar-brand-wordmark">
            <span className="navbar-brand-name">SKYHIGH</span>
            <span className="navbar-brand-accent" aria-hidden="true" />
          </span>
        </Link>

        <button
          type="button"
          className="navbar-mobile-toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {menuOpen ? (
              <path d="M18 6L6 18M6 6l12 12" />
            ) : (
              <path d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

        <nav
          id="primary-navigation"
          aria-label="Main navigation"
          className={`navbar-nav ${menuOpen ? 'open' : ''}`}
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={closeMenu}
          >
            Properties
          </NavLink>
          <Link to="/hotels/new" className="btn btn-primary btn-sm" onClick={closeMenu}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add Hotel
          </Link>
        </nav>
      </div>
    </header>
  );
}
