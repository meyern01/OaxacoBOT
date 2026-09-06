const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { UserLevel } = require('../../database/db');

module.exports = {
  data: new SlashCommandBuilder().setName('leaderboard').setDescription('Muestra el top 10 de niveles del servidor'),
  async execute(interaction) {
    const top = await UserLevel.findAll({
      where: { guildId: interaction.guild.id },
      order: [['level', 'DESC'], ['xp', 'DESC']],
      limit: 10,
    });

    if (!top.length) return interaction.reply('Todavía no hay nadie en la tabla de niveles.');

    const lines = await Promise.all(
      top.map(async (u, i) => {
        const member = await interaction.guild.members.fetch(u.userId).catch(() => null);
        const name = member ? member.user.username : `Usuario ${u.userId}`;
        return `**${i + 1}.** ${name} — Nivel ${u.level} (${u.xp} XP)`;
      })
    );

    const embed = new EmbedBuilder()
      .setTitle(`🏆 Top niveles de ${interaction.guild.name}`)
      .setColor(0xf1c40f)
      .setDescription(lines.join('\n'));

    await interaction.reply({ embeds: [embed] });
  },
};
