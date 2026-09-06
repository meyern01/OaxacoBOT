const { UserLevel, LevelReward, getGuildConfig } = require('../database/db');

// Fórmula estándar de XP necesaria para subir de nivel
function xpForLevel(level) {
  return 5 * (level ** 2) + 50 * level + 100;
}

async function addXp(message) {
  const config = await getGuildConfig(message.guild.id);
  if (!config.levelsEnabled) return;

  const [userLevel] = await UserLevel.findOrCreate({
    where: { guildId: message.guild.id, userId: message.author.id },
  });

  // Cooldown de 60s entre ganancias de XP para evitar spam
  const now = Date.now();
  if (userLevel.lastMessageAt && now - new Date(userLevel.lastMessageAt).getTime() < 60_000) {
    return;
  }

  const gained = Math.floor(Math.random() * 10) + 15; // 15-24 xp
  userLevel.xp += gained;
  userLevel.lastMessageAt = new Date();

  const needed = xpForLevel(userLevel.level);
  if (userLevel.xp >= needed) {
    userLevel.xp -= needed;
    userLevel.level += 1;

    if (config.levelUpChannelId) {
      const channel = message.guild.channels.cache.get(config.levelUpChannelId);
      if (channel) {
        channel
          .send(`🎉 ¡Felicidades ${message.author}! Subiste al **nivel ${userLevel.level}**.`)
          .catch(() => {});
      }
    }

    // Recompensa de rol por nivel
    const reward = await LevelReward.findOne({
      where: { guildId: message.guild.id, level: userLevel.level },
    });
    if (reward) {
      const role = message.guild.roles.cache.get(reward.roleId);
      if (role) await message.member.roles.add(role).catch(() => {});
    }
  }

  await userLevel.save();
}

module.exports = { addXp, xpForLevel };
