const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const { sendVerificationEmail } = require('../utils/emailService');

// Generar código de verificación de 6 dígitos
const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// ==================== REGISTRO ====================
exports.register = async (req, res) => {
  const { nombre, email, password } = req.body;

  try {
    console.log('📝 Solicitud de registro recibida:', { nombre, email });

    // Validaciones
    if (!nombre || !email || !password) {
      console.log('❌ Campos incompletos');
      return res.status(400).json({
        success: false,
        message: 'Todos los campos son requeridos'
      });
    }

    // Verificar si el email ya existe
    const [existingUser] = await db.query(
      'SELECT id FROM usuarios WHERE email = ?',
      [email]
    );

    if (existingUser.length > 0) {
      console.log('❌ Email ya registrado:', email);
      return res.status(400).json({
        success: false,
        message: 'El email ya está registrado'
      });
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generar código de verificación
    const verificationToken = generateVerificationCode();
    const tokenExpiration = new Date(Date.now() + 15 * 60 * 1000); // 15 minutos

    console.log('🔐 Código generado:', verificationToken);

    // Insertar usuario en la base de datos
    const [result] = await db.query(
      `INSERT INTO usuarios 
       (nombre, email, password, token_verificacion, token_expiracion, email_verificado) 
       VALUES (?, ?, ?, ?, ?, FALSE)`,
      [nombre, email, hashedPassword, verificationToken, tokenExpiration]
    );

    console.log('✅ Usuario insertado en BD con ID:', result.insertId);

    // Enviar email de verificación (se muestra en consola)
    await sendVerificationEmail(email, verificationToken);

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente. Verifica tu email',
      userId: result.insertId
    });

    console.log('✅ Respuesta enviada al frontend');
  } catch (error) {
    console.error('❌ Error en registro:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar usuario'
    });
  }
};

// ==================== VERIFICAR EMAIL ====================
exports.verifyEmail = async (req, res) => {
  const { email, token } = req.body;

  try {
    console.log('🔍 Solicitud de verificación:', { email, token });

    // Buscar usuario
    const [users] = await db.query(
      `SELECT id, token_verificacion, token_expiracion, email_verificado 
       FROM usuarios 
       WHERE email = ?`,
      [email]
    );

    if (users.length === 0) {
      console.log('❌ Usuario no encontrado');
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    const user = users[0];

    // Verificar si ya está verificado
    if (user.email_verificado) {
      console.log('⚠️ Email ya verificado');
      return res.status(400).json({
        success: false,
        message: 'El email ya ha sido verificado'
      });
    }

    // Verificar si el token es correcto
    if (user.token_verificacion !== token) {
      console.log('❌ Código inválido. Esperado:', user.token_verificacion, 'Recibido:', token);
      return res.status(400).json({
        success: false,
        message: 'Código de verificación inválido'
      });
    }

    // Verificar si el token no ha expirado
    if (new Date() > new Date(user.token_expiracion)) {
      console.log('❌ Código expirado');
      return res.status(400).json({
        success: false,
        message: 'El código de verificación ha expirado'
      });
    }

    // Actualizar usuario como verificado
    await db.query(
      `UPDATE usuarios 
       SET email_verificado = TRUE, 
           token_verificacion = NULL, 
           token_expiracion = NULL 
       WHERE id = ?`,
      [user.id]
    );

    console.log('✅ Email verificado exitosamente para usuario ID:', user.id);

    res.json({
      success: true,
      message: 'Email verificado exitosamente'
    });
  } catch (error) {
    console.error('❌ Error al verificar email:', error);
    res.status(500).json({
      success: false,
      message: 'Error al verificar email'
    });
  }
};

// ==================== REENVIAR CÓDIGO ====================
exports.resendCode = async (req, res) => {
  const { email } = req.body;

  try {
    console.log('🔄 Reenviar código para:', email);

    // Buscar usuario
    const [users] = await db.query(
      'SELECT id, email_verificado FROM usuarios WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    const user = users[0];

    if (user.email_verificado) {
      return res.status(400).json({
        success: false,
        message: 'El email ya ha sido verificado'
      });
    }

    // Generar nuevo código
    const verificationToken = generateVerificationCode();
    const tokenExpiration = new Date(Date.now() + 15 * 60 * 1000);

    console.log('🔐 Nuevo código generado:', verificationToken);

    // Actualizar código en la base de datos
    await db.query(
      `UPDATE usuarios 
       SET token_verificacion = ?, token_expiracion = ? 
       WHERE id = ?`,
      [verificationToken, tokenExpiration, user.id]
    );

    // Enviar email
    await sendVerificationEmail(email, verificationToken);

    res.json({
      success: true,
      message: 'Nuevo código enviado exitosamente'
    });

    console.log('✅ Código reenviado');
  } catch (error) {
    console.error('❌ Error al reenviar código:', error);
    res.status(500).json({
      success: false,
      message: 'Error al reenviar código'
    });
  }
};

// ==================== LOGIN ====================
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    console.log('🔐 Intento de login:', email);

    // Validaciones
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email y contraseña son requeridos'
      });
    }

    // Buscar usuario
    const [users] = await db.query(
      'SELECT id, nombre, email, password, email_verificado, rol FROM usuarios WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      console.log('❌ Usuario no encontrado');
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    const user = users[0];

    // Verificar si el email está verificado
    if (!user.email_verificado) {
      console.log('❌ Email no verificado');
      return res.status(403).json({
        success: false,
        message: 'Por favor verifica tu email antes de iniciar sesión'
      });
    }

    // Verificar contraseña
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      console.log('❌ Contraseña incorrecta');
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Generar JWT
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        rol: user.rol
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('✅ Login exitoso para:', email);

    res.json({
      success: true,
      message: 'Login exitoso',
      token,
      usuario: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol
      }
    });
  } catch (error) {
    console.error('❌ Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error al iniciar sesión'
    });
  }
};

// ==================== OBTENER PERFIL ====================
exports.getProfile = async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, nombre, email, rol, fecha_registro FROM usuarios WHERE id = ?',
      [req.usuario.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      user: users[0]
    });
  } catch (error) {
    console.error('Error al obtener perfil:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener perfil'
    });
  }
};