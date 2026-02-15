import API from './api';

// Service d'authentification
const authService = {
  /**
   * Inscription
   */
  register: async (email, password, firstName, lastName, company) => {
    const response = await API.post('/auth/register', {
      email,
      password,
      firstName,
      lastName,
      company,
    });
    return response.data.data;
  },

  /**
   * Connexion
   */
  login: async (email, password) => {
    const response = await API.post('/auth/login', {
      email,
      password,
    });
    return response.data.data;
  },

  /**
   * Récupérer le profil
   */
  getProfile: async () => {
    const response = await API.get('/auth/me');
    return response.data.data;
  },

  /**
   * Mettre à jour le profil
   */
  updateProfile: async (data) => {
    const response = await API.put('/auth/profile', data);
    return response.data.data;
  },

  /**
   * Changer le mot de passe
   */
  changePassword: async (oldPassword, newPassword) => {
    const response = await API.put('/auth/change-password', {
      oldPassword,
      newPassword,
    });
    return response.data;
  },

  /**
   * Uploader une photo de profil
   */
  uploadAvatar: async (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    const response = await API.post('/auth/upload-avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  },

  /**
   * Récupérer tous les utilisateurs (admin/formateur)
   */
  getAllUsers: async () => {
    const response = await API.get('/auth/users');
    return response.data.data;
  },

  /**
   * Récupérer un utilisateur avec sa progression (admin/formateur)
   */
  getUserById: async (userId) => {
    const response = await API.get(`/auth/users/${userId}`);
    return response.data.data;
  },

  /**
   * Modifier le rôle d'un utilisateur (admin)
   */
  updateUserRole: async (userId, role) => {
    const response = await API.put(`/auth/users/${userId}/role`, { role });
    return response.data.data;
  },

  /**
   * Réinitialiser le mot de passe d'un utilisateur (admin)
   */
  adminResetPassword: async (userId, newPassword) => {
    const response = await API.put(`/auth/users/${userId}/reset-password`, { newPassword });
    return response.data;
  },

  /**
   * Logout (côté client)
   */
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

export default authService;
