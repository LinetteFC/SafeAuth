// Permite capturar agente del navegador osea tipo de navegador, tipo de usuario osea Bot o Usuario real y IP del usuario
const { Log } = require('../models');

exports.saveLog = async (user_id, action, req) => {
  await Log.create({
    user_id,
    action,
    ip_address: req.ip, // Solo guardaría IP pública real si hubiera certificado SSL válido del servidor
    user_agent: req.headers['user-agent']
  });
};