const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', '..', 'data.sqlite'),
  logging: false,
});

// Configuración general por servidor
const GuildConfig = sequelize.define('GuildConfig', {
  guildId: { type: DataTypes.STRING, primaryKey: true },
  prefix: { type: DataTypes.STRING, defaultValue: '!' },
  welcomeChannelId: DataTypes.STRING,
  welcomeMessage: { type: DataTypes.TEXT, defaultValue: '¡Bienvenido/a {user} a {server}! 🎉' },
  leaveChannelId: DataTypes.STRING,
  leaveMessage: { type: DataTypes.TEXT, defaultValue: '{user} salió del servidor. 👋' },
  autoRoleId: DataTypes.STRING,
  modLogChannelId: DataTypes.STRING,
  levelUpChannelId: DataTypes.STRING,
  levelsEnabled: { type: DataTypes.BOOLEAN, defaultValue: true },
  antiSpamEnabled: { type: DataTypes.BOOLEAN, defaultValue: true },
  badWordsEnabled: { type: DataTypes.BOOLEAN, defaultValue: false },
  badWords: { type: DataTypes.TEXT, defaultValue: '[]' }, // JSON array
  ticketCategoryId: DataTypes.STRING,
  ticketLogChannelId: DataTypes.STRING,
  joinToCreateChannelId: DataTypes.STRING, // canal "Únete para crear"
  joinToCreateCategoryId: DataTypes.STRING,
  djRoleId: DataTypes.STRING,
});

// Roles por reacción: guildId + messageId + emoji -> roleId
const ReactionRole = sequelize.define('ReactionRole', {
  guildId: DataTypes.STRING,
  messageId: DataTypes.STRING,
  channelId: DataTypes.STRING,
  emoji: DataTypes.STRING,
  roleId: DataTypes.STRING,
});

// Niveles / XP por usuario y servidor
const UserLevel = sequelize.define('UserLevel', {
  guildId: DataTypes.STRING,
  userId: DataTypes.STRING,
  xp: { type: DataTypes.INTEGER, defaultValue: 0 },
  level: { type: DataTypes.INTEGER, defaultValue: 0 },
  lastMessageAt: DataTypes.DATE,
});
UserLevel.removeAttribute('id');
UserLevel.init(UserLevel.rawAttributes, {
  sequelize,
  modelName: 'UserLevel',
  indexes: [{ unique: true, fields: ['guildId', 'userId'] }],
});

// Recompensas de rol por nivel
const LevelReward = sequelize.define('LevelReward', {
  guildId: DataTypes.STRING,
  level: DataTypes.INTEGER,
  roleId: DataTypes.STRING,
});

// Warns de moderación
const Warn = sequelize.define('Warn', {
  guildId: DataTypes.STRING,
  userId: DataTypes.STRING,
  moderatorId: DataTypes.STRING,
  reason: DataTypes.TEXT,
});

// Tickets abiertos
const Ticket = sequelize.define('Ticket', {
  guildId: DataTypes.STRING,
  channelId: DataTypes.STRING,
  userId: DataTypes.STRING,
  status: { type: DataTypes.STRING, defaultValue: 'open' },
});

// Canales de voz temporales activos (para poder borrarlos cuando queden vacíos)
const TempVoiceChannel = sequelize.define('TempVoiceChannel', {
  guildId: DataTypes.STRING,
  channelId: DataTypes.STRING,
  ownerId: DataTypes.STRING,
});

async function initDatabase() {
  await sequelize.sync();
}

module.exports = {
  sequelize,
  initDatabase,
  GuildConfig,
  ReactionRole,
  UserLevel,
  LevelReward,
  Warn,
  Ticket,
  TempVoiceChannel,
};

// Helper para obtener (o crear) la config de un servidor
module.exports.getGuildConfig = async function getGuildConfig(guildId) {
  const [config] = await GuildConfig.findOrCreate({ where: { guildId } });
  return config;
};
