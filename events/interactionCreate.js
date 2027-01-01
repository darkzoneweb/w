const { Events } = require('discord.js');
const { error } = require('../utils/embed');

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    if (!client.cooldowns.has(command.data.name)) client.cooldowns.set(command.data.name, new Map());
    const now = Date.now();
    const timestamps = client.cooldowns.get(command.data.name);
    const cd = (command.cooldown ?? 3) * 1000;
    if (timestamps.has(interaction.user.id) && now < timestamps.get(interaction.user.id) + cd) {
      return interaction.reply({ embeds: [error('Cooldown', 'انتظر قليلاً.')], ephemeral: true });
    }
    timestamps.set(interaction.user.id, now);
    setTimeout(() => timestamps.delete(interaction.user.id), cd);

    try {
      await command.execute(interaction, client);
    } catch (e) {
      console.error(`[cmd ${command.data.name}]`, e);
      const msg = { embeds: [error('خطأ', e.message || 'حدث خطأ')], ephemeral: true };
      if (interaction.replied || interaction.deferred) await interaction.followUp(msg).catch(() => {});
      else await interaction.reply(msg).catch(() => {});
    }
  },
};