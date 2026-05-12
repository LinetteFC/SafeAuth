/**
 * Servicio de envío de correos para 2FA a través de NodeMailer, libreria de correos de NodeJS
 * Permite a traves de variables de entorno configurar correos electronicos remitentes
 * para enviar a los usuarios con cuerpo de mensaje, solo para el uso de 2FA
 */
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({

  service: 'gmail',

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }

});

exports.send2FACode = async (
  to,
  code
) => {

  await transporter.sendMail({

    from: `"SafeAuth" <${process.env.EMAIL_USER}>`,

    to,

    subject: 'Código de verificación 2FA',

    html: `
      <div style="font-family: Arial;">
        <h2>SafeAuth Login</h2>

        <p>Tu código de verificación es:</p>

        <h1>${code}</h1>

        <p>Expira en 5 minutos.</p>
      </div>
    `
  });

};