import { describe, it, expect, afterEach, vi } from 'vitest';
import { env as workerEnv } from 'cloudflare:test';
import { onRequestPostWidgetChat, onRequestGetWidgetMessages, widgetSessionPrefix } from '../../src/api/widget.js';
import { widgetToken } from '../../src/lib/clientInvite.js';
import { markOwnerActive } from '../../src/lib/ownerActive.js';
import { sendOwnerReply, parseSessionId, canReply, ownerScopeFor } from '../../src/lib/ownerReply.js';

// El dueño responde el chat web de su sitio desde su panel: la asistente se
// calla en esa conversación y el widget del visitante trae los mensajes del dueño.

const A = '33333333-3333-4333-8333-333333333333';
const HEX = A.replace(/-/g, '');
let visitorN = 0;
const newVisitor = () => `aaaaaaaa-bbbb-4ccc-8ddd-${String(++visitorN).padStart(12, '0')}`;
const env = () => ({ ADMIN_SESSION_SECRET: 'admin-secret', SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'k', ANTHROPIC_API_KEY: 'a', RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV });
const CLIENTE = { id: A, nombre: 'Clínica', bot_prompt: 'Info del negocio.' };

function stub(session = null) {
  const calls = { saved: [], claude: [], meta: [] };
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    const u = String(url);
    const json = (d) => new Response(JSON.stringify(d), { status: 200, headers: { 'Content-Type': 'application/json' } });
    if (u.includes('/rest/v1/clientes')) return json([CLIENTE]);
    if (u.includes('/rpc/append_chat_messages')) { calls.saved.push(JSON.parse(init.body)); return json({}); }
    if (u.includes('/rest/v1/chat_sessions')) return json(session ? [session] : []);
    if (u.includes('api.anthropic.com')) { calls.claude.push(1); return json({ content: [{ type: 'text', text: 'Hola' }] }); }
    if (u.includes('graph.')) { calls.meta.push(u); return json({}); }
    return json({});
  }));
  return calls;
}
afterEach(() => vi.unstubAllGlobals());

let ip = 0;
const post = async (visitor, message) => onRequestPostWidgetChat({
  request: new Request('https://x/api/widget/t/chat', { method: 'POST', body: JSON.stringify({ message, sessionId: visitor }), headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': `203.0.113.${++ip}` } }),
  env: env(), ctx: undefined, token: await widgetToken(env(), A)
});
const poll = async (visitor, desde) => onRequestGetWidgetMessages({
  request: new Request(`https://x/api/widget/t/mensajes?sessionId=${visitor}&desde=${encodeURIComponent(desde)}`, { headers: { 'CF-Connecting-IP': `203.0.113.${++ip}` } }),
  env: env(), token: await widgetToken(env(), A)
});

describe('chat web atendido por el dueño', () => {
  it('reconoce las conversaciones del chat web y se pueden responder sin la regla de 24 h', () => {
    const v = newVisitor();
    const id = widgetSessionPrefix(A) + v;
    expect(parseSessionId(id)).toEqual({ channel: 'web', accountId: HEX, recipient: v });
    expect(ownerScopeFor(parseSessionId(id))).toBe(`web_${HEX}`);
    expect(canReply(id, [{ role: 'user', timestamp: '2020-01-01T00:00:00Z' }])).toBe(true);
  });

  it('el dueño responde: no llama a Meta, queda guardado como suyo y la asistente se calla', async () => {
    const v = newVisitor();
    const sessionId = widgetSessionPrefix(A) + v;
    const calls = stub();
    const r = await sendOwnerReply(env(), { session_id: sessionId, messages: [] }, 'Hola, soy la dueña');
    expect(r.ok).toBe(true);
    expect(calls.meta).toHaveLength(0);
    expect(calls.saved[0].p_messages[0]).toMatchObject({ content: 'Hola, soy la dueña', sent_by: 'owner' });

    const res = await post(v, '¿Tienen hora?');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ bubbles: [], options: [], humano: true });
    expect(calls.claude).toHaveLength(0);
    expect(calls.saved[1].p_session_id).toBe(sessionId);
    expect(calls.saved[1].p_messages[0]).toMatchObject({ role: 'user', content: '¿Tienen hora?' });
  });

  it('sin el dueño, la asistente responde como siempre', async () => {
    const calls = stub();
    const res = await post(newVisitor(), 'Hola');
    expect((await res.json()).bubbles.length).toBeGreaterThan(0);
    expect(calls.claude.length).toBeGreaterThan(0);
  });

  it('el widget trae solo los mensajes del dueño posteriores a "desde"', async () => {
    const v = newVisitor();
    stub({ session_id: widgetSessionPrefix(A) + v, messages: [
      { role: 'user', content: 'Hola', timestamp: '2026-12-11T10:00:00Z' },
      { role: 'assistant', content: 'Respuesta IA', timestamp: '2026-12-11T10:00:05Z' },
      { role: 'assistant', content: 'Viejo del dueño', timestamp: '2026-12-11T10:01:00Z', sent_by: 'owner' },
      { role: 'assistant', content: 'Nuevo del dueño', timestamp: '2026-12-11T10:05:00Z', sent_by: 'owner' }
    ] });
    const res = await poll(v, '2026-12-11T10:02:00Z');
    expect(res.status).toBe(200);
    expect((await res.json()).mensajes).toEqual([{ texto: 'Nuevo del dueño', hora: '2026-12-11T10:05:00Z' }]);
    expect((await poll('no-valido', '')).status).toBe(400);
  });

  it('la pausa de otro canal o de otro visitante no calla al widget', async () => {
    const v = newVisitor();
    await markOwnerActive(workerEnv.RATE_LIMIT_KV, `web_${HEX}`, newVisitor());
    const calls = stub();
    await post(v, 'Hola');
    expect(calls.claude.length).toBeGreaterThan(0);
  });
});
