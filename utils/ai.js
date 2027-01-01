const config = require('../config');

async function askAI(messages, opts = {}) {
  const { persona = config.defaultPersona, maxTokens = 2000 } = opts;
  const { key, model } = config.gemini;

  if (!key) {
    return { text: 'AI غير مفعّل — أضف GEMINI_API_KEY في Variables.', tokens: 0, provider: 'none' };
  }

  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      signal: AbortSignal.timeout(30000),
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key, 'Api-Revision': '2026-05-20' },
      body: JSON.stringify({
        model,
        system_instruction: persona,
        input: messages.map(m => `${m.role}: ${m.content}`).join('\n'),
        generation_config: { max_output_tokens: maxTokens },
      }),
    });
    if (!res.ok) {
      const err = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status} ${err.slice(0, 300)}`);
    }
    const data = await res.json();
    // الرد النصي داخل خطوات model_output
    const text = (data.steps || [])
      .filter(s => s.type === 'model_output')
      .flatMap(s => s.content || [])
      .filter(c => c.type === 'text')
      .map(c => c.text)
      .join('')
      .trim();
    if (!text) throw new Error('empty response');

    console.log(`[ai] ✅ gemini (${model})`);
    return { text, tokens: data.usage?.total_tokens || 0, provider: 'gemini', model };
  } catch (e) {
    console.warn(`[ai] ❌ gemini → ${e.message}`);
    return { text: 'تعذر الحصول على رد من Gemini. حاول مرة ثانية.', tokens: 0, provider: 'none' };
  }
}

module.exports = { askAI };
