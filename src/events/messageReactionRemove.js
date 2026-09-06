const { ReactionRole } = require('../database/db');

module.exports = {
  name: 'messageReactionRemove',
  async execute(reaction, user) {
    if (user.bot) return;
    if (reaction.partial) await reaction.fetch().catch(() => {});

    const rr = await ReactionRole.findOne({
      where: { messageId: reaction.message.id, emoji: reaction.emoji.id || reaction.emoji.name },
    });
    if (!rr) return;

    const guild = reaction.message.guild;
    const member = await guild.members.fetch(user.id).catch(() => null);
    const role = guild.roles.cache.get(rr.roleId);
    if (member && role) await member.roles.remove(role).catch(() => {});
  },
};
