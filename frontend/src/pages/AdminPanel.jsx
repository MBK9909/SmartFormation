import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import '../styles/admin.css';

const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

const ROLE_MAP = {
  ADMIN: { label: 'Administrateur', cls: 'role-admin' },
  FORMATEUR: { label: 'Formateur', cls: 'role-formateur' },
  TECHNICIEN: { label: 'Technicien', cls: 'role-technicien' },
};

const AdminPanel = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userDetail, setUserDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [resetPwUserId, setResetPwUserId] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  const fetchUsers = useCallback(async () => {
    try {
      const data = await authService.getAllUsers();
      setUsers(data || []);
    } catch (error) {
      setToast({ type: 'error', message: 'Impossible de charger les utilisateurs' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSelectUser = async (userId) => {
    if (selectedUser === userId) {
      setSelectedUser(null);
      setUserDetail(null);
      return;
    }
    setSelectedUser(userId);
    setLoadingDetail(true);
    try {
      const data = await authService.getUserById(userId);
      setUserDetail(data);
    } catch (error) {
      setToast({ type: 'error', message: 'Impossible de charger le profil' });
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    try {
      await authService.updateUserRole(userId, newRole);
      setToast({ type: 'success', message: 'Rôle mis à jour avec succès' });
      await fetchUsers();
      if (userDetail && userDetail.id === userId) {
        setUserDetail((prev) => ({ ...prev, role: newRole }));
      }
    } catch (error) {
      setToast({ type: 'error', message: error.response?.data?.error?.message || 'Erreur mise à jour du rôle' });
    }
  };

  const handleResetPassword = async (userId) => {
    if (!newPassword || newPassword.length < 8) {
      setToast({ type: 'error', message: 'Le mot de passe doit contenir au moins 8 caractères' });
      return;
    }
    try {
      await authService.adminResetPassword(userId, newPassword);
      setToast({ type: 'success', message: 'Mot de passe réinitialisé avec succès' });
      setResetPwUserId(null);
      setNewPassword('');
    } catch (error) {
      setToast({ type: 'error', message: error.response?.data?.error?.message || 'Erreur réinitialisation' });
    }
  };

  const getAvatarSrc = (avatarUrl) => {
    if (!avatarUrl) return null;
    if (avatarUrl.startsWith('http')) return avatarUrl;
    return `${API_BASE}${avatarUrl}`;
  };

  const filteredUsers = users.filter((u) => {
    const matchSearch =
      !searchTerm ||
      `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  if (loading) return <LoadingSpinner />;

  const totalUsers = users.length;
  const adminCount = users.filter((u) => u.role === 'ADMIN').length;
  const formateurCount = users.filter((u) => u.role === 'FORMATEUR').length;
  const techCount = users.filter((u) => u.role === 'TECHNICIEN').length;

  return (
    <div className="admin-page fade-in-up">
      {/* Header */}
      <div className="admin-hero">
        <div>
          <h1>👥 Gestion des utilisateurs</h1>
          <p>Gérez les profils, les rôles et suivez la progression de chaque utilisateur.</p>
        </div>
        <div className="admin-hero-stats">
          <div className="admin-hs">
            <span className="admin-hn">{totalUsers}</span>
            <span className="admin-hl">Total</span>
          </div>
          <div className="admin-hs">
            <span className="admin-hn admin-c-admin">{adminCount}</span>
            <span className="admin-hl">Admins</span>
          </div>
          <div className="admin-hs">
            <span className="admin-hn admin-c-formateur">{formateurCount}</span>
            <span className="admin-hl">Formateurs</span>
          </div>
          <div className="admin-hs">
            <span className="admin-hn admin-c-tech">{techCount}</span>
            <span className="admin-hl">Techniciens</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="admin-filters">
        <input
          className="admin-search"
          type="text"
          placeholder="🔍 Rechercher par nom ou email…"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="admin-role-filter"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="ALL">Tous les rôles</option>
          <option value="ADMIN">Administrateurs</option>
          <option value="FORMATEUR">Formateurs</option>
          <option value="TECHNICIEN">Techniciens</option>
        </select>
      </div>

      {/* User list */}
      <div className="admin-list">
        {filteredUsers.length > 0 ? (
          filteredUsers.map((u) => {
            const role = ROLE_MAP[u.role] || ROLE_MAP.TECHNICIEN;
            const isSelected = selectedUser === u.id;
            const avatarSrc = getAvatarSrc(u.avatarUrl);

            return (
              <div key={u.id} className={`admin-user-card ${isSelected ? 'expanded' : ''}`}>
                <div className="admin-user-row" onClick={() => handleSelectUser(u.id)}>
                  <div className="admin-user-avatar">
                    {avatarSrc ? (
                      <img src={avatarSrc} alt="" className="admin-avatar-img" />
                    ) : (
                      <span className="admin-avatar-initials">
                        {u.firstName?.[0]}{u.lastName?.[0]}
                      </span>
                    )}
                  </div>
                  <div className="admin-user-info">
                    <span className="admin-user-name">{u.firstName} {u.lastName}</span>
                    <span className="admin-user-email">{u.email}</span>
                  </div>
                  <span className={`admin-role-badge ${role.cls}`}>{role.label}</span>
                  <div className="admin-user-counts">
                    <span title="Formations">📚 {u._count?.progressions || 0}</span>
                    <span title="Quiz passés">📝 {u._count?.quizResponses || 0}</span>
                  </div>
                  <span className="admin-user-arrow">{isSelected ? '▼' : '▶'}</span>
                </div>

                {/* Detail panel */}
                {isSelected && (
                  <div className="admin-user-detail">
                    {loadingDetail ? (
                      <div className="admin-detail-loading">Chargement…</div>
                    ) : userDetail ? (
                      <>
                        {/* Role change (admin only) */}
                        {currentUser?.role === 'ADMIN' && userDetail.id !== currentUser.id && (
                          <div className="admin-detail-section">
                            <h4>🔑 Modifier le rôle</h4>
                            <div className="admin-role-actions">
                              {['TECHNICIEN', 'FORMATEUR', 'ADMIN'].map((r) => (
                                <button
                                  key={r}
                                  className={`g-btn g-btn-sm ${userDetail.role === r ? 'g-btn-primary' : ''}`}
                                  onClick={() => handleChangeRole(userDetail.id, r)}
                                  disabled={userDetail.role === r}
                                >
                                  {ROLE_MAP[r].label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Password reset (admin only) */}
                        {currentUser?.role === 'ADMIN' && userDetail.id !== currentUser.id && (
                          <div className="admin-detail-section">
                            <h4>🔒 Mot de passe</h4>
                            {resetPwUserId === userDetail.id ? (
                              <div className="admin-pw-reset">
                                <input
                                  type="password"
                                  className="admin-pw-input"
                                  placeholder="Nouveau mot de passe (8+ car., majuscule, chiffre)"
                                  value={newPassword}
                                  onChange={(e) => setNewPassword(e.target.value)}
                                />
                                <div className="admin-pw-actions">
                                  <button className="g-btn g-btn-danger g-btn-sm" onClick={() => handleResetPassword(userDetail.id)}>
                                    Confirmer
                                  </button>
                                  <button className="g-btn g-btn-sm" onClick={() => { setResetPwUserId(null); setNewPassword(''); }}>
                                    Annuler
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button className="g-btn g-btn-sm" onClick={() => setResetPwUserId(userDetail.id)}>
                                🔄 Réinitialiser le mot de passe
                              </button>
                            )}
                          </div>
                        )}

                        {/* Progression */}
                        <div className="admin-detail-section">
                          <h4>📚 Formations & Progression</h4>
                          {userDetail.progressions?.length > 0 ? (
                            <div className="admin-progress-list">
                              {userDetail.progressions.map((p) => (
                                <div key={p.id} className="admin-progress-item">
                                  <div className="admin-progress-info">
                                    <span className="admin-progress-title">{p.formation?.title}</span>
                                    <span className="admin-progress-meta">
                                      {p.formation?.category} · {p.formation?.level}
                                    </span>
                                  </div>
                                  <div className="admin-progress-bar-wrap">
                                    <div className="admin-progress-bar">
                                      <div
                                        className="admin-progress-fill"
                                        style={{ width: `${Math.round(p.progress)}%` }}
                                      />
                                    </div>
                                    <span className="admin-progress-pct">{Math.round(p.progress)}%</span>
                                  </div>
                                  <span className={`admin-status ${p.status === 'COMPLETED' ? 'st-done' : 'st-prog'}`}>
                                    {p.status === 'COMPLETED' ? '✅ Terminée' : '🔄 En cours'}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="admin-empty">Aucune inscription.</p>
                          )}
                        </div>

                        {/* Quiz results */}
                        <div className="admin-detail-section">
                          <h4>📝 Derniers résultats de quiz</h4>
                          {userDetail.quizResponses?.length > 0 ? (
                            <div className="admin-quiz-list">
                              {userDetail.quizResponses.map((qr) => (
                                <div key={qr.id} className="admin-quiz-item">
                                  <span className="admin-quiz-title">
                                    {qr.quiz?.title} ({qr.quiz?.module?.title})
                                  </span>
                                  <span className={`admin-quiz-score ${qr.passed ? 'passed' : 'failed'}`}>
                                    {qr.percentage}% {qr.passed ? '✅' : '❌'}
                                  </span>
                                  <span className="admin-quiz-date">
                                    {new Date(qr.completedAt).toLocaleDateString('fr-FR')}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="admin-empty">Aucun quiz passé.</p>
                          )}
                        </div>

                        {/* Account info */}
                        <div className="admin-detail-section admin-detail-meta">
                          <span>Entreprise : {userDetail.company || '—'}</span>
                          <span>Inscrit le : {new Date(userDetail.createdAt).toLocaleDateString('fr-FR')}</span>
                        </div>
                      </>
                    ) : null}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="admin-empty-state">
            <p>Aucun utilisateur trouvé.</p>
          </div>
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default AdminPanel;
