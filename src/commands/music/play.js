const { SlashCommandBuilder } = require('discord.js');
const playdl = require('play-dl'); // solo para Spotify
const ytSearch = require('yt-search');
const { getOrCreateQueue } = require('../../modules/musicPlayer');
const { initSpotify } = require('../../modules/spotifyAuth');

const YT_URL_RE = /^(https?:\/\/)?(www\.)?(m\.)?(youtube\.com\/watch\?v=|youtu\.be\/|music\.youtube\.com\/watch\?v=)/i;

// Busca en YouTube "titulo artista" y devuelve { title, url } o null
async function youtubeFromText(text) {
  const res = await ytSearch(text);
  const video = (res.videos || []).find((v) => v && v.url);
  if (!video) return null;
  return { title: video.title, url: video.url };
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Reproduce música desde YouTube o Spotify (nombre o link)')
    .addStringOption((opt) =>
      opt.setName('cancion').setDescription('Nombre o URL (YouTube o Spotify)').setRequired(true)
    ),
  async execute(interaction) {
    const voiceChannel = interaction.member.voice.channel;
    if (!voiceChannel) {
      return interaction.reply({ content: '❌ Debes estar en un canal de voz.', ephemeral: true });
    }

    await interaction.deferReply();
    const query = interaction.options.getString('cancion');

    const queue = getOrCreateQueue(interaction.client, interaction.guild.id);
    queue.textChannel = interaction.channel;
    if (!queue.connection) queue.connect(voiceChannel);

    try {
      // --- Link de Spotify (play-dl) -------------------------------------------
      const spType = playdl.sp_validate(query);
      if (spType && spType !== 'search') {
        const spReady = await initSpotify();
        if (!spReady) {
          return interaction.editReply(
            '❌ Spotify no está configurado. Corre `node src/set-spotify-credentials.js CLIENT_ID CLIENT_SECRET MX` y reinicia el bot.'
          );
        }
        try {
          if (playdl.is_expired()) await playdl.refreshToken();
        } catch (_) {
          await playdl.refreshToken().catch(() => {});
        }
        const sp = await playdl.spotify(query);

        if (spType === 'track') {
          const text = `${sp.name} ${sp.artists.map((a) => a.name).join(' ')}`;
          const yt = await youtubeFromText(text);
          if (!yt) return interaction.editReply(`❌ No encontré en YouTube: **${sp.name}**`);
          await queue.enqueue({ ...yt, requestedBy: interaction.user.tag });
          return interaction.editReply(`✅ Añadida a la cola: **${yt.title}**`);
        }

        // álbum o playlist
        const tracks = await sp.all_tracks();
        let added = 0;
        for (const t of tracks) {
          const text = `${t.name} ${t.artists.map((a) => a.name).join(' ')}`;
          const yt = await youtubeFromText(text).catch(() => null);
          if (!yt) continue;
          await queue.enqueue({ ...yt, requestedBy: interaction.user.tag });
          added++;
        }
        return interaction.editReply(
          `✅ Añadidas **${added}/${tracks.length}** canciones de "${sp.name}" a la cola.`
        );
      }

      // --- Link o búsqueda de YouTube (yt-search) ----------------------------
      let url = query;
      let title = query;
      if (!YT_URL_RE.test(query)) {
        const yt = await youtubeFromText(query);
        if (!yt) return interaction.editReply('❌ No encontré resultados para esa canción.');
        url = yt.url;
        title = yt.title;
      } else {
        const info = await ytSearch({ videoId: extractVideoId(query) }).catch(() => null);
        if (info && info.title) title = info.title;
      }

      await queue.enqueue({ title, url, requestedBy: interaction.user.tag });
      await interaction.editReply(`✅ Añadida a la cola: **${title}**`);
    } catch (err) {
      console.error(err);
      return interaction.editReply('❌ Error buscando la canción.');
    }
  },
};

function extractVideoId(u) {
  const m = u.match(/(?:v=|youtu\.be\/|\/watch\?v=)([\w-]{11})/);
  return m ? m[1] : u;
}
