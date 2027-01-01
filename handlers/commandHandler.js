const { Collection } = require('discord.js');
const categories = require('../commands-data');
const logic = require('../commands-logic');

function loadCommands(client) {
  client.commands = new Collection();
  let total = 0;
  for (const [cat, arr] of Object.entries(categories)) {
    for (const builder of arr) {
      const name = builder.name;
      const exec = logic[name];
      if (!exec) { console.warn(`[warn] no logic for /${name}`); continue; }
      client.commands.set(name, {
        data: builder,
        category: cat,
        execute: (interaction, c) => exec(interaction, c),
      });
      total++;
    }
  }
  console.log(`[commands] loaded ${total} commands`);
  return total;
}

module.exports = { loadCommands };