const {
  ChannelType,
  PermissionsBitField,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
} = require('discord.js');
const { getGuildConfig, Ticket } = require('../database/db');

function buildPanel() {
  const embed = new EmbedBuilder()
    .setTitle('🎫 Soporte')
    .setDescription('Haz clic en el botón para abrir un ticket privado con el equipo de staff.')
    .setColor(0x5865f2);

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('ticket_open').setLabel('Abrir ticket').setStyle(ButtonStyle.Primary).setEmoji('🎫')
  );

  return { embeds: [embed], components: [row] };
}

async function openTicket(interaction) {
  const config = await getGuildConfig(interaction.guild.id);
  if (!config.ticketCategoryId) {
    return interaction.reply({ content: '❌ El sistema de tickets no está configurado. Usa `/ticket-setup`.', ephemeral: true });
  }

  const existing = await Ticket.findOne({
    where: { guildId: interaction.guild.id, userId: interaction.user.id, status: 'open' },
  });
  if (existing) {
    return interaction.reply({ content: `❌ Ya tienes un ticket abierto: <#${existing.channelId}>`, ephemeral: true });
  }

  const channel = await interaction.guild.channels.create({
    name: `ticket-${interaction.user.username}`,
    type: ChannelType.GuildText,
    parent: config.ticketCategoryId,
    permissionOverwrites: [
      { id: interaction.guild.roles.everyone, deny: [PermissionsBitField.Flags.ViewChannel] },
      {
        id: interaction.user.id,
        allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
      },
    ],
  });

  await Ticket.create({ guildId: interaction.guild.id, channelId: channel.id, userId: interaction.user.id });

  const closeRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('ticket_close').setLabel('Cerrar ticket').setStyle(ButtonStyle.Danger).setEmoji('🔒')
  );

  await channel.send({
    content: `${interaction.user} Gracias por abrir un ticket. El staff te atenderá pronto.`,
    components: [closeRow],
  });

  await interaction.reply({ content: `✅ Ticket creado: ${channel}`, ephemeral: true });
}

async function closeTicket(interaction) {
  const ticket = await Ticket.findOne({ where: { channelId: interaction.channel.id, status: 'open' } });
  if (!ticket) return interaction.reply({ content: '❌ Este canal no es un ticket abierto.', ephemeral: true });

  ticket.status = 'closed';
  await ticket.save();

  const config = await getGuildConfig(interaction.guild.id);
  if (config.ticketLogChannelId) {
    const logChannel = interaction.guild.channels.cache.get(config.ticketLogChannelId);
    if (logChannel) logChannel.send(`🔒 Ticket de <@${ticket.userId}> cerrado por ${interaction.user.tag}.`).catch(() => {});
  }

  await interaction.reply('🔒 Cerrando este ticket en 5 segundos...');
  setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
}

async function handleButton(interaction) {
  if (interaction.customId === 'ticket_open') return openTicket(interaction);
  if (interaction.customId === 'ticket_close') return closeTicket(interaction);
}

module.exports = { buildPanel, handleButton };
