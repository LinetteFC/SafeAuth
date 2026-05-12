const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const TwoFactorToken = sequelize.define('TwoFactorToken', {

  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },

  code: {
    type: DataTypes.STRING,
    allowNull: false
  },

  expires_at: {
    type: DataTypes.DATE,
    allowNull: false
  },

  is_used: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }

}, {
  tableName: 'two_factor_tokens',
  timestamps: false
});

module.exports = TwoFactorToken;