import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';
import { CONTENT_PAGE_SLUGS } from '../src/lib/vertical-pages.js';

// Auditoría SEO del 26-dic-2026 (Search Console, PageSpeed y Google Trends Chile).
const page = async (path) => (await SELF.fetch('https://example.com' + path)).text();
const meta = (html, re) => html.match(re)[1];

describe('auditoría SEO 26-dic', () => {
  it('la portada nombra WhatsApp en el título y "chatbot con IA" bajo el lema, sin tocar el lema', async () => {
    const html = await page('/');
    const title = meta(html, /<title>([^<]*)<\/title>/);
    expect(title).toBe('Chatbot con IA para WhatsApp de Pymes en Chile | Atiéndeme la Pyme');
    expect(html).toContain(`<meta property="og:title" content="${title}">`);
    expect(meta(html, /<meta name="description" content="([^"]*)"/)).toMatch(/^Agente de IA que responde el WhatsApp/);
    expect(html).toContain('<h1><span>Tu equipo se fue a casa.</span><span>Tu IA sigue atendiendo.</span></h1><p class="sub">Un chatbot con IA que responde y agenda');
  });

  it('el título de la demo cabe en el resultado de Google (≤ 60)', async () => {
    expect(meta(await page('/demo'), /<title>([^<]*)<\/title>/)).toBe('Prueba gratis un chatbot con IA | Atiéndeme la Pyme');
  });

  it('todas las descripciones de páginas públicas caben sin cortarse (≤ 155)', async () => {
    for (const path of ['/', '/demo', ...CONTENT_PAGE_SLUGS.map((s) => `/${s}`)]) {
      const desc = meta(await page(path), /<meta name="description" content="([^"]*)"/);
      expect(desc.length, path).toBeLessThanOrEqual(155);
    }
  });

  it('las fotos del modo estático tienen una versión chica para pantallas chicas', async () => {
    const html = await page('/');
    const hay = Object.keys(import.meta.glob('../public/landing/*.webp')).map((f) => f.replace('../public', ''));
    for (const [foto, chica] of [['final', 560], ['agenda', 320], ['aviso', 320]]) {
      expect(html).toContain(`src="/landing/${foto}.webp" srcset="/landing/${foto}-${chica}.webp ${chica}w, /landing/${foto}.webp`);
      expect(hay).toContain(`/landing/${foto}-${chica}.webp`);
    }
  });
});
