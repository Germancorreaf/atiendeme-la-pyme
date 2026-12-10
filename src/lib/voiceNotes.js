// src/lib/voiceNotes.js
// Notas de voz de WhatsApp -> texto, para que Dominga las lea como si la
// persona hubiera escrito.
//
// El audio se baja de Meta, se transcribe con Workers AI (Whisper, dentro de
// Cloudflare: no sale a otro proveedor) y se descarta. Solo se guarda el texto.
// Si algo falla (sin binding, audio muy largo, sin voz, error de red), devuelve
// null y quien llama cae en el aviso fijo de "escríbeme por texto".

import { GRAPH_API_VERSION } from './graphApi.js';

export const VOICE_MODEL = '@cf/openai/whisper-large-v3-turbo';
// Un minuto de nota de voz pesa ~0,3 MB: 2 MB cubre varios minutos y corta lo desmedido.
export const MAX_AUDIO_BYTES = 2 * 1024 * 1024;
export const MAX_TRANSCRIPT_CHARS = 2000;
// Tope por persona y día, para que nadie haga gastar transcripciones sin límite.
export const MAX_VOICE_NOTES_PER_DAY = 20;
// Va delante del texto: Claude (y el dueño en el panel) saben que es una transcripción y puede tener errores.
export const VOICE_PREFIX = '[Nota de voz transcrita automáticamente]';

const FETCH_TIMEOUT_MS = 15000;

function toBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

/**
 * @param {object} env - necesita el binding `AI`
 * @param {string} mediaId - audio.id del mensaje de WhatsApp
 * @param {string} accessToken - token de la cuenta de WhatsApp
 * @returns {Promise<string|null>} texto transcrito, o null si no se pudo
 */
export async function transcribeWhatsappAudio(env, mediaId, accessToken) {
  if (!env?.AI || !accessToken || !/^[0-9]{5,32}$/.test(String(mediaId || ''))) return null;
  try {
    const auth = { Authorization: `Bearer ${accessToken}` };
    const infoRes = await fetch(`https://graph.facebook.com/${GRAPH_API_VERSION}/${mediaId}`, { headers: auth, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!infoRes.ok) {
      console.error('Nota de voz: no se pudo leer el medio:', infoRes.status);
      return null;
    }
    const info = await infoRes.json();
    if (Number(info.file_size) > MAX_AUDIO_BYTES) return null;
    let mediaUrl;
    try { mediaUrl = new URL(info.url); } catch { return null; }
    if (mediaUrl.protocol !== 'https:') return null;

    const audioRes = await fetch(mediaUrl, { headers: auth, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!audioRes.ok) {
      console.error('Nota de voz: no se pudo descargar el audio:', audioRes.status);
      return null;
    }
    const bytes = new Uint8Array(await audioRes.arrayBuffer());
    if (!bytes.length || bytes.length > MAX_AUDIO_BYTES) return null;

    const result = await env.AI.run(VOICE_MODEL, { audio: toBase64(bytes), task: 'transcribe', language: 'es' });
    const text = String(result?.text || '').trim().slice(0, MAX_TRANSCRIPT_CHARS);
    return text || null;
  } catch (err) {
    console.error('Nota de voz: error al transcribir:', err.message);
    return null;
  }
}
