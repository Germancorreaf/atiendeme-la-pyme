// src/api/widget.js
// Chat web de cada cliente, para incrustar en SU sitio con una línea:
//   <script src="https://atiendemelapyme.cl/widget/<token>.js" defer></script>
// El token es el id del cliente firmado con el alcance "widget:" (ver
// lib/clientInvite.js). Responde el bot del cliente (bot_prompt, nombre y
// agenda) con el mismo flujo que WhatsApp/Instagram/Messenger
// (replyToMessage): divulgación de IA forzada, escalamiento, agenda y
// guardado en chat_sessions con session_id "web_<id del cliente>_<visitante>",
// que el panel del cliente ya muestra como "Chat web".
//
// A diferencia de /api/chat, el historial no lo manda el navegador: se lee
// de Supabase. Así un visitante no puede inventarle respuestas al bot.

import { widgetLook } from '../lib/widgetLook.js';
import { verifyWidget } from '../lib/clientInvite.js';
import { replyToMessage, appendChatMessages, loadSession } from '../lib/chatSessions.js';
import { isOwnerActive } from '../lib/ownerActive.js';
import { limitRequest } from '../lib/rateLimit.js';
import { validateSessionId, ValidationError } from '../lib/validator.js';
import { extractLeadContact } from './chat.js';
import { reportInBackground } from '../lib/alerts.js';

const MAX_MESSAGE_CHARS = 2000;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400'
};

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...CORS, ...extra }
  });
}

/** Prefijo de session_id de las conversaciones del chat web de un cliente. */
export function widgetSessionPrefix(clienteId) {
  return `web_${String(clienteId).replace(/-/g, '')}_`;
}

/** Clave de "dueño activo" del chat web (igual que ownerScopeFor en lib/ownerReply.js). */
const ownerScope = (clienteId) => `web_${String(clienteId).replace(/-/g, '')}`;

/** El cliente tiene un bot propio (sin bot_prompt el chat no se activa). */
function hasBot(cliente) {
  return typeof cliente?.bot_prompt === 'string' && cliente.bot_prompt.trim() !== '';
}

export function onRequestOptionsWidget() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function onRequestPostWidgetChat({ request, env, ctx, token }) {
  const verified = await verifyWidget(env, token);
  if (!verified || !hasBot(verified.cliente)) {
    return json({ error: 'Este chat no está disponible.' }, 404);
  }
  const { cliente } = verified;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'JSON inválido' }, 400);
  }
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!message || message.length > MAX_MESSAGE_CHARS) {
    return json({ error: `El mensaje debe tener entre 1 y ${MAX_MESSAGE_CHARS} caracteres.` }, 400);
  }
  let visitor;
  try {
    visitor = validateSessionId(body?.sessionId);
  } catch (err) {
    if (err instanceof ValidationError) return json({ error: 'sessionId inválido' }, 400);
    throw err;
  }

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown-ip';
  const rl = await limitRequest(env, `widget:${cliente.id}:${ip}`, {
    kv: { maxRequests: 20, windowSeconds: 60, maxBurstRequests: 4, burstWindowSeconds: 5 }
  });
  if (!rl.allowed) {
    return json({ error: 'Demasiados mensajes seguidos. Espera unos segundos.' }, 429, { 'Retry-After': String(rl.retryAfter) });
  }

  const lead = extractLeadContact([{ role: 'user', content: message }]);
  const sessionId = widgetSessionPrefix(cliente.id) + visitor;
  // El dueño tomó la conversación desde su panel: la asistente no responde y
  // el mensaje queda guardado para que él lo vea.
  if (await isOwnerActive(env.RATE_LIMIT_KV, ownerScope(cliente.id), visitor)) {
    try {
      await appendChatMessages(env, sessionId, [{ role: 'user', content: message, timestamp: new Date().toISOString() }], lead?.contact ? { lead_contact: lead.contact } : {});
    } catch (err) {
      console.error('[WIDGET] No se pudo guardar el mensaje:', err.message);
      return json({ error: 'No pude enviar tu mensaje. Intenta de nuevo en un momento.' }, 500);
    }
    return json({ bubbles: [], options: [], humano: true });
  }
  let parts = null;
  try {
    await replyToMessage({
      sessionId,
      userMessage: message,
      connection: { cliente_id: cliente.id },
      channel: 'Chat web',
      // undefined no se escribe: no borra un contacto que dejó antes.
      leadContact: lead?.contact,
      notifyContact: lead?.contact || null,
      send: async (p) => { parts = p; },
      context: { request, env, ctx }
    });
  } catch (err) {
    console.error('[WIDGET] Error respondiendo:', err.message);
    await reportInBackground(ctx, env, 'chat_web', err.message, { context: `Chat web · ${cliente.nombre || cliente.id}` });
    return json({ error: 'No pude responder ahora. Intenta de nuevo en un momento.' }, 500);
  }
  if (!parts) return json({ error: 'No pude responder ahora. Intenta de nuevo en un momento.' }, 500);
  return json({ bubbles: parts.bubbles, options: parts.options || [] });
}

/**
 * GET /api/widget/<token>/mensajes?sessionId=<visitante>&desde=<ISO>
 * Mensajes que el dueño escribió desde su panel después de `desde`. El widget
 * lo consulta cada pocos segundos mientras está abierto.
 */
export async function onRequestGetWidgetMessages({ request, env, token }) {
  const verified = await verifyWidget(env, token);
  if (!verified || !hasBot(verified.cliente)) return json({ error: 'Este chat no está disponible.' }, 404);
  const url = new URL(request.url);
  let visitor;
  try {
    visitor = validateSessionId(url.searchParams.get('sessionId'));
  } catch (err) {
    if (err instanceof ValidationError) return json({ error: 'sessionId inválido' }, 400);
    throw err;
  }
  const since = Date.parse(url.searchParams.get('desde') || '') || 0;
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown-ip';
  const rl = await limitRequest(env, `widgetpoll:${verified.cliente.id}:${ip}`, {
    native: [], kv: { maxRequests: 40, windowSeconds: 60, maxBurstRequests: 6, burstWindowSeconds: 5 }
  });
  if (!rl.allowed) return json({ mensajes: [] }, 429, { 'Retry-After': String(rl.retryAfter) });
  try {
    const session = await loadSession(widgetSessionPrefix(verified.cliente.id) + visitor, env);
    const mensajes = (session?.messages || [])
      .filter((m) => m?.sent_by === 'owner' && typeof m.content === 'string' && Date.parse(m.timestamp || '') > since)
      .slice(-20)
      .map((m) => ({ texto: m.content, hora: m.timestamp }));
    return json({ mensajes });
  } catch (err) {
    console.error('[WIDGET] Error leyendo mensajes:', err.message);
    return json({ mensajes: [] }, 502);
  }
}

export async function onRequestGetWidgetScript({ request, env, token }) {
  const verified = await verifyWidget(env, token);
  if (!verified || !hasBot(verified.cliente)) {
    return new Response('/* Atiéndeme la Pyme: este chat no está disponible. */', {
      status: 404,
      headers: { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store', ...CORS }
    });
  }
  const origin = new URL(request.url).origin;
  const config = {
    endpoint: `${origin}/api/widget/${encodeURIComponent(token)}/chat`,
    messagesEndpoint: `${origin}/api/widget/${encodeURIComponent(token)}/mensajes`,
    storageKey: `atp_w_${verified.cliente.id.slice(0, 8)}`,
    ...widgetLook(verified.cliente)
  };
  return new Response(widgetScript(config), {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      // Cambios de nombre, apariencia o desactivación se ven en minutos.
      'Cache-Control': 'public, max-age=300',
      ...CORS
    }
  });
}

/**
 * Script que se ejecuta en el sitio del cliente. Todo vive dentro de un
 * shadow DOM: los estilos del sitio no lo desarman y los nuestros no tocan
 * el sitio. Solo usa textContent para mostrar texto (nada de innerHTML con
 * lo que responde el bot).
 */
export function widgetScript(config) {
  // JSON en un <script> externo: no hay riesgo de cerrar etiquetas, pero se
  // escapa "<" igual por si alguien lo pega inline.
  const cfg = JSON.stringify(config).replace(/</g, '\\u003c');
  // Solo ASCII: el sitio del cliente puede no estar en UTF-8 y un "Clínica"
  // se vería "ClÃnica". Todo lo no ASCII va dentro de strings, como \uXXXX.
  return asciiOnly(`(function () {
  if (window.__atpWidget) return;
  window.__atpWidget = true;
  var CFG = ${cfg};
  var host = document.createElement('div');
  host.id = 'atp-widget';
  var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
  root.innerHTML = '<style>'
    + ':host{all:initial}'
    + '.btn,.panel{--c:' + CFG.color + ';--t:' + CFG.textColor + '}'
    + '.btn{position:fixed;right:20px;bottom:20px;z-index:2147483646;width:58px;height:58px;border-radius:50%;border:0;background:var(--c);color:var(--t);box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer;display:flex;align-items:center;justify-content:center}'
    + '.btn:focus-visible,.send:focus-visible,.opt:focus-visible,.close:focus-visible{outline:3px solid #E8A33D;outline-offset:2px}'
    + '.panel{position:fixed;right:20px;bottom:90px;z-index:2147483647;width:360px;max-width:calc(100vw - 24px);height:520px;max-height:calc(100vh - 110px);background:#fff;color:#111;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.25);display:none;flex-direction:column;overflow:hidden;font:15px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}'
    + '.panel.open{display:flex}'
    + '.head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 14px;background:var(--c);color:var(--t)}'
    + '.head b{font-size:15px}.head small{display:block;font-size:12px;opacity:.8}'
    + '.close{background:none;border:0;color:inherit;font-size:22px;line-height:1;cursor:pointer;padding:4px 8px}'
    + '.msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px;background:#f5f5f4}'
    + '.m{max-width:85%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}'
    + '.bot{align-self:flex-start;background:#fff;border:1px solid #e5e5e3}'
    + '.me{align-self:flex-end;background:var(--c);color:var(--t)}'
    + '.owner{align-self:flex-start;background:#e8f4ec;border:1px solid #cfe6d7}.owner small{display:block;font-size:11px;color:#3d6b4f;margin-bottom:2px}'
    + '.note{align-self:center;font-size:12px;color:#6b6b6b;text-align:center}'
    + '.dot{position:absolute;top:4px;right:4px;width:12px;height:12px;border-radius:50%;background:#E8A33D;border:2px solid #fff;display:none}.btn.unread .dot{display:block}'
    + '.typing{display:flex;align-items:center;gap:5px;padding:13px 14px}.typing i{width:7px;height:7px;border-radius:50%;background:#8a8a8a;animation:p 1.2s ease-in-out infinite}.typing i:nth-child(2){animation-delay:.16s}.typing i:nth-child(3){animation-delay:.32s}@keyframes p{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-4px);opacity:1}}@media (prefers-reduced-motion:reduce){.typing i{animation:none;opacity:.7}}'
    + '.opts{display:flex;flex-wrap:wrap;gap:6px}'
    + '.opt{border:1px solid var(--c);background:#fff;color:#111;border-radius:999px;padding:6px 12px;font:inherit;font-size:14px;cursor:pointer}'
    + '.row{display:flex;gap:8px;padding:10px;border-top:1px solid #e5e5e3;background:#fff}'
    + '.in{flex:1;min-width:0;border:1px solid #d4d4d2;border-radius:10px;padding:10px;font:inherit;color:#111;background:#fff}'
    + '.send{border:0;border-radius:10px;background:var(--c);color:var(--t);padding:0 14px;font:inherit;font-weight:600;cursor:pointer}'
    + '.send:disabled{opacity:.5;cursor:default}'
    + '.foot{font-size:11px;text-align:center;color:#6b6b6b;padding:0 10px 8px;background:#fff}'
    + '@media (max-width:480px){.panel{right:12px;left:12px;width:auto;bottom:84px}.btn{right:14px;bottom:14px}}'
    + (CFG.side === 'left' ? '.btn{right:auto;left:20px}.panel{right:auto;left:20px}@media (max-width:480px){.btn{left:14px}.panel{left:12px;right:12px}}' : '')
    + '</style>'
    + '<button class="btn" type="button" aria-label="Abrir chat" aria-expanded="false"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span class="dot"></span></button>'
    + '<div class="panel" role="dialog" aria-label="Chat">'
    + '<div class="head"><div><b class="name"></b><small>Asistente de IA</small></div><button class="close" type="button" aria-label="Cerrar chat">×</button></div>'
    + '<div class="msgs" aria-live="polite"></div>'
    + '<div class="row"><input class="in" type="text" maxlength="2000" aria-label="Escribe tu mensaje" placeholder="Escribe tu mensaje…"><button class="send" type="button">Enviar</button></div>'
    + '<div class="foot">Respuestas generadas por IA</div>'
    + '</div>';
  var $ = function (s) { return root.querySelector(s); };
  var btn = $('.btn'), panel = $('.panel'), msgs = $('.msgs'), input = $('.in'), send = $('.send');
  $('.name').textContent = CFG.name;

  function newId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
  }
  var sid;
  try { sid = localStorage.getItem(CFG.storageKey); if (!sid) { sid = newId(); localStorage.setItem(CFG.storageKey, sid); } }
  catch (e) { sid = newId(); }

  function bubble(text, who) {
    var d = document.createElement('div');
    d.className = 'm ' + who;
    d.textContent = text;
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
    return d;
  }
  function options(list) {
    if (!list || !list.length) return;
    var wrap = document.createElement('div');
    wrap.className = 'opts';
    list.forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'opt'; b.textContent = o;
      b.addEventListener('click', function () { wrap.remove(); ask(o); });
      wrap.appendChild(b);
    });
    msgs.appendChild(wrap);
    msgs.scrollTop = msgs.scrollHeight;
  }

  // Mensajes del dueño escritos desde su panel (no son de la asistente de IA).
  var SEEN = CFG.storageKey + '_visto', CHATTED = CFG.storageKey + '_hablo';
  function store(k, v) { try { if (v == null) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  if (!store(SEEN)) store(SEEN, new Date().toISOString());
  var humanNoted = false;
  function ownerBubble(text) {
    var d = document.createElement('div');
    d.className = 'm owner';
    var who = document.createElement('small'); who.textContent = 'Equipo de ' + CFG.name;
    d.appendChild(who); d.appendChild(document.createTextNode(text));
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
  }
  function note(text) { var d = bubble(text, 'note'); d.className = 'note'; }

  /* Ritmo de conversación: globo de tres puntos, pausa según el largo y un globo a la vez.
     Sigue siendo un asistente de IA (lo dice el encabezado); esto solo evita que la respuesta aparezca de golpe. */
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduce ? Math.min(ms, 1500) : ms); }); }
  /* Lo que tardaría una persona en escribirlo, un poco más rápido (~240 palabras por minuto). */
  function pause(t) { return Math.min(8000, 500 + String(t).length * 50) + Math.random() * 300; }
  /* Los bloques largos salen en mensajes de ~140 caracteres, cortados donde termina una oraci\u00f3n. */
  function chunk(list) {
    var out = [];
    list.forEach(function (part) {
      var cur = '';
      String(part).split(' ').forEach(function (w) {
        var next = cur ? cur + ' ' + w : w;
        if (cur && next.length > 140 && /[.!?:]$/.test(cur)) { out.push(cur); cur = w; } else cur = next;
      });
      if (cur) out.push(cur);
    });
    return out.length > 6 ? out.slice(0, 5).concat([out.slice(5).join(' ')]) : out;
  }
  function typingBubble() {
    var d = bubble('', 'bot typing');
    d.setAttribute('role', 'status');
    d.setAttribute('aria-label', 'El asistente est\u00e1 escribiendo');
    for (var k = 0; k < 3; k++) d.appendChild(document.createElement('i'));
    return d;
  }
  function deliver(list, elapsed) {
    list = chunk(list);
    var delays = list.map(function (b, i) { var t = pause(b); return i === 0 ? t - Math.min(elapsed * 0.3, t * 0.4) : t * 0.9; });
    var total = delays.reduce(function (x, y) { return x + y; }, 0), scale = total > 18000 ? 18000 / total : 1;
    var p = Promise.resolve();
    list.forEach(function (b, i) {
      p = p.then(function () {
        var t = typingBubble();
        return wait(delays[i] * scale).then(function () { t.remove(); bubble(b, 'bot'); });
      });
    });
    return p;
  }
  var polling = false;
  function poll() {
    if (polling || document.hidden || !store(CHATTED)) return;
    polling = true;
    fetch(CFG.messagesEndpoint + '?sessionId=' + encodeURIComponent(sid) + '&desde=' + encodeURIComponent(store(SEEN) || ''))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var list = (d && d.mensajes) || [];
        if (!list.length) return;
        if (!panel.classList.contains('open')) { btn.classList.add('unread'); return; }
        list.forEach(function (m) { ownerBubble(m.texto); });
        store(SEEN, list[list.length - 1].hora);
      })
      .catch(function () {})
      .then(function () { polling = false; });
  }
  setInterval(function () { if (panel.classList.contains('open')) poll(); }, 5000);
  setInterval(function () { if (!panel.classList.contains('open')) poll(); }, 30000);

  var busy = false, greeted = false;
  function ask(text) {
    text = String(text || '').trim();
    if (!text || busy) return;
    busy = true; send.disabled = true;
    root.querySelectorAll('.opts').forEach(function (n) { n.remove(); });
    bubble(text, 'me');
    store(CHATTED, '1');
    var t0 = Date.now(), typing = null;
    var typingTimer = setTimeout(function () { typing = typingBubble(); }, 700);
    function stopTyping() { clearTimeout(typingTimer); if (typing) { typing.remove(); typing = null; } }
    fetch(CFG.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, sessionId: sid })
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        stopTyping();
        if (!res.ok) { bubble((res.d && res.d.error) || 'No pude responder ahora. Intenta de nuevo en un momento.', 'bot'); return; }
        return deliver(res.d.bubbles || [], Date.now() - t0).then(function () {
          options(res.d.options);
          if (res.d.humano && !humanNoted) { humanNoted = true; note('Te est\u00e1 atendiendo una persona del equipo de ' + CFG.name + '.'); }
        });
      })
      .catch(function () { stopTyping(); bubble('No pude conectarme. Revisa tu conexión e intenta de nuevo.', 'bot'); })
      .then(function () { busy = false; send.disabled = false; input.focus(); });
  }

  function open() {
    panel.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    if (!greeted) {
      greeted = true;
      deliver(CFG.greetings, 6000);
    }
    btn.classList.remove('unread');
    poll();
    setTimeout(function () { input.focus(); }, 50);
  }
  function close() { panel.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  btn.addEventListener('click', function () { panel.classList.contains('open') ? close() : open(); });
  $('.close').addEventListener('click', close);
  root.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  function submit() { if (busy) return; var t = input.value; input.value = ''; ask(t); }
  send.addEventListener('click', submit);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });

  (document.body || document.documentElement).appendChild(host);
})();
`);
}

function asciiOnly(js) {
  return js.replace(/[\u0080-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
}
