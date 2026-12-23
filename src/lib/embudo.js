// src/lib/embudo.js
// Embudo propio del sitio: cuántas veces al día alguien prueba la demo, le
// escribe a Dominga en la web o decide sobre las cookies. Lo cuenta el Worker
// cuando recibe la petición, así que incluye a quienes rechazan las cookies
// (Google Analytics, Clarity y Metricool solo ven a quienes aceptan).
// Solo guarda totales por día: ni IP, ni texto, ni nada que identifique a la
// persona, y no deja nada en su navegador.
// Una clave de KV por día y evento (`embudo:<día>:<evento>`). KV no tiene suma
// atómica: dos visitas en el mismo segundo pueden contarse como una. Para
// saber si la gente prueba la demo alcanza; no es contabilidad.

export const EVENTOS_EMBUDO = {
  chat_web_inicio: 'Conversaciones con Dominga (web)',
  demo_web_inicio: 'Demos iniciadas (web)',
  demo_web_mensaje: 'Mensajes en la demo (web)',
  demo_wa_inicio: 'Demos iniciadas (WhatsApp)',
  cookies_acepta: 'Aceptan cookies',
  cookies_rechaza: 'Rechazan cookies'
};

/** Los que puede mandar el navegador por /api/embudo (el resto lo cuenta el servidor). */
export const EVENTOS_DEL_NAVEGADOR = ['cookies_acepta', 'cookies_rechaza'];

const RETENCION_SEGUNDOS = 120 * 86400;

/** Día calendario en Chile (YYYY-MM-DD). */
export function diaChile(now = new Date()) {
  return now.toLocaleDateString('en-CA', { timeZone: 'America/Santiago' });
}

const clave = (dia, evento) => `embudo:${dia}:${evento}`;

/** Suma 1 al evento del día. Nunca lanza: contar no puede romper el chat. */
export async function contar(env, evento, now = new Date()) {
  const kv = env?.RATE_LIMIT_KV;
  if (!kv || !Object.hasOwn(EVENTOS_EMBUDO, evento)) return;
  try {
    const k = clave(diaChile(now), evento);
    const n = parseInt((await kv.get(k)) || '0', 10) || 0;
    await kv.put(k, String(n + 1), { expirationTtl: RETENCION_SEGUNDOS });
  } catch (err) {
    console.warn('Embudo: no se pudo contar', evento, err.message);
  }
}

/**
 * Totales de los últimos `dias` días, del más reciente al más antiguo.
 * @returns {Promise<Array<{ dia: string, totales: Record<string, number> }>>}
 */
export async function leerEmbudo(env, dias = 14, now = new Date()) {
  const kv = env?.RATE_LIMIT_KV;
  const eventos = Object.keys(EVENTOS_EMBUDO);
  const fechas = [];
  for (let i = 0; i < dias; i += 1) fechas.push(diaChile(new Date(now.getTime() - i * 86400000)));
  const unicas = [...new Set(fechas)];
  return Promise.all(unicas.map(async (dia) => {
    const valores = await Promise.all(eventos.map(async (e) => {
      if (!kv) return 0;
      try { return parseInt((await kv.get(clave(dia, e))) || '0', 10) || 0; } catch { return 0; }
    }));
    return { dia, totales: Object.fromEntries(eventos.map((e, i) => [e, valores[i]])) };
  }));
}

/** Cuenta una conversación nueva: el historial trae un solo mensaje de la persona. */
export function esInicio(turnos) {
  return Array.isArray(turnos) && turnos.filter((t) => t?.role === 'user').length === 1;
}
