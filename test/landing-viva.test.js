import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';
import viva from '../public/landing/viva.js?raw';
import { MSGS } from '../landing3d/pantallas.mjs';

// Portada "viva" (Germán, 22-dic-2026: "esta increible, dale un par de pruebas y subela"):
// negro y naranja, un teléfono 3D que acompaña el scroll y conversaciones que se escriben solas.
const page = async (path) => (await SELF.fetch('https://example.com' + path)).text();
const visible = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');

describe('portada viva', () => {
  it('sirve el movimiento, la escena 3D y las imágenes como archivos estáticos', async () => {
    const html = await page('/');
    expect(html).toContain('<script src="/landing/viva.js" defer');
    // SELF llama directo al Worker, sin los archivos estáticos: se revisa que cada archivo citado exista.
    const hay = Object.keys(import.meta.glob('../public/landing/*')).map((f) => f.replace('../public', ''));
    const citados = [...(html + viva).matchAll(/\/landing\/[\w-]+\.(?:js|webp)/g)].map((m) => m[0]);
    expect(new Set(citados).size).toBe(12); // + versiones chicas de final, agenda, aviso y trio (srcset)
    for (const ruta of citados) expect(hay).toContain(ruta);
  });

  it('lo que no es un archivo estático sigue llegando al Worker', async () => {
    const res = await SELF.fetch('https://example.com/landing/no-existe.js');
    expect(res.status).toBe(404);
    expect(await res.text()).toContain('Atiéndeme la Pyme');
  });

  it('sin JavaScript, sin WebGL o con menos movimiento queda la página estática completa', async () => {
    const html = await page('/');
    expect(html).toContain('<html lang="es" class="quieto">');
    expect(html).toContain("if(!matchMedia('(prefers-reduced-motion:reduce)').matches)document.documentElement.className='js'");
    expect(html).toContain(`onerror="document.documentElement.className='quieto'"`);
    expect(html).toContain('.quieto .viaje,.quieto .esc{height:auto;position:relative}');
    expect(viva).toContain("raiz.classList.replace('js','quieto')");
  });

  it('las imágenes del teléfono 3D van como archivos sueltos y no en base64 dentro del JS', async () => {
    // Revisión de rendimiento (22-dic-2026): texturas.js pesaba 470 KB de base64 que el celular tenía que interpretar.
    const tex = (await import('../public/landing/texturas.js?raw')).default;
    expect(tex.length).toBeLessThan(5000);
    expect(tex).not.toContain('data:image');
    const T = JSON.parse(tex.replace(/^window\.TEX=/, ''));
    const rutas = [...Object.values(T.f), ...[...T.m, ...T.h, T.t, T.cita, T.nota].map((p) => p.s)];
    const hay = Object.keys(import.meta.glob('../public/landing/tex/*.webp')).map((f) => f.replace('../public', ''));
    expect(rutas).toHaveLength(19);
    for (const r of rutas) expect(hay).toContain(r);
    // Se piden todas juntas al empezar (una tras otra, el 3D tardaba ~7 s en aparecer).
    const fuente = (await import('../landing3d/escena.js?raw')).default;
    expect(fuente.indexOf('.forEach(carga)')).toBeGreaterThan(-1);
    expect(fuente.indexOf('.forEach(carga)')).toBeLessThan(fuente.indexOf('new WebGLRenderer'));
  });

  it('los textos que se encienden con el scroll se leen también antes de encenderse', async () => {
    // Lighthouse mide la página sin scroll: el estado "apagado" también debe tener contraste suficiente.
    const lum = (h) => { const c = h.match(/\w\w/g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
    const html = await page('/');
    const apagado = html.match(/\.js \.tres>div:not\(\.on\) h3,\.js \.tres>div:not\(\.on\) p\{color:#(\w{6})/)[1];
    expect(1.05 / (lum(apagado) + 0.05)).toBeGreaterThanOrEqual(4.5);
  });

  it('sin GPU (WebGL por software) no arranca la escena 3D: el celular sigue respondiendo', () => {
    // Revisión de rendimiento (22-dic-2026): con SwiftShader la escena dejaba 18 s de bloqueo en PageSpeed móvil.
    const gl = new Function('document', viva.match(/const gl=(\(\(\)=>\{[\s\S]*?\}\)\(\));/)[1].replace(/^/, 'return '));
    const doc = (renderer, ok = true) => ({ createElement: () => ({ getContext: () => ok && {
      getExtension: (n) => (n === 'WEBGL_debug_renderer_info' ? { UNMASKED_RENDERER_WEBGL: 1 } : { loseContext() {} }),
      getParameter: () => renderer } }) });
    expect(gl(doc('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)'))).toBe(false);
    expect(gl(doc('llvmpipe (LLVM 15.0.7, 256 bits)'))).toBe(false);
    expect(gl(doc('', false))).toBe(false);
    expect(gl(doc('ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)'))).toBe(true);
    expect(gl(doc('Apple GPU'))).toBe(true);
    expect(gl(doc('Adreno (TM) 610'))).toBe(true);
  });

  it('las animaciones que corren solas se pueden pausar (WCAG 2.2.2) y se detienen con el chat abierto', async () => {
    expect(await page('/')).toContain('aria-pressed="false" aria-label="Pausar animaciones"');
    expect(viva).toContain("raiz.classList.toggle('detenido',pausa)");
    // Germán (23-dic): el botón casi no se nota; queda chico y tenue, pero se puede usar (24 px, WCAG 2.5.8).
    const css = (await page('/')).match(/\.pausa\{[^}]*\}/)[0];
    expect(css).toContain('width:24px;height:24px');
    expect(css).toContain('background:none');
    expect(css).toMatch(/opacity:\.[1-3]\d?;/);
    expect(viva).toContain("if(document.body.classList.contains('chat-abierto'))return;");
  });

  it('el recorrido del inicio tiene paradas: el scroll elige la escena y todo descansa hasta la siguiente', async () => {
    // Germán (22-dic): "que en algún momento esté parado y no sea solo como con el scroll".
    const lista = (n) => JSON.parse(viva.match(new RegExp(`${n}=(\\[[\\d.,]+\\])`))[1].replace(/([[,])\./g, '$10.'));
    const paradas = lista('PARADAS'); const cambios = lista('CAMBIOS');
    expect(cambios).toHaveLength(paradas.length - 1);
    const alto = Number((await page('/')).match(/\.viaje\{position:relative;height:(\d+)vh/)[1]) / 100 - 1;
    // Cada escena, incluida la última, se queda al menos 0,6 pantallas de scroll.
    [...cambios, alto].slice(1).forEach((c, k) => expect(c - cambios[k]).toBeGreaterThanOrEqual(0.59));
    // Germán (22-dic): la portada estaba muy larga; el recorrido no pasa de 5 pantallas.
    expect(alto + 1).toBeLessThanOrEqual(5);
  });

  it('el título principal es solo el lema, sin línea encima', async () => {
    // Germán (22-dic): no quiere "Chatbot de WhatsApp para pymes" arriba del lema.
    const h1 = (await page('/')).split('<h1>')[1].split('</h1>')[0];
    expect(h1.trim()).toBe('<span>Tu equipo se fue a casa.</span><span>Tu IA sigue atendiendo.</span>');
  });

  it('bajo los botones dice dónde se revisan las conversaciones, y el plan del recordatorio va en nota aparte', async () => {
    // Textos pedidos en Notion (tarea "TXT Sitio Web", 22-dic).
    const html = await page('/');
    expect(html).toMatch(/hero_probar_demo".*?<\/div><p class="dos">Revisa todas las conversaciones en un solo lugar/s);
    expect(html).toContain('el día anterior.*<small class="ast">* En Recomendado y Experto.</small></p>');
  });

  it('las horas son una cuenta (lunes a viernes de 9 a 18 = 45 de 168), no un dato de clientes', async () => {
    const hrs = (await page('/')).split('<div class="hrs" aria-hidden="true">')[1].split('</div>')[0];
    expect(hrs.match(/<i/g)).toHaveLength(168);
    expect(hrs.match(/class="on"/g)).toHaveLength(45);
  });

  it('toda primera respuesta de ejemplo se presenta como IA y los ejemplos se rotulan como ficticios', async () => {
    expect(MSGS.find(([quien]) => quien === 'b')[1]).toMatch(/soy la asistente de IA/);
    const html = await page('/');
    expect(html).not.toContain('Siempre dice que es una IA'); // Germán (22-dic) sacó esa tarjeta
    expect(html).toContain('Los ejemplos de esta página son de negocios ficticios.');
  });

  it('sin sellos que no tenemos ni cifras de clientes', async () => {
    const texto = visible(await page('/'));
    expect(texto).not.toMatch(/partner|oficial|garant[ií]a/i);
    expect(texto).not.toMatch(/\d+ ?% de (los )?(mensajes|clientes|consultas)|\+\d[\d.]* (empresas|clientes|citas)/i);
  });

  it('las 8 preguntas visibles son las mismas del JSON-LD', async () => {
    const html = await page('/');
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema.org","@type":"FAQPage".*?)<\/script>/)[1]);
    const visibles = [...html.split('<div class="faq">')[1].split('</div>')[0].matchAll(/<summary>([^<]+)</g)].map((m) => m[1]);
    expect(visibles).toHaveLength(8);
    expect(visibles).toContain('¿Puede vender mis productos?');
    // Auditoría SEO 26-dic: "agente de IA" sube en Google Trends Chile mientras "chatbot" baja.
    expect(visibles).toContain('¿Es un chatbot o un agente de IA?');
    expect(ld.mainEntity.map((q) => q.name)).toEqual(visibles);
    for (const q of ld.mainEntity) expect(q.acceptedAnswer.text).not.toMatch(/<|undefined/);
  });

  it('los enlaces del menú y los que llegan desde otras páginas tienen su sección', async () => {
    const html = await page('/');
    for (const id of ['inicio', 'solucion', 'canales', 'probar', 'precios', 'faq', 'contacto']) expect(html).toContain(`id="${id}"`);
    for (const [, id] of html.matchAll(/href="#([a-z]+)"/g)) expect(html, id).toContain(`id="${id}"`);
  });

  it('el pie es el de columnas, igual al de las demás páginas, y los colores salen de una sola paleta', async () => {
    const html = await page('/');
    const pie = html.split('<footer class="pie">')[1].split('</footer>')[0];
    for (const t of ['Producto', 'Canales y rubros', 'Legal', 'Contacto']) expect(pie).toContain(`<h2 class="col-t">${t}</h2>`);
    for (const red of ['WhatsApp', 'Instagram', 'Facebook']) expect(pie).toContain(`aria-label="${red}"`);
    expect(pie).toContain('<li><a href="/privacidad#cookies" class="cookie-settings">Cookies</a></li>');
    // Negro y naranja se escriben solo en :root: cambiar de paleta es cambiar esa línea.
    const css = html.split('<style').slice(1).map((x) => x.split('</style>')[0]).join('');
    for (const c of ['#121214', '#CC4306']) expect(css.split(c).length - 1, c).toBe(1);
  });

  it('el link Cookies lleva a la sección de cookies de la política, y los canales del chat se leen separados', async () => {
    const privacidad = await page('/privacidad');
    expect(privacidad).toContain('<p id="cookies">');
    const html = await page('/');
    expect(html).toContain('<span>Chatear aquí <small>En esta página</small></span>');
    for (const [, canal] of html.matchAll(/class="canal[^"]*"[^>]*>[\s\S]*?<span>([^<]*)<small>/g)) expect(canal, canal).toMatch(/ $/);
  });

  it('las demás páginas públicas usan la misma paleta, el mismo pie y el mismo estilo', async () => {
    for (const path of ['/demo', '/onboarding', '/terminos', '/privacidad', '/no-existe', '/chatbot-whatsapp-para-pymes']) {
      const html = await page(path);
      expect(html, path).toContain('--az:#121214;--az2:#26262A;--ro:#CC4306;');
      expect(html, path).toContain('.pie .cols{display:grid;grid-template-columns:1.3fr .75fr 2.1fr .55fr auto;');
      expect(html, path).not.toMatch(/#C8412B|#0F1B2D|#DC3418|#0B1740/i);
    }
  });
});
