const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('recordatorio')
    .setDescription('Te envía un recordatorio después de X minutos')
    .addIntegerOption((opt) => opt.setName('minutos').setDescription('Minutos de espera').setRequired(true))
    .addStringOption((opt) => opt.setName('texto').setDescription('Texto del recordatorio').setRequired(true)),
  async execute(interaction) {
    const minutos = interaction.options.getInteger('minutos');
    const texto = interaction.options.getString('texto');

    if (minutos < 1 || minutos > 1440) {
      return interaction.reply({ content: '❌ Elige entre 1 y 1440 minutos (24h).', ephemeral: true });
    }

    await interaction.reply(`⏰ Listo, te recordaré "${texto}" en ${minutos} minuto(s).`);

    setTimeout(() => {
      interaction.followUp(`⏰ ${interaction.user}, recordatorio: **${texto}**`).catch(() => {});
    }, minutos * 60_000);
  },
};
