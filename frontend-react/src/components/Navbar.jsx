import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';

export default function Navbar({ adminMode, onLogout }) {
  const [open, setOpen] = useState(false);

  if (adminMode) {
    return (
      <nav className="navbar">
        <div className="logo">Pravin<span>.</span> <span style={{ fontSize: '.7rem', color: 'var(--text-dim)', fontWeight: 400 }}>Admin</span></div>
        <ul className="nav-links">
          <li><NavLink to="/">View Site ↗</NavLink></li>
        </ul>
        <button className="btn btn-outline btn-sm" onClick={onLogout}>🚪 Logout</button>
      </nav>
    );
  }

  const linkClass = ({ isActive }) => (isActive ? 'active' : undefined);

  return (
    <nav className="navbar">
      <div className="logo">Pravin<span>.</span></div>
      <ul className={`nav-links${open ? ' open' : ''}`}>
        <li><NavLink to="/" end className={linkClass} onClick={() => setOpen(false)}>Home</NavLink></li>
        <li><NavLink to="/about" className={linkClass} onClick={() => setOpen(false)}>About</NavLink></li>
        <li><NavLink to="/skills" className={linkClass} onClick={() => setOpen(false)}>Skills</NavLink></li>
        <li><NavLink to="/projects" className={linkClass} onClick={() => setOpen(false)}>Projects</NavLink></li>
        <li><NavLink to="/blog" className={linkClass} onClick={() => setOpen(false)}>Blog</NavLink></li>
        <li><NavLink to="/contact" className={linkClass} onClick={() => setOpen(false)}>Contact</NavLink></li>
        <li><NavLink to="/login" className={linkClass} onClick={() => setOpen(false)}>Login</NavLink></li>
        <li><NavLink to="/admin-login" className={linkClass} onClick={() => setOpen(false)}>Admin Login</NavLink></li>
      </ul>
      <div className="hamburger" onClick={() => setOpen(!open)}>
        <span></span><span></span><span></span>
      </div>
    </nav>
  );
}
