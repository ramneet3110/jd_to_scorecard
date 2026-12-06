import { askClaudeJSON } from '../../../lib/anthropic';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end();
  }
  const { resumeText, criteria } = req.body || {};
  if (!resumeText || !resumeText.trim()) return res.status(400).json({ error: 'resumeText is required' });

  const prompt = `You are scoring a candidate's resume against an approved hiring scorecard. Be specific and evidence-based; reference what is actually in the resume.

Scorecard (JSON):
${JSON.stringify(criteria)}

Resume text:
"""
${resumeText.slice(0, 14000)}
"""

Return ONLY strict JSON (no markdown, no commentary) in exactly this shape:
{
  "candidateName": string,
  "score": number,
  "matched": string[],
  "missing": string[],
  "fitBullets": string[],
  "gapBullets": string[]
}
Rules: candidateName = the candidate's name if findable in the resume, else "Candidate". score = 0-100 overall relevancy against the scorecard. matched = must-have/good-to-have items clearly present in the resume. missing = must-have/good-to-have items not found. fitBullets = up to 6 short, specific bullet points on what makes this candidate a good fit, each citing concrete evidence from the resume. gapBullets = up to 6 short, specific bullet points on gaps or concerns. Keep every bullet to one line.`;

  try {
    const result = await askClaudeJSON(prompt);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(502).json({ error: err.message || 'AI scoring failed' });
  }
}
