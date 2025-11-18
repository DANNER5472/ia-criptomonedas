import api from './api';

export const cryptoService = {
  // Obtener top criptomonedas
  getTopCryptos: async (limit = 50) => {
    try {
      const response = await api.get(`/crypto/top?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener top cryptos:', error);
      throw error;
    }
  },

  // Obtener detalles de una criptomoneda
  getCryptoDetails: async (coinId) => {
    try {
      const response = await api.get(`/crypto/details/${coinId}`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener detalles:', error);
      throw error;
    }
  },

  // Obtener gráfico histórico
  getMarketChart: async (coinId, days = 30) => {
    try {
      const response = await api.get(`/crypto/chart/${coinId}?days=${days}`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener gráfico:', error);
      throw error;
    }
  },

  // Buscar criptomonedas
  searchCrypto: async (query) => {
    try {
      const response = await api.get(`/crypto/search?query=${query}`);
      return response.data;
    } catch (error) {
      console.error('Error en búsqueda:', error);
      throw error;
    }
  },

  // Obtener datos globales
  getGlobalData: async () => {
    try {
      const response = await api.get('/crypto/global');
      return response.data;
    } catch (error) {
      console.error('Error al obtener datos globales:', error);
      throw error;
    }
  },

  // Obtener trending
  getTrending: async () => {
    try {
      const response = await api.get('/crypto/trending');
      return response.data;
    } catch (error) {
      console.error('Error al obtener trending:', error);
      throw error;
    }
  }
};