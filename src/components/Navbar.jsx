import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, ShieldCheck, Trophy, X } from 'lucide-react';
import { useClub } from '../context/ClubContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/running', label: 'Running' },
  { to: '/football', label: 'Football' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/gallery', label: 'Gallery' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAdmin } = useClub();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">
            <Trophy size={16} strokeWidth={2.2} />
          </span>
          <span>Weekend Club</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <Link
            to="/admin"
            className={`btn btn-sm ${isAdmin ? 'btn-primary' : 'btn-secondary'}`}
          >
            <ShieldCheck size={14} />
            <span>{isAdmin ? 'Admin' : 'Admin'}</span>
          </Link>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
        {NAV_ITEMS.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {label}
          </NavLink>
        ))}
        <Link to="/players" onClick={() => setMenuOpen(false)} className="nav-link">
          Players
        </Link>
        <Link to="/admin" onClick={() => setMenuOpen(false)} className="nav-link">
          Admin Dashboard
        </Link>
      </div>
    </header>
  );
}
