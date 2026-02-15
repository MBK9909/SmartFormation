import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import formationService from '../services/formationService';
import LoadingSpinner from '../components/LoadingSpinner';
import useDebounce from '../hooks/useDebounce';
import '../styles/formations.css';

const LEVEL_LABELS = { BEGINNER: 'Débutant', INTERMEDIATE: 'Intermédiaire', ADVANCED: 'Avancé' };
const LEVEL_COLORS = { BEGINNER: '#059669', INTERMEDIATE: '#d97706', ADVANCED: '#dc2626' };

const Formations = () => {
  const navigate = useNavigate();
  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);
  const [filters, setFilters] = useState({
    category: '',
    level: '',
    page: 1,
  });

  const fetchFormations = useCallback(async () => {
    setLoading(true);
    try {
      const result = await formationService.getAllFormations({
        published: true,
        ...filters,
      });
      setFormations(result.data);
    } catch (error) {
      console.error('Erreur lors du chargement des formations:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchFormations();
  }, [fetchFormations]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value, page: 1 }));
  };

  // Client-side text search on debounced term
  const filteredFormations = useMemo(() => {
    if (!debouncedSearch.trim()) return formations;
    const q = debouncedSearch.toLowerCase();
    return formations.filter(
      (f) =>
        f.title.toLowerCase().includes(q) ||
        f.description?.toLowerCase().includes(q) ||
        f.category?.toLowerCase().includes(q)
    );
  }, [formations, debouncedSearch]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="formations-page fade-in-up">
      {/* Hero */}
      <div className="formations-hero">
        <div className="hero-content">
          <h1>Catalogue de formations</h1>
          <p>Développez vos compétences techniques avec nos cours vidéo, exercices pratiques et quiz de validation.</p>
        </div>
        <div className="hero-stats">
          <div className="hero-stat">
            <span className="stat-num">{formations.length}</span>
            <span className="stat-label">Formations</span>
          </div>
          <div className="hero-stat">
            <span className="stat-num">{formations.reduce((s, f) => s + (f.modules?.length || 0), 0)}</span>
            <span className="stat-label">Modules</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="formations-toolbar">
        <div className="toolbar-filters">
          <div className="search-input-wrap">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder="Rechercher une formation…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button className="search-clear" onClick={() => setSearchTerm('')}>✕</button>
            )}
          </div>
          <select name="category" value={filters.category} onChange={handleFilterChange} className="filter-select">
            <option value="">Toutes les catégories</option>
            <option value="Programmation">Programmation</option>
            <option value="Bases de Données">Bases de Données</option>
            <option value="Cloud">Cloud</option>
            <option value="DevOps">DevOps</option>
            <option value="Sécurité">Sécurité</option>
            <option value="Automatisation">Automatisation</option>
          </select>
          <select name="level" value={filters.level} onChange={handleFilterChange} className="filter-select">
            <option value="">Tous les niveaux</option>
            <option value="BEGINNER">Débutant</option>
            <option value="INTERMEDIATE">Intermédiaire</option>
            <option value="ADVANCED">Avancé</option>
          </select>
        </div>
        <span className="toolbar-count">{filteredFormations.length} formation{filteredFormations.length > 1 ? 's' : ''}</span>
      </div>

      {/* Grid */}
      <div className="formations-grid">
        {filteredFormations.length > 0 ? (
          filteredFormations.map((f, idx) => (
            <div key={f.id} className="formation-card" onClick={() => navigate(`/formations/${f.id}`)} style={{ animationDelay: `${idx * 0.05}s` }}>
              <div className="card-top">
                <span className="card-category">{f.category}</span>
                <span className="card-level" style={{ background: LEVEL_COLORS[f.level] + '18', color: LEVEL_COLORS[f.level] }}>
                  {LEVEL_LABELS[f.level] || f.level}
                </span>
              </div>
              <h3 className="card-title">{f.title}</h3>
              <p className="card-desc">{f.description}</p>
              <div className="card-footer">
                <div className="card-meta">
                  <span>📚 {f.modules?.length || 0} modules</span>
                  <span>⏱️ {f.duration}h</span>
                  <span>👥 {f._count?.progressions || 0}</span>
                </div>
                <span className="card-arrow">→</span>
              </div>
            </div>
          ))
        ) : (
          <div className="no-data">
            <div className="no-data-icon">📭</div>
            <h3>Aucune formation trouvée</h3>
            <p>Essayez de modifier vos filtres</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Formations;
