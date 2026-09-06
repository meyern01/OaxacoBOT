const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ReactionRole } = require('../../database/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('reactionrole')
    .setDescription('Crea un rol por reacción en un mensaje existente')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addStringOption((opt) => opt.setName('mensaje_id').setDescription('ID del mensaje al que reaccionar').setRequired(true))
    .addStringOption((opt) => opt.setName('emoji').setDescription('Emoji a usar (unicode o personalizado)').setRequired(true))
    .addRoleOption((opt) => opt.setName('rol').setDescription('Rol a otorgar').setRequired(true)),
  async execute(interaction) {
    const messageId = interaction.options.getString('mensaje_id');
    const emojiInput = interaction.options.getString('emoji');
    const role = interaction.options.getRole('rol');

    const message = await interaction.channel.messages.fetch(messageId).catch(() => null);
    if (!message) {
      return interaction.reply({ content: '❌ No encontré ese mensaje en este canal.', ephemeral: true });
    }

    await message.react(emojiInput).catch(() => {});

    // Extrae el ID del emoji si es personalizado (<:nombre:id>), si no usa el emoji tal cual
    const customMatch = emojiInput.match(/:(\d+)>$/);
    const emojiKey = customMatch ? customMatch[1] : emojiInput;

    await ReactionRole.create({
      guildId: interaction.guild.id,
      messageId,
      channelId: interaction.channel.id,
      emoji: emojiKey,
      roleId: role.id,
    });

    await interaction.reply(`✅ Reacciona con ${emojiInput} en ese mensaje para obtener el rol ${role}.`);
  },
};
