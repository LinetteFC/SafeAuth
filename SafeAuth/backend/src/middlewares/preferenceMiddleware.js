/**
 * Función para validar permisos de usuarios, si es admin hace todo, si no no hace lo que no
 * tiene configurado en los permisos de Preferences
 */

module.exports = (permission) => {

    return async (req, reply) => {
  
      console.log(req.user);
  
      // ADMIN BYPASS
      if (req.user?.Role?.name === 'Admin') {
        return;
      }
  
      const preferences = req.user.Preference;
  
      if (!preferences?.[permission]) {
  
        return reply.code(403).send({
          error: 'Permission denied'
        });
  
      }
  
    };
  
  };