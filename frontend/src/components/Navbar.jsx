import React, { useState } from 'react';
import './Navbar.css';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

const Navbar = () => {
  const { user, isAuthenticated, dispatch } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const isActive = (path) => location.pathname.startsWith(path);

  const getAvatarSrc = () => {
    if (!user?.avatarUrl) return null;
    if (user.avatarUrl.startsWith('http')) return user.avatarUrl;
    return `${API_BASE}${user.avatarUrl}`;
  };

  const avatarSrc = getAvatarSrc();

  const NavLink = ({ to, children, highlight }) => (
    <button
      className={`nav-link ${isActive(to) ? 'active' : ''} ${highlight ? 'nav-link-highlight' : ''}`}
      onClick={() => { navigate(to); setMobileOpen(false); }}
    >
      {children}
    </button>
  );

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand" onClick={() => navigate('/')}>
          <div className="brand-icon">🎓</div>
          <div className="brand-text">
            <span className="brand-name">SmartFormation</span>
            <span className="brand-sub">Plateforme de formation</span>
          </div>
        </div>

        <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? '✕' : '☰'}
        </button>

        <div className={`navbar-menu ${mobileOpen ? 'open' : ''}`}>
          {isAuthenticated ? (
            <>
              <div className="nav-links">
                <NavLink to="/formations">📚 Formations</NavLink>
                <NavLink to="/my-formations">🎯 Mon parcours</NavLink>
                {(user?.role === 'ADMIN' || user?.role === 'FORMATEUR') && (
                  <NavLink to="/creator" highlight>⚡ Créateur</NavLink>
                )}
                {(user?.role === 'ADMIN' || user?.role === 'FORMATEUR') && (
                  <NavLink to="/admin">👥 Utilisateurs</NavLink>
                )}
                <NavLink to="/dashboard">📊 Dashboard</NavLink>
              </div>
              <div className="nav-user">
                <div className="user-info">
                  <div className="user-avatar">
                    {avatarSrc ? (
                      <img src={avatarSrc} alt="" className="user-avatar-img" />
                    ) : (
                      <span>{user?.firstName?.[0]}{user?.lastName?.[0]}</span>
                    )}
                  </div>
                  <div className="user-details">
                    <span className="user-name">{user?.firstName} {user?.lastName}</span>
                    <span className="user-role">{
                      user?.role === 'ADMIN' ? 'Administrateur' :
                      user?.role === 'FORMATEUR' ? 'Formateur' : 'Technicien'
                    }</span>
                  </div>
                </div>
                <button className="nav-link" onClick={() => { navigate('/profile'); setMobileOpen(false); }}>
                  Mon profil
                </button>
                <button className="nav-link logout-btn" onClick={handleLogout}>
                  Déconnexion
                </button>
              </div>
            </>
          ) : (
            <div className="nav-auth">
              <button className="nav-link" onClick={() => navigate('/login')}>
                Connexion
              </button>
              <button className="nav-link nav-link-primary" onClick={() => navigate('/register')}>
                S'inscrire
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
