/**
 * Autoriza play-dl para leer datos de Spotify (tracks, álbumes y playlists).
 *
 * Spotify NO permite streaming de audio a bots de terceros, así que play-dl
 * solo usa Spotify para obtener el nombre/artista de la canción y luego la
 * busca y reproduce desde YouTube.
 *
 * play-dl necesita un `refresh_token` de Spotify. Este script hace el flujo
 * "Authorization Code" completo:
 *
 * PASO 1 - Crea una app en https://developer.spotify.com/dashboard
 *   - Copia el Client ID y el Client Secret.
 *   - En "Edit Settings" agrega esta Redirect URI EXACTA:
 *         http://127.0.0.1:3000/callback
 *
 * PASO 2 - Ejecuta:
 *     node src/set-spotify-credentials.js CLIENT_ID CLIENT_SECRET MX
 *
 *   (el tercer argumento es el "market", ej. MX, US, ES)
 *
 * PASO 3 - El script te dará una URL. Ábrela en el navegador, acepta, y serás
 *   redirigido a http://127.0.0.1:3000/callback?code=XXXXX
 *   Copia SOLO el valor de `code` y pégalo cuando el script te lo pida.
 *
 * El resultado se guarda en .data/spotify.data
 */
const readline = require('readline');
const fs = require('fs');
const path = require('path');

// OJO: playdl.setToken({ spotify }) SOLO actualiza una variable en memoria del
// proceso (internamente hace d.file = false, así que refreshToken() nunca
// escribe .data/spotify.data). Por eso guardamos el archivo nosotros mismos.
const DATA_DIR = path.join(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'spotify.data');

const REDIRECT_URL = 'http://127.0.0.1:3000/callback';

const client_id = process.argv[2];
const client_secret = process.argv[3];
const market = process.argv[4] || 'MX';

if (!client_id || !client_secret) {
  console.error(
    '❌ Faltan argumentos.\n\nUso:\n  node src/set-spotify-credentials.js CLIENT_ID CLIENT_SECRET MX'
  );
  process.exit(1);
}

const authUrl =
  'https://accounts.spotify.com/authorize?' +
  new URLSearchParams({
    client_id,
    response_type: 'code',
    redirect_uri: REDIRECT_URL,
    scope: 'user-read-private',
  }).toString();

console.log('\n1) Abre esta URL en tu navegador y acepta:\n');
console.log('   ' + authUrl + '\n');
console.log('2) Te redirige a  ' + REDIRECT_URL + '?code=XXXX  (la página dará error, es normal)');
console.log('3) Copia el valor de "code" de la barra de direcciones y pégalo aquí.\n');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

rl.question('code = ', async (code) => {
  rl.close();
  code = code.trim();
  if (!code) {
    console.error('❌ No pegaste ningún code.');
    process.exit(1);
  }

  try {
    const res = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization:
          'Basic ' + Buffer.from(client_id + ':' + client_secret).toString('base64'),
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: REDIRECT_URL,
      }).toString(),
    });

    const data = await res.json();
    if (!data.refresh_token) {
      console.error('❌ Spotify no devolvió refresh_token:', data);
      process.exit(1);
    }

    const record = {
      client_id,
      client_secret,
      refresh_token: data.refresh_token,
      market,
    };

    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(record, null, 4), 'utf-8');

    console.log('\n✅ Credenciales de Spotify guardadas en:');
    console.log('   ' + path.resolve(DATA_FILE));
    console.log('   Ya puedes pegar links de open.spotify.com en /play (reinicia el bot).');
  } catch (err) {
    console.error('❌ Error autorizando con Spotify:', err);
    process.exit(1);
  }
});
