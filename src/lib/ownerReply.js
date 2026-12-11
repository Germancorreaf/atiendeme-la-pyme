// src/lib/ownerReply.js
// El dueño responde una conversación desde su panel (api/dashboard.js).
//
// - Se envía por el mismo canal (WhatsApp, Instagram o Messenger) con la
//   conexión del negocio, como un mensaje de una persona: sin aviso de IA.
// - Meta solo permite responder dentro de las 24 h desde el último mensaje de
//   la persona. Fuera de esa ventana WhatsApp exige plantillas aprobadas y
//   Messenger/Instagram la etiqueta human_agent (App Review aparte): por eso se
//   bloquea antes de llamar a Meta.
// - En el chat web del sitio del cliente no hay ventana de 24 h: el mensaje
//   queda guardado y el widget del visitante lo muestra (con la etiqueta de
//   persona del equipo, no de la asistente).
// - Al responder, la asistente queda en pausa en esa conversación (el mismo
//   "dueño activo" que usa la coexistencia con la app de WhatsApp Business);
//   el dueño puede devolvérsela con un botón.

import { sendTextToWhatsapp } from '../api/whatsapp.js';
import { sendOwnerTextToMeta } from '../api/meta-webhook.js';
import { appendChatMessages } from './chatSessions.js';
import { markOwnerActive, clearOwnerActive, isOwnerActive, OWNER_ACTIVE_SECONDS } from './ownerActive.js';

export const REPLY_WINDOW_MS = 24 * 60 * 60 * 1000;
export const MAX_OWNER_REPLY = 1000;
const SESSION_RE = /^(whatsapp|instagram|messenger)_([A-Za-z0-9]+)_([A-Za-z0-9]+)$/;
// Chat web del cliente (api/widget.js): web_<id del cliente sin guiones>_<visitante>.
const WEB_SESSION_RE = /^web_([0-9a-f]{32})_([a-f0-9-]{32,64})$/;

/** whatsapp_<número>_<persona> o web_<cliente>_<visitante> → { channel, accountId, recipient } (o null). */
export function parseSessionId(sessionId) {
  const id = String(sessionId || '');
  const web = WEB_SESSION_RE.exec(id);
  if (web) return { channel: 'web', accountId: web[1], recipient: web[2] };
  const m = SESSION_RE.exec(id);
  return m ? { channel: m[1], accountId: m[2], recipient: m[3] } : null;
}

/** Misma clave de "dueño activo" que usan los webhooks y el widget. */
export const ownerScopeFor = ({ channel, accountId }) => (channel === 'whatsapp' ? accountId : `${channel}_${accountId}`);

/** Se puede responder desde el panel: el chat web siempre (no hay regla de 24 h); Meta, dentro de las 24 h. */
export function canReply(sessionId, messages, now = Date.now()) {
  const parsed = parseSessionId(sessionId);
  if (!parsed) return false;
  return parsed.channel === 'web' || windowOpen(messages, now);
}

/** Hora del último mensaje de la persona (ms) o null. */
export function lastUserMessageAt(messages) {
  const last = [...(Array.isArray(messages) ? messages : [])].reverse().find((m) => m?.role === 'user' && Date.parse(m.timestamp || ''));
  return last ? Date.parse(last.timestamp) : null;
}

export function windowOpen(messages, now = Date.now()) {
  const at = lastUserMessageAt(messages);
  return at !== null && now - at < REPLY_WINDOW_MS;
}

export async function assistantPaused(env, parsed) {
  return isOwnerActive(env.RATE_LIMIT_KV, ownerScopeFor(parsed), parsed.recipient);
}

/**
 * @returns {Promise<{ ok: true } | { ok: false, status: number, error: string }>}
 */
export async function sendOwnerReply(env, session, text, now = Date.now()) {
  const parsed = parseSessionId(session.session_id);
  if (!parsed) return { ok: false, status: 400, error: 'Esta conversación todavía no se puede responder desde el panel.' };
  const body = String(text || '').trim();
  if (!body || body.length > MAX_OWNER_REPLY) return { ok: false, status: 400, error: `El mensaje debe tener entre 1 y ${MAX_OWNER_REPLY} caracteres.` };
  if (parsed.channel !== 'web' && !windowOpen(session.messages, now)) {
    return { ok: false, status: 409, error: 'Pasaron más de 24 horas desde el último mensaje de esta persona y Meta no deja responderle por aquí. Escríbele desde la app o espera a que te vuelva a escribir.' };
  }
  // Chat web: no hay a quién llamar; el widget del visitante lo trae al consultar (api/widget.js).
  const sent = parsed.channel === 'web' ? true : parsed.channel === 'whatsapp'
    ? await sendTextToWhatsapp(env, parsed.accountId, parsed.recipient, body)
    : await sendOwnerTextToMeta(env, { isInstagram: parsed.channel === 'instagram', entryId: parsed.accountId, recipient: parsed.recipient }, body);
  if (!sent) return { ok: false, status: 502, error: 'Meta no aceptó el mensaje. Intenta de nuevo o escríbele desde la app.' };
  // Primero la pausa: si guardar el mensaje falla, igual la asistente no se mete.
  await markOwnerActive(env.RATE_LIMIT_KV, ownerScopeFor(parsed), parsed.recipient);
  try {
    await appendChatMessages(env, session.session_id, [{ role: 'assistant', content: body, timestamp: new Date(now).toISOString(), sent_by: 'owner' }]);
  } catch (err) {
    console.error('[PANEL DUENO] Mensaje enviado pero no guardado:', err.message);
  }
  return { ok: true, pausedHours: OWNER_ACTIVE_SECONDS / 3600 };
}

export async function resumeAssistant(env, sessionId) {
  const parsed = parseSessionId(sessionId);
  if (!parsed) return false;
  await clearOwnerActive(env.RATE_LIMIT_KV, ownerScopeFor(parsed), parsed.recipient);
  return true;
}
