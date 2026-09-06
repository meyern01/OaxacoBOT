const { SlashCommandBuilder } = require('discord.js');
const { getQueue } = require('../../modules/musicPlayer');

module.exports = {
  data: new SlashCommandBuilder().setName('resume').setDescription('Reanuda la música pausada'),
  async execute(interaction) {
    const queue = getQueue(interaction.client, interaction.guild.id);
    if (!queue) return interaction.reply({ content: '❌ No hay música pausada.', ephemeral: true });
    queue.resume();
    await interaction.reply('▶️ Música reanudada.');
  },
};
