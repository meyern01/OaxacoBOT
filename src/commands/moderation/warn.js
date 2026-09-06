const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { Warn, getGuildConfig } = require('../../database/db');
const { logModeration } = require('../../modules/automod');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Da una advertencia a un miembro')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((opt) => opt.setName('usuario').setDescription('Usuario a advertir').setRequired(true))
    .addStringOption((opt) => opt.setName('razon').setDescription('Razón').setRequired(true)),
  async execute(interaction) {
    const user = interaction.options.getUser('usuario');
    const reason = interaction.options.getString('razon');

    await Warn.create({ guildId: interaction.guild.id, userId: user.id, moderatorId: interaction.user.id, reason });
    const count = await Warn.count({ where: { guildId: interaction.guild.id, userId: user.id } });

    await interaction.reply(`⚠️ ${user.tag} recibió una advertencia (total: ${count}). Razón: ${reason}`);

    const config = await getGuildConfig(interaction.guild.id);
    logModeration(interaction.guild, config, `⚠️ ${user.tag} advertido por ${interaction.user.tag}. Razón: ${reason} (total: ${count})`);
  },
};
