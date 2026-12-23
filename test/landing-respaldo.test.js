import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';

// Germán (22-dic-2026) pidió decir que somos Tech Provider de Meta, con logos y "muy pro", y sin Google.
// Solo lo comprobable: Meta aprobó acceso avanzado a WhatsApp, Instagram y Messenger y el negocio está
// verificado. Los logos son los de los kits de marca de Meta, con su nombre al lado; sin sellos de partner.
const page = async (path) => (await SELF.fetch('https://example.com' + path)).text();
const visible = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
const seccion = (html) => html.split('<section class="sec meta" id="meta"')[1].split('</section>')[0];

describe('respaldo de Meta en la portada', () => {
  it('dice Tech Provider de Meta y empresa verificada, en pocas palabras', async () => {
    const s = seccion(visible(await page('/')));
    expect(s).toContain('<h2 id="meta-t">Empresa verificada por Meta.</h2>');
    expect(s).toContain('<p class="sub">Somos Tech Provider de Meta.</p>');
    expect(s).not.toContain('class="datos"');
  });

  it('muestra los logos de WhatsApp, Messenger e Instagram con sus colores y su nombre', async () => {
    const s = seccion(visible(await page('/')));
    for (const n of ['WhatsApp', 'Messenger', 'Instagram']) expect(s).toContain(`</svg></span>${n}</li>`);
    expect(s).toContain('fill="#25d366"');
    expect(s).toContain('fill="#0866ff"');
    expect(s).toContain('id="ig-a"');
    // El logo de Meta queda fuera hasta que su equipo de marca apruebe la solicitud (22-dic-2026).
    expect(s).not.toContain('class="meta-logo"');
    expect(s).toContain('son marcas de Meta Platforms, Inc.');
  });

  it('no habla de Google ni afirma certificaciones o alianzas que no existen', async () => {
    const html = visible(await page('/'));
    expect(seccion(html)).not.toContain('Google');
    for (const frase of ['certificad', 'certificación', 'certificaciones', 'partner', 'socio oficial']) {
      expect(html.toLowerCase()).not.toContain(frase);
    }
  });

  it('la pregunta frecuente de las claves lo repite para buscadores', async () => {
    const html = await page('/');
    const datos = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const faq = datos.find((d) => d['@type'] === 'FAQPage');
    const claves = faq.mainEntity.find((q) => q.name === '¿Tengo que entregar mis claves?');
    expect(claves.acceptedAnswer.text).toContain('Tech Provider de Meta');
  });
});
