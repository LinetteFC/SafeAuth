/**
 * Controlador para solo gestionar los dos roles dentro del sistema, Admin o Usuario o crear uno nuevo
 */

const { Role } = require('../models');

// Crear un nuevo Rol
exports.createRole = async (req, reply) => {
  const role = await Role.create(req.body);
  return reply.send(role);
};

// Traer todos los roles
exports.getRoles = async (req, reply) => {
  return reply.send(await Role.findAll());
};