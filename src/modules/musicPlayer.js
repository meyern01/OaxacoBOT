const {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  AudioPlayerStatus,
  VoiceConnectionStatus,
  StreamType,
  entersState,
} = require('@discordjs/voice');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const youtubedl = require('youtube-dl-exec');
const ffmpegPath = require('ffmpeg-static');

// Ruta al binario de yt-dlp que descarga youtube-dl-exec
function resolveYtDlpPath() {
  try {
    return require('youtube-dl-exec/src/constants').YOUTUBE_DL_PATH;
  } catch (_) {}
  try {
    if (youtubedl.constants && youtubedl.constants.YOUTUBE_DL_PATH)
      return youtubedl.constants.YOUTUBE_DL_PATH;
  } catch (_) {}
  return process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp';
}
const YT_DLP_PATH = resolveYtDlpPath();

// Si existe una cookie de YouTube guardada por play-dl, se la pasamos a yt-dlp
// (opcional: solo hace falta para videos con restricción de edad o región).
function youtubeCookieArgs() {
  try {
    const p = path.join(process.cwd(), '.data', 'youtube.data');
    if (fs.existsSync(p)) {
      const raw = JSON.parse(fs.readFileSync(p, 'utf-8'));
      const cookie = raw.cookie || raw.youtube?.cookie;
      if (cookie) return ['--add-header', `Cookie:${cookie}`];
    }
  } catch (_) {
    /* sin cookie, no pasa nada */
  }
  return [];
}

/**
 * Devuelve un stream de audio Ogg/Opus listo para createAudioResource().
 * yt-dlp extrae el mejor audio y ffmpeg lo re-empaqueta a Opus.
 */
function createYtStream(url) {
  const ytdlp = spawn(YT_DLP_PATH, [
    url,
    '-f',
    'bestaudio/best',
    '--no-playlist',
    '--quiet',
    '--no-warnings',
    ...youtubeCookieArgs(),
    '-o',
    '-',
  ], { stdio: ['ignore', 'pipe', 'ignore'] });

  const ffmpeg = spawn(ffmpegPath, [
    '-i', 'pipe:0',
    '-analyzeduration', '0',
    '-loglevel', '0',
    '-acodec', 'libopus',
    '-f', 'ogg',
    'pipe:1',
  ], { stdio: ['pipe', 'pipe', 'ignore'] });

  ytdlp.on('error', (e) => console.error('yt-dlp error:', e));
  ffmpeg.on('error', (e) => console.error('ffmpeg error:', e));
  ytdlp.stdout.pipe(ffmpeg.stdin);
  ffmpeg.stdin.on('error', () => {});

  return ffmpeg.stdout;
}

class GuildMusicQueue {
  constructor(guildId) {
    this.guildId = guildId;
    this.songs = []; // { title, url, requestedBy }
    this.player = createAudioPlayer();
    this.connection = null;
    this.textChannel = null;
    this.volume = 1;
    this.loop = false;

    this.player.on(AudioPlayerStatus.Idle, () => this.playNext());
    this.player.on('error', (err) => {
      console.error('Error de audio:', err);
      this.playNext();
    });
  }

  connect(voiceChannel) {
    this.connection = joinVoiceChannel({
      channelId: voiceChannel.id,
      guildId: voiceChannel.guild.id,
      adapterCreator: voiceChannel.guild.voiceAdapterCreator,
    });
    this.connection.subscribe(this.player);
  }

  async enqueue(song) {
    this.songs.push(song);
    if (this.player.state.status === AudioPlayerStatus.Idle) {
      await this.playNext();
    }
  }

  async playNext() {
    if (this.loop && this.currentSong) {
      this.songs.unshift(this.currentSong);
    }

    const next = this.songs.shift();
    this.currentSong = next;

    if (!next) {
      this.textChannel?.send('🎵 Cola de música terminada. Añade más canciones con `/play`.').catch(() => {});
      return;
    }

    try {
      const stream = createYtStream(next.url);
      const resource = createAudioResource(stream, { inputType: StreamType.OggOpus });
      this.player.play(resource);
      this.textChannel?.send(`▶️ Reproduciendo ahora: **${next.title}** (pedido por ${next.requestedBy})`).catch(() => {});
    } catch (err) {
      console.error(err);
      this.textChannel?.send(`❌ No se pudo reproducir **${next.title}**, saltando...`).catch(() => {});
      this.playNext();
    }
  }

  skip() {
    this.player.stop(); // dispara Idle -> playNext
  }

  stop() {
    this.songs = [];
    this.loop = false;
    this.player.stop();
    this.connection?.destroy();
  }

  pause() {
    this.player.pause();
  }

  resume() {
    this.player.unpause();
  }
}

function getQueue(client, guildId) {
  return client.musicQueues.get(guildId);
}

function getOrCreateQueue(client, guildId) {
  let queue = client.musicQueues.get(guildId);
  if (!queue) {
    queue = new GuildMusicQueue(guildId);
    client.musicQueues.set(guildId, queue);
  }
  return queue;
}

module.exports = { GuildMusicQueue, getQueue, getOrCreateQueue };
