const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const mysql = require('mysql2/promise');

const app = express();

// ============================================
// MIDDLEWARES GLOBALES
// ============================================
app.use(cors());
app.use(express.json());

// ============================================
// CONFIGURACIÓN DE LA BASE DE DATOS
// ============================================
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '5472', 
  database: 'ia_criptomonedas',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Exportar pool para que otros módulos lo usen
global.pool = pool;

// ============================================
// CONFIGURACIÓN DE NODEMAILER
// ============================================
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'tu_email@gmail.com', // Cambia esto
    pass: 'tu_contraseña_de_aplicacion' // Cambia esto
  }
});

global.transporter = transporter;

// ============================================
// CONFIGURACIÓN DE JWT
// ============================================
const JWT_SECRET = 'tu_clave_secreta_super_segura_cambiar_en_produccion';
global.JWT_SECRET = JWT_SECRET;

// ============================================
// MIDDLEWARE DE AUTENTICACIÓN
// ============================================
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token no proporcionado' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido o expirado' });
    }
    req.user = user;
    req.usuario = user; // Para compatibilidad con tu código existente
    next();
  });
};

// Exportar middleware para que otros módulos lo usen
global.authenticateToken = authenticateToken;

// ============================================
// RUTAS DE AUTENTICACIÓN (Inline - sin modularizar)
// ============================================

/**
 * POST /api/register
 * Registra un nuevo usuario
 */
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const [existingUsers] = await pool.query(
      'SELECT id FROM usuarios WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ error: 'El email ya está registrado' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString('hex');

    await pool.query(
      'INSERT INTO usuarios (nombre, email, password, token_verificacion, email_verificado) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, verificationToken, false]
    );

    const verificationUrl = `http://localhost:3000/verify/${verificationToken}`;
    
    const mailOptions = {
      from: 'tu_email@gmail.com',
      to: email,
      subject: 'Verifica tu cuenta en Crypto IA',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">¡Bienvenido a Crypto IA!</h2>
          <p>Hola ${name},</p>
          <p>Para activar tu cuenta, haz clic en el siguiente enlace:</p>
          <a href="${verificationUrl}" style="display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
            Verificar mi cuenta
          </a>
        </div>
      `
    };

    try {
      await transporter.sendMail(mailOptions);
      console.log('✅ Email de verificación enviado a:', email);
    } catch (emailError) {
      console.log('⚠️ No se pudo enviar email de verificación:', emailError.message);
    }

    res.status(201).json({ 
      message: 'Usuario registrado. Por favor verifica tu email.',
      emailSent: true 
    });

  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
});

/**
 * GET /api/verify/:token
 * Verifica el email del usuario
 */
app.get('/api/verify/:token', async (req, res) => {
  try {
    const { token } = req.params;

    const [users] = await pool.query(
      'SELECT id, email_verificado FROM usuarios WHERE token_verificacion = ?',
      [token]
    );

    if (users.length === 0) {
      return res.status(400).json({ error: 'Token de verificación inválido' });
    }

    if (users[0].email_verificado) {
      return res.json({ message: 'Email ya verificado anteriormente' });
    }

    await pool.query(
      'UPDATE usuarios SET email_verificado = true, token_verificacion = NULL WHERE token_verificacion = ?',
      [token]
    );

    res.json({ message: 'Email verificado exitosamente' });

  } catch (error) {
    console.error('Error en verificación:', error);
    res.status(500).json({ error: 'Error al verificar email' });
  }
});

/**
 * POST /api/login
 * Inicia sesión
 */
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son requeridos' });
    }

    const [users] = await pool.query(
      'SELECT * FROM usuarios WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const user = users[0];

    if (!user.email_verificado) {
      return res.status(401).json({ 
        error: 'Por favor verifica tu email antes de iniciar sesión' 
      });
    }

    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.nombre },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.nombre,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
});

/**
 * GET /api/user
 * Obtiene información del usuario autenticado
 */
app.get('/api/user', authenticateToken, async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT id, nombre, email, fecha_registro FROM usuarios WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json(users[0]);

  } catch (error) {
    console.error('Error al obtener usuario:', error);
    res.status(500).json({ error: 'Error al obtener información del usuario' });
  }
});

// ============================================
// IMPORTAR Y REGISTRAR RUTAS MODULARES
// ============================================

// Cargar rutas de análisis
try {
  const analysisRoutes = require('./routes/analysis');
  app.use('/api/analysis', analysisRoutes);
  console.log('✅ Rutas de análisis cargadas');
} catch (error) {
  console.error('⚠️  No se pudieron cargar rutas de análisis:', error.message);
}

// Cargar rutas de crypto
try {
  const cryptoRoutes = require('./routes/crypto');
  app.use('/api/crypto', cryptoRoutes);
  console.log('✅ Rutas de crypto cargadas');
} catch (error) {
  console.error('⚠️  No se pudieron cargar rutas de crypto:', error.message);
}

// ============================================
// RUTA DE SALUD DEL SERVIDOR
// ============================================
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK',
    message: 'Crypto IA Backend funcionando correctamente',
    timestamp: new Date().toISOString(),
    database: 'Connected'
  });
});

// ============================================
// MANEJO DE RUTAS NO ENCONTRADAS
// ============================================
app.use((req, res) => {
  console.log(`❌ Ruta no encontrada: ${req.method} ${req.path}`);
  res.status(404).json({ 
    success: false,
    error: 'Ruta no encontrada',
    path: req.path,
    method: req.method
  });
});

// ============================================
// MANEJO DE ERRORES GLOBAL
// ============================================
app.use((err, req, res, next) => {
  console.error('❌ Error no manejado:', err);
  res.status(500).json({ 
    success: false,
    error: 'Error interno del servidor',
    message: err.message
  });
});

// ============================================
// INICIO DEL SERVIDOR
// ============================================
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════╗
║                                                        ║
║          🚀 CRYPTO IA - BACKEND INICIADO 🚀           ║
║                                                        ║
║  Puerto: ${PORT}                                          ║
║  Base de datos: ia_criptomonedas                       ║
║  Estado: 🟢 Listo para recibir peticiones             ║
║                                                        ║
║  📁 Rutas disponibles:                                 ║
║     ✅ POST   /api/register                            ║
║     ✅ POST   /api/login                               ║
║     ✅ GET    /api/verify/:token                       ║
║     ✅ GET    /api/user                                ║
║     ✅ POST   /api/analysis/analyze                    ║
║     ✅ GET    /api/analysis/history                    ║
║     ✅ GET    /api/crypto/top                          ║
║     ✅ GET    /api/crypto/details/:id                  ║
║     ✅ GET    /api/crypto/global                       ║
║     ✅ GET    /api/crypto/trending                     ║
║     ✅ GET    /api/health                              ║
║                                                        ║
╚════════════════════════════════════════════════════════╝
  `);
});

// Manejo de señales de terminación
process.on('SIGTERM', async () => {
  console.log('🛑 SIGTERM recibido. Cerrando servidor...');
  await pool.end();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('\n🛑 SIGINT recibido. Cerrando servidor...');
  await pool.end();
  process.exit(0);
});

// Manejo de errores no capturados
process.on('unhandledRejection', (error) => {
  console.error('❌ Promise rechazada no manejada:', error);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Excepción no capturada:', error);
  process.exit(1);
});

module.exports = app;