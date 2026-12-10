import { describe, it, expect, afterEach, vi } from 'vitest';
import { env as workerEnv } from 'cloudflare:test';
import { onRequestPost as whatsappPost } from '../../src/api/whatsapp.js';
import { computeHmacSha256Hex } from '../../src/lib/metaSignature.js';
import { AI_FAILURE_REPLY } from '../../src/lib/chatSessions.js';
import { listIncidents } from '../../src/lib/alerts.js';

// Si la IA falla, la persona recibe un aviso honesto (no un "intenta de nuevo"),
// la conversación se deriva a una persona y Germán recibe una alerta.

const SECRET = 's';
let n = 0;

function stubNetwork({ cliente = null } = {}) {
  const sent = [];
  const emails = [];
  const saved = [];
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    const u = String(url);
    const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json' } });
    if (u.includes('/rest/v1/whatsapp_connections')) return json([{ phone_number_id: 'PN', access_token: 'tok', business_name: 'Clínica', cliente_id: cliente?.id || null }]);
    if (u.includes('/rest/v1/clientes')) return json(cliente ? [cliente] : []);
    if (u.includes('/rest/v1/borradores')) return json([{ id: 'd' }]);
    if (u.includes('/rest/v1/chat_sessions') && (!init.method || init.method === 'GET')) return json([]);
    if (u.includes('/rpc/')) { saved.push(JSON.parse(init.body)); return json({}); }
    if (u.includes('api.anthropic.com')) return json({ error: { message: 'boom access_token=EAAGsecretsecretsecret99' } }, 500);
    if (u.includes('api.resend.com')) { emails.push(JSON.parse(init.body)); return json({ id: 'e' }); }
    if (new URL(u).pathname.endsWith('/messages') && init.method === 'POST' && !init.body.includes('typing_indicator')) {
      sent.push(JSON.parse(init.body).text?.body);
      return json({});
    }
    return json({});
  }));
  return { sent, emails, saved };
}

const env = () => ({
  META_APP_SECRET: SECRET, SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'k', ANTHROPIC_API_KEY: 'a',
  WHATSAPP_ACCESS_TOKEN: 't', RESEND_API_KEY: 'r', DRAFT_NOTIFICATION_EMAIL: 'german@example.com',
  ADMIN_SESSION_SECRET: 'admin-secret', RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV,
});

async function deliver(e) {
  n += 1;
  const body = JSON.stringify({ entry: [{ changes: [{ value: {
    metadata: { phone_number_id: 'PN' },
    messages: [{ id: `wamid.fail.${n}`, type: 'text', from: `5697777${String(n).padStart(4, '0')}`, text: { body: 'Hola, ¿cuánto cuesta?' } }],
  } }] }] });
  const req = new Request('https://example.com/webhook/whatsapp', { method: 'POST', body, headers: { 'X-Hub-Signature-256': 'sha256=' + await computeHmacSha256Hex(SECRET, body) } });
  const waited = [];
  await whatsappPost({ request: req, env: e, ctx: { waitUntil: (p) => waited.push(p) } });
  await Promise.all(waited);
}

afterEach(() => vi.unstubAllGlobals());

describe('falla de la IA', () => {
  it('avisa con honestidad, deriva a una persona y alerta sin filtrar tokens', async () => {
    const { sent, emails } = stubNetwork();
    const e = env();
    await deliver(e);
    expect(sent.join('\n')).toContain(AI_FAILURE_REPLY);
    expect(sent.join('\n')).not.toContain('Intenta de nuevo');
    expect(emails.length).toBeGreaterThanOrEqual(1);
    const mails = emails.map((m) => `${m.subject} ${m.html}`).join('\n');
    expect(mails).toContain('La IA no respondió');
    expect(mails).not.toContain('EAAGsecretsecretsecret99');
    const incidents = await listIncidents(e);
    expect(incidents.some((i) => i.kind === 'ia' && !i.detail.includes('EAAGsecretsecretsecret99'))).toBe(true);
  });

  it('con aprobación manual igual responde directo el aviso de falla (no lo deja como borrador)', async () => {
    const { sent } = stubNetwork({ cliente: { id: '11111111-1111-4111-8111-111111111111', nombre: 'Clínica', aprobacion_manual: true, email_aprobacion: 'duena@example.com' } });
    await deliver(env());
    expect(sent.join('\n')).toContain(AI_FAILURE_REPLY);
  });
});
