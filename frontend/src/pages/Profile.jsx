import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Toast from '../components/Toast';
import { useAuth, AUTH_ACTIONS } from '../context/AuthContext';
import authService from '../services/authService';
import '../styles/profile.css';

const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

const Profile = () => {
  const navigate = useNavigate();
  const { user, dispatch } = useAuth();
  const fileInputRef = useRef(null);

  const initialProfile = useMemo(
    () => ({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      company: user?.company || '',
      avatarUrl: user?.avatarUrl || '',
    }),
    [user]
  );

  const [profile, setProfile] = useState(initialProfile);
  const [pwd, setPwd] = useState({ oldPassword: '', newPassword: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setProfile(initialProfile);
  }, [initialProfile]);

  useEffect(() => {
    let isMounted = true;

    const refreshProfile = async () => {
      try {
        const freshUser = await authService.getProfile();
        if (!isMounted) return;
        dispatch({ type: AUTH_ACTIONS.SET_USER, payload: freshUser });
      } catch {
        // If request fails, keep local user.
      }
    };

    refreshProfile();

    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  const onProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const onPwdChange = (e) => {
    const { name, value } = e.target;
    setPwd((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setToast({ type: 'error', message: 'La photo ne doit pas dépasser 5 Mo.' });
      return;
    }
    setUploadingAvatar(true);
    try {
      const updatedUser = await authService.uploadAvatar(file);
      dispatch({ type: AUTH_ACTIONS.UPDATE_PROFILE, payload: updatedUser });
      setProfile((prev) => ({ ...prev, avatarUrl: updatedUser.avatarUrl }));
      setToast({ type: 'success', message: 'Photo de profil mise à jour !' });
    } catch (error) {
      setToast({ type: 'error', message: error.response?.data?.error?.message || "Erreur lors de l'upload" });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const getAvatarSrc = () => {
    const url = user?.avatarUrl || profile.avatarUrl;
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `${API_BASE}${url}`;
  };

  const avatarSrc = getAvatarSrc();

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updatedUser = await authService.updateProfile(profile);
      dispatch({ type: AUTH_ACTIONS.UPDATE_PROFILE, payload: updatedUser });
      setToast({ type: 'success', message: 'Profil mis à jour.' });
    } catch (error) {
      setToast({
        type: 'error',
        message: error.response?.data?.error?.message || 'Erreur lors de la mise à jour du profil',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSavingPwd(true);
    try {
      await authService.changePassword(pwd.oldPassword, pwd.newPassword);
      setPwd({ oldPassword: '', newPassword: '' });
      setToast({ type: 'success', message: 'Mot de passe mis à jour.' });
    } catch (error) {
      setToast({
        type: 'error',
        message: error.response?.data?.error?.message || 'Erreur lors du changement de mot de passe',
      });
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-container fade-in-up">
        <div className="profile-header">
          <div>
            <h1>Mon profil</h1>
            <p className="profile-sub">Gérez vos informations et votre sécurité.</p>
          </div>
          <button className="g-btn" onClick={() => navigate('/dashboard')}>← Retour</button>
        </div>

        <div className="profile-grid">
          <section className="profile-card">
            <h2>Informations</h2>

            {/* Avatar upload */}
            <div className="profile-avatar-section">
              <div className="profile-avatar-preview" onClick={() => fileInputRef.current?.click()}>
                {avatarSrc ? (
                  <img src={avatarSrc} alt="Avatar" className="profile-avatar-img" />
                ) : (
                  <div className="profile-avatar-placeholder">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </div>
                )}
                <div className="profile-avatar-overlay">
                  {uploadingAvatar ? '⏳' : '📷'}
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={handleAvatarUpload}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="g-btn g-btn-sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
              >
                {uploadingAvatar ? 'Upload en cours…' : '📷 Changer la photo'}
              </button>
              <small className="profile-hint">JPG, PNG, GIF ou WebP · 5 Mo max</small>
            </div>

            <form onSubmit={handleSaveProfile} className="profile-form">
              <div className="profile-row">
                <div className="profile-field">
                  <label>Prénom</label>
                  <input name="firstName" value={profile.firstName} onChange={onProfileChange} required />
                </div>
                <div className="profile-field">
                  <label>Nom</label>
                  <input name="lastName" value={profile.lastName} onChange={onProfileChange} required />
                </div>
              </div>

              <div className="profile-field">
                <label>Email</label>
                <input value={user?.email || ''} disabled />
                <small className="profile-hint">L’email n’est pas modifiable dans la version actuelle.</small>
              </div>

              <div className="profile-field">
                <label>Entreprise</label>
                <input name="company" value={profile.company} onChange={onProfileChange} placeholder="(optionnel)" />
              </div>

              <button type="submit" className="g-btn g-btn-primary" disabled={savingProfile}>
                {savingProfile ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </form>
          </section>

          <section className="profile-card">
            <h2>Sécurité</h2>
            <form onSubmit={handleChangePassword} className="profile-form">
              <div className="profile-field">
                <label>Ancien mot de passe</label>
                <input
                  type="password"
                  name="oldPassword"
                  value={pwd.oldPassword}
                  onChange={onPwdChange}
                  autoComplete="current-password"
                  required
                />
              </div>

              <div className="profile-field">
                <label>Nouveau mot de passe</label>
                <input
                  type="password"
                  name="newPassword"
                  value={pwd.newPassword}
                  onChange={onPwdChange}
                  autoComplete="new-password"
                  required
                />
              </div>

              <button type="submit" className="g-btn g-btn-primary" disabled={savingPwd}>
                {savingPwd ? 'Mise à jour…' : 'Changer le mot de passe'}
              </button>
            </form>
          </section>
        </div>
      </div>

      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
};

export default Profile;
