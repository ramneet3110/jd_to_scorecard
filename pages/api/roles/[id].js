import { supabase, roleFromRow, roleToRow } from '../../../lib/supabase';

export default async function handler(req, res) {
  const db = supabase();
  const { id } = req.query;

  if (req.method === 'GET') {
    const { data, error } = await db.from('roles').select('*').eq('id', id).maybeSingle();
    if (error) return res.status(500).json({ error: error.message });
    if (!data) return res.status(404).json({ error: 'not found' });
    return res.status(200).json(roleFromRow(data));
  }

  if (req.method === 'PUT') {
    const role = req.body;
    const { error } = await db.from('roles').upsert(roleToRow(role), { onConflict: 'id' });
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(role);
  }

  if (req.method === 'DELETE') {
    const { error: candErr } = await db.from('candidates').delete().eq('role_id', id);
    if (candErr) return res.status(500).json({ error: candErr.message });
    const { error: roleErr } = await db.from('roles').delete().eq('id', id);
    if (roleErr) return res.status(500).json({ error: roleErr.message });
    return res.status(204).end();
  }

  res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
  return res.status(405).end();
}
