const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { logModeration } = require('../../modules/automod');
const { getGuildConfig } = require('../../database/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Banea a un miembro del servidor')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption((opt) => opt.setName('usuario').setDescription('Usuario a banear').setRequired(true))
    .addStringOption((opt) => opt.setName('razon').setDescription('Razón del baneo')),
  async execute(interaction) {
    const user = interaction.options.getUser('usuario');
    const reason = interaction.options.getString('razon') || 'Sin razón especificada';

    await interaction.guild.members.ban(user.id, { reason }).catch(async () => {
      return interaction.reply({ content: '❌ No pude banear a ese usuario.', ephemeral: true });
    });

    await interaction.reply(`🔨 ${user.tag} fue baneado. Razón: ${reason}`);

    const config = await getGuildConfig(interaction.guild.id);
    logModeration(interaction.guild, config, `🔨 ${user.tag} baneado por ${interaction.user.tag}. Razón: ${reason}`);
  },
};
