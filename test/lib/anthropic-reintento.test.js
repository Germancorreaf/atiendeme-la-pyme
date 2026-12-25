import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { callClaude, retryPolicy } from '../../src/lib/anthropic.js';

// Si la API de Anthropic está sobrecargada (529) o tiene una falla pasajera
// (5xx), se reintenta una vez antes de dar la respuesta por perdida.

const ok = () => new Response(JSON.stringify({ content: [{ type: 'text', text: 'Hola' }], stop_reason: 'end_turn' }), { status: 200 });
const fail = (status, type = 'overloaded_error') => new Response(JSON.stringify({ error: { type, message: `falla ${status}` } }), { status });
const ctx = { env: { ANTHROPIC_API_KEY: 'k' } };
const msgs = [{ role: 'user', content: 'hola' }];

let delay;
beforeEach(() => { delay = retryPolicy.delayMs; retryPolicy.delayMs = 0; });
afterEach(() => { retryPolicy.delayMs = delay; vi.unstubAllGlobals(); });

describe('reintento con la API de Anthropic', () => {
  it('reintenta una vez si está sobrecargada y entrega la respuesta', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(fail(529)).mockResolvedValueOnce(ok());
    vi.stubGlobal('fetch', fetchMock);
    await expect(callClaude(msgs, 'sistema', ctx)).resolves.toBe('Hola');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('no insiste más de una vez: con dos fallas seguidas, falla', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(fail(503, 'api_error')).mockResolvedValueOnce(fail(529));
    vi.stubGlobal('fetch', fetchMock);
    await expect(callClaude(msgs, 'sistema', ctx)).rejects.toMatchObject({ status: 529 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('un error de la petición (4xx) no se reintenta', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(fail(400, 'invalid_request_error'));
    vi.stubGlobal('fetch', fetchMock);
    await expect(callClaude(msgs, 'sistema', ctx)).rejects.toMatchObject({ status: 400 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
