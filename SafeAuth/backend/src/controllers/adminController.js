/**
 *  Controlador del Administrador:
 * 
 * El usuario administrador tiene todos los permisos del sistema "Preferences" o preferencias por defecto
 * puede realizar todo el CRUD completo y manipular a otros usuarios registrados
 */

const Preference = require('../models/Preference'); // Se importa el modelo de Preferencias de usuario, que puede y que no puede hacer

exports.updatePermissions = async (req, reply) => {
  const { user_id, can_read, can_edit, can_delete, can_create } = req.body; // Se coloca en la estructura de la solicitud el cuerpo de la request (req)

  let pref = await Preference.findOne({ where: { user_id } }); // Se valida si el usuario ya tiene preferencias

  if (!pref) {
    pref = await Preference.create({ user_id }); // Si no, entonces las crea para el id del usuario osea llave primaria del usuario.
  }

  pref.can_read = can_read ?? pref.can_read; // Puede leer
  pref.can_edit = can_edit ?? pref.can_edit; // Puede editar
  pref.can_delete = can_delete ?? pref.can_delete; //Puede eliminar
  pref.can_create = can_create ?? pref.can_create; //Puede crear

  await pref.save(); //Se espera todo el cuerpo de la solicitud y se guarda, en sequelize .save quiere decir INSERT INTO ...

  return reply.send({ message: 'Permissions updated' }); //Confirmamos que se guardó correctamente.
};