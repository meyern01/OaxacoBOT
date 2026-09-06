const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { getGuildConfig } = require('../../database/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('welcome')
    .setDescription('Configura el mensaje de bienvenida')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption((opt) => opt.setName('canal').setDescription('Canal de bienvenida').setRequired(true))
    .addStringOption((opt) =>
      opt
        .setName('mensaje')
        .setDescription('Usa {user}, {username}, {server}, {membercount}')
    ),
  async execute(interaction) {
    const channel = interaction.options.getChannel('canal');
    const message = interaction.options.getString('mensaje');

    const config = await getGuildConfig(interaction.guild.id);
    config.welcomeChannelId = channel.id;
    if (message) config.welcomeMessage = message;
    await config.save();

    await interaction.reply(`✅ Mensajes de bienvenida configurados en ${channel}.`);
  },
};
