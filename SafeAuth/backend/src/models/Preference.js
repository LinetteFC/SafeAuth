const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Preference = sequelize.define('Preference', {

  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  dashboard_access: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },

  sessions_access: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  logs_access: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  users_access: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  can_read: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },

  can_create: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  can_edit: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  can_delete: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }

}, {
  tableName: 'preferences',
  timestamps: false
});

module.exports = Preference;