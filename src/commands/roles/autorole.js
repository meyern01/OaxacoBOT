const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { getGuildConfig } = require('../../database/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('autorole')
    .setDescription('Configura el rol que se asigna automáticamente al entrar')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addRoleOption((opt) => opt.setName('rol').setDescription('Rol a asignar automáticamente').setRequired(true)),
  async execute(interaction) {
    const role = interaction.options.getRole('rol');
    const config = await getGuildConfig(interaction.guild.id);
    config.autoRoleId = role.id;
    await config.save();
    await interaction.reply(`✅ Ahora se asignará el rol ${role} automáticamente a los nuevos miembros.`);
  },
};
