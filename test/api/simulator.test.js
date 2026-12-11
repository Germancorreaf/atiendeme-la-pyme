import { describe, it, expect, afterEach, vi } from 'vitest';
import { env as workerEnv } from 'cloudflare:test';
import { onRequestPostClienteProbar, onRequestGetAdmin } from '../../src/api/admin.js';
import { createSessionCookie } from '../../src/lib/adminSession.js';

// Simulador del admin: conversa con el bot de un cliente sin guardar ni enviar nada.

const ID = '11111111-2222-4333-8444-555555555555';
const env = { ADMIN_SESSION_SECRET: 'test-session-signing-secret', SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'k', ANTHROPIC_API_KEY: 'a', RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV };

function stub({ cliente = { id: ID, nombre: 'Clínica Sonrisa', bot_prompt: 'Limpieza dental $30.000' } } = {}) {
  const calls = { claude: [], writes: [] };
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    const u = String(url);
    const json = (d) => new Response(JSON.stringify(d), { status: 200, headers: { 'Content-Type': 'application/json' } });
    if (u.includes('/rest/v1/clientes')) return json(cliente ? [cliente] : []);
    if (u.includes('api.anthropic.com')) { calls.claude.push(JSON.parse(init.body)); return json({ content: [{ type: 'text', text: 'Cuesta $30.000' }], stop_reason: 'end_turn' }); }
    calls.writes.push({ u, method: init.method });
    return json([]);
  }));
  return calls;
}

async function req(body, { session = true, id = ID } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (session) headers.Cookie = (await createSessionCookie(env.ADMIN_SESSION_SECRET)).split(';')[0];
  return new Request(`https://x.test/admin/clientes/probar?id=${id}`, { method: 'POST', headers, body: JSON.stringify(body) });
}
afterEach(() => vi.unstubAllGlobals());

describe('simulador del bot de un cliente', () => {
  it('exige sesión de admin', async () => {
    stub();
    expect((await onRequestPostClienteProbar({ request: await req({ messages: [{ role: 'user', content: 'hola' }] }, { session: false }), env })).status).toBe(401);
  });

  it('responde con la información del cliente, se identifica como IA y no escribe nada', async () => {
    const calls = stub();
    const res = await onRequestPostClienteProbar({ request: await req({ messages: [{ role: 'user', content: '¿Cuánto cuesta?' }] }), env });
    const d = await res.json();
    expect(res.status).toBe(200);
    expect(d.reply).toContain('Cuesta $30.000');
    expect(d.reply).toContain('Soy la asistente de IA de Clínica Sonrisa.');
    expect(calls.claude[0].system[0].text).toContain('Limpieza dental $30.000');
    expect(calls.claude[0].tools).toBeUndefined();
    expect(calls.writes).toHaveLength(0);
  });

  it('rechaza un cliente sin información para el bot y mensajes inválidos', async () => {
    stub({ cliente: { id: ID, nombre: 'X', bot_prompt: '' } });
    expect((await onRequestPostClienteProbar({ request: await req({ messages: [{ role: 'user', content: 'hola' }] }), env })).status).toBe(400);
    stub();
    expect((await onRequestPostClienteProbar({ request: await req({ messages: [] }), env })).status).toBe(400);
    expect((await onRequestPostClienteProbar({ request: await req({ messages: [{ role: 'assistant', content: 'hola' }] }), env })).status).toBe(400);
  });

  it('el admin muestra el simulador, el panel del cliente y Estado, y sus scripts son válidos', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      const u = String(url);
      const rows = u.includes('/rest/v1/clientes') ? [{ id: ID, nombre: 'Clínica Sonrisa', bot_prompt: 'Info' }] : [];
      return new Response(JSON.stringify(rows), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }));
    const cookie = (await createSessionCookie(env.ADMIN_SESSION_SECRET)).split(';')[0];
    const res = await onRequestGetAdmin({ request: new Request('https://x.test/admin', { headers: { Cookie: cookie } }), env });
    const html = await res.text();
    expect(html).toContain(`data-probar="${ID}"`);
    expect(html).toContain('/panel/');
    expect(html).toContain('<h2>Estado</h2>');
    const scripts = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).filter((c) => c.includes('data-probar'));
    expect(scripts.length).toBeGreaterThan(0);
    for (const code of scripts) expect(() => new Function(code)).not.toThrow();
  });
});

