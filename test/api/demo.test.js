import { describe, it, expect, afterEach, vi } from 'vitest';
import { env as workerEnv, SELF } from 'cloudflare:test';
import { onRequestPostDemo, DEMO_DAILY_PER_IP } from '../../src/api/demo.js';
import { onRequestPost as whatsappPost } from '../../src/api/whatsapp.js';
import { computeHmacSha256Hex } from '../../src/lib/metaSignature.js';
import { DEMO_BUSINESSES, DEMO_KEYS, parseDemoTrigger, isDemoExit, isGenericDemoRequest, demoBot, demoWelcome, demoWhatsappLink } from '../../src/lib/demo-businesses.js';
import { buildClientPrompt, buildSystemPrompt, hasAiDisclosure } from '../../src/lib/dominga-prompt.js';

// Demo pública: negocios de ejemplo por rubro, en /demo y por el WhatsApp de
// Atiéndeme la Pyme ("demo peluquería").

afterEach(() => vi.unstubAllGlobals());

describe('negocios de ejemplo', () => {
  it('hay uno por cada página de rubro, con aviso de IA y sugerencias que caben en un botón de WhatsApp', async () => {
    expect(DEMO_KEYS).toHaveLength(8);
    for (const key of DEMO_KEYS) {
      const d = DEMO_BUSINESSES[key];
      const page = await SELF.fetch(`https://example.com/${d.slug}`);
      expect(page.status).toBe(200);
      expect(hasAiDisclosure(demoBot(key).disclosureLine)).toBe(true);
      expect(hasAiDisclosure(demoWelcome(key).bubbles.join(' '))).toBe(true);
      expect(d.sugerencias.length).toBeLessThanOrEqual(3);
      for (const s of d.sugerencias) expect(s.length).toBeLessThanOrEqual(20);
      // El link de WhatsApp de cada rubro abre su propia demo.
      const text = decodeURIComponent(new URL(demoWhatsappLink(key)).searchParams.get('text'));
      expect(parseDemoTrigger(text)).toBe(key);
    }
  });

  it('el prompt de demo avisa que el negocio es ficticio y no cambia el de los clientes reales', () => {
    const demo = demoBot('dental', 'whatsapp').systemPrompt;
    expect(demo).toContain('Clínica Dental Diente de León');
    expect(demo).toContain('MODO DEMOSTRACIÓN');
    expect(demo).toContain('negocio ficticio');
    expect(demo).toContain('SALIR');
    expect(demo).not.toMatch(/agendar_hora|consultar_disponibilidad/);
    const real = buildClientPrompt({ businessName: 'Clínica X', info: 'Limpieza $30.000' });
    expect(real).not.toContain('MODO DEMOSTRACIÓN');
    expect(real).not.toContain('demostración');
  });

  it('solo empieza con un pedido explícito de demo, no con "agendar una demo"', () => {
    expect(parseDemoTrigger('Demo peluquería')).toBe('peluqueria');
    expect(parseDemoTrigger('demo dental')).toBe('dental');
    expect(parseDemoTrigger('Hola, quiero probar la demo de spa y masajes')).toBe('spa');
    expect(parseDemoTrigger('Quiero probar la demo de psicología')).toBe('psicologo');
    expect(parseDemoTrigger('quiero agendar una demo para mi peluquería')).toBeNull();
    expect(parseDemoTrigger('Hola Dominga, quiero probar cómo atiendes')).toBeNull();
    expect(parseDemoTrigger('Quiero probar una demo')).toBeNull();
    expect(parseDemoTrigger('demo restaurante')).toBeNull();
    // Sin rubro (botón "Probar en WhatsApp" de /demo): lista de rubros, no Dominga.
    expect(isGenericDemoRequest('Quiero probar una demo')).toBe(true);
    expect(isGenericDemoRequest('quiero probar la demo de restorán')).toBe(true);
    expect(isGenericDemoRequest('Quiero probar la demo de clínica dental')).toBe(false);
    expect(isGenericDemoRequest('quiero agendar una demo')).toBe(false);
    expect(isGenericDemoRequest('demo de 20 minutos')).toBe(false);
    expect(isDemoExit('SALIR')).toBe(true);
    expect(isDemoExit('salir de la demo.')).toBe(true);
    expect(isDemoExit('quiero salir el sábado')).toBe(false);
  });

  it('Dominga sabe ofrecer la demo en cada canal', () => {
    expect(buildSystemPrompt({ canScheduleViaJSON: true })).toContain('atiendemelapyme.cl/demo');
    expect(buildSystemPrompt({ canScheduleViaJSON: false, brief: true })).toContain('"demo peluquería"');
  });
});

function stubClaude(text = 'La limpieza cuesta $35.000.\n\nOPCIONES: Agendar | Otra consulta') {
  const calls = { claude: [], other: [] };
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    const u = String(url);
    const json = (d) => new Response(JSON.stringify(d), { status: 200, headers: { 'Content-Type': 'application/json' } });
    if (u.includes('api.anthropic.com')) { calls.claude.push(JSON.parse(init.body)); return json({ content: [{ type: 'text', text }], stop_reason: 'end_turn' }); }
    calls.other.push(u);
    return json([]);
  }));
  return calls;
}

const demoEnv = () => ({ ANTHROPIC_API_KEY: 'a', SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'k', RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV });
const demoReq = (body, { ip = '203.0.113.1', site = 'same-origin' } = {}) => new Request('https://example.com/api/demo', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip, 'Sec-Fetch-Site': site },
  body: JSON.stringify(body)
});

describe('POST /api/demo', () => {
  it('responde como el negocio de ejemplo, se identifica como IA y no guarda nada', async () => {
    const calls = stubClaude();
    const res = await onRequestPostDemo({ request: demoReq({ demo: 'estetica', messages: [{ role: 'user', content: '¿Cuánto sale la limpieza facial?' }] }), env: demoEnv() });
    expect(res.status).toBe(200);
    const d = await res.json();
    expect(d.bubbles[0]).toBe('Soy la asistente de IA de Centro Estético Piel Serena, un negocio de ejemplo.');
    expect(d.bubbles).toContain('La limpieza cuesta $35.000.');
    expect(d.options).toEqual(['Agendar', 'Otra consulta']);
    expect(calls.claude[0].system[0].text).toContain('Limpieza facial profunda: $35.000');
    expect(calls.claude[0].system[0].text).toContain('MODO DEMOSTRACIÓN');
    expect(calls.claude[0].tools).toBeUndefined();
    expect(calls.other).toEqual([]);
  });

  it('no repite el aviso de IA si ya se dio, y manda a Claude desde el primer mensaje de la persona', async () => {
    const calls = stubClaude('El sábado hay a las 10:00.');
    const messages = [
      { role: 'assistant', content: 'saludo del navegador' },
      { role: 'user', content: 'Hola' },
      { role: 'assistant', content: 'Soy la asistente de IA de Spa Agua Tibia, un negocio de ejemplo.' },
      { role: 'user', content: '¿Hay hora el sábado?' }
    ];
    const d = await (await onRequestPostDemo({ request: demoReq({ demo: 'spa', messages }, { ip: '203.0.113.2' }), env: demoEnv() })).json();
    expect(d.bubbles).toEqual(['El sábado hay a las 10:00.']);
    expect(calls.claude[0].messages[0].role).toBe('user');
  });

  it('rechaza demos que no existen, historiales sin mensaje de la persona y otros sitios', async () => {
    stubClaude();
    const env = demoEnv();
    expect((await onRequestPostDemo({ request: demoReq({ demo: 'constructor', messages: [{ role: 'user', content: 'hola' }] }, { ip: '203.0.113.3' }), env })).status).toBe(400);
    expect((await onRequestPostDemo({ request: demoReq({ demo: 'spa', messages: [{ role: 'assistant', content: 'hola' }] }, { ip: '203.0.113.3' }), env })).status).toBe(400);
    expect((await onRequestPostDemo({ request: demoReq({ demo: 'spa', messages: [{ role: 'user', content: 'hola' }] }, { ip: '203.0.113.3', site: 'cross-site' }), env })).status).toBe(403);
  });

  it('con el tope diario por IP cumplido no llama a Claude', async () => {
    const calls = stubClaude();
    const ip = '203.0.113.9';
    await workerEnv.RATE_LIMIT_KV.put(`rl:demo-ip:${ip}`, JSON.stringify({ count: DEMO_DAILY_PER_IP, resetAt: Date.now() + 3600000 }));
    const res = await onRequestPostDemo({ request: demoReq({ demo: 'spa', messages: [{ role: 'user', content: 'hola' }] }, { ip }), env: demoEnv() });
    expect(res.status).toBe(429);
    expect((await res.json()).error).toMatch(/llamada de 20 minutos/);
    expect(calls.claude).toHaveLength(0);
  });
});

describe('demo por WhatsApp (número de Atiéndeme la Pyme)', () => {
  function stubWhatsapp({ connection = null, reply = 'Corte de mujer: $18.000.' } = {}) {
    const out = { sent: [], system: [], appended: [] };
    vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
      const u = String(url);
      const json = (d) => new Response(JSON.stringify(d), { status: 200, headers: { 'Content-Type': 'application/json' } });
      if (u.includes('/rest/v1/whatsapp_connections')) return json(connection ? [connection] : []);
      if (u.includes('/rpc/append_chat_messages')) { out.appended.push(JSON.parse(init.body)); return json({}); }
      if (u.includes('/rest/v1/chat_sessions')) return json([{ session_id: 's', messages: [
        { role: 'assistant', content: 'Soy Dominga, asistente de IA de Atiéndeme la Pyme.', timestamp: new Date().toISOString() }
      ] }]);
      if (u.includes('api.anthropic.com')) { out.system.push(JSON.parse(init.body).system[0].text); return json({ content: [{ type: 'text', text: reply }] }); }
      if (u.includes('/messages') && init.method === 'POST' && !init.body.includes('typing_indicator')) {
        out.sent.push(JSON.parse(init.body).text.body);
        return json({ messages: [{ id: 'w' + out.sent.length }] });
      }
      return json({});
    }));
    return out;
  }

  let n = 0;
  async function deliver(from, body) {
    const payload = JSON.stringify({ entry: [{ changes: [{ field: 'messages', value: {
      metadata: { phone_number_id: 'PNDEMO' }, contacts: [{ profile: { name: 'Ana' } }],
      messages: [{ id: `wamid.demo.${from}.${++n}`, type: 'text', from, text: { body } }]
    } }] }] });
    const sig = 'sha256=' + await computeHmacSha256Hex('test-app-secret', payload);
    const req = new Request('https://example.com/webhook/whatsapp', { method: 'POST', body: payload, headers: { 'Content-Type': 'application/json', 'X-Hub-Signature-256': sig } });
    const env = { META_APP_SECRET: 'test-app-secret', WHATSAPP_ACCESS_TOKEN: 'tok', SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'k', ANTHROPIC_API_KEY: 'a', RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV };
    const waited = [];
    expect((await whatsappPost({ request: req, env, ctx: { waitUntil: (p) => waited.push(p) } })).status).toBe(200);
    await Promise.all(waited);
  }

  it('empieza la demo, responde como el negocio de ejemplo y con SALIR vuelve Dominga', async () => {
    const out = stubWhatsapp();
    const from = '56955550001';

    await deliver(from, 'Quiero probar la demo de peluquería y barbería');
    expect(out.system).toHaveLength(0); // la bienvenida es fija, sin IA
    expect(out.sent[0]).toMatch(/asistente de IA de Peluquería Tijera Feliz/);
    expect(out.sent[0]).toMatch(/SALIR/);
    // Queda anotado en la conversación de Dominga que empezó la demo.
    expect(out.appended.at(-1).p_session_id).toBe(`whatsapp_PNDEMO_${from}`);

    await deliver(from, '¿Precio corte mujer?');
    expect(out.system.at(-1)).toContain('Peluquería Tijera Feliz');
    expect(out.system.at(-1)).toContain('MODO DEMOSTRACIÓN');
    expect(out.sent.at(-1)).toContain('Corte de mujer: $18.000.');
    // La conversación de la demo no se guarda en la de Dominga.
    expect(out.appended).toHaveLength(1);

    await deliver(from, 'SALIR');
    expect(out.sent.at(-1)).toMatch(/Volviste con Dominga, la asistente de IA/);

    await deliver(from, '¿Cuánto cuesta el plan básico?');
    expect(out.system.at(-1)).toContain('Eres Dominga');
  });

  it('"Quiero probar una demo" sin rubro responde con la lista de rubros, sin IA', async () => {
    const out = stubWhatsapp();
    await deliver('56955550003', 'Quiero probar una demo');
    expect(out.system).toHaveLength(0);
    expect(out.sent.at(-1)).toMatch(/De qué rubro quieres probar la demo/);
  });

  it('en el número de un cliente, "demo peluquería" lo responde su propio bot', async () => {
    const out = stubWhatsapp({ connection: { phone_number_id: 'PNDEMO', access_token: 'tok', bot_prompt: 'Panadería: marraqueta $2.000 el kilo', business_name: 'Panadería Sol' } });
    await deliver('56955550002', 'demo peluquería');
    expect(out.system).toHaveLength(1);
    expect(out.system[0]).toContain('Panadería Sol');
    expect(out.system[0]).not.toContain('MODO DEMOSTRACIÓN');
  });
});

describe('página /demo y llamados a probar', () => {
  const page = async (path) => (await SELF.fetch(`https://example.com${path}`)).text();

  it('/demo muestra los 8 rubros, avisa que es de ejemplo y está en el sitemap', async () => {
    const res = await SELF.fetch('https://example.com/demo');
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('<link rel="canonical" href="https://atiendemelapyme.cl/demo">');
    expect(html.match(/class="demo-rubro"/g)).toHaveLength(8);
    expect(html).toContain('Negocio de ejemplo: los precios y horarios son de muestra y no se reserva nada real.');
    expect(html).toContain("fetch('/api/demo'");
    expect(await page('/sitemap.xml')).toContain('<loc>https://atiendemelapyme.cl/demo</loc>');
    expect(await page('/llms.txt')).toContain('https://atiendemelapyme.cl/demo');
    const slash = await SELF.fetch('https://example.com/demo/', { redirect: 'manual' });
    expect(slash.status).toBe(301);
  });

  const page = async (path) => (await SELF.fetch(`https://example.com${path}`)).text();

  it('la demo de cada rubro no contradice la conversación de ejemplo de su página (precio y Fonasa)', async () => {
    expect(await page('/chatbot-ia-para-clinicas-dentales')).toContain('La limpieza dental cuesta $35.000.');
    expect(DEMO_BUSINESSES.dental.info).toContain('Limpieza (destartraje y pulido): $35.000');
    expect(DEMO_BUSINESSES.dental.info).toContain('no atendemos con bono Fonasa');
    expect(await page('/chatbot-ia-para-kinesiologos')).toContain('Sí, atendemos con bono Fonasa');
    expect(DEMO_BUSINESSES.kine.info).toContain('atendemos con bono Fonasa');
    expect(DEMO_BUSINESSES.kine.info).not.toContain('No atendemos con bono Fonasa');
  });

  it('"Agendar llamada" del menú, del pie y desde otras páginas (/#contacto) abre el chat en el inicio', async () => {
    const html = await page('/');
    expect(html).toContain('a[href="#contacto"]:not(.plan-btn):not(#cta-final-agendar), a[href="/#contacto"]');
    expect(html).toContain("if (location.hash === '#contacto') window.addEventListener('load', () => agendar.click());");
    expect(await page('/chatbot-ia-para-kinesiologos')).toContain('href="/#contacto"');
  });

  it('cada rubro invita a probar su demo en la web y por WhatsApp', async () => {
    for (const key of DEMO_KEYS) {
      const html = await page(`/${DEMO_BUSINESSES[key].slug}`);
      expect(html).toContain(`href="/demo?rubro=${key}" class="btn-primary"`);
      expect(html).toContain(`href="${demoWhatsappLink(key)}"`);
      expect(html).toContain('<a href="/demo">Probar demo gratis</a>');
    }
  });

  it('el inicio lleva a la demo desde el encabezado, el hero, la sección de rubros y el menú', async () => {
    const html = await page('/');
    expect(html).toContain('<a class="btn solid" href="/demo" data-cta="hero_probar_demo">Probar demo gratis</a>');
    for (const key of DEMO_KEYS) expect(html).toContain(`href="/demo?rubro=${key}"`);
    expect(html).toContain('data-cta="nav_probar_demo"');
    expect(html).toContain('<a href="/demo">Probar demo gratis</a>');
  });

  it('llms.txt ya no promete asistentes de voz que contestan llamadas', async () => {
    expect(await page('/llms.txt')).not.toMatch(/contestan llamadas/);
  });

  it('el inicio muestra la llamada de ejemplo y el voicebot del Plan Experto queda a pedido', async () => {
    const html = await page('/');
    expect(html).toContain('<div class="hp-phone" data-hp="2"');
    expect(html).toMatch(/data-hp="2" aria-pressed="false"><svg[^]*?<\/svg> Llamada</);
    expect(html).toContain('voicebot del Plan Experto');
    expect(html).toContain('Voicebot para llamadas a pedido: se arma y activa al contratar');
    expect(html).toContain('Voicebot para llamadas a pedido');
    expect(html).not.toContain('Messenger y llamadas</span>');
    expect(await page('/llms.txt')).toContain('llamadas con voicebot a pedido');
  });

  it('Recomendado y Experto incluyen atención personalizada directa con nuestro equipo; el Básico no', async () => {
    const html = await page('/');
    expect(html.match(/<span>Atención personalizada directa con nuestro equipo<\/span>/g)).toHaveLength(2);
    // El Básico no la incluye.
    const basico = html.slice(html.indexOf('<b class="plan-name">Básico</b>'), html.indexOf('<b class="plan-name">Recomendado</b>'));
    expect(basico).not.toContain('Atención personalizada');
  });
});
