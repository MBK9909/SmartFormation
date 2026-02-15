import React, { useEffect, useMemo, useState } from 'react';
import formationService from '../services/formationService';
import moduleService from '../services/moduleService';
import quizService from '../services/quizService';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import { useAuth } from '../context/AuthContext';
import '../styles/creator.css';

const TABS = [
  { key: 'formation', label: 'Formation', icon: '📦' },
  { key: 'module', label: 'Module', icon: '📄' },
  { key: 'quiz', label: 'Quiz', icon: '📝' },
  { key: 'question', label: 'Question', icon: '❓' },
];

const CreatorDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('formation');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [formations, setFormations] = useState([]);
  const [selectedFormationId, setSelectedFormationId] = useState('');
  const [selectedModuleId, setSelectedModuleId] = useState('');

  // Question tab selections
  const [qFormationId, setQFormationId] = useState('');
  const [qModuleId, setQModuleId] = useState('');
  const [moduleQuizzes, setModuleQuizzes] = useState([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(false);

  const [formationForm, setFormationForm] = useState({ title: '', description: '', category: 'Programmation', level: 'BEGINNER', duration: 10 });
  const [moduleForm, setModuleForm] = useState({ title: '', description: '', content: '', videoUrl: '', order: 1, duration: 10 });
  const [quizForm, setQuizForm] = useState({ title: '', description: '', passingScore: 70, timeLimit: 1800, status: 'DRAFT' });
  const [questionForm, setQuestionForm] = useState({ quizId: '', text: '', type: 'MULTIPLE_CHOICE', order: 1, points: 5, optionA: '', optionB: '', optionC: '', optionD: '', correctIndex: 0, trueFalseCorrect: 'true' });

  const modulesForSelectedFormation = useMemo(() => {
    const formation = formations.find((f) => String(f.id) === String(selectedFormationId));
    return formation?.modules || [];
  }, [formations, selectedFormationId]);

  const modulesForQuestionFormation = useMemo(() => {
    const formation = formations.find((f) => String(f.id) === String(qFormationId));
    return formation?.modules || [];
  }, [formations, qFormationId]);

  const fetchFormations = async () => {
    setLoading(true);
    try {
      const result = await formationService.getAllFormations({ published: false, limit: 50, page: 1 });
      setFormations(result.data || []);
    } catch (error) {
      setToast({ type: 'error', message: 'Impossible de charger les formations' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFormations(); }, []);

  useEffect(() => {
    const fetchModuleQuizzes = async () => {
      if (!qModuleId) {
        setModuleQuizzes([]);
        setQuestionForm((p) => ({ ...p, quizId: '' }));
        return;
      }
      setLoadingQuizzes(true);
      try {
        const data = await quizService.getModuleQuizzes(Number(qModuleId));
        setModuleQuizzes(data || []);
        setQuestionForm((p) => ({ ...p, quizId: '' }));
      } catch (error) {
        setModuleQuizzes([]);
        setToast({ type: 'error', message: "Impossible de charger les quiz du module" });
      } finally {
        setLoadingQuizzes(false);
      }
    };

    fetchModuleQuizzes();
  }, [qModuleId]);

  /* ── Handlers ── */
  const onCreateFormation = async (e) => {
    e.preventDefault();
    try {
      await formationService.createFormation({ ...formationForm, duration: Number(formationForm.duration) });
      setToast({ type: 'success', message: 'Formation créée avec succès !' });
      setFormationForm({ title: '', description: '', category: 'Programmation', level: 'BEGINNER', duration: 10 });
      await fetchFormations();
    } catch (error) {
      setToast({ type: 'error', message: error.response?.data?.error?.message || 'Erreur création formation' });
    }
  };

  const onPublishFormation = async (formationId) => {
    try {
      await formationService.publishFormation(formationId);
      setToast({ type: 'success', message: 'Formation publiée !' });
      await fetchFormations();
    } catch (error) {
      setToast({ type: 'error', message: error.response?.data?.error?.message || 'Erreur publication' });
    }
  };

  const onCreateModule = async (e) => {
    e.preventDefault();
    if (!selectedFormationId) { setToast({ type: 'error', message: 'Choisissez une formation' }); return; }
    try {
      await moduleService.createModule({ ...moduleForm, formationId: Number(selectedFormationId), order: Number(moduleForm.order), duration: Number(moduleForm.duration) });
      setToast({ type: 'success', message: 'Module créé avec succès !' });
      setModuleForm({ title: '', description: '', content: '', videoUrl: '', order: 1, duration: 10 });
      await fetchFormations();
    } catch (error) {
      setToast({ type: 'error', message: error.response?.data?.error?.message || 'Erreur création module' });
    }
  };

  const onCreateQuiz = async (e) => {
    e.preventDefault();
    if (!selectedModuleId) { setToast({ type: 'error', message: 'Choisissez un module' }); return; }
    try {
      await quizService.createQuiz({ ...quizForm, moduleId: Number(selectedModuleId), passingScore: Number(quizForm.passingScore), timeLimit: Number(quizForm.timeLimit) });
      setToast({ type: 'success', message: 'Quiz créé avec succès !' });
      setQuizForm({ title: '', description: '', passingScore: 70, timeLimit: 1800, status: 'DRAFT' });
      await fetchFormations();
    } catch (error) {
      setToast({ type: 'error', message: error.response?.data?.error?.message || 'Erreur création quiz' });
    }
  };

  const onAddQuestion = async (e) => {
    e.preventDefault();
    if (!questionForm.quizId) { setToast({ type: 'error', message: 'QuizId requis' }); return; }
    const quizId = Number(questionForm.quizId);
    let options = [];
    if (questionForm.type === 'TRUE_FALSE') {
      const isTrueCorrect = questionForm.trueFalseCorrect === 'true';
      options = [{ text: 'Vrai', isCorrect: isTrueCorrect }, { text: 'Faux', isCorrect: !isTrueCorrect }];
    } else {
      const texts = [questionForm.optionA, questionForm.optionB, questionForm.optionC, questionForm.optionD];
      options = texts.filter((t) => String(t || '').trim().length).map((t, idx) => ({ text: t, isCorrect: idx === Number(questionForm.correctIndex) }));
    }
    if (!options.length) { setToast({ type: 'error', message: 'Ajoutez des options' }); return; }
    try {
      await quizService.addQuestion(quizId, { text: questionForm.text, type: questionForm.type, order: Number(questionForm.order), points: Number(questionForm.points), options });
      setToast({ type: 'success', message: 'Question ajoutée !' });
      setQuestionForm((p) => ({ ...p, text: '', order: Number(p.order) + 1, optionA: '', optionB: '', optionC: '', optionD: '' }));
    } catch (error) {
      setToast({ type: 'error', message: error.response?.data?.error?.message || 'Erreur ajout question' });
    }
  };

  if (loading) return <LoadingSpinner />;

  const publishedCount = formations.filter((f) => f.published).length;
  const draftCount = formations.filter((f) => !f.published).length;

  return (
    <div className="creator-page fade-in-up">
      {/* Header */}
      <div className="creator-header">
        <div>
          <h1>Espace Créateur</h1>
          <p className="creator-subtitle">Gérez vos formations, modules et quiz — {user?.email}</p>
        </div>
        <div className="creator-header-stats">
          <div className="ch-stat"><span className="ch-num">{formations.length}</span><span className="ch-label">Total</span></div>
          <div className="ch-stat"><span className="ch-num ch-pub">{publishedCount}</span><span className="ch-label">Publiées</span></div>
          <div className="ch-stat"><span className="ch-num ch-draft">{draftCount}</span><span className="ch-label">Brouillons</span></div>
        </div>
      </div>

      {/* Tabs */}
      <div className="creator-tabs">
        {TABS.map((t) => (
          <button key={t.key} className={`creator-tab ${activeTab === t.key ? 'active' : ''}`} onClick={() => setActiveTab(t.key)}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="creator-body">
        {/* ── Formation ── */}
        {activeTab === 'formation' && (
          <div className="creator-section">
            <div className="cs-card">
              <h2>Nouvelle formation</h2>
              <form onSubmit={onCreateFormation} className="cs-form">
                <div className="cs-field"><label>Titre</label><input placeholder="Ex: Maîtriser JavaScript" value={formationForm.title} onChange={(e) => setFormationForm((p) => ({ ...p, title: e.target.value }))} required /></div>
                <div className="cs-field"><label>Description</label><textarea rows={3} placeholder="Décrivez la formation…" value={formationForm.description} onChange={(e) => setFormationForm((p) => ({ ...p, description: e.target.value }))} required /></div>
                <div className="cs-row-3">
                  <div className="cs-field"><label>Catégorie</label><select value={formationForm.category} onChange={(e) => setFormationForm((p) => ({ ...p, category: e.target.value }))}><option>Programmation</option><option>Bases de Données</option><option>Cloud</option><option>DevOps</option><option>Sécurité</option></select></div>
                  <div className="cs-field"><label>Niveau</label><select value={formationForm.level} onChange={(e) => setFormationForm((p) => ({ ...p, level: e.target.value }))}><option value="BEGINNER">Débutant</option><option value="INTERMEDIATE">Intermédiaire</option><option value="ADVANCED">Avancé</option></select></div>
                  <div className="cs-field"><label>Durée (h)</label><input type="number" min={1} value={formationForm.duration} onChange={(e) => setFormationForm((p) => ({ ...p, duration: e.target.value }))} /></div>
                </div>
                <button type="submit" className="g-btn g-btn-primary g-btn-block">Créer la formation</button>
              </form>
            </div>

            {/* List */}
            <div className="cs-card">
              <h2>Vos formations</h2>
              {formations.length ? (
                <div className="fm-list">
                  {formations.map((f) => (
                    <div key={f.id} className="fm-row">
                      <div className="fm-row-info">
                        <span className="fm-row-title">{f.title}</span>
                        <span className="fm-row-meta">{f.category} · {f.level} · {f.duration}h · {f.modules?.length || 0} modules</span>
                      </div>
                      <div className="fm-row-actions">
                        <span className={`fm-status ${f.published ? 'pub' : 'draft'}`}>{f.published ? 'Publiée' : 'Brouillon'}</span>
                        {!f.published && <button className="g-btn g-btn-success g-btn-sm" onClick={() => onPublishFormation(f.id)}>Publier</button>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : <p className="cs-empty">Aucune formation créée.</p>}
            </div>
          </div>
        )}

        {/* ── Module ── */}
        {activeTab === 'module' && (
          <div className="creator-section">
            <div className="cs-card">
              <h2>Nouveau module</h2>
              <div className="cs-field" style={{ marginBottom: 16 }}>
                <label>Formation cible</label>
                <select value={selectedFormationId} onChange={(e) => { setSelectedFormationId(e.target.value); setSelectedModuleId(''); }}>
                  <option value="">— Choisir une formation —</option>
                  {formations.map((f) => <option key={f.id} value={f.id}>{f.title} {f.published ? '' : '(brouillon)'}</option>)}
                </select>
              </div>
              <form onSubmit={onCreateModule} className="cs-form">
                <div className="cs-field"><label>Titre</label><input placeholder="Titre du module" value={moduleForm.title} onChange={(e) => setModuleForm((p) => ({ ...p, title: e.target.value }))} required /></div>
                <div className="cs-field"><label>Description</label><input placeholder="Brève description" value={moduleForm.description} onChange={(e) => setModuleForm((p) => ({ ...p, description: e.target.value }))} /></div>
                <div className="cs-field"><label>Contenu (Markdown)</label><textarea rows={5} placeholder="# Titre&#10;Votre contenu ici…" value={moduleForm.content} onChange={(e) => setModuleForm((p) => ({ ...p, content: e.target.value }))} /></div>
                <div className="cs-row-3">
                  <div className="cs-field"><label>URL vidéo</label><input placeholder="https://youtube.com/watch?v=…" value={moduleForm.videoUrl} onChange={(e) => setModuleForm((p) => ({ ...p, videoUrl: e.target.value }))} /></div>
                  <div className="cs-field"><label>Ordre</label><input type="number" min={0} value={moduleForm.order} onChange={(e) => setModuleForm((p) => ({ ...p, order: e.target.value }))} /></div>
                  <div className="cs-field"><label>Durée (min)</label><input type="number" min={1} value={moduleForm.duration} onChange={(e) => setModuleForm((p) => ({ ...p, duration: e.target.value }))} /></div>
                </div>
                <button type="submit" className="g-btn g-btn-primary g-btn-block">Créer le module</button>
              </form>
            </div>
          </div>
        )}

        {/* ── Quiz ── */}
        {activeTab === 'quiz' && (
          <div className="creator-section">
            <div className="cs-card">
              <h2>Nouveau quiz</h2>
              <div className="cs-row-2" style={{ marginBottom: 16 }}>
                <div className="cs-field">
                  <label>Formation</label>
                  <select value={selectedFormationId} onChange={(e) => { setSelectedFormationId(e.target.value); setSelectedModuleId(''); }}>
                    <option value="">— Formation —</option>
                    {formations.map((f) => <option key={f.id} value={f.id}>{f.title}</option>)}
                  </select>
                </div>
                <div className="cs-field">
                  <label>Module</label>
                  <select value={selectedModuleId} onChange={(e) => setSelectedModuleId(e.target.value)} disabled={!selectedFormationId}>
                    <option value="">— Module —</option>
                    {modulesForSelectedFormation.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
                  </select>
                </div>
              </div>
              <form onSubmit={onCreateQuiz} className="cs-form">
                <div className="cs-field"><label>Titre</label><input placeholder="Titre du quiz" value={quizForm.title} onChange={(e) => setQuizForm((p) => ({ ...p, title: e.target.value }))} required /></div>
                <div className="cs-field"><label>Description</label><input placeholder="Description (optionnel)" value={quizForm.description} onChange={(e) => setQuizForm((p) => ({ ...p, description: e.target.value }))} /></div>
                <div className="cs-row-3">
                  <div className="cs-field"><label>Score requis (%)</label><input type="number" min={0} max={100} value={quizForm.passingScore} onChange={(e) => setQuizForm((p) => ({ ...p, passingScore: e.target.value }))} /></div>
                  <div className="cs-field"><label>Temps (sec)</label><input type="number" min={0} value={quizForm.timeLimit} onChange={(e) => setQuizForm((p) => ({ ...p, timeLimit: e.target.value }))} /></div>
                  <div className="cs-field"><label>Statut</label><select value={quizForm.status} onChange={(e) => setQuizForm((p) => ({ ...p, status: e.target.value }))}><option value="DRAFT">Brouillon</option><option value="PUBLISHED">Publié</option></select></div>
                </div>
                <button type="submit" className="g-btn g-btn-primary g-btn-block">Créer le quiz</button>
              </form>
            </div>
          </div>
        )}

        {/* ── Question ── */}
        {activeTab === 'question' && (
          <div className="creator-section">
            <div className="cs-card">
              <h2>Ajouter une question</h2>
              <form onSubmit={onAddQuestion} className="cs-form">
                <div className="cs-row-3">
                  <div className="cs-field">
                    <label>Formation</label>
                    <select
                      value={qFormationId}
                      onChange={(e) => {
                        setQFormationId(e.target.value);
                        setQModuleId('');
                        setModuleQuizzes([]);
                        setQuestionForm((p) => ({ ...p, quizId: '' }));
                      }}
                      required
                    >
                      <option value="">— Choisir une formation —</option>
                      {formations.map((f) => (
                        <option key={f.id} value={f.id}>{f.title}</option>
                      ))}
                    </select>
                  </div>

                  <div className="cs-field">
                    <label>Module</label>
                    <select
                      value={qModuleId}
                      onChange={(e) => setQModuleId(e.target.value)}
                      disabled={!qFormationId}
                      required
                    >
                      <option value="">— Choisir un module —</option>
                      {modulesForQuestionFormation.map((m) => (
                        <option key={m.id} value={m.id}>{m.title}</option>
                      ))}
                    </select>
                  </div>

                  <div className="cs-field">
                    <label>Quiz</label>
                    <select
                      value={questionForm.quizId}
                      onChange={(e) => setQuestionForm((p) => ({ ...p, quizId: e.target.value }))}
                      disabled={!qModuleId || loadingQuizzes}
                      required
                    >
                      <option value="">{loadingQuizzes ? 'Chargement…' : '— Choisir un quiz —'}</option>
                      {moduleQuizzes.map((q) => (
                        <option key={q.id} value={q.id}>{q.title}</option>
                      ))}
                    </select>
                    {!loadingQuizzes && qModuleId && moduleQuizzes.length === 0 && (
                      <span className="cs-hint">Aucun quiz pour ce module. Créez d'abord un quiz.</span>
                    )}
                  </div>
                </div>

                <div className="cs-row-3">
                  <div className="cs-field"><label>Type</label><select value={questionForm.type} onChange={(e) => setQuestionForm((p) => ({ ...p, type: e.target.value }))}><option value="MULTIPLE_CHOICE">Choix multiple</option><option value="TRUE_FALSE">Vrai / Faux</option></select></div>
                  <div className="cs-field"><label>Points</label><input type="number" min={0} value={questionForm.points} onChange={(e) => setQuestionForm((p) => ({ ...p, points: e.target.value }))} /></div>
                  <div className="cs-field"><label>Ordre</label><input type="number" min={0} value={questionForm.order} onChange={(e) => setQuestionForm((p) => ({ ...p, order: e.target.value }))} /></div>
                </div>
                <div className="cs-field"><label>Texte de la question</label><textarea rows={3} placeholder="Écrivez la question…" value={questionForm.text} onChange={(e) => setQuestionForm((p) => ({ ...p, text: e.target.value }))} required /></div>

                {questionForm.type === 'TRUE_FALSE' ? (
                  <div className="cs-row-2">
                    <div className="cs-field"><label>Réponse correcte</label><select value={questionForm.trueFalseCorrect} onChange={(e) => setQuestionForm((p) => ({ ...p, trueFalseCorrect: e.target.value }))}><option value="true">Vrai</option><option value="false">Faux</option></select></div>
                  </div>
                ) : (
                  <>
                    <div className="cs-row-2">
                      <div className="cs-field"><label>Réponse correcte</label><select value={String(questionForm.correctIndex)} onChange={(e) => setQuestionForm((p) => ({ ...p, correctIndex: Number(e.target.value) }))}><option value="0">Option A</option><option value="1">Option B</option><option value="2">Option C</option><option value="3">Option D</option></select></div>
                    </div>
                    <div className="cs-row-2">
                      <div className="cs-field"><label>Option A</label><input placeholder="Option A" value={questionForm.optionA} onChange={(e) => setQuestionForm((p) => ({ ...p, optionA: e.target.value }))} /></div>
                      <div className="cs-field"><label>Option B</label><input placeholder="Option B" value={questionForm.optionB} onChange={(e) => setQuestionForm((p) => ({ ...p, optionB: e.target.value }))} /></div>
                    </div>
                    <div className="cs-row-2">
                      <div className="cs-field"><label>Option C</label><input placeholder="Option C" value={questionForm.optionC} onChange={(e) => setQuestionForm((p) => ({ ...p, optionC: e.target.value }))} /></div>
                      <div className="cs-field"><label>Option D</label><input placeholder="Option D" value={questionForm.optionD} onChange={(e) => setQuestionForm((p) => ({ ...p, optionD: e.target.value }))} /></div>
                    </div>
                  </>
                )}
                <button type="submit" className="g-btn g-btn-primary g-btn-block">Ajouter la question</button>
              </form>
            </div>
          </div>
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default CreatorDashboard;
