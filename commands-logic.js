const { EmbedBuilder, ChannelType } = require('discord.js');
const { q } = require('./database/db');
const { askAI } = require('./utils/ai');
const { success, error, info } = require('./utils/embed');
const ms = require('ms');
const config = require('./config');

function findFw(version) {
  const v = String(version).trim();
  const parts = v.split('.').map(Number);
  const maj = parts[0], min = parts[1] || 0;
  if (isNaN(maj) || isNaN(min)) return null;
  if (maj === 5 && min === 5) return { fw: '5.05', method: 'PSFree + Lapse', status: 'stable', host: 'darkzone' };
  if (maj === 6 && min === 72) return { fw: '6.72', method: 'Bad Hoist', status: 'stable', host: 'darkzone' };
  if (maj === 7 || maj === 8) return { fw: v, method: 'PSFree + Lapse', status: 'stable', host: 'darkzone' };
  if (maj === 9 && min <= 60) return { fw: v, method: 'PSFree + Lapse', status: 'stable', host: 'darkzone' };
  if (maj === 10) return { fw: v, method: 'CSSFontFace + Lapse', status: 'stable', host: 'webkitty' };
  if (maj === 11 && min <= 2) return { fw: v, method: 'CSSFontFace + Lapse', status: 'stable', host: 'webkitty' };
  if (maj === 11 && min >= 50) return { fw: v, method: 'Wobkot + Lapse', status: 'stable', host: 'webkitty' };
  if (maj === 12 && min <= 2) return { fw: v, method: 'Wobkot + Lapse', status: 'stable', host: 'webkitty' };
  if (maj === 12 && min >= 50) return { fw: v, method: 'Slopkit + Netctrl', status: 'stable', host: 'webkitty' };
  if (maj === 13 && min === 0) return { fw: v, method: 'Slopkit + Netctrl', status: 'stable', host: 'webkitty' };
  if (maj === 13 && min >= 2 && min <= 52) return { fw: v, method: 'Slopkit + Relapse', status: 'stable', host: 'webkitty' };
  if (maj === 14 && min <= 2) return { fw: v, method: 'Slopkit + Afterglow', status: 'stable', host: 'xfire' };
  if (maj === 14 && min === 4) return { fw: '14.04', method: 'SaudiDos 1404hen', status: 'stable', host: 'xfire' };
  if (maj === 14 && min === 5) return { fw: '14.05', method: 'scamsploited', status: 'beta', host: 'amosony' };
  return null;
}

const logic = {
  async firmware(interaction) {
    const em = new EmbedBuilder()
      .setTitle('📋 الإصدارات المدعومة للتهكير')
      .setColor(config.colors.primary)
      .setDescription('القائمة الرسمية لـ DARK ZONE — محدثة 2026')
      .setFooter({ text: 'DARK ZONE © 2026' });
    const stable = config.firmwares.filter(f => f.status === 'stable');
    const beta = config.firmwares.filter(f => f.status === 'beta');
    em.addFields(
      { name: '✅ مستقرة', value: stable.map(f => `**${f.range}** — ${f.method}`).join('\n') },
      { name: '⚠️ تجريبية', value: beta.map(f => `**${f.range}** — ${f.method}`).join('\n') },
    );
    return interaction.reply({ embeds: [em] });
  },

  async 'firmware-check'(interaction) {
    const v = interaction.options.getString('version');
    const r = findFw(v);
    if (!r) return interaction.reply({ embeds: [error('غير مدعوم', `الإصدار **${v}** غير مدعوم حالياً.`)], ephemeral: true });
    const em = new EmbedBuilder()
      .setTitle(r.status === 'stable' ? '✅ إصدارك مدعوم' : '⚠️ إصدارك تجريبي')
      .setColor(r.status === 'stable' ? config.colors.success : config.colors.warning)
      .addFields(
        { name: 'الإصدار', value: `\`${r.fw}\``, inline: true },
        { name: 'الطريقة', value: r.method, inline: true },
        { name: 'الحالة', value: r.status === 'stable' ? '✅ مستقر' : '⚠️ تجريبي', inline: true },
        { name: 'الهوست المقترح', value: config.hosts[r.host] },
      )
      .setFooter({ text: 'DARK ZONE © 2026' });
    return interaction.reply({ embeds: [em] });
  },

  async 'set-firmware'(interaction) {
    const v = interaction.options.getString('version');
    const r = findFw(v);
    if (!r) return interaction.reply({ embeds: [error('غير مدعوم', 'الإصدار غير مدعوم.')], ephemeral: true });
    q.setFirmware(interaction.user.id, interaction.guild.id, r.fw);
    return interaction.reply({ embeds: [success('تم الحفظ', `إصدارك: **${r.fw}**\nالطريقة: ${r.method}\nالحالة: ${r.status === 'stable' ? '✅ مستقر' : '⚠️ تجريبي'}`)] });
  },

  async 'my-firmware'(interaction) {
    const u = q.ensureUser(interaction.user.id, interaction.guild.id);
    if (!u.firmware) return interaction.reply({ embeds: [info('لا يوجد إصدار محفوظ', 'استخدم `/set-firmware 14.04` لحفظ إصدارك.')], ephemeral: true });
    const r = findFw(u.firmware);
    const em = new EmbedBuilder()
      .setTitle('📀 إصدار PS4 الخاص بك')
      .setColor(r?.status === 'stable' ? config.colors.success : config.colors.warning)
      .addFields(
        { name: 'الإصدار', value: `\`${u.firmware}\``, inline: true },
        { name: 'الطريقة', value: r?.method || 'غير معروف', inline: true },
        { name: 'الحالة', value: r?.status === 'stable' ? '✅ مستقر' : '⚠️ تجريبي', inline: true },
      );
    return interaction.reply({ embeds: [em] });
  },

  async hosts(interaction) {
    const em = new EmbedBuilder()
      .setTitle('🌐 أفضل هوستات التهكير')
      .setColor(config.colors.primary)
      .setDescription('هوستات مختبرة ومحدثة — اختر الأنسب لك')
      .addFields(
        { name: '🟣 DARK ZONE (كل الإصدارات)', value: config.hosts.darkzone },
        { name: '🔵 X-F1REBALL-X (9.00 – 14.05)', value: config.hosts.xfire },
        { name: '⚪ WebKitty (5.05 – 14.02)', value: config.hosts.webkitty },
        { name: '🟢 AmoSony (14.05)', value: config.hosts.amosony },
        { name: '🟡 Insomnia (9.00 – 14.05)', value: config.hosts.insomnia },
      )
      .setFooter({ text: 'DARK ZONE © 2026' });
    return interaction.reply({ embeds: [em] });
  },

  async 'best-host'(interaction) {
    const v = interaction.options.getString('version');
    const r = findFw(v);
    if (!r) return interaction.reply({ embeds: [error('غير مدعوم', 'الإصدار غير مدعوم.')], ephemeral: true });
    return interaction.reply({
      embeds: [success(
        `أفضل هوست لـ ${r.fw}`,
        `**${r.method}** — ${r.status === 'stable' ? '✅ مستقر' : '⚠️ تجريبي'}\n\n🔗 ${config.hosts[r.host]}\n\nبدائل:\n• ${config.hosts.xfire}\n• ${config.hosts.webkitty}`
      )],
    });
  },

  async jailbreak(interaction) {
    const em = new EmbedBuilder()
      .setTitle('🎮 دليل التهكير الكامل')
      .setColor(config.colors.primary)
      .addFields(
        { name: '1️⃣ تحقق من إصدارك', value: 'Settings → System → System Information' },
        { name: '2️⃣ عطّل التحديثات', value: 'Settings → System → Automatic Downloads → أوقف' },
        { name: '3️⃣ استخدم DNS حاجب', value: 'Primary: 62.210.38.117 | Secondary: 8.8.8.8' },
        { name: '4️⃣ افتح الهوست', value: 'استخدم `/hosts` لاختيار هوست مناسب' },
        { name: '5️⃣ اختر إصدارك واضغط Exploit', value: 'انتظر — لا تغلق المتصفح' },
        { name: '6️⃣ بعد التهكير', value: 'GoldHEN يشتغل — نزّل PKG من Homebrew Store' },
        { name: '⚠️ ملاحظة', value: 'محاولة واحدة لكل إقلاع. إذا فشلت: أطفئ الجهاز كامل' },
      )
      .setFooter({ text: 'DARK ZONE © 2026' });
    return interaction.reply({ embeds: [em] });
  },

  async goldhen(interaction) {
    const em = new EmbedBuilder()
      .setTitle('🏆 GoldHEN — آخر إصدار')
      .setColor(config.colors.primary)
      .addFields(
        { name: 'الإصدار الحالي', value: '`v2.4b19.3`' },
        { name: 'الإصدارات المدعومة', value: '5.05 – 14.05' },
        { name: 'التنزيل', value: 'https://github.com/GoldHEN/GoldHEN/releases' },
        { name: 'المميزات', value: '• Jailbreak\n• Homebrew Manager\n• FTP Server\n• Remote Package Installer' },
        { name: '14.05', value: '⚠️ تجريبي — قد يحتاج عدة محاولات' },
      )
      .setFooter({ text: 'DARK ZONE © 2026' });
    return interaction.reply({ embeds: [em] });
  },

  async payload(interaction) {
    const name = interaction.options.getString('name');
    const em = new EmbedBuilder()
      .setTitle('📦 إرسال Payload')
      .setColor(config.colors.primary)
      .setDescription(`الـ payload: **${name}**`)
      .addFields(
        { name: 'الطريقة 1 — BinLoader', value: '1. افتح BinLoader في GoldHEN Settings\n2. اضبط المنفذ 9090\n3. استخدم NetCat أو PS4 Payload Sender' },
        { name: 'الطريقة 2 — Remote Package Installer', value: '1. فعّل RPI في GoldHEN\n2. استخدم PS4 RPI Client' },
        { name: 'الطريقة 3 — FTP', value: '1. فعّل FTP في GoldHEN\n2. استخدم FileZilla\n3. ارفع إلى `/data/GoldHEN/payloads/`' },
      );
    return interaction.reply({ embeds: [em] });
  },

  async troubleshoot(interaction) {
    const em = new EmbedBuilder()
      .setTitle('🔧 حل المشاكل الشائعة')
      .setColor(config.colors.warning)
      .addFields(
        { name: '❌ فشل الاستغلال', value: '• أطفئ الجهاز كامل\n• امسح الكاش\n• جرّب هوست مختلف' },
        { name: '❌ "الذاكرة ممتلئة"', value: '• امسح كاش المتصفح\n• أعد تشغيل الجهاز' },
        { name: '❌ "تعذر الاتصال SSL"', value: '• تأكد من التاريخ والوقت\n• جرّب `http://`\n• غيّر DNS مؤقتاً' },
        { name: '❌ الجهاز يطفي فجأة', value: '• طبيعي على 14.05\n• أطفئ الجهاز كامل قبل كل محاولة' },
      )
      .setFooter({ text: 'DARK ZONE © 2026' });
    return interaction.reply({ embeds: [em] });
  },

  async faq(interaction) {
    const em = new EmbedBuilder()
      .setTitle('❓ الأسئلة الشائعة')
      .setColor(config.colors.info)
      .addFields(
        { name: 'هل أستطيع التحديث والتهكير؟', value: 'لا — إذا كنت على إصدار مدعوم لا تحدّث.' },
        { name: 'ما أفضل إصدار؟', value: '5.05 و 9.00 — استقرار عالي.' },
        { name: 'هل 14.05 مستقر؟', value: 'لا — تجريبي. قد يحتاج عدة محاولات.' },
        { name: 'ما هو GoldHEN؟', value: 'HEN — Homebrew Enabler.' },
        { name: 'هل ينحظر الحساب؟', value: 'نعم إذا استخدمت PSN بعد التهكير.' },
      )
      .setFooter({ text: 'DARK ZONE © 2026' });
    return interaction.reply({ embeds: [em] });
  },

  async status(interaction) {
    const hosts = [
      { name: 'DARK ZONE', url: config.hosts.darkzone },
      { name: 'X-F1REBALL-X', url: config.hosts.xfire },
      { name: 'WebKitty', url: config.hosts.webkitty },
      { name: 'AmoSony', url: config.hosts.amosony },
    ];
    const results = await Promise.all(hosts.map(async h => {
      try { const r = await fetch(h.url, { method: 'HEAD' }); return { ...h, ok: r.ok }; }
      catch { return { ...h, ok: false }; }
    }));
    const em = new EmbedBuilder()
      .setTitle('📡 حالة الهوستات')
      .setColor(config.colors.info)
      .setDescription(results.map(r => `${r.ok ? '🟢' : '🔴'} **${r.name}** — ${r.ok ? 'يعمل' : 'لا يستجيب'}`).join('\n'));
    return interaction.reply({ embeds: [em] });
  },

  async help(interaction, client) {
    const cats = {};
    for (const [name, cmd] of client.commands) (cats[cmd.category] ??= []).push(name);
    const em = new EmbedBuilder()
      .setTitle('📚 DARK ZONE — الأوامر')
      .setColor(config.colors.primary)
      .setDescription('بوت متخصص لمجتمع تهكير PS4 — الأوامر Global')
      .setFooter({ text: 'DARK ZONE © 2026' });
    for (const [c, cmds] of Object.entries(cats)) em.addFields({ name: `📁 ${c}`, value: cmds.map(n => `\`/${n}\``).join(' ').slice(0, 1000) });
    return interaction.reply({ embeds: [em] });
  },

  async ping(interaction) {
    return interaction.reply({ embeds: [info('🏓 Pong', `\`${interaction.client.ws.ping}ms\``)] });
  },

  async botinfo(interaction, client) {
    const em = new EmbedBuilder().setTitle('DARK ZONE Bot').setColor(config.colors.primary)
      .addFields(
        { name: 'السيرفرات', value: `\`${client.guilds.cache.size}\``, inline: true },
        { name: 'الأوامر', value: `\`${client.commands.size}\``, inline: true },
        { name: 'Uptime', value: `\`${ms(client.uptime, { long: true })}\``, inline: true },
        { name: 'Ping', value: `\`${client.ws.ping}ms\``, inline: true },
      );
    return interaction.reply({ embeds: [em] });
  },

  async support(interaction) {
    return interaction.reply({ embeds: [info('سيرفر الدعم', 'https://discord.gg/AE7JAv6NNZ')] });
  },

  async about(interaction) {
    return interaction.reply({ embeds: [info('DARK ZONE', 'بوت متخصص لمجتمع تهكير PS4\n© 2026 DARK ZONE')] });
  },

  async profile(interaction) {
    const u = interaction.options.getUser('user') || interaction.user;
    const d = q.ensureUser(u.id, interaction.guild.id);
    const r = d.firmware ? findFw(d.firmware) : null;
    const em = new EmbedBuilder().setTitle(`🎮 ${u.username}`).setColor(config.colors.primary)
      .setThumbnail(u.displayAvatarURL({ size: 512 }))
      .addFields(
        { name: '📀 إصدار PS4', value: d.firmware ? `\`${d.firmware}\` ${r?.status === 'stable' ? '✅' : '⚠️'}` : 'غير محدد', inline: true },
        { name: '🏆 المستوى', value: `\`${d.level}\``, inline: true },
        { name: '⭐ الخبرة', value: `\`${d.xp}\``, inline: true },
        { name: '💰 الجيب', value: `\`${d.balance}\``, inline: true },
        { name: '🏦 البنك', value: `\`${d.bank}\``, inline: true },
      );
    return interaction.reply({ embeds: [em] });
  },

  async rank(interaction) {
    const d = q.ensureUser(interaction.user.id, interaction.guild.id);
    return interaction.reply({ embeds: [info(`📊 ${interaction.user.username}`, `المستوى: \`${d.level}\`\nالخبرة: \`${d.xp}\``)] });
  },

  async leaderboard(interaction) {
    const { db } = require('./database/db');
    const rows = db.prepare('SELECT user_id, level, xp FROM users WHERE guild_id=? ORDER BY level DESC, xp DESC LIMIT 10').all(interaction.guild.id);
    const txt = rows.map((r, i) => `#${i + 1} <@${r.user_id}> — L${r.level} (${r.xp} XP)`).join('\n') || 'لا يوجد';
    return interaction.reply({ embeds: [info('🏅 أعلى المستويات', txt)] });
  },

  async daily(interaction) {
    const u = q.ensureUser(interaction.user.id, interaction.guild.id);
    const now = Math.floor(Date.now() / 1000);
    if (now - u.last_daily < 86400) return interaction.reply({ content: `عد بعد ${ms((86400 - (now - u.last_daily)) * 1000)}.`, ephemeral: true });
    const reward = 500 + Math.floor(Math.random() * 200);
    q.addBalance(interaction.user.id, interaction.guild.id, reward);
    const { db } = require('./database/db');
    db.prepare('UPDATE users SET last_daily=? WHERE user_id=? AND guild_id=?').run(now, interaction.user.id, interaction.guild.id);
    return interaction.reply({ embeds: [success('مكافأة يومية', `حصلت على \`${reward}\` عملة`)] });
  },

  async work(interaction) {
    const u = q.ensureUser(interaction.user.id, interaction.guild.id);
    const now = Math.floor(Date.now() / 1000);
    if (now - u.last_work < 3600) return interaction.reply({ content: `انتظر ${ms((3600 - (now - u.last_work)) * 1000)}.`, ephemeral: true });
    const r = 100 + Math.floor(Math.random() * 200);
    q.addBalance(interaction.user.id, interaction.guild.id, r);
    const { db } = require('./database/db');
    db.prepare('UPDATE users SET last_work=? WHERE user_id=? AND guild_id=?').run(now, interaction.user.id, interaction.guild.id);
    return interaction.reply({ embeds: [success('العمل', `كسبت \`${r}\` عملة`)] });
  },

  async balance(interaction) {
    const d = q.ensureUser(interaction.user.id, interaction.guild.id);
    return interaction.reply({ embeds: [info(`💰 ${interaction.user.username}`, `الجيب: \`${d.balance}\`\nالبنك: \`${d.bank}\``)] });
  },

  async serverinfo(interaction) {
    const g = interaction.guild;
    const em = new EmbedBuilder().setTitle(g.name).setColor(config.colors.primary)
      .setThumbnail(g.iconURL({ size: 1024 }))
      .addFields(
        { name: 'المالك', value: `<@${g.ownerId}>`, inline: true },
        { name: 'الأعضاء', value: `\`${g.memberCount}\``, inline: true },
        { name: 'الرولات', value: `\`${g.roles.cache.size}\``, inline: true },
        { name: 'القنوات', value: `\`${g.channels.cache.size}\``, inline: true },
      );
    return interaction.reply({ embeds: [em] });
  },

  async userinfo(interaction) {
    const u = interaction.options.getUser('user') || interaction.user;
    const m = await interaction.guild.members.fetch(u.id).catch(() => null);
    const em = new EmbedBuilder().setTitle(u.username).setColor(config.colors.primary)
      .setThumbnail(u.displayAvatarURL({ size: 512 }))
      .addFields(
        { name: 'الآيدي', value: `\`${u.id}\`` },
        { name: 'تاريخ الحساب', value: `<t:${Math.floor(u.createdTimestamp / 1000)}:R>` },
        { name: 'تاريخ الانضمام', value: m ? `<t:${Math.floor(m.joinedTimestamp / 1000)}:R>` : 'غير معروف' },
      );
    return interaction.reply({ embeds: [em] });
  },

  async avatar(interaction) {
    const u = interaction.options.getUser('user') || interaction.user;
    return interaction.reply({ embeds: [new EmbedBuilder().setImage(u.displayAvatarURL({ size: 1024 })).setColor(config.colors.primary)] });
  },

  async ban(interaction) {
    const u = interaction.options.getUser('user');
    const r = interaction.options.getString('reason') || 'بدون سبب';
    const m = await interaction.guild.members.fetch(u.id).catch(() => null);
    if (!m || !m.bannable) return interaction.reply({ embeds: [error('لا يمكن', 'تعذر الحظر.')], ephemeral: true });
    await m.ban({ reason: r });
    return interaction.reply({ embeds: [success('تم الحظر', `**${u.tag}**\nالسبب: ${r}`)] });
  },

  async kick(interaction) {
    const u = interaction.options.getUser('user');
    const r = interaction.options.getString('reason') || 'بدون سبب';
    const m = await interaction.guild.members.fetch(u.id).catch(() => null);
    if (!m || !m.kickable) return interaction.reply({ embeds: [error('لا يمكن', 'تعذر الطرد.')], ephemeral: true });
    await m.kick(r);
    return interaction.reply({ embeds: [success('تم الطرد', `**${u.tag}**`)] });
  },

  async warn(interaction) {
    const u = interaction.options.getUser('user');
    const r = interaction.options.getString('reason');
    q.addWarn(interaction.guild.id, u.id, interaction.user.id, r);
    return interaction.reply({ embeds: [success('تحذير', `**${u.tag}** — ${r}`)] });
  },

  async warns(interaction) {
    const u = interaction.options.getUser('user');
    const list = q.getWarns(interaction.guild.id, u.id);
    if (!list.length) return interaction.reply({ content: 'لا تحذيرات.', ephemeral: true });
    return interaction.reply({ embeds: [info(`تحذيرات ${u.tag}`, list.map(w => `#${w.id} — ${w.reason}`).join('\n').slice(0, 1900))] });
  },

  async timeout(interaction) {
    const u = interaction.options.getUser('user');
    const ms_ = ms(interaction.options.getString('duration'));
    if (!ms_) return interaction.reply({ content: 'مدة غير صحيحة.', ephemeral: true });
    const m = await interaction.guild.members.fetch(u.id).catch(() => null);
    if (!m) return interaction.reply({ content: 'العضو غير موجود.', ephemeral: true });
    await m.timeout(ms_, interaction.options.getString('reason') || 'بدون سبب');
    return interaction.reply({ embeds: [success('Timeout', `**${u.tag}**`)] });
  },

  async clear(interaction) {
    const n = Math.min(100, Math.max(1, interaction.options.getInteger('amount')));
    await interaction.channel.bulkDelete(n, true);
    return interaction.reply({ content: `تم حذف ${n} رسالة.`, ephemeral: true });
  },

  async lock(interaction) {
    await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: false });
    return interaction.reply({ embeds: [success('مقفلة', 'تم قفل القناة.')] });
  },

  async unlock(interaction) {
    await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: null });
    return interaction.reply({ embeds: [success('مفتوحة', 'تم فتح القناة.')] });
  },

  async ticket(interaction) {
    const subject = interaction.options.getString('subject');
    const ch = await interaction.guild.channels.create({
      name: `ticket-${interaction.user.username}`.slice(0, 100),
      type: ChannelType.GuildText,
      permissionOverwrites: [
        { id: interaction.guild.roles.everyone, deny: ['ViewChannel'] },
        { id: interaction.user.id, allow: ['ViewChannel', 'SendMessages'] },
      ],
    });
    q.createTicket(interaction.guild.id, ch.id, interaction.user.id, subject);
    return interaction.reply({ embeds: [success('تذكرة', `تم الإنشاء: ${ch}`)], ephemeral: true });
  },

  async close(interaction) {
    const t = q.getTicket(interaction.channel.id);
    if (!t) return interaction.reply({ content: 'ليست تذكرة.', ephemeral: true });
    q.closeTicket(interaction.channel.id);
    await interaction.reply({ content: 'سيتم الإغلاق...' });
    setTimeout(() => interaction.channel.delete().catch(() => {}), 3000);
  },

  async ask(interaction) {
    const p = interaction.options.getString('prompt');
    await interaction.deferReply();

    try {
      const timeoutPromise = new Promise((_, rej) =>
        setTimeout(() => rej(new Error('timeout 45s')), 45000)
      );
      const r = await Promise.race([
        askAI([{ role: 'user', content: p }], { sessionKey: interaction.user.id }),
        timeoutPromise,
      ]);

      if (!r || !r.text) {
        return interaction.editReply({ content: '⚠️ الـ AI ما رد حالياً. جرّب مرة ثانية.' });
      }

      const footer = r.provider && r.provider !== 'none' ? `\n-# 🤖 ${r.provider}` : '';
      return interaction.editReply({ content: r.text.slice(0, 1900) + footer });
    } catch (e) {
      console.error('[ask error]', e.message);
      return interaction.editReply({ content: '⚠️ انتهت مهلة الاتصال بالـ AI. جرّب مرة ثانية.' }).catch(() => {});
    }
  },

  async setai(interaction) {
    const e = interaction.options.getBoolean('enabled');
    q.updateGuild(interaction.guild.id, 'ai_enabled', e ? 1 : 0);
    return interaction.reply({ content: `AI Mention: ${e ? 'ON' : 'OFF'}` });
  },

  async setpersona(interaction) {
    q.updateGuild(interaction.guild.id, 'ai_persona', interaction.options.getString('persona'));
    return interaction.reply({ content: 'تم تعيين شخصية AI.' });
  },

  async automod(interaction) {
    const e = interaction.options.getBoolean('enabled');
    q.updateGuild(interaction.guild.id, 'automod_enabled', e ? 1 : 0);
    return interaction.reply({ content: `AutoMod: ${e ? 'ON' : 'OFF'}` });
  },

  async prefix(interaction) {
    q.updateGuild(interaction.guild.id, 'prefix', interaction.options.getString('prefix'));
    return interaction.reply({ content: `البادئة: \`${interaction.options.getString('prefix')}\`` });
  },

  async customcommand(interaction) {
    const n = interaction.options.getString('name').toLowerCase();
    const r = interaction.options.getString('response');
    q.setCustomCommand(interaction.guild.id, n, r);
    return interaction.reply({ content: `الأمر المخصص: \`!${n}\`` });
  },

  async reload(interaction, client) {
    if (interaction.user.id !== config.ownerId) return interaction.reply({ content: 'للمالك فقط.', ephemeral: true });
    for (const key of Object.keys(require.cache)) if (key.includes('/commands-') || key.includes('/handlers/')) delete require.cache[key];
    const { loadCommands } = require('./handlers/commandHandler');
    loadCommands(client);
    return interaction.reply({ content: 'تم إعادة التحميل.' });
  },

  async shutdown(interaction, client) {
    if (interaction.user.id !== config.ownerId) return interaction.reply({ content: 'للمالك فقط.', ephemeral: true });
    await interaction.reply({ content: 'إغلاق...' });
    client.destroy();
    process.exit(0);
  },

  async setstatus(interaction, client) {
    if (interaction.user.id !== config.ownerId) return interaction.reply({ content: 'للمالك فقط.', ephemeral: true });
    client.user.setActivity(interaction.options.getString('status'));
    return interaction.reply({ content: 'تم.' });
  },
};

module.exports = logic;