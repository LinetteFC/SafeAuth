/**
 * Cerebro principal del desarrollo, donde se hacen pruebas del correo, se crear cors para confianza entre navegadores y se registra el framework Fastify
 */

require('dotenv').config();
console.log(process.env.EMAIL_USER);
console.log(process.env.EMAIL_PASS);

const fastify = require('fastify')({
  logger: true
});

const start = async () => {

  try {

    await fastify.register(
      require('@fastify/cors'),
      {
        origin: true,
        methods: [
          'GET',
          'POST',
          'PUT',
          'DELETE'
        ],
        credentials: true //si no hay sesion no hay informacion
      }
    );

    fastify.register(
      require('./routes/authRoutes'),
      {
        prefix: '/auth'
      }
    );

    fastify.register(
      require('./routes/adminRoutes'),
      {
        prefix: '/admin'
      }
    );

    await fastify.listen({
      port: 3001
    });

    console.log(
      'Server running on http://localhost:3001'
    );

    console.log(
      'EMAIL_USER:',
      process.env.EMAIL_USER
    );

  } catch (err) {

    fastify.log.error(err);

    process.exit(1);
  }
};

start();