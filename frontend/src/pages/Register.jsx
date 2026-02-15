import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import Toast from '../components/Toast';
import '../styles/auth.css';

const Register = () => {
  const navigate = useNavigate();
  const { dispatch } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '', firstName: '', lastName: '', company: '' });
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
      const result = await authService.register(formData.email, formData.password, formData.firstName, formData.lastName, formData.company);
      dispatch({ type: 'REGISTER_SUCCESS', payload: result });
      setToast({ message: 'Inscription réussie !', type: 'success' });
      setTimeout(() => navigate('/formations'), 1500);
    } catch (error) {
      setToast({ message: error.response?.data?.error?.message || "Erreur lors de l'inscription", type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container auth-container-wide">
        <div className="auth-card fade-in-up">
          <div className="auth-brand">
            <span className="auth-logo">⚡</span>
            <h1>SmartFormation</h1>
          </div>
          <h2>Inscription</h2>
          <p className="auth-desc">Créez votre compte pour accéder aux formations.</p>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-row">
              <div className="auth-field">
                <label>Prénom</label>
                <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required placeholder="Jean" />
              </div>
              <div className="auth-field">
                <label>Nom</label>
                <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required placeholder="Dupont" />
              </div>
            </div>
            <div className="auth-field">
              <label>Email</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="votre@email.com" autoComplete="email" />
            </div>
            <div className="auth-field">
              <label>Mot de passe</label>
              <input type="password" name="password" value={formData.password} onChange={handleChange} required placeholder="8+ caractères, majuscule & chiffre" autoComplete="new-password" />
            </div>
            <div className="auth-field">
              <label>Entreprise <span className="auth-opt">(optionnel)</span></label>
              <input type="text" name="company" value={formData.company} onChange={handleChange} placeholder="Tech Corp" />
            </div>
            <button type="submit" disabled={loading} className="g-btn g-btn-primary g-btn-lg g-btn-block">
              {loading ? 'Inscription…' : "S'inscrire"}
            </button>
          </form>

          <p className="auth-footer">
            Déjà un compte ?{' '}
            <button type="button" onClick={() => navigate('/login')} className="auth-link">Se connecter</button>
          </p>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default Register;
