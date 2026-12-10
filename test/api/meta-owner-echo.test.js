import { describe, it, expect, afterEach, vi } from 'vitest';
import { env as workerEnv } from 'cloudflare:test';
import { onRequestPost } from '../../src/api/meta-webhook.js';

// Instagram y Messenger: si el dueño responde a mano (mensaje "echo" de la
// cuenta del negocio), Dominga se calla en esa conversación, igual que en
// WhatsApp con coexistencia.

const APP_SECRET = 'test-meta-app-secret';
const IG_ID = '17841400000000002';
const PAGE_ID = '1107997039074999';
const igRow = { page_id: IG_ID, ig_business_account_id: IG_ID, page_access_token: 'IG_TOKEN' };
const pageRow = { page_id: PAGE_ID, ig_business_account_id: null, page_access_token: 'FB_TOKEN' };

async function sign(body) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(APP_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
  return 'sha256=' + [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function stubNetwork() {
  const calls = { sent: [], claude: 0, rpc: [] };
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    const u = String(url);
    const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
    if (u.includes('/rest/v1/meta_connections?ig_business_account_id')) return json([igRow]);
    if (u.includes('/rest/v1/meta_connections')) return json([pageRow]);
    if (u.includes('/rpc/append_chat_messages')) { calls.rpc.push(JSON.parse(init.body)); return json({}); }
    if (u.includes('/rest/v1/chat_sessions') && (!init.method || init.method === 'GET')) {
      return json([{ session_id: 's', messages: [{ role: 'assistant', content: 'Soy Dominga, asistente de IA.', timestamp: new Date().toISOString() }] }]);
    }
    if (u.includes('/rest/v1/chat_sessions')) return json({});
    if (u.includes('api.anthropic.com')) { calls.claude++; return json({ content: [{ type: 'text', text: 'Respuesta del bot' }] }); }
    if (u.includes('/messages') && init.method === 'POST' && !init.body.includes('sender_action')) {
      calls.sent.push(u);
      return json({ message_id: 'mid.bot.' + calls.sent.length });
    }
    return json({});
  }));
  return calls;
}

async function deliver(object, entryId, messaging) {
  const body = JSON.stringify({ object, entry: [{ id: entryId, messaging: [messaging] }] });
  const req = new Request('https://example.com/webhook/meta', { method: 'POST', body, headers: { 'X-Hub-Signature-256': await sign(body) } });
  const waited = [];
  const env = {
    META_APP_SECRET: APP_SECRET, META_APP_ID: '4305884926391021', INSTAGRAM_APP_ID: '2244834902982613',
    SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'k', ANTHROPIC_API_KEY: 'a',
    RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV,
  };
  const res = await onRequestPost({ request: req, env, ctx: { waitUntil: (p) => waited.push(p) } });
  expect(res.status).toBe(200);
  await Promise.all(waited);
}

const incoming = (object, entryId, customer, mid) =>
  deliver(object, entryId, { sender: { id: customer }, recipient: { id: entryId }, message: { mid, text: 'Hola, ¿tienen hora?' } });
const ownerEcho = (object, entryId, customer, mid, extra = {}) =>
  deliver(object, entryId, { sender: { id: entryId }, recipient: { id: customer }, message: { mid, is_echo: true, text: 'Hola, yo te respondo', ...extra } });

afterEach(() => vi.unstubAllGlobals());

describe.each([
  ['instagram', IG_ID],
  ['page', PAGE_ID],
])('Dominga se calla cuando el dueño responde a mano (%s)', (object, entryId) => {
  it('sin mensaje del dueño el bot responde normal', async () => {
    const calls = stubNetwork();
    await incoming(object, entryId, '90000000001', `mid.in.${object}.1`);
    expect(calls.claude).toBe(1);
    expect(calls.sent).toHaveLength(1);
  });

  it('tras un echo del dueño, el bot no responde ni llama a Claude, pero guarda ambos mensajes', async () => {
    const calls = stubNetwork();
    await ownerEcho(object, entryId, '90000000002', `mid.owner.${object}.1`);
    await incoming(object, entryId, '90000000002', `mid.in.${object}.2`);
    expect(calls.claude).toBe(0);
    expect(calls.sent).toEqual([]);
    const saved = calls.rpc.flatMap((r) => r.p_messages);
    expect(saved.map((m) => [m.role, m.content])).toEqual([
      ['assistant', 'Hola, yo te respondo'],
      ['user', 'Hola, ¿tienen hora?'],
    ]);
  });

  it('el silencio es solo de esa conversación: otra persona sí recibe respuesta', async () => {
    const calls = stubNetwork();
    await ownerEcho(object, entryId, '90000000003', `mid.owner.${object}.2`);
    await incoming(object, entryId, '90000000004', `mid.in.${object}.3`);
    expect(calls.claude).toBe(1);
    expect(calls.sent).toHaveLength(1);
  });

  it('un echo de un mensaje que mandó el propio bot (por id) no lo silencia', async () => {
    const calls = stubNetwork();
    await incoming(object, entryId, '90000000005', `mid.in.${object}.4`);
    expect(calls.sent).toHaveLength(1);
    await ownerEcho(object, entryId, '90000000005', 'mid.bot.1');
    await incoming(object, entryId, '90000000005', `mid.in.${object}.5`);
    expect(calls.sent).toHaveLength(2);
  });

  it('un echo que trae el app_id de nuestra app (el bot) no lo silencia', async () => {
    const calls = stubNetwork();
    await ownerEcho(object, entryId, '90000000006', `mid.botapp.${object}.1`, { app_id: '4305884926391021' });
    await incoming(object, entryId, '90000000006', `mid.in.${object}.6`);
    expect(calls.sent).toHaveLength(1);
  });
});

describe('el silencio no cruza canales ni negocios', () => {
  it('el dueño de Instagram no silencia a la misma persona en Messenger', async () => {
    const calls = stubNetwork();
    await ownerEcho('instagram', IG_ID, '90000000007', 'mid.owner.x.1');
    await incoming('page', PAGE_ID, '90000000007', 'mid.in.x.1');
    expect(calls.claude).toBe(1);
  });
});
