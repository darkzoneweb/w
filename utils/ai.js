const OpenAI = require('openai');
const config = require('../config');

const clientCache = new Map();
let lastGoodIndex = 0;

function getClient(entry) {
  const id = entry.provider + '::' + entry.key.slice(-8);
  if (!clientCache.has(id)) {
    clientCache.set(id, new OpenAI({
      apiKey: entry.key,
      baseURL: entry.baseURL,
    }));
  }
  return clientCache.get(id);
}

async function askAI(messages, opts = {}) {
  const { persona = config.defaultPersona, model = null, temperature = 0.7, maxTokens = 900 } = opts;

  if (!config.aiKeys || !config.aiKeys.length) {
    return { text: 'AI غير مفعّل — ما فيه مفاتيح.', tokens: 0, provider: 'none' };
  }

  const start = lastGoodIndex % config.aiKeys.length;
  const order = [...config.aiKeys.slice(start), ...config.aiKeys.slice(0, start)];
  let lastError = '';

  for (let i = 0; i < order.length; i++) {
    const entry = order[i];
    try {
      const client = getClient(entry);
      const res = await client.chat.completions.create({
        model: model || entry.model,
        messages: [{ role: 'system', content: persona }, ...messages],
        temperature,
        max_tokens: maxTokens,
      });
      const text = res.choices?.[0]?.message?.content?.trim() || '';
      if (!text) { lastError = `${entry.provider}: empty`; continue; }

      lastGoodIndex = config.aiKeys.indexOf(entry);
      console.log(`[ai] ✅ ${entry.provider} (${entry.model})`);
      return { text, tokens: res.usage?.total_tokens || 0, provider: entry.provider, model: entry.model };
    } catch (e) {
      lastError = `${entry.provider}: ${(e.message || String(e)).slice(0, 120)}`;
      console.warn(`[ai] ❌ ${entry.provider} → ${(e.message || '').slice(0, 100)}`);
      continue;
    }
  }

  return { text: `كل المزودين فشلوا. آخر خطأ: ${lastError.slice(0, 300)}`, tokens: 0, provider: 'none' };
}

module.exports = { askAI };