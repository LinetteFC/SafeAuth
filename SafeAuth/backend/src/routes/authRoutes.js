/**
 * Rutas del sistema, aquí definimos las rutas del sistema como request, respuestas y
 * direcciones de enlace de nuestro backend en comunicación con el frontend
 * colocando manejadores o prehandlers especiales para permisos y restringuir rutas privadas
 */

// Importación de controladores importantes
const auth = require('../middlewares/authMiddleware');
const role = require('../middlewares/roleMiddleware');
const preference = require('../middlewares/preferenceMiddleware');
const controller = require('../controllers/authController');

module.exports = async function (fastify, opts) {

    fastify.post('/register', controller.register);
    fastify.post('/login', controller.login);
    fastify.post('/verify-2fa', controller.verify2FA);
    fastify.get('/me', controller.me);
    fastify.get('/roles', { preHandler: [auth, role('Admin')] }, controller.getRoles); // Autorizacion a  ver esta ruta
    fastify.post('/logout', { preHandler: [auth] }, controller.logout);
    fastify.get('/sessions', { preHandler: [ auth, preference('sessions_access') ] }, controller.getSessions );
    fastify.delete('/sessions/:id', { preHandler: [auth, role('Admin')] }, controller.closeSession );
    fastify.get('/logs', { preHandler: [ auth, preference('logs_access') ] }, controller.getLogs );
    fastify.get('/users', { preHandler: [ auth, preference('users_access') ] }, controller.getUsers );
    fastify.delete('/:id', { preHandler: [auth, role('Admin')] }, controller.deleteUser );
    fastify.put('/config', { preHandler: [auth] }, controller.updateSecurityConfig );
    fastify.get('/', { preHandler: [auth, role('Admin', 'Usuario')] }, controller.getUsers );
    fastify.get('/online', { preHandler: [auth, role('Admin')] }, controller.getOnlineUsers );

    // Está función restringue a el usuario administrador de sabotear su propia sesión y quedarse si administración
    fastify.put('/:id', { preHandler: [ auth,
                async (req, reply) => {
                    if (
                        req.user.id != req.params.id &&
                        req.user.Role?.name !== 'Admin'
                    ) {
                        return reply.code(403).send({ error: 'Forbidden' });
                    }
                }
            ]
        },
        controller.updateUser
    );

    fastify.get('/preferences', { preHandler: [ auth, role('Admin') ] }, controller.getPreferences );
    fastify.get('/preferences/:id', { preHandler: [ auth ] }, controller.getPreferenceByUser );
    fastify.put('/preferences/:id', { preHandler: [ auth, role('Admin') ] }, controller.updatePreferences );

};