/**
 * Modelos del sistema, tablas de la base de datos, manejador por Javascript por Sequelize ORM
 * Donde se crean las columnas con nombres, indices, llaves primarias, fechas, tipos de datos
 * valores obligatorios, entre otros
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Configuration = sequelize.define('Configuration', {
  user_id: {
    type: DataTypes.INTEGER, // Tipo de dato sin longitud
    allowNull: false // Si es obligatorio, si no entonces queda como NULL
  },
  two_factor: {
    type: DataTypes.BOOLEAN,
    defaultValue: false // Si tiene un valor por defecto
  },
  alerts: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  session_timeout: {
    type: DataTypes.INTEGER,
    defaultValue: 60
  },
  history_enabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'configurations', // Nombre de la tabla
  timestamps: false // Fechas de registro automaticas en false
});

module.exports = Configuration; // Expotación para que otras funciones puedan usarlo