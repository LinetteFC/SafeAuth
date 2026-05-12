/**
 * El servicio de 2FA enviado por correo tiene tiempo limite de 5 minutos
 */
const { TwoFactorToken } = require('../models');
const { generateCode } = require('../utils/codeGenerator');

exports.create2FACode = async (user_id) => {
  const code = generateCode();

  const expires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutos

  await TwoFactorToken.create({
    user_id,
    code,
    expires_at: expires
  });

  return code;
};