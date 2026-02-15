import API from './api';

// Service des modules
const moduleService = {
  /**
   * Récupérer un module
   */
  getModuleById: async (id) => {
    const response = await API.get(`/modules/${id}`);
    return response.data.data;
  },

  /**
   * Créer un module
   */
  createModule: async (data) => {
    const response = await API.post('/modules', data);
    return response.data.data;
  },

  /**
   * Mettre à jour un module
   */
  updateModule: async (id, data) => {
    const response = await API.put(`/modules/${id}`, data);
    return response.data.data;
  },

  /**
   * Supprimer un module
   */
  deleteModule: async (id) => {
    const response = await API.delete(`/modules/${id}`);
    return response.data;
  },

  /**
   * Marquer un module comme complété
   */
  markModuleCompleted: async (id, progressionId) => {
    const response = await API.post(`/modules/${id}/complete`, { progressionId });
    return response.data.data;
  },
};

export default moduleService;
