import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';

// Germán (27-dic-2026) pidió una franja de confianza bajo la portada, como la de una imagen de ejemplo
// (Meta Business Partner, Google App verificada, plugin de WordPress). Revisado ese día:
// - Meta: empresa verificada y app con acceso avanzado aprobado a WhatsApp, Instagram y Messenger
//   (lo que pide Meta a un Tech Provider). No es Meta Business Partner: ese es otro programa.
// - Google: el proyecto de Calendar no está verificado (no pide permisos que lo exijan, y cada cliente
//   comparte su calendario con la cuenta del sistema). Por eso "Funciona con Google Calendar", en texto.
// - WordPress: sin plugin publicado, queda fuera.
// Sin logos ni íconos: Meta respondió (23-dic) que ser Tech Provider no da derecho a logo y que se diga
// solo en texto, nombrando a la empresa; Google prefiere texto.
const page = async (path) => (await SELF.fetch('https://example.com' + path)).text();
const visible = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
const franja = (html) => html.split('<section class="sellos"')[1].split('</section>')[0];

describe('franja de sellos en la portada', () => {
  it('muestra solo lo comprobado, justo después de la portada', async () => {
    const html = visible(await page('/'));
    const s = franja(html);
    expect(s).toContain('<b>Atiéndeme la Pyme es Tech Provider de Meta.</b>Empresa verificada por Meta');
    expect(s).toContain('<b>Funciona con Google Calendar</b>');
    expect(s).toContain('<b>WhatsApp, Instagram y Facebook</b>');
    expect(html.indexOf('<section class="sellos"')).toBeGreaterThan(html.indexOf('<p class="nota">'));
    expect(html.indexOf('<section class="sellos"')).toBeLessThan(html.indexOf('Hecho para que confíes.'));
  });

  it('no dice partner, app verificada por Google ni plugin, y no usa logos de terceros', async () => {
    const s = franja(visible(await page('/'))).toLowerCase();
    for (const frase of ['partner', 'app verificada', 'verificada por google', 'plugin', 'wordpress', 'oficial']) {
      expect(s).not.toContain(frase);
    }
    // Meta (Brand Resource Center, 23-dic-2026): Tech Provider no da derecho a logo; solo texto.
    expect(s).not.toContain('<svg');
    expect(s).not.toContain('<img');
  });

  it('lleva la línea de marcas de Google y aclara que no somos parte de Meta ni de Google', async () => {
    const s = franja(visible(await page('/')));
    expect(s).toContain('Google Calendar es una marca de Google LLC.');
    expect(s).toContain('Atiéndeme la Pyme no es parte de Meta ni de Google.');
  });
});
