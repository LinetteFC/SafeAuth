/**
 * Aqui se definen las relaciones entre modelos (Tablas) de uno a uno, uno a muchos y muchos a muchos
 */
const User = require('./User');
const Role = require('./Role');
const Session = require('./Session');
const Log = require('./Log');
const Configuration = require('./Configuration');
const TwoFactorToken = require('./TwoFactorToken');
const Preference = require('./Preference');

// relaciones

Role.hasMany(User, { foreignKey: 'role_id' }); // Relaciones de uno a muchos

User.belongsTo(Role, { foreignKey: 'role_id' }); // Relación de foranea indirecta o uno a uno

User.hasMany(Session, { foreignKey: 'user_id' });

Session.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Log, { foreignKey: 'user_id' });

Log.belongsTo(User, { foreignKey: 'user_id' });

User.hasOne(Configuration, { foreignKey: 'user_id' }); // Relacion directa a una columna

Configuration.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(TwoFactorToken, { foreignKey: 'user_id' });

TwoFactorToken.belongsTo(User, { foreignKey: 'user_id' });

User.hasOne(Preference, { foreignKey: 'user_id' });

Preference.belongsTo(User, { foreignKey: 'user_id' });

module.exports = { User, Role, Session, Log, Configuration, Preference, TwoFactorToken }; // Se exportan los modelos para poder ser usados por otras funciones, sino se exportan no se pueden usar