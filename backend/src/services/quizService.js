// Service de gestion des quiz et questions
const prisma = require('../config/database');

/**
 * Créer un quiz
 */
const createQuiz = async (data) => {
  const { title, description, moduleId, status, passingScore, timeLimit } = data;

  const quiz = await prisma.quiz.create({
    data: {
      title,
      description,
      moduleId,
      status,
      passingScore,
      timeLimit,
    },
  });

  return quiz;
};

/**
 * Récupérer les quiz d'un module
 */
const getModuleQuizzes = async (moduleId) => {
  const quizzes = await prisma.quiz.findMany({
    where: { moduleId },
    include: {
      questions: {
        orderBy: { order: 'asc' },
        include: { options: { orderBy: { order: 'asc' } } },
      },
      _count: {
        select: { responses: true },
      },
    },
  });

  return quizzes;
};

/**
 * Récupérer un quiz avec les questions
 */
const getQuizWithQuestions = async (quizId) => {
  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: {
      questions: {
        orderBy: { order: 'asc' },
        include: { options: { orderBy: { order: 'asc' } } },
      },
      module: true,
      _count: {
        select: { responses: true },
      },
    },
  });

  if (!quiz) {
    const error = new Error('Quiz non trouvé');
    error.statusCode = 404;
    throw error;
  }

  return quiz;
};

/**
 * Ajouter une question au quiz
 */
const addQuestion = async (quizId, data) => {
  const { text, type, options, order, points } = data;

  const question = await prisma.question.create({
    data: {
      quizId,
      text,
      type,
      order,
      points,
      options: {
        createMany: {
          data: options.map((opt, index) => ({
            text: opt.text,
            isCorrect: opt.isCorrect,
            order: index,
          })),
        },
      },
    },
    include: {
      options: true,
    },
  });

  return question;
};

/**
 * Soumettre une réponse de quiz
 */
const submitQuizResponse = async (quizId, userId, answers, timeSpent) => {
  // Récupérer le quiz
  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: {
      questions: {
        include: { options: true },
      },
    },
  });

  if (!quiz) {
    const error = new Error('Quiz non trouvé');
    error.statusCode = 404;
    throw error;
  }

  // Calculer le score
  let score = 0;
  let maxScore = 0;

  // Créer les réponses utilisateur
  const userAnswers = [];

  for (const answer of answers) {
    const question = quiz.questions.find((q) => q.id === answer.questionId);

    if (!question) continue;

    maxScore += question.points;

    // Vérifier si la réponse est correcte
    if (answer.selectedOptionId) {
      const option = question.options.find((opt) => opt.id === answer.selectedOptionId);

      if (option && option.isCorrect) {
        score += question.points;
      }
    } else if (answer.textAnswer) {
      // Pour les réponses texte, vérification manuelle (non implémentée ici)
      // À implémenter selon votre logique métier
    }

    userAnswers.push({
      questionId: answer.questionId,
      selectedOptionId: answer.selectedOptionId || null,
      textAnswer: answer.textAnswer || null,
    });
  }

  const percentage = (score / maxScore) * 100;
  const passed = percentage >= quiz.passingScore;

  // Créer la réponse
  const quizResponse = await prisma.quizResponse.create({
    data: {
      quizId,
      userId,
      score,
      maxScore,
      percentage: Math.round(percentage * 100) / 100,
      passed,
      timeSpent,
      completedAt: new Date(),
      answers: {
        createMany: {
          data: userAnswers,
        },
      },
    },
    include: {
      answers: true,
    },
  });

  // ── Mettre à jour la progression après soumission du quiz ──
  try {
    const moduleId = quiz.moduleId;

    // Récupérer le module pour trouver la formation
    const module = await prisma.module.findUnique({
      where: { id: moduleId },
      include: { formation: { include: { modules: true } } },
    });

    if (module) {
      const formationId = module.formationId;

      // Trouver ou créer la progression de la formation
      let progression = await prisma.progression.findUnique({
        where: { userId_formationId: { userId, formationId } },
      });

      if (!progression) {
        progression = await prisma.progression.create({
          data: { userId, formationId, progress: 0, status: 'IN_PROGRESS' },
        });
      }

      // Si le quiz est réussi, marquer le module comme complété
      if (passed) {
        const existingModuleProgress = await prisma.moduleProgress.findFirst({
          where: { progressionId: progression.id, moduleId },
        });

        if (!existingModuleProgress) {
          await prisma.moduleProgress.create({
            data: {
              progressionId: progression.id,
              moduleId,
              completed: true,
              completedAt: new Date(),
            },
          });
        } else if (!existingModuleProgress.completed) {
          await prisma.moduleProgress.update({
            where: { id: existingModuleProgress.id },
            data: { completed: true, completedAt: new Date() },
          });
        }
      }

      // Recalculer la progression globale de la formation
      const totalModules = module.formation.modules.length;
      const completedModules = await prisma.moduleProgress.count({
        where: { progressionId: progression.id, completed: true },
      });

      const newProgress = totalModules > 0 ? Math.round((completedModules / totalModules) * 100 * 100) / 100 : 0;
      const isCompleted = completedModules >= totalModules && totalModules > 0;

      await prisma.progression.update({
        where: { id: progression.id },
        data: {
          progress: newProgress,
          status: isCompleted ? 'COMPLETED' : 'IN_PROGRESS',
          lastAccessed: new Date(),
          ...(isCompleted && { completedAt: new Date() }),
        },
      });
    }
  } catch (progressError) {
    console.error('Erreur mise à jour progression:', progressError);
    // On ne bloque pas la soumission du quiz si la mise à jour de la progression échoue
  }

  return {
    quizResponse,
    score,
    maxScore,
    percentage: Math.round(percentage * 100) / 100,
    passed,
  };
};

/**
 * Récupérer les résultats d'un utilisateur pour un quiz
 */
const getUserQuizResults = async (quizId, userId) => {
  const results = await prisma.quizResponse.findMany({
    where: {
      quizId,
      userId,
    },
    include: {
      answers: {
        include: {
          question: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return results;
};

/**
 * Obtenir le meilleur score d'un utilisateur pour un quiz
 */
const getBestQuizScore = async (quizId, userId) => {
  const result = await prisma.quizResponse.findFirst({
    where: {
      quizId,
      userId,
    },
    orderBy: { percentage: 'desc' },
    include: { quiz: true },
  });

  return result;
};

module.exports = {
  createQuiz,
  getModuleQuizzes,
  getQuizWithQuestions,
  addQuestion,
  submitQuizResponse,
  getUserQuizResults,
  getBestQuizScore,
};
