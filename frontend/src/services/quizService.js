import API from './api';

// Service des quiz
const quizService = {
  /**
   * Récupérer un quiz
   */
  getQuizById: async (id) => {
    const response = await API.get(`/quizzes/${id}`);
    return response.data.data;
  },

  /**
   * Créer un quiz
   */
  createQuiz: async (data) => {
    const response = await API.post('/quizzes', data);
    return response.data.data;
  },

  /**
   * Récupérer tous les quiz d'un module
   */
  getModuleQuizzes: async (moduleId) => {
    const response = await API.get(`/quizzes/module/${moduleId}`);
    return response.data.data;
  },

  /**
   * Ajouter une question
   */
  addQuestion: async (quizId, data) => {
    const response = await API.post(`/quizzes/${quizId}/questions`, data);
    return response.data.data;
  },

  /**
   * Soumettre une réponse de quiz
   */
  submitQuizResponse: async (quizId, answers, timeSpent) => {
    const response = await API.post(`/quizzes/${quizId}/submit`, {
      answers,
      timeSpent,
    });
    return response.data.data;
  },

  /**
   * Récupérer les résultats
   */
  getUserQuizResults: async (quizId) => {
    const response = await API.get(`/quizzes/${quizId}/results`);
    return response.data.data;
  },

  /**
   * Récupérer le meilleur score
   */
  getBestQuizScore: async (quizId) => {
    const response = await API.get(`/quizzes/${quizId}/best-score`);
    return response.data.data;
  },
};

export default quizService;
