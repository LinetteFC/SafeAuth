/**
 * Controlador principal del autenticador (AuthController):
 * 
 * En este controlador se maneja toda la logica de negocio del autenticador, registro, inicio de sesion, configuraciones,
 * Segundo factor de Autenticación, logs, sesiones, usuarios... llama a todo el proyecto
 */

const bcrypt = require('bcrypt'); // Libreria para encriptar las contraseñas
const { v4: uuidv4 } = require('uuid'); // Método para crear tokens encriptados
const User = require('../models/User'); // Importacion del modelo de Usuario
const Session = require('../models/Session'); // "" Sesiones
const { create2FACode } = require('../services/twoFactorService'); // "" 2FA
const { TwoFactorToken } = require('../models'); // "" 2FA
const Role = require('../models/Role'); // "" Roles
const Log = require('../models/Log'); // "" Logs
const Configuration = require('../models/Configuration'); // "" Configuraciones
const Preference = require('../models/Preference'); // "" Preferencias
const { send2FACode } = require('../services/emailService'); // Importamos el servicio de correo para enviar el 2FA

// Exportamos cada una de las funciones de manera asincrona para no afectar el funcionamiento de todo el codigo
exports.register = async (req, reply) => {
    const { username, email, password } = req.body; // Incluimos en el cuerpo de la request lo que vamos a enviar a BD a INSERT

    if (!username || !email || !password) { // Validamos que todos los campos esten diligenciados
        return reply.code(400).send({ error: 'Missing fields' });
    }

    const existing = await User.findOne({ where: { email } }); // SELECT email FROM usuarios WHERE email = '$email'; Se busca si ya existe para no duplicar usuarios

    if (existing) {
        return reply.code(400).send({ error: 'User already exists' }); // Prueba unitaria de verificacion de que ya hay usuario con esos campos
    }

    const hash = await bcrypt.hash(password, 10); // Encriptamos la contraseña con bcrypt con longitud de 10

    const user = await User.create({ //INSERT INTO usuarios VALUES username, email, password
        username,
        email,
        password: hash
    });

    await Configuration.create({ user_id: user.id, two_factor: false, alerts: true, session_timeout: 60 }); // Guardamos en base de datos la configuracion por defecto que es sin 2FA

    await Preference.create({ user_id: user.id }); // Guardamos en la base de datos el usuario que se acaba de registrar con sus preferencias por defecto.

    return reply.send({ message: 'User created', user }); // Validamos que se halla guardado
};

// Función de Login - Inicio de sesión
exports.login = async (req, reply) => {
    const { email, password } = req.body; // Guardamos el cuerpo que necesita el inicio de sesión que es email y contraseña

    const user = await User.findOne({ where: { email }, include: [Role, Preference] }); // Se busca si existe o no en base de datos

    if (!user) {

        return reply.code(404).send({ error: 'User not found' }); // Se valida si se encuentra ya registrado
    }

    const valid = await bcrypt.compare(password, user.password); // Se desencripta la contraseña con su validador para saber si es correcta o no
    if (!valid) {
        // Se guarda en los logs que el usuario inicio sesión con su información
        await Log.create({ user_id: user.id, action: 'LOGIN_FAILED_WRONG_PASSWORD', ip_address: req.ip, user_agent: req.headers['user-agent'] });

        return reply.code(401).send({ error: 'Invalid credentials' }); // Si no coincide quiere decir error en usuario o contraseña
    }

    // 2FA - Se valida si el usuario activó la opción de segundo factor de autenticacion, si lo tiene envia el codigo por correo electronico registrado (Correo Real)
    if (user.two_factor_enabled) {
        const code = await create2FACode(user.id);

        await send2FACode( user.email, code ); // Se envía por medio de la función de envío de correo en /services

        await Log.create({ user_id: user.id, action: '2FA_CODE_SENT', ip_address: req.ip, user_agent: req.headers['user-agent'] }); // Se guarda el log

        return reply.send({ message: '2FA required', user_id: user.id }); // Si no coloca el codigo, se manda alerta
    }

    const config = await Configuration.findOne({ where: { user_id: user.id } }); // Se busca si tiene activado el 2FA

    if (config?.two_factor) { // SI se encuentra dentro de la configuracion, lo guarda en base de datos y lo valida cuando se ingrese
        if (config?.two_factor) {

            const code = await create2FACode(user.id);

            await send2FACode( user.email, code );

            return reply.send({ message: '2FA required', user_id: user.id });
        }
    }

    await Log.create({ user_id: user.id, action: 'LOGIN_SUCCESS', ip_address: req.ip, user_agent: req.headers['user-agent'] }); // Se guarda el logs de inicio de sesion exitoso

    return createSession(user, req, reply);
};

// Función para verificar el 2FA
exports.verify2FA = async (req, reply) => {
    const { user_id, code } = req.body; // Se verifica en el cuerpo de la request si es valido

    const record = await TwoFactorToken.findOne({ // Se hace el SELECT en base de datos
        // Si ya ha sido usado entonces no le permitira iniciar sesion
        where: { user_id, code, is_used: false }
    });

    if (!record) {
        await Log.create({ user_id, action: '2FA_FAILED', ip_address: req.ip, user_agent: req.headers['user-agent'] }); // Se guarda el log de error en el codigo

        return reply.code(400).send({ error: 'Invalid code' });
    }

    if (new Date() > new Date(record.expires_at)) {
        await Log.create({ user_id, action: '2FA_EXPIRED', ip_address: req.ip, user_agent: req.headers['user-agent'] }); // Se valida si el codigo ya expiró

        return reply.code(400).send({ error: 'Code expired' });
    }

    // Marcar como usado
    record.is_used = true;
    await record.save();

    const user = await User.findByPk(user_id);

    await Log.create({ user_id, action: '2FA_SUCCESS', ip_address: req.ip, user_agent: req.headers['user-agent'] }); // Si el codigo es valido entonces guarda el log de inicio de sesion con 2FA

    return createSession(user, req, reply);
};

// Eliminar usuario, solo administrador.
exports.deleteUser = async (req, reply) => {
    const { id } = req.params;

    await User.destroy({ where: { id } }); //DELETE username FROM users WHERE = user_id

    await Log.create({ user_id: req.user.id, action: `DELETE_USER_${id}`, ip_address: req.ip, user_agent: req.headers['user-agent'] }); // Se guarda el log de eliminación del usuario.

    return reply.send({ message: 'User deleted' }); // Se confirma
};

// Función de traer a todos los usuarios por findAll que es lo mismo que SELECT * o SELECT id, username, email ...
exports.getUsers = async (req, reply) => {
    const users = await User.findAll({ attributes: ['id', 'username', 'email', 'role_id', 'is_active'] });

    return reply.send(users);
};

// Función de editar usuario
exports.updateUser = async (req, reply) => {
    const { id } = req.params;
    const { username, email, role_id } = req.body;

    const user = await User.findByPk(id);

    if (!user) {
        return reply.code(404).send({ error: 'User not found' });
    }

    user.username = username ?? user.username;
    user.email = email ?? user.email;
    user.role_id = role_id ?? user.role_id;

    await user.save(); //UPDATE valores FROM usuarios WHERE user_id

    await Log.create({ user_id: req.user.id, action: `UPDATE_USER_${id}`, ip_address: req.ip, user_agent: req.headers['user-agent'] });

    return reply.send({ message: 'User updated', user });
};

// Función para crear sesiones de usuarios, importante para cerrar sesiones de otros usuarios desde administrador
const createSession = async (user, req, reply) => {
    const token = uuidv4();

    // obtener configuracion y validar tiempo de sesion ya que pasado el limite se sierra.
    const config = await Configuration.findOne({
        where: { user_id: user.id }
    });

    const expiresAt = new Date();
    expiresAt.setMinutes(
        expiresAt.getMinutes() + (config?.session_timeout || 60) // En 60 minutos se cierra la sesión automaticamente
    );

    await Session.create({ user_id: user.id, token, expires_at: expiresAt, is_active: true }); // Se guarda el registro en la tabla de sesiones dejando la sesion activa

    await Log.create({ user_id: user.id, action: 'LOGIN_SUCCESS', ip_address: req.ip, user_agent: req.headers['user-agent'] });

    return reply.send({ message: 'Login successful', token, user });
};

// Función de identificación del usuario logeado, para saber quien ha iniciado la sesión (me - Yo)
exports.me = async (req, reply) => {
    const token = req.headers.authorization; // Para revelar información de un usuario logeado, por cors es importante estar autorizado, osea tener token (Inicio de sesión)

    if (!token) {
        return reply.code(401).send({ error: 'No token' }); // Si no tiene token entonces responde con 401 de Sin autorización
    }

    const session = await Session.findOne({ // Se busca si ya tiene una sesión iniciada ya que no es multisesion
        where: { token, is_active: true }
    });

    if (!session) {
        return reply.code(401).send({ error: 'Invalid session' }); // Si no tiene token o ya tiene sesión iniciada no puede iniciar sesión
    }

    if (new Date() > new Date(session.expires_at)) {

        session.is_active = false;

        await session.save();

        return reply.code(401).send({ error: 'Session expired' }); // Si pasan 60 minutos cierra la sesión
    }

    const user = await User.findByPk( // findByPk es llamar por llave primaria, osea por id de usuario para validar el inicio de sesion unico
        session.user_id,
        {
            attributes: [ 'id', 'username', 'email' ],
            include: [ Role, Preference, Configuration ] // La sesión debe de tener estos tres objetos para ser funcional, tener un Rol, una preferencia y una configuración
        }
    );

    return reply.send(user);
};

exports.getRoles = async (req, reply) => { // Request para traer los roles del sistema, Admin o Usuario
    const roles = await Role.findAll();
    return reply.send(roles);
};

exports.getLogs = async (req, reply) => { // Request para traer todos los logs a Frontend
    const logs = await Log.findAll({
        limit: 100,
        include: {
            model: User,
            attributes: ['username', 'email']
        },
        order: [['created_at', 'DESC']], // Ordena por fecha reciente o por ID
        // order: [['id', 'DESC']],
    });

    return reply.send(logs);
};

exports.getOnlineUsers = async (req, reply) => { // Request para traer a usuarios que estan Online en el sistema para asi cerrarles la sesión manualmente si se requiere
    const sessions = await Session.findAll({
        where: {
            is_active: true
        },
        include: { model: User, ttributes: ['id', 'username', 'email'] }
    });

    const now = new Date(); // Si inicia sesión entonces se guarda la fecha de NOW osea Ahora mismo para los logs.

    const uniqueUsers = {}; // Validador de que solo se vea un usuario que ha iniciado a través del tiempo, ignorando las sesiones anteriores

    sessions.forEach(s => {
        if (new Date(s.expires_at) > now && s.User) {
            uniqueUsers[s.User.id] = s.User;
        }
    });

    return reply.send(Object.values(uniqueUsers));
};

// Función de cierre de sesión
exports.logout = async (req, reply) => {
    const token = req.headers.authorization; // Recibe el token para borrarlo

    if (!token) {
        return reply.code(400).send({ error: 'No token provided' }); // Valida si existe token
    }

    const session = await Session.findOne({ // Cierra la sesión en las sesiones
        where: { token, is_active: true }
    });

    if (!session) {
        return reply.code(404).send({ error: 'Session not found' });
    }

    session.is_active = false; // Verifica si el usuario esta activo
    await session.save();

    await Log.create({ user_id: session.user_id, action: 'LOGOUT', ip_address: req.ip, user_agent: req.headers['user-agent'] }); // Guarda el log de cuando cerró sesión

    return reply.send({ message: 'Logged out' });
};

// Función para traer TODAS las sesiones en el frontend
exports.getSessions = async (req, reply) => {
    const now = new Date();

    const sessions = await Session.findAll({
        include: {
            model: User,
            attributes: ['id', 'username', 'email']
        },
        order: [['created_at', 'DESC']]
    });

    for (const s of sessions) {
        if (new Date(s.expires_at) < now && s.is_active) { // Validador de fecha para saber cuando expiró y cuando esta activa.
            s.is_active = false;
            await s.save();
        }
    }

    return reply.send(sessions);
};

// Función para cerrar sesiones manualmente a usuarios
exports.closeSession = async (req, reply) => {
    const { id } = req.params;

    const session = await Session.findByPk(id); // Valida por el ID del usuario para cerrar solo la de ese usuario especifico

    if (!session) {
        return reply.code(404).send({
            error: 'Session not found'
        });
    }

    // impedir cerrar tu propia sesión
    if (session.user_id === req.user.id) {
        return reply.code(400).send({
            error: 'No puedes cerrar tu propia sesión'
        });
    }

    session.is_active = false;

    await session.save();

    await Log.create({ user_id: req.user.id, action: `ADMIN_CLOSED_SESSION_${id}`, ip_address: req.ip, user_agent: req.headers['user-agent'] }); // Se guarda el cierre de sesión manual

    return reply.send({
        message: 'Session closed'
    });
};

// Configuraciones de seguridad como 2FA, alertas de correo y tiempo de vida de las sesiones
exports.updateSecurityConfig = async (req, reply) => {
    const { two_factor, alerts, session_timeout } = req.body;

    let config = await Configuration.findOne({
        where: { user_id: req.user.id }
    });

    if (!config) {
        config = await Configuration.create({
            user_id: req.user.id
        });
    }

    config.two_factor = two_factor ?? config.two_factor; // Validador de 2FA
    config.alerts = alerts ?? config.alerts; // Validador de Alertas
    config.session_timeout = session_timeout ?? config.session_timeout; // Validador de tiempo de vida de la sesión

    await config.save();

    return reply.send({ message: 'Config updated', config });
};

// Función para traer todas las preferencias del sistema
exports.getPreferences = async (req,reply) => {

    const users = await User.findAll({
        include: [ Preference ] });

    return reply.send(users);
};

// Función para editar las preferencias, osea que puede hacer el usuario en el sistema
exports.updatePreferences = async (req,reply) => {

    const { id } = req.params;

    const preference =
        await Preference.findOne({
            where: {
                user_id: id
            }
        });

    if (!preference) {

        return reply.code(404).send({
            error: 'Preferences not found'
        });

    }

    // Se guardan estas preferencias por usuario de que puede y que no puede hacer en el sistema
    await preference.update({

        dashboard_access:
            req.body.dashboard_access, // Acceder al inicio

        sessions_access:
            req.body.sessions_access, // Acceder a las sesiones

        logs_access:
            req.body.logs_access, // Acceder a los logs

        users_access:
            req.body.users_access, // Acceder a los usuarios

        can_read:
            req.body.can_read, // Poder ver una pagina o no

        can_create:
            req.body.can_create, // Poder crear usuarios o sesiones

        can_edit:
            req.body.can_edit, // Poder editar usuarios

        can_delete:
            req.body.can_delete // Poder eliminar usuarios

    });

    await Log.create({ user_id: req.user.id, action: `UPDATED_PERMISSIONS_${id}`, ip_address: req.ip, user_agent: req.headers['user-agent'] }); // Se guarda el log

    return reply.send({
        message: 'Preferences updated'
    });

};

// Traer las preferencias de un usuario en especifico
exports.getPreferenceByUser = async (
    req,
    reply
) => {

    const { id } = req.params;

    const preference = await Preference.findOne({
        where: {
            user_id: id
        }
    });

    if (!preference) {

        return reply.code(404).send({
            error: 'Preferences not found'
        });

    }

    return reply.send(preference);

};