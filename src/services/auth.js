import { authAPI } from './api';

export const authService = {
  login: async (email, password) => {
    const response = await authAPI.login({ email, password });
    return response;
  },

  verificar2FA: async (usuarioId, codigo) => {
    const response = await authAPI.verificar2FA({ usuarioId, codigo });
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.usuario));
    return response;
  },

  logout: async () => {
    await authAPI.logout();
  },

  isAuthenticated: () => {
    return localStorage.getItem('token') !== null;
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  registro: async (userData) => {
    const response = await authAPI.registro(userData);
    return response;
  }
};

export default authService;