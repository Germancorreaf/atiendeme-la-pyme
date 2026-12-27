import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';

// Germán (27-dic-2026) pidió una franja de confianza bajo la portada. Revisado ese día:
// - Meta: empresa verificada y app con acceso avanzado aprobado a WhatsApp, Instagram y Messenger
//   (lo que pide Meta a un Tech Provider). No es Meta Business Partner ni tiene Meta Verified.
//   El Brand Resource Center de Meta respondió (23-dic) que ser Tech Provider no da derecho a su logo:
//   se dice solo en texto. Por eso va un escudo propio, sin el logo de Meta ni algo que lo imite.
// - Google: el proyecto de Calendar no está verificado; se dice "Funciona con Google Calendar", con el
//   ícono oficial del kit de Google Workspace junto a su nombre (uso de compatibilidad).
// - WordPress: sin plugin publicado, queda fuera.
// Diseño elegido por Germán: vidrio 7% sobre el negro, esquinas suaves, íconos chicos.
const page = async (path) => (await SELF.fetch('https://example.com' + path)).text();
const visible = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
const franja = (html) => html.split('<section class="sellos"')[1].split('</section>')[0];

describe('franja de sellos en la portada', () => {
  it('muestra solo lo comprobado, justo después de la portada', async () => {
    const html = visible(await page('/'));
    const s = franja(html);
    expect(s).toContain('<b>Verificados por Meta</b>para WhatsApp, Instagram y Facebook');
    expect(s).toContain('<b>Funciona con Google Calendar</b>');
    expect(s).toContain('<b>Sin entregar tus claves</b>');
    expect(s).toContain('Atiéndeme la Pyme es Tech Provider de Meta.');
    expect(html.indexOf('<section class="sellos"')).toBeGreaterThan(html.indexOf('<p class="nota">'));
    expect(html.indexOf('<section class="sellos"')).toBeLessThan(html.indexOf('Hecho para que confíes.'));
  });

  it('no dice partner, app verificada por Google ni plugin, y no usa el logo de Meta', async () => {
    const s = franja(visible(await page('/'))).toLowerCase();
    for (const frase of ['partner', 'app verificada', 'verificada por google', 'plugin', 'wordpress', 'oficial', 'respald', 'recomend']) {
      expect(s).not.toContain(frase);
    }
    // Solo dos íconos propios (escudo y candado) y el de Google Calendar; ninguno de Meta.
    expect(s.split('<svg').length - 1).toBe(2);
    expect(s).not.toMatch(/#0866ff|#0081fb|#0064e0/);
    expect([...s.matchAll(/<img [^>]*src="([^"]+)"/g)].map((m) => m[1])).toEqual(['/landing/google-calendar.png']);
  });

  it('no reutiliza clases de la portada (".esc" es el contenedor de 100vh del teléfono)', async () => {
    const s = franja(visible(await page('/')));
    expect(s).not.toMatch(/class="[^"]*\besc\b/);
  });

  it('el ícono de Google Calendar va junto a su nombre', async () => {
    const s = franja(visible(await page('/')));
    expect(s).toMatch(/google-calendar\.png"[^>]*><\/span><span class="tx"><b>Funciona con Google Calendar<\/b>/);
  });

  it('lleva las líneas de marcas y aclara que no somos parte de Meta ni de Google', async () => {
    const s = franja(visible(await page('/')));
    expect(s).toContain('WhatsApp, Instagram y Facebook son marcas de Meta Platforms, Inc.');
    expect(s).toContain('Google Calendar es una marca de Google LLC.');
    expect(s).toContain('Atiéndeme la Pyme no es parte de Meta ni de Google. Es proveedor tecnológico autorizado por Meta y se conecta a Google Calendar con tu permiso.');
  });
});
