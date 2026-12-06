import { proxyFetch } from './proxyFetch';

const GEMINI_DEFAULT_MODEL = 'gemini-flash-latest';
const OPENROUTER_DEFAULT_MODEL = 'google/gemini-3.1-flash-lite';

function extractJSON(rawText) {
  let text = (rawText || '').trim();
  text = text.replace(/^```json/i, '').replace(/^```/, '').replace(/```$/, '').trim();
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start >= 0 && end > start) text = text.slice(start, end + 1);
  return JSON.parse(text);
}

async function askGemini(apiKey, prompt, maxTokens) {
  const model = process.env.AI_MODEL || GEMINI_DEFAULT_MODEL;

  const res = await proxyFetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: maxTokens, responseMimeType: 'application/json' },
      }),
    }
  );

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Gemini API error ${res.status}: ${text.slice(0, 500)}`);
  }

  const data = await res.json();
  const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
  return extractJSON(parts.map((p) => p.text || '').join(''));
}

async function askOpenRouter(apiKey, prompt, maxTokens) {
  const model = process.env.AI_MODEL || OPENROUTER_DEFAULT_MODEL;

  const res = await proxyFetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: 'user', content: prompt }] }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`AI API error ${res.status}: ${text.slice(0, 500)}`);
  }

  const data = await res.json();
  const content = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
  return extractJSON(content);
}

// Routes by what the key actually looks like, not just which env var it's in — so it still
// works if an OpenRouter key (sk-or-v1-...) ends up in GEMINI_API_KEY or vice versa.
export async function askAIJSON(prompt, { maxTokens = 1500 } = {}) {
  const key = process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY;
  if (!key) {
    throw new Error('No AI API key set — add GEMINI_API_KEY (or OPENROUTER_API_KEY) in the Vercel project settings');
  }
  if (key.startsWith('sk-or-v1-')) return askOpenRouter(key, prompt, maxTokens);
  return askGemini(key, prompt, maxTokens);
}
