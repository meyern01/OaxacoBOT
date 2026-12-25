<img src="img/portada.webp" width="100%" alt="OaxacoBOT">

# OaxacoBOT

Bot completo con música, moderación, roles automáticos, sistema de niveles, tickets, canales de voz temporales, bienvenidas, utilidades y un **panel web de administración**.

## Funciones incluidas

- **Música**: `/play`, `/pause`, `/resume`, `/skip`, `/stop`, `/queue`, `/loop` (YouTube vía yt-dlp + links de Spotify)
- **Moderación**: `/kick`, `/ban`, `/unban`, `/timeout`, `/warn`, `/warnings`, `/clear`
- **Roles automáticos**: `/autorole`, `/reactionrole`, `/levelreward`
- **Niveles/XP**: gana XP al chatear, `/rank`, `/leaderboard`
- **Tickets**: `/ticket-setup` (panel con botón para abrir tickets privados)
- **Canales temporales**: `/jointocreate` (salas de voz que se crean y borran solas)
- **Configuración**: `/welcome`, `/modlog`, `/automod-config` (anti-spam y filtro de palabras)
- **Utilidades**: `/poll`, `/anuncio`, `/recordatorio`
- **Panel web**: login con Discord, elige tu servidor, configura todo con formularios

## Cómo ponerlo en marcha

### 1. Crea tu aplicación de Discord

1. Ve a https://discord.com/developers/applications → "New Application"
2. En **Bot**, crea el bot, activa los "Privileged Gateway Intents": **Server Members Intent** y **Message Content Intent**, y copia el **Token**.
3. En **OAuth2 → General**, copia el **Client ID** y el **Client Secret** (necesarios para el panel web).
4. En **OAuth2 → URL Generator**, marca `bot` y `applications.commands`, con permisos de Administrador (o los que prefieras), y usa el link generado para invitar el bot a tu servidor.

### 2. Instala dependencias

```bash
npm install
```

### 3. Configura las variables de entorno

Copia `.env.example` a `.env` y rellena tus datos:

```bash
cp .env.example .env
```

- `DISCORD_TOKEN`: el token del bot
- `CLIENT_ID`: el Client ID de tu aplicación
- `CLIENT_SECRET`: el Client Secret (solo para el panel web)
- `GUILD_ID`: (opcional) el ID de tu servidor, para que los comandos aparezcan al instante mientras pruebas
- `SESSION_SECRET`: cualquier texto aleatorio largo
- `CALLBACK_URL`: URL de retorno del login (por defecto `http://localhost:3000/auth/discord/callback`)

### 4. Autoriza YouTube y Spotify para la música

**YouTube (opcional):** el streaming de audio ahora usa **yt-dlp** (se descarga
solo con `npm install`, vía `youtube-dl-exec`) y la búsqueda usa `yt-search`, así
que **normalmente no necesitas cookie**. Solo guárdala si algún video falla por
restricción de edad o región (yt-dlp la usará automáticamente si existe):

1. Abre https://www.youtube.com con tu sesión iniciada → DevTools (F12) → pestaña
   "Network" → recarga → clic en la primera petición a `youtube.com` → en
   "Request Headers" copia todo el valor de `cookie:`.
2. Guárdala:

```bash
node src/set-youtube-cookie.js "PEGA_AQUI_LA_COOKIE"
```

**Spotify (opcional, solo si quieres pegar links de Spotify):**

1. Crea una app en https://developer.spotify.com/dashboard y copia el **Client ID**
   y el **Client Secret**.
2. En "Edit Settings" agrega la Redirect URI: `http://localhost:3000/callback`
3. Ejecuta y sigue las instrucciones en consola (te dará una URL, la abres, y
   pegas de vuelta el `code` de la redirección):

```bash
node src/set-spotify-credentials.js CLIENT_ID CLIENT_SECRET MX
```

Ambos scripts guardan la autorización en la carpeta `.data/` (no la subas a git).

### 5. Registra los comandos slash

```bash
npm run deploy-commands
```

### 6. Arranca todo (bot + panel web)

```bash
npm run start:all
```

O por separado:

```bash
npm start      # solo el bot
npm run web    # solo el panel web
```

El panel web queda disponible en `http://localhost:3000`.

## Cómo tenerlo online 24/7 (gratis o barato)

| Opción | Costo | Notas |
|---|---|---|
| Tu propia PC | Gratis | Solo funciona mientras esté prendida |
| Raspberry Pi / mini PC casero | Gratis (solo luz) | Ideal para 24/7 sin depender de tu compu principal |
| Oracle Cloud Free Tier | Gratis | VPS gratuito "para siempre" si tu cuenta califica; el más recomendable para 24/7 real sin costo |
| Railway / Render (capa gratis) | Gratis con límites | El bot puede "dormir" tras inactividad o tener horas limitadas |
| VPS económico (DigitalOcean, Hetzner, etc.) | ~$4-6 USD/mes | Más confiable si el proyecto crece |

### Desplegar en un VPS (ejemplo genérico)

1. Sube el proyecto al servidor (`git clone` o `scp`).
2. Instala Node.js 18+ y ejecuta `npm install`.
3. Configura tu `.env` con los datos reales (y actualiza `CALLBACK_URL` a tu dominio si usas el panel).
4. Usa un gestor de procesos para que siga corriendo aunque cierres la terminal:

```bash
npm install -g pm2
pm2 start src/index.js --name discord-bot
pm2 save
pm2 startup
```

5. Si expones el panel web a internet, considera usar un dominio + HTTPS (por ejemplo con Nginx + Certbot).

## Estructura del proyecto

```
src/
  bot.js              -> arranca el cliente de Discord
  deploy-commands.js  -> registra los comandos slash
  index.js            -> arranca bot + panel web juntos
  commands/           -> comandos slash organizados por categoría
  events/             -> eventos de Discord.js (mensajes, miembros, voz, reacciones...)
  modules/            -> lógica reutilizable (música, automod, niveles, tickets)
  database/           -> modelos de la base de datos (SQLite vía Sequelize)
  web/                -> panel de administración (Express + EJS + login OAuth2)
```

## Cómo agregar más funciones

- Nuevo comando: crea un archivo en `src/commands/<categoria>/` siguiendo el mismo formato (`data` + `execute`), y corre `npm run deploy-commands` de nuevo.
- Nuevo evento: crea un archivo en `src/events/` que exporte `{ name, execute }`.
- La base de datos es SQLite (`data.sqlite`), no necesitas instalar ningún motor de base de datos aparte.

## Notas importantes

- No compartas tu `DISCORD_TOKEN` ni tu `CLIENT_SECRET` con nadie ni los subas a un repositorio público (usa `.gitignore`).
- El sistema de música usa **yt-dlp** (streaming) + **yt-search** (búsqueda) + **play-dl** (solo para resolver links de Spotify). yt-dlp se instala solo con `npm install`; requiere `ffmpeg` (ya incluido vía `ffmpeg-static`).
- La cookie de YouTube (`set-youtube-cookie.js`) es **opcional**: solo hace falta para videos con restricción de edad/región. yt-dlp la toma automáticamente de `.data/youtube.data` si existe.
- El sistema de música requiere que YouTube no bloquee la IP de tu servidor; en VPS compartidos ocasionalmente puede fallar. yt-dlp se actualiza seguido, así que si algo deja de funcionar, corre `npx yt-dlp -U` o reinstala `youtube-dl-exec`.
