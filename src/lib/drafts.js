// src/lib/drafts.js
// Aprobación manual: tabla `borradores` (supabase/2026-12-10-aprobacion-manual.sql)
// y el link firmado que el dueño del negocio abre desde el correo
// (/aprobar/<token>). El envío en sí vive en draftSender.js (evita ciclos
// con los webhooks).

import { computeHmacSha256Hex } from './metaSignature.js';
import { timingSafeEqual } from './timingSafe.js';
import { approvalWaitMinutes } from './holidays.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const headers = (env, extra = {}) => ({ apikey: env.SUPABASE_SERVICE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`, ...extra });
const configured = (env) => Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_KEY);

/** ¿Este cliente responde con aprobación manual? */
export const needsApproval = (cliente) => Boolean(cliente?.aprobacion_manual);

async function signature(env, id) {
  return (await computeHmacSha256Hex(env.ADMIN_SESSION_SECRET, `draft:${id}`)).slice(0, 32);
}

export async function draftToken(env, id) {
  return `${id}.${await signature(env, id)}`;
}

/** @returns {Promise<string|null>} id del borrador si la firma es válida */
export async function verifyDraftToken(env, token) {
  if (!env.ADMIN_SESSION_SECRET || typeof token !== 'string') return null;
  const [id, sig] = token.split('.');
  if (!UUID_RE.test(id || '') || !sig) return null;
  return timingSafeEqual(sig, await signature(env, id)) ? id : null;
}

export async function getDraft(env, id) {
  if (!configured(env)) return null;
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/borradores?id=eq.${encodeURIComponent(id)}&select=*`, { headers: headers(env) });
  if (!res.ok) return null;
  const rows = await res.json();
  return Array.isArray(rows) && rows.length ? rows[0] : null;
}

/**
 * Guarda un borrador pendiente. Los pendientes anteriores de la misma
 * conversación quedan "superseded" y el plazo que corre es el más antiguo:
 * escribir otra vez no alarga la espera.
 */
export async function createDraft(env, draft, now = new Date()) {
  const defaultAfter = new Date(now.getTime() + approvalWaitMinutes(now) * 60000);
  let sendAfter = defaultAfter;
  const prevRes = await fetch(
    `${env.SUPABASE_URL}/rest/v1/borradores?session_id=eq.${encodeURIComponent(draft.session_id)}&status=eq.pending&select=id,send_after`,
    { headers: headers(env) }
  );
  const prev = prevRes.ok ? await prevRes.json() : [];
  for (const p of Array.isArray(prev) ? prev : []) {
    const t = new Date(p.send_after);
    if (t < sendAfter) sendAfter = t;
  }
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/borradores`, {
    method: 'POST',
    headers: headers(env, { 'Content-Type': 'application/json', Prefer: 'return=representation' }),
    body: JSON.stringify({ ...draft, send_after: sendAfter.toISOString() })
  });
  if (!res.ok) throw new Error(`borradores [${res.status}]: ${(await res.text()).slice(0, 200)}`);
  const row = (await res.json())[0];
  for (const p of Array.isArray(prev) ? prev : []) await claimDraft(env, p.id, 'superseded');
  return row;
}

/**
 * Pasa un borrador de pending a `status` solo si seguía pendiente: así el
 * cron y el dueño no lo envían dos veces. Devuelve la fila o null.
 */
export async function claimDraft(env, id, status, fields = {}) {
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/borradores?id=eq.${encodeURIComponent(id)}&status=eq.pending`, {
    method: 'PATCH',
    headers: headers(env, { 'Content-Type': 'application/json', Prefer: 'return=representation' }),
    body: JSON.stringify({ status, resolved_at: new Date().toISOString(), ...fields })
  });
  if (!res.ok) return null;
  const rows = await res.json();
  return Array.isArray(rows) && rows.length ? rows[0] : null;
}

export async function setDraftStatus(env, id, status) {
  await fetch(`${env.SUPABASE_URL}/rest/v1/borradores?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: headers(env, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ status, resolved_at: new Date().toISOString() })
  });
}

export async function listDueDrafts(env, now = new Date()) {
  if (!configured(env)) return [];
  const res = await fetch(
    `${env.SUPABASE_URL}/rest/v1/borradores?status=eq.pending&send_after=lte.${encodeURIComponent(now.toISOString())}&select=*&order=send_after.asc&limit=50`,
    { headers: headers(env) }
  );
  if (!res.ok) return [];
  const rows = await res.json();
  return Array.isArray(rows) ? rows : [];
}
