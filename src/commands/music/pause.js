const { SlashCommandBuilder } = require('discord.js');
const { getQueue } = require('../../modules/musicPlayer');

module.exports = {
  data: new SlashCommandBuilder().setName('pause').setDescription('Pausa la canción actual'),
  async execute(interaction) {
    const queue = getQueue(interaction.client, interaction.guild.id);
    if (!queue) return interaction.reply({ content: '❌ No hay música reproduciéndose.', ephemeral: true });
    queue.pause();
    await interaction.reply('⏸️ Música pausada.');
  },
};
