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
    for (const path of ['/privacidad', '/terminos', '/onboarding', '/demo', '/chatbot-ia-para-veterinarias']) {
      const html = await page(path);
      // El menú es un <details>: cerrado, sus enlaces no existen para el teclado ni el lector de pantalla.
      expect(html, path).toContain('<details class="menu"><summary aria-label="Menú">');
      expect(html, path).not.toContain('menu-panel');
    }
  });

  it('en escritorio el encabezado muestra Precios y el botón de la demo sin abrir el menú', async () => {
    const home = await page('/');
    expect(home).toContain('<nav aria-label="Secciones">');
    expect(home).toContain('<a href="#precios">Precios</a>');
    expect(home).toContain('<a class="btn" href="/demo" data-cta="nav_probar_demo">Probar demo gratis</a>');
    const html = await page('/demo');
    expect(html).toContain('<nav aria-label="Secciones">');
    expect(html).toContain('data-cta="nav_probar_demo">Probar demo gratis</a>');
  });

  it('"demo" es probar uno mismo; la conversación con el equipo se llama llamada', async () => {
    const html = await page('/');
    expect(html).not.toMatch(/Agendar demo|una demo de 20 minutos/);
    expect(html).toContain('En una llamada de 20 minutos');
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
    expect(html).toMatch(/\.demo-form input\{[^}]*font-size:var\(--t2\);\}/);
    expect(html).toContain('--t2:16px');
    expect(html).toContain('function failed(text, userMsg, why){');
  });

  it('en el onboarding toda la fila de cada casilla es su label', async () => {
    const html = await page('/onboarding');
    const items = html.match(/<li class="check-item">/g) || [];
    expect(items.length).toBeGreaterThan(0);
    expect(html.match(/<li class="check-item"><label><input type="checkbox"/g)).toHaveLength(items.length);
  });

  it('el sitio declara tema claro para los controles nativos (diseño almacén)', async () => {
    for (const path of ['/', '/demo', '/terminos']) expect(await page(path), path).toContain(':root{color-scheme:light;');
  });
});

describe('auditoría de diseño y UX: segunda tanda', () => {
  it('el diseño (y el CSS del menú) vive en un solo lugar y lo usan todas las páginas (la portada tiene el suyo: landing-viva.test.js)', async () => {
    const { THEME_CSS } = await import('../src/lib/almacenTheme.js');
    for (const path of ['/privacidad', '/terminos', '/onboarding', '/demo', '/chatbot-ia-para-veterinarias', '/no-existe']) {
      const html = await page(path);
      expect(html, path).toContain(THEME_CSS);
      expect(html.split('.menu div{position:fixed').length, path).toBe(2);
      // Nada del diseño anterior (terminal negro) queda en las páginas.
      expect(html, path).not.toMatch(/JetBrains Mono|Space Grotesk|grid-bg|class="sec-num"/);
    }
  });

  it('las páginas por rubro también muestran Precios y la demo en el encabezado de escritorio', async () => {
    const html = await page('/chatbot-ia-para-veterinarias');
    expect(html).toContain('<nav aria-label="Secciones">');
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

describe('diseño almacén en todo el sitio (15-dic-2026)', () => {
  it('el chat de la landing parte eligiendo canal: aquí, WhatsApp, Facebook o Instagram', async () => {
    const html = await page('/');
    expect(html).toMatch(/<div id="atp-chat-panel" class="elige"/);
    expect(html).toContain('id="atp-chat-aqui"');
    expect(html).toContain('href="https://wa.me/56922053594?text=');
    // El canal de Facebook del chat abre Messenger, no el perfil de la página (Germán, 22-dic-2026).
    expect(html).toContain('href="https://m.me/atiendemelapyme" data-cta="chat_canal_facebook"');
    expect(html).toContain('href="https://ig.me/m/atiendemelapyme"');
    // Los planes y "Agendar llamada" saltan directo al chat de la página.
    expect(html).toContain("document.querySelectorAll('.plan-btn[data-plan], #cta-final-agendar')");
  });

  it('el pie es el mismo en todas las páginas, sin razón social ni RUT, y deja cambiar las cookies', async () => {
    for (const path of ['/', '/demo', '/chatbot-ia-para-veterinarias']) {
      const html = await page(path);
      const pie = html.slice(html.indexOf('<footer class="pie">'));
      expect(pie, path).toContain('class="cookie-settings"');
      expect(pie, path).not.toMatch(/HIGH LIFE|RUT/i);
    }
  });

  it('las páginas ya no dicen Messenger en sus textos de canales', async () => {
    for (const path of ['/', '/chatbot-ia-para-veterinarias']) {
      const html = await page(path);
      expect(html, path).toContain('Instagram y Facebook');
      expect(html, path).not.toMatch(/Instagram y Messenger|\+ Messenger/);
    }
  });
});

describe('landing con menos ruido (15-dic-2026)', () => {
  it('sin textos repetidos ni tarjetas inclinadas', async () => {
    const html = await page('/');
    expect(html).not.toContain('class="pie-precios"');
    expect(html).not.toContain('class="extra-nota"');
    expect(html).not.toContain('class="tarjeta"');
    expect(html).not.toContain('¿Prefieres verlo con tu caso?');
    expect(html).not.toMatch(/\.(rubro|papel|plan):nth-child\(\d\)\{transform:rotate/);
  });
});

describe('onboarding: contraste y avisos (15-dic-2026)', () => {
  it('el enlace de ayuda va en blanco sobre la portada oscura y los avisos no son una barra lateral', async () => {
    const html = await page('/onboarding');
    expect(html).toContain('.ob-help a{color:#fff}');
    expect(html).not.toContain('.ob-help a{color:var(--rojo)');
    expect(html).not.toContain('border-left-width:8px');
  });

  it('segunda tanda: campos con name, puntos suspensivos tipográficos y botón flotante con área segura', async () => {
    const home = await page('/');
    expect(home).toContain('id="atp-chat-input" name="mensaje"');
    expect(home).toContain('right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom))');
    expect(home).not.toContain('escribiendo...');
    expect(await page('/demo')).toContain('id="demoInput" name="mensaje"');
    expect(CONSENT_SNIPPET).toContain('font-size:14px;line-height:1.4');
  });

});

describe('auditoría Unslop (15-dic-2026)', () => {
  it('todas las páginas cargan la misma letra desde el sitio, sin pedirla a terceros', async () => {
    for (const path of ['/', '/demo', '/onboarding', '/terminos', '/privacidad', '/no-existe', '/chatbot-ia-para-veterinarias', '/chatbot-whatsapp-para-pymes']) {
      const html = await page(path);
      expect(html, path).toContain('<link rel="preload" href="/fuentes/inter.woff2" as="font"');
      expect(html, path).toContain('@font-face{font-family:Inter;src:url(/fuentes/inter.woff2)');
      expect(html, path).not.toMatch(/fonts\.g(oogleapis|static)\.com/);
      expect(html, path).not.toMatch(/\bAnton\b/);
    }
  });

  it('el pie y el encabezado llaman igual a la misma sección, y el menú del celular tiene su ícono', async () => {
    const html = await page('/demo');
    expect(html.match(/<a href="\/#solucion">Funciones<\/a>/g)).toHaveLength(3);
    expect(html).toContain('<summary aria-label="Menú"><svg');
    expect(html).toContain('d="M4 8h16"');
  });

  it('ningún rubro usa el ícono de destellos, la señal más típica de "hecho con IA"', async () => {
    const html = await page('/');
    expect(html).not.toContain('M9.937 15.5A2');
  });

  it('botones con un solo radio: el de la demo es igual en el menú y en la portada', async () => {
    const html = await page('/demo');
    expect(html).toMatch(/\.btn\{[^}]*border-radius:99px/);
    expect(html).toContain('<a class="btn" href="/demo" data-cta="nav_probar_demo">');
  });

  it('sin hover que gira o crece, sin halo que late, sin sombras duras', async () => {
    for (const path of ['/terminos', '/demo', '/onboarding', '/chatbot-ia-para-clinicas-dentales']) {
      const html = await page(path);
      expect(html, path).not.toMatch(/rotate\(-1\.?5?deg\)|scale\(1\.0\d\)|attnPulse/);
      expect(html, path).not.toMatch(/box-shadow:\d+px \d+px 0 var/);
    }
    expect(await page('/')).toContain('#atp-chat-btn.attn{animation:attnHop .5s var(--ease) 1}');
  });
});

describe('sin prueba gratis ni clientes fundadores en el sitio (Germán, 15-dic-2026)', () => {
  it('la prueba de 14 días la ofrece Germán en conversación directa: no aparece en la landing ni en las páginas por rubro', async () => {
    // "Prueba gratis" sí puede aparecer: es la demo sin registro de /demo, no la prueba de 14 días.
    const sitemap = await page('/sitemap.xml');
    const paths = [...sitemap.matchAll(/<loc>https:\/\/atiendemelapyme\.cl([^<]*)<\/loc>/g)].map((m) => m[1] || '/');
    expect(paths.length).toBeGreaterThan(3);
    for (const path of paths) {
      const html = await page(path);
      expect(html).not.toMatch(/fundador|primeros 5 clientes|14 d[ií]as gratis|probarlo antes de pagar/i);
    }
  });
});

describe('prueba como cliente (16-dic-2026)', () => {
  it('en el celular el chat abierto ocupa la pantalla y esconde la barra y el botón flotante', async () => {
    const html = await page('/');
    expect(html).toContain('body.chat-abierto .flotante{display:none}');
    expect(html).toContain('#atp-chat-panel{left:0;right:0;bottom:0;top:auto;width:auto;max-height:100dvh;height:100dvh;');
    expect(html).toContain("document.body.classList.toggle('chat-abierto', abierto)");
  });
});

describe('onboarding como cliente (16-dic-2026)', () => {
  it('no promete construir un sitio a todos ni usa "//" de terminal en los títulos', async () => {
    const html = await page('/onboarding');
    expect(html).not.toContain('Construimos el sitio');
    expect(html).toContain('y armamos tu página web, si la contrataste');
    expect(html).not.toContain('<b>//</b>');
  });
});

describe('movimientos que se sienten premium (Germán, 21-dic-2026)', () => {
  it('entre páginas el contenido se funde, solo si la persona no pidió menos movimiento', async () => {
    expect(await page('/')).toContain('@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}');
    for (const path of ['/demo', '/chatbot-ia-para-veterinarias', '/terminos']) {
      const html = await page(path);
      expect(html, path).toContain('@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}');
      expect(html, path).toContain('::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}');
    }
  });

  it('1. crossfade: los rubros de /demo cambian con un fundido', async () => {
    const demo = await page('/demo');
    expect(demo).toContain('.demo-chat{view-transition-name:demo-chat}');
    expect(demo).toContain('fundir(function(){ pintar(key); })');
    expect(demo).toContain("if (!document.startViewTransition || quieto) { cambio(); return; }");
  });

  it('2. elemento compartido: /demo marca el rubro que recibe el que se tocó en otra página', async () => {
    const demo = await page('/demo');
    expect(demo).toContain('.demo-rubro[aria-pressed="true"]{background:#fff;color:var(--az);view-transition-name:rubro-elegido}');
    expect(demo).toContain("nav.type === 'navigate'");
  });

  it('4. desenfoque: con el chat abierto la página de atrás se desenfoca y tocarla cierra el chat', async () => {
    const html = await page('/');
    expect(html).toContain('<div class="atp-velo" aria-hidden="true"></div>');
    expect(html).toMatch(/\.atp-velo\{[^}]*backdrop-filter:blur\(6px\)/);
    expect(html).toContain('body.chat-abierto .atp-velo{opacity:1;visibility:visible');
    expect(html).toContain("velo.addEventListener('click', () => document.getElementById('atp-chat-close').click())");
  });
});
