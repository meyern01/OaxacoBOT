const { getGuildConfig } = require('../database/db');

function format(template, member) {
  return template
    .replaceAll('{user}', member.user.tag)
    .replaceAll('{username}', member.user.username)
    .replaceAll('{server}', member.guild.name)
    .replaceAll('{membercount}', String(member.guild.memberCount));
}

module.exports = {
  name: 'guildMemberRemove',
  async execute(member) {
    const config = await getGuildConfig(member.guild.id);
    if (config.leaveChannelId) {
      const channel = member.guild.channels.cache.get(config.leaveChannelId);
      if (channel) channel.send(format(config.leaveMessage, member)).catch(() => {});
    }
  },
};
