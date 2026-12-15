import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';
import { CONSENT_SNIPPET } from '../src/lib/consent.js';

// Arreglos de la auditoría de diseño y UX (15-dic-2026).
const page = async (path) => (await SELF.fetch('https://example.com' + path)).text();

describe('auditoría de diseño y UX', () => {
  it('el banner de cookies es una barra baja que, en móvil, sube los botones fijos en vez de taparlos', () => {
    expect(CONSENT_SNIPPET).toContain('#cookie-banner{left:0;right:0;bottom:0;');
    expect(CONSENT_SNIPPET).toContain('body.cookie-open #atp-chat-btn,body.cookie-open .m-cta{margin-bottom:var(--cookie-h,0px);}');
    expect(CONSENT_SNIPPET).toContain("document.body.classList.toggle('cookie-open', open)");
    expect(CONSENT_SNIPPET).not.toContain('banner.hidden = false');
  });

  it('con el menú cerrado sus enlaces quedan fuera del orden de tabulación en todas las plantillas', async () => {
    for (const path of ['/', '/privacidad', '/terminos', '/onboarding', '/demo', '/chatbot-ia-para-veterinarias']) {
      const html = await page(path);
      expect(html, path).toContain('transform:translateX(105%);visibility:hidden;');
      expect(html, path).toContain('body.menu-open .menu-panel{transform:translateX(0);visibility:visible;');
    }
  });

  it('en escritorio el encabezado muestra Precios y el botón de la demo sin abrir el menú', async () => {
    const html = await page('/');
    expect(html).toContain('<nav class="nav-links" aria-label="Secciones">');
    expect(html).toContain('<a href="#precios">Precios</a>');
    expect(html).toContain('<a href="/demo" class="nav-cta" data-cta="nav_probar_demo">Probar demo gratis</a>');
  });

  it('"demo" es probar uno mismo; la conversación con el equipo se llama llamada', async () => {
    const html = await page('/');
    expect(html).not.toMatch(/Agendar demo|una demo de 20 minutos/);
    expect(html).toContain('Agenda una llamada de 20 minutos');
    expect(html).toContain('>Agendar llamada gratis</a>');
  });

  it('el chat de la landing retiene el foco y deja reintentar si falla la respuesta', async () => {
    const html = await page('/');
    expect(html).toContain("atpPanel.addEventListener('keydown', (e) => {");
    expect(html).toContain('function showRetry(msg, text, userBubble)');
    expect(html).not.toContain('Revisa la consola');
    expect(html).toContain('#atp-chat-close{margin-left:auto;width:44px;height:44px;');
  });

  it('el campo de la demo usa 16px (iPhone no hace zoom) y un error devuelve el mensaje al campo', async () => {
    const html = await page('/demo');
    expect(html).toContain('.demo-form input{flex:1;min-width:0;background:var(--bg);color:var(--text);border:none;padding:16px 20px;font-family:inherit;font-size:16px;}');
    expect(html).toContain('function failed(text, userMsg, why){');
  });

  it('en el onboarding toda la fila de cada casilla es su label', async () => {
    const html = await page('/onboarding');
    const items = html.match(/<li class="check-item">/g) || [];
    expect(items.length).toBeGreaterThan(0);
    expect(html.match(/<li class="check-item"><label><input type="checkbox"/g)).toHaveLength(items.length);
  });

  it('la landing declara tema oscuro para los controles nativos', async () => {
    expect(await page('/')).toContain('color-scheme:dark;');
  });
});

describe('auditoría de diseño y UX: segunda tanda', () => {
  it('el CSS del menú vive en un solo lugar y lo usan todas las plantillas', async () => {
    const { NAV_CSS } = await import('../src/lib/siteNav.js');
    for (const path of ['/', '/privacidad', '/terminos', '/onboarding', '/demo', '/chatbot-ia-para-veterinarias']) {
      const html = await page(path);
      expect(html, path).toContain(NAV_CSS);
      expect(html.split('.menu-panel{position:fixed').length, path).toBe(2);
    }
  });

  it('las páginas por rubro también muestran Precios y la demo en el encabezado de escritorio', async () => {
    const html = await page('/chatbot-ia-para-veterinarias');
    expect(html).toContain('<nav class="nav-links" aria-label="Secciones">');
    expect(html).toContain('<a href="/#precios">Precios</a>');
  });

  it('cada tarjeta de plan muestra su nombre corto', async () => {
    const html = await page('/');
    const names = [...html.matchAll(/<b class="plan-name">([^<]+)<\/b>/g)].map((m) => m[1]);
    expect(names).toEqual(['Básico', 'Recomendado', 'Experto']);
  });

  it('en ninguna página la conversación con el equipo se llama "demo"', async () => {
    for (const path of ['/', '/privacidad', '/demo', '/chatbot-ia-para-veterinarias', '/no-existe']) {
      expect(await page(path), path).not.toMatch(/Agendar demo|demo de 20 minutos/);
    }
  });
});

it('la tarjeta Recomendado no repite "RECOMENDADO" en una etiqueta encima de su nombre', async () => {
  expect(await page('/')).not.toContain('<div class="plan-badge">');
});
