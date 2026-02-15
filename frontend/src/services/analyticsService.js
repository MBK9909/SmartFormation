import API from './api';

// Service des analytics
const analyticsService = {
  /**
   * Récupérer les statistiques globales
   */
  getGlobalStats: async () => {
    const response = await API.get('/stats/global');
    return response.data.data;
  },

  /**
   * Récupérer les statistiques d'une formation
   */
  getFormationStats: async (id) => {
    const response = await API.get(`/stats/formations/${id}`);
    return response.data.data;
  },

  /**
   * Récupérer mes statistiques
   */
  getMyStats: async () => {
    const response = await API.get('/stats/user/me');
    return response.data.data;
  },

  /**
   * Récupérer les statistiques d'un utilisateur
   */
  getUserStats: async (userId) => {
    const response = await API.get(`/stats/user/${userId}`);
    return response.data.data;
  },

  /**
   * Générer les recommandations
   */
  generateRecommendations: async (userId = null) => {
    const response = await API.post('/stats/recommendations/generate', {
      ...(userId && { userId }),
    });
    return response.data.data;
  },

  /**
   * Récupérer mes recommandations
   */
  getMyRecommendations: async () => {
    const response = await API.get('/stats/recommendations/my');
    return response.data.data;
  },

  /**
   * Récupérer les recommandations d'un utilisateur
   */
  getUserRecommendations: async (userId) => {
    const response = await API.get(`/stats/recommendations/${userId}`);
    return response.data.data;
  },
};

export default analyticsService;
