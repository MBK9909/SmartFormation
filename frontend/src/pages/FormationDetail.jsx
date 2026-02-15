import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import formationService from '../services/formationService';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import { useAuth } from '../context/AuthContext';
import '../styles/formation-detail.css';

const LEVEL_LABELS = { BEGINNER: 'Débutant', INTERMEDIATE: 'Intermédiaire', ADVANCED: 'Avancé' };

const FormationDetail = () => {
  const { id } = useParams();
  const formationId = Number.parseInt(id, 10);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [formation, setFormation] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [toast, setToast] = useState(null);
  const [enrolled, setEnrolled] = useState(false);

  const fetchFormation = useCallback(async () => {
    if (!Number.isFinite(formationId)) {
      setFormation(null);
      setModules([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await formationService.getFormationById(formationId);
      setFormation(data);
      setModules(data.modules);
    } catch (error) {
      setToast({ message: 'Erreur lors du chargement', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [formationId]);

  useEffect(() => {
    fetchFormation();
  }, [fetchFormation]);

  useEffect(() => {
    const checkEnrollment = async () => {
      if (!isAuthenticated) return;
      try {
        if (!Number.isFinite(formationId)) return;
        const progress = await formationService.getUserProgress(formationId);
        if (progress?.id) setEnrolled(true);
      } catch (e) { /* not enrolled */ }
    };
    checkEnrollment();
  }, [formationId, isAuthenticated]);

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      if (!Number.isFinite(formationId)) throw new Error('Invalid formation id');
      await formationService.enrollFormation(formationId);
      setEnrolled(true);
      setToast({ message: 'Inscription réussie !', type: 'success' });
    } catch (error) {
      setToast({ message: error.response?.data?.error?.message || "Erreur lors de l'inscription", type: 'error' });
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  if (!formation) {
    return (
      <div className="fd-empty">
        <h2>Formation non trouvée</h2>
        <button className="g-btn g-btn-primary" onClick={() => navigate('/formations')}>Retour au catalogue</button>
      </div>
    );
  }

  return (
    <div className="fd-page fade-in-up">
      {/* Hero */}
      <div className="fd-hero">
        <div className="fd-hero-content">
          <div className="fd-badges">
            <span className="fd-badge-cat">{formation.category}</span>
            <span className="fd-badge-level">{LEVEL_LABELS[formation.level] || formation.level}</span>
          </div>
          <h1>{formation.title}</h1>
          <p className="fd-hero-desc">{formation.description}</p>
          <div className="fd-hero-meta">
            <span>📚 {modules.length} module{modules.length > 1 ? 's' : ''}</span>
            <span>⏱️ {formation.duration} heures</span>
            <span>👥 {formation._count?.progressions || 0} inscrits</span>
          </div>
          {!enrolled && isAuthenticated && (
            <button className="g-btn g-btn-lg fd-enroll-btn" onClick={handleEnroll} disabled={enrolling}>
              {enrolling ? 'Inscription…' : "S'inscrire à cette formation"}
            </button>
          )}
          {enrolled && (
            <div className="fd-enrolled-badge">✅ Vous êtes inscrit</div>
          )}
        </div>
      </div>

      {/* Modules */}
      <div className="fd-modules">
        <h2>Parcours de formation</h2>
        {!enrolled && modules.length > 0 && (
          <div className="fd-hint">
            <span>💡</span>
            <span>Inscrivez-vous pour accéder aux cours vidéo et aux quiz de chaque module.</span>
          </div>
        )}
        {modules.length > 0 ? (
          <div className="fd-mod-list">
            {modules.map((module, idx) => (
              <div key={module.id} className={`fd-mod ${enrolled ? 'fd-mod-active' : ''}`} onClick={enrolled ? () => navigate(`/modules/${module.id}`) : undefined}>
                <div className="fd-mod-num">{idx + 1}</div>
                <div className="fd-mod-body">
                  <h3>{module.title}</h3>
                  <p>{module.description}</p>
                  <div className="fd-mod-tags">
                    <span className="fd-tag">⏱️ {module.duration} min</span>
                    {module.videoUrl && <span className="fd-tag fd-tag-video">🎬 Vidéo</span>}
                    {module.quizzes?.length > 0 && <span className="fd-tag fd-tag-quiz">📝 {module.quizzes.length} quiz</span>}
                  </div>
                </div>
                {enrolled ? (
                  <span className="fd-mod-arrow">→</span>
                ) : (
                  <span className="fd-mod-lock">🔒</span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="fd-no-mod">Aucun module disponible pour le moment.</p>
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default FormationDetail;
