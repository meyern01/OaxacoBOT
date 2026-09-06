const { SlashCommandBuilder } = require('discord.js');
const { getQueue } = require('../../modules/musicPlayer');

module.exports = {
  data: new SlashCommandBuilder().setName('loop').setDescription('Activa/desactiva la repetición de la canción actual'),
  async execute(interaction) {
    const queue = getQueue(interaction.client, interaction.guild.id);
    if (!queue) return interaction.reply({ content: '❌ No hay música reproduciéndose.', ephemeral: true });
    queue.loop = !queue.loop;
    await interaction.reply(queue.loop ? '🔁 Repetición activada.' : '➡️ Repetición desactivada.');
  },
};
