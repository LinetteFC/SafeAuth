const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Log = sequelize.define('Log', {
  action: DataTypes.STRING,
  ip_address: DataTypes.STRING,
  user_agent: DataTypes.TEXT
}, {
  tableName: 'logs',
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
});

module.exports = Log;