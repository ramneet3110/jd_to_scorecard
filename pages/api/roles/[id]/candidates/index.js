import { supabase, candidateFromRow, candidateToRow } from '../../../../../lib/supabase';

export default async function handler(req, res) {
  const db = supabase();
  const { id } = req.query;

  if (req.method === 'GET') {
    const { data, error } = await db.from('candidates').select('*').eq('role_id', id).order('score', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(data.map(candidateFromRow));
  }

  if (req.method === 'POST') {
    const cand = req.body;
    const { error } = await db.from('candidates').insert(candidateToRow(id, cand));
    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(cand);
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).end();
}
