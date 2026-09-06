/**
 * Carga en play-dl las credenciales de Spotify guardadas en .data/spotify.data
 * por src/set-spotify-credentials.js.
 *
 * play-dl NO siempre re-hidrata ese archivo al arrancar en otro proceso, así que
 * lo leemos nosotros y llamamos a setToken() explícitamente. Sin esto,
 * playdl.is_expired() truena con "Cannot read properties of undefined (reading 'expiry')".
 */
const fs = require('fs');
const path = require('path');
const playdl = require('play-dl');

const DATA_FILE = path.join(process.cwd(), '.data', 'spotify.data');

let ready = null;

async function initSpotify() {
  if (ready) return ready;

  ready = (async () => {
    if (!fs.existsSync(DATA_FILE)) {
      console.warn(
        '⚠️  No hay .data/spotify.data. Corre: node src/set-spotify-credentials.js CLIENT_ID CLIENT_SECRET MX'
      );
      return false;
    }

    let raw;
    try {
      raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    } catch (err) {
      console.error('❌ .data/spotify.data ilegible:', err.message);
      return false;
    }

    const client_id = raw.client_id;
    const client_secret = raw.client_secret;
    const refresh_token = raw.refresh_token;
    const market = raw.market || 'MX';

    if (!client_id || !client_secret || !refresh_token) {
      console.error('❌ .data/spotify.data incompleto. Vuelve a correr set-spotify-credentials.js');
      return false;
    }

    try {
      await playdl.setToken({
        spotify: { client_id, client_secret, refresh_token, market },
      });
      // Fuerza un refresh del access_token si ya expiró
      if (playdl.is_expired()) await playdl.refreshToken();
      return true;
    } catch (err) {
      console.error('❌ No se pudo inicializar Spotify en play-dl:', err.message);
      return false;
    }
  })();

  return ready;
}

module.exports = { initSpotify };
