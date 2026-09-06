require('dotenv').config();
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const { Strategy: DiscordStrategy } = require('passport-discord');
const path = require('path');
const { initDatabase, getGuildConfig } = require('../database/db');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'cambia_esto',
    resave: false,
    saveUninitialized: false,
  })
);
app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

passport.use(
  new DiscordStrategy(
    {
      clientID: process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET,
      callbackURL: process.env.CALLBACK_URL || 'http://localhost:3000/auth/discord/callback',
      scope: ['identify', 'guilds'],
    },
    (accessToken, refreshToken, profile, done) => process.nextTick(() => done(null, profile))
  )
);

function checkAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect('/auth/discord');
}

// --- Auth ---
app.get('/auth/discord', passport.authenticate('discord'));
app.get(
  '/auth/discord/callback',
  passport.authenticate('discord', { failureRedirect: '/' }),
  (req, res) => res.redirect('/dashboard')
);
app.get('/logout', (req, res) => req.logout(() => res.redirect('/')));

// --- Páginas ---
app.get('/', (req, res) => res.render('index', { user: req.user }));

// Muestra solo los servidores donde el usuario tiene permisos de "Administrador" (0x8)
app.get('/dashboard', checkAuth, (req, res) => {
  const manageableGuilds = req.user.guilds.filter((g) => (g.permissions & 0x8) === 0x8);
  res.render('dashboard', { user: req.user, guilds: manageableGuilds });
});

app.get('/dashboard/:guildId', checkAuth, async (req, res) => {
  const guild = req.user.guilds.find((g) => g.id === req.params.guildId && (g.permissions & 0x8) === 0x8);
  if (!guild) return res.redirect('/dashboard');

  const config = await getGuildConfig(req.params.guildId);
  res.render('guild', { user: req.user, guild, config });
});

app.post('/dashboard/:guildId', checkAuth, async (req, res) => {
  const guild = req.user.guilds.find((g) => g.id === req.params.guildId && (g.permissions & 0x8) === 0x8);
  if (!guild) return res.redirect('/dashboard');

  const config = await getGuildConfig(req.params.guildId);
  const body = req.body;

  config.welcomeChannelId = body.welcomeChannelId || null;
  config.welcomeMessage = body.welcomeMessage || config.welcomeMessage;
  config.leaveChannelId = body.leaveChannelId || null;
  config.leaveMessage = body.leaveMessage || config.leaveMessage;
  config.autoRoleId = body.autoRoleId || null;
  config.modLogChannelId = body.modLogChannelId || null;
  config.levelUpChannelId = body.levelUpChannelId || null;
  config.levelsEnabled = body.levelsEnabled === 'on';
  config.antiSpamEnabled = body.antiSpamEnabled === 'on';
  config.badWordsEnabled = body.badWordsEnabled === 'on';
  config.badWords = JSON.stringify(
    (body.badWords || '')
      .split(',')
      .map((w) => w.trim())
      .filter(Boolean)
  );

  await config.save();
  res.redirect(`/dashboard/${req.params.guildId}`);
});

(async () => {
  await initDatabase();
  const port = process.env.WEB_PORT || 3000;
  app.listen(port, () => console.log(`🌐 Panel web corriendo en http://localhost:${port}`));
})();
