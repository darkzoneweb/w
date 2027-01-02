const OpenAI = require('openai');
const config = require('../config');

const clientCache = new Map();

// 3 نماذج Gemini بالترتيب — الأقوى أولاً ثم الأخف
const GEMINI_MODELS = [
  process.env.GEMINI_MODEL || 'gemini-4-hydrogen',
  'gemini-4-flash',
  'gemini-2.0-flash',
];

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

async function askInteractions(key, model, messages, persona, maxTokens) {
  const prompt = messages.map(m => `${m.role}: ${m.content}`).join('\n');
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      model,
      input: `${persona}\n\n${prompt}`,
      generation_config: { max_output_tokens: maxTokens },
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
  const { persona = config.defaultPersona, maxTokens = 900 } = opts;
  const key = process.env.GEMINI_KEY;

  if (!key) {
    return { text: '⚠️ GEMINI_KEY غير مضبوط في Railway Variables.', tokens: 0, provider: 'none' };
  }

  let lastError = '';
  let refusals = 0;

  for (const model of GEMINI_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const r = await askInteractions(key, model, messages, persona, maxTokens);

        if (!r.text) {
          lastError = `${model}: empty response`;
          console.warn(`[ai] ⚠️ ${model} attempt ${attempt} → empty, retrying`);
          await new Promise(res => setTimeout(res, 1200));
          continue;
        }

        if (isRefusal(r.text) && refusals < 2) {
          refusals++;
          console.warn(`[ai] ⚠️ ${model} refused — trying next`);
          lastError = `${model}: refused`;
          break;
        }

        console.log(`[ai] ✅ gemini (${model})`);
        return { text: r.text, tokens: r.tokens, provider: 'gemini', model };
      } catch (e) {
        const msg = (e.message || String(e)).slice(0, 150);
        lastError = `${model}: ${msg}`;
        console.warn(`[ai] ❌ ${model} attempt ${attempt} → ${msg.slice(0, 100)}`);
        // إذا 503 أو 429 → انتظر قصير وجرب نفس النموذج مرة ثانية
        if (/503|429|500/.test(msg) && attempt === 1) {
          await new Promise(res => setTimeout(res, 1500));
          continue;
        }
        break; // انتقل للنموذج التالي
      }
    }
  }

  return { text: `⚠️ تعذر الحصول على الرد من جيميناي حالياً (ضغط على السيرفر). جرّب بعد دقيقة.\n\`\`\`${lastError.slice(0, 200)}\`\`\``, tokens: 0, provider: 'none' };
}

module.exports = { askAI };