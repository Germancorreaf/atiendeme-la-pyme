import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';
import { PLANS, clp, withIva } from '../src/lib/pricing.js';
import { GUIA_PRECIOS_SLUG, META_CHILE, primerAnio } from '../src/lib/guia-precios.js';

const PATH = `/${GUIA_PRECIOS_SLUG}`;
const page = async (path) => (await SELF.fetch(`https://example.com${path}`)).text();
const jsonLd = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .flatMap((m) => [].concat(JSON.parse(m[1])));

// Auditoría SEO/IA del 19-dic-2026, acción 9: guía de costos.
describe('guía de precios: cuánto cuesta un chatbot de WhatsApp en Chile', () => {
  it('se sirve con su título, canonical y sin marcadores de precio sin llenar', async () => {
    const res = await SELF.fetch(`https://example.com${PATH}`);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/html');
    const html = await res.text();
    expect(html).toContain('<h1>¿Cuánto cuesta un chatbot de WhatsApp en Chile?</h1>');
    expect(html).toContain(`<link rel="canonical" href="https://atiendemelapyme.cl${PATH}">`);
    expect(html).toContain('<html lang="es" class="quieto">');
    expect(html).not.toContain('{{');
  });

  it('título y descripción caben en el resultado de Google, como pidió la auditoría del 26-dic', async () => {
    const html = await page(PATH);
    expect(html.match(/<title>([^<]*)<\/title>/)[1].length).toBeLessThanOrEqual(60);
    expect(html.match(/<meta name="description" content="([^"]*)"/)[1].length).toBeLessThanOrEqual(155);
  });

  it('usa los precios de pricing.js, netos, y el primer año con IVA', async () => {
    const html = await page(PATH);
    for (const plan of Object.values(PLANS)) {
      expect(html).toContain(clp(plan.once));
      expect(html).toContain(clp(plan.monthly));
      expect(html).toContain(clp(primerAnio(plan)));
      expect(html).toContain(clp(withIva(primerAnio(plan))));
    }
    // Recomendado con los precios del 15-dic-2026: 129.990 + 12 × 99.990.
    expect(primerAnio(PLANS.recomendado)).toBe(PLANS.recomendado.once + 12 * PLANS.recomendado.monthly);
    expect(html).toContain('+ IVA');
  });

  it('explica el cobro de Meta con los 1.000 mensajes gratis y la tarifa de Chile', async () => {
    const html = await page(PATH);
    expect(META_CHILE.gratisAlMes).toBe(1000);
    expect(html).toContain('Los primeros 1.000 de cada mes son gratis, por número de WhatsApp');
    expect(html).toContain('$17,66 por mensaje');
    // 1.500 mensajes: se cobran 500.
    expect(html).toContain(`unos ${clp(Math.round(500 * META_CHILE.tarifa))}`);
    expect(html).toContain('Tarifa consultada el 24 de diciembre de 2026');
    // Recordatorio por WhatsApp (PR 24): plantilla de utilidad, se cobra desde el primero.
    expect(html).toContain('se cobran desde el primero');
  });

  it('tiene índice, preguntas frecuentes y marcado Article, FAQPage y BreadcrumbList', async () => {
    const html = await page(PATH);
    expect(html).toContain('<nav class="indice" aria-label="Contenido">');
    expect(html).toContain('<summary>¿Los precios incluyen IVA?');
    const tipos = jsonLd(html).map((x) => x['@type']);
    expect(tipos).toEqual(expect.arrayContaining(['Article', 'FAQPage', 'BreadcrumbList']));
    const article = jsonLd(html).find((x) => x['@type'] === 'Article');
    expect(article.author['@id']).toBe('https://atiendemelapyme.cl/#organizacion');
  });

  it('no nombra otras plataformas ni sus precios (Germán, 27-dic-2026)', async () => {
    const html = await page(PATH);
    expect(html).not.toMatch(/Wati|Leadsales|US\$/);
    expect(html).toContain('<h2>Comparado con plataformas donde armas el bot tú</h2>');
  });

  it('no ofrece precio fundador ni prueba gratis de 14 días (Germán, 14 y 15-dic-2026)', async () => {
    expect(await page(PATH)).not.toMatch(/fundador|primeros 5 clientes|14 d[ií]as gratis|probarlo antes de pagar/i);
  });

  it('está en el sitemap y en llms.txt, y la URL con barra final redirige', async () => {
    expect(await page('/sitemap.xml')).toContain(`<loc>https://atiendemelapyme.cl${PATH}</loc>`);
    expect(await page('/llms.txt')).toContain(`https://atiendemelapyme.cl${PATH}`);
    const res = await SELF.fetch(`https://example.com${PATH}/`, { redirect: 'manual' });
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe(`https://example.com${PATH}`);
  });

  it('la enlazan el pie de todo el sitio y la sección de precios de las páginas por rubro', async () => {
    expect(await page('/')).toContain(`<a href="${PATH}">Guía de precios</a>`);
    expect(await page('/chatbot-whatsapp-para-pymes')).toContain(`<a href="${PATH}">Cuánto cuesta en total`);
    expect(await page('/chatbot-ia-para-veterinarias')).toContain(`<a href="${PATH}">Cuánto cuesta en total`);
  });

  it('la portada sigue sin el párrafo de precios bajo el título (Germán, 20-dic-2026)', async () => {
    const html = await page('/');
    expect(html).not.toContain('<p class="def">');
    expect(html).not.toContain(`Cuánto cuesta en total`);
  });
});
