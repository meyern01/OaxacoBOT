const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('Quita el baneo a un usuario por su ID')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addStringOption((opt) => opt.setName('id').setDescription('ID del usuario a desbanear').setRequired(true)),
  async execute(interaction) {
    const id = interaction.options.getString('id');
    try {
      await interaction.guild.members.unban(id);
      await interaction.reply(`✅ Usuario con ID ${id} fue desbaneado.`);
    } catch {
      await interaction.reply({ content: '❌ No se encontró ese ID baneado.', ephemeral: true });
    }
  },
};
