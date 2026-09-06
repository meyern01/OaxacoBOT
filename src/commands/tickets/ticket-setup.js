const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { getGuildConfig } = require('../../database/db');
const { buildPanel } = require('../../modules/tickets');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticket-setup')
    .setDescription('Configura el sistema de tickets y publica el panel en este canal')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addChannelOption((opt) => opt.setName('categoria').setDescription('Categoría donde se crearán los tickets').setRequired(true))
    .addChannelOption((opt) => opt.setName('canal_logs').setDescription('Canal donde se registran los tickets cerrados')),
  async execute(interaction) {
    const category = interaction.options.getChannel('categoria');
    const logChannel = interaction.options.getChannel('canal_logs');

    const config = await getGuildConfig(interaction.guild.id);
    config.ticketCategoryId = category.id;
    if (logChannel) config.ticketLogChannelId = logChannel.id;
    await config.save();

    await interaction.channel.send(buildPanel());
    await interaction.reply({ content: '✅ Panel de tickets publicado y sistema configurado.', ephemeral: true });
  },
};
