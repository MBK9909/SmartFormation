import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import analyticsService from '../services/analyticsService';
import LoadingSpinner from '../components/LoadingSpinner';
import '../styles/dashboard.css';

const STAT_ITEMS = [
  { key: 'totalEnrolled', label: 'Formations suivies', icon: '📚', color: '#4f46e5' },
  { key: 'totalCompleted', label: 'Terminées', icon: '✅', color: '#059669' },
  { key: 'averageScore', label: 'Score moyen', icon: '🎯', color: '#dc2626', suffix: '%' },
  { key: 'averageProgress', label: 'Progression', icon: '📈', color: '#7c3aed', suffix: '%', round: true },
];

const greetingByTime = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Bonjour';
  if (h < 18) return 'Bon après-midi';
  return 'Bonsoir';
};

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [statsData, recsData] = await Promise.all([
        analyticsService.getMyStats(),
        analyticsService.getMyRecommendations(),
      ]);
      setStats(statsData);
      setRecommendations(recsData);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const inProgress = stats?.courses?.filter(c => c.status !== 'COMPLETED') || [];
  const completed  = stats?.courses?.filter(c => c.status === 'COMPLETED') || [];

  return (
    <div className="dash-page fade-in-up">
      {/* ── Welcome ── */}
      <div className="dash-hero">
        <h1>{greetingByTime()}, {user?.firstName || 'Apprenant'} 👋</h1>
        <p>Vue d'ensemble de votre progression et de vos performances.</p>
      </div>

      {/* ── Quick actions ── */}
      <div className="dash-quick-actions">
        <button className="dqa-btn" onClick={() => navigate('/formations')}>
          <span className="dqa-icon">🔍</span> Explorer les formations
        </button>
        <button className="dqa-btn" onClick={() => navigate('/my-formations')}>
          <span className="dqa-icon">📖</span> Mes formations
        </button>
        <button className="dqa-btn" onClick={() => navigate('/profile')}>
          <span className="dqa-icon">👤</span> Mon profil
        </button>
      </div>

      {/* ── Stats ── */}
      {stats && (
        <div className="dash-stats">
          {STAT_ITEMS.map((s, i) => (
            <div key={s.key} className="dash-stat" style={{ '--accent': s.color, animationDelay: `${i * 80}ms` }}>
              <span className="ds-icon">{s.icon}</span>
              <div className="ds-body">
                <span className="ds-value">
                  {s.round ? Math.round(stats[s.key]) : stats[s.key]}{s.suffix || ''}
                </span>
                <span className="ds-label">{s.label}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── In-progress courses ── */}
      {inProgress.length > 0 && (
        <div className="dash-section">
          <h2>📖 En cours ({inProgress.length})</h2>
          <div className="dash-courses">
            {inProgress.map(c => (
              <div key={c.formationId} className="dash-course" onClick={() => navigate(`/formations/${c.formationId}`)}>
                <div className="dc-info">
                  <span className="dc-title">{c.title}</span>
                  <span className="dc-percent">{Math.round(c.progress)}%</span>
                </div>
                <div className="dc-bar">
                  <div className="dc-bar-fill" style={{ width: `${c.progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Completed courses ── */}
      {completed.length > 0 && (
        <div className="dash-section">
          <h2>✅ Terminées ({completed.length})</h2>
          <div className="dash-courses">
            {completed.map(c => (
              <div key={c.formationId} className="dash-course dc-done" onClick={() => navigate(`/formations/${c.formationId}`)}>
                <div className="dc-info">
                  <span className="dc-title">{c.title}</span>
                  <span className="dc-check">✓</span>
                </div>
                <div className="dc-bar">
                  <div className="dc-bar-fill dc-bar-complete" style={{ width: '100%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Empty state ── */}
      {inProgress.length === 0 && completed.length === 0 && (
        <div className="dash-empty">
          <span className="dash-empty-icon">🚀</span>
          <h3>Commencez votre parcours !</h3>
          <p>Inscrivez-vous à une formation pour voir votre progression ici.</p>
          <button className="g-btn g-btn-primary" onClick={() => navigate('/formations')}>
            Découvrir les formations
          </button>
        </div>
      )}

      {/* ── Recommendations ── */}
      {recommendations && recommendations.length > 0 && (
        <div className="dash-recs">
          <h2>💡 Recommandations personnalisées</h2>
          <div className="dash-recs-grid">
            {recommendations.map((rec, idx) => (
              <div key={idx} className={`dash-rec ${rec.type === 'reinforcement' ? 'rec-reinforce' : 'rec-new'}`}>
                <span className="rec-icon">{rec.type === 'reinforcement' ? '🎯' : '📚'}</span>
                <div>
                  <h4>{rec.type === 'reinforcement' ? 'Renforcement' : 'Nouveau cours'}</h4>
                  <p>{rec.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
