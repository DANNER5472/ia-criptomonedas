import api from './api';

export const analysisService = {
  // Analizar una criptomoneda
  analyzeCrypto: async (input) => {
    try {
      const response = await api.post('/analysis/analyze', { input });
      return response.data;
    } catch (error) {
      console.error('Error al analizar crypto:', error);
      throw error;
    }
  },

  // Obtener historial de análisis
  getHistory: async () => {
    try {
      const response = await api.get('/analysis/history');
      return response.data;
    } catch (error) {
      console.error('Error al obtener historial:', error);
      throw error;
    }
  }
};