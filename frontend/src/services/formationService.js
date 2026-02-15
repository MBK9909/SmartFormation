import API from './api';

// Service des formations
const formationService = {
  /**
   * Récupérer toutes les formations
   */
  getAllFormations: async (params = {}) => {
    const response = await API.get('/formations', { params });
    return response.data;
  },

  /**
   * Récupérer une formation par ID
   */
  getFormationById: async (id) => {
    const response = await API.get(`/formations/${id}`);
    return response.data.data;
  },

  /**
   * Créer une formation
   */
  createFormation: async (data) => {
    const response = await API.post('/formations', data);
    return response.data.data;
  },

  /**
   * Mettre à jour une formation
   */
  updateFormation: async (id, data) => {
    const response = await API.put(`/formations/${id}`, data);
    return response.data.data;
  },

  /**
   * Supprimer une formation
   */
  deleteFormation: async (id) => {
    const response = await API.delete(`/formations/${id}`);
    return response.data;
  },

  /**
   * Publier une formation
   */
  publishFormation: async (id) => {
    const response = await API.post(`/formations/${id}/publish`);
    return response.data.data;
  },

  /**
   * S'inscrire à une formation
   */
  enrollFormation: async (id) => {
    const response = await API.post(`/formations/${id}/enroll`);
    return response.data.data;
  },

  /**
   * Récupérer mes formations
   */
  getUserFormations: async () => {
    const response = await API.get('/formations/user/my-formations');
    return response.data.data;
  },

  /**
   * Récupérer les modules d'une formation
   */
  getFormationModules: async (formationId) => {
    const response = await API.get(`/modules/formation/${formationId}`);
    return response.data.data;
  },

  /**
   * Récupérer la progression de l'utilisateur
   */
  getUserProgress: async (formationId) => {
    const response = await API.get(`/modules/progression/${formationId}`);
    return response.data.data;
  },
};

export default formationService;
