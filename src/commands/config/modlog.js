const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { getGuildConfig } = require('../../database/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('modlog')
    .setDescription('Configura el canal de logs de moderación')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption((opt) => opt.setName('canal').setDescription('Canal de logs').setRequired(true)),
  async execute(interaction) {
    const channel = interaction.options.getChannel('canal');
    const config = await getGuildConfig(interaction.guild.id);
    config.modLogChannelId = channel.id;
    await config.save();
    await interaction.reply(`✅ Logs de moderación se enviarán a ${channel}.`);
  },
};
