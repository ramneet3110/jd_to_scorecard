import { createClient } from '@supabase/supabase-js';
import { proxyFetch } from './proxyFetch';

let client = null;

export function supabase() {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set');
  }
  client = createClient(url, key, { auth: { persistSession: false }, global: { fetch: proxyFetch } });
  return client;
}

export function roleFromRow(r) {
  return {
    id: r.id,
    title: r.title,
    department: r.department || '',
    location: r.location || '',
    hiringManager: r.hiring_manager || '',
    jdText: r.jd_text || '',
    jdSource: r.jd_source || 'text',
    jdFileName: r.jd_file_name || '',
    status: r.status,
    approvedBy: r.approved_by || '',
    approvedAt: r.approved_at || '',
    criteria: r.criteria,
    createdAt: r.created_at,
    roleGroup: r.role_group || '',
    category: r.category || '',
  };
}

export function roleToRow(role) {
  return {
    id: role.id,
    title: role.title,
    department: role.department || '',
    location: role.location || '',
    hiring_manager: role.hiringManager || '',
    jd_text: role.jdText || '',
    jd_source: role.jdSource || 'text',
    jd_file_name: role.jdFileName || '',
    status: role.status,
    approved_by: role.approvedBy || '',
    approved_at: role.approvedAt || null,
    criteria: role.criteria,
    role_group: role.roleGroup || null,
    category: role.category || null,
  };
}

export function candidateFromRow(c) {
  return {
    id: c.id,
    roleId: c.role_id,
    fileName: c.file_name || '',
    candidateName: c.candidate_name || '',
    score: c.score,
    matched: c.matched || [],
    missing: c.missing || [],
    fitBullets: c.fit_bullets || [],
    gapBullets: c.gap_bullets || [],
    status: c.status || null,
    statusBy: c.status_by || '',
    statusAt: c.status_at || '',
    comments: c.comments || [],
    createdAt: c.created_at,
    scoredAt: c.scored_at || '',
    filePath: c.file_path || '',
  };
}

export function candidateToRow(roleId, cand) {
  const row = {
    id: cand.id,
    role_id: roleId,
    file_name: cand.fileName || '',
    candidate_name: cand.candidateName || '',
    score: cand.score ?? null,
    matched: cand.matched || [],
    missing: cand.missing || [],
    fit_bullets: cand.fitBullets || [],
    gap_bullets: cand.gapBullets || [],
    status: cand.status || null,
    status_by: cand.statusBy || '',
    status_at: cand.statusAt || null,
    comments: cand.comments || [],
    scored_at: cand.scoredAt || null,
  };
  // Only sent once a resume file was actually stored, so saves still work
  // on a database that hasn't run the file_path migration yet.
  if (cand.filePath) row.file_path = cand.filePath;
  return row;
}
