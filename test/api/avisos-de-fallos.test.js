import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { env as workerEnv } from 'cloudflare:test';
import { onRequestPost as chatPost } from '../../src/api/chat.js';
import { onRequestPostDemo } from '../../src/api/demo.js';
import { onRequestPost as whatsappPost } from '../../src/api/whatsapp.js';
import { computeHmacSha256Hex } from '../../src/lib/metaSignature.js';
import { listIncidents } from '../../src/lib/alerts.js';
import { retryPolicy } from '../../src/lib/anthropic.js';

// Cuando el chat del sitio, la demo o el envío por WhatsApp fallan, Germán
// recibe una alerta (y queda en el panel → Estado), igual que con la IA en
// WhatsApp/Instagram. Antes solo quedaba en los registros de Cloudflare.

const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json' } });
const SESSION = '123e4567-e89b-12d3-a456-426614174000';
let delay;
beforeEach(() => { delay = retryPolicy.delayMs; retryPolicy.delayMs = 0; });
afterEach(() => { retryPolicy.delayMs = delay; vi.unstubAllGlobals(); });

const baseEnv = () => ({ ANTHROPIC_API_KEY: 'a', RESEND_API_KEY: 'r', DRAFT_NOTIFICATION_EMAIL: 'german@example.com', RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV });

function stub({ anthropic, metaSend = () => json({ messages: [{ id: 'wamid.ok' }] }) } = {}) {
  const emails = [];
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    const u = String(url);
    if (u.includes('api.anthropic.com')) return anthropic();
    if (u.includes('api.resend.com')) { emails.push(JSON.parse(init.body)); return json({ id: 'e' }); }
    if (u.includes('/rest/v1/whatsapp_connections')) return json([]);
    if (u.includes('/rest/v1/chat_sessions')) return json([]);
    if (u.includes('/rpc/')) return json({});
    if (u.includes('graph.facebook.com') && new URL(u).pathname.endsWith('/messages') && !String(init.body).includes('typing_indicator')) return metaSend();
    return json({});
  }));
  return emails;
}

const chatRequest = (text) => new Request('https://atiendemelapyme.cl/api/chat', {
  method: 'POST', headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': `10.0.0.${Math.floor(Math.random() * 250)}` },
  body: JSON.stringify({ messages: [{ role: 'user', content: text }], sessionId: SESSION })
});

describe('alertas de fallos del sitio', () => {
  it('si el chat del sitio no puede responder, alerta a Germán', async () => {
    const marca = `sobrecarga-${Math.random()}`;
    const emails = stub({ anthropic: () => json({ error: { type: 'overloaded_error', message: marca } }, 529) });
    const env = baseEnv();
    const res = await chatPost({ request: chatRequest('Hola'), env });
    expect(res.status).toBeGreaterThanOrEqual(500);
    const incident = (await listIncidents(env)).find((i) => i.detail.includes(marca));
    expect(incident).toMatchObject({ kind: 'chat_web', context: 'Chat del sitio' });
    // Puede no salir correo si otro test ya alertó este tipo en la última hora (KV compartido).
    for (const m of emails) expect(m.subject).toContain('El chat del sitio no respondió');
  });

  it('un mensaje inválido del visitante (4xx) no genera alerta', async () => {
    stub({ anthropic: () => json({}) });
    const env = baseEnv();
    const antes = (await listIncidents(env)).length;
    const res = await chatPost({ request: new Request('https://atiendemelapyme.cl/api/chat', { method: 'POST', body: '{malo' }), env });
    expect(res.status).toBe(400);
    expect((await listIncidents(env)).length).toBe(antes);
  });

  it('si la demo falla, alerta a Germán', async () => {
    const marca = `demo-caida-${Math.random()}`;
    stub({ anthropic: () => json({ error: { type: 'api_error', message: marca } }, 500) });
    const env = baseEnv();
    const req = new Request('https://atiendemelapyme.cl/api/demo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://atiendemelapyme.cl', 'Sec-Fetch-Site': 'same-origin', 'CF-Connecting-IP': `10.1.0.${Math.floor(Math.random() * 250)}` },
      body: JSON.stringify({ demo: 'dental', messages: [{ role: 'user', content: '¿Precio limpieza?' }] })
    });
    const res = await onRequestPostDemo({ request: req, env });
    expect(res.status).toBeGreaterThanOrEqual(500);
    const incident = (await listIncidents(env)).find((i) => i.detail.includes(marca));
    expect(incident).toMatchObject({ kind: 'chat_web', context: 'Demo' });
  });

  it('si Meta rechaza la respuesta por WhatsApp (p. ej. token vencido), alerta a Germán', async () => {
    const SECRET = 's';
    stub({
      anthropic: () => json({ content: [{ type: 'text', text: 'Hola, soy la asistente de IA. ¿En qué te ayudo?' }], stop_reason: 'end_turn' }),
      metaSend: () => json({ error: { code: 190, message: 'Error validating access token' } }, 401)
    });
    const env = { ...baseEnv(), META_APP_SECRET: SECRET, SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'k', WHATSAPP_ACCESS_TOKEN: 't', ADMIN_SESSION_SECRET: 'x' };
    const antes = (await listIncidents(env)).filter((i) => i.kind === 'envio').length;
    const from = `5698${String(Math.floor(Math.random() * 1e7)).padStart(7, '0')}`;
    const body = JSON.stringify({ entry: [{ changes: [{ value: {
      metadata: { phone_number_id: 'PN-ENVIO' },
      messages: [{ id: `wamid.envio.${from}`, type: 'text', from, text: { body: '¿Cuánto cuesta?' } }],
    } }] }] });
    const req = new Request('https://atiendemelapyme.cl/webhook/whatsapp', { method: 'POST', body, headers: { 'X-Hub-Signature-256': 'sha256=' + await computeHmacSha256Hex(SECRET, body) } });
    const waited = [];
    await whatsappPost({ request: req, env, ctx: { waitUntil: (p) => waited.push(p) } });
    await Promise.all(waited);
    // MessageBuffer/otras esperas: se da un respiro a las tareas en segundo plano.
    for (let i = 0; i < 20 && (await listIncidents(env)).filter((x) => x.kind === 'envio').length === antes; i++) await new Promise((r) => setTimeout(r, 100));
    const nuevos = (await listIncidents(env)).filter((i) => i.kind === 'envio');
    expect(nuevos.length).toBeGreaterThan(antes);
    expect(nuevos[0].context).toBe('WhatsApp');
    expect(nuevos[0].detail).not.toContain('Error validating access token');
  });
});
