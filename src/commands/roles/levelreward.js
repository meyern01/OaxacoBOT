const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { LevelReward } = require('../../database/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('levelreward')
    .setDescription('Asigna un rol de recompensa al alcanzar un nivel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addIntegerOption((opt) => opt.setName('nivel').setDescription('Nivel requerido').setRequired(true))
    .addRoleOption((opt) => opt.setName('rol').setDescription('Rol de recompensa').setRequired(true)),
  async execute(interaction) {
    const level = interaction.options.getInteger('nivel');
    const role = interaction.options.getRole('rol');

    await LevelReward.upsert({ guildId: interaction.guild.id, level, roleId: role.id });
    await interaction.reply(`✅ Al llegar al nivel ${level}, los miembros recibirán el rol ${role}.`);
  },
};
