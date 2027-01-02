const config = require('../config');

let lastGoodIndex = 0;
const sessionProvider = new Map();

const REFUSAL_PATTERNS = [
  /I can(?:not|'t) (?:help|assist|provide|do|comply)/i,
  /I'm (?:sorry|not able|unable)/i,
  /I (?:must|have to) (?:decline|refuse)/i,
  /ما (?:أقدر|استطيع|أستطيع)/i,
  /لا (?:يمكنني|أستطيع|اقدر)/i,
  /آسف[،,]? (?:لا|ما)/i,
  /غير (?:مناسب|أخلاقي|مسموح)/i,
  /مخالف (?:للسياسات|للقواعد)/i,
];

function isRefusal(text) {
  if (!text || text.length < 8) return false;
  return REFUSAL_PATTERNS.some(p => p.test(text));
}

async function askInteractions(entry, messages, persona, maxTokens) {
  const prompt = messages.map(m => `${m.role}: ${m.content}`).join('\n');
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': entry.key },
    body: JSON.stringify({
      model: entry.model,
      input: `${persona}\n\n${prompt}`,
      generation_config: {
        max_output_tokens: maxTokens,
      },
    }),
  });
  if (!res.ok) {
    const err = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} ${err.slice(0, 150)}`);
  }
  const data = await res.json();
  let text = '';
  if (typeof data.output === 'string') text = data.output;
  else if (typeof data.text === 'string') text = data.text;
  else if (typeof data.response === 'string') text = data.response;
  else if (Array.isArray(data.steps)) {
    // الرد النصي داخل خطوات model_output
    text = data.steps
      .filter(s => s.type === 'model_output')
      .flatMap(s => s.content || [])
      .filter(c => c.type === 'text')
      .map(c => c.text)
      .join('');
  }
  else if (Array.isArray(data.outputs)) text = data.outputs.map(o => o.text || o.content || '').join('');
  return { text: String(text).trim(), tokens: data.usage?.total_tokens || 0 };
}

async function askAI(messages, opts = {}) {
  const { persona = config.defaultPersona, maxTokens = 900, sessionKey } = opts;
  const entry = config.aiKeys[0];

  if (!entry) {
    console.warn('[ai] GEMINI_KEY missing');
    return { text: 'GEMINI_KEY غير مضبوط في Variables', tokens: 0, provider: 'none' };
  }

  let reply;
  // محاولة ثانية على نفس المزود فقط عند الرفض
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const r = await askInteractions(entry, messages, persona, maxTokens);
      if (!r.text) throw new Error('empty response');
      reply = { text: r.text, tokens: (reply?.tokens || 0) + r.tokens, provider: entry.provider, model: entry.model };
      if (!isRefusal(r.text)) break;
      console.warn(`[ai] ⚠️ ${entry.provider} refused (attempt ${attempt})`);
    } catch (e) {
      console.warn(`[ai] ❌ ${entry.provider} → ${(e.message || String(e)).slice(0, 200)}`);
      break;
    }
  }

  if (!reply) {
    return { text: 'تعذر الحصول على رد من Gemini. حاول مرة ثانية.', tokens: 0, provider: 'none' };
  }

  lastGoodIndex = 0;
  if (sessionKey) sessionProvider.set(sessionKey, lastGoodIndex);
  console.log(`[ai] ✅ ${entry.provider} (${entry.model})`);
  return reply;
}

module.exports = { askAI };
