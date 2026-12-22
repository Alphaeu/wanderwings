import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SiteLayout() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <div className="site-header__inner">
          <Link className="brand" to="/" aria-label="Wanderwings home" onClick={closeMenu}>
            <span className="brand__mark" aria-hidden="true">w</span>
            <span>Wander<span>wings</span></span>
          </Link>
          <button
            className="mobile-menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen(open => !open)}
          >
            <span /><span /><span />
          </button>
          <nav className={`main-nav${menuOpen ? ' main-nav--open' : ''}`} aria-label="Main navigation">
            <NavLink to="/flights" onClick={closeMenu}>Find a flight</NavLink>
            <NavLink to="/trips" onClick={closeMenu}>My trips</NavLink>
            <NavLink to="/support" onClick={closeMenu}>Help</NavLink>
            {user ? (
              <div className="account-actions">
                <span className="account-greeting">Hello, {user.name?.split(' ')[0]}</span>
                <button className="text-button" type="button" onClick={() => { logout(); closeMenu(); }}>Sign out</button>
              </div>
            ) : (
              <Link className="button button--outline button--small nav-signin" to="/sign-in" onClick={closeMenu}>Sign in</Link>
            )}
          </nav>
        </div>
      </header>
      <main id="main-content" className="main-content" tabIndex="-1">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="site-footer__inner">
          <Link className="brand brand--footer" to="/">
            <span className="brand__mark" aria-hidden="true">w</span>
            <span>Wander<span>wings</span></span>
          </Link>
          <p>Thoughtful journeys start here.</p>
          <span>© {new Date().getFullYear()} Wanderwings</span>
        </div>
      </footer>
    </div>
  );
}
