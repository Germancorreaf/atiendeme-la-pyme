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
      // El menú es un <details>: cerrado, sus enlaces no existen para el teclado ni el lector de pantalla.
      expect(html, path).toMatch(/<details class="menu">\s*<summary>Menú/);
      expect(html, path).not.toContain('menu-panel');
    }
  });

  it('en escritorio el encabezado muestra Precios y el botón de la demo sin abrir el menú', async () => {
    const html = await page('/');
    expect(html).toContain('<nav class="nav-links" aria-label="Secciones">');
    expect(html).toContain('<a href="#precios">Precios</a>');
    expect(html).toContain('<a class="cta" href="/demo" data-cta="nav_probar_demo">Probar demo gratis</a>');
  });

  it('"demo" es probar uno mismo; la conversación con el equipo se llama llamada', async () => {
    const html = await page('/');
    expect(html).not.toMatch(/Agendar demo|una demo de 20 minutos/);
    expect(html).toContain('En una llamada de 20 minutos');
    expect(html).toContain(' Agendar llamada gratis</a>');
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
    expect(html).toMatch(/\.demo-form input\{[^}]*font-size:16px;\}/);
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
  it('el diseño (y el CSS del menú) vive en un solo lugar y lo usan todas las páginas', async () => {
    const { THEME_CSS } = await import('../src/lib/almacenTheme.js');
    for (const path of ['/', '/privacidad', '/terminos', '/onboarding', '/demo', '/chatbot-ia-para-veterinarias', '/no-existe']) {
      const html = await page(path);
      expect(html, path).toContain(THEME_CSS);
      expect(html.split('.menu .panel{position:absolute').length, path).toBe(2);
      // Nada del diseño anterior (terminal negro) queda en las páginas.
      expect(html, path).not.toMatch(/JetBrains Mono|Space Grotesk|grid-bg|class="sec-num"/);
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

describe('diseño almacén en todo el sitio (15-dic-2026)', () => {
  it('el chat de la landing parte eligiendo canal: aquí, WhatsApp, Facebook o Instagram', async () => {
    const html = await page('/');
    expect(html).toMatch(/<div id="atp-chat-panel" class="elige"/);
    expect(html).toContain('id="atp-chat-aqui"');
    expect(html).toContain('href="https://wa.me/56922053594?text=');
    expect(html).toContain('href="https://www.facebook.com/atiendemelapyme"');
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

describe('landing más despejada (15-dic-2026, segunda vuelta)', () => {
  it('sin tabla comparativa ni bloque de horario; 4 preguntas visibles y en el JSON-LD', async () => {
    const html = await page('/');
    expect(html).not.toContain('class="comparar"');
    expect(html).not.toContain('class="nota horario"');
    const visibles = html.split('<div class="nota faq">')[1].split('</div>')[0].match(/<details>/g);
    expect(visibles).toHaveLength(4);
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema.org","@type":"FAQPage".*?)<\/script>/)[1]);
    expect(ld.mainEntity).toHaveLength(4);
  });
});

it('la cinta en movimiento se puede pausar con un botón discreto (WCAG 2.2.2)', async () => {
  const html = await page('/');
  expect(html).toContain('<button type="button" class="pausa" aria-pressed="false" aria-label="Pausar la cinta en movimiento">');
  expect(html).toMatch(/\.pausa\{[^}]*border:0;[^}]*font-size:14px/);
  expect(html).toContain('.pausa:hover,.pausa:focus-visible{color:var(--am)}');
});

describe('onboarding: contraste y avisos (15-dic-2026)', () => {
  it('el enlace de ayuda va en tinta (el rojo sobre mostaza no llega a 4,5:1) y los avisos no son una barra lateral', async () => {
    const html = await page('/onboarding');
    expect(html).toContain('.ob-help a{color:var(--ink);font-weight:800;');
    expect(html).not.toContain('.ob-help a{color:var(--rojo)');
    expect(html).not.toContain('border-left-width:8px');
  });

  it('segunda tanda: campos con name, puntos suspensivos tipográficos y botón flotante con área segura', async () => {
    const home = await page('/');
    expect(home).toContain('id="atp-chat-input" name="mensaje"');
    expect(home).toContain('right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom))');
    expect(home).not.toContain('escribiendo...');
    expect(await page('/demo')).toContain('id="demoInput" name="mensaje"');
    expect(CONSENT_SNIPPET).toContain('font-size:13px;line-height:1.4');
  });

  it('hero estable al cargar la tipografía y globo azul del iPhone con contraste suficiente', async () => {
    const home = await page('/');
    expect(home).toContain('.lado{position:relative;align-self:start;');
    expect(home).toContain('@media (min-width:901px){.hero h1{height:3.6em}}');
    // El globo de salida ahora es tinta sobre papel (ver iPhones integrados, Unslop).
    expect(home).toContain('.hp-ig-body .hp-msg.out{align-self:flex-end;background:var(--ink);color:var(--blanco);}');
  });
});

describe('auditoría Unslop (15-dic-2026)', () => {
  it('Anton no recibe negrita falsa: solo existe en peso 400', async () => {
    const html = await page('/');
    expect(html).toContain('font:500 17px/1.55 var(--texto);font-synthesis:none;');
    expect(html).toContain('family=Archivo:wght@400;500;600;800');
    expect(html).toContain('.logo{font-family:var(--cartel);font-weight:400;');
    expect(html).toContain('.plan .plan-name{font-weight:400}');
    expect(html).toContain('.plan .precio{margin-top:18px;font-family:var(--cartel);font-weight:400;');
  });

  it('la descripción de cada plan va sin mayúsculas espaciadas y con alto fijo para alinear los precios', async () => {
    const html = await page('/');
    expect(html).toContain('.plan .desc{margin-top:6px;min-height:2.8em;');
    expect(html).not.toMatch(/\.plan \.desc\{[^}]*text-transform:uppercase/);
  });

  it('el rojo marca solo el h1, el título de precios y las acciones; los demás títulos e íconos van en tinta', async () => {
    const html = await page('/');
    const h2s = html.match(/<h2 id="t-[a-z]+">.*?<\/h2>/g);
    expect(h2s.filter((h) => h.includes('class="red')).map((h) => h.slice(8, 15))).toEqual(['t-pre">']);
    expect(html).toContain('.rubro .ico{font-size:28px;color:var(--ink)}');
    expect(html).toContain('.faq summary .ico{color:var(--ink)}');
  });

  it('ningún rubro usa el ícono de destellos, la señal más típica de "hecho con IA"', async () => {
    const html = await page('/');
    expect(html).not.toContain('M9.937 15.5A2');
  });

  it('un solo ritmo: secciones de 88 px, sin doble espacio entre secciones del mismo fondo y 40 px del título al contenido', async () => {
    const html = await page('/');
    expect(html).toContain('@media (min-width:901px){section{padding:88px 0}}');
    expect(html).toContain('section:not(.negra)+section:not(.negra){padding-top:0}');
    for (const sel of ['.rubros{margin-top:40px;', '.planes{margin-top:40px;', '.faq{margin-top:40px}']) expect(html).toContain(sel);
  });

  it('botones con un solo radio: el de la demo es igual en el menú y en la portada', async () => {
    const html = await page('/');
    expect(html).toMatch(/\.btn\{[^}]*border-radius:12px/);
    expect(html).toMatch(/\.top nav \.cta\{[^}]*border-radius:12px/);
    expect(html).not.toMatch(/\.top nav \.cta\{[^}]*border-radius:999px/);
  });

  it('sin hover que gira o crece, sin halo que late y sin decoraciones vacías', async () => {
    const html = await page('/');
    expect(html).not.toContain('rotate(-1.5deg) scale(1.03)');
    expect(html).not.toContain('scale(1.02)');
    expect(html).toContain('.btn:hover{transform:translate(2px,2px);box-shadow:2px 2px 0 var(--ink);background:var(--ink);color:var(--am)}');
    expect(html).not.toContain('attnPulse');
    expect(html).toContain('#atp-chat-btn.attn{animation:attnHop .5s var(--ease) 1}');
    expect(html).not.toContain('<span class="n">');
    expect(html).not.toMatch(/<span class="hp-av[^"]*">\+<\/span>/);
  });

  it('la banda de canales usa las dos columnas en escritorio', async () => {
    const html = await page('/');
    expect(html).toMatch(/<section id="canales" class="negra"[^>]*>\s*<div class="in dos">\s*<h2 id="t-can">/);
  });

  it('los iPhones del inicio usan el marco, la sombra dura, la tipografía y la paleta del sitio, con un rótulo por canal', async () => {
    const html = await page('/');
    const css = html.slice(html.indexOf('/* 3 iPhones'), html.indexOf('.lado .tabs{display:none}'));
    expect(css).toContain('background:var(--ink);border:.2em solid var(--ink);box-shadow:.75em .75em 0 var(--rojo);');
    expect(css).toContain('font-family:var(--texto);');
    expect(css).not.toMatch(/linear-gradient|#1D6FD0|#d9fdd3|#00a884|#ff3b30/);
    for (const label of ['Instagram', 'WhatsApp', 'Llamada']) expect(css).toContain(`::after{content:"${label}"}`);
  });

  it('el botón se hunde 2 px contra su sombra al pasar el mouse, sin giro ni escala', async () => {
    const html = await page('/');
    expect(html).toContain('.btn{');
    expect(html).toMatch(/\.btn\{[^}]*box-shadow:4px 4px 0 var\(--ink\)/);
    expect(html).not.toContain('.btn:hover{transform:rotate');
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
    for (const path of ['/', '/demo', '/chatbot-ia-para-veterinarias', '/terminos']) {
      const html = await page(path);
      expect(html, path).toContain('@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}');
      expect(html, path).toContain('::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}');
    }
  });

  it('1. crossfade: las pestañas del ejemplo y los rubros de /demo cambian con un fundido', async () => {
    const home = await page('/');
    expect(home).toContain('.hp-stage{view-transition-name:hp-ejemplo}');
    expect(home).toContain("b.addEventListener('click', () => fundir(() => {");
    const demo = await page('/demo');
    expect(demo).toContain('.demo-chat{view-transition-name:demo-chat}');
    expect(demo).toContain('fundir(function(){ pintar(key); })');
    for (const html of [home, demo]) expect(html).toContain("if (!document.startViewTransition || quieto) { cambio(); return; }");
  });

  it('2. elemento compartido: el rubro tocado en el inicio viaja al rubro marcado en /demo', async () => {
    const home = await page('/');
    expect(home).toContain("a.style.viewTransitionName = 'rubro-elegido';");
    const demo = await page('/demo');
    expect(demo).toContain('.demo-rubro[aria-pressed="true"]{background:var(--ink);color:var(--am);view-transition-name:rubro-elegido}');
    expect(demo).toContain("nav.type === 'navigate'");
    // el salto al chat es instantáneo y el encabezado no tiene nombre propio: así no se desliza durante el fundido
    expect(demo).toContain("behavior: 'instant'");
    for (const html of [home, demo]) expect(html).not.toContain('view-transition-name:encabezado');
  });

  it('3. magnificación: solo la fila de canales crece como un dock; los botones siguen sin crecer', async () => {
    const html = await page('/');
    expect(html).toContain('<div class="canales" data-dock>');
    expect(html).toContain(".canales[data-dock]{position:relative;touch-action:pan-y}");
    expect(html).not.toContain('scale(1.02)');
    expect(html).toContain('.btn:hover{transform:translate(2px,2px);box-shadow:2px 2px 0 var(--ink);background:var(--ink);color:var(--am)}');
  });

  it('4. desenfoque: con el chat abierto la página de atrás se desenfoca y tocarla cierra el chat', async () => {
    const html = await page('/');
    expect(html).toContain('<div class="atp-velo" aria-hidden="true"></div>');
    expect(html).toMatch(/\.atp-velo\{[^}]*backdrop-filter:blur\(6px\)/);
    expect(html).toContain('body.chat-abierto .atp-velo{opacity:1;visibility:visible');
    expect(html).toContain("velo.addEventListener('click', () => document.getElementById('atp-chat-close').click())");
  });
});
