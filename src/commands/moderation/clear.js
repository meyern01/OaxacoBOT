const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Borra varios mensajes de golpe')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addIntegerOption((opt) =>
      opt.setName('cantidad').setDescription('Número de mensajes a borrar (1-100)').setRequired(true)
    ),
  async execute(interaction) {
    const amount = interaction.options.getInteger('cantidad');
    if (amount < 1 || amount > 100) {
      return interaction.reply({ content: '❌ Elige un número entre 1 y 100.', ephemeral: true });
    }
    const deleted = await interaction.channel.bulkDelete(amount, true);
    await interaction.reply({ content: `🧹 Se borraron ${deleted.size} mensajes.`, ephemeral: true });
  },
};
