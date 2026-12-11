// src/lib/widgetLook.js
// Apariencia del chat web de cada cliente (api/widget.js), a gusto del
// cliente: color, nombre que se muestra, saludo y lado de la pantalla.
// Se guarda en clientes.widget_apariencia (jsonb,
// supabase/2026-12-11-widget-apariencia.sql). Sin la columna o sin valores,
// el chat se ve como siempre (negro, a la derecha, saludo estándar).

export const DEFAULT_COLOR = '#111111';
const HEX = /^#[0-9a-f]{6}$/i;
const MAX_TITLE = 60;
const MAX_GREETING = 300;

// Texto blanco si se lee bien (contraste WCAG >= 4.5); si no, el que más contraste dé.
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function textOn(hex) {
  const l = luminance(hex);
  const white = 1.05 / (l + 0.05);
  return white >= 4.5 || white >= (l + 0.05) / 0.05 ? '#ffffff' : '#111111';
}

const mentionsAi = (text) => /\bIA\b|inteligencia artificial/i.test(text);

/** Configuración visual lista para el script, con valores por defecto. */
export function widgetLook(cliente) {
  const a = cliente?.widget_apariencia && typeof cliente.widget_apariencia === 'object' ? cliente.widget_apariencia : {};
  const color = HEX.test(a.color || '') ? a.color.toLowerCase() : DEFAULT_COLOR;
  const name = String(a.titulo || '').trim().slice(0, MAX_TITLE) || cliente?.nombre || 'nuestro equipo';
  const saludo = String(a.saludo || '').trim().slice(0, MAX_GREETING);
  // El chat siempre se presenta como IA: si el saludo propio no lo dice, va
  // primero la presentación estándar.
  const greetings = !saludo
    ? [`Hola, soy la asistente de IA de ${name}. ¿En qué te puedo ayudar?`]
    : mentionsAi(saludo) ? [saludo] : [`Hola, soy la asistente de IA de ${name}.`, saludo];
  return { color, textColor: textOn(color), name, greetings, side: a.lado === 'izquierda' ? 'left' : 'right' };
}

/** Valores del formulario del panel → jsonb a guardar (o null si todo es por defecto). */
export function widgetLookField({ color, titulo, saludo, lado }) {
  const out = {};
  const c = String(color || '').trim();
  if (c && !HEX.test(c)) throw new Error('El color del chat debe ser un código como #1a73e8.');
  if (c && c.toLowerCase() !== DEFAULT_COLOR) out.color = c.toLowerCase();
  const t = String(titulo || '').trim().slice(0, MAX_TITLE);
  if (t) out.titulo = t;
  const s = String(saludo || '').trim().slice(0, MAX_GREETING);
  if (s) out.saludo = s;
  if (lado === 'izquierda') out.lado = 'izquierda';
  return Object.keys(out).length ? out : null;
}
