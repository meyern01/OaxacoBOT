const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getQueue } = require('../../modules/musicPlayer');

module.exports = {
  data: new SlashCommandBuilder().setName('queue').setDescription('Muestra la cola de música actual'),
  async execute(interaction) {
    const queue = getQueue(interaction.client, interaction.guild.id);
    if (!queue || (!queue.currentSong && queue.songs.length === 0)) {
      return interaction.reply({ content: '❌ La cola está vacía.', ephemeral: true });
    }

    const embed = new EmbedBuilder()
      .setTitle('🎶 Cola de música')
      .setColor(0x5865f2)
      .setDescription(
        (queue.currentSong ? `**Sonando ahora:** ${queue.currentSong.title}\n\n` : '') +
          (queue.songs.length
            ? queue.songs.map((s, i) => `${i + 1}. ${s.title}`).join('\n')
            : '_No hay más canciones en cola._')
      );

    await interaction.reply({ embeds: [embed] });
  },
};
