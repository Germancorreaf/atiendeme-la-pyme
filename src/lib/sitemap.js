// src/lib/sitemap.js
// sitemap.xml con <lastmod> que se actualiza solo.
//
// Antes las fechas estaban escritas a mano y quedaban viejas (todas decían
// 2026-11-02). Google usa lastmod solo si es confiable, así que la fecha debe
// cambiar cuando cambia el contenido y no en cada deploy.
//
// Cómo funciona: por cada página se calcula un hash del contenido que ve una
// persona o un buscador (título, descripción y texto visible; sin <script> ni
// <style>, para que un ajuste de CSS o de analítica no cuente como cambio).
// El hash y la fecha se guardan en KV (clave "sitemap-lastmod:<ruta>"). Si el
// hash cambió, la fecha pasa a ser la de hoy (hora de Chile).
// Sin KV, o si KV falla, la página va sin <lastmod> (mejor nada que una fecha falsa).

export const SITE = 'https://atiendemelapyme.cl';
const KV_PREFIX = 'sitemap-lastmod:';

/** Texto que define el contenido de una página: título, descripción y texto visible. */
export function contentFingerprint(html) {
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  const body = (html.split(/<body[^>]*>/)[1] || html)
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return `${title}\n${desc}\n${body}`;
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Fecha de hoy (YYYY-MM-DD) en Chile. */
export function todayInChile(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }).format(now);
}

async function lastModified(kv, path, html, today) {
  if (!kv) return null;
  try {
    const hash = await sha256Hex(contentFingerprint(html));
    const key = KV_PREFIX + path;
    const saved = await kv.get(key, 'json');
    if (saved && saved.hash === hash && saved.date) return saved.date;
    await kv.put(key, JSON.stringify({ hash, date: today }));
    return today;
  } catch (err) {
    console.error('sitemap lastmod:', err);
    return null;
  }
}

/**
 * @param {{ path: string, html: string, changefreq: string, priority: string }[]} pages
 * @param {KVNamespace | undefined} kv
 */
export async function buildSitemap(pages, kv, today = todayInChile()) {
  const entries = await Promise.all(pages.map(async (p) => {
    const lastmod = await lastModified(kv, p.path, p.html, today);
    return `  <url>
    <loc>${SITE}${p.path}</loc>
${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ''}    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>
`;
  }));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('')}</urlset>
`;
}
