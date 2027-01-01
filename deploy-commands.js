const { REST, Routes } = require('discord.js');
const config = require('./config');
const categories = require('./commands-data');

const commands = [];
for (const arr of Object.values(categories)) {
  for (const builder of arr) commands.push(builder.toJSON());
}

(async () => {
  const rest = new REST({ version: '10' }).setToken(config.token);
  try {
    console.log(`[deploy] registering ${commands.length} global commands...`);
    await rest.put(Routes.applicationCommands(config.clientId), { body: commands });
    console.log('[deploy] done. Global commands may take up to 1h first time.');
  } catch (e) {
    console.error('[deploy] error:', e.message);
    process.exit(1);
  }
})();