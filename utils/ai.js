const OpenAI = require('openai');
const config = require('../config');

const clientCache = new Map();
let lastGoodIndex = 0;

function getClient(entry) {
  const id = entry.provider + '::' + entry.key.slice(-8);
  if (!clientCache.has(id)) {
    clientCache.set(id, new OpenAI({ apiKey: entry.key, baseURL: entry.baseURL }));
  }
  return clientCache.get(id);
}

async function askInteractions(entry, messages, persona, maxTokens) {
  const prompt = messages.map(m => `${m.role}: ${m.content}`).join('\n');
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': entry.key,
    },
    body: JSON.stringify({
      model: entry.model,
      input: `${persona}\n\n${prompt}`,
      max_output_tokens: maxTokens,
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
    text = data.steps.map(s => s.output || s.text || '').join('');
  } else if (Array.isArray(data.outputs)) {
    text = data.outputs.map(o => o.text || o.content || '').join('');
  }
  return { text: String(text).trim(), tokens: data.usage?.total_tokens || 0 };
}

async function askAI(messages, opts = {}) {
  const { persona = config.defaultPersona, temperature = 0.7, maxTokens = 900 } = opts;

  if (!config.aiKeys || !config.aiKeys.length) {
    return { text: 'AI غير مفعّل — ما فيه مفاتيح.', tokens: 0, provider: 'none' };
  }

  const start = lastGoodIndex % config.aiKeys.length;
  const order = [...config.aiKeys.slice(start), ...config.aiKeys.slice(0, start)];
  let lastError = '';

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

      lastGoodIndex = config.aiKeys.indexOf(entry);
      console.log(`[ai] ✅ ${entry.provider} (${entry.model})`);
      return { text, tokens, provider: entry.provider, model: entry.model };

    } catch (e) {
      lastError = `${entry.provider}: ${(e.message || String(e)).slice(0, 150)}`;
      console.warn(`[ai] ❌ ${entry.provider} → ${(e.message || '').slice(0, 100)}`);
    }
  }

  return { text: `كل المزودين فشلوا. آخر خطأ: ${lastError.slice(0, 300)}`, tokens: 0, provider: 'none' };
}

module.exports = { askAI };