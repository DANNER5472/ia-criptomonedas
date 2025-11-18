const jwt = require('jsonwebtoken');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Token no proporcionado' });
    }

    // ✅ CORREGIDO: Usar global.JWT_SECRET en lugar de process.env.JWT_SECRET
    const JWT_SECRET = global.JWT_SECRET || process.env.JWT_SECRET || 'tu_clave_secreta_super_segura_cambiar_en_produccion';
    
    const decoded = jwt.verify(token, JWT_SECRET);

    req.usuario = decoded;
    req.user = decoded; // Para compatibilidad
    next();
  } catch (error) {
    console.error('Error en autenticación:', error);
    return res.status(401).json({ error: 'Token inválido' });
  }
};

module.exports = authMiddleware;