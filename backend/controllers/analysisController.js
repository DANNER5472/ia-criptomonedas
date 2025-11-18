const blockchainAnalyzer = require('../services/blockchainAnalyzer');

// Analizar una criptomoneda
exports.analyzeCrypto = async (req, res) => {
  try {
    const { input } = req.body;

    if (!input) {
      return res.status(400).json({
        success: false,
        error: 'Debes proporcionar el nombre o dirección del contrato'
      });
    }

    console.log(`🔍 Solicitud de análisis para: ${input}`);

    // Realizar análisis completo
    const analysis = await blockchainAnalyzer.analyzeCrypto(input);

    console.log('✅ Análisis completado exitosamente');
    console.log(`📊 Score: ${analysis.score}, Riesgo: ${analysis.riskLevel}`);

    // Intentar guardar en historial (SIN bloquear si falla)
    if (req.usuario && req.usuario.id) {
      saveAnalysisToHistory(req.usuario.id, analysis).catch(err => {
        console.log('⚠️ No se pudo guardar en historial (esto no afecta el análisis):', err.message);
      });
    }

    // Devolver el análisis inmediatamente
    res.json({
      success: true,
      data: analysis
    });

  } catch (error) {
    console.error('❌ Error en análisis:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Error al analizar la criptomoneda'
    });
  }
};

// Obtener historial de análisis del usuario
exports.getAnalysisHistory = async (req, res) => {
  try {
    const userId = req.usuario.id;

    const pool = global.pool || require('../config/database');
    
    const [history] = await pool.query(
      `SELECT * FROM analisis_historial 
       WHERE usuario_id = ? 
       ORDER BY fecha_analisis DESC 
       LIMIT 20`,
      [userId]
    );

    res.json({
      success: true,
      data: history
    });

  } catch (error) {
    console.error('Error obteniendo historial:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener historial'
    });
  }
};

// Función auxiliar para guardar en historial (NO debe bloquear el análisis)
async function saveAnalysisToHistory(userId, analysis) {
  try {
    const pool = global.pool || require('../config/database');
    
    await pool.query(
      `INSERT INTO analisis_historial 
       (usuario_id, crypto_name, crypto_symbol, score, risk_level, resultado) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userId,
        analysis.cryptoData?.name || 'Unknown',
        analysis.cryptoData?.symbol || 'N/A',
        analysis.score || 0,
        analysis.riskLevel || 'Unknown',
        JSON.stringify(analysis)
      ]
    );
    
    console.log('💾 Análisis guardado en historial');
    
  } catch (error) {
    console.error('⚠️ Error guardando en historial (no crítico):', error.message);
    // No lanzamos el error - esto no debe detener el análisis
  }
}

module.exports = exports;