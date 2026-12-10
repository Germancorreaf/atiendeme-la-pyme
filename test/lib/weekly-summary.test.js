import { describe, it, expect, afterEach, vi } from 'vitest';
import { env as workerEnv } from 'cloudflare:test';
import { previousWeek, summarize, isMondayInChile, summaryHtml, sendWeeklySummaries } from '../../src/lib/weeklySummary.js';

const ID = '11111111-1111-4111-8111-111111111111';
const MONDAY = new Date('2026-12-14T13:00:00Z'); // lunes 10:00 en Chile
const sessions = [
  { session_id: 'whatsapp_PN1_a', escalated: true, messages: [
    { role: 'user', timestamp: '2026-12-09T15:00:00Z' }, { role: 'assistant', timestamp: '2026-12-09T15:00:05Z' },
  ] },
  { session_id: 'whatsapp_PN1_b', messages: [{ role: 'user', timestamp: '2026-12-01T15:00:00Z' }] }, // fuera de la semana
];

afterEach(() => vi.unstubAllGlobals());

describe('resumen semanal', () => {
  it('detecta el lunes en hora de Chile y la semana anterior', () => {
    expect(isMondayInChile(MONDAY)).toBe(true);
    expect(isMondayInChile(new Date('2026-12-15T13:00:00Z'))).toBe(false);
    expect(previousWeek(MONDAY)).toEqual({ from: '2026-12-07', to: '2026-12-13' });
  });

  it('suma solo los días de la semana pedida', () => {
    expect(summarize(sessions, { from: '2026-12-07', to: '2026-12-13' })).toEqual({ nuevas: 1, personas: 1, bot: 1, dueno: 0, derivadas: 1 });
  });

  it('escapa el nombre del negocio en el correo', () => {
    const html = summaryHtml({ nombre: '<script>x</script>', range: { from: 'a', to: 'b' }, totals: { nuevas: 1, personas: 2, bot: 3, dueno: 4, derivadas: 5 }, panelUrl: 'https://x.test/panel/t' });
    expect(html).not.toContain('<script>x</script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('manda a quien lo activó, una vez por semana, y no otros días', async () => {
    const emails = [];
    vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
      const u = decodeURIComponent(String(url));
      const json = (d) => new Response(JSON.stringify(d), { status: 200 });
      if (u.includes('/rest/v1/clientes')) return json([
        { id: ID, nombre: 'Clínica', resumen_semanal: true, email_resumen: 'duena@example.com' },
        { id: '22222222-2222-4222-8222-222222222222', nombre: 'Sin resumen', resumen_semanal: false, email_resumen: 'x@example.com' },
      ]);
      if (u.includes('/rest/v1/meta_connections')) return json([]);
      if (u.includes('/rest/v1/whatsapp_connections')) return json([{ phone_number_id: 'PN1' }]);
      if (u.includes('/rest/v1/chat_sessions')) return json(sessions);
      if (u.includes('api.resend.com')) { emails.push(JSON.parse(init.body)); return json({ id: 'e' }); }
      return new Response('{}', { status: 404 });
    }));
    const env = { SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'k', RESEND_API_KEY: 'r', ADMIN_SESSION_SECRET: 's', RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV };
    const monday = new Date('2027-03-15T13:00:00Z'); // fecha propia para no chocar con la marca en KV de otros tests
    expect(await sendWeeklySummaries(env, new Date('2027-03-16T13:00:00Z'))).toBe(0);
    expect(await sendWeeklySummaries(env, monday)).toBe(1);
    expect(await sendWeeklySummaries(env, monday)).toBe(0);
    expect(emails).toHaveLength(1);
    expect(emails[0].to).toBe('duena@example.com');
    expect(emails[0].html).toContain('/panel/');
  });
});
