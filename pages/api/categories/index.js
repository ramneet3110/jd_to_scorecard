import { supabase } from '../../../lib/supabase';

function categoryFromRow(r) {
  return { id: r.id, groupName: r.group_name, name: r.name };
}

export default async function handler(req, res) {
  const db = supabase();

  if (req.method === 'GET') {
    const { data, error } = await db.from('role_categories').select('*').order('group_name').order('name');
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(data.map(categoryFromRow));
  }

  if (req.method === 'POST') {
    const { groupName, name } = req.body || {};
    if (!groupName || !['Tech', 'Non-Tech'].includes(groupName)) {
      return res.status(400).json({ error: 'groupName must be Tech or Non-Tech' });
    }
    const cleanName = (name || '').trim();
    if (!cleanName) return res.status(400).json({ error: 'name is required' });

    const { data: existing, error: findErr } = await db
      .from('role_categories').select('*').eq('group_name', groupName).ilike('name', cleanName).maybeSingle();
    if (findErr) return res.status(500).json({ error: findErr.message });
    if (existing) return res.status(200).json(categoryFromRow(existing));

    const id = 'cat_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
    const row = { id, group_name: groupName, name: cleanName };
    const { error: insertErr } = await db.from('role_categories').insert(row);
    if (insertErr) return res.status(500).json({ error: insertErr.message });
    return res.status(201).json(categoryFromRow(row));
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).end();
}
