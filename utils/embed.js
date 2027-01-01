const { EmbedBuilder } = require('discord.js');
const { colors } = require('../config');

const embed = (title, description, color = colors.primary) =>
  new EmbedBuilder().setTitle(title).setDescription(description).setColor(color).setTimestamp();

module.exports = {
  embed,
  success: (t, d) => embed(t, d, colors.success),
  error: (t, d) => embed(t, d, colors.error),
  warn: (t, d) => embed(t, d, colors.warning),
  info: (t, d) => embed(t, d, colors.info),
};