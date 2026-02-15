import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import moduleService from '../services/moduleService';
import formationService from '../services/formationService';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import '../styles/module-detail.css';

/* ---------- helpers ---------- */

/** Transforme une URL YouTube classique en URL embed */
function toEmbedUrl(url) {
  if (!url) return null;
  const match1 = url.match(/(?:youtube\.com\/watch\?v=)([\w-]+)/);
  if (match1) return `https://www.youtube.com/embed/${match1[1]}`;
  const match2 = url.match(/(?:youtu\.be\/)([\w-]+)/);
  if (match2) return `https://www.youtube.com/embed/${match2[1]}`;
  if (url.includes('youtube.com/embed/')) return url;
  return null;
}

/** Rendu simple du markdown-like content */
function renderContent(text) {
  if (!text) return null;
  const lines = text.split('\n');
  const elements = [];
  let inCodeBlock = false;
  let codeLines = [];
  let codeLang = '';

  const flushCode = () => {
    if (codeLines.length) {
      elements.push(
        <pre key={`code-${elements.length}`} className="code-block">
          <div className="code-lang">{codeLang || 'code'}</div>
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      codeLines = [];
      codeLang = '';
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith('```')) {
      if (inCodeBlock) {
        flushCode();
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
        codeLang = line.slice(3).trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    if (line.startsWith('## ')) {
      elements.push(<h2 key={i} className="md-h2">{formatInline(line.slice(3))}</h2>);
    } else if (line.startsWith('### ')) {
      elements.push(<h3 key={i} className="md-h3">{formatInline(line.slice(4))}</h3>);
    } else if (line.startsWith('# ')) {
      elements.push(<h1 key={i} className="md-h1">{formatInline(line.slice(2))}</h1>);
    } else if (line.match(/^\d+\.\s/)) {
      elements.push(<p key={i} className="md-li md-ol">{formatInline(line)}</p>);
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      elements.push(<p key={i} className="md-li">{formatInline(line)}</p>);
    } else if (line.startsWith('> ')) {
      elements.push(<blockquote key={i} className="md-quote">{formatInline(line.slice(2))}</blockquote>);
    } else if (line.startsWith('⚠️') || line.startsWith('💡') || line.startsWith('📌')) {
      elements.push(<div key={i} className="md-callout">{formatInline(line)}</div>);
    } else if (line.trim() === '') {
      elements.push(<div key={i} className="md-spacer" />);
    } else {
      elements.push(<p key={i} className="md-p">{formatInline(line)}</p>);
    }
  }

  if (inCodeBlock) flushCode();
  return elements;
}

/** Format inline markdown: **bold**, `code`, *italic* */
function formatInline(text) {
  const parts = [];
  const regex = /(\*\*(.+?)\*\*|`(.+?)`|\*(.+?)\*)/g;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    if (match[2]) {
      parts.push(<strong key={key++}>{match[2]}</strong>);
    } else if (match[3]) {
      parts.push(<code key={key++} className="inline-code">{match[3]}</code>);
    } else if (match[4]) {
      parts.push(<em key={key++}>{match[4]}</em>);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length ? parts : text;
}

/* ---------- component ---------- */

const ModuleDetail = () => {
  const { moduleId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [moduleData, setModuleData] = useState(null);
  const [allModules, setAllModules] = useState([]);
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState('cours');

  useEffect(() => {
    const fetchModule = async () => {
      setLoading(true);
      try {
        const data = await moduleService.getModuleById(parseInt(moduleId));
        setModuleData(data);

        if (data.formationId) {
          const formation = await formationService.getFormationById(data.formationId);
          if (formation?.modules) {
            setAllModules([...formation.modules].sort((a, b) => a.order - b.order));
          }
        }

        setActiveTab('cours');
        window.scrollTo(0, 0);
      } catch (error) {
        setToast({
          type: 'error',
          message: error.response?.data?.error?.message || 'Impossible de charger le module',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchModule();
  }, [moduleId]);

  const embedUrl = useMemo(() => toEmbedUrl(moduleData?.videoUrl), [moduleData?.videoUrl]);

  const currentIndex = allModules.findIndex((m) => m.id === parseInt(moduleId));
  const prevModule = currentIndex > 0 ? allModules[currentIndex - 1] : null;
  const nextModule = currentIndex < allModules.length - 1 ? allModules[currentIndex + 1] : null;

  if (loading) return <LoadingSpinner />;

  if (!moduleData) {
    return (
      <div className="module-detail-page">
        <div className="module-card">
          <h2>Module introuvable</h2>
          <button className="btn" onClick={() => navigate('/formations')}>
            Retour aux formations
          </button>
        </div>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </div>
    );
  }

  return (
    <div className="module-detail-page">
      {/* Breadcrumb */}
      <div className="module-breadcrumb">
        <button className="link" onClick={() => navigate('/formations')}>Formations</button>
        <span className="sep">›</span>
        <button className="link" onClick={() => navigate(`/formations/${moduleData.formationId}`)}>
          {moduleData.formation?.title || 'Formation'}
        </button>
        <span className="sep">›</span>
        <span className="current">{moduleData.title}</span>
      </div>

      <div className="module-layout">
        {/* Sidebar */}
        <aside className="module-sidebar">
          <h4 className="sidebar-title">📚 Modules</h4>
          <ul className="sidebar-list">
            {allModules.map((m, idx) => (
              <li
                key={m.id}
                className={`sidebar-item ${m.id === parseInt(moduleId) ? 'active' : ''}`}
                onClick={() => navigate(`/modules/${m.id}`)}
              >
                <span className="sidebar-num">{idx + 1}</span>
                <span className="sidebar-name">{m.title}</span>
                <span className="sidebar-dur">{m.duration} min</span>
              </li>
            ))}
          </ul>
        </aside>

        {/* Main content */}
        <main className="module-main">
          <div className="module-header">
            <div className="module-order-badge">Module {moduleData.order}</div>
            <h1 className="module-title">{moduleData.title}</h1>
            <p className="module-desc">{moduleData.description}</p>
            <div className="module-meta-bar">
              <span>⏱️ {moduleData.duration} minutes</span>
              {moduleData.quizzes?.length > 0 && (
                <span>📝 {moduleData.quizzes.length} quiz{moduleData.quizzes.length > 1 ? 'zes' : ''}</span>
              )}
              {embedUrl && <span>🎬 Vidéo incluse</span>}
            </div>
          </div>

          {/* Tabs */}
          <div className="module-tabs">
            <button className={`tab ${activeTab === 'cours' ? 'active' : ''}`} onClick={() => setActiveTab('cours')}>
              📖 Cours
            </button>
            <button className={`tab ${activeTab === 'quiz' ? 'active' : ''}`} onClick={() => setActiveTab('quiz')}>
              📝 Quiz ({moduleData.quizzes?.length || 0})
            </button>
          </div>

          {/* Cours tab */}
          {activeTab === 'cours' && (
            <div className="tab-content">
              {embedUrl && (
                <section className="video-section">
                  <h2 className="section-title">🎬 Vidéo du cours</h2>
                  <div className="video-wrapper">
                    <iframe
                      src={embedUrl}
                      title={moduleData.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  </div>
                </section>
              )}

              <section className="content-section">
                <h2 className="section-title">📄 Contenu du cours</h2>
                <div className="content-rendered">
                  {moduleData.content ? renderContent(moduleData.content) : <p className="no-content">Aucun contenu disponible pour ce module.</p>}
                </div>
              </section>

              {moduleData.quizzes?.length > 0 && (
                <div className="cta-quiz-banner">
                  <div className="cta-text">
                    <h3>✅ Vous avez terminé le cours ?</h3>
                    <p>Testez vos connaissances en passant le quiz de ce module !</p>
                  </div>
                  <button className="btn btn-primary btn-lg" onClick={() => setActiveTab('quiz')}>
                    Passer au Quiz →
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Quiz tab */}
          {activeTab === 'quiz' && (
            <div className="tab-content">
              {moduleData.quizzes?.length > 0 ? (
                <div className="quiz-grid">
                  {moduleData.quizzes.map((q) => (
                    <div key={q.id} className="quiz-card">
                      <div className="quiz-card-header">
                        <h3>{q.title}</h3>
                        {q.status === 'PUBLISHED' && <span className="badge badge-green">Publié</span>}
                        {q.status === 'DRAFT' && <span className="badge badge-gray">Brouillon</span>}
                      </div>
                      {q.description && <p className="quiz-card-desc">{q.description}</p>}
                      <div className="quiz-card-meta">
                        <span>🎯 Score requis : {q.passingScore}%</span>
                        {q.timeLimit && <span>⏱️ {Math.floor(q.timeLimit / 60)} min</span>}
                        <span>❓ {q.questions?.length || 0} questions</span>
                      </div>
                      <button
                        className="btn btn-primary btn-block"
                        onClick={() => navigate(`/quizzes/${q.id}`)}
                        disabled={q.status !== 'PUBLISHED'}
                      >
                        {q.status === 'PUBLISHED' ? '🚀 Démarrer le quiz' : '🔒 Non disponible'}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <p>Aucun quiz disponible pour ce module.</p>
                  <p>Continuez à étudier le cours pour le moment !</p>
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="module-nav">
            {prevModule ? (
              <button className="btn btn-nav btn-prev" onClick={() => navigate(`/modules/${prevModule.id}`)}>
                ← {prevModule.title}
              </button>
            ) : <div />}
            {nextModule ? (
              <button className="btn btn-nav btn-next" onClick={() => navigate(`/modules/${nextModule.id}`)}>
                {nextModule.title} →
              </button>
            ) : (
              <button className="btn btn-nav btn-next" onClick={() => navigate(`/formations/${moduleData.formationId}`)}>
                Retour à la formation →
              </button>
            )}
          </div>
        </main>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default ModuleDetail;
