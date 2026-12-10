import { describe, it, expect, afterEach, vi } from 'vitest';
import { env as workerEnv } from 'cloudflare:test';
import { onRequestPost as whatsappPost } from '../../src/api/whatsapp.js';
import { onRequestGetApprove, onRequestPostApprove } from '../../src/api/approve.js';
import { processDueDrafts } from '../../src/lib/draftSender.js';
import { draftToken } from '../../src/lib/drafts.js';
import { markOwnerActive } from '../../src/lib/ownerActive.js';
import { computeHmacSha256Hex } from '../../src/lib/metaSignature.js';
import { AI_DISCLOSURE_LINE } from '../../src/lib/dominga-prompt.js';

// Aprobación manual: con la opción prendida el bot deja un borrador y avisa al
// dueño; si nadie lo aprueba a tiempo lo envía el cron. Apagada, responde directo.

const SECRET = 's';
const CLIENTE_ID = '11111111-1111-4111-8111-111111111111';
const DRAFT_ID = '22222222-2222-4222-8222-222222222222';
let n = 0;

const env = () => ({
  META_APP_SECRET: SECRET, SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'k', ANTHROPIC_API_KEY: 'a',
  WHATSAPP_ACCESS_TOKEN: 't', RESEND_API_KEY: 'r', DRAFT_NOTIFICATION_EMAIL: 'german@example.com',
  ADMIN_SESSION_SECRET: 'admin-secret', RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV,
});

function stub({ cliente, drafts = {}, history = [] }) {
  const calls = { sent: [], emails: [], created: [], patches: [], saved: [] };
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    const u = String(url);
    const method = init.method || 'GET';
    const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json' } });
    if (u.includes('/rest/v1/whatsapp_connections')) return json([{ phone_number_id: 'PN', access_token: 'tok', business_name: 'Clínica Sonrisa', cliente_id: CLIENTE_ID }]);
    if (u.includes('/rest/v1/clientes')) return json(cliente ? [cliente] : []);
    if (u.includes('/rpc/append_chat_messages')) { calls.saved.push(JSON.parse(init.body).p_messages); return json({}); }
    if (u.includes('/rest/v1/chat_sessions')) return json(history.length ? [{ messages: history }] : []);
    if (u.includes('/rest/v1/borradores')) {
      if (method === 'POST') { const row = { id: DRAFT_ID, ...JSON.parse(init.body) }; calls.created.push(row); return json([row], 201); }
      if (method === 'PATCH') { const body = JSON.parse(init.body); calls.patches.push(body); return json(drafts.claim === null ? [] : [{ ...(drafts.row || {}), ...body }]); }
      if (u.includes('status=eq.pending&send_after=lte')) return json(drafts.due || []);
      if (u.includes('status=eq.pending')) return json(drafts.pending || []);
      return json(drafts.row ? [drafts.row] : []);
    }
    if (u.includes('api.anthropic.com')) return json({ content: [{ type: 'text', text: 'La limpieza cuesta $30.000' }] });
    if (u.includes('api.resend.com')) { calls.emails.push(JSON.parse(init.body)); return json({ id: 'e' }); }
    if (new URL(u).pathname.endsWith('/messages') && method === 'POST' && !init.body.includes('typing_indicator')) {
      calls.sent.push(JSON.parse(init.body).text?.body);
      return json({ messages: [{ id: 'wamid.out' }] });
    }
    return json({});
  }));
  return calls;
}

async function deliver(text = '¿Cuánto cuesta una limpieza?') {
  n += 1;
  const body = JSON.stringify({ entry: [{ changes: [{ value: {
    metadata: { phone_number_id: 'PN' },
    messages: [{ id: `wamid.in.${n}`, type: 'text', from: `5697777${String(n).padStart(4, '0')}`, text: { body: text } }],
  } }] }] });
  const req = new Request('https://example.com/webhook/whatsapp', { method: 'POST', body, headers: { 'X-Hub-Signature-256': 'sha256=' + await computeHmacSha256Hex(SECRET, body) } });
  const waited = [];
  await whatsappPost({ request: req, env: env(), ctx: { waitUntil: (p) => waited.push(p) } });
  await Promise.all(waited);
}

afterEach(() => vi.unstubAllGlobals());

describe('aprobación manual: al responder', () => {
  it('con la opción prendida deja un borrador, avisa al dueño y no envía nada al cliente', async () => {
    const calls = stub({ cliente: { id: CLIENTE_ID, nombre: 'Clínica Sonrisa', aprobacion_manual: true, email_aprobacion: 'duena@clinica.cl' } });
    await deliver();
    expect(calls.sent).toEqual([]);
    expect(calls.created).toHaveLength(1);
    expect(calls.created[0]).toMatchObject({ channel: 'whatsapp', account_id: 'PN', cliente_id: CLIENTE_ID });
    expect(calls.created[0].reply).toContain('$30.000');
    expect(calls.created[0].reply.startsWith(AI_DISCLOSURE_LINE.slice(0, 10)) || calls.created[0].reply.includes('asistente de IA')).toBe(true);
    expect(calls.emails).toHaveLength(1);
    expect(calls.emails[0].to).toBe('duena@clinica.cl');
    expect(calls.emails[0].html).toContain('https://atiendemelapyme.cl/aprobar/');
    // En la conversación queda solo el mensaje de la persona: la respuesta se guarda al enviarse.
    expect(calls.saved.flat().map((m) => m.role)).toEqual(['user']);
  });

  it('sin correo del cliente, el aviso llega a Germán', async () => {
    const calls = stub({ cliente: { id: CLIENTE_ID, nombre: 'Clínica Sonrisa', aprobacion_manual: true } });
    await deliver();
    expect(calls.emails[0].to).toBe('german@example.com');
  });

  it('con la opción apagada responde directo, como siempre', async () => {
    const calls = stub({ cliente: { id: CLIENTE_ID, nombre: 'Clínica Sonrisa', aprobacion_manual: false } });
    await deliver();
    expect(calls.created).toEqual([]);
    expect(calls.sent).toHaveLength(1);
  });

  it('si no se puede guardar el borrador, responde directo: nunca deja sin respuesta', async () => {
    const calls = stub({ cliente: { id: CLIENTE_ID, nombre: 'Clínica Sonrisa', aprobacion_manual: true } });
    const base = globalThis.fetch;
    vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => String(url).includes('/rest/v1/borradores') ? new Response('relation does not exist', { status: 404 }) : base(url, init)));
    await deliver();
    expect(calls.sent).toHaveLength(1);
    expect(calls.saved.flat().map((m) => m.role)).toEqual(['user', 'assistant']);
  });

  it('un borrador pendiente anterior de la misma persona queda reemplazado y conserva su plazo más antiguo', async () => {
    const oldAfter = new Date(Date.now() + 5 * 60000).toISOString();
    const calls = stub({ cliente: { id: CLIENTE_ID, nombre: 'Clínica Sonrisa', aprobacion_manual: true }, drafts: { pending: [{ id: '33333333-3333-4333-8333-333333333333', send_after: oldAfter }] } });
    await deliver();
    expect(calls.created[0].send_after).toBe(oldAfter);
    expect(calls.patches.some((p) => p.status === 'superseded')).toBe(true);
  });
});

describe('aprobación manual: envío por vencimiento', () => {
  const row = { id: DRAFT_ID, status: 'pending', channel: 'whatsapp', account_id: 'PN', recipient: '56912345678', session_id: 'whatsapp_PN_56912345678', reply: `${AI_DISCLOSURE_LINE}\n\nLa limpieza cuesta $30.000`, user_message: 'precio?' };

  it('envía el borrador vencido y lo deja en la conversación', async () => {
    const calls = stub({ drafts: { due: [row], row } });
    await processDueDrafts(env());
    expect(calls.sent).toEqual([row.reply]);
    expect(calls.patches[0].status).toBe('auto_sent');
    expect(calls.saved.flat()[0]).toMatchObject({ role: 'assistant', content: row.reply });
  });

  it('si el dueño ya respondió a mano, lo descarta en vez de enviarlo', async () => {
    const e = env();
    await markOwnerActive(e.RATE_LIMIT_KV, 'PN', row.recipient);
    const calls = stub({ drafts: { due: [row], row } });
    await processDueDrafts(e);
    expect(calls.sent).toEqual([]);
    expect(calls.patches[0].status).toBe('discarded');
  });

  it('si otro ya lo resolvió (aprobado justo antes), no lo envía dos veces', async () => {
    const calls = stub({ drafts: { due: [row], claim: null } });
    await processDueDrafts(env());
    expect(calls.sent).toEqual([]);
  });
});

describe('aprobación manual: página del dueño', () => {
  const row = { id: DRAFT_ID, status: 'pending', channel: 'whatsapp', account_id: 'PN', recipient: '56912345678', session_id: 'whatsapp_PN_56912345678', reply: 'Hola, cuesta $30.000', user_message: 'precio?', send_after: new Date().toISOString() };
  const post = async (fields, token) => {
    const body = new URLSearchParams(fields);
    return onRequestPostApprove({ request: new Request('https://x/aprobar/t', { method: 'POST', body }), env: env(), token });
  };

  it('un link con firma falsa no sirve', async () => {
    stub({ drafts: { row } });
    const res = await onRequestGetApprove({ env: env(), token: `${DRAFT_ID}.0000` });
    expect(res.status).toBe(404);
  });

  it('el dueño edita y envía: sale el texto editado, sin perder el aviso de IA', async () => {
    const calls = stub({ drafts: { row } });
    const token = await draftToken(env(), DRAFT_ID);
    const res = await post({ action: 'send', text: 'Cuesta $25.000 esta semana' }, token);
    expect(res.status).toBe(200);
    expect(calls.sent).toHaveLength(1);
    expect(calls.sent[0]).toContain('Cuesta $25.000 esta semana');
    expect(calls.sent[0]).toContain('IA'); // historial vacío => se antepone la divulgación
    expect(calls.patches[0]).toMatchObject({ status: 'sent', edited: true });
  });

  it('descartar no envía nada', async () => {
    const calls = stub({ drafts: { row } });
    const token = await draftToken(env(), DRAFT_ID);
    await post({ action: 'discard' }, token);
    expect(calls.sent).toEqual([]);
    expect(calls.patches[0].status).toBe('discarded');
  });

  it('un borrador ya resuelto no se puede enviar de nuevo', async () => {
    const calls = stub({ drafts: { row: { ...row, status: 'auto_sent' } } });
    const token = await draftToken(env(), DRAFT_ID);
    const res = await post({ action: 'send', text: 'otra vez' }, token);
    expect(calls.sent).toEqual([]);
    expect(await res.text()).toContain('automáticamente');
  });
});
