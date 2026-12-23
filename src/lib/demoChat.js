// src/lib/demoChat.js
// Conversación con el bot de un negocio de ejemplo (lib/demo-businesses.js),
// común a la demo web (api/demo.js) y a la demo por WhatsApp (api/whatsapp.js).
//
// Límites: cada respuesta es una llamada a Claude (Haiku, unos pocos pesos) y,
// por WhatsApp, mensajes de Meta. Por eso hay tope por persona y un tope
// global diario para todas las demos juntas.

import { callClaude } from './anthropic.js';
import { withAiDisclosure } from './dominga-prompt.js';
import { splitReply } from './chatSessions.js';
import { checkRateLimit } from './rateLimit.js';
import { demoBot, demoWelcome, getDemoBusiness, isDemoExit, isGenericDemoRequest, parseDemoTrigger } from './demo-businesses.js';
import { contar } from './embudo.js';

export const DEMO_MAX_TURNS = 12;
export const DEMO_MAX_CHARS = 600;
/** Respuestas de demo por día, sumando la web y WhatsApp. */
export const DEMO_DAILY_GLOBAL = 1500;
/** Respuestas de demo por WhatsApp por número y día. */
export const DEMO_WHATSAPP_DAILY_PER_NUMBER = 40;
const WHATSAPP_DEMO_TTL_SECONDS = 24 * 60 * 60;

export const DEMO_LIMIT_REPLY = 'Por hoy se acabaron los mensajes de prueba de la demo. Puedes agendar una llamada de 20 minutos con el equipo y te mostramos el asistente con la información de tu negocio.';

/**
 * Deja solo turnos user/assistant con texto, recortados, los últimos
 * DEMO_MAX_TURNS. Devuelve null si el último no es de la persona.
 */
export function cleanDemoTurns(messages) {
  const turns = (Array.isArray(messages) ? messages : [])
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, DEMO_MAX_CHARS) }))
    .slice(-DEMO_MAX_TURNS);
  if (!turns.length || turns[turns.length - 1].role !== 'user') return null;
  return turns;
}

/** ¿Quedan respuestas de demo hoy (todas las demos juntas)? */
export async function allowDemoToday(env, now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  const r = await checkRateLimit(`demo:global:${day}`, env.RATE_LIMIT_KV, DEMO_DAILY_GLOBAL, 86400);
  return r.allowed;
}

/**
 * Respuesta del bot de ejemplo. `turns` ya limpios (cleanDemoTurns).
 * El aviso de IA se decide con todo el historial, como en un cliente real.
 * @returns {Promise<{reply: string, bubbles: string[], options: string[]}>}
 */
export async function demoReply(env, key, channel, turns, now = Date.now()) {
  const bot = demoBot(key, channel);
  if (!bot) throw new Error(`demo desconocida: ${key}`);
  // La API de Claude parte con un mensaje de la persona.
  const first = turns.findIndex((t) => t.role === 'user');
  const raw = await callClaude(turns.slice(first), bot.systemPrompt, { env });
  const reply = withAiDisclosure(raw, turns.slice(0, -1), now, bot.disclosureLine);
  const { bubbles, options } = splitReply(reply);
  return { reply, bubbles, options };
}

const exitReply = () => ({
  bubbles: [
    'Listo, terminó la demo. Volviste con Dominga, la asistente de IA de Atiéndeme la Pyme.',
    '¿Te gustaría tener algo así en tu negocio? Te cuento planes y precios, o agendamos una llamada de 20 minutos con el equipo.'
  ],
  options: ['Ver planes', 'Agendar demo', 'Otra demo']
});

const demoMenu = () => ({
  bubbles: ['¿De qué rubro quieres probar la demo? Escribe, por ejemplo, "demo peluquería", "demo dental" o "demo veterinaria". También hay centro médico, estética, kinesiología, nutrición, podología, fonoaudiología, psicología, spa y pilates.'],
  options: []
});

/**
 * Demo por el WhatsApp de Atiéndeme la Pyme (el número propio, sin cliente).
 * La conversación de la demo vive en KV 24 horas y no se mezcla con la de
 * Dominga. Devuelve null si el mensaje no es de la demo (responde Dominga) o
 * { kind, key, userText, botText } con lo que se respondió, para dejarlo
 * anotado en la conversación de Dominga.
 */
export async function handleWhatsappDemo({ env, phoneNumberId, from, text, send, now = new Date() }) {
  const kv = env.RATE_LIMIT_KV;
  if (!kv || !text) return null;
  const stateKey = `wa-demo:${phoneNumberId}:${from}`;

  // "Otra demo" (botón de salida) o "Quiero probar una demo" sin rubro muestran los rubros.
  if (/^\s*otra demo\s*[.!?]*\s*$/i.test(text) || isGenericDemoRequest(text)) {
    const parts = demoMenu();
    await send(parts);
    return { kind: 'menu', key: null, userText: text, botText: parts.bubbles.join('\n\n') };
  }

  const triggerKey = parseDemoTrigger(text);
  if (triggerKey) {
    const welcome = demoWelcome(triggerKey);
    const botText = welcome.bubbles.join('\n\n');
    await kv.put(stateKey, JSON.stringify({ key: triggerKey, turns: [{ role: 'assistant', content: botText }] }), { expirationTtl: WHATSAPP_DEMO_TTL_SECONDS });
    await send(welcome);
    await contar(env, 'demo_wa_inicio', now);
    return { kind: 'start', key: triggerKey, userText: text, botText };
  }

  let state = null;
  try { state = await kv.get(stateKey, 'json'); } catch { state = null; }
  if (!state || !getDemoBusiness(state.key)) return null;

  if (isDemoExit(text)) {
    await kv.delete(stateKey);
    const parts = exitReply();
    await send(parts);
    return { kind: 'exit', key: state.key, userText: text, botText: parts.bubbles.join('\n\n') };
  }

  const perNumber = await checkRateLimit(`wa-demo-n:${from}`, kv, DEMO_WHATSAPP_DAILY_PER_NUMBER, 86400);
  if (!perNumber.allowed || !(await allowDemoToday(env, now))) {
    await kv.delete(stateKey);
    const parts = { bubbles: [DEMO_LIMIT_REPLY, 'Volviste con Dominga, la asistente de IA de Atiéndeme la Pyme.'], options: ['Agendar demo', 'Ver planes'] };
    await send(parts);
    return { kind: 'limit', key: state.key, userText: text, botText: parts.bubbles.join('\n\n') };
  }

  const turns = cleanDemoTurns([...(state.turns || []), { role: 'user', content: text }]);
  let result;
  try {
    result = await demoReply(env, state.key, 'whatsapp', turns, now.getTime());
  } catch (err) {
    console.error('Demo WhatsApp:', err.message);
    await send({ bubbles: ['Tuve un problema técnico con la demo. Intenta de nuevo en un momento, o escribe SALIR para volver con Dominga.'], options: [] });
    return { kind: 'error', key: state.key, userText: text, botText: null };
  }
  const nextTurns = [...turns, { role: 'assistant', content: result.reply.slice(0, 2000) }].slice(-DEMO_MAX_TURNS);
  await kv.put(stateKey, JSON.stringify({ key: state.key, turns: nextTurns }), { expirationTtl: WHATSAPP_DEMO_TTL_SECONDS });
  await send({ bubbles: result.bubbles, options: result.options });
  return { kind: 'reply', key: state.key, userText: text, botText: result.reply };
}
