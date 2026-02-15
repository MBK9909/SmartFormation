import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import formationService from '../services/formationService';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import '../styles/my-formations.css';

const STATUS_MAP = {
  NOT_STARTED: { label: 'Non commencé', cls: 'st-not' },
  IN_PROGRESS: { label: 'En cours', cls: 'st-prog' },
  COMPLETED: { label: 'Terminée', cls: 'st-done' },
};

const MyFormations = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [items, setItems] = useState([]);

  useEffect(() => {
    const fetchMy = async () => {
      setLoading(true);
      try {
        const data = await formationService.getUserFormations();
        setItems(data || []);
      } catch (error) {
        setToast({ type: 'error', message: error.response?.data?.error?.message || 'Impossible de charger vos formations' });
      } finally {
        setLoading(false);
      }
    };
    fetchMy();
  }, []);

  if (loading) return <LoadingSpinner />;

  const completedCount = items.filter((p) => p.status === 'COMPLETED').length;
  const avgProgress = items.length ? Math.round(items.reduce((s, p) => s + (p.progress || 0), 0) / items.length) : 0;

  return (
    <div className="myf-page fade-in-up">
      {/* Header */}
      <div className="myf-hero">
        <div className="myf-hero-text">
          <h1>Mes formations</h1>
          <p>Suivez votre progression et reprenez vos cours là où vous les avez laissés.</p>
        </div>
        <div className="myf-hero-stats">
          <div className="myf-hs"><span className="myf-hn">{items.length}</span><span className="myf-hl">Inscriptions</span></div>
          <div className="myf-hs"><span className="myf-hn">{completedCount}</span><span className="myf-hl">Terminées</span></div>
          <div className="myf-hs"><span className="myf-hn">{avgProgress}%</span><span className="myf-hl">Moyenne</span></div>
        </div>
      </div>

      {/* List */}
      {items.length ? (
        <div className="myf-list">
          {items.map((p) => {
            const st = STATUS_MAP[p.status] || STATUS_MAP.NOT_STARTED;
            const pct = Math.round(p.progress || 0);
            return (
              <div key={p.id} className="myf-card" onClick={() => navigate(`/formations/${p.formationId}`)}>
                <div className="myf-card-left">
                  <h3 className="myf-card-title">{p.formation?.title}</h3>
                  <div className="myf-card-meta">
                    <span className={`myf-status ${st.cls}`}>{st.label}</span>
                    <span className="myf-meta-sep">·</span>
                    <span>{p.formation?.category}</span>
                  </div>
                  <div className="myf-progress-wrap">
                    <div className="myf-progress-bar">
                      <div className="myf-progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="myf-pct">{pct}%</span>
                  </div>
                </div>
                <span className="myf-card-arrow">→</span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="myf-empty">
          <div className="myf-empty-icon">📚</div>
          <h3>Aucune inscription</h3>
          <p>Explorez le catalogue et inscrivez-vous à une formation.</p>
          <button className="g-btn g-btn-primary" onClick={() => navigate('/formations')}>Voir les formations</button>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default MyFormations;
