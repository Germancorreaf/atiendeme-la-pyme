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

import { verifyWidget } from '../lib/clientInvite.js';
import { replyToMessage } from '../lib/chatSessions.js';
import { limitRequest } from '../lib/rateLimit.js';
import { validateSessionId, ValidationError } from '../lib/validator.js';
import { extractLeadContact } from './chat.js';

const MAX_MESSAGE_CHARS = 2000;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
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
  let parts = null;
  try {
    await replyToMessage({
      sessionId: widgetSessionPrefix(cliente.id) + visitor,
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
    return json({ error: 'No pude responder ahora. Intenta de nuevo en un momento.' }, 500);
  }
  if (!parts) return json({ error: 'No pude responder ahora. Intenta de nuevo en un momento.' }, 500);
  return json({ bubbles: parts.bubbles, options: parts.options || [] });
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
    storageKey: `atp_w_${verified.cliente.id.slice(0, 8)}`,
    name: verified.cliente.nombre || 'nuestro equipo'
  };
  return new Response(widgetScript(config), {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      // Cambios de nombre o desactivación se ven en minutos.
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
    + '.btn{position:fixed;right:20px;bottom:20px;z-index:2147483646;width:58px;height:58px;border-radius:50%;border:0;background:#111;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer;display:flex;align-items:center;justify-content:center}'
    + '.btn:focus-visible,.send:focus-visible,.opt:focus-visible,.close:focus-visible{outline:3px solid #E8A33D;outline-offset:2px}'
    + '.panel{position:fixed;right:20px;bottom:90px;z-index:2147483647;width:360px;max-width:calc(100vw - 24px);height:520px;max-height:calc(100vh - 110px);background:#fff;color:#111;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.25);display:none;flex-direction:column;overflow:hidden;font:15px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}'
    + '.panel.open{display:flex}'
    + '.head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 14px;background:#111;color:#fff}'
    + '.head b{font-size:15px}.head small{display:block;font-size:12px;opacity:.8}'
    + '.close{background:none;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:4px 8px}'
    + '.msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px;background:#f5f5f4}'
    + '.m{max-width:85%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}'
    + '.bot{align-self:flex-start;background:#fff;border:1px solid #e5e5e3}'
    + '.me{align-self:flex-end;background:#111;color:#fff}'
    + '.typing{opacity:.6;font-style:italic}'
    + '.opts{display:flex;flex-wrap:wrap;gap:6px}'
    + '.opt{border:1px solid #111;background:#fff;color:#111;border-radius:999px;padding:6px 12px;font:inherit;font-size:14px;cursor:pointer}'
    + '.row{display:flex;gap:8px;padding:10px;border-top:1px solid #e5e5e3;background:#fff}'
    + '.in{flex:1;min-width:0;border:1px solid #d4d4d2;border-radius:10px;padding:10px;font:inherit;color:#111;background:#fff}'
    + '.send{border:0;border-radius:10px;background:#111;color:#fff;padding:0 14px;font:inherit;font-weight:600;cursor:pointer}'
    + '.send:disabled{opacity:.5;cursor:default}'
    + '.foot{font-size:11px;text-align:center;color:#6b6b6b;padding:0 10px 8px;background:#fff}'
    + '@media (max-width:480px){.panel{right:12px;left:12px;width:auto;bottom:84px}.btn{right:14px;bottom:14px}}'
    + '</style>'
    + '<button class="btn" type="button" aria-label="Abrir chat" aria-expanded="false"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></button>'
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

  var busy = false, greeted = false;
  function ask(text) {
    text = String(text || '').trim();
    if (!text || busy) return;
    busy = true; send.disabled = true;
    root.querySelectorAll('.opts').forEach(function (n) { n.remove(); });
    bubble(text, 'me');
    var typing = bubble('escribiendo…', 'bot typing');
    fetch(CFG.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, sessionId: sid })
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        typing.remove();
        if (!res.ok) { bubble((res.d && res.d.error) || 'No pude responder ahora. Intenta de nuevo en un momento.', 'bot'); return; }
        (res.d.bubbles || []).forEach(function (b) { bubble(b, 'bot'); });
        options(res.d.options);
      })
      .catch(function () { typing.remove(); bubble('No pude conectarme. Revisa tu conexión e intenta de nuevo.', 'bot'); })
      .then(function () { busy = false; send.disabled = false; input.focus(); });
  }

  function open() {
    panel.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    if (!greeted) {
      greeted = true;
      bubble('Hola, soy la asistente de IA de ' + CFG.name + '. ¿En qué te puedo ayudar?', 'bot');
    }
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
