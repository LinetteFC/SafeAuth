/**
 * Ruta de usuarios, solo para consultarlos, CRUD
 */
const controller = require('../controllers/userController');

async function routes(fastify, options) {
  fastify.post('/', controller.createUser);
  fastify.get('/', controller.getUsers);
  fastify.get('/:id', controller.getUserById);
  fastify.put('/:id', controller.updateUser);
  fastify.delete('/:id', controller.deleteUser);
}

module.exports = routes;