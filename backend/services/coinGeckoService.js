const axios = require('axios');

const COINGECKO_API = 'https://api.coingecko.com/api/v3';

// Sistema de caché simple
const cache = {
  topCryptos: { data: null, timestamp: 0 },
  globalData: { data: null, timestamp: 0 },
  trending: { data: null, timestamp: 0 }
};

const CACHE_DURATION = 60000; // 1 minuto en milisegundos

class CoinGeckoService {
  
  // Verificar si el caché es válido
  isCacheValid(cacheKey) {
    const cached = cache[cacheKey];
    return cached.data && (Date.now() - cached.timestamp) < CACHE_DURATION;
  }

  // Obtener lista de criptomonedas principales
  async getTopCryptos(limit = 50) {
    try {
      // Si hay caché válido, devolverlo
      if (this.isCacheValid('topCryptos')) {
        console.log('✅ Usando caché para top cryptos');
        return cache.topCryptos.data;
      }

      console.log('🌐 Consultando CoinGecko API...');
      const response = await axios.get(`${COINGECKO_API}/coins/markets`, {
        params: {
          vs_currency: 'usd',
          order: 'market_cap_desc',
          per_page: limit,
          page: 1,
          sparkline: true,
          price_change_percentage: '24h,7d'
        }
      });

      // Guardar en caché
      cache.topCryptos = {
        data: response.data,
        timestamp: Date.now()
      };

      return response.data;
    } catch (error) {
      // Si hay error pero tenemos caché antiguo, usarlo
      if (cache.topCryptos.data) {
        console.log('⚠️ Error en API, usando caché antiguo');
        return cache.topCryptos.data;
      }
      
      console.error('Error al obtener top cryptos:', error.message);
      throw new Error('Error al consultar CoinGecko API');
    }
  }

  // Obtener datos detallados de una criptomoneda específica
  async getCryptoDetails(coinId) {
    try {
      const response = await axios.get(`${COINGECKO_API}/coins/${coinId}`, {
        params: {
          localization: false,
          tickers: false,
          community_data: true,
          developer_data: true,
          sparkline: true
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Error al obtener detalles de ${coinId}:`, error.message);
      throw new Error('Error al consultar datos de la criptomoneda');
    }
  }

  // Obtener datos de mercado históricos
  async getMarketChart(coinId, days = 30) {
    try {
      const response = await axios.get(`${COINGECKO_API}/coins/${coinId}/market_chart`, {
        params: {
          vs_currency: 'usd',
          days: days,
          interval: days > 90 ? 'daily' : 'hourly'
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Error al obtener histórico de ${coinId}:`, error.message);
      throw new Error('Error al consultar histórico de precios');
    }
  }

  // Buscar criptomonedas por nombre o símbolo
  async searchCrypto(query) {
    try {
      const response = await axios.get(`${COINGECKO_API}/search`, {
        params: { query }
      });
      return response.data;
    } catch (error) {
      console.error('Error en búsqueda:', error.message);
      throw new Error('Error al buscar criptomoneda');
    }
  }

  // Obtener datos globales del mercado
  async getGlobalData() {
    try {
      // Si hay caché válido, devolverlo
      if (this.isCacheValid('globalData')) {
        console.log('✅ Usando caché para datos globales');
        return cache.globalData.data;
      }

      console.log('🌐 Consultando datos globales de CoinGecko...');
      const response = await axios.get(`${COINGECKO_API}/global`);
      
      // Guardar en caché
      cache.globalData = {
        data: response.data.data,
        timestamp: Date.now()
      };

      return response.data.data;
    } catch (error) {
      // Si hay error pero tenemos caché antiguo, usarlo
      if (cache.globalData.data) {
        console.log('⚠️ Error en API, usando caché antiguo para datos globales');
        return cache.globalData.data;
      }

      console.error('Error al obtener datos globales:', error.message);
      throw new Error('Error al consultar datos globales del mercado');
    }
  }

  // Obtener información de trending (tendencias)
  async getTrending() {
    try {
      // Si hay caché válido, devolverlo
      if (this.isCacheValid('trending')) {
        console.log('✅ Usando caché para trending');
        return cache.trending.data;
      }

      console.log('🌐 Consultando trending de CoinGecko...');
      const response = await axios.get(`${COINGECKO_API}/search/trending`);
      
      // Guardar en caché
      cache.trending = {
        data: response.data,
        timestamp: Date.now()
      };

      return response.data;
    } catch (error) {
      // Si hay error pero tenemos caché antiguo, usarlo
      if (cache.trending.data) {
        console.log('⚠️ Error en API, usando caché antiguo para trending');
        return cache.trending.data;
      }

      console.error('Error al obtener trending:', error.message);
      throw new Error('Error al consultar criptomonedas en tendencia');
    }
  }
}

module.exports = new CoinGeckoService();