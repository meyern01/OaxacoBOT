const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('anuncio')
    .setDescription('Envía un anuncio con formato a un canal')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addChannelOption((opt) => opt.setName('canal').setDescription('Canal donde publicar').setRequired(true))
    .addStringOption((opt) => opt.setName('titulo').setDescription('Título del anuncio').setRequired(true))
    .addStringOption((opt) => opt.setName('mensaje').setDescription('Contenido del anuncio').setRequired(true)),
  async execute(interaction) {
    const channel = interaction.options.getChannel('canal');
    const titulo = interaction.options.getString('titulo');
    const mensaje = interaction.options.getString('mensaje');

    const embed = new EmbedBuilder()
      .setTitle(`📢 ${titulo}`)
      .setDescription(mensaje)
      .setColor(0xed4245)
      .setFooter({ text: `Anunciado por ${interaction.user.tag}` })
      .setTimestamp();

    await channel.send({ embeds: [embed] });
    await interaction.reply({ content: `✅ Anuncio publicado en ${channel}.`, ephemeral: true });
  },
};
