const { getGuildConfig, TempVoiceChannel } = require('../database/db');
const { ChannelType, PermissionsBitField } = require('discord.js');

module.exports = {
  name: 'voiceStateUpdate',
  async execute(oldState, newState) {
    const guild = newState.guild;
    const config = await getGuildConfig(guild.id);

    // --- Crear canal temporal cuando alguien entra al canal "Únete para crear" ---
    if (
      config.joinToCreateChannelId &&
      newState.channelId === config.joinToCreateChannelId &&
      newState.member
    ) {
      const category = config.joinToCreateCategoryId
        ? guild.channels.cache.get(config.joinToCreateCategoryId)
        : newState.channel.parent;

      const newChannel = await guild.channels.create({
        name: `🔊 Sala de ${newState.member.user.username}`,
        type: ChannelType.GuildVoice,
        parent: category || undefined,
        permissionOverwrites: [
          {
            id: newState.member.id,
            allow: [PermissionsBitField.Flags.ManageChannels, PermissionsBitField.Flags.MoveMembers],
          },
        ],
      });

      await newState.setChannel(newChannel).catch(() => {});
      await TempVoiceChannel.create({
        guildId: guild.id,
        channelId: newChannel.id,
        ownerId: newState.member.id,
      });
    }

    // --- Borrar canales temporales vacíos ---
    if (oldState.channelId) {
      const temp = await TempVoiceChannel.findOne({ where: { channelId: oldState.channelId } });
      if (temp) {
        const channel = guild.channels.cache.get(oldState.channelId);
        if (channel && channel.members.size === 0) {
          await channel.delete().catch(() => {});
          await temp.destroy();
        }
      }
    }
  },
};
