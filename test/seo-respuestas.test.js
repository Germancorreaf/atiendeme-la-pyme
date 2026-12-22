import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';
import { VERTICAL_SLUGS, TOPIC_SLUGS } from '../src/lib/vertical-pages.js';

const page = async (path) => (await SELF.fetch(`https://example.com${path}`)).text();
const jsonLd = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .flatMap((m) => [].concat(JSON.parse(m[1])));

// Auditoría SEO/IA del 19-dic-2026: respuestas directas y datos de entidad.
describe('SEO: respuesta directa y datos de la empresa', () => {
  it('la portada no muestra el párrafo de precios y plazos bajo el título (Germán pidió sacarlo, 20-dic-2026)', async () => {
    const html = await page('/');
    expect(html).not.toContain('<p class="def">');
    expect(html).not.toContain('Atiéndeme la Pyme instala un asistente de IA');
  });

  it('Organization tiene logo, Facebook, teléfono y un @id que usa el Service', async () => {
    const ld = jsonLd(await page('/'));
    const org = ld.find((x) => x['@type'] === 'Organization');
    expect(org['@id']).toBe('https://atiendemelapyme.cl/#organizacion');
    expect(org.logo).toBe('https://atiendemelapyme.cl/icon-192.png');
    expect(org.sameAs).toContain('https://www.facebook.com/atiendemelapyme');
    expect(org.telephone).toBe('+56922053594');
    expect(org.contactPoint.telephone).toBe('+56922053594');
    const service = ld.find((x) => x['@type'] === 'Service');
    expect(service.provider['@id']).toBe(org['@id']);
  });

  it('el logo del marcado existe', async () => {
    const res = await SELF.fetch('https://example.com/icon-192.png');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/png');
  });

  it('las tarjetas de precios no nombran AgendaPro, que todavía no está integrado', async () => {
    const html = await page('/');
    expect(html).not.toContain('Google Calendar o Agenda Pro');
    expect(html).toContain('<li>Agenda automática en Google Calendar</li>');
    expect(html).not.toContain('AgendaPro a pedido');
  });

  it.each([...VERTICAL_SLUGS, ...TOPIC_SLUGS])('%s: explica qué no hace el asistente y enlaza la misma organización', async (slug) => {
    const html = await page(`/${slug}`);
    expect(html).toContain('<summary>¿Qué no hace el asistente?<');
    const ld = jsonLd(html);
    const faq = ld.find((x) => x['@type'] === 'FAQPage');
    expect(faq.mainEntity.map((q) => q.name)).toContain('¿Qué no hace el asistente?');
    const service = ld.find((x) => x['@type'] === 'Service');
    expect(service.provider['@id']).toBe('https://atiendemelapyme.cl/#organizacion');
  });
});
