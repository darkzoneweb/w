require('dotenv').config();

module.exports = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  ownerId: process.env.OWNER_ID,

  // ─── روتر المفاتيح ───
  aiKeys: [
    // Gemini — الأولوية القصوى
    { provider: 'gemini', type: 'interactions', key: 'AQ.Ab8RN6Lk81vMYTHYLUh5WqFhEEc_3mGin1cG36lbEg2mz1SfKQ', model: 'gemini-4-hydrogen' },
    { provider: 'gemini-compat', key: 'AQ.Ab8RN6Lk81vMYTHYLUh5WqFhEEc_3mGin1cG36lbEg2mz1SfKQ', baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/', model: 'gemini-4-hydrogen' },

    // Groq
    { provider: 'groq-2', key: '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', baseURL: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile' },

    // Cerebras
    { provider: 'cerebras', key: 'csk-2feh4665p9y32jwy5etm3fkd8cfh52w4dj3t2ekd5t2yh43k', baseURL: 'https://api.cerebras.ai/v1', model: 'llama-3.3-70b' },

    // NVIDIA NIM
    { provider: 'nvidia', key: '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', baseURL: 'https://integrate.api.nvidia.com/v1', model: 'meta/llama-3.3-70b-instruct' },

    // Codestral
    { provider: 'codestral', key: '2kutMTaniEaGOJXkOWBcyt9eE70ZmS4r', baseURL: 'https://codestral.mistral.ai/v1', model: 'codestral-latest' },

    // Chutes
    { provider: 'chutes', key: 'cpk_54cf325756a54a84a7730eb12b7a203e.d2055a9231325ba5b31b765bb0001987.EJPb6s3CY2MyOPgQtNwJAew9aic7hRHA', baseURL: 'https://llm.chutes.ai/v1', model: 'deepseek-ai/DeepSeek-V3-0324' },

    // Pollinations — بدون مفتاح (احتياطي)
    { provider: 'pollinations', key: 'no-key-needed', baseURL: 'https://text.pollinations.ai/openai', model: 'openai' },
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
