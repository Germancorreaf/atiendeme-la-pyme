import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';
import { CONTENT_PAGE_SLUGS } from '../src/lib/vertical-pages.js';
import { ESCENAS } from '../src/lib/escenasRubros.js';
import { DEMO_BUSINESSES } from '../src/lib/demo-businesses.js';

const page = async (path) => (await SELF.fetch(`https://example.com${path}`)).text();

// Germán, 22-dic-2026: las páginas interiores no se "pintan" como la portada, usan sus mismas piezas.
describe('páginas interiores', () => {
  it.each(CONTENT_PAGE_SLUGS)('%s: teléfono propio, un dibujo por función y las piezas de la portada', async (slug) => {
    const html = await page(`/${slug}`);
    expect(html).toContain(`src="/landing/rubros/${slug}.webp"`);
    // En celular basta la versión de 700 px (revisión de rendimiento, 22-dic-2026): existe y se ofrece con srcset.
    expect(html).toContain(`srcset="/landing/rubros/${slug}-700.webp 700w, /landing/rubros/${slug}.webp 1000w"`);
    expect(Object.keys(import.meta.glob('../public/landing/rubros/*.webp'))).toContain(`../public/landing/rubros/${slug}-700.webp`);
    const tarjetas = html.split('<div class="mos')[1].split('</section>')[0].match(/<article class="caja/g);
    expect(tarjetas).toHaveLength(ESCENAS[slug].vis.length);
    expect(html.match(/<article class="plan /g)).toHaveLength(3);
    for (const pieza of ['class="faq"', 'class="sec fin"', 'src="/landing/paginas.js"']) expect(html).toContain(pieza);
    expect(html).not.toMatch(/undefined|\{\{\w+\.\w+\}\}/);
  });

  it('la conversación del teléfono se presenta como IA y es de un negocio ficticio de /demo', () => {
    for (const slug of CONTENT_PAGE_SLUGS) {
      const { msgs, nombre } = ESCENAS[slug].fono;
      expect(msgs.find(([q]) => q === 'b')[1], slug).toMatch(/^Hola, soy la asistente de IA /);
      const negocio = Object.values(DEMO_BUSINESSES).find((d) => d.slug === slug);
      if (!negocio) continue;
      expect(negocio.nombre).toContain(nombre);
      // Todo precio que muestra el teléfono existe en la información del negocio.
      for (const precio of JSON.stringify(ESCENAS[slug]).match(/\$[\d.]*\d/g)) expect(negocio.info, `${slug} ${precio}`).toContain(precio);
    }
  });

  it('las tarjetas que se repiten solas se pueden pausar', async () => {
    for (const path of ['/demo', `/${CONTENT_PAGE_SLUGS[0]}`]) expect((await page(path)).match(/<button class="pausa"/g), path).toHaveLength(1);
  });

  it('términos y privacidad tienen un índice que lleva a cada cláusula', async () => {
    for (const path of ['/terminos', '/privacidad']) {
      const html = await page(path);
      const enlaces = [...html.matchAll(/<li><a href="#(s\d+)">/g)].map((m) => m[1]);
      expect(enlaces.length, path).toBe(html.match(/<div class="clause"/g).length);
      for (const id of enlaces) expect(html, path).toContain(`<div class="clause" id="${id}">`);
    }
  });

  it('sin JavaScript todo se ve: el <html> parte en "quieto"', async () => {
    for (const path of ['/demo', '/terminos', '/onboarding', '/no-existe', `/${CONTENT_PAGE_SLUGS[0]}`]) expect(await page(path), path).toContain('<html lang="es" class="quieto">');
  });
});
