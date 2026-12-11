import { describe, it, expect, afterEach, vi } from 'vitest';
import { env as workerEnv } from 'cloudflare:test';
import { onRequestPost as whatsappPost } from '../../src/api/whatsapp.js';
import { computeHmacSha256Hex } from '../../src/lib/metaSignature.js';
import { panelToken } from '../../src/lib/clientInvite.js';
import { listIncidents } from '../../src/lib/alerts.js';

// Aviso directo al dueño: cuando una conversación de su bot necesita una persona,
// le llega un correo (clientes.email_avisos) además del aviso a Germán.

const SECRET = 's';
const CLIENTE_ID = '11111111-1111-4111-8111-111111111111';
let n = 0;
const sent = [];
const env = () => ({
  META_APP_SECRET: SECRET, SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'k', ANTHROPIC_API_KEY: 'a',
  WHATSAPP_ACCESS_TOKEN: 't', RESEND_API_KEY: 'r', DRAFT_NOTIFICATION_EMAIL: 'german@example.com',
  ADMIN_SESSION_SECRET: 'admin-secret', RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV,
});

function stub({ cliente, reply = 'Te dejo anotado tu mensaje y el equipo te responde a la brevedad.', resendStatus = 200 }) {
  const emails = [];
  sent.length = 0;
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    const u = String(url);
    const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json' } });
    if (u.includes('/rest/v1/whatsapp_connections')) return json([{ phone_number_id: 'PN', access_token: 'tok', business_name: 'Clínica Sonrisa', cliente_id: CLIENTE_ID }]);
    if (u.includes('/rest/v1/clientes')) return json([cliente]);
    if (u.includes('/rpc/append_chat_messages')) return json({});
    if (u.includes('/rest/v1/chat_sessions')) return json([]);
    if (u.includes('api.anthropic.com')) return json({ content: [{ type: 'text', text: reply }] });
    if (u.includes('api.resend.com')) { emails.push(JSON.parse(init.body)); return json({ id: 'e' }, resendStatus); }
    if (new URL(u).pathname.endsWith('/messages') && init.method === 'POST' && !String(init.body).includes('typing_indicator')) sent.push(u);
    return json({ messages: [{ id: 'wamid.out' }] });
  }));
  return emails;
}

async function deliver(text) {
  n += 1;
  const from = `5697777${String(n).padStart(4, '0')}`;
  const body = JSON.stringify({ entry: [{ changes: [{ value: {
    metadata: { phone_number_id: 'PN' },
    messages: [{ id: `wamid.owner.${n}`, type: 'text', from, text: { body: text } }],
  } }] }] });
  const req = new Request('https://example.com/webhook/whatsapp', { method: 'POST', body, headers: { 'X-Hub-Signature-256': 'sha256=' + await computeHmacSha256Hex(SECRET, body) } });
  const waited = [];
  await whatsappPost({ request: req, env: env(), ctx: { waitUntil: (p) => waited.push(p) } });
  await Promise.all(waited);
  return from;
}

const to = (e) => [].concat(e.to).join(',');
afterEach(() => vi.unstubAllGlobals());

describe('aviso al dueño cuando alguien pide una persona', () => {
  it('con email_avisos le llega al dueño, con el contacto y el link a su panel', async () => {
    const emails = stub({ cliente: { id: CLIENTE_ID, nombre: 'Clínica Sonrisa', bot_prompt: 'Limpieza $30.000', email_avisos: 'duena@clinica.cl' } });
    const from = await deliver('Quiero hablar con una persona, por favor');
    expect(emails.map(to)).toEqual(['german@example.com', 'duena@clinica.cl']);
    const owner = emails[1];
    expect(owner.subject).toBe('[Clínica Sonrisa] Pidió hablar con una persona (WhatsApp)');
    expect(owner.html).toContain(`+${from}`);
    expect(owner.html).toContain(`https://atiendemelapyme.cl/panel/${await panelToken(env(), CLIENTE_ID)}`);
    expect(owner.html).not.toContain('Dominga');
    expect(owner.html).not.toContain('/admin');
  });

  it('sin email_avisos solo te llega a ti', async () => {
    const emails = stub({ cliente: { id: CLIENTE_ID, nombre: 'Clínica Sonrisa', bot_prompt: 'Limpieza $30.000' } });
    await deliver('Quiero hablar con una persona');
    expect(emails.map(to)).toEqual(['german@example.com']);
  });

  it('sin escalamiento no avisa a nadie', async () => {
    const emails = stub({ cliente: { id: CLIENTE_ID, nombre: 'Clínica Sonrisa', bot_prompt: 'Limpieza $30.000', email_avisos: 'duena@clinica.cl' }, reply: 'La limpieza cuesta $30.000' });
    await deliver('¿Cuánto cuesta una limpieza?');
    expect(emails).toHaveLength(0);
  });

  it('si el correo al dueño falla, la persona igual recibe respuesta y queda el incidente', async () => {
    stub({ cliente: { id: CLIENTE_ID, nombre: 'Clínica Sonrisa', bot_prompt: 'x', email_avisos: 'duena@clinica.cl' }, resendStatus: 500 });
    await deliver('Quiero hablar con una persona');
    const incidents = await listIncidents(env());
    expect(incidents.some((i) => i.kind === 'aviso_dueno' && i.context === 'Clínica Sonrisa')).toBe(true);
    expect(sent.length).toBeGreaterThan(0);
  });
});
