const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { logModeration } = require('../../modules/automod');
const { getGuildConfig } = require('../../database/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Silencia temporalmente a un miembro')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((opt) => opt.setName('usuario').setDescription('Usuario a silenciar').setRequired(true))
    .addIntegerOption((opt) => opt.setName('minutos').setDescription('Duración en minutos').setRequired(true))
    .addStringOption((opt) => opt.setName('razon').setDescription('Razón')),
  async execute(interaction) {
    const user = interaction.options.getUser('usuario');
    const minutes = interaction.options.getInteger('minutos');
    const reason = interaction.options.getString('razon') || 'Sin razón especificada';
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (!member || !member.moderatable) {
      return interaction.reply({ content: '❌ No puedo silenciar a ese usuario.', ephemeral: true });
    }

    await member.timeout(minutes * 60_000, reason);
    await interaction.reply(`🔇 ${user.tag} fue silenciado por ${minutes} minutos. Razón: ${reason}`);

    const config = await getGuildConfig(interaction.guild.id);
    logModeration(interaction.guild, config, `🔇 ${user.tag} silenciado ${minutes}min por ${interaction.user.tag}. Razón: ${reason}`);
  },
};
