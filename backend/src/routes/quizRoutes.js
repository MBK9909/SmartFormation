// Routes des quiz
const express = require('express');
const quizController = require('../controllers/quizController');
const { protect, authorize } = require('../middlewares/auth');
const { validateQuiz } = require('../middlewares/validation');

const router = express.Router();

/**
 * @route POST /api/quizzes
 * @desc Créer un nouveau quiz
 * @access Protected (ADMIN, FORMATEUR)
 */
router.post('/', protect, authorize('ADMIN', 'FORMATEUR'), validateQuiz, quizController.createQuiz);

/**
 * @route GET /api/modules/:moduleId/quizzes
 * @desc Récupérer tous les quiz d'un module
 * @access Public
 */
router.get('/module/:moduleId', quizController.getModuleQuizzes);

/**
 * @route GET /api/quizzes/:id
 * @desc Récupérer un quiz avec ses questions
 * @access Public
 */
router.get('/:id', quizController.getQuizWithQuestions);

/**
 * @route POST /api/quizzes/:id/questions
 * @desc Ajouter une question au quiz
 * @access Protected (ADMIN, FORMATEUR)
 */
router.post('/:id/questions', protect, authorize('ADMIN', 'FORMATEUR'), quizController.addQuestion);

/**
 * @route POST /api/quizzes/:id/submit
 * @desc Soumettre une réponse de quiz
 * @access Protected
 */
router.post('/:id/submit', protect, quizController.submitQuizResponse);

/**
 * @route GET /api/quizzes/:id/results
 * @desc Récupérer les résultats d'un utilisateur pour un quiz
 * @access Protected
 */
router.get('/:id/results', protect, quizController.getUserQuizResults);

/**
 * @route GET /api/quizzes/:id/best-score
 * @desc Récupérer le meilleur score d'un utilisateur pour un quiz
 * @access Protected
 */
router.get('/:id/best-score', protect, quizController.getBestQuizScore);

module.exports = router;
