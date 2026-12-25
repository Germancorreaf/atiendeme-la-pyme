// src/api/demo.js
// POST /api/demo: chat de la página /demo con el bot de un negocio de ejemplo
// (lib/demo-businesses.js). Público y sin registro, así que:
// - no guarda la conversación (el historial lo manda el navegador),
// - tiene límite por IP (ráfaga y diario) y un tope diario global (lib/demoChat.js),
// - solo responde a la propia página (otro sitio no puede usarlo de chatbot gratis).

import { ApiError, sendError, sendSuccess, parseJSON } from '../lib/errors.js';
import { limitRequest, checkRateLimit } from '../lib/rateLimit.js';
import { isCrossSiteRequest } from '../lib/adminSession.js';
import { getDemoBusiness } from '../lib/demo-businesses.js';
import { allowDemoToday, cleanDemoTurns, demoReply, DEMO_LIMIT_REPLY } from '../lib/demoChat.js';
import { contar, esInicio } from '../lib/embudo.js';
import { reportInBackground } from '../lib/alerts.js';

/** Respuestas de demo por IP y día. */
export const DEMO_DAILY_PER_IP = 60;

export async function onRequestPostDemo({ request, env, ctx }) {
  try {
    if (isCrossSiteRequest(request)) throw new ApiError('Forbidden', 403);
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown-ip';
    const rl = await limitRequest(env, `demo:${ip}`, {
      kv: { maxRequests: 20, windowSeconds: 60, maxBurstRequests: 4, burstWindowSeconds: 5 }
    });
    if (!rl.allowed) throw new ApiError('Vas muy rápido: espera unos segundos y vuelve a escribir.', 429);

    const body = await parseJSON(request);
    const key = body?.demo;
    if (!getDemoBusiness(key)) throw new ApiError('Ese negocio de ejemplo no existe.', 400);
    const turns = cleanDemoTurns(body?.messages);
    if (!turns) throw new ApiError('Falta tu mensaje.', 400);

    const perIp = await checkRateLimit(`demo-ip:${ip}`, env.RATE_LIMIT_KV, DEMO_DAILY_PER_IP, 86400);
    if (!perIp.allowed || !(await allowDemoToday(env))) throw new ApiError(DEMO_LIMIT_REPLY, 429);

    const { bubbles, options } = await demoReply(env, key, 'web', turns);
    // Embudo propio (lib/embudo.js): solo totales por día, sin datos de la persona.
    if (esInicio(turns)) await contar(env, 'demo_web_inicio');
    await contar(env, 'demo_web_mensaje');
    return sendSuccess({ bubbles, options });
  } catch (err) {
    // 4xx: límite, demo inexistente o mensaje vacío. Lo demás es una falla nuestra (o de la IA).
    if (err instanceof ApiError && err.status < 500) return sendError(err, '/api/demo');
    console.error('Demo web:', err.message);
    await reportInBackground(ctx, env, 'chat_web', err.message, { context: 'Demo' });
    return sendError(err instanceof ApiError ? err : new ApiError('No se pudo responder', 502), '/api/demo');
  }
}
