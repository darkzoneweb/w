const fs = require('fs');
const path = require('path');

function loadEvents(client) {
  const dir = path.join(__dirname, '..', 'events');
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) {
    const evt = require(path.join(dir, file));
    if (evt.once) client.once(evt.name, (...a) => evt.execute(...a, client));
    else client.on(evt.name, (...a) => evt.execute(...a, client));
  }
  console.log(`[events] loaded ${fs.readdirSync(dir).length} events`);
}

module.exports = { loadEvents };