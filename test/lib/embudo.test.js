import { describe, it, expect, afterEach, vi } from 'vitest';
import { contar, leerEmbudo, esInicio, diaChile } from '../../src/lib/embudo.js';
import { onRequestPostEmbudo, EMBUDO_POR_IP_DIA } from '../../src/api/embudo.js';
import { onRequestPostDemo } from '../../src/api/demo.js';
import { embudoSectionHtml } from '../../src/api/admin.js';
import { CONSENT_SNIPPET } from '../../src/lib/consent.js';

// Embudo propio: totales por día que cuenta el servidor, sin datos de la persona.
// KV propio por test (el de vitest se comparte entre archivos).
function memKv() {
  const m = new Map();
  return {
    m,
    async get(k, type) { const v = m.has(k) ? m.get(k) : null; return v !== null && type === 'json' ? JSON.parse(v) : v; },
    async put(k, v) { m.set(k, String(v)); },
    async delete(k) { m.delete(k); }
  };
}
const NOW = new Date('2026-12-23T02:30:00Z'); // 23:30 del 22-dic en Chile

afterEach(() => vi.unstubAllGlobals());

describe('embudo', () => {
  it('cuenta por día de Chile y solo eventos conocidos', async () => {
    const env = { RATE_LIMIT_KV: memKv() };
    expect(diaChile(NOW)).toBe('2026-12-22');
    await contar(env, 'demo_web_inicio', NOW);
    await contar(env, 'demo_web_inicio', NOW);
    await contar(env, 'inventado', NOW);
    expect([...env.RATE_LIMIT_KV.m.keys()]).toEqual(['embudo:2026-12-22:demo_web_inicio']);
    const dias = await leerEmbudo(env, 3, NOW);
    expect(dias.map((d) => d.dia)).toEqual(['2026-12-22', '2026-12-21', '2026-12-20']);
    expect(dias[0].totales.demo_web_inicio).toBe(2);
    expect(dias[1].totales.demo_web_inicio).toBe(0);
  });

  it('si KV falla, contar no lanza', async () => {
    const env = { RATE_LIMIT_KV: { get: async () => { throw new Error('KV caído'); }, put: async () => {} } };
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await expect(contar(env, 'chat_web_inicio')).resolves.toBeUndefined();
  });

  it('una conversación es nueva cuando trae un solo mensaje de la persona', () => {
    expect(esInicio([{ role: 'assistant', content: 'hola' }, { role: 'user', content: 'precio?' }])).toBe(true);
    expect(esInicio([{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }, { role: 'user', content: 'c' }])).toBe(false);
  });

  it('la demo web suma inicio y mensajes', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ content: [{ type: 'text', text: 'Cuesta $35.000.' }], stop_reason: 'end_turn' }), { status: 200 })));
    const env = { ANTHROPIC_API_KEY: 'a', RATE_LIMIT_KV: memKv() };
    const req = (messages) => new Request('https://example.com/api/demo', { method: 'POST', headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.50', 'Sec-Fetch-Site': 'same-origin' }, body: JSON.stringify({ demo: 'spa', messages }) });
    expect((await onRequestPostDemo({ request: req([{ role: 'user', content: 'hola' }]), env })).status).toBe(200);
    await onRequestPostDemo({ request: req([{ role: 'user', content: 'hola' }, { role: 'assistant', content: 'Soy la asistente de IA.' }, { role: 'user', content: '¿sábado?' }]), env });
    const [hoy] = await leerEmbudo(env, 1);
    expect(hoy.totales.demo_web_inicio).toBe(1);
    expect(hoy.totales.demo_web_mensaje).toBe(2);
  });
});

describe('POST /api/embudo', () => {
  const req = (body, { ip = '203.0.113.60', site = 'same-origin' } = {}) => new Request('https://example.com/api/embudo', { method: 'POST', headers: { 'Content-Type': 'text/plain', 'CF-Connecting-IP': ip, 'Sec-Fetch-Site': site }, body });

  it('cuenta solo las decisiones de cookies, desde el propio sitio y con tope por IP', async () => {
    const env = { RATE_LIMIT_KV: memKv() };
    expect((await onRequestPostEmbudo({ request: req(JSON.stringify({ evento: 'cookies_rechaza' })), env })).status).toBe(204);
    expect((await onRequestPostEmbudo({ request: req(JSON.stringify({ evento: 'demo_web_inicio' })), env })).status).toBe(400);
    expect((await onRequestPostEmbudo({ request: req('no es json'), env })).status).toBe(400);
    expect((await onRequestPostEmbudo({ request: req(JSON.stringify({ evento: 'cookies_acepta' }), { site: 'cross-site' }), env })).status).toBe(403);
    for (let i = 0; i < EMBUDO_POR_IP_DIA + 3; i += 1) {
      await onRequestPostEmbudo({ request: req(JSON.stringify({ evento: 'cookies_acepta' }), { ip: '203.0.113.61' }), env });
    }
    const [hoy] = await leerEmbudo(env, 1);
    expect(hoy.totales.cookies_rechaza).toBe(1);
    expect(hoy.totales.cookies_acepta).toBe(EMBUDO_POR_IP_DIA);
  });

  it('el banner avisa la decisión con sendBeacon, sin cookies', () => {
    expect(CONSENT_SNIPPET).toContain("count('cookies_acepta')");
    expect(CONSENT_SNIPPET).toContain("count('cookies_rechaza')");
    expect(CONSENT_SNIPPET).toContain("navigator.sendBeacon('/api/embudo'");
  });
});

describe('panel: qué hacen las visitas', () => {
  it('muestra totales y el porcentaje que rechaza cookies', () => {
    const html = embudoSectionHtml([
      { dia: '2026-12-22', totales: { demo_web_inicio: 3, cookies_acepta: 1, cookies_rechaza: 3 } },
      { dia: '2026-12-21', totales: {} }
    ]);
    expect(html).toContain('Qué hacen las visitas');
    expect(html).toContain('el 75% rechazó las cookies');
    expect(html).toContain('2026-12-22');
    expect(html).not.toContain('2026-12-21'); // días sin nada no ocupan filas
  });

  it('sin datos lo dice', () => {
    expect(embudoSectionHtml([{ dia: '2026-12-22', totales: {} }])).toContain('Todavía no hay datos');
  });
});
