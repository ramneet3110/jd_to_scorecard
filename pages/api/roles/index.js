import { supabase, roleFromRow, roleToRow } from '../../../lib/supabase';

export default async function handler(req, res) {
  const db = supabase();

  if (req.method === 'GET') {
    const { data, error } = await db.from('roles').select('*').order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(data.map(roleFromRow));
  }

  if (req.method === 'POST') {
    const role = req.body;
    const { error } = await db.from('roles').insert(roleToRow(role));
    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(role);
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).end();
}
