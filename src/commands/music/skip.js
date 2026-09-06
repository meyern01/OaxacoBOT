const { SlashCommandBuilder } = require('discord.js');
const { getQueue } = require('../../modules/musicPlayer');

module.exports = {
  data: new SlashCommandBuilder().setName('skip').setDescription('Salta a la siguiente canción'),
  async execute(interaction) {
    const queue = getQueue(interaction.client, interaction.guild.id);
    if (!queue || !queue.currentSong) {
      return interaction.reply({ content: '❌ No hay nada sonando.', ephemeral: true });
    }
    queue.skip();
    await interaction.reply('⏭️ Canción saltada.');
  },
};
