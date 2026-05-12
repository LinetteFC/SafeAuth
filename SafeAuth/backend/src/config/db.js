/**
 * Archivo de configuración de base de datos:
 * 
 * Este archivo se utiliza para llamar al motor de base de datos y sincronizar los modelos (tablas)
 * de nuestra base de datos, esto funciona como un archivo de conexión a la base de datos
 */
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('safeauth2', 'root', 'mysql', { //Se colocan las credenciales del servidor local donde se tenga mysql
  host: 'localhost',
  dialect: 'mysql', //para llamar a las distintas bases de datos
  logging: true //habilitamos los logs del sistema por desarrollo para identificar errores
});

sequelize.sync({ alter: true }) // El ALTER se utiliza para cuando hagamos cambios en los modelos se agreguen cada vez que se inicie el servidor, como agregar colunmnas, indices o foráneas
  .then(() => {
    console.log('Base de datos sincronizada'); // Primera prueba unitaria, conexión exitosa
  })
  .catch(err => {
    console.error('Error sincronizando DB:', err); // SI no, entonces muestreme el error.
  });

module.exports = sequelize; // Se exporta la funcion de sequelize que engloba todo lo anterior ya codificado