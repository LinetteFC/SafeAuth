/**
 * Validador de roles entre frontend y backend... admin o user??
 */

module.exports = (...allowedRoles) => {
    return async (req, reply) => {
      const user = req.user;
  
      if (!user || !user.Role) {
        return reply.code(403).send({ error: 'No role assigned' });
      }
  
      const roleName = user.Role.name;
  
      if (!allowedRoles.includes(roleName)) {
        return reply.code(403).send({
          error: `Access denied for role: ${roleName}`
        });
      }
    };
  };