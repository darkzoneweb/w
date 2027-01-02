const config = require('../config');

const GEMINI_MODELS = [
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-2.5-flash',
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

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        model,
        input: `${persona}\n\n${prompt}`,
        generation_config: { max_output_tokens: maxTokens },
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const err = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status} ${err.slice(0, 300)}`);
    }

    const data = await res.json();
    let text = '';
    if (typeof data.output === 'string') text = data.output;
    else if (typeof data.text === 'string') text = data.text;
    else if (typeof data.response === 'string') text = data.response;
    else if (Array.isArray(data.steps)) text = data.steps.map(s => s.output || s.text || '').join('');
    else if (Array.isArray(data.outputs)) text = data.outputs.map(o => o.text || o.content || '').join('');

    return { text: String(text).trim(), tokens: data.usage?.total_tokens || 0 };
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('TIMEOUT_20s');
    throw e;
  } finally {
    clearTimeout(timeout);
  }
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
        const msg = (e.message || String(e)).slice(0, 250);
        lastError = `${model}: ${msg}`;
        console.warn(`[ai] ❌ ${model} attempt ${attempt} → ${msg.slice(0, 200)}`);
        if (/503|429|500|TIMEOUT/.test(msg) && attempt === 1) {
          await new Promise(res => setTimeout(res, 1500));
          continue;
        }
        break;
      }
    }
  }

  console.error('[ai] ALL FAILED →', lastError);

  let friendly = '⚠️ تعذر الحصول على الرد من Gemini.';
  if (/401|403|API key not valid|invalid/i.test(lastError)) friendly = '⚠️ مفتاح GEMINI_KEY غير صالح أو منتهي. ولّد مفتاحاً جديداً من Google AI Studio وحدّثه في Railway Variables.';
  else if (/429|quota|exceeded/i.test(lastError)) friendly = '⚠️ انتهت الحصة اليومية المجانية لمفتاح Gemini. جرّب بعد منتصف الليل UTC أو استخدم مفتاحاً آخر.';
  else if (/503|high demand|overloaded/i.test(lastError)) friendly = '⚠️ نماذج Gemini عليها ضغط حالياً من Google نفسها. جرّب بعد دقائق.';
  else if (/TIMEOUT/i.test(lastError)) friendly = '⚠️ الاتصال بـ Gemini انتهت مهلته (20 ثانية). جرّب مرة ثانية.';
  else if (/404|not found|not supported/i.test(lastError)) friendly = '⚠️ اسم النموذج غير متاح لحسابك.';

  return {
    text: `${friendly}\n\`\`\`${lastError.slice(0, 200)}\`\`\``,
    tokens: 0,
    provider: 'none',
  };
}

module.exports = { askAI };