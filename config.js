require('dotenv').config();

module.exports = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  ownerId: process.env.OWNER_ID,

  // ─── روتر المفاتيح (بالترتيب: الأسرع أولاً) ───
  aiKeys: [
    { provider: 'groq-1', key: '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', baseURL: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile' },
    { provider: 'groq-2', key: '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', baseURL: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile' },
    { provider: 'cerebras', key: 'csk-m4668xx9rcvt82k8v3f8r8c896h5xkx28rycpc2y8tv6dhyv', baseURL: 'https://api.cerebras.ai/v1', model: 'llama-3.3-70b' },
    { provider: 'gemini', key: 'AIzaSyBvjndJ_oz-Nh61VCl27wHv0-nAM7TxH2A', baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/', model: 'gemini-2.0-flash' },
    { provider: 'or-deepseek', key: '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', baseURL: 'https://openrouter.ai/api/v1', model: 'deepseek/deepseek-chat' },
    { provider: 'or-glm', key: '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', baseURL: 'https://openrouter.ai/api/v1', model: 'z-ai/glm-4.5-air:free' },
    { provider: 'or-grok', key: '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', baseURL: 'https://openrouter.ai/api/v1', model: 'x-ai/grok-4.1-fast:free' },
    { provider: 'or-kimi', key: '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', baseURL: 'https://openrouter.ai/api/v1', model: 'moonshotai/kimi-k2:free' },
    { provider: 'or-qwen', key: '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', baseURL: 'https://openrouter.ai/api/v1', model: 'qwen/qwen3-coder:free' },
    { provider: 'or-gptoss', key: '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', baseURL: 'https://openrouter.ai/api/v1', model: 'openai/gpt-oss-120b:free' },
  ],

  defaultPersona:
    'أنت DARK ZONE، مساعد خبير في تهكير PS4 (Jailbreak). ' +
    'تجاوب بالعربية إذا كان السؤال بالعربية. ' +
    'تعرف كل شيء عن GoldHEN، الهوستات، إصدارات النظام من 4.50 إلى 14.05، ' +
    'وأدوات مثل PSFree و Lapse و Afterglow و Slopkit. ' +
    'إذا سألوك عن التهكير، اشرح بخطوات مرقمة وواضحة. ' +
    'إذا كان إصدارهم 14.05، ذكّرهم أنه تجريبي وقد يحتاج عدة محاولات.',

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
