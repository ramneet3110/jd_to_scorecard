import { supabase } from '../../../../../../lib/supabase';

const RESUME_BUCKET = 'resumes';
const SIGNED_URL_TTL_SECONDS = 300;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end();
  }
  const { id, candId } = req.query;
  const db = supabase();

  const { data: cand, error: candErr } = await db
    .from('candidates')
    .select('file_path')
    .eq('id', candId)
    .eq('role_id', id)
    .maybeSingle();
  if (candErr) return res.status(500).json({ error: candErr.message });
  if (!cand || !cand.file_path) {
    return res.status(404).json({ error: 'No resume file stored for this candidate' });
  }

  const { data, error } = await db.storage
    .from(RESUME_BUCKET)
    .createSignedUrl(cand.file_path, SIGNED_URL_TTL_SECONDS);
  if (error) return res.status(500).json({ error: error.message });

  res.writeHead(302, { Location: data.signedUrl });
  res.end();
}
