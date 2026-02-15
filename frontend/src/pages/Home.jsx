import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import formationService from '../services/formationService';
import '../styles/home.css';

const FEATURES = [
  { icon: '📚', title: 'Formations complètes', desc: 'Des parcours structurés avec vidéos, cours et exercices pratiques.' },
  { icon: '📝', title: 'Quiz interactifs', desc: 'Validez vos acquis avec des quiz chronométrés et un suivi de score.' },
  { icon: '📊', title: 'Suivi de progression', desc: 'Visualisez votre avancement et vos performances en temps réel.' },
  { icon: '🎯', title: 'Recommandations IA', desc: 'Recevez des suggestions personnalisées basées sur vos résultats.' },
  { icon: '👥', title: 'Multi-rôles', desc: 'Technicien, formateur ou admin — chaque rôle a son espace dédié.' },
  { icon: '⚡', title: 'Créateur de contenu', desc: 'Créez et publiez vos propres formations, modules et quiz.' },
];

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [stats, setStats] = useState({ formations: 0, modules: 0 });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/formations', { replace: true });
      return;
    }

    const fetchStats = async () => {
      try {
        const result = await formationService.getAllFormations({ published: true });
        const formations = result.data || [];
        const modules = formations.reduce((s, f) => s + (f.modules?.length || 0), 0);
        setStats({ formations: formations.length, modules });
      } catch {
        // Silently fail — stats are cosmetic
      }
    };
    fetchStats();
  }, [isAuthenticated, navigate]);

  if (isAuthenticated) return null;

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="home-hero">
        <div className="home-hero-bg" />
        <div className="home-hero-content fade-in-up">
          <span className="home-badge">🚀 Plateforme de formation en ligne</span>
          <h1>
            Développez vos compétences <br />
            <span className="home-gradient-text">techniques</span> à votre rythme
          </h1>
          <p className="home-hero-desc">
            Accédez à des formations structurées, des quiz interactifs et un suivi
            personnalisé pour progresser efficacement dans votre carrière technologique.
          </p>
          <div className="home-hero-actions">
            <button className="g-btn g-btn-primary g-btn-lg" onClick={() => navigate('/register')}>
              Commencer gratuitement →
            </button>
            <button className="g-btn g-btn-lg" onClick={() => navigate('/login')}>
              Se connecter
            </button>
          </div>
          <div className="home-hero-stats">
            <div className="home-hs">
              <span className="home-hs-num">{stats.formations}+</span>
              <span className="home-hs-label">Formations</span>
            </div>
            <div className="home-hs-sep" />
            <div className="home-hs">
              <span className="home-hs-num">{stats.modules}+</span>
              <span className="home-hs-label">Modules</span>
            </div>
            <div className="home-hs-sep" />
            <div className="home-hs">
              <span className="home-hs-num">100%</span>
              <span className="home-hs-label">Gratuit</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="home-features">
        <h2 className="home-section-title">Tout ce qu'il faut pour apprendre efficacement</h2>
        <p className="home-section-sub">Une plateforme pensée pour les techniciens, formateurs et administrateurs.</p>
        <div className="home-features-grid">
          {FEATURES.map((f, i) => (
            <div key={i} className="home-feature-card" style={{ animationDelay: `${i * 0.08}s` }}>
              <span className="home-feature-icon">{f.icon}</span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="home-cta">
        <div className="home-cta-content">
          <h2>Prêt à commencer ?</h2>
          <p>Créez votre compte en quelques secondes et accédez à toutes les formations.</p>
          <button className="g-btn g-btn-primary g-btn-lg" onClick={() => navigate('/register')}>
            Créer mon compte →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <span>🎓 SmartFormation — Plateforme de formation en ligne</span>
      </footer>
    </div>
  );
};

export default Home;
