// src/lib/chatPacing.js
// Ritmo de conversación de los canales de mensajería (WhatsApp, Instagram,
// Messenger): la respuesta no sale de golpe, sale como la escribiría una persona.
// "Escribiendo…" mientras tanto, una pausa según el largo de cada globo y un
// tope para no pasarse del tiempo que Cloudflare deja seguir trabajando.
// Dominga sigue presentándose como asistente de IA: esto es solo ritmo.

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const MIN_MS = 800;
const MAX_MS = 3500;
const MS_PER_CHAR = 20;
const BASE_MS = 600;
const JITTER_MS = 300;
// Si pensar ya tomó tanto, no se suma una pausa: la persona ya esperó bastante.
const SKIP_FIRST_AFTER_MS = 12000;
// Pausa total máxima por respuesta (sumando todos los globos).
const TOTAL_BUDGET_MS = 9000;

/** Lo que tardaría una persona en escribir `text`. */
export function typingMs(text, rand = Math.random) {
  return Math.min(MAX_MS, Math.max(MIN_MS, BASE_MS + String(text).length * MS_PER_CHAR)) + rand() * JITTER_MS;
}

/**
 * Pausa antes de enviar el globo `index`. El primero descuenta parte del tiempo
 * que ya tomó pensar la respuesta (`elapsedMs`); los siguientes tardan un poco
 * menos, como quien sigue escribiendo.
 */
export function bubbleDelay(text, index, elapsedMs = 0, rand = Math.random) {
  if (index === 0) {
    if (elapsedMs > SKIP_FIRST_AFTER_MS) return 0;
    return Math.max(400, typingMs(text, rand) - elapsedMs * 0.6);
  }
  return typingMs(text, rand) * 0.8;
}

/**
 * Envía los globos de a uno con su pausa y su "escribiendo…".
 * @param {string[]} bubbles
 * @param {(bubble: string, index: number) => Promise<boolean|void>} sendOne - devuelve false para cortar.
 * @param {() => Promise<void>} showTyping - vuelve a mostrar "escribiendo…".
 * @param {{elapsedMs?: number, wait?: (ms: number) => Promise<void>, rand?: () => number}} [opts]
 */
export async function sendPaced(bubbles, sendOne, showTyping, { elapsedMs = 0, wait = sleep, rand = Math.random } = {}) {
  let spent = 0;
  for (let i = 0; i < bubbles.length; i++) {
    const ms = Math.min(bubbleDelay(bubbles[i], i, elapsedMs, rand), Math.max(0, TOTAL_BUDGET_MS - spent));
    if (i > 0) await showTyping();
    if (ms > 0) {
      await wait(ms);
      spent += ms;
    }
    if ((await sendOne(bubbles[i], i)) === false) return false;
  }
  return true;
}
