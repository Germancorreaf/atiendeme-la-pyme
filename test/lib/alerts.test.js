import { describe, it, expect, afterEach, vi } from 'vitest';
import { env as workerEnv } from 'cloudflare:test';
import { reportIncident, listIncidents, scrub } from '../../src/lib/alerts.js';

const mkEnv = () => ({ RESEND_API_KEY: 'r', DRAFT_NOTIFICATION_EMAIL: 'german@example.com', RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV });
const stubResend = () => {
  const emails = [];
  vi.stubGlobal('fetch', vi.fn(async (url, init) => { emails.push(JSON.parse(init.body)); return new Response(JSON.stringify({ id: 'e' }), { status: 200 }); }));
  return emails;
};
afterEach(() => vi.unstubAllGlobals());

describe('alertas de fallos', () => {
  it('limpia tokens y claves de los detalles', () => {
    const out = scrub('Error: access_token=EAAGabcdefghijklmnop1234 y Authorization: Bearer abcdefghijkl123456');
    expect(out).not.toContain('EAAGabcdefghijklmnop1234');
    expect(out).not.toContain('abcdefghijkl123456');
  });

  it('anota el incidente y manda un solo correo por tipo dentro de la ventana', async () => {
    const env = mkEnv();
    const kind = `ia_${Math.random()}`; // clave propia: KV se comparte entre tests
    const emails = stubResend();
    await reportIncident(env, kind, 'falló 1', { context: 'WhatsApp' });
    await reportIncident(env, kind, 'falló 2', { context: 'WhatsApp' });
    expect(emails).toHaveLength(1);
    expect(emails[0].to).toBe('german@example.com');
    const list = await listIncidents(env);
    expect(list.filter((i) => i.kind === kind)).toHaveLength(2);
  });

  it('sin correo configurado no falla y igual lo anota', async () => {
    const env = { RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV };
    const kind = `borrador_${Math.random()}`;
    await expect(reportIncident(env, kind, 'sin correo')).resolves.toBeUndefined();
    expect((await listIncidents(env)).some((i) => i.kind === kind)).toBe(true);
  });
});
