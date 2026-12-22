import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';

// Germán (22-dic-2026) pidió decir que somos Tech Provider de Meta y mostrar respaldo de Google.
// Solo lo comprobable: Meta aprobó acceso avanzado a WhatsApp, Instagram y Messenger y el negocio
// está verificado; con Google solo hay integración con Calendar, no una certificación.
const page = async (path) => (await SELF.fetch('https://example.com' + path)).text();
const visible = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');

describe('respaldo de Meta y Google en la portada', () => {
  it('muestra Tech Provider de Meta, empresa verificada y Google Calendar', async () => {
    const html = visible(await page('/'));
    expect(html).toContain('class="respaldo"');
    expect(html).toContain('Tech Provider de Meta');
    expect(html).toContain('Empresa verificada por Meta');
    expect(html).toContain('Agenda en tu Google Calendar');
  });

  it('los logos son de los productos con los que funciona, con su nombre al lado y el aviso de marcas', async () => {
    const html = visible(await page('/'));
    const logos = html.split('<ul class="logos">')[1].split('</ul>')[0];
    for (const n of ['WhatsApp', 'Messenger', 'Instagram', 'Google Calendar']) expect(logos).toContain(`</svg>${n}</li>`);
    expect(html).toContain('son marcas de Meta Platforms, Inc.');
    expect(html).toContain('Google Calendar es una marca de Google LLC');
  });

  it('no afirma lo que no se puede comprobar ni usa sellos de partner', async () => {
    const html = visible(await page('/')).toLowerCase();
    for (const frase of ['certificad', 'certificación', 'certificaciones', 'partner', 'socio oficial', 'google verific']) {
      expect(html).not.toContain(frase);
    }
  });

  it('la pregunta frecuente de las claves repite lo mismo para Google', async () => {
    const html = await page('/');
    const datos = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const faq = datos.find((d) => d['@type'] === 'FAQPage');
    const claves = faq.mainEntity.find((q) => q.name === '¿Tengo que entregar mis claves?');
    expect(claves.acceptedAnswer.text).toContain('Tech Provider de Meta');
  });
});
