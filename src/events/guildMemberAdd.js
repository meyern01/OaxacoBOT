const { getGuildConfig } = require('../database/db');

function format(template, member) {
  return template
    .replaceAll('{user}', `<@${member.id}>`)
    .replaceAll('{username}', member.user.username)
    .replaceAll('{server}', member.guild.name)
    .replaceAll('{membercount}', String(member.guild.memberCount));
}

module.exports = {
  name: 'guildMemberAdd',
  async execute(member) {
    const config = await getGuildConfig(member.guild.id);

    // Autorol
    if (config.autoRoleId) {
      const role = member.guild.roles.cache.get(config.autoRoleId);
      if (role) await member.roles.add(role).catch(() => {});
    }

    // Mensaje de bienvenida
    if (config.welcomeChannelId) {
      const channel = member.guild.channels.cache.get(config.welcomeChannelId);
      if (channel) {
        channel.send(format(config.welcomeMessage, member)).catch(() => {});
      }
    }
  },
};
