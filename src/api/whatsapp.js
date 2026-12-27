/**
 * WhatsApp Cloud API Webhook Handler (Meta directo, sin ManyChat)
 * Verifica el webhook de Meta (GET) y procesa mensajes reales (POST).
 *
 * Requiere estos secrets en el Worker (wrangler secret put ...):
 * - WHATSAPP_VERIFY_TOKEN: string propio, se configura también en el
 *   panel de Meta (Webhooks > Verify Token) al conectar el endpoint.
 * - WHATSAPP_ACCESS_TOKEN: token del usuario del sistema (sin caducidad)
 *   para los números sin fila en whatsapp_connections (el número propio).
 *   El phone_number_id llega en cada webhook.
 *
 * El flujo de respuesta (historial, bot, Claude, guardar, avisar) es común con
 * Instagram/Messenger: ver lib/chatSessions.js.
 */

import { limitRequest, checkRateLimit } from '../lib/rateLimit.js';
import { getConnectionByPhoneNumberId } from '../lib/whatsappConnections.js';
import { verifyMetaSignature } from '../lib/metaSignature.js';
import { alreadyProcessed } from '../lib/dedup.js';
import { appendChatMessages, joinReply, replyToMessage } from '../lib/chatSessions.js';
import { handleWhatsappDemo } from '../lib/demoChat.js';
import { chunkBubbles, sendPaced } from '../lib/chatPacing.js';
import { isOwnerActive, markOwnerActive, rememberBotMessage, wasSentByBot } from '../lib/ownerActive.js';
import { transcribeWhatsappAudio, VOICE_PREFIX, MAX_VOICE_NOTES_PER_DAY } from '../lib/voiceNotes.js';
import { handleStatus } from '../lib/whatsappStatus.js';

import { GRAPH_API_VERSION } from '../lib/graphApi.js';

// Mensajes que el bot todavía no sabe leer. En vez de dejar a la persona sin
// respuesta, se le pide que lo escriba (ver handleUnsupportedMedia). Stickers,
// reacciones y demás tipos se siguen ignorando.
const UNSUPPORTED_MEDIA_LABELS = {
  audio: (message) => (message.audio?.voice ? 'nota de voz' : 'audio'),
  image: () => 'imagen',
  video: () => 'video',
  document: () => 'documento',
  location: () => 'ubicación'
};
// Una sola respuesta de este tipo por persona cada minuto (si manda cinco
// fotos seguidas no se le contesta cinco veces).
const MEDIA_REPLY_COOLDOWN_SECONDS = 60;

// Los IDs de WhatsApp (wa_id) son números de teléfono en formato E.164 sin "+".
function isSafeWhatsappId(id) {
  return typeof id === 'string' && /^[0-9]{7,15}$/.test(id);
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  const mode = url.searchParams.get('hub.mode');
  const verifyToken = url.searchParams.get('hub.verify_token');
  const challenge = url.searchParams.get('hub.challenge');

  if (mode === 'subscribe' && env.WHATSAPP_VERIFY_TOKEN && verifyToken === env.WHATSAPP_VERIFY_TOKEN) {
    return new Response(challenge);
  }

  return new Response('Forbidden', { status: 403 });
}

export async function onRequestPost(context) {
  const { request, env, ctx } = context;

  // Sin firma válida de Meta (X-Hub-Signature-256) se descarta el POST:
  // si no, cualquiera que conozca la URL podría hacer gastar Claude y
  // mandar WhatsApps desde el número del negocio.
  const rawBody = await request.text();
  if (!(await verifyMetaSignature(request, rawBody, [env.META_APP_SECRET, env.INSTAGRAM_APP_SECRET]))) {
    console.warn('WhatsApp webhook: firma X-Hub-Signature-256 inválida o ausente, se rechaza');
    return new Response('Forbidden', { status: 403 });
  }

  // Meta espera 200 rápido; si no, reintenta la entrega (y el cliente recibe
  // la respuesta dos veces). Claude + Supabase + envío siguen en segundo plano.
  const processing = processEntries(rawBody, context);
  if (ctx && typeof ctx.waitUntil === 'function') {
    ctx.waitUntil(processing);
  } else {
    await processing;
  }
  return new Response('EVENT_RECEIVED', { status: 200 });
}

async function processEntries(rawBody, context) {
  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return;
  }

  for (const entry of body.entry || []) {
    for (const change of entry.changes || []) {
      const value = change.value || {};
      const phoneNumberId = value.metadata?.phone_number_id;
      // El nombre de perfil de WhatsApp viaja junto a los mensajes en
      // value.contacts (no hace falta llamada aparte a la Graph API).
      // WhatsApp no expone foto de perfil vía API, así que sender_avatar_url
      // queda siempre null para este canal.
      const contactName = value.contacts?.[0]?.profile?.name || null;

      // Coexistencia: el dueño escribió desde la app WhatsApp Business.
      if (change.field === 'smb_message_echoes') {
        for (const echo of value.message_echoes || []) {
          try {
            await handleOwnerEcho(echo, phoneNumberId, context);
          } catch (err) {
            console.error('WhatsApp echo error:', err.message);
          }
        }
        continue;
      }

      // Estado de los mensajes del bot (entregado, fallido, cobro): ver whatsappStatus.js.
      for (const status of value.statuses || []) {
        try {
          await handleStatus(status, phoneNumberId, context.env);
        } catch (err) {
          console.error('WhatsApp status error:', err.message);
        }
      }

      for (const message of value.messages || []) {
        try {
          await handleMessage(message, phoneNumberId, contactName, context);
        } catch (err) {
          console.error('WhatsApp webhook message error:', err.message);
        }
      }
    }
  }
}

async function handleOwnerEcho(echo, phoneNumberId, { env }) {
  const customer = echo.to;
  if (!isSafeWhatsappId(customer) || !phoneNumberId) return;
  if (await wasSentByBot(env.RATE_LIMIT_KV, echo.id)) return;
  await markOwnerActive(env.RATE_LIMIT_KV, phoneNumberId, customer);
  // Queda en la conversación para que se vea en el panel.
  if (echo.type === 'text' && echo.text?.body) {
    await appendChatMessages(env, `whatsapp_${phoneNumberId}_${customer}`, [
      { role: 'assistant', content: echo.text.body, timestamp: new Date().toISOString(), sent_by: 'owner' }
    ]);
  }
}

async function handleMessage(message, phoneNumberId, contactName, context) {
  const { env } = context;
  // Solo Claude responde a texto; imagen, audio, ubicación, etc. reciben un
  // aviso fijo (handleUnsupportedMedia) y el resto de los tipos se ignora.
  // Un botón de respuesta rápida llega como interactive.button_reply: su id es
  // el texto completo de la opción (el título puede ir acortado; los botones
  // antiguos tienen id "opt_N" y se usa el título). Una fila de lista
  // (list_reply) trae el texto en el id. Se responden como si la persona
  // hubiera escrito ese texto.
  const button = message.interactive?.button_reply;
  const userText = message.type === 'text'
    ? message.text?.body
    : message.type === 'interactive'
      ? (button && (/^opt_\d+$/.test(button.id || '') ? button.title : button.id || button.title))
        || message.interactive?.list_reply?.id
      : null;
  if (!userText) {
    // Nota de voz: se transcribe y sigue como un mensaje de texto. Si no se
    // puede, cae en el aviso fijo de abajo.
    if (message.type === 'audio' && await handleVoiceNote(message, phoneNumberId, contactName, context)) return;
    if (UNSUPPORTED_MEDIA_LABELS[message.type]) {
      await handleUnsupportedMedia(message, phoneNumberId, contactName, context);
    }
    return;
  }

  const from = message.from;
  if (!isSafeWhatsappId(from) || !phoneNumberId) return;
  if (await alreadyProcessed(message.id, env.RATE_LIMIT_KV)) return;

  const rlCheck = await limitRequest(env, `whatsapp:${from}`, {
    kv: { maxRequests: 30, windowSeconds: 60, maxBurstRequests: 5, burstWindowSeconds: 5 }
  });
  if (!rlCheck.allowed) return;

  // Busca la conexión de este número (cliente conectado vía Embedded
  // Signup, ver whatsapp-connect.js); si no hay ninguna, usa el token del
  // número propio (WHATSAPP_ACCESS_TOKEN, usuario del sistema).
  // Si el dueño está respondiendo desde su celular, el bot no se mete.
  if (await isOwnerActive(env.RATE_LIMIT_KV, phoneNumberId, from)) {
    // El mensaje igual queda guardado para que el dueño lo vea en el panel.
    await appendChatMessages(env, `whatsapp_${phoneNumberId}_${from}`, [
      { role: 'user', content: userText, timestamp: new Date().toISOString() }
    ], { lead_contact: from, ...(contactName ? { sender_name: contactName } : {}) });
    return;
  }

  const connection = await getConnectionByPhoneNumberId(phoneNumberId, env);
  const accessToken = connection?.access_token || env.WHATSAPP_ACCESS_TOKEN;
  if (!accessToken) {
    console.error(`WhatsApp: sin token para phone_number_id ${phoneNumberId}, se ignora el mensaje`);
    return;
  }

  await enqueueText(message.id, phoneNumberId, from, contactName, userText, accessToken, context);
}

// "Visto" y "escribiendo…" de inmediato, mientras se espera a que termine de escribir,
// y el texto va al buffer que junta los mensajes seguidos antes de responder.
async function enqueueText(messageId, phoneNumberId, from, contactName, text, accessToken, context) {
  const { env } = context;
  await sendTypingIndicator(messageId, phoneNumberId, accessToken);

  const job = { channel: 'whatsapp', phoneNumberId, from, contactName, messageId, text };
  if (env.MESSAGE_BUFFER) {
    // Junta los mensajes seguidos antes de responder (durable-objects/MessageBuffer.js),
    // igual que en Instagram/Messenger.
    const buffer = env.MESSAGE_BUFFER.get(env.MESSAGE_BUFFER.idFromName(`whatsapp_${phoneNumberId}_${from}`));
    await buffer.fetch('https://buffer/', { method: 'POST', body: JSON.stringify(job) });
  } else {
    await respondToWhatsapp(env, job, text, context);
  }
}

/**
 * Nota de voz: la transcribe (Workers AI) y la trata como texto. Devuelve true si
 * quedó atendida y false si hay que usar el aviso fijo (sin transcripción
 * disponible, dueño atendiendo, audio muy largo o sin voz, tope diario).
 * Con el dueño atendiendo no se gasta una transcripción: va al aviso, que solo
 * deja la nota anotada.
 */
async function handleVoiceNote(message, phoneNumberId, contactName, context) {
  const { env } = context;
  const from = message.from;
  if (!env.AI || !isSafeWhatsappId(from) || !phoneNumberId) return false;
  if (await isOwnerActive(env.RATE_LIMIT_KV, phoneNumberId, from)) return false;

  const connection = await getConnectionByPhoneNumberId(phoneNumberId, env);
  const accessToken = connection?.access_token || env.WHATSAPP_ACCESS_TOKEN;
  if (!accessToken) return false;

  if (await alreadyProcessed(message.id, env.RATE_LIMIT_KV)) return true;
  const rlCheck = await limitRequest(env, `whatsapp:${from}`, {
    kv: { maxRequests: 30, windowSeconds: 60, maxBurstRequests: 5, burstWindowSeconds: 5 }
  });
  if (!rlCheck.allowed) return true;

  const quota = await checkRateLimit(`voice:${from}`, env.RATE_LIMIT_KV, MAX_VOICE_NOTES_PER_DAY, 24 * 60 * 60);
  const transcript = quota.allowed ? await transcribeWhatsappAudio(env, message.audio?.id, accessToken) : null;
  if (!transcript) {
    // Ya se contó como procesado y dentro del límite: solo falta el aviso.
    await handleUnsupportedMedia(message, phoneNumberId, contactName, context, { gated: true });
    return true;
  }
  await enqueueText(message.id, phoneNumberId, from, contactName, `${VOICE_PREFIX} ${transcript}`, accessToken, context);
  return true;
}

/**
 * La persona mandó algo que el bot no lee (nota de voz, imagen, documento…).
 * Queda anotado en la conversación (para que el dueño lo vea en el panel) y,
 * si el dueño no está atendiendo, se le pide que lo escriba. El aviso se
 * identifica como IA y no promete nada que el bot no haga.
 */
async function handleUnsupportedMedia(message, phoneNumberId, contactName, context, { gated = false } = {}) {
  const { env } = context;
  const from = message.from;
  if (!isSafeWhatsappId(from) || !phoneNumberId) return;
  // `gated`: quien llama ya pasó el control de duplicados y de frecuencia.
  if (!gated) {
    if (await alreadyProcessed(message.id, env.RATE_LIMIT_KV)) return;
    const rlCheck = await limitRequest(env, `whatsapp:${from}`, {
      kv: { maxRequests: 30, windowSeconds: 60, maxBurstRequests: 5, burstWindowSeconds: 5 }
    });
    if (!rlCheck.allowed) return;
  }

  const label = UNSUPPORTED_MEDIA_LABELS[message.type](message);
  const sessionId = `whatsapp_${phoneNumberId}_${from}`;
  const fields = { lead_contact: from, ...(contactName ? { sender_name: contactName } : {}) };
  const placeholder = { role: 'user', content: `[Mensaje no textual: ${label}]`, timestamp: new Date().toISOString() };
  const save = async (messages) => {
    try {
      await appendChatMessages(env, sessionId, messages, fields);
    } catch (err) {
      console.error('WhatsApp media: error guardando la conversación:', err.message);
    }
  };

  const kv = env.RATE_LIMIT_KV;
  const coolKey = `wamedia:${phoneNumberId}:${from}`;
  let reply = null;
  if (!(await isOwnerActive(kv, phoneNumberId, from))) {
    let cooling = false;
    try { cooling = Boolean(kv && await kv.get(coolKey)); } catch { /* KV caído: se responde igual */ }
    if (!cooling) {
      const connection = await getConnectionByPhoneNumberId(phoneNumberId, env);
      const accessToken = connection?.access_token || env.WHATSAPP_ACCESS_TOKEN;
      if (accessToken) {
        const text = `Recibí tu ${label}, pero como asistente de IA por ahora solo puedo leer mensajes escritos. ¿Me cuentas por texto en qué te puedo ayudar? 🙏`;
        if (await postToWhatsapp({ messaging_product: 'whatsapp', to: from, type: 'text', text: { body: text } }, phoneNumberId, accessToken, kv)) {
          reply = { role: 'assistant', content: text, timestamp: new Date().toISOString() };
          try { if (kv) await kv.put(coolKey, '1', { expirationTtl: MEDIA_REPLY_COOLDOWN_SECONDS }); } catch { /* sin cooldown */ }
        }
      } else {
        console.error(`WhatsApp: sin token para phone_number_id ${phoneNumberId}, no se avisa del ${label}`);
      }
    }
  }
  await save(reply ? [placeholder, reply] : [placeholder]);
}

/**
 * Responde a una persona por WhatsApp. `text` puede juntar varios mensajes
 * seguidos (MessageBuffer). Lo llama el buffer o, sin él, handleMessage.
 */
export async function respondToWhatsapp(env, { phoneNumberId, from, contactName, messageId }, text, context = { env }) {
  const sessionId = `whatsapp_${phoneNumberId}_${from}`;
  // El dueño pudo responder desde el celular mientras se esperaba.
  if (await isOwnerActive(env.RATE_LIMIT_KV, phoneNumberId, from)) {
    await appendChatMessages(env, sessionId, [
      { role: 'user', content: text, timestamp: new Date().toISOString() }
    ], { lead_contact: from, ...(contactName ? { sender_name: contactName } : {}) });
    return;
  }

  const connection = await getConnectionByPhoneNumberId(phoneNumberId, env);
  const accessToken = connection?.access_token || env.WHATSAPP_ACCESS_TOKEN;
  if (!accessToken) {
    console.error(`WhatsApp: sin token para phone_number_id ${phoneNumberId}, se ignora el mensaje`);
    return;
  }
  // "Escribiendo…" dura hasta 25 s: se renueva mientras Claude piensa.
  if (messageId) await sendTypingIndicator(messageId, phoneNumberId, accessToken);

  // Con WHATSAPP_RICH_REPLIES=1 (wrangler.toml): un mensaje por globo y botones de
  // respuesta rápida. Sin ella, un solo mensaje con "Opciones: …" como texto.
  const send = (parts) => env.WHATSAPP_RICH_REPLIES === '1'
    ? sendRich(from, parts, phoneNumberId, accessToken, env.RATE_LIMIT_KV, messageId)
    : sendMessage(from, joinReply(parts), phoneNumberId, accessToken, env.RATE_LIMIT_KV);

  // Número propio (sin conexión de cliente): "demo peluquería" abre la demo de
  // un negocio de ejemplo (lib/demoChat.js). La conversación de la demo no va
  // al historial de Dominga; solo se anota que empezó y que terminó.
  if (!connection) {
    const demo = await handleWhatsappDemo({ env, phoneNumberId, from, text, send });
    if (demo) {
      if (demo.kind !== 'reply' && demo.kind !== 'error' && demo.botText) {
        await appendChatMessages(env, sessionId, [
          { role: 'user', content: text, timestamp: new Date().toISOString() },
          { role: 'assistant', content: demo.botText, timestamp: new Date().toISOString() }
        ], { lead_contact: from, ...(contactName ? { sender_name: contactName } : {}) })
          .catch((err) => console.error('Demo WhatsApp, no se anotó en la conversación:', err.message));
      }
      return;
    }
  }

  await replyToMessage({
    // Namespace por número de negocio: un mismo cliente final puede
    // escribirle a más de un negocio conectado, y no deben mezclarse
    // el historial ni el contexto entre bots distintos.
    sessionId,
    userMessage: text,
    connection,
    channel: 'WhatsApp',
    leadContact: from,
    notifyContact: `+${from}`,
    senderName: contactName,
    send,
    draftTarget: { kind: 'whatsapp', accountId: phoneNumberId, recipient: from },
    context
  });
}

/**
 * Mensaje de plantilla aprobada por Meta (sirve fuera de la ventana de 24 h,
 * como el recordatorio del día antes). Solo se envía desde un número
 * conectado: nunca con el token propio, para que un negocio no escriba desde
 * el número de Atiéndeme la Pyme. `params` llena {{1}}, {{2}}… del cuerpo.
 */
export async function sendTemplateToWhatsapp(env, phoneNumberId, to, { name, language = 'es', params = [] }, connection = null) {
  const conn = connection || await getConnectionByPhoneNumberId(phoneNumberId, env);
  if (!conn?.access_token) return false;
  return postToWhatsapp({
    messaging_product: 'whatsapp',
    to,
    type: 'template',
    template: {
      name,
      language: { code: language },
      ...(params.length && { components: [{ type: 'body', parameters: params.map((text) => ({ type: 'text', text: String(text) })) }] })
    }
  }, phoneNumberId, conn.access_token, env.RATE_LIMIT_KV);
}

/** Envío de un borrador aprobado (o vencido): texto simple, con el token de la conexión. */
export async function sendTextToWhatsapp(env, phoneNumberId, to, text) {
  const connection = await getConnectionByPhoneNumberId(phoneNumberId, env);
  const accessToken = connection?.access_token || env.WHATSAPP_ACCESS_TOKEN;
  return postToWhatsapp({ messaging_product: 'whatsapp', to, type: 'text', text: { body: text } }, phoneNumberId, accessToken, env.RATE_LIMIT_KV);
}

// Marca el mensaje como leído y muestra "escribiendo…" (se apaga solo al
// responder o a los 25 s). Si falla no importa: la respuesta se envía igual.
export async function sendTypingIndicator(messageId, phoneNumberId, accessToken) {
  if (!messageId) return;
  try {
    const res = await fetch(`https://graph.facebook.com/${GRAPH_API_VERSION}/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({ messaging_product: 'whatsapp', status: 'read', message_id: messageId, typing_indicator: { type: 'text' } })
    });
    if (!res.ok) console.error('WhatsApp typing indicator:', (await res.text()).slice(0, 200));
  } catch (err) {
    console.error('WhatsApp typing indicator:', err.message);
  }
}

// Botones de respuesta rápida de WhatsApp (globos bajo el mensaje): máx. 3,
// título de hasta 20 caracteres, cuerpo de hasta 1024. Si una opción no cabe,
// el botón la muestra acortada y su id lleva el texto completo, que es lo que
// vuelve como button_reply.id al tocarlo.
const BUTTON_TITLE_CHARS = 20;
export function shortTitle(text, max = BUTTON_TITLE_CHARS) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > 6 ? cut.slice(0, space) : cut).trimEnd()}…`;
}

export function buildInteractivePayload(to, bodyText, options) {
  return {
    messaging_product: 'whatsapp',
    to,
    type: 'interactive',
    interactive: {
      type: 'button',
      body: { text: bodyText.slice(0, 1024) },
      action: {
        buttons: options.map((text) => ({ type: 'reply', reply: { id: text.slice(0, 256), title: shortTitle(text) } }))
      }
    }
  };
}

// Un mensaje por globo; las opciones van como botones en el último. Entre
// globos, un momento de "escribiendo…" para que se lea como una conversación
// (igual que Instagram/Messenger).
async function sendRich(to, { bubbles, options, longOptions, elapsedMs = 0 }, phoneNumberId, accessToken, kv, messageId = null) {
  // splitReply dejó las opciones largas como texto en el último globo: en
  // WhatsApp se cambian por botones (acortados).
  if (longOptions?.length) {
    bubbles = bubbles.length > 1 ? bubbles.slice(0, -1) : ['¿Cuál prefieres?'];
    options = longOptions;
  }
  // Sin messageId no hay "escribiendo…" que mostrar: se envía sin pausas.
  const pace = messageId ? { elapsedMs } : { elapsedMs: Infinity, wait: async () => {} };
  bubbles = chunkBubbles(bubbles);
  return sendPaced(bubbles, async (bubble, i) => {
    const last = i === bubbles.length - 1;
    const payload = last && options.length
      ? buildInteractivePayload(to, bubble, options)
      : { messaging_product: 'whatsapp', to, type: 'text', text: { body: bubble } };
    return postToWhatsapp(payload, phoneNumberId, accessToken, kv);
  }, () => messageId ? sendTypingIndicator(messageId, phoneNumberId, accessToken) : Promise.resolve(), pace);
}

async function sendMessage(to, messageText, phoneNumberId, accessToken, kv) {
  return postToWhatsapp(
    { messaging_product: 'whatsapp', to, type: 'text', text: { body: messageText } },
    phoneNumberId, accessToken, kv
  );
}

async function postToWhatsapp(payload, phoneNumberId, accessToken, kv) {
  if (!phoneNumberId || !accessToken) {
    console.error('WhatsApp send skipped: falta phoneNumberId o accessToken');
    return false;
  }

  try {
    const response = await fetch(`https://graph.facebook.com/${GRAPH_API_VERSION}/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('WhatsApp API error:', err);
      return false;
    }
    const data = await response.json().catch(() => null);
    await rememberBotMessage(kv, data?.messages?.[0]?.id);
    return true;
  } catch (error) {
    console.error('Error sending WhatsApp message:', error.message);
    return false;
  }
}
