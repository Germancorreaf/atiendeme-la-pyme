import { describe, it, expect } from 'vitest';
import { env, SELF } from 'cloudflare:test';
import { buildSitemap, contentFingerprint, todayInChile } from '../../src/lib/sitemap.js';

// KV en memoria, para controlar las fechas sin depender del KV de los tests.
function memoryKv() {
  const store = new Map();
  return {
    store,
    async get(key, type) { const v = store.get(key); return v === undefined ? null : (type === 'json' ? JSON.parse(v) : v); },
    async put(key, value) { store.set(key, value); }
  };
}

const page = (body, extra = '') => `<html><head><title>T</title><meta name="description" content="D"><style>a{}</style>${extra}</head><body><h1>${body}</h1><script>var x=1</script></body></html>`;
const lastmods = (xml) => [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);

describe('sitemap con lastmod automático', () => {
  it('la primera vez usa la fecha de hoy y la mantiene mientras el contenido no cambie', async () => {
    const kv = memoryKv();
    const pages = [{ path: '/', html: page('Hola'), changefreq: 'weekly', priority: '1.0' }];
    expect(lastmods(await buildSitemap(pages, kv, '2026-12-11'))).toEqual(['2026-12-11']);
    expect(lastmods(await buildSitemap(pages, kv, '2026-12-20'))).toEqual(['2026-12-11']);
  });

  it('cambia la fecha cuando cambia el texto visible, el título o la descripción', async () => {
    const kv = memoryKv();
    const mk = (html) => [{ path: '/x', html, changefreq: 'monthly', priority: '0.8' }];
    await buildSitemap(mk(page('Hola')), kv, '2026-12-11');
    expect(lastmods(await buildSitemap(mk(page('Chao')), kv, '2026-12-12'))).toEqual(['2026-12-12']);
    const otherTitle = page('Chao').replace('<title>T</title>', '<title>Nuevo</title>');
    expect(lastmods(await buildSitemap(mk(otherTitle), kv, '2026-12-13'))).toEqual(['2026-12-13']);
  });

  it('un cambio solo de CSS o de scripts no cuenta como contenido nuevo', () => {
    const base = page('Hola');
    const restyled = base.replace('a{}', 'a{color:red}').replace('var x=1', 'var x=2');
    expect(contentFingerprint(restyled)).toBe(contentFingerprint(base));
  });

  it('sin KV no inventa fechas', async () => {
    const xml = await buildSitemap([{ path: '/', html: page('Hola'), changefreq: 'weekly', priority: '1.0' }], undefined);
    expect(xml).toContain('<loc>https://atiendemelapyme.cl/</loc>');
    expect(xml).not.toContain('<lastmod>');
  });

  it('/sitemap.xml lista las 21 páginas con fecha (con la guía de precios)', async () => {
    const res = await SELF.fetch('https://example.com/sitemap.xml');
    expect(res.headers.get('Content-Type')).toContain('application/xml');
    const xml = await res.text();
    expect(xml.match(/<url>/g)).toHaveLength(21);
    const dates = lastmods(xml);
    expect(dates).toHaveLength(21);
    for (const d of dates) expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(await env.RATE_LIMIT_KV.get('sitemap-lastmod:/', 'json')).toMatchObject({ date: todayInChile() });
  });
});
