// Registra (o actualiza) todos los comandos slash en Discord.
// Uso: npm run deploy-commands
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
for (const folder of fs.readdirSync(commandsPath)) {
  const folderPath = path.join(commandsPath, folder);
  if (!fs.statSync(folderPath).isDirectory()) continue;
  for (const file of fs.readdirSync(folderPath).filter((f) => f.endsWith('.js'))) {
    const command = require(path.join(folderPath, file));
    if (command?.data) commands.push(command.data.toJSON());
  }
}

const rest = new REST().setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log(`Registrando ${commands.length} comandos slash...`);

    if (process.env.GUILD_ID) {
      // Registro por servidor: instantáneo, ideal mientras desarrollas
      await rest.put(
        Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
        { body: commands }
      );
      console.log('Comandos registrados en el servidor especificado (GUILD_ID). ✅');
    } else {
      // Registro global: tarda hasta 1 hora en propagarse
      await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
      console.log('Comandos registrados globalmente (puede tardar hasta 1 hora en verse). ✅');
    }
  } catch (error) {
    console.error(error);
  }
})();
