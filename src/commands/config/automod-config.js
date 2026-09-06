const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { getGuildConfig } = require('../../database/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('automod-config')
    .setDescription('Activa/desactiva anti-spam y filtro de palabras, y añade palabras prohibidas')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addBooleanOption((opt) => opt.setName('antispam').setDescription('Activar/desactivar anti-spam'))
    .addBooleanOption((opt) => opt.setName('filtro_palabras').setDescription('Activar/desactivar filtro de palabras'))
    .addStringOption((opt) => opt.setName('agregar_palabra').setDescription('Palabra a agregar a la lista prohibida')),
  async execute(interaction) {
    const config = await getGuildConfig(interaction.guild.id);
    const antispam = interaction.options.getBoolean('antispam');
    const filtro = interaction.options.getBoolean('filtro_palabras');
    const nuevaPalabra = interaction.options.getString('agregar_palabra');

    if (antispam !== null) config.antiSpamEnabled = antispam;
    if (filtro !== null) config.badWordsEnabled = filtro;
    if (nuevaPalabra) {
      let list = [];
      try {
        list = JSON.parse(config.badWords || '[]');
      } catch {
        list = [];
      }
      list.push(nuevaPalabra);
      config.badWords = JSON.stringify(list);
    }

    await config.save();
    await interaction.reply({
      content: `✅ Configuración actualizada.\nAnti-spam: **${config.antiSpamEnabled ? 'ON' : 'OFF'}**\nFiltro de palabras: **${config.badWordsEnabled ? 'ON' : 'OFF'}**`,
      ephemeral: true,
    });
  },
};
