const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { getGuildConfig } = require('../../database/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('jointocreate')
    .setDescription('Configura el canal "Únete para crear" salas de voz temporales')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addChannelOption((opt) =>
      opt
        .setName('canal')
        .setDescription('Canal de voz al que la gente entra para crear su propia sala')
        .addChannelTypes(ChannelType.GuildVoice)
        .setRequired(true)
    ),
  async execute(interaction) {
    const channel = interaction.options.getChannel('canal');
    const config = await getGuildConfig(interaction.guild.id);
    config.joinToCreateChannelId = channel.id;
    config.joinToCreateCategoryId = channel.parentId;
    await config.save();

    await interaction.reply(`✅ Ahora quien entre a ${channel} recibirá su propia sala de voz temporal.`);
  },
};
