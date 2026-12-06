import { askAIJSON } from '../../../lib/ai';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end();
  }
  const { jdText } = req.body || {};
  if (!jdText || !jdText.trim()) return res.status(400).json({ error: 'jdText is required' });

  const prompt = `You are a recruiting assistant building a hiring scorecard from a job description or a rough note of skills needed.

Job description / skills text:
"""
${jdText.slice(0, 12000)}
"""

Return ONLY strict JSON (no markdown, no commentary) in exactly this shape:
{
  "roleTitle": string,
  "mustHave": string[],
  "goodToHave": string[],
  "minExperience": number or null,
  "relevantExperience": string,
  "filters": { "geography": string, "peopleManagement": boolean, "education": string }
}
Rules: roleTitle = a short, standard job title for this role (e.g. "Senior Product Designer"), inferred from the text even if not stated verbatim. mustHave = non-negotiable skills/qualifications. goodToHave = nice-to-have skills. minExperience = minimum years of experience as a number if stated or clearly implied, else null. relevantExperience = one short sentence on what kind of experience matters most (e.g. "B2B SaaS sales experience preferred"). filters.geography = any location requirement as plain text, empty string if none. filters.peopleManagement = true only if managing people is required. filters.education = degree/education requirement as plain text, empty string if none.`;

  try {
    const result = await askAIJSON(prompt);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(502).json({ error: err.message || 'AI generation failed' });
  }
}
