// src/lib/chatPacing.js
// Ritmo de conversación de los canales de mensajería (WhatsApp, Instagram,
// Messenger): la respuesta no sale de golpe, sale como la escribiría una persona.
// El "escribiendo…" dura lo que tardaría alguien en teclear ese mensaje (un poco
// más rápido que lo normal), los bloques largos se parten en mensajes más cortos
// y hay un tope total para no pasarse del tiempo que Cloudflare deja seguir
// trabajando. Dominga sigue presentándose como asistente de IA: esto es solo ritmo.

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Los tests lo apagan (test/setup-sin-pausas.js) para no esperar segundos. */
export const pacing = { disabled: false };
const wait = (ms) => (pacing.disabled ? Promise.resolve() : sleep(ms));

const BASE_MS = 500;
const MS_PER_CHAR = 50; // ~240 palabras por minuto: bastante más rápido que una persona, para no aburrir
const MAX_MS = 8000;
const JITTER_MS = 300;
// Si pensar ya tomó tanto, el primer globo sale sin pausa: la persona ya esperó bastante.
const SKIP_FIRST_AFTER_MS = 12000;
// Pausa total máxima por respuesta; si se pasa, todas las pausas se acortan en proporción.
const TOTAL_BUDGET_MS = 15000;
const CHUNK_CHARS = 140;
const MAX_CHUNKS = 6;

/** Lo que tardaría una persona (un poco más rápido) en escribir `text`. */
export function typingMs(text, rand = Math.random) {
  return Math.min(MAX_MS, BASE_MS + String(text).length * MS_PER_CHAR) + rand() * JITTER_MS;
}

/**
 * Pausa antes de enviar el globo `index`. El primero descuenta una parte de lo
 * que ya tardó en pensar la respuesta (`elapsedMs`), sin bajar del 60 % de lo
 * que lleva escribirlo; los siguientes, un poco menos, como quien sigue escribiendo.
 */
export function bubbleDelay(text, index, elapsedMs = 0, rand = Math.random) {
  const t = typingMs(text, rand);
  if (index > 0) return t * 0.9;
  if (elapsedMs > SKIP_FIRST_AFTER_MS) return 0;
  return t - Math.min(elapsedMs * 0.3, t * 0.4);
}

/**
 * Parte los globos largos en varios más cortos, cortando donde termina una
 * oración, como los mandaría una persona. Máximo MAX_CHUNKS en total.
 */
export function chunkBubbles(bubbles, max = CHUNK_CHARS) {
  const out = [];
  for (const bubble of bubbles) {
    let cur = '';
    for (const word of bubble.split(' ')) {
      const next = cur ? `${cur} ${word}` : word;
      if (cur && next.length > max && /[.!?:]$/.test(cur)) {
        out.push(cur);
        cur = word;
      } else {
        cur = next;
      }
    }
    if (cur) out.push(cur);
  }
  return out.length > MAX_CHUNKS ? [...out.slice(0, MAX_CHUNKS - 1), out.slice(MAX_CHUNKS - 1).join('\n\n')] : out;
}

/**
 * Envía los globos de a uno, con "escribiendo…" y su pausa antes de cada uno.
 * @param {string[]} bubbles
 * @param {(bubble: string, index: number) => Promise<boolean|void>} sendOne - devuelve false para cortar.
 * @param {() => Promise<void>} showTyping - muestra "escribiendo…" (dura unos 20 s).
 * @param {{elapsedMs?: number, wait?: (ms: number) => Promise<void>, rand?: () => number}} [opts]
 */
export async function sendPaced(bubbles, sendOne, showTyping, { elapsedMs = 0, wait: waitFn = wait, rand = Math.random } = {}) {
  const delays = bubbles.map((b, i) => bubbleDelay(b, i, elapsedMs, rand));
  const total = delays.reduce((a, b) => a + b, 0);
  const scale = total > TOTAL_BUDGET_MS ? TOTAL_BUDGET_MS / total : 1;
  for (let i = 0; i < bubbles.length; i++) {
    await showTyping();
    if (delays[i] > 0) await waitFn(delays[i] * scale);
    if ((await sendOne(bubbles[i], i)) === false) return false;
  }
  return true;
}
