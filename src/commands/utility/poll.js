const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const NUMBER_EMOJIS = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣'];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('poll')
    .setDescription('Crea una encuesta con reacciones')
    .addStringOption((opt) => opt.setName('pregunta').setDescription('Pregunta de la encuesta').setRequired(true))
    .addStringOption((opt) => opt.setName('opciones').setDescription('Opciones separadas por coma (máx. 5)').setRequired(true)),
  async execute(interaction) {
    const question = interaction.options.getString('pregunta');
    const options = interaction.options
      .getString('opciones')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean)
      .slice(0, 5);

    if (options.length < 2) {
      return interaction.reply({ content: '❌ Da al menos 2 opciones separadas por coma.', ephemeral: true });
    }

    const embed = new EmbedBuilder()
      .setTitle(`📊 ${question}`)
      .setColor(0x5865f2)
      .setDescription(options.map((o, i) => `${NUMBER_EMOJIS[i]} ${o}`).join('\n'))
      .setFooter({ text: `Encuesta creada por ${interaction.user.tag}` });

    await interaction.reply({ embeds: [embed] });
    const sent = await interaction.fetchReply();
    for (let i = 0; i < options.length; i++) {
      await sent.react(NUMBER_EMOJIS[i]);
    }
  },
};
