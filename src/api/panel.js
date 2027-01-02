// src/api/panel.js
// Panel de solo lectura para cada cliente: /panel/<token> (token firmado con
// alcance "panel:", ver clientInvite.js). Muestra, solo de SU negocio:
// - resumen de los últimos 14 días (mismas cifras del CSV de estadísticas),
// - respuestas esperando aprobación,
// - sus conversaciones recientes (canal, quién escribió, derivadas a humano).
// No guarda ni cambia nada. Las conversaciones se reconocen por el prefijo del
// session_id (canal_cuenta_persona) de las cuentas que el cliente tiene
// conectadas (meta_connections y whatsapp_connections con su cliente_id).

import { verifyPanel } from '../lib/clientInvite.js';
import { widgetSessionPrefix } from './widget.js';
import { checkRateLimit } from '../lib/rateLimit.js';
import { dailyStats, channelOfSession } from '../lib/stats.js';

const MAX_SESSIONS = 300;
const STATS_DAYS = 14;
const NO_STORE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sbHeaders = (env) => ({ apikey: env.SUPABASE_SERVICE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}` });
const fmtDate = (ts) => {
  const t = Date.parse(ts || '');
  return Number.isFinite(t) ? new Date(t).toLocaleString('es-CL', { timeZone: 'America/Santiago', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
};

function notFound() {
  return new Response('<!DOCTYPE html><meta charset="utf-8"><link rel="icon" href="/favicon.ico?v=3" sizes="48x48"><link rel="apple-touch-icon" href="/icon-192.png?v=3"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:system-ui;background:#121214;color:#EDEDE8;padding:32px;"><h1>Link no válido</h1><p>Pídele a Atiéndeme la Pyme que te envíe de nuevo tu link.</p></body>', {
    status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', ...NO_STORE }
  });
}

export async function getJson(env, path) {
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, { headers: sbHeaders(env) });
  if (!res.ok) throw new Error(`${path.split('?')[0]} [${res.status}]`);
  const rows = await res.json();
  return Array.isArray(rows) ? rows : [];
}

/** Prefijos de session_id de las cuentas conectadas del cliente. */
export async function sessionPrefixes(env, clienteId) {
  const id = encodeURIComponent(clienteId);
  const [meta, wa] = await Promise.all([
    getJson(env, `meta_connections?cliente_id=eq.${id}&select=page_id,ig_business_account_id`),
    getJson(env, `whatsapp_connections?cliente_id=eq.${id}&select=phone_number_id`)
  ]);
  const prefixes = new Set();
  const safe = (v) => /^[A-Za-z0-9]+$/.test(String(v || ''));
  for (const r of wa) if (safe(r.phone_number_id)) prefixes.add(`whatsapp_${r.phone_number_id}_`);
  // Chat web incrustado en el sitio del cliente (api/widget.js).
  prefixes.add(widgetSessionPrefix(clienteId));
  for (const r of meta) {
    // Una misma cuenta puede escribir como Página (Messenger/Instagram) o como
    // cuenta de Instagram: se aceptan ambos ids con ambos canales.
    for (const acct of [r.page_id, r.ig_business_account_id]) {
      if (!safe(acct)) continue;
      prefixes.add(`messenger_${acct}_`);
      prefixes.add(`instagram_${acct}_`);
    }
  }
  return [...prefixes];
}

export async function loadSessions(env, prefixes) {
  if (!prefixes.length) return [];
  // Solo caracteres alfanuméricos y "_": seguros dentro del filtro or=().
  const filter = prefixes.map((p) => `session_id.like.${p}*`).join(',');
  return getJson(env, `chat_sessions?select=session_id,messages,escalated,escalation_reason,sender_name,lead_contact,updated_at&or=(${filter})&order=updated_at.desc&limit=${MAX_SESSIONS}`);
}

const lastWithText = (messages) => [...messages].reverse().find((m) => typeof m?.content === 'string' && m.content.trim());
const clip = (s, n) => (s.length > n ? `${s.slice(0, n)}…` : s);

function conversationHtml(s) {
  const messages = Array.isArray(s.messages) ? s.messages : [];
  const last = lastWithText(messages);
  const who = s.sender_name || s.lead_contact || 'Persona sin nombre';
  const bubbles = messages.filter((m) => typeof m?.content === 'string' && m.content.trim()).slice(-20).map((m) => {
    const label = m.role === 'user' ? 'Cliente' : m.sent_by === 'owner' ? 'Tú' : 'Bot';
    return `<div class="msg ${m.role === 'user' ? 'u' : 'a'}"><b>${label}</b> <span>${esc(fmtDate(m.timestamp))}</span><p>${esc(clip(m.content, 800))}</p></div>`;
  }).join('');
  return `<details class="conv"><summary><span class="ch">${esc(channelOfSession(s.session_id))}</span> <b>${esc(who)}</b>${s.escalated ? ' <span class="tag">Derivada a humano</span>' : ''}<span class="when">${esc(fmtDate(s.updated_at))}</span><em>${esc(clip(last?.content || '', 90))}</em></summary>${s.escalated && s.escalation_reason ? `<p class="why">Motivo: ${esc(s.escalation_reason)}</p>` : ''}${bubbles || '<p class="empty">Sin mensajes guardados.</p>'}</details>`;
}

export function renderPanel({ cliente, sessions, drafts, panelToken = '', now = new Date() }) {
  const rows = dailyStats(sessions).slice(-STATS_DAYS).reverse();
  const total = (key) => rows.reduce((a, r) => a + r[key], 0);
  const statRows = rows.map((r) => `<tr><td>${esc(r.fecha)}</td><td>${r.conversaciones_nuevas}</td><td>${r.mensajes_de_personas}</td><td>${r.respuestas_del_bot}</td><td>${r.respuestas_del_dueno}</td><td>${r.conversaciones_nuevas_derivadas_a_humano}</td></tr>`).join('');
  const draftsHtml = drafts.length
    ? `<ul class="drafts">${drafts.map((d) => `<li><b>${esc(d.channel)}</b> · se envía solo hacia las ${esc(fmtDate(d.send_after))}<p>${esc(clip(d.reply || '', 300))}</p></li>`).join('')}</ul>`
    : '<p class="empty">No hay respuestas esperando aprobación.</p>';
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><link rel="icon" href="/favicon.ico?v=3" sizes="48x48"><link rel="apple-touch-icon" href="/icon-192.png?v=3"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>${esc(cliente.nombre)} · Atiéndeme la Pyme</title>
<style>
body{font-family:system-ui,sans-serif;background:#121214;color:#EDEDE8;margin:0;padding:24px;line-height:1.5}
main{max-width:860px;margin:0 auto}h1{margin:0 0 4px}h2{margin:32px 0 10px;font-size:18px}
.sub,.empty,.when,.msg span{color:#9a9a94;font-size:13px}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.card{border:1px solid #2a2a2a;padding:12px}.card b{display:block;font-size:26px}
table{width:100%;border-collapse:collapse;font-size:14px}th,td{text-align:right;padding:6px 8px;border-bottom:1px solid #222}th:first-child,td:first-child{text-align:left}
.conv{border:1px solid #2a2a2a;margin-bottom:8px;padding:10px}summary{cursor:pointer}summary em{display:block;color:#9a9a94;font-style:normal;font-size:13px;margin-top:2px}
.ch{font-size:12px;border:1px solid #444;padding:1px 6px;margin-right:4px}.tag{font-size:12px;color:#F08A52;border:1px solid #F08A52;padding:1px 6px;margin-left:6px}.when{float:right}
.msg{margin:10px 0;padding:8px 10px;border-left:3px solid #444}.msg.a{border-color:#6ec1a0}.msg p{margin:4px 0 0;white-space:pre-wrap}.why{color:#F08A52;font-size:14px}
.drafts li{margin-bottom:10px}.drafts p{margin:4px 0;color:#cfcfc8}
</style></head><body><main>
<h1>${esc(cliente.nombre)}</h1>
<p class="sub">Panel de solo lectura · actualizado ${esc(fmtDate(now.toISOString()))} (hora de Chile). Es tu link personal: no lo compartas.</p>
<h2>Últimos ${STATS_DAYS} días</h2>
<div class="cards"><div class="card"><b>${total('conversaciones_nuevas')}</b>conversaciones nuevas</div><div class="card"><b>${total('mensajes_de_personas')}</b>mensajes de personas</div><div class="card"><b>${total('respuestas_del_bot')}</b>respuestas del bot</div><div class="card"><b>${total('conversaciones_nuevas_derivadas_a_humano')}</b>derivadas a humano</div></div>
${rows.length ? `<table style="margin-top:14px"><thead><tr><th>Día</th><th>Nuevas</th><th>Personas</th><th>Bot</th><th>Tú</th><th>Derivadas</th></tr></thead><tbody>${statRows}</tbody></table>` : '<p class="empty">Todavía no hay conversaciones guardadas.</p>'}
<h2>Respuestas esperando aprobación</h2>${draftsHtml}
<h2>Conversaciones recientes</h2>${panelToken ? `<p><a href="/panel/${esc(encodeURIComponent(panelToken))}/leads.csv" style="color:#6ec1a0">Descargar contactos y conversaciones (CSV)</a></p>` : ''}${sessions.length ? sessions.slice(0, 50).map(conversationHtml).join('') : '<p class="empty">Todavía no hay conversaciones con tus cuentas conectadas.</p>'}
</main></body></html>`;
}

/** GET /panel/<token> */
export async function onRequestGetPanel({ request, env }) {
  const token = decodeURIComponent(new URL(request.url).pathname.split('/')[2] || '');
  const panel = await verifyPanel(env, token);
  if (!panel) return notFound();
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY) return new Response('Supabase no configurado', { status: 503, headers: NO_STORE });
  const { cliente } = panel;
  const quota = await checkRateLimit(`panel:${cliente.id}`, env.RATE_LIMIT_KV, 60, 3600);
  if (!quota.allowed) return new Response('Demasiadas visitas seguidas. Intenta en un rato.', { status: 429, headers: NO_STORE });
  try {
    const prefixes = await sessionPrefixes(env, cliente.id);
    const [sessions, drafts] = await Promise.all([
      loadSessions(env, prefixes),
      getJson(env, `borradores?cliente_id=eq.${encodeURIComponent(cliente.id)}&status=eq.pending&select=channel,reply,send_after&order=send_after.asc&limit=20`).catch(() => [])
    ]);
    return new Response(renderPanel({ cliente, sessions, drafts, panelToken: token }), { headers: { 'Content-Type': 'text/html; charset=utf-8', ...NO_STORE } });
  } catch (err) {
    console.error('Panel cliente error:', err.message);
    return new Response('No se pudo leer tu panel. Intenta de nuevo en un rato.', { status: 502, headers: NO_STORE });
  }
}

const csvCell = (v) => {
  let t = String(v ?? '').replace(/[\r\n]+/g, ' ').trim();
  // Una celda que empieza con = + - @ se podría ejecutar como fórmula al abrir el CSV en una planilla.
  if (/^[=+\-@\t]/.test(t)) t = `'${t}`;
  return `"${t.replace(/"/g, '""')}"`;
};

export function leadsCsv(sessions) {
  const cols = ['ultimo_mensaje_fecha', 'canal', 'nombre', 'contacto', 'derivada_a_humano', 'motivo_derivacion', 'ultimo_mensaje_de_la_persona'];
  const rows = sessions.map((s) => {
    const messages = Array.isArray(s.messages) ? s.messages : [];
    const lastUser = [...messages].reverse().find((m) => m?.role === 'user' && typeof m.content === 'string' && m.content.trim());
    return [fmtDate(s.updated_at), channelOfSession(s.session_id), s.sender_name || '', s.lead_contact || '', s.escalated ? 'sí' : 'no', s.escalation_reason || '', clip(lastUser?.content || '', 300)].map(csvCell).join(',');
  });
  return '\ufeff' + [cols.join(','), ...rows].join('\r\n') + '\r\n';
}

/** GET /panel/<token>/leads.csv */
export async function onRequestGetPanelLeads({ request, env }) {
  const token = decodeURIComponent(new URL(request.url).pathname.split('/')[2] || '');
  const panel = await verifyPanel(env, token);
  if (!panel) return notFound();
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY) return new Response('Supabase no configurado', { status: 503, headers: NO_STORE });
  const quota = await checkRateLimit(`panel:${panel.cliente.id}`, env.RATE_LIMIT_KV, 60, 3600);
  if (!quota.allowed) return new Response('Demasiadas visitas seguidas. Intenta en un rato.', { status: 429, headers: NO_STORE });
  try {
    const sessions = await loadSessions(env, await sessionPrefixes(env, panel.cliente.id));
    return new Response(leadsCsv(sessions), { headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="contactos-y-conversaciones.csv"',
      ...NO_STORE
    } });
  } catch (err) {
    console.error('Panel leads error:', err.message);
    return new Response('No se pudo leer tu panel. Intenta de nuevo en un rato.', { status: 502, headers: NO_STORE });
  }
}
