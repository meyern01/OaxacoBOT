const { SlashCommandBuilder } = require('discord.js');
const { getQueue } = require('../../modules/musicPlayer');

module.exports = {
  data: new SlashCommandBuilder().setName('stop').setDescription('Detiene la música y limpia la cola'),
  async execute(interaction) {
    const queue = getQueue(interaction.client, interaction.guild.id);
    if (!queue) return interaction.reply({ content: '❌ No hay música reproduciéndose.', ephemeral: true });
    queue.stop();
    interaction.client.musicQueues.delete(interaction.guild.id);
    await interaction.reply('⏹️ Música detenida y cola limpiada.');
  },
};
