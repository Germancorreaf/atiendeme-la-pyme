// src/api/meta-webhook.js
// Webhook nativo de Meta para Instagram + Messenger (reemplaza a ManyChat como
// receptor/emisor de mensajes). Verifica el webhook (GET) y procesa mensajes
// reales (POST) usando las Páginas conectadas en meta_connections (ver
// meta-connect.js para el flujo que las crea).
//
// Requiere estos secrets en el Worker:
// - META_VERIFY_TOKEN: string propio, se configura también en el panel de
//   Meta (Webhooks > Verify Token) al conectar este endpoint.
// - META_APP_SECRET: App Secret de la app, para validar la firma
//   X-Hub-Signature-256 de cada request entrante.

import { limitRequest } from '../lib/rateLimit.js';
import { verifyMetaSignature } from '../lib/metaSignature.js';
import { getConnectionByPageId, getConnectionByIgId, usesInstagramToken } from '../lib/metaConnections.js';
import { alreadyProcessed } from '../lib/dedup.js';
import { appendChatMessages, replyToMessage, splitReply } from '../lib/chatSessions.js';
import { isOwnerActive, markOwnerActive, rememberBotMessage, wasSentByBot } from '../lib/ownerActive.js';
import { getCliente } from '../lib/clients.js';
import { checkRateLimit } from '../lib/rateLimit.js';
import { commentKeywords, commentMatches, commentReplyText } from '../lib/instagramComments.js';

import { GRAPH_API_VERSION } from '../lib/graphApi.js';

// Los PSID/IGSID de Meta son numéricos. Validamos formato antes de usarlos en
// cualquier query de Supabase o en el sessionId.
function isSafeMetaId(id) {
  return typeof id === 'string' && /^[0-9]{5,32}$/.test(id);
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  const mode = url.searchParams.get('hub.mode');
  const verifyToken = url.searchParams.get('hub.verify_token');
  const challenge = url.searchParams.get('hub.challenge');

  if (mode === 'subscribe' && env.META_VERIFY_TOKEN && verifyToken === env.META_VERIFY_TOKEN) {
    return new Response(challenge);
  }
  return new Response('Forbidden', { status: 403 });
}

// El flujo "Instagram API con Instagram Login" (ver meta-connect.js) firma
// los webhooks con INSTAGRAM_APP_SECRET (secret de la Instagram App ID
// 2244834902982613), NO con META_APP_SECRET (secret de la Facebook App ID)
// -- son dos apps/secrets distintos dentro del mismo panel de Meta. Probamos
// ambos para no romper si en el futuro llegan también webhooks de
// Página/Messenger firmados con META_APP_SECRET.
async function verifySignature(request, rawBody, env) {
  return verifyMetaSignature(request, rawBody, [env.INSTAGRAM_APP_SECRET, env.META_APP_SECRET]);
}

export async function onRequestPost(context) {
  const { request, env, ctx } = context;
  const rawBody = await request.text();

  if (!(await verifySignature(request, rawBody, env))) {
    return new Response('Forbidden', { status: 403 });
  }

  // Meta espera 200 rápido, si no reintenta la entrega. El procesamiento real
  // (Claude + Graph API) sigue corriendo en segundo plano.
  const processing = processEvents(rawBody, context);
  if (ctx && typeof ctx.waitUntil === 'function') {
    ctx.waitUntil(processing);
  } else {
    await processing;
  }
  return new Response('EVENT_RECEIVED', { status: 200 });
}

async function processEvents(rawBody, context) {
  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return;
  }

  const isInstagram = body.object === 'instagram';
  const entries = body.entry || [];

  for (const entry of entries) {
    const events = entry.messaging || [];
    for (const event of events) {
      try {
        await handleEvent(event, entry.id, isInstagram, context);
      } catch (err) {
        console.error('Meta webhook event error:', err.message);
      }
    }
    // Comentarios en publicaciones de Instagram (campo "comments").
    for (const change of (isInstagram ? entry.changes || [] : [])) {
      if (change?.field !== 'comments') continue;
      try {
        await handleComment(change.value || {}, entry.id, context);
      } catch (err) {
        console.error('Meta webhook comment error:', err.message);
      }
    }
  }
}

/**
 * Comentario en una publicación: si trae una palabra que el negocio eligió,
 * se le responde por mensaje privado (uno por comentario, uno por persona al
 * día) y queda en el historial, así el asistente sigue la conversación.
 */
async function handleComment(value, entryId, { env }) {
  const commentId = value.id;
  const fromId = value.from?.id;
  if (!isSafeMetaId(commentId) || !isSafeMetaId(fromId) || fromId === entryId) return;
  if (!value.text) return;

  const connection = await getConnectionByIgId(entryId, env);
  if (!connection?.cliente_id) return;
  if (fromId === connection.page_id || fromId === connection.ig_business_account_id) return;
  const cliente = await getCliente(env, connection.cliente_id);
  if (!commentMatches(value.text, commentKeywords(cliente))) return;
  if (await alreadyProcessed(`comment_${commentId}`, env.RATE_LIMIT_KV)) return;
  const quota = await checkRateLimit(`igcomment:${entryId}:${fromId}`, env.RATE_LIMIT_KV, 1, 24 * 60 * 60);
  if (!quota.allowed) return;

  const text = commentReplyText(cliente);
  const ok = await sendPrivateReply(instagramHostFor(true, connection), connection, commentId, text, env.RATE_LIMIT_KV);
  if (!ok) return;
  await appendChatMessages(env, sessionIdFor(true, entryId, fromId), [
    { role: 'user', content: `(Comentó en una publicación) ${String(value.text).slice(0, 500)}`, timestamp: new Date().toISOString() },
    { role: 'assistant', content: text, timestamp: new Date().toISOString() }
  ], { lead_contact: fromId, ...(value.from?.username ? { sender_name: `@${value.from.username}` } : {}) })
    .catch((err) => console.error('Comentario de Instagram, no se anotó en la conversación:', err.message));
}

async function sendPrivateReply(isInstagram, connection, commentId, messageText, kv) {
  try {
    const response = await fetch(messagesUrl(isInstagram, connection.page_id, connection.page_access_token), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipient: { comment_id: commentId }, message: { text: messageText } })
    });
    if (!response.ok) {
      console.error('Meta private reply error:', (await response.text()).slice(0, 300));
      return false;
    }
    const data = await response.json().catch(() => null);
    await rememberBotMessage(kv, data?.message_id);
    return true;
  } catch (err) {
    console.error('Meta private reply error:', err.message);
    return false;
  }
}

async function handleEvent(event, entryId, isInstagram, context) {
  const { env } = context;
  // Mensaje que salió desde la cuenta del negocio: o lo mandó el dueño a mano
  // (Dominga se calla) o lo mandó el propio bot (se ignora).
  if (event.message?.is_echo) {
    await handleOwnerEcho(event, entryId, isInstagram, context);
    return;
  }
  if (!event.message || !event.message.text) return;
  if (await alreadyProcessed(event.message.mid, env.RATE_LIMIT_KV)) return;

  const senderId = event.sender?.id;
  if (!isSafeMetaId(senderId)) return;

  const connection = await connectionFor(isInstagram, entryId, env);
  if (!connection) {
    console.error(`Meta webhook: sin conexión guardada para entry ${entryId} (instagram=${isInstagram})`);
    return;
  }

  // Separado por negocio (Página / cuenta de Instagram), igual que WhatsApp:
  // una persona que le escribe a dos clientes no debe mezclar historiales.
  const sessionId = sessionIdFor(isInstagram, entryId, senderId);

  // Si el dueño está respondiendo a mano, el bot no se mete; el mensaje igual
  // queda guardado para que el dueño lo vea en el panel.
  if (await isOwnerActive(env.RATE_LIMIT_KV, ownerScope(isInstagram, entryId), senderId)) {
    await appendChatMessages(env, sessionId, [
      { role: 'user', content: event.message.text, timestamp: new Date().toISOString() }
    ], { lead_contact: senderId });
    return;
  }

  const rlCheck = await limitRequest(env, sessionId, {
    kv: { maxRequests: 30, windowSeconds: 60, maxBurstRequests: 5, burstWindowSeconds: 5 }
  });
  if (!rlCheck.allowed) return;

  // "Visto" y "escribiendo…" de inmediato, mientras se espera a que termine de escribir.
  const host = instagramHostFor(isInstagram, connection);
  await sendSenderAction(host, connection, senderId, 'mark_seen');
  await sendSenderAction(host, connection, senderId, 'typing_on');

  const job = { isInstagram, entryId, senderId, text: event.message.text };
  if (env.MESSAGE_BUFFER) {
    // Junta los mensajes seguidos antes de responder (durable-objects/MessageBuffer.js).
    const buffer = env.MESSAGE_BUFFER.get(env.MESSAGE_BUFFER.idFromName(sessionId));
    await buffer.fetch('https://buffer/', { method: 'POST', body: JSON.stringify(job) });
  } else {
    await respondToMeta(env, job, job.text, connection);
  }
}

// Clave de "dueño activo" por negocio (Página o cuenta de Instagram) y canal.
const ownerScope = (isInstagram, entryId) => `${isInstagram ? 'instagram' : 'messenger'}_${entryId}`;

async function handleOwnerEcho(event, entryId, isInstagram, { env }) {
  const customer = event.recipient?.id;
  const mid = event.message?.mid;
  if (!isSafeMetaId(customer)) return;
  // Un mensaje que salió por nuestra propia app (el bot) no es el dueño.
  const ownAppIds = [env.META_APP_ID, env.INSTAGRAM_APP_ID].filter(Boolean).map(String);
  if (event.message.app_id && ownAppIds.includes(String(event.message.app_id))) return;
  if (await wasSentByBot(env.RATE_LIMIT_KV, mid)) return;
  await markOwnerActive(env.RATE_LIMIT_KV, ownerScope(isInstagram, entryId), customer);
  if (event.message.text) {
    await appendChatMessages(env, sessionIdFor(isInstagram, entryId, customer), [
      { role: 'assistant', content: event.message.text, timestamp: new Date().toISOString(), sent_by: 'owner' }
    ], { lead_contact: customer });
  }
}

function connectionFor(isInstagram, entryId, env) {
  return isInstagram ? getConnectionByIgId(entryId, env) : getConnectionByPageId(entryId, env);
}

function sessionIdFor(isInstagram, entryId, senderId) {
  return `${isInstagram ? 'instagram' : 'messenger'}_${entryId}_${senderId}`;
}

// El host de la Graph API depende del TIPO DE TOKEN guardado, no solo del canal:
// una conexión hecha vía Página de Facebook usa token de Facebook aunque el
// mensaje venga de Instagram.
function instagramHostFor(isInstagram, connection) {
  return isInstagram && usesInstagramToken(connection);
}

/**
 * Responde a una persona de Instagram/Messenger. `text` puede juntar varios
 * mensajes seguidos (MessageBuffer). Lo llama el buffer o, sin él, handleEvent.
 */
export async function respondToMeta(env, { isInstagram, entryId, senderId }, text, connection = null) {
  connection = connection || await connectionFor(isInstagram, entryId, env);
  if (!connection) return;
  // El dueño pudo responder a mano mientras el buffer esperaba.
  if (await isOwnerActive(env.RATE_LIMIT_KV, ownerScope(isInstagram, entryId), senderId)) {
    await appendChatMessages(env, sessionIdFor(isInstagram, entryId, senderId), [
      { role: 'user', content: text, timestamp: new Date().toISOString() }
    ], { lead_contact: senderId });
    return;
  }
  const instagramHost = instagramHostFor(isInstagram, connection);
  await sendSenderAction(instagramHost, connection, senderId, 'typing_on');

  await replyToMessage({
    sessionId: sessionIdFor(isInstagram, entryId, senderId),
    userMessage: text,
    connection,
    channel: isInstagram ? 'Instagram' : 'Messenger',
    leadContact: senderId,
    // Perfil (nombre/username + foto): saveExchange no pisa uno ya guardado
    // si esta llamada se omite o falla.
    loadProfile: () => fetchProfile(isInstagram, senderId, connection.page_access_token, instagramHost),
    send: async ({ bubbles, options }) => {
      for (const [i, bubble] of bubbles.entries()) {
        const last = i === bubbles.length - 1;
        await sendMessage(instagramHost, connection.page_id, connection.page_access_token, senderId, bubble, last ? options : [], env.RATE_LIMIT_KV);
        // Entre globos, un momento de "escribiendo…" para que se lea como una conversación.
        if (!last) {
          await sendSenderAction(instagramHost, connection, senderId, 'typing_on');
          await sleep(Math.min(2500, 600 + bubbles[i + 1].length * 15));
        }
      }
    },
    draftTarget: { kind: isInstagram ? 'instagram' : 'messenger', accountId: entryId, recipient: senderId },
    context: { env }
  });
}

/** Envío de un borrador aprobado (o vencido): un mensaje por globo. */
export async function sendTextToMeta(env, { isInstagram, entryId, recipient }, text) {
  const connection = await connectionFor(isInstagram, entryId, env);
  if (!connection) return false;
  const host = instagramHostFor(isInstagram, connection);
  let ok = true;
  for (const bubble of splitReply(text).bubbles) {
    ok = (await sendMessage(host, connection.page_id, connection.page_access_token, recipient, bubble, [], env.RATE_LIMIT_KV)) && ok;
  }
  return ok;
}

/** Mensaje del dueño escrito desde su panel: tal cual, en un solo mensaje. */
export async function sendOwnerTextToMeta(env, { isInstagram, entryId, recipient }, text) {
  const connection = await connectionFor(isInstagram, entryId, env);
  if (!connection) return false;
  return sendMessage(instagramHostFor(isInstagram, connection), connection.page_id, connection.page_access_token, recipient, text, [], env.RATE_LIMIT_KV);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function messagesUrl(isInstagram, pageId, accessToken) {
  const host = isInstagram ? 'graph.instagram.com' : 'graph.facebook.com';
  return `https://${host}/${GRAPH_API_VERSION}/${pageId}/messages?access_token=${encodeURIComponent(accessToken)}`;
}

// "Visto" o "escribiendo…". Si falla no importa: el mensaje se envía igual.
async function sendSenderAction(isInstagram, connection, recipientId, action) {
  try {
    const res = await fetch(messagesUrl(isInstagram, connection.page_id, connection.page_access_token), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipient: { id: recipientId }, sender_action: action })
    });
    if (!res.ok) console.error(`Meta sender_action ${action}:`, (await res.text()).slice(0, 200));
  } catch (err) {
    console.error(`Meta sender_action ${action}:`, err.message);
  }
}

// Perfil público del remitente (nombre/username + foto), vía la misma Graph
// API que ya usamos para enviar el mensaje. Instagram devuelve "username"
// (lo que se muestra como @usuario en el resto de la app); Messenger solo
// tiene "name". Si falla (token vencido, ID de prueba, etc.) no debe romper
// el envío del mensaje -- por eso siempre se atrapa el error acá.
async function fetchProfile(isInstagram, senderId, accessToken, useInstagramHost = isInstagram) {
  const host = useInstagramHost ? 'graph.instagram.com' : 'graph.facebook.com';
  const fields = isInstagram ? 'name,username,profile_pic' : 'name,profile_pic';
  try {
    const res = await fetch(
      `https://${host}/${GRAPH_API_VERSION}/${senderId}?fields=${fields}&access_token=${encodeURIComponent(accessToken)}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const name = (isInstagram ? data.username : null) || data.name || null;
    if (!name && !data.profile_pic) return null;
    return { name, avatarUrl: data.profile_pic || null };
  } catch (err) {
    console.error('Meta profile fetch error:', err.message);
    return null;
  }
}

async function sendMessage(isInstagram, recipientOrPageId, accessToken, recipientId, messageText, options = [], kv = null) {
  const url = messagesUrl(isInstagram, recipientOrPageId, accessToken);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipient: { id: recipientId },
        message: {
          text: messageText,
          // Botones de respuesta rápida: al tocarlos llega su texto como un mensaje normal.
          ...(options.length && { quick_replies: options.map((o) => ({ content_type: 'text', title: o, payload: o })) })
        }
      })
    });
    if (!response.ok) {
      const err = await response.text();
      console.error('Meta Send API error:', err);
      return false;
    }
    if (kv) {
      // Meta puede devolver este mensaje como "echo": se recuerda para no
      // confundirlo con una respuesta del dueño.
      const data = await response.json().catch(() => null);
      await rememberBotMessage(kv, data?.message_id);
    }
    return true;
  } catch (error) {
    console.error('Error sending Meta message:', error.message);
    return false;
  }
}
