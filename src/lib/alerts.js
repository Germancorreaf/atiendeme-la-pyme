// src/lib/alerts.js
// Avisos de fallos al dueño del sistema (Germán) y registro de incidentes
// recientes para la sección "Estado" del panel.
// - reportIncident: anota el fallo (KV, últimos 30, 14 días) y manda UN correo
//   por tipo de fallo cada `ttl` segundos (por defecto 1 h), para no llenar la
//   bandeja si algo queda caído.
// - Nunca lanza: si KV o el correo fallan, solo queda el log.
// Los detalles se limpian de tokens antes de guardarse o enviarse.

import { sendViaResend } from './email.js';
import { renderEmailShell, escapeHtml } from './email-template.js';

const KEY = 'incidents:recent';
const MAX_INCIDENTS = 30;
const RETENTION_SECONDS = 14 * 24 * 3600;

export const INCIDENT_LABELS = {
  ia: 'La IA no respondió',
  borrador: 'Borrador no enviado',
  token_instagram: 'No se renovó un token de Instagram',
  token_whatsapp: 'No se renovó un token de WhatsApp',
  resumen: 'No se pudo enviar un resumen semanal',
  aviso_dueno: 'No se pudo avisar al dueño de un negocio',
  chat_web: 'El chat del sitio no respondió',
  agenda: 'Problema al agendar una llamada',
  envio: 'Una respuesta no llegó a la persona',
  escalamiento: 'No llegó el aviso de que alguien pidió hablar con una persona'
};

/**
 * Como reportIncident, pero sin hacer esperar la respuesta al visitante: con
 * ctx (el Worker) corre en segundo plano; sin ctx (tests) se espera aquí.
 */
export async function reportInBackground(ctx, env, kind, detail, opts) {
  const job = reportIncident(env, kind, detail, opts);
  if (ctx?.waitUntil) ctx.waitUntil(job);
  else await job;
}

export function scrub(text) {
  return String(text ?? '')
    .replace(/(access_token|token|key|secret|authorization)(["'=:\s]+)(Bearer\s+)?[A-Za-z0-9._~+/=-]{8,}/gi, '$1$2[oculto]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 300);
}

export async function listIncidents(env) {
  try {
    const raw = env.RATE_LIMIT_KV ? await env.RATE_LIMIT_KV.get(KEY) : null;
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/**
 * @param {string} kind clave de INCIDENT_LABELS
 * @param {string} detail qué pasó (se limpia de tokens)
 * @param {{ ttl?: number, context?: string }} [opts] ttl: segundos entre correos del mismo tipo
 */
export async function reportIncident(env, kind, detail, { ttl = 3600, context = '' } = {}, now = new Date()) {
  const clean = scrub(detail);
  console.error(`[INCIDENTE] ${kind}${context ? ` (${context})` : ''}: ${clean}`);
  const kv = env.RATE_LIMIT_KV;
  try {
    if (kv) {
      const list = await listIncidents(env);
      list.unshift({ t: now.toISOString(), kind, detail: clean, context: scrub(context) });
      await kv.put(KEY, JSON.stringify(list.slice(0, MAX_INCIDENTS)), { expirationTtl: RETENTION_SECONDS });
    }
  } catch (err) {
    console.error('[INCIDENTE] No se pudo anotar:', err.message);
  }
  if (!env.RESEND_API_KEY || !env.DRAFT_NOTIFICATION_EMAIL) return;
  const flag = `alert:${kind}`;
  try {
    if (kv && (await kv.get(flag))) return;
    const label = INCIDENT_LABELS[kind] || kind;
    const result = await sendViaResend({
      to: env.DRAFT_NOTIFICATION_EMAIL,
      subject: `[Atiéndeme la Pyme] ${label}`,
      html: renderEmailShell({
        tag: 'ALERTA',
        bodyHtml: `<p><b>${escapeHtml(label)}</b>${context ? ` · ${escapeHtml(scrub(context))}` : ''}</p><p>${escapeHtml(clean)}</p><p>Si sigue pasando, este aviso se repite como máximo una vez cada ${Math.round(ttl / 60)} minutos. El historial está en el panel → Estado.</p>`
      })
    }, env, '[ALERTA]');
    if (result.success && kv) await kv.put(flag, '1', { expirationTtl: ttl });
  } catch (err) {
    console.error('[INCIDENTE] No se pudo avisar:', err.message);
  }
}
