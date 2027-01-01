const { Events } = require('discord.js');
const { q } = require('../database/db');
const { askAI } = require('../utils/ai');
const { success } = require('../utils/embed');
const config = require('../config');

module.exports = {
  name: Events.MessageCreate,
  async execute(message, client) {
    if (message.author.bot || !message.guild) return;

    const g = q.ensureGuild(message.guild.id);

    if (g.automod_enabled) {
      const bad = /(?:discord\.gg\/|free nit|scam)/i.test(message.content);
      if (bad) {
        await message.delete().catch(() => {});
        return message.channel.send(`⚠️ ${message.author}، تم حذف رسالتك.`).then(m => setTimeout(() => m.delete().catch(() => {}), 5000));
      }
    }

    if (g.leveling_enabled && !message.content.startsWith(g.prefix || '!')) {
      if (!client.xpCooldowns) client.xpCooldowns = new Map();
      const key = `xp_${message.author.id}_${message.guild.id}`;
      const last = client.xpCooldowns.get(key) || 0;
      const cooldown = (g.xp_cooldown || 60) * 1000;
      if (Date.now() - last > cooldown) {
        client.xpCooldowns.set(key, Date.now());
        const updated = q.addXP(message.author.id, message.guild.id, g.xp_per_message || 5);
        const needed = (updated.level + 1) * 100;
        if (updated.xp >= needed) {
          const { db } = require('../database/db');
          db.prepare('UPDATE users SET xp = xp - ?, level = level + 1 WHERE user_id=? AND guild_id=?').run(needed, message.author.id, message.guild.id);
          message.channel.send({ embeds: [success('Level Up!', `${message.author} وصل **المستوى ${updated.level + 1}**!`)] }).catch(() => {});
        }
      }
    }

    const mentioned = message.mentions.users.has(client.user.id);
    const isReply = message.reference?.messageId
      ? (await message.channel.messages.fetch(message.reference.messageId).catch(() => null))?.author?.id === client.user.id
      : false;

    if (g.ai_enabled && (mentioned || isReply)) {
      if (g.ai_channel && g.ai_channel !== message.channel.id) return;
      await message.channel.sendTyping().catch(() => {});

      const history = await message.channel.messages.fetch({ limit: 15 }).catch(() => new Map());
      const context = [...history.values()]
        .reverse()
        .filter(m => m.id !== message.id && m.content)
        .filter(m => !m.author.bot || m.author.id === client.user.id)
        .map(m => {
          if (m.author.id === client.user.id) {
            return { role: 'assistant', content: m.content };
          }
          return { role: 'user', content: `${m.author.username}: ${m.content}` };
        });

      const userPrompt = message.content.replace(/<@!?\d+>/g, '').trim() || 'مرحبا';

      const r = await askAI(
        [...context, { role: 'user', content: userPrompt }],
        {
          persona: g.ai_persona || config.defaultPersona,
          sessionKey: message.author.id,
        }
      );

      if (r.text) {
        await message.reply({ content: r.text.slice(0, 1900), allowedMentions: { repliedUser: false } }).catch(() => {});
        q.logAI(message.author.id, message.guild.id, r.tokens);
      }
    }

    if (message.content.startsWith(g.prefix || '!')) {
      const name = message.content.slice((g.prefix || '!').length).split(' ')[0].toLowerCase();
      const cc = q.getCustomCommand(message.guild.id, name);
      if (cc) message.reply(cc.response).catch(() => {});
    }
  },
};