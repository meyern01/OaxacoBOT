const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { UserLevel } = require('../../database/db');
const { xpForLevel } = require('../../modules/leveling');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rank')
    .setDescription('Muestra tu nivel y XP actual')
    .addUserOption((opt) => opt.setName('usuario').setDescription('Usuario a consultar (opcional)')),
  async execute(interaction) {
    const target = interaction.options.getUser('usuario') || interaction.user;
    const userLevel = await UserLevel.findOne({ where: { guildId: interaction.guild.id, userId: target.id } });

    if (!userLevel) {
      return interaction.reply({ content: `${target.username} todavía no tiene XP registrado.`, ephemeral: true });
    }

    const embed = new EmbedBuilder()
      .setTitle(`Nivel de ${target.username}`)
      .setColor(0x57f287)
      .setThumbnail(target.displayAvatarURL())
      .addFields(
        { name: 'Nivel', value: String(userLevel.level), inline: true },
        { name: 'XP', value: `${userLevel.xp} / ${xpForLevel(userLevel.level)}`, inline: true }
      );

    await interaction.reply({ embeds: [embed] });
  },
};
