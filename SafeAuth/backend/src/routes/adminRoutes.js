const auth = require('../middlewares/authMiddleware');
const role = require('../middlewares/roleMiddleware');
const controller = require('../controllers/adminController');

module.exports = async function (fastify, opts) {

  fastify.put(
    '/permissions',
    { preHandler: [auth, role('Admin')] },
    controller.updatePermissions
  );

};