import { describe, it, expect, afterEach, vi } from 'vitest';
import { env as workerEnv } from 'cloudflare:test';
import { onRequestPost } from '../../src/api/whatsapp.js';
import { computeHmacSha256Hex } from '../../src/lib/metaSignature.js';
import { markOwnerActive } from '../../src/lib/ownerActive.js';
import { VOICE_MODEL, VOICE_PREFIX, MAX_AUDIO_BYTES } from '../../src/lib/voiceNotes.js';

// Notas de voz de WhatsApp: se transcriben con Workers AI y siguen como texto.
// Si no se puede transcribir, queda el aviso fijo de "escríbeme por texto".

function stubNetwork({ fileSize = 4000, mediaOk = true } = {}) {
  const calls = { sent: [], claudeInputs: [], rpc: [], downloads: 0, mediaInfo: 0, auth: [] };
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    const u = String(url);
    const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
    if (u.includes('graph.facebook.com') && /\/v[\d.]+\/\d+$/.test(u)) {
      calls.mediaInfo++;
      calls.auth.push(init.headers?.Authorization);
      return mediaOk ? json({ url: 'https://lookaside.fbsbx.com/audio/123', mime_type: 'audio/ogg', file_size: fileSize }) : json({}, 404);
    }
    if (u.startsWith('https://lookaside.fbsbx.com/')) { calls.downloads++; return new Response(new Uint8Array([79, 103, 103, 83, 1, 2, 3]), { status: 200 }); }
    if (u.includes('/rest/v1/whatsapp_connections')) return json([]);
    if (u.includes('/rpc/append_chat_messages')) { calls.rpc.push(JSON.parse(init.body)); return json({}); }
    if (u.includes('/rest/v1/chat_sessions')) return json([]);
    if (u.includes('api.anthropic.com')) {
      const body = JSON.parse(init.body);
      calls.claudeInputs.push(JSON.stringify(body.messages));
      return json({ content: [{ type: 'text', text: 'Respuesta del bot' }] });
    }
    if (u.includes('/messages') && init.method === 'POST' && !init.body.includes('typing_indicator')) {
      calls.sent.push(JSON.parse(init.body).text.body);
      return json({ messages: [{ id: 'wamid.bot.' + calls.sent.length }] });
    }
    return json({});
  }));
  return calls;
}

const fakeAI = (text = 'hola, quiero pedir una hora para mañana') => {
  const ai = { runs: [], run: vi.fn(async (model, input) => { ai.runs.push({ model, input }); return { text }; }) };
  return ai;
};

async function deliver(message, { ai } = {}) {
  const change = { field: 'messages', value: { metadata: { phone_number_id: 'PNV' }, contacts: [{ profile: { name: 'Ana' } }], messages: [message] } };
  const body = JSON.stringify({ entry: [{ changes: [change] }] });
  const sig = 'sha256=' + await computeHmacSha256Hex('test-app-secret', body);
  const request = new Request('https://example.com/webhook/whatsapp', { method: 'POST', body, headers: { 'Content-Type': 'application/json', 'X-Hub-Signature-256': sig } });
  const env = { META_APP_SECRET: 'test-app-secret', WHATSAPP_ACCESS_TOKEN: 'tok', SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'k', ANTHROPIC_API_KEY: 'a', RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV, ...(ai && { AI: ai }) };
  const waited = [];
  const res = await onRequestPost({ request, env, ctx: { waitUntil: (p) => waited.push(p) } });
  expect(res.status).toBe(200);
  await Promise.all(waited);
}

const voice = (from, id, mediaId = '555000111') => ({ id, type: 'audio', from, audio: { id: mediaId, voice: true } });
const saved = (calls) => calls.rpc.flatMap((r) => r.p_messages).map((m) => [m.role, m.content]);

afterEach(() => vi.unstubAllGlobals());

describe('notas de voz de WhatsApp', () => {
  it('se transcribe, Claude la lee como texto marcado como transcripción y se le responde', async () => {
    const calls = stubNetwork();
    const ai = fakeAI();
    await deliver(voice('56955550001', 'wamid.v1'), { ai });
    expect(ai.runs).toHaveLength(1);
    expect(ai.runs[0].model).toBe(VOICE_MODEL);
    expect(ai.runs[0].input).toMatchObject({ task: 'transcribe', language: 'es' });
    expect(typeof ai.runs[0].input.audio).toBe('string');
    expect(calls.auth[0]).toBe('Bearer tok');
    expect(calls.claudeInputs).toHaveLength(1);
    expect(calls.claudeInputs[0]).toContain(VOICE_PREFIX);
    expect(calls.claudeInputs[0]).toContain('quiero pedir una hora para mañana');
    expect(calls.sent).toHaveLength(1);
    expect(calls.sent[0]).toContain('Respuesta del bot');
    expect(calls.sent[0]).toContain('asistente de IA'); // el primer mensaje siempre se identifica como IA
    expect(saved(calls).some(([role, content]) => role === 'user' && content.includes('quiero pedir una hora'))).toBe(true);
  });

  it('si la transcripción sale vacía, cae en el aviso fijo y no llama a Claude', async () => {
    const calls = stubNetwork();
    await deliver(voice('56955550002', 'wamid.v2'), { ai: fakeAI('   ') });
    expect(calls.claudeInputs).toHaveLength(0);
    expect(calls.sent).toHaveLength(1);
    expect(calls.sent[0]).toContain('nota de voz');
    expect(calls.sent[0]).toContain('asistente de IA');
  });

  it('si el servicio de transcripción falla, la persona igual recibe el aviso', async () => {
    const calls = stubNetwork();
    const ai = { run: vi.fn(async () => { throw new Error('boom'); }) };
    await deliver(voice('56955550003', 'wamid.v3'), { ai });
    expect(calls.claudeInputs).toHaveLength(0);
    expect(calls.sent).toHaveLength(1);
    expect(calls.sent[0]).toContain('nota de voz');
  });

  it('sin el binding de IA (como antes) responde con el aviso fijo', async () => {
    const calls = stubNetwork();
    await deliver(voice('56955550004', 'wamid.v4'));
    expect(calls.mediaInfo).toBe(0);
    expect(calls.claudeInputs).toHaveLength(0);
    expect(calls.sent[0]).toContain('nota de voz');
  });

  it('un audio demasiado grande no se descarga ni se transcribe', async () => {
    const calls = stubNetwork({ fileSize: MAX_AUDIO_BYTES + 1 });
    const ai = fakeAI();
    await deliver(voice('56955550005', 'wamid.v5'), { ai });
    expect(calls.downloads).toBe(0);
    expect(ai.run).not.toHaveBeenCalled();
    expect(calls.sent[0]).toContain('nota de voz');
  });

  it('si Meta no entrega el medio, cae en el aviso', async () => {
    const calls = stubNetwork({ mediaOk: false });
    const ai = fakeAI();
    await deliver(voice('56955550006', 'wamid.v6'), { ai });
    expect(ai.run).not.toHaveBeenCalled();
    expect(calls.sent[0]).toContain('nota de voz');
  });

  it('con el dueño atendiendo no se gasta una transcripción: solo queda anotada', async () => {
    const calls = stubNetwork();
    const ai = fakeAI();
    await markOwnerActive(workerEnv.RATE_LIMIT_KV, 'PNV', '56955550007');
    await deliver(voice('56955550007', 'wamid.v7'), { ai });
    expect(ai.run).not.toHaveBeenCalled();
    expect(calls.sent).toEqual([]);
    expect(saved(calls)[0]).toEqual(['user', '[Mensaje no textual: nota de voz]']);
  });

  it('el mismo mensaje entregado dos veces se transcribe una sola vez', async () => {
    const calls = stubNetwork();
    const ai = fakeAI();
    await deliver(voice('56955550008', 'wamid.v8'), { ai });
    await deliver(voice('56955550008', 'wamid.v8'), { ai });
    expect(ai.run).toHaveBeenCalledTimes(1);
    expect(calls.sent).toHaveLength(1);
  });

  it('un id de medio raro no llega a la URL de Meta', async () => {
    const calls = stubNetwork();
    const ai = fakeAI();
    await deliver(voice('56955550009', 'wamid.v9', '123/../../me'), { ai });
    expect(calls.mediaInfo).toBe(0);
    expect(ai.run).not.toHaveBeenCalled();
    expect(calls.sent[0]).toContain('nota de voz');
  });
});
