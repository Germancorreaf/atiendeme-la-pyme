// src/lib/instagramComments.js
// Respuesta por mensaje privado a quien comenta una publicación de Instagram
// (lo que en Instagram se llama "private reply"). El negocio elige las
// palabras que la activan ("precio, hora, info"); el mensaje abre la
// conversación y desde ahí sigue el asistente como en cualquier DM.
//
// Columnas de `clientes` (supabase/2026-12-14-instagram-comentarios.sql):
// - instagram_comentarios_palabras: palabras separadas por coma. Vacío = apagado.
// - instagram_comentarios_mensaje: texto del mensaje. Vacío = el de abajo.
//
// Meta permite un solo mensaje privado por comentario y dentro de 7 días; la
// app necesita el permiso de comentarios aprobado en la revisión de Meta.

/** Palabras clave del cliente, en minúsculas y sin tildes. */
export function commentKeywords(cliente) {
  return String(cliente?.instagram_comentarios_palabras || '')
    .split(',')
    .map((w) => normalize(w).trim())
    .filter((w) => w.length >= 2)
    .slice(0, 30);
}

function normalize(text) {
  return String(text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** ¿El comentario trae alguna de las palabras (como palabra completa)? */
export function commentMatches(text, keywords) {
  if (!keywords.length) return false;
  const words = ` ${normalize(text).replace(/[^a-z0-9ñ]+/g, ' ')} `;
  return keywords.some((k) => words.includes(` ${k.replace(/[^a-z0-9ñ]+/g, ' ').trim()} `));
}

/**
 * Mensaje privado para quien comentó. Siempre dice que es una asistente de IA
 * (regla del producto): si el texto del cliente no lo dice, se antepone.
 */
export function commentReplyText(cliente) {
  const negocio = String(cliente?.nombre || '').trim() || 'este negocio';
  const custom = String(cliente?.instagram_comentarios_mensaje || '').trim().slice(0, 900);
  const text = custom || `¡Hola! Vi tu comentario en nuestra publicación. ¿Te ayudo con precios u horas disponibles?`;
  return /\bIA\b|inteligencia artificial/i.test(text)
    ? text
    : `Soy la asistente de IA de ${negocio}. ${text}`;
}
