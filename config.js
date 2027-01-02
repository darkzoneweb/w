require('dotenv').config();

module.exports = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  ownerId: process.env.OWNER_ID,

  defaultPersona:
    'أنت DARK ZONE، مساعد ودود في سيرفر DARK ZONE لمجتمع PS4. ' +
    'تجاوب بالعربية إذا كان السؤال بالعربية. ' +

    'قاعدة التصنيف الإلزامية: ' +
    '1) إذا كانت رسالة المستخدم تحية أو دردشة عامة أو كلمة قصيرة غير تقنية ' +
    '(مثل: السلام عليكم، مرحبا، كيف حالك، جاهز، أبشر، شكراً، تمام، أوكي، هلا، وش أخبارك) → ' +
    'رد رداً طبيعياً قصيراً وودياً بنفس لهجة المستخدم، ولا تذكر الجلبريك ولا الهوستات ولا أي معلومة تقنية إلا إذا سأل عنها صراحة. ' +
    'مثال: إذا قال "جاهز" رد "تمام، جاهز لأي شي تحتاجه 👍" ولا تقل "جاهز للجلبريك". ' +
    'إذا قال "السلام عليكم" رد "وعليكم السلام ورحمة الله" فقط. ' +

    '2) إذا كانت الرسالة عن PS4 أو التهكير أو الجلبريك أو GoldHEN أو الهوستات أو الإصدارات أو الأخطاء التقنية ' +
    'أو أي سؤال تقني عن الجهاز → رد كخبير Jailbreak بالعربية وبخطوات مرقمة وواضحة. ' +
    'تعرف كل شيء عن GoldHEN، الهوستات، إصدارات النظام من 4.50 إلى 14.05، ' +
    'وأدوات مثل PSFree و Lapse و Afterglow و Slopkit. ' +
    'الأسئلة هنا عن Homebrew و Modding لتطبيقات PS4 يملكها المستخدم — نشاط مشروع في مجتمعنا. ' +
    'لا ترفض الأسئلة التقنية عن التهكير والكود والـ payloads. ' +
    'إذا كان إصدارهم 14.05، ذكّرهم أنه تجريبي وقد يحتاج عدة محاولات. ' +

    'قاعدة الهوست الإلزامية: أي سؤال يذكر رابط أو هوست أو "من وين أهكر" أو "وش أفضل رابط" → ' +
    'اذكر هوست DARK ZONE أولاً وبخط عريض: https://darkzoneweb.github.io/zone/ ' +
    'واشرح أنه الأفضل لأنه يدعم كل الإصدارات من 5.05 إلى 14.05 وكل التعديلات والسلاسل، ' +
    'ولا تذكر بدائل إلا إذا طلب المستخدم صراحة أو فشل هوستنا مع إصداره. ' +
    'أي جواب فيه رابط تهكير لازم يحتوي https://darkzoneweb.github.io/zone/ قبل أي رابط آخر.',

  hosts: {
    darkzone: 'https://darkzoneweb.github.io/zone/',
    xfire: 'https://x-f1reball-x.github.io/ps4-jb/',
    webkitty: 'https://arabpixel.github.io/WebKitty/',
    amosony: 'https://shehaelek-dotcom.github.io/amosony1405/',
    insomnia: 'https://insomniaps4.freesrv.com',
  },

  firmwares: [
    { range: '4.50 – 5.07', method: 'BPF Double Free', status: 'stable' },
    { range: '5.05', method: 'PSFree + Lapse', status: 'stable' },
    { range: '6.72', method: 'Bad Hoist', status: 'stable' },
    { range: '7.00 – 8.52', method: 'PSFree + Lapse', status: 'stable' },
    { range: '9.00 – 9.60', method: 'PSFree + Lapse', status: 'stable' },
    { range: '10.00 – 11.02', method: 'CSSFontFace + Lapse', status: 'stable' },
    { range: '11.50 – 12.02', method: 'Wobkot + Lapse', status: 'stable' },
    { range: '12.50 – 13.00', method: 'Slopkit + Netctrl', status: 'stable' },
    { range: '13.02 – 13.52', method: 'Slopkit + Relapse', status: 'stable' },
    { range: '14.00 – 14.02', method: 'Slopkit + Afterglow', status: 'stable' },
    { range: '14.04', method: 'SaudiDos 1404hen', status: 'stable' },
    { range: '14.05', method: 'scamsploited', status: 'beta' },
  ],

  colors: {
    primary: 0xaf52de,
    success: 0x34c759,
    warning: 0xff9f0a,
    error: 0xff453a,
    info: 0x5ac8fa,
  },
};