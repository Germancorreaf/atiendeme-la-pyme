import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';
import { logoSvg } from '../src/lib/email-template.js';

describe('logo de la marca', () => {
  it('sirve el logo en SVG con caché larga', async () => {
    const res = await SELF.fetch('https://example.com/logo.svg');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('image/svg+xml');
    expect(res.headers.get('Cache-Control')).toContain('max-age=604800');
    expect(await res.text()).toMatch(/^<svg /);
  });

  it('sirve la imagen para compartir con su nombre nuevo', async () => {
    const res = await SELF.fetch('https://example.com/og-atiendeme-2027.png');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('image/png');
  });

  it('la portada anuncia la imagen para compartir nueva con su tamaño', async () => {
    const html = await (await SELF.fetch('https://example.com/')).text();
    expect(html).toContain('content="https://atiendemelapyme.cl/og-atiendeme-2027.png"');
    expect(html).toContain('<meta property="og:image:width" content="1200">');
    expect(html).not.toContain('og-image.png');
  });

  it('sirve el logo en PNG para los correos', async () => {
    const res = await SELF.fetch('https://example.com/logo-email.png');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('image/png');
    expect([...new Uint8Array(await res.arrayBuffer()).slice(1, 4)]).toEqual([0x50, 0x4e, 0x47]);
  });

  it('el menú y el pie muestran el logo con su nombre como texto alternativo', async () => {
    for (const path of ['/', '/chatbot-ia-para-veterinarias']) {
      const html = await (await SELF.fetch(`https://example.com${path}`)).text();
      const logos = html.match(/<a class="logo"[^>]*><img src="\/logo\.svg" alt="Atiéndeme la Pyme"/g) || [];
      expect(logos.length, path).toBe(2);
    }
  });

  it('los correos usan el logo en PNG, no un SVG', () => {
    const html = logoSvg(32);
    expect(html).toContain('src="https://atiendemelapyme.cl/logo-email.png"');
    expect(html).toContain('height="32"');
    expect(html).not.toContain('<svg');
  });
});
