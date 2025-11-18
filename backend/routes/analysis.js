const express = require('express');
const router = express.Router();
const analysisController = require('../controllers/analysisController');
const authMiddleware = require('../middleware/authMiddleware');

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// POST /api/analysis/analyze - Analizar una criptomoneda
router.post('/analyze', analysisController.analyzeCrypto);

// GET /api/analysis/history - Obtener historial de análisis
router.get('/history', analysisController.getAnalysisHistory);

module.exports = router;