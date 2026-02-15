// Controllers pour les quiz
const quizService = require('../services/quizService');
const { asyncHandler } = require('../middlewares/errorHandler');

/**
 * Endpoint: POST /api/quizzes
 * Créer un nouveau quiz
 */
const createQuiz = asyncHandler(async (req, res) => {
  const { title, description, moduleId, status, passingScore, timeLimit } = req.body;

  const quiz = await quizService.createQuiz({
    title,
    description,
    moduleId: parseInt(moduleId),
    status,
    passingScore,
    timeLimit,
  });

  res.status(201).json({
    success: true,
    message: 'Quiz créé avec succès',
    data: quiz,
  });
});

/**
 * Endpoint: GET /api/modules/:moduleId/quizzes
 * Récupérer tous les quiz d'un module
 */
const getModuleQuizzes = asyncHandler(async (req, res) => {
  const { moduleId } = req.params;

  const quizzes = await quizService.getModuleQuizzes(parseInt(moduleId));

  res.status(200).json({
    success: true,
    data: quizzes,
  });
});

/**
 * Endpoint: GET /api/quizzes/:id
 * Récupérer un quiz avec ses questions
 */
const getQuizWithQuestions = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const quiz = await quizService.getQuizWithQuestions(parseInt(id));

  res.status(200).json({
    success: true,
    data: quiz,
  });
});

/**
 * Endpoint: POST /api/quizzes/:id/questions
 * Ajouter une question au quiz
 */
const addQuestion = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { text, type, options, order, points } = req.body;

  const question = await quizService.addQuestion(parseInt(id), {
    text,
    type,
    options,
    order,
    points,
  });

  res.status(201).json({
    success: true,
    message: 'Question ajoutée avec succès',
    data: question,
  });
});

/**
 * Endpoint: POST /api/quizzes/:id/submit
 * Soumettre une réponse de quiz et calculer le score
 */
const submitQuizResponse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { answers, timeSpent } = req.body;

  const result = await quizService.submitQuizResponse(
    parseInt(id),
    req.user.id,
    answers,
    timeSpent || 0
  );

  res.status(201).json({
    success: true,
    message: 'Quiz soumis avec succès',
    data: {
      passed: result.passed,
      score: result.score,
      maxScore: result.maxScore,
      percentage: result.percentage,
      details: result.quizResponse,
    },
  });
});

/**
 * Endpoint: GET /api/quizzes/:id/results
 * Récupérer les résultats d'un utilisateur pour un quiz
 */
const getUserQuizResults = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const results = await quizService.getUserQuizResults(parseInt(id), req.user.id);

  res.status(200).json({
    success: true,
    data: results,
  });
});

/**
 * Endpoint: GET /api/quizzes/:id/best-score
 * Récupérer le meilleur score d'un utilisateur pour un quiz
 */
const getBestQuizScore = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await quizService.getBestQuizScore(parseInt(id), req.user.id);

  res.status(200).json({
    success: true,
    data: result || { message: 'Aucun résultat trouvé' },
  });
});

module.exports = {
  createQuiz,
  getModuleQuizzes,
  getQuizWithQuestions,
  addQuestion,
  submitQuizResponse,
  getUserQuizResults,
  getBestQuizScore,
};
