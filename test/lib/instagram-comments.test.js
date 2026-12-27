import { describe, it, expect, afterEach, vi } from 'vitest';
import { env as workerEnv } from 'cloudflare:test';
import { commentKeywords, commentMatches, commentReplyText } from '../../src/lib/instagramComments.js';
import { onRequestPost } from '../../src/api/meta-webhook.js';

const APP_SECRET = 'test-meta-app-secret';
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'Content-Type': 'application/json' } });

async function sign(body) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(APP_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
  return 'sha256=' + [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const IG = '17841400000000001';
const cliente = { id: 'c1', nombre: 'Clínica Sonrisa', instagram_comentarios_palabras: 'precio, hora, Información' };
let n = 0;

function stub({ clienteRow = cliente, sendOk = true } = {}) {
  const log = { sends: [], appended: [] };
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    const u = String(url);
    if (u.includes('/rest/v1/meta_connections')) return json([{ page_id: IG, ig_business_account_id: IG, page_access_token: 'igtok', cliente_id: 'c1' }]);
    if (u.includes('/rest/v1/clientes')) return json([clienteRow]);
    if (u.includes('/rpc/append_chat_messages')) { log.appended.push(JSON.parse(init.body)); return json(null); }
    if (u.includes('/messages')) { log.sends.push({ url: u, body: JSON.parse(init.body) }); return sendOk ? json({ message_id: 'm' }) : json({ error: {} }, 400); }
    return json({});
  }));
  return log;
}

async function postComment(value) {
  const body = JSON.stringify({ object: 'instagram', entry: [{ id: IG, time: 1, changes: [{ field: 'comments', value }] }] });
  const req = new Request('https://example.com/webhook/meta', { method: 'POST', body, headers: { 'X-Hub-Signature-256': await sign(body) } });
  return onRequestPost({
    request: req,
    env: { META_APP_SECRET: APP_SECRET, RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV, SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'svc' }
  });
}

const comment = (text, fromId = String(90000000 + ++n)) => ({ id: String(18000000000 + ++n), text, from: { id: fromId, username: 'ana' }, media: { id: '1799' } });

afterEach(() => vi.unstubAllGlobals());

describe('mensaje privado a quien comenta en Instagram', () => {
  it('palabras clave: minúsculas, sin tildes y como palabra completa', () => {
    const k = commentKeywords(cliente);
    expect(k).toEqual(['precio', 'hora', 'informacion']);
    expect(commentMatches('¿Qué PRECIO tiene?', k)).toBe(true);
    expect(commentMatches('quiero información', k)).toBe(true);
    expect(commentMatches('ahora no', k)).toBe(false);
    expect(commentMatches('precio', [])).toBe(false);
  });

  it('el mensaje siempre se presenta como IA', () => {
    expect(commentReplyText(cliente)).toMatch(/^Soy la asistente de IA de Clínica Sonrisa\. /);
    expect(commentReplyText({ ...cliente, instagram_comentarios_mensaje: 'Hola, soy la asistente de IA. ¿Te ayudo?' })).toBe('Hola, soy la asistente de IA. ¿Te ayudo?');
    expect(commentReplyText({ ...cliente, instagram_comentarios_mensaje: 'Hola, ¿te ayudo?' })).toBe('Soy la asistente de IA de Clínica Sonrisa. Hola, ¿te ayudo?');
  });

  it('responde por privado al comentario que trae una palabra clave y lo anota en la conversación', async () => {
    const log = stub();
    const c = comment('precio?');
    expect((await postComment(c)).status).toBe(200);
    expect(log.sends).toHaveLength(1);
    expect(log.sends[0].url).toContain(`graph.instagram.com`);
    expect(log.sends[0].url).toContain(`/${IG}/messages`);
    expect(log.sends[0].body.recipient).toEqual({ comment_id: c.id });
    expect(log.sends[0].body.message.text).toMatch(/asistente de IA/);
    expect(log.appended).toHaveLength(1);
    expect(JSON.stringify(log.appended[0])).toContain(`instagram_${IG}_${c.from.id}`);
  });

  it('ignora comentarios sin palabra clave, de la propia cuenta o con la función apagada', async () => {
    let log = stub();
    await postComment(comment('qué lindo'));
    await postComment(comment('precio', IG));
    expect(log.sends).toHaveLength(0);
    log = stub({ clienteRow: { ...cliente, instagram_comentarios_palabras: null } });
    await postComment(comment('precio'));
    expect(log.sends).toHaveLength(0);
  });

  it('una sola vez por persona al día', async () => {
    const log = stub();
    const from = String(80000000 + ++n);
    await postComment(comment('precio', from));
    await postComment(comment('hora?', from));
    expect(log.sends).toHaveLength(1);
  });
});
