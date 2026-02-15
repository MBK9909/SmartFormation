import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import Toast from '../components/Toast';
import '../styles/auth.css';

const Login = () => {
  const navigate = useNavigate();
  const { dispatch } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await authService.login(formData.email, formData.password);
      dispatch({ type: 'LOGIN_SUCCESS', payload: result });
      setToast({ message: 'Connexion réussie !', type: 'success' });
      setTimeout(() => navigate('/formations'), 1500);
    } catch (error) {
      setToast({ message: error.response?.data?.error?.message || 'Erreur de connexion', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card fade-in-up">
          <div className="auth-brand">
            <span className="auth-logo">⚡</span>
            <h1>SmartFormation</h1>
          </div>
          <h2>Connexion</h2>
          <p className="auth-desc">Accédez à vos formations et suivez votre progression.</p>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field">
              <label>Email</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="votre@email.com" autoComplete="email" />
            </div>
            <div className="auth-field">
              <label>Mot de passe</label>
              <input type="password" name="password" value={formData.password} onChange={handleChange} required placeholder="••••••••" autoComplete="current-password" />
            </div>
            <button type="submit" disabled={loading} className="g-btn g-btn-primary g-btn-lg g-btn-block">
              {loading ? 'Connexion…' : 'Se connecter'}
            </button>
          </form>

          <p className="auth-footer">
            Pas de compte ?{' '}
            <button type="button" onClick={() => navigate('/register')} className="auth-link">S'inscrire</button>
          </p>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default Login;
