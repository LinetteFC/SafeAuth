fastify.register(userRoutes, { prefix: '/users' });
fastify.register(roleRoutes, { prefix: '/roles' });

// Limpiador de sesiones que valida cada 60 minutos, si hay sesiones en ese tiempo las limpia automaticamente.
const { Op } = require('sequelize');
const Session = require('./models/Session');

setInterval(async () => {
  await Session.update(
    { is_active: false },
    {
      where: {
        expires_at: {
          [Op.lt]: new Date()
        },
        is_active: true
      }
    }
  );

  console.log('🧹 Sesiones expiradas limpiadas');
}, 60000);