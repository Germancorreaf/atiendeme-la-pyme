import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';
import { VERTICAL_SLUGS, TOPIC_SLUGS } from '../src/lib/vertical-pages.js';
import { buildSystemPrompt } from '../src/lib/dominga-prompt.js';

const page = async (path) => (await SELF.fetch(`https://example.com${path}`)).text();
const visibleText = (html) => html
  .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ');

const HEALTH = ['clinicas-dentales', 'veterinarias', 'centros-medicos', 'kinesiologos', 'psicologos', 'nutricionistas', 'podologos', 'fonoaudiologos-y-terapeutas'];

describe('páginas por rubro (SEO)', () => {
  it('hay 12 rubros (nutrición, podología, fono y pilates desde el 22-dic-2026)', () => {
    expect(VERTICAL_SLUGS).toHaveLength(12);
  });

  it.each(VERTICAL_SLUGS)('%s: título con la búsqueda, contenido suficiente y datos estructurados', async (slug) => {
    const res = await SELF.fetch(`https://example.com/${slug}`);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toMatch(/<h1>Chatbot con IA para [^<]+<\/h1>/);
    expect(html).toContain(`<link rel="canonical" href="https://atiendemelapyme.cl/${slug}">`);
    expect(visibleText(html).split(' ').length).toBeGreaterThan(700);

    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    expect(ld.map((x) => x['@type'])).toEqual(['Service', 'FAQPage', 'BreadcrumbList']);
    expect(ld[1].mainEntity.length).toBeGreaterThanOrEqual(6);
  });

  it.each(VERTICAL_SLUGS)('%s: honesta y con el tono de la marca', async (slug) => {
    const text = visibleText(await page(`/${slug}`));
    // La conversación de muestra se declara como ejemplo, no como un cliente real.
    expect(text).toMatch(/Ejemplo ilustrativo: no es un cliente real/);
    // Tono chileno neutro, sin modismos ni fórmulas formales.
    expect(text).not.toMatch(/al tiro|altiro|al toque|cachai|estimado|usted/i);
    // El asistente del negocio no es Dominga: se presenta como asistente del negocio.
    expect(text).not.toContain('Dominga');
    // "Fuera de horario" ya lo dice la página: no se repite como punto de la lista.
    expect(text.match(/Responde fuera de horario/g)).toBeNull();
    // Nada de clientes ni resultados inventados.
    expect(text).not.toMatch(/clientes satisfechos|casos de éxito|\d+\s?% (más|menos)/i);
    // El asistente del cliente lleva el nombre de su negocio, no el de Dominga
    // (Dominga es la asistente de ventas de Atiéndeme la Pyme).
    expect(text).not.toMatch(/Dominga, la asistente de IA de Atiéndeme la Pyme, responde/);
  });

  it.each(HEALTH)('chatbot-ia-para-%s: aclara que no da indicaciones clínicas', async (rubro) => {
    const text = visibleText(await page(`/chatbot-ia-para-${rubro}`));
    expect(text).toMatch(/no (da|entrega) indicaciones clínicas|no diagnostica|no da apoyo psicológico|no da indicaciones médicas/i);
  });

  it('los precios coinciden con los de Dominga (y la landing)', async () => {
    const prompt = buildSystemPrompt();
    for (const slug of VERTICAL_SLUGS) {
      const text = visibleText(await page(`/${slug}`));
      for (const price of ['$89.990', '$45.990', '$129.990', '$99.990', '$399.990', '$166.990']) {
        expect(text).toContain(price);
        expect(prompt).toContain(price);
      }
    }
  });

  it('el sitemap, el pie de la landing y llms.txt incluyen todos los rubros', async () => {
    const sitemap = await page('/sitemap.xml');
    const home = await page('/');
    const llms = await page('/llms.txt');
    for (const slug of VERTICAL_SLUGS) {
      expect(sitemap).toContain(`<loc>https://atiendemelapyme.cl/${slug}</loc>`);
      expect(home).toContain(`href="/${slug}"`);
      expect(llms).toContain(`https://atiendemelapyme.cl/${slug}`);
    }
  });

  it('las descripciones ajustadas por Search Console caben en el resultado de Google (≤ 160)', async () => {
    for (const path of ['/', '/chatbot-ia-para-centros-medicos', '/chatbot-ia-para-kinesiologos']) {
      const html = await page(path);
      const desc = html.match(/<meta name="description" content="([^"]*)"/)[1];
      expect(desc.length).toBeLessThanOrEqual(160);
      expect(desc).not.toContain('{{');
    }
  });

  it('cada página enlaza a los demás rubros', async () => {
    const html = await page(`/${VERTICAL_SLUGS[0]}`);
    for (const slug of VERTICAL_SLUGS.slice(1)) expect(html).toContain(`href="/${slug}"`);
  });
});

describe('página de WhatsApp para pymes (SEO)', () => {
  const slug = 'chatbot-whatsapp-para-pymes';

  it('existe aparte de los 12 rubros', () => {
    expect(TOPIC_SLUGS[0]).toBe(slug);
    expect(VERTICAL_SLUGS).not.toContain(slug);
  });

  it('título, descripción, contenido y datos estructurados', async () => {
    const res = await SELF.fetch(`https://example.com/${slug}`);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('<h1>Chatbot de WhatsApp con IA para pymes</h1>');
    expect(html).toContain(`<link rel="canonical" href="https://atiendemelapyme.cl/${slug}">`);
    const desc = html.match(/<meta name="description" content="([^"]*)"/)[1];
    expect(desc.length).toBeLessThanOrEqual(160);
    expect(visibleText(html).split(' ').length).toBeGreaterThan(700);
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    expect(ld.map((x) => x['@type'])).toEqual(['Service', 'FAQPage', 'BreadcrumbList']);
    for (const s of VERTICAL_SLUGS) expect(html).toContain(`href="/${s}"`);
  });

  it('honesta: ejemplo declarado, cobro de Meta y planes con WhatsApp', async () => {
    const text = visibleText(await page(`/${slug}`));
    expect(text).toMatch(/Ejemplo ilustrativo: no es un cliente real/);
    expect(text).toMatch(/Meta cobra aparte/);
    expect(text).toMatch(/El Recomendado y el Experto/);
    expect(text).not.toMatch(/oficial|partner|al tiro|cachai|estimado|usted|clientes satisfechos|casos de éxito/i);
  });

  it('está en el sitemap, en el pie de la landing, en llms.txt y la enlazan los rubros', async () => {
    expect(await page('/sitemap.xml')).toContain(`<loc>https://atiendemelapyme.cl/${slug}</loc>`);
    expect(await page('/')).toContain(`href="/${slug}"`);
    expect(await page('/llms.txt')).toContain(`https://atiendemelapyme.cl/${slug}`);
    expect(await page(`/${VERTICAL_SLUGS[0]}`)).toContain(`href="/${slug}"`);
  });

  it('con barra final redirige a la URL sin barra', async () => {
    const res = await SELF.fetch(`https://example.com/${slug}/`, { redirect: 'manual' });
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe(`https://example.com/${slug}`);
  });
});

describe('páginas por tema: agendar por WhatsApp, Instagram y fuera de horario (SEO)', () => {
  const TEMAS = {
    'agendar-horas-por-whatsapp': 'Agendar horas por WhatsApp con IA',
    'chatbot-instagram-para-negocios': 'Chatbot de Instagram con IA para tu negocio',
    'atencion-fuera-de-horario': 'Responde los mensajes que llegan fuera de horario'
  };

  it('son páginas por tema, no rubros', () => {
    expect(TOPIC_SLUGS).toEqual(['chatbot-whatsapp-para-pymes', ...Object.keys(TEMAS)]);
    for (const slug of Object.keys(TEMAS)) expect(VERTICAL_SLUGS).not.toContain(slug);
  });

  it.each(Object.entries(TEMAS))('%s: título, descripción, datos estructurados y teléfono', async (slug, h1) => {
    const res = await SELF.fetch(`https://example.com/${slug}`);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain(`<h1>${h1}</h1>`);
    expect(html).toContain(`<link rel="canonical" href="https://atiendemelapyme.cl/${slug}">`);
    expect(html.match(/<title>([^<]*)<\/title>/)[1].length).toBeLessThanOrEqual(60);
    expect(html.match(/<meta name="description" content="([^"]*)"/)[1].length).toBeLessThanOrEqual(160);
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    expect(ld.map((x) => x['@type'])).toEqual(['Service', 'FAQPage', 'BreadcrumbList']);
    expect(html).toContain(`src="/landing/rubros/${slug}.webp"`);
    const text = visibleText(html);
    expect(text).toMatch(/Ejemplo ilustrativo: no es un cliente real/);
    expect(text).not.toMatch(/oficial|partner|al tiro|cachai|estimado|usted|clientes satisfechos|casos de éxito|24\/7/i);
  });

  it('dicen lo que el producto no hace', async () => {
    const agenda = visibleText(await page('/agendar-horas-por-whatsapp'));
    expect(agenda).toMatch(/¿Puede cambiar o cancelar una hora\? Hoy no\./);
    expect(agenda).toMatch(/hasta 3 horas al día/);
    const ig = visibleText(await page('/chatbot-instagram-para-negocios'));
    expect(ig).toMatch(/¿Responde los comentarios de las publicaciones\? No\./);
    expect(ig).toMatch(/notas de voz las entiende solo en WhatsApp/);
  });

  it('están en el sitemap, en llms.txt, en el pie y se enlazan entre sí y desde los rubros', async () => {
    const sitemap = await page('/sitemap.xml');
    const llms = await page('/llms.txt');
    const inicio = await page('/');
    const rubro = await page(`/${VERTICAL_SLUGS[0]}`);
    for (const slug of Object.keys(TEMAS)) {
      expect(sitemap).toContain(`<loc>https://atiendemelapyme.cl/${slug}</loc>`);
      expect(llms).toContain(`https://atiendemelapyme.cl/${slug}`);
      expect(inicio).toContain(`href="/${slug}"`);
      expect(rubro).toContain(`href="/${slug}"`);
      const html = await page(`/${slug}`);
      for (const otro of TOPIC_SLUGS.filter((s) => s !== slug)) expect(html).toContain(`href="/${otro}"`);
    }
  });
});
