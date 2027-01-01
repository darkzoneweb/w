const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const P = PermissionFlagsBits;

const ps4 = [
  new SlashCommandBuilder().setName('firmware').setDescription('عرض جميع الإصدارات المدعومة وحالتها'),
  new SlashCommandBuilder().setName('firmware-check').setDescription('فحص هل إصدار PS4 الخاص بك مدعوم')
    .addStringOption(o => o.setName('version').setDescription('رقم الإصدار (مثال: 14.04)').setRequired(true)),
  new SlashCommandBuilder().setName('set-firmware').setDescription('حفظ إصدار PS4 الخاص بك في بطاقتك الشخصية')
    .addStringOption(o => o.setName('version').setDescription('رقم الإصدار (مثال: 14.04)').setRequired(true)),
  new SlashCommandBuilder().setName('my-firmware').setDescription('عرض إصدار PS4 المحفوظ في بطاقتك'),
  new SlashCommandBuilder().setName('hosts').setDescription('روابط أفضل الهوستات للتهكير لكل إصدار'),
  new SlashCommandBuilder().setName('best-host').setDescription('اقتراح أفضل هوست لإصدارك')
    .addStringOption(o => o.setName('version').setDescription('رقم الإصدار').setRequired(true)),
  new SlashCommandBuilder().setName('jailbreak').setDescription('دليل خطوات التهكير بالتفصيل'),
  new SlashCommandBuilder().setName('goldhen').setDescription('معلومات عن آخر إصدار GoldHEN'),
  new SlashCommandBuilder().setName('payload').setDescription('شرح إرسال payload للـ PS4')
    .addStringOption(o => o.setName('name').setDescription('اسم الـ payload (مثل GoldHEN.bin)').setRequired(true)),
  new SlashCommandBuilder().setName('troubleshoot').setDescription('دليل حل مشاكل التهكير الشائعة'),
  new SlashCommandBuilder().setName('faq').setDescription('الأسئلة الشائعة عن تهكير PS4'),
  new SlashCommandBuilder().setName('status').setDescription('حالة هوستات التهكير الحالية'),
];

const general = [
  new SlashCommandBuilder().setName('help').setDescription('عرض قائمة جميع الأوامر'),
  new SlashCommandBuilder().setName('ping').setDescription('قياس سرعة استجابة البوت'),
  new SlashCommandBuilder().setName('botinfo').setDescription('معلومات عن البوت'),
  new SlashCommandBuilder().setName('support').setDescription('رابط سيرفر الدعم الفني'),
  new SlashCommandBuilder().setName('about').setDescription('نبذة عن DARK ZONE'),
];

const profile = [
  new SlashCommandBuilder().setName('profile').setDescription('بطاقتك الشخصية (الإصدار، المستوى، الرصيد)')
    .addUserOption(o => o.setName('user').setDescription('عضو معين')),
  new SlashCommandBuilder().setName('rank').setDescription('مستواك في السيرفر'),
  new SlashCommandBuilder().setName('leaderboard').setDescription('أعلى الأعضاء في المستوى'),
  new SlashCommandBuilder().setName('daily').setDescription('مكافأة يومية'),
  new SlashCommandBuilder().setName('work').setDescription('العمل لكسب عملات'),
  new SlashCommandBuilder().setName('balance').setDescription('رصيدك في الجيب والبنك'),
];

const utility = [
  new SlashCommandBuilder().setName('serverinfo').setDescription('معلومات السيرفر'),
  new SlashCommandBuilder().setName('userinfo').setDescription('معلومات عضو')
    .addUserOption(o => o.setName('user').setDescription('العضو')),
  new SlashCommandBuilder().setName('avatar').setDescription('صورة العضو')
    .addUserOption(o => o.setName('user').setDescription('العضو')),
];

const moderation = [
  new SlashCommandBuilder().setName('ban').setDescription('حظر عضو')
    .addUserOption(o => o.setName('user').setDescription('العضو').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('السبب'))
    .setDefaultMemberPermissions(P.BanMembers),
  new SlashCommandBuilder().setName('kick').setDescription('طرد عضو')
    .addUserOption(o => o.setName('user').setDescription('العضو').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('السبب'))
    .setDefaultMemberPermissions(P.KickMembers),
  new SlashCommandBuilder().setName('warn').setDescription('تحذير عضو')
    .addUserOption(o => o.setName('user').setDescription('العضو').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('السبب').setRequired(true))
    .setDefaultMemberPermissions(P.ModerateMembers),
  new SlashCommandBuilder().setName('warns').setDescription('سجل تحذيرات عضو')
    .addUserOption(o => o.setName('user').setDescription('العضو').setRequired(true)),
  new SlashCommandBuilder().setName('timeout').setDescription('كتم مؤقت لعضو')
    .addUserOption(o => o.setName('user').setDescription('العضو').setRequired(true))
    .addStringOption(o => o.setName('duration').setDescription('المدة (10m, 2h)').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('السبب'))
    .setDefaultMemberPermissions(P.ModerateMembers),
  new SlashCommandBuilder().setName('clear').setDescription('حذف رسائل')
    .addIntegerOption(o => o.setName('amount').setDescription('العدد (1-100)').setRequired(true))
    .setDefaultMemberPermissions(P.ManageMessages),
  new SlashCommandBuilder().setName('lock').setDescription('قفل القناة')
    .setDefaultMemberPermissions(P.ManageChannels),
  new SlashCommandBuilder().setName('unlock').setDescription('فتح القناة')
    .setDefaultMemberPermissions(P.ManageChannels),
];

const tickets = [
  new SlashCommandBuilder().setName('ticket').setDescription('فتح تذكرة دعم فني جديدة')
    .addStringOption(o => o.setName('subject').setDescription('موضوع التذكرة').setRequired(true)),
  new SlashCommandBuilder().setName('close').setDescription('إغلاق التذكرة الحالية'),
];

const ai = [
  new SlashCommandBuilder().setName('ask').setDescription('اسأل الذكاء الاصطناعي أي سؤال عن PS4 Jailbreak')
    .addStringOption(o => o.setName('prompt').setDescription('سؤالك').setRequired(true)),
];

const configCmds = [
  new SlashCommandBuilder().setName('setai').setDescription('تشغيل/إيقاف رد AI على المنشن')
    .addBooleanOption(o => o.setName('enabled').setDescription('تشغيل/إيقاف').setRequired(true))
    .setDefaultMemberPermissions(P.ManageGuild),
  new SlashCommandBuilder().setName('setpersona').setDescription('تعيين شخصية AI للسيرفر')
    .addStringOption(o => o.setName('persona').setDescription('الوصف').setRequired(true))
    .setDefaultMemberPermissions(P.ManageGuild),
  new SlashCommandBuilder().setName('automod').setDescription('تشغيل/إيقاف فلترة الكلمات')
    .addBooleanOption(o => o.setName('enabled').setDescription('تشغيل/إيقاف').setRequired(true))
    .setDefaultMemberPermissions(P.ManageGuild),
  new SlashCommandBuilder().setName('prefix').setDescription('تغيير بادئة الأوامر النصية')
    .addStringOption(o => o.setName('prefix').setDescription('البادئة').setRequired(true))
    .setDefaultMemberPermissions(P.ManageGuild),
  new SlashCommandBuilder().setName('customcommand').setDescription('أمر نصي مخصص للسيرفر')
    .addStringOption(o => o.setName('name').setDescription('الاسم').setRequired(true))
    .addStringOption(o => o.setName('response').setDescription('الرد').setRequired(true))
    .setDefaultMemberPermissions(P.ManageGuild),
];

const owner = [
  new SlashCommandBuilder().setName('reload').setDescription('إعادة تحميل الأوامر (للمالك)'),
  new SlashCommandBuilder().setName('shutdown').setDescription('إيقاف البوت (للمالك)'),
  new SlashCommandBuilder().setName('setstatus').setDescription('تغيير حالة البوت (للمالك)')
    .addStringOption(o => o.setName('status').setDescription('الحالة').setRequired(true)),
];

module.exports = {
  ps4, general, profile, utility, moderation, tickets, ai, config: configCmds, owner,
};