import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';
import { LANDING_CSS } from '../src/lib/landingCss.js';

// Revisión del 2-ene-2027 (Search Console, PageSpeed y prueba de resultados enriquecidos).
const page = async (path) => (await SELF.fetch('https://example.com' + path)).text();

describe('optimización 2-ene', () => {
  it('Organization trae image (aviso de la prueba de resultados enriquecidos)', async () => {
    const html = await page('/');
    const ld = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
    const org = ld.find((x) => x['@type'] === 'Organization');
    expect(org.image).toBe('https://atiendemelapyme.cl/og-atiendeme-2027.png');
  });

  it('la imagen del cierre ofrece tamaños chicos para el celular', async () => {
    const html = await page('/');
    expect(html).toContain('/landing/trio-560.webp 560w, /landing/trio-1105.webp 1105w, /landing/trio.webp 2210w');
  });

  it('las versiones chicas existen en public/landing', () => {
    // SELF llama directo al Worker, sin los archivos estáticos: se revisa que estén en la carpeta.
    const hay = Object.keys(import.meta.glob('../public/landing/*')).map((f) => f.replace('../public', ''));
    expect(hay).toContain('/landing/trio-560.webp');
    expect(hay).toContain('/landing/trio-1105.webp');
  });

  it('el texto de la franja de Meta tiene contraste suficiente', () => {
    expect(LANDING_CSS).toContain('.sellos small{display:block;margin:16px auto 0;max-width:64em;text-align:center;font-size:12px;line-height:1.5;color:rgb(255 255 255/.62)}');
    expect(LANDING_CSS).not.toContain('color:rgb(255 255 255/.38)');
  });
});
