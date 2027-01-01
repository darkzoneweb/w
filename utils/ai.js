const OpenAI = require('openai');
const config = require('../config');

const clientCache = new Map();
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

function getClient(entry) {
  const id = entry.provider + '::' + entry.key.slice(-8);
  if (!clientCache.has(id)) {
    clientCache.set(id, new OpenAI({ apiKey: entry.key, baseURL: entry.baseURL, timeout: 20000, maxRetries: 0 }));
  }
  return clientCache.get(id);
}

async function askInteractions(entry, messages, persona, maxTokens) {
  const prompt = messages.map(m => `${m.role}: ${m.content}`).join('\n');
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    signal: AbortSignal.timeout(20000),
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
  else if (Array.isArray(data.steps)) text = data.steps.map(s => s.output || s.text || '').join('');
  else if (Array.isArray(data.outputs)) text = data.outputs.map(o => o.text || o.content || '').join('');
  return { text: String(text).trim(), tokens: data.usage?.total_tokens || 0 };
}

async function askAI(messages, opts = {}) {
  const { persona = config.defaultPersona, temperature = 0.7, maxTokens = 900, sessionKey } = opts;

  if (!config.aiKeys || !config.aiKeys.length) {
    return { text: 'AI غير مفعّل — ما فيه مفاتيح.', tokens: 0, provider: 'none' };
  }

  let order;
  if (sessionKey && sessionProvider.has(sessionKey)) {
    const stickyIdx = sessionProvider.get(sessionKey);
    const sticky = config.aiKeys[stickyIdx];
    if (sticky) {
      order = [sticky, ...config.aiKeys.filter((_, i) => i !== stickyIdx)];
    } else {
      order = [...config.aiKeys];
    }
  } else {
    const start = lastGoodIndex % config.aiKeys.length;
    order = [...config.aiKeys.slice(start), ...config.aiKeys.slice(0, start)];
  }

  let lastError = '';
  let refusals = 0;
  let refused = null;

  for (const entry of order) {
    try {
      let text = '', tokens = 0;

      if (entry.type === 'interactions') {
        const r = await askInteractions(entry, messages, persona, maxTokens);
        text = r.text; tokens = r.tokens;
      } else {
        const client = getClient(entry);
        const res = await client.chat.completions.create({
          model: entry.model,
          messages: [{ role: 'system', content: persona }, ...messages],
          temperature,
          max_tokens: maxTokens,
        });
        text = res.choices?.[0]?.message?.content?.trim() || '';
        tokens = res.usage?.total_tokens || 0;
      }

      if (!text) { lastError = `${entry.provider}: empty`; continue; }

      if (isRefusal(text) && refusals < 3) {
        refusals++;
        refused ??= { text, tokens, provider: entry.provider, model: entry.model };
        console.warn(`[ai] ⚠️ ${entry.provider} refused — trying next`);
        lastError = `${entry.provider}: refused`;
        continue;
      }

      const idx = config.aiKeys.indexOf(entry);
      if (sessionKey) sessionProvider.set(sessionKey, idx);
      lastGoodIndex = idx;
      console.log(`[ai] ✅ ${entry.provider} (${entry.model})`);
      return { text, tokens, provider: entry.provider, model: entry.model };

    } catch (e) {
      lastError = `${entry.provider}: ${(e.message || String(e)).slice(0, 150)}`;
      console.warn(`[ai] ❌ ${entry.provider} → ${(e.message || '').slice(0, 100)}`);
    }
  }

  // إذا ما رد أي مزود غيره، نعرض الرد اللي اعتبرناه رفض بدل رسالة خطأ
  if (refused) return refused;

  return { text: `كل المزودين فشلوا. آخر خطأ: ${lastError.slice(0, 300)}`, tokens: 0, provider: 'none' };
}

module.exports = { askAI };