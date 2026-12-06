import { supabase } from '../../../../../../lib/supabase';

export const config = { api: { bodyParser: { sizeLimit: '15mb' } } };

const RESUME_BUCKET = 'resumes';

const CONTENT_TYPES = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.doc': 'application/msword',
  '.txt': 'text/plain',
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end();
  }
  const { id, candId } = req.query;
  const { fileName, fileBase64 } = req.body || {};
  if (!fileName || !fileBase64) {
    return res.status(400).json({ error: 'fileName and fileBase64 are required' });
  }

  const extMatch = fileName.toLowerCase().match(/\.[a-z0-9]+$/);
  const ext = extMatch ? extMatch[0] : '';
  const contentType = CONTENT_TYPES[ext] || 'application/octet-stream';
  const path = `${id}/${candId}${ext}`;

  let buffer;
  try {
    buffer = Buffer.from(fileBase64, 'base64');
  } catch (err) {
    return res.status(400).json({ error: 'fileBase64 is not valid base64' });
  }

  const db = supabase();
  const { error } = await db.storage.from(RESUME_BUCKET).upload(path, buffer, {
    upsert: true,
    contentType,
  });
  if (error) return res.status(500).json({ error: error.message });

  return res.status(200).json({ filePath: path });
}
