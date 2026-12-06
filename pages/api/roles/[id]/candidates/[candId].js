import { supabase, candidateToRow } from '../../../../../lib/supabase';

export default async function handler(req, res) {
  const db = supabase();
  const { id, candId } = req.query;

  if (req.method === 'PUT') {
    const cand = req.body;
    const { error } = await db.from('candidates').upsert(candidateToRow(id, cand), { onConflict: 'id' });
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(cand);
  }

  res.setHeader('Allow', ['PUT']);
  return res.status(405).end();
}
