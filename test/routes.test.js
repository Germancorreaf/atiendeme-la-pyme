import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';

describe('static/public routes', () => {
  it('serves the landing page at /', async () => {
    const res = await SELF.fetch('https://example.com/');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('text/html');
    const html = await res.text();
    expect(html).toContain('Atiéndeme la Pyme');
  });

  it('todos los saludos del chat web se identifican como asistente de IA', async () => {
    const html = await (await SELF.fetch('https://example.com/')).text();
    const greetings = [...html.matchAll(/first: '([^']+)'/g)].map((m) => m[1]);
    expect(greetings.length).toBeGreaterThan(0);
    for (const greeting of greetings) {
      expect(greeting).toMatch(/asistente de IA/);
    }
  });

  it('los saludos del chat web usan un tono chileno neutro (ni modismos ni fórmulas formales)', async () => {
    const html = await (await SELF.fetch('https://example.com/')).text();
    const lines = [...html.matchAll(/(?:first|second): '([^']+)'/g)].map((m) => JSON.parse(`"${m[1]}"`));
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) {
      expect(line).not.toMatch(/al toque|altiro|al tiro|no más|estimado|usted|24\/7/i);
    }
  });

  it('carga Microsoft Clarity, la CSP lo permite y el chat queda enmascarado en las grabaciones', async () => {
    for (const path of ['/', '/chatbot-ia-para-veterinarias']) {
      const res = await SELF.fetch('https://example.com' + path);
      const csp = res.headers.get('Content-Security-Policy');
      expect(csp).toMatch(/script-src [^;]*https:\/\/\*\.clarity\.ms/);
      expect(csp).toMatch(/connect-src [^;]*https:\/\/\*\.clarity\.ms/);
      expect(await res.text()).toContain('https://www.clarity.ms/tag/yu5gw10tb4');
    }
    const html = await (await SELF.fetch('https://example.com/')).text();
    expect(html).toMatch(/id="atp-chat-panel"[^>]* data-clarity-mask="true"/);
    const privacy = await (await SELF.fetch('https://example.com/privacidad')).text();
    expect(privacy).toContain('Microsoft Clarity');
  });

  it('serves /terminos with the design-system nav and footer', async () => {
    const res = await SELF.fetch('https://example.com/terminos');
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('Términos y condiciones');
    expect(html).toContain('<header class="top">');
    expect(html).toContain('<footer class="pie">');
  });

  it('serves /privacidad with the design-system nav and footer', async () => {
    const res = await SELF.fetch('https://example.com/privacidad');
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('Política de privacidad');
    expect(html).toContain('<header class="top">');
    expect(html).toContain('<footer class="pie">');
  });

  it('serves robots.txt as plain text', async () => {
    const res = await SELF.fetch('https://example.com/robots.txt');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('text/plain');
  });

  it('robots.txt deja fuera las direcciones internas del chat (/ws/ y /api/)', async () => {
    const txt = await (await SELF.fetch('https://example.com/robots.txt')).text();
    expect(txt).toContain('Disallow: /ws/');
    expect(txt).toContain('Disallow: /api/');
    expect(txt).not.toMatch(/^Disallow: \/$/m);
  });

  it('serves sitemap.xml', async () => {
    const res = await SELF.fetch('https://example.com/sitemap.xml');
    expect(res.status).toBe(200);
    const xml = await res.text();
    expect(xml).toContain('<?xml');
  });

  it('sirve el favicon como archivo (Google no rastrea un data: URI)', async () => {
    const ico = await SELF.fetch('https://example.com/favicon.ico');
    expect(ico.status).toBe(200);
    expect(ico.headers.get('Content-Type')).toBe('image/x-icon');
    const icoBytes = new Uint8Array(await ico.arrayBuffer());
    expect([...icoBytes.slice(0, 4)]).toEqual([0, 0, 1, 0]);
    const png = await SELF.fetch('https://example.com/icon-192.png');
    expect(png.headers.get('Content-Type')).toBe('image/png');
    expect([...new Uint8Array(await png.arrayBuffer()).slice(1, 4)]).toEqual([0x50, 0x4e, 0x47]);
    for (const path of ['/', '/privacidad', '/terminos', '/chatbot-ia-para-veterinarias']) {
      const html = await (await SELF.fetch('https://example.com' + path)).text();
      expect(html).toContain('<link rel="icon" href="/favicon.ico?v=3" sizes="48x48">');
      expect(html).toContain('href="/icon-192.png?v=3"');
      expect(html).not.toMatch(/rel="icon"[^>]*data:image/);
    }
  });

  it('la portada declara el nombre del sitio (WebSite) para los resultados de Google', async () => {
    const html = await (await SELF.fetch('https://example.com/')).text();
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const site = blocks.find((b) => b['@type'] === 'WebSite');
    expect(site).toMatchObject({ name: 'Atiéndeme la Pyme', url: 'https://atiendemelapyme.cl/' });
  });

  it('returns the 404 page for an unknown route', async () => {
    const res = await SELF.fetch('https://example.com/esto-no-existe');
    expect(res.status).toBe(404);
    const html = await res.text();
    expect(html).toContain('aria-label="Error 404"');
    expect(html).toContain('Esta página no existe.');
  });

  it('redirects www to the apex domain', async () => {
    const res = await SELF.fetch('https://www.atiendemelapyme.cl/', { redirect: 'manual' });
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('https://atiendemelapyme.cl/');
  });
});

describe('SEO y conversión de la landing', () => {
  const home = () => SELF.fetch('https://example.com/').then((r) => r.text());

  it('los botones de agendar abren el chat antes de que los capture la regla genérica', async () => {
    const html = await home();
    const openChat = html.indexOf("if (el.id === 'cta-final-agendar') {");
    const generic = html.indexOf("else if (href.indexOf('https://wa.me/') === 0)");
    expect(openChat).toBeGreaterThan(-1);
    expect(openChat).toBeLessThan(generic);
    expect(html).toContain('<a class="btn bl" href="#contacto" id="cta-final-agendar">');
  });

  it('el chat invita a probar a Dominga por WhatsApp; la primera pantalla solo ofrece la demo', async () => {
    const html = await home();
    const wa = 'https://wa.me/56922053594?text=' + encodeURIComponent('Hola Dominga, quiero probar cómo atiendes');
    // Germán (23-dic): "Borra probar en WhatsApp".
    expect(html).not.toContain('hero_probar_whatsapp');
    expect(html).toContain(`href="${wa}" data-cta="chat_canal_whatsapp"`);
    expect(html).toContain("gaTrack('whatsapp_click', {cta_id: el.getAttribute('data-cta') || 'otro'})");
  });

  it('cada botón de plan abre el chat con el plan escrito', async () => {
    const html = await home();
    const plans = [...html.matchAll(/class="[^"]*\bplan-btn" href="#contacto" data-plan="([^"]+)"/g)].map((m) => m[1]);
    expect(plans).toEqual(['Básico', 'Recomendado (IA + Agenda + RRSS)', 'Experto (con voicebot)', 'Landing page profesional']);
    expect(html).toContain("document.querySelectorAll('.plan-btn[data-plan]')");
    expect(html).toContain("atpInput.value = 'Hola, me interesa el plan ' + btn.dataset.plan");
  });

  it('el contacto deja agendar o probar la demo; WhatsApp y el correo siguen a un toque en el chat y el pie', async () => {
    const html = await home();
    const contacto = html.slice(html.indexOf(' id="contacto">'), html.indexOf('</section>', html.indexOf(' id="contacto">')));
    expect(contacto.match(/<a /g)).toHaveLength(2);
    expect(contacto).toContain('href="/demo"');
    expect(contacto).toContain('id="cta-final-agendar"');
    expect(html).toContain('data-cta="chat_canal_whatsapp"');
    expect(html).toContain('<a href="mailto:hola@atiendemelapyme.cl">');
  });

  it('la analítica solo se carga desde el banner de consentimiento', async () => {
    for (const path of ['/', '/chatbot-ia-para-veterinarias']) {
      const html = await (await SELF.fetch('https://example.com' + path)).text();
      expect(html.split('googletagmanager.com/gtag/js').length).toBe(2);
      expect(html.indexOf('id="cookie-banner"')).toBeLessThan(html.indexOf('googletagmanager.com/gtag/js'));
      expect(html).toContain('class="cookie-settings"');
    }
  });

  it('el pixel de Metricool sale solo con consentimiento en las páginas públicas, no en el panel', async () => {
    const pixel = 'https://tracker.metricool.com/c3po.jpg?hash=c8e2fbc647cccc7b784335665292209d';
    for (const path of ['/', '/chatbot-ia-para-veterinarias', '/chatbot-whatsapp-para-pymes', '/demo']) {
      const res = await SELF.fetch('https://example.com' + path);
      expect(res.headers.get('Content-Security-Policy')).toMatch(/img-src [^;]*https:/);
      const html = await res.text();
      expect(html.split(pixel).length).toBe(2);
      // Dentro del script del banner, no como <img> suelta que se cargaría sin permiso.
      expect(html.indexOf('id="cookie-banner"')).toBeLessThan(html.indexOf(pixel));
      expect(html).not.toMatch(/<img[^>]+tracker\.metricool\.com/);
      // El banner que pide el permiso nombra a Metricool.
      expect(html).toMatch(/Usamos [^<]*Metricool/);
    }
    // Páginas sin banner: solo si la persona ya aceptó en otra página.
    for (const path of ['/privacidad', '/terminos', '/no-existe']) {
      const html = await (await SELF.fetch('https://example.com' + path)).text();
      expect(html).toContain(pixel);
      expect(html).toContain("localStorage.getItem('atp_analytics_consent') !== 'granted'");
    }
    for (const path of ['/admin', '/onboarding']) {
      const html = await (await SELF.fetch('https://example.com' + path)).text();
      expect(html).not.toContain('metricool');
    }
  });

  it('la landing y los rubros declaran los mismos precios en JSON-LD', async () => {
    const offers = async (path) => {
      const html = await (await SELF.fetch('https://example.com' + path)).text();
      const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1]));
      return blocks.find((b) => b['@type'] === 'Service').offers.map((o) => [o.price, o.priceSpecification.map((s) => s.price)]);
    };
    const expected = [['89990', ['89990', '45990']], ['129990', ['129990', '99990']], ['399990', ['399990', '166990']]];
    expect(await offers('/')).toEqual(expected);
    expect(await offers('/chatbot-ia-para-veterinarias')).toEqual(expected);
  });

  // PRODUCT.md: no prometer lo que no está construido. El panel de solo lectura
  // no deja tomar el control en vivo y el correo entrante es el buzón de
  // Atiéndeme, no el del cliente. Desde el 11-dic-2026 (lib/clientReminders.js)
  // sí existe el recordatorio por CORREO el día antes, si la persona deja su
  // correo; por WhatsApp todavía no (necesita plantilla aprobada).
  it.each(['/', '/chatbot-ia-para-clinicas-dentales', '/chatbot-ia-para-peluquerias-y-barberias', '/chatbot-ia-para-kinesiologos'])(
    '%s no promete funciones que los clientes aún no tienen', async (path) => {
      const html = await (await SELF.fetch('https://example.com' + path)).text();
      expect(html).not.toMatch(/recordatorios? (por|de|en) WhatsApp|recordatorios autom[aá]ticos/i);
      const texto = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
      if (/recordatorio/i.test(texto)) expect(texto).toContain('Si la persona deja su correo, le llega un recordatorio el día anterior');
      expect(html).not.toMatch(/tomas el control|tomarla en vivo|Supervisas todo en tiempo real/i);
      expect(html).not.toMatch(/borradores de correo/i);
      expect(html).not.toMatch(/Javiera se uni/);
    }
  );

  it('las 3 tarjetas de precios tienen nombre, mensualidad, pago único, lo que incluye y botón', async () => {
    const html = await (await SELF.fetch('https://example.com/')).text();
    const cards = html.split('<div class="planes">')[1].split('</div>')[0].split(/<article class="plan[^"]*">/).slice(1);
    expect(cards).toHaveLength(3);
    expect(html).toContain('<p class="neto">Todos los precios son + IVA.</p>');
    for (const card of cards) {
      for (const row of ['plan-tag', 'mes', 'uni', 'plan-btn']) {
        expect(card.match(new RegExp(`class="([^"]* )?${row}[" ]`, 'g'))).toHaveLength(1);
      }
      expect(card).toMatch(/al mes<br>Pago único: \$[\d.]+<\/p>/);
      // El IVA se avisa una sola vez, sobre las tarjetas.
      expect(card).not.toContain('IVA');
      expect(card).toMatch(/<ul><li>Listo en \d semanas?<\/li>/);
      // Germán (15-dic): las tarjetas no muestran un "primer pago" sumado.
      expect(card).not.toContain('primer pago');
    }
  });

  it.each([
    ['/chatbot-ia-para-veterinarias/?a=1', 'https://example.com/chatbot-ia-para-veterinarias?a=1'],
    ['/privacidad/', 'https://example.com/privacidad'],
    ['/terminos/', 'https://example.com/terminos'],
    ['/index.html', 'https://example.com/']
  ])('%s redirige con 301 a su URL canónica', async (path, location) => {
    const res = await SELF.fetch('https://example.com' + path, { redirect: 'manual' });
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(location);
  });
});

describe('vista previa al compartir el enlace', () => {
  it('usa un og:locale que Facebook acepta y una URL de imagen versionada', async () => {
    for (const path of ['/', '/chatbot-whatsapp-para-pymes']) {
      const html = await (await SELF.fetch('https://example.com' + path)).text();
      // Facebook rechaza es_CL ("no se puede analizar como tipo enum") y entonces no vuelve a extraer la página.
      expect(html).toContain('<meta property="og:locale" content="es_LA">');
      // El ?v= obliga a Facebook y WhatsApp a pedir de nuevo la imagen cuando cambia: guardan la anterior por URL.
      expect(html).toMatch(/<meta property="og:image" content="https:\/\/atiendemelapyme\.cl\/og-atiendeme-2027\.png">/);
    }
  });
});

describe('limpieza', () => {
  it('el webhook legado /webhook/instagram ya no existe (los mensajes llegan por /webhook/meta)', async () => {
    expect((await SELF.fetch('https://example.com/webhook/instagram')).status).toBe(404);
    expect((await SELF.fetch('https://example.com/webhook/instagram', { method: 'POST', body: '{}' })).status).toBe(404);
  });

  it('/og-image.png se sirve igual en requests repetidas (decodificada una vez)', async () => {
    for (let i = 0; i < 2; i++) {
      const res = await SELF.fetch('https://example.com/og-image.png');
      expect(res.status).toBe(200);
      const bytes = new Uint8Array(await res.arrayBuffer());
      expect([...bytes.slice(1, 4)].map((c) => String.fromCharCode(c)).join('')).toBe('PNG');
      // Medidas que anuncian og:image:width y og:image:height en la portada (cabecera IHDR del PNG).
      const ihdr = new DataView(bytes.buffer, 16, 8);
      expect([ihdr.getUint32(0), ihdr.getUint32(4)]).toEqual([1200, 630]);
    }
  });
});

describe('/ws/chat and /ws/admin-chat routing', () => {
  it('requires a websocket upgrade for /ws/chat/:sessionId', async () => {
    const res = await SELF.fetch('https://example.com/ws/chat/' + 'a'.repeat(32));
    expect(res.status).toBe(426);
  });

  it('rejects /ws/chat/ with a sessionId that is not hex/dashes 32-64', async () => {
    const res = await SELF.fetch('https://example.com/ws/chat/some-session', {
      headers: { Upgrade: 'websocket' },
    });
    expect(res.status).toBe(400);
  });

  it('rejects /ws/chat/ with no sessionId', async () => {
    const res = await SELF.fetch('https://example.com/ws/chat/', {
      headers: { Upgrade: 'websocket' },
    });
    expect(res.status).toBe(400);
  });

  it('rejects /ws/admin-chat/:sessionId without a valid admin session cookie', async () => {
    const res = await SELF.fetch('https://example.com/ws/admin-chat/some-session', {
      headers: { Upgrade: 'websocket' },
    });
    expect(res.status).toBe(401);
  });
});

describe('/admin', () => {
  it('shows the login page instead of the dashboard without a session cookie', async () => {
    const res = await SELF.fetch('https://example.com/admin');
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('action="/admin/login"');
    expect(html).not.toContain('id="st-conv"');
  });
});
