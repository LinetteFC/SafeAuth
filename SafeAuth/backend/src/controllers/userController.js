/**
 * Controlador para el manejo de los usuarios, crear usuarios, leerlos, eliminarlos, asignarles 2FA
 */
const bcrypt = require('bcrypt');
const { User, Role, Log } = require('../models');

exports.createUser = async (req, reply) => {
  const { username, email, password, role_id } = req.body;

  const hash = await bcrypt.hash(password, 10);

  const user = await User.create({
    username,
    email,
    password: hash,
    role_id
  });

  await Log.create({
    user_id: user.id,
    action: 'USER_CREATED'
  });

  return reply.send(user);
};

exports.getUsers = async (req, reply) => {
    const users = await User.findAll({ //SELECT * FROM users
      include: [{ model: Role }]
    });
  
    return reply.send(users);
  };

  exports.getUserById = async (req, reply) => {
    const { id } = req.params;
  
    const user = await User.findByPk(id, { //SELECT * FROM users WHERE user_id
      include: [Role]
    });
  
    if (!user) return reply.code(404).send({ error: 'Not found' });
  
    return reply.send(user);
  };

  exports.updateUser = async (req, reply) => {
    const { id } = req.params;
    const data = req.body;
  
    await User.update(data, { where: { id } });
  
    await Log.create({
      user_id: id,
      action: 'USER_UPDATED'
    });
  
    return reply.send({ message: 'Updated' });
  };

  exports.deleteUser = async (req, reply) => {
    const { id } = req.params;
  
    await User.update(
      { is_active: false },
      { where: { id } }
    );
  
    await Log.create({
      user_id: id,
      action: 'USER_DELETED'
    });
  
    return reply.send({ message: 'User disabled' });
  };

  //2fa es el segundo factor de auth
  exports.toggle2FA = async (req, reply) => {
    const user = await User.findByPk(req.user.id);
  
    user.two_factor_enabled = !user.two_factor_enabled;
    await user.save();
  
    return reply.send({
      message: `2FA ${user.two_factor_enabled ? 'enabled' : 'disabled'}`
    });
  };