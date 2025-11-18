const nodemailer = require('nodemailer');

// Función para enviar email de verificación
const sendVerificationEmail = async (email, token) => {
  try {
    // Mostrar código en terminal de forma MUY VISIBLE
    console.log('\n');
    console.log('█'.repeat(80));
    console.log('█' + ' '.repeat(78) + '█');
    console.log('█' + '  🔐 CÓDIGO DE VERIFICACIÓN'.padEnd(78) + '█');
    console.log('█' + ' '.repeat(78) + '█');
    console.log('█'.repeat(80));
    console.log('█' + ' '.repeat(78) + '█');
    console.log('█' + `  📧 Email: ${email}`.padEnd(78) + '█');
    console.log('█' + ' '.repeat(78) + '█');
    console.log('█' + `  🔢 CÓDIGO: ${token}`.padEnd(78) + '█');
    console.log('█' + ' '.repeat(78) + '█');
    console.log('█' + '  ⏱️  Expira en: 15 minutos'.padEnd(78) + '█');
    console.log('█' + ' '.repeat(78) + '█');
    console.log('█'.repeat(80));
    console.log('\n');

    return { success: true };

    // Si quieres configurar email real después, descomenta:
    /*
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"IA Criptomonedas" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Verifica tu cuenta - IA Criptomonedas',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #2563eb; text-align: center;">Verifica tu cuenta</h2>
          <p>Hola,</p>
          <p>Tu código de verificación es:</p>
          <div style="background-color: #f3f4f6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0; border-radius: 8px;">
            ${token}
          </div>
          <p>Este código expirará en 15 minutos.</p>
          <p>Si no creaste esta cuenta, ignora este mensaje.</p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="text-align: center; color: #6b7280; font-size: 12px;">
            © 2025 IA Criptomonedas. Todos los derechos reservados.
          </p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email enviado:', info.messageId);
    return { success: true, messageId: info.messageId };
    */
  } catch (error) {
    console.error('❌ Error al enviar email:', error);
    throw error;
  }
};

module.exports = {
  sendVerificationEmail,
};