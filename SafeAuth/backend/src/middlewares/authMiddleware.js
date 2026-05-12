/**
 * Middleware, software de seguridad para prevenir incidentes de seguridad entre frontend y backend
 * principalmente por buenas practicas para que hallan capas de seguridad adicionales, pedir al frontend tokens
 * autorizaciones, validacion de cors, sesiones y que todo pase por aquí exclusivamente... si no tiene sesion no puede entrar
 */

const { Session, User, Role, Preference } = require('../models'); // Se llama a todo lo importante que se debe de validar por seguridad

module.exports = async (req, reply) => {
  const token = req.headers['authorization']; // Todas las request de la API entre frontend y backend deben tener token de seguridad si no, no pasa.

  if (!token) {
    return reply.code(401).send({ error: 'No token' });
  }

  const session = await Session.findOne({ // Se valida si hay sesión para permitir el envío de información
    where: { token, is_active: true },
    include: {
      model: User,
      include: [Role, Preference]
    }
  });

  if (!session) {
    return reply.code(401).send({ error: 'Invalid session' }); // Si no hay sesión (Token, Rol o Preferencia) no muestra información
  }

  if (new Date() > new Date(session.expires_at)) {
    session.is_active = false;
    await session.save();

    return reply.code(401).send({ error: 'Session expired' }); // Si ya expiró la sesión no muestra nada
  }

  // req.user = session.User;
  req.user = session.User.toJSON(); // Para permitir un cors en desarrollo guardamos todo en un JSON
};