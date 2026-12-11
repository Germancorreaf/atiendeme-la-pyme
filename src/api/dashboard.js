// src/api/dashboard.js
// Panel del dueño dentro de SU sitio web (no en atiendemelapyme.cl). En una
// página privada de su sitio (clientes.panel_url) se pega una línea:
//   <script src="https://atiendemelapyme.cl/dashboard/<token>.js" defer></script>
// El script dibuja el login y el panel, y habla con esta API:
//   POST /api/dueno/<token>/enlace  { email }  -> manda el enlace de acceso al correo de avisos
//   POST /api/dueno/<token>/sesion  { code }   -> cambia el código del enlace por una sesión
//   GET  /api/dueno/<token>/datos   (Bearer)   -> resumen, borradores y conversaciones
//   POST /api/dueno/<token>/salir   (Bearer)   -> cierra la sesión
//   POST /api/dueno/<token>/responder  (Bearer) { id, texto } -> responde por WhatsApp/Instagram/Messenger y pausa a la asistente
//   POST /api/dueno/<token>/asistente  (Bearer) { id }        -> le devuelve la conversación a la asistente
//
// Seguridad: el token del script solo identifica al cliente (alcance
// "dashboard:"). Los datos exigen una sesión (lib/ownerAuth.js) que solo se
// obtiene abriendo el enlace que llega al correo de avisos. CORS: solo el
// origen de panel_url (https) puede llamar a la API desde un navegador.

import { verifyDashboard } from '../lib/clientInvite.js';
import { limitRequest } from '../lib/rateLimit.js';
import { sendOwnerLoginEmail } from '../lib/email.js';
import {
  LOGIN_LINK_SECONDS, emailMatches, createLoginCode, exchangeLoginCode,
  verifyOwnerSession, endOwnerSession, panelOrigin
} from '../lib/ownerAuth.js';
import { sessionPrefixes, loadSessions, getJson } from './panel.js';
import { dailyStats, channelOfSession } from '../lib/stats.js';
import { parseSessionId, windowOpen, canReply, assistantPaused, sendOwnerReply, resumeAssistant } from '../lib/ownerReply.js';

const STATS_DAYS = 14;
const MAX_CONVERSATIONS = 50;
const MAX_MESSAGES = 40;
const LINK_SENT = 'Si ese es el correo registrado para avisos, te llegó un enlace para entrar. Revisa también la carpeta de spam.';

function corsHeaders(origin) {
  return origin ? {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin'
  } : { Vary: 'Origin' };
}

function json(data, status, origin, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', ...corsHeaders(origin), ...extra }
  });
}

/**
 * Cliente del token + origen permitido. Un navegador en otro sitio recibe 403
 * (sin cabeceras CORS, así que tampoco puede leer la respuesta).
 */
async function resolve(env, request, token) {
  const verified = await verifyDashboard(env, token);
  const origin = verified ? panelOrigin(verified.cliente) : null;
  if (!verified || !origin) return { error: json({ error: 'Este panel no está disponible.' }, 404, null) };
  const reqOrigin = request.headers.get('Origin');
  if (reqOrigin && reqOrigin !== origin) return { error: json({ error: 'Origen no permitido.' }, 403, null) };
  if (!env.RATE_LIMIT_KV) return { error: json({ error: 'Panel no disponible.' }, 503, origin) };
  return { cliente: verified.cliente, origin };
}

async function readJson(request) {
  try {
    const body = await request.json();
    return body && typeof body === 'object' ? body : {};
  } catch {
    return {};
  }
}

export async function onRequestOptionsDashboard({ request, env, token }) {
  const r = await resolve(env, request, token);
  if (r.error) return new Response(null, { status: r.error.status, headers: { Vary: 'Origin' } });
  return new Response(null, { status: 204, headers: corsHeaders(r.origin) });
}

/** POST /api/dueno/<token>/enlace */
export async function onRequestPostDashboardLink({ request, env, ctx, token }) {
  const r = await resolve(env, request, token);
  if (r.error) return r.error;
  const { cliente, origin } = r;
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown-ip';
  const perIp = await limitRequest(env, `dashlink:${cliente.id}:${ip}`, { native: [], kv: { maxRequests: 5, windowSeconds: 3600, maxBurstRequests: 2, burstWindowSeconds: 60 } });
  const perClient = await limitRequest(env, `dashlink:${cliente.id}`, { native: [], kv: { maxRequests: 20, windowSeconds: 3600, maxBurstRequests: 5, burstWindowSeconds: 60 } });
  if (!perIp.allowed || !perClient.allowed) return json({ error: 'Pediste muchos enlaces seguidos. Espera un rato e intenta de nuevo.' }, 429, origin);

  const { email } = await readJson(request);
  // Misma respuesta exista o no el correo: el formulario no sirve para adivinar correos.
  if (emailMatches(cliente, email)) {
    const code = await createLoginCode(env.RATE_LIMIT_KV, cliente.id, email);
    const link = `${String(cliente.panel_url).split('#')[0]}#atp_login=${code}`;
    const send = sendOwnerLoginEmail({ to: cliente.email_avisos, businessName: cliente.nombre || 'tu negocio', link, minutes: LOGIN_LINK_SECONDS / 60 }, env);
    if (ctx?.waitUntil) ctx.waitUntil(send); else await send;
  }
  return json({ ok: true, message: LINK_SENT }, 200, origin);
}

/** POST /api/dueno/<token>/sesion */
export async function onRequestPostDashboardSession({ request, env, token }) {
  const r = await resolve(env, request, token);
  if (r.error) return r.error;
  const { cliente, origin } = r;
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown-ip';
  const rl = await limitRequest(env, `dashsess:${cliente.id}:${ip}`, { native: [], kv: { maxRequests: 10, windowSeconds: 3600, maxBurstRequests: 3, burstWindowSeconds: 60 } });
  if (!rl.allowed) return json({ error: 'Demasiados intentos. Espera un rato.' }, 429, origin);
  const { code } = await readJson(request);
  const session = await exchangeLoginCode(env.RATE_LIMIT_KV, cliente.id, typeof code === 'string' ? code : '');
  if (!session) return json({ error: 'El enlace ya se usó o venció. Pide uno nuevo.' }, 401, origin);
  return json({ session }, 200, origin);
}

/** POST /api/dueno/<token>/salir */
export async function onRequestPostDashboardLogout({ request, env, token }) {
  const r = await resolve(env, request, token);
  if (r.error) return r.error;
  await endOwnerSession(env.RATE_LIMIT_KV, request);
  return json({ ok: true }, 200, r.origin);
}

const lastText = (messages) => [...messages].reverse().find((m) => typeof m?.content === 'string' && m.content.trim());

/** Lo que ve el dueño de una conversación (sin datos internos). */
export function conversationView(s, { now = Date.now(), paused = false } = {}) {
  const messages = (Array.isArray(s.messages) ? s.messages : []).filter((m) => typeof m?.content === 'string' && m.content.trim());
  return {
    id: s.session_id,
    canal: channelOfSession(s.session_id),
    nombre: s.sender_name || '',
    contacto: s.lead_contact || '',
    derivada: Boolean(s.escalated),
    motivo: s.escalated ? s.escalation_reason || '' : '',
    actualizada: s.updated_at || '',
    ultimo: (lastText(messages)?.content || '').slice(0, 140),
    // Responder desde el panel: canales de Meta y dentro de las 24 h.
    se_puede_responder: canReply(s.session_id, s.messages, now),
    pausada: Boolean(paused),
    mensajes: messages.slice(-MAX_MESSAGES).map((m) => ({
      de: m.role === 'user' ? 'cliente' : m.sent_by === 'owner' ? 'tu' : 'asistente',
      texto: m.content.slice(0, 2000),
      hora: m.timestamp || ''
    }))
  };
}

/** GET /api/dueno/<token>/datos */
export async function onRequestGetDashboardData({ request, env, token }) {
  const r = await resolve(env, request, token);
  if (r.error) return r.error;
  const { cliente, origin } = r;
  if (!(await verifyOwnerSession(env.RATE_LIMIT_KV, request, cliente))) return json({ error: 'Tu sesión terminó. Vuelve a entrar.' }, 401, origin);
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY) return json({ error: 'Panel no disponible.' }, 503, origin);
  const rl = await limitRequest(env, `dashdata:${cliente.id}`, { native: [], kv: { maxRequests: 240, windowSeconds: 3600, maxBurstRequests: 10, burstWindowSeconds: 10 } });
  if (!rl.allowed) return json({ error: 'Demasiadas actualizaciones seguidas. Espera un momento.' }, 429, origin);
  try {
    const prefixes = await sessionPrefixes(env, cliente.id);
    const [sessions, drafts] = await Promise.all([
      loadSessions(env, prefixes),
      getJson(env, `borradores?cliente_id=eq.${encodeURIComponent(cliente.id)}&status=eq.pending&select=channel,reply,send_after&order=send_after.asc&limit=20`).catch(() => [])
    ]);
    const dias = dailyStats(sessions).slice(-STATS_DAYS).reverse();
    const sum = (k) => dias.reduce((a, d) => a + d[k], 0);
    return json({
      negocio: cliente.nombre || '',
      actualizado: new Date().toISOString(),
      resumen: {
        conversaciones: sum('conversaciones_nuevas'),
        mensajes: sum('mensajes_de_personas'),
        respuestas_asistente: sum('respuestas_del_bot'),
        respuestas_tuyas: sum('respuestas_del_dueno'),
        derivadas: sum('conversaciones_nuevas_derivadas_a_humano')
      },
      dias,
      borradores: drafts.map((d) => ({ canal: d.channel, respuesta: String(d.reply || '').slice(0, 600), envio: d.send_after })),
      conversaciones: await Promise.all(sessions.slice(0, MAX_CONVERSATIONS).map(async (s) => {
        // Solo se consulta la pausa donde importa (ventana abierta): ahorra lecturas de KV.
        const parsed = parseSessionId(s.session_id);
        const paused = parsed && (parsed.channel === 'web' || windowOpen(s.messages)) ? await assistantPaused(env, parsed) : false;
        return conversationView(s, { paused });
      }))
    }, 200, origin);
  } catch (err) {
    console.error('Panel dueño error:', err.message);
    return json({ error: 'No se pudo leer tu panel. Intenta de nuevo en un rato.' }, 502, origin);
  }
}

/** Sesión del dueño + conversación que pertenece a SU negocio. */
async function ownerConversation(env, request, token) {
  const r = await resolve(env, request, token);
  if (r.error) return r;
  const { cliente, origin } = r;
  if (!(await verifyOwnerSession(env.RATE_LIMIT_KV, request, cliente))) return { error: json({ error: 'Tu sesión terminó. Vuelve a entrar.' }, 401, origin) };
  const rl = await limitRequest(env, `dashact:${cliente.id}`, { native: [], kv: { maxRequests: 60, windowSeconds: 600, maxBurstRequests: 5, burstWindowSeconds: 5 } });
  if (!rl.allowed) return { error: json({ error: 'Vas muy rápido. Espera unos segundos.' }, 429, origin) };
  const body = await readJson(request);
  const id = typeof body.id === 'string' ? body.id : '';
  const prefixes = await sessionPrefixes(env, cliente.id);
  if (!parseSessionId(id) || !prefixes.some((p) => id.startsWith(p))) return { error: json({ error: 'No encontré esa conversación.' }, 404, origin) };
  const rows = await getJson(env, `chat_sessions?session_id=eq.${encodeURIComponent(id)}&select=session_id,messages&limit=1`);
  if (!rows.length) return { error: json({ error: 'No encontré esa conversación.' }, 404, origin) };
  return { cliente, origin, body, session: rows[0] };
}

/** POST /api/dueno/<token>/responder */
export async function onRequestPostDashboardReply({ request, env, token }) {
  const r = await ownerConversation(env, request, token).catch((err) => ({ fail: err }));
  if (r.error) return r.error;
  if (r.fail) { console.error('Panel dueño responder error:', r.fail.message); return json({ error: 'No se pudo enviar. Intenta de nuevo.' }, 502, null); }
  const result = await sendOwnerReply(env, r.session, typeof r.body.texto === 'string' ? r.body.texto : '');
  if (!result.ok) return json({ error: result.error }, result.status, r.origin);
  return json({ ok: true, pausada: true }, 200, r.origin);
}

/** POST /api/dueno/<token>/asistente */
export async function onRequestPostDashboardResume({ request, env, token }) {
  const r = await ownerConversation(env, request, token).catch((err) => ({ fail: err }));
  if (r.error) return r.error;
  if (r.fail) { console.error('Panel dueño asistente error:', r.fail.message); return json({ error: 'No se pudo cambiar. Intenta de nuevo.' }, 502, null); }
  await resumeAssistant(env, r.session.session_id);
  return json({ ok: true, pausada: false }, 200, r.origin);
}

/** GET /dashboard/<token>.js */
export async function onRequestGetDashboardScript({ request, env, token }) {
  const verified = await verifyDashboard(env, token);
  if (!verified || !panelOrigin(verified.cliente)) {
    return new Response('/* Atiéndeme la Pyme: este panel no está disponible. */', {
      status: 404, headers: { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }
  const config = {
    api: `${new URL(request.url).origin}/api/dueno/${encodeURIComponent(token)}`,
    storageKey: `atp_d_${verified.cliente.id.slice(0, 8)}`,
    name: verified.cliente.nombre || 'tu negocio'
  };
  return new Response(dashboardScript(config), {
    headers: { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'X-Robots-Tag': 'noindex' }
  });
}

/**
 * Script que corre en la página privada del sitio del cliente. Se dibuja en un
 * shadow DOM (los estilos del sitio no lo desarman) y solo usa textContent
 * para mostrar lo que escriben las personas: nada de innerHTML con datos.
 */
export function dashboardScript(config) {
  const cfg = JSON.stringify(config).replace(/</g, '\\u003c');
  return asciiOnly(`(function () {
  var C = ${cfg};
  if (window.__atpDashboard) return; window.__atpDashboard = true;
  var POLL_MS = 15000;
  var host = document.getElementById('atp-panel');
  if (!host) {
    host = document.createElement('div'); host.id = 'atp-panel';
    var me = document.currentScript;
    if (me && me.parentNode) me.parentNode.insertBefore(host, me.nextSibling); else document.body.appendChild(host);
  }
  var root = host.attachShadow({ mode: 'open' });
  var style = document.createElement('style');
  style.textContent = ':host{all:initial;display:block;font-family:system-ui,-apple-system,sans-serif;color:#1d1d1b}' +
    '.w{max-width:900px;margin:0 auto;padding:16px;line-height:1.45}h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:24px 0 8px}' +
    '.sub{color:#6b6b66;font-size:13px}.err{color:#b3261e;font-size:14px}.ok{color:#1f7a4d;font-size:14px}' +
    'input{font:inherit;padding:10px;border:1px solid #c9c9c4;border-radius:8px;width:100%;box-sizing:border-box}' +
    'button{font:inherit;padding:10px 14px;border:0;border-radius:8px;background:#1d1d1b;color:#fff;cursor:pointer}button.l{background:none;color:#1d1d1b;text-decoration:underline;padding:0}' +
    'form{display:grid;gap:10px;max-width:380px}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}' +
    '.card{border:1px solid #e3e3de;border-radius:10px;padding:10px}.card b{display:block;font-size:24px}' +
    '.conv{border:1px solid #e3e3de;border-radius:10px;margin-bottom:8px}.conv>button{all:unset;display:block;width:100%;box-sizing:border-box;padding:10px;cursor:pointer}' +
    '.top{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.ch{font-size:12px;border:1px solid #c9c9c4;border-radius:99px;padding:1px 8px}' +
    '.tag{font-size:12px;color:#8a4b00;background:#fff1dc;border-radius:99px;padding:1px 8px}.when{margin-left:auto;color:#6b6b66;font-size:12px}' +
    '.last{color:#6b6b66;font-size:13px;margin-top:2px}.msgs{padding:0 10px 10px}.m{margin:8px 0;padding:8px 10px;border-radius:10px;background:#f3f3ef;white-space:pre-wrap}' +
    '.m.cliente{background:#fff;border:1px solid #e3e3de}.m.tu{background:#e8f4ec}.m small{display:block;color:#6b6b66;font-size:11px;margin-bottom:2px}' +
    'textarea{font:inherit;width:100%;box-sizing:border-box;padding:10px;border:1px solid #c9c9c4;border-radius:8px;margin:6px 0}.paused{background:#fff1dc;color:#8a4b00;border-radius:8px;padding:8px 10px;font-size:14px}' +
    '.bar{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap}';
  root.appendChild(style);
  var wrap = document.createElement('div'); wrap.className = 'w'; root.appendChild(wrap);
  var open = {}, timer = null, lastData = null;

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function session() { try { return localStorage.getItem(C.storageKey); } catch (e) { return null; } }
  function setSession(v) { try { if (v) localStorage.setItem(C.storageKey, v); else localStorage.removeItem(C.storageKey); } catch (e) {} }
  function fmt(ts) { var d = new Date(ts); return isNaN(d) ? '' : d.toLocaleString('es-CL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); }
  function api(path, opts) {
    opts = opts || {}; var h = { 'Content-Type': 'application/json' }; var s = session();
    if (s) h.Authorization = 'Bearer ' + s;
    return fetch(C.api + path, { method: opts.method || 'GET', headers: h, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { status: r.status, d: d }; }); });
  }

  function showLogin(msg, cls) {
    stop(); wrap.textContent = '';
    wrap.appendChild(el('h1', null, 'Panel de ' + C.name));
    wrap.appendChild(el('p', 'sub', 'Escribe el correo donde recibes los avisos y te mandamos un enlace para entrar. No hay contrase\\u00f1a.'));
    var f = el('form'); var i = el('input'); i.type = 'email'; i.required = true; i.placeholder = 'tu@correo.cl'; i.autocomplete = 'email';
    var b = el('button', null, 'Enviarme el enlace'); b.type = 'submit'; var out = el('p', cls || 'sub', msg || '');
    f.appendChild(i); f.appendChild(b); wrap.appendChild(f); wrap.appendChild(out);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); b.disabled = true;
      api('/enlace', { method: 'POST', body: { email: i.value } }).then(function (r) {
        out.className = r.status === 200 ? 'ok' : 'err'; out.textContent = r.d.message || r.d.error || 'No se pudo enviar.';
      }).catch(function () { out.className = 'err'; out.textContent = 'No pude conectarme. Intenta de nuevo.'; })
        .then(function () { b.disabled = false; });
    });
  }

  function render(d) {
    lastData = d; wrap.textContent = '';
    var bar = el('div', 'bar'); bar.appendChild(el('h1', null, d.negocio || C.name));
    var out = el('button', 'l', 'Cerrar sesi\\u00f3n'); out.addEventListener('click', logout); bar.appendChild(out); wrap.appendChild(bar);
    wrap.appendChild(el('p', 'sub', 'Se actualiza solo cada 15 segundos. \\u00daltima vez: ' + fmt(d.actualizado)));
    wrap.appendChild(el('h2', null, '\\u00daltimos 14 d\\u00edas'));
    var cards = el('div', 'cards');
    [['conversaciones', 'conversaciones nuevas'], ['mensajes', 'mensajes de personas'], ['respuestas_asistente', 'respuestas de tu asistente'], ['derivadas', 'pidieron una persona']].forEach(function (k) {
      var c = el('div', 'card'); c.appendChild(el('b', null, String(d.resumen[k[0]] || 0))); c.appendChild(document.createTextNode(k[1])); cards.appendChild(c);
    });
    wrap.appendChild(cards);
    if (d.borradores && d.borradores.length) {
      wrap.appendChild(el('h2', null, 'Respuestas esperando aprobaci\\u00f3n'));
      d.borradores.forEach(function (b) { var p = el('div', 'm'); p.appendChild(el('small', null, b.canal + ' \\u00b7 se env\\u00eda sola hacia las ' + fmt(b.envio))); p.appendChild(document.createTextNode(b.respuesta)); wrap.appendChild(p); });
    }
    wrap.appendChild(el('h2', null, 'Conversaciones'));
    if (!d.conversaciones.length) wrap.appendChild(el('p', 'sub', 'Todav\\u00eda no hay conversaciones con tus cuentas conectadas.'));
    d.conversaciones.forEach(function (c) {
      var box = el('div', 'conv'); var head = el('button'); head.setAttribute('aria-expanded', open[c.id] ? 'true' : 'false');
      var top = el('div', 'top'); top.appendChild(el('span', 'ch', c.canal)); top.appendChild(el('b', null, c.nombre || c.contacto || 'Persona sin nombre'));
      if (c.derivada) top.appendChild(el('span', 'tag', 'Pidi\\u00f3 una persona'));
      top.appendChild(el('span', 'when', fmt(c.actualizada))); head.appendChild(top); head.appendChild(el('div', 'last', c.ultimo));
      box.appendChild(head);
      if (open[c.id]) {
        var ms = el('div', 'msgs');
        if (c.motivo) ms.appendChild(el('p', 'tag', 'Motivo: ' + c.motivo));
        if (c.contacto) ms.appendChild(el('p', 'sub', 'Contacto: ' + c.contacto));
        c.mensajes.forEach(function (m) { var b = el('div', 'm ' + m.de); b.appendChild(el('small', null, (m.de === 'cliente' ? 'Cliente' : m.de === 'tu' ? 'T\\u00fa' : 'Tu asistente de IA') + ' \\u00b7 ' + fmt(m.hora))); b.appendChild(document.createTextNode(m.texto)); ms.appendChild(b); });
        ms.appendChild(replyBox(c));
        box.appendChild(ms);
      }
      head.addEventListener('click', function () { open[c.id] = !open[c.id]; render(lastData); });
      wrap.appendChild(box);
    });
  }

  var drafts = {};
  function replyBox(c) {
    var box = el('div', 'reply');
    if (c.pausada) {
      var p = el('p', 'paused', 'Tu asistente est\\u00e1 en pausa en esta conversaci\\u00f3n porque respondiste t\\u00fa. ');
      var back = el('button', 'l', 'Devolv\\u00e9rsela a la asistente');
      back.addEventListener('click', function () { back.disabled = true; api('/asistente', { method: 'POST', body: { id: c.id } }).then(function () { load(); }); });
      p.appendChild(back); box.appendChild(p);
    }
    if (!c.se_puede_responder) {
      box.appendChild(el('p', 'sub', c.canal !== 'Web de cliente' && c.canal !== 'Chat web'
        ? 'Pasaron m\\u00e1s de 24 horas desde su \\u00faltimo mensaje: Meta no deja responder por aqu\\u00ed. Escr\\u00edbele desde tu app.'
        : 'Esta conversaci\\u00f3n todav\\u00eda no se puede responder desde el panel.'));
      return box;
    }
    var ta = el('textarea'); ta.rows = 3; ta.maxLength = 1000; ta.placeholder = 'Escribe tu respuesta. Tu asistente quedar\\u00e1 en pausa en esta conversaci\\u00f3n.'; ta.value = drafts[c.id] || '';
    ta.addEventListener('input', function () { drafts[c.id] = ta.value; });
    var send = el('button', null, c.canal === 'Chat web' ? 'Enviar al chat de tu sitio' : 'Enviar por ' + c.canal); var out = el('p', 'sub', '');
    send.addEventListener('click', function () {
      if (!ta.value.trim()) return; send.disabled = true; out.className = 'sub'; out.textContent = 'Enviando...';
      api('/responder', { method: 'POST', body: { id: c.id, texto: ta.value } }).then(function (r) {
        if (r.status === 200) { drafts[c.id] = ''; ta.value = ''; ta.blur(); load(); }
        else { out.className = 'err'; out.textContent = r.d.error || 'No se pudo enviar.'; send.disabled = false; }
      }).catch(function () { out.className = 'err'; out.textContent = 'No pude conectarme. Intenta de nuevo.'; send.disabled = false; });
    });
    box.appendChild(ta); box.appendChild(send); box.appendChild(out);
    return box;
  }

  function load() {
    return api('/datos').then(function (r) {
      if (r.status === 401) { setSession(null); showLogin(r.d.error, 'err'); return; }
      if (r.status !== 200) return;
      // No se redibuja mientras el dueño escribe: se perdería el foco.
      var a = root.activeElement;
      if (a && a.tagName === 'TEXTAREA') { lastData = r.d; return; }
      render(r.d);
    }).catch(function () {});
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function start() {
    stop(); load();
    timer = setInterval(function () { if (!document.hidden) load(); }, POLL_MS);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && timer) load(); });
  function logout() { api('/salir', { method: 'POST' }).catch(function () {}).then(function () { setSession(null); showLogin('Cerraste sesi\\u00f3n.'); }); }

  var m = /[#&]atp_login=([A-Za-z0-9_-]+)/.exec(location.hash);
  if (m) {
    history.replaceState(null, '', location.pathname + location.search);
    wrap.textContent = 'Entrando...';
    api('/sesion', { method: 'POST', body: { code: m[1] } }).then(function (r) {
      if (r.status === 200 && r.d.session) { setSession(r.d.session); start(); } else showLogin(r.d.error || 'El enlace no sirve. Pide uno nuevo.', 'err');
    }).catch(function () { showLogin('No pude conectarme. Intenta de nuevo.', 'err'); });
  } else if (session()) start(); else showLogin();
})();
`);
}

function asciiOnly(js) {
  return js.replace(/[\u0080-￿]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
}
