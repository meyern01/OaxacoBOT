const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { logModeration } = require('../../modules/automod');
const { getGuildConfig } = require('../../database/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Expulsa a un miembro del servidor')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption((opt) => opt.setName('usuario').setDescription('Usuario a expulsar').setRequired(true))
    .addStringOption((opt) => opt.setName('razon').setDescription('Razón de la expulsión')),
  async execute(interaction) {
    const user = interaction.options.getUser('usuario');
    const reason = interaction.options.getString('razon') || 'Sin razón especificada';
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (!member) return interaction.reply({ content: '❌ Usuario no encontrado en el servidor.', ephemeral: true });
    if (!member.kickable) return interaction.reply({ content: '❌ No puedo expulsar a ese usuario (rol muy alto).', ephemeral: true });

    await member.kick(reason);
    await interaction.reply(`👢 ${user.tag} fue expulsado. Razón: ${reason}`);

    const config = await getGuildConfig(interaction.guild.id);
    logModeration(interaction.guild, config, `👢 ${user.tag} expulsado por ${interaction.user.tag}. Razón: ${reason}`);
  },
};
