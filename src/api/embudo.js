// src/api/embudo.js
// POST /api/embudo: el banner de cookies avisa si la persona aceptó o rechazó,
// para saber qué parte de las visitas queda fuera de Google Analytics. Solo suma
// al total del día (lib/embudo.js). La IP solo se usa para el tope anti-abuso
// (24 h en KV, como en la demo); el total no guarda nada de la persona.
// Acepta solo los eventos de EVENTOS_DEL_NAVEGADOR y solo desde el propio sitio.

import { isCrossSiteRequest } from '../lib/adminSession.js';
import { checkRateLimit } from '../lib/rateLimit.js';
import { contar, EVENTOS_DEL_NAVEGADOR } from '../lib/embudo.js';

/** Decisiones de cookies que se cuentan por IP y día (alguien que cambia de idea varias veces). */
export const EMBUDO_POR_IP_DIA = 6;

export async function onRequestPostEmbudo({ request, env }) {
  if (isCrossSiteRequest(request)) return new Response(null, { status: 403 });
  let evento = '';
  try {
    // sendBeacon manda el cuerpo como text/plain: se lee como texto.
    evento = JSON.parse((await request.text()).slice(0, 200))?.evento;
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!EVENTOS_DEL_NAVEGADOR.includes(evento)) return new Response(null, { status: 400 });
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown-ip';
  const rl = await checkRateLimit(`embudo-ip:${ip}`, env.RATE_LIMIT_KV, EMBUDO_POR_IP_DIA, 86400);
  if (rl.allowed) await contar(env, evento);
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}
