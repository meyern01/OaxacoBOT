/**
 * Guarda la cookie de YouTube para que play-dl funcione de forma confiable.
 *
 * Uso:
 *   node src/set-youtube-cookie.js "COOKIE_COMPLETA_DE_YOUTUBE"
 *
 * ¿De dónde saco la cookie?
 *   1. Abre https://www.youtube.com en tu navegador con tu sesión iniciada.
 *   2. Abre las DevTools (F12) -> pestaña "Network" (Red).
 *   3. Recarga la página y haz clic en la primera petición a "youtube.com".
 *   4. En "Request Headers" busca la línea "cookie:" y copia TODO su valor.
 *   5. Pégalo entre comillas como argumento de este script.
 *
 * play-dl guarda el token en la carpeta ".data/" (creada en la raíz del proyecto).
 */
const playdl = require('play-dl');

const cookie = process.argv[2];

if (!cookie) {
  console.error('❌ Falta la cookie.\n\nUso:\n  node src/set-youtube-cookie.js "COOKIE_COMPLETA_DE_YOUTUBE"');
  process.exit(1);
}

(async () => {
  try {
    await playdl.setToken({ youtube: { cookie } });
    console.log('✅ Cookie de YouTube guardada en .data/youtube.data');
    console.log('   Ya puedes arrancar el bot con la música funcionando.');
  } catch (err) {
    console.error('❌ No se pudo guardar la cookie:', err);
    process.exit(1);
  }
})();
