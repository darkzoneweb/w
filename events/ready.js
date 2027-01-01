const { Events, ActivityType } = require('discord.js');

module.exports = {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    console.log(`[ready] logged in as ${client.user.tag}`);
    console.log(`[ready] serving ${client.guilds.cache.size} guilds`);
    client.user.setPresence({
      activities: [{ name: 'PS4 Jailbreak | DARK ZONE', type: ActivityType.Watching }],
      status: 'online',
    });
  },
};