const express = require('express');
const router = express.Router();
const { analyzeCryptocurrency } = require('../services/blockchainAnalyzer');

// Middleware de autenticación (usa el global del server.js)
const authenticateToken = global.authenticateToken;

// ============================================
// RUTA PRINCIPAL: ANÁLISIS DE CRIPTOMONEDAS
// ============================================

/**
 * POST /api/crypto/analyze
 * Analiza una criptomoneda y detecta fraudes
 */
router.post('/analyze', authenticateToken, async (req, res) => {
  try {
    const { cryptoIdentifier } = req.body;

    if (!cryptoIdentifier) {
      return res.status(400).json({
        success: false,
        error: 'Se requiere el nombre o dirección de la criptomoneda'
      });
    }

    console.log(`\n📊 === NUEVA SOLICITUD DE ANÁLISIS ===`);
    console.log(`Usuario: ${req.user.email}`);
    console.log(`Criptomoneda: ${cryptoIdentifier}`);
    console.log(`Timestamp: ${new Date().toISOString()}`);
    
    const result = await analyzeCryptocurrency(cryptoIdentifier);
    
    if (result.success) {
      console.log(`✅ Análisis exitoso: ${result.data.name} - Score: ${result.data.riskScore}/100`);
      if (result.data.fraudType) {
        console.log(`⚠️  FRAUDE DETECTADO: ${result.data.fraudType.type.toUpperCase()}`);
      }
    } else {
      console.log(`❌ Error en análisis: ${result.error}`);
    }
    
    res.json(result);
  } catch (error) {
    console.error('❌ Error crítico en /analyze:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor al analizar la criptomoneda'
    });
  }
});

// ============================================
// OTRAS RUTAS (Si tienes un cryptoController)
// ============================================

// Intentar cargar el controlador si existe
let cryptoController;
try {
  cryptoController = require('../controllers/cryptoController');
  
  // GET /api/crypto/top - Obtener top criptomonedas
  router.get('/top', authenticateToken, cryptoController.getTopCryptos);

  // GET /api/crypto/details/:coinId - Obtener detalles de una cripto
  router.get('/details/:coinId', authenticateToken, cryptoController.getCryptoDetails);

  // GET /api/crypto/chart/:coinId - Obtener gráfico histórico
  router.get('/chart/:coinId', authenticateToken, cryptoController.getMarketChart);

  // GET /api/crypto/search - Buscar criptomonedas
  router.get('/search', authenticateToken, cryptoController.searchCrypto);

  // GET /api/crypto/global - Datos globales del mercado
  router.get('/global', authenticateToken, cryptoController.getGlobalData);

  // GET /api/crypto/trending - Criptomonedas en tendencia
  router.get('/trending', authenticateToken, cryptoController.getTrending);

  console.log('✅ Rutas adicionales de crypto cargadas desde cryptoController');
} catch (error) {
  console.log('⚠️  cryptoController no encontrado, solo ruta /analyze disponible');
}

module.exports = router;