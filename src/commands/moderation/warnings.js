const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { Warn } = require('../../database/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warnings')
    .setDescription('Muestra las advertencias de un miembro')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((opt) => opt.setName('usuario').setDescription('Usuario a consultar').setRequired(true)),
  async execute(interaction) {
    const user = interaction.options.getUser('usuario');
    const warns = await Warn.findAll({ where: { guildId: interaction.guild.id, userId: user.id } });

    if (!warns.length) return interaction.reply({ content: `✅ ${user.tag} no tiene advertencias.`, ephemeral: true });

    const embed = new EmbedBuilder()
      .setTitle(`Advertencias de ${user.tag}`)
      .setColor(0xffcc00)
      .setDescription(warns.map((w, i) => `**${i + 1}.** ${w.reason} — <@${w.moderatorId}>`).join('\n'));

    await interaction.reply({ embeds: [embed] });
  },
};
