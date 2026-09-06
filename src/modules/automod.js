const { getGuildConfig } = require('../database/db');

// Rastreo simple de spam en memoria: userId -> [timestamps]
const messageLog = new Map();
const SPAM_WINDOW_MS = 6000;
const SPAM_MAX_MESSAGES = 5;

async function checkAutomod(message) {
  const config = await getGuildConfig(message.guild.id);
  let deleted = false;

  // Filtro de palabras prohibidas
  if (config.badWordsEnabled) {
    let badWords = [];
    try {
      badWords = JSON.parse(config.badWords || '[]');
    } catch {
      badWords = [];
    }
    const content = message.content.toLowerCase();
    if (badWords.some((w) => w && content.includes(w.toLowerCase()))) {
      await message.delete().catch(() => {});
      message.channel
        .send(`⚠️ ${message.author}, tu mensaje fue eliminado por contener una palabra no permitida.`)
        .then((m) => setTimeout(() => m.delete().catch(() => {}), 5000));
      logModeration(message.guild, config, `🚫 Mensaje de ${message.author.tag} eliminado (palabra prohibida).`);
      deleted = true;
    }
  }

  if (deleted) return true;

  // Anti-spam
  if (config.antiSpamEnabled) {
    const key = `${message.guild.id}-${message.author.id}`;
    const now = Date.now();
    const timestamps = (messageLog.get(key) || []).filter((t) => now - t < SPAM_WINDOW_MS);
    timestamps.push(now);
    messageLog.set(key, timestamps);

    if (timestamps.length > SPAM_MAX_MESSAGES) {
      await message.delete().catch(() => {});
      const member = message.member;
      if (member && member.moderatable) {
        await member.timeout(60_000, 'Spam detectado automáticamente').catch(() => {});
        message.channel
          .send(`🔇 ${message.author} fue silenciado 1 minuto por hacer spam.`)
          .then((m) => setTimeout(() => m.delete().catch(() => {}), 5000));
        logModeration(message.guild, config, `🔇 ${message.author.tag} silenciado por spam.`);
      }
      messageLog.delete(key);
      return true;
    }
  }

  return false;
}

function logModeration(guild, config, text) {
  if (!config.modLogChannelId) return;
  const channel = guild.channels.cache.get(config.modLogChannelId);
  if (channel) channel.send(text).catch(() => {});
}

module.exports = { checkAutomod, logModeration };
