import { describe, it, expect, afterEach, vi } from 'vitest';
import { env as workerEnv } from 'cloudflare:test';
import { onRequestGetPanel, onRequestGetPanelLeads, leadsCsv } from '../../src/api/panel.js';
import { inviteToken, panelToken } from '../../src/lib/clientInvite.js';

// Panel de solo lectura del cliente: solo ve sus cuentas, el link tiene su propio
// alcance (no sirve el de onboarding) y todo lo que viene de personas va escapado.

const A = '11111111-1111-4111-8111-111111111111';
const env = { ADMIN_SESSION_SECRET: 'admin-secret', SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'k', RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV };
const get = (token) => onRequestGetPanel({ request: new Request(`https://x.test/panel/${token}`), env });

function stub({ sessions = [], drafts = [] } = {}) {
  const calls = [];
  vi.stubGlobal('fetch', vi.fn(async (url) => {
    const u = String(url);
    calls.push(decodeURIComponent(u));
    const json = (d) => new Response(JSON.stringify(d), { status: 200, headers: { 'Content-Type': 'application/json' } });
    if (u.includes('/rest/v1/clientes')) return json([{ id: A, nombre: 'Clínica <b>Sonrisa</b>' }]);
    if (u.includes('/rest/v1/meta_connections')) return json([{ page_id: 'PAGE1', ig_business_account_id: 'IG1' }]);
    if (u.includes('/rest/v1/whatsapp_connections')) return json([{ phone_number_id: 'PN1' }]);
    if (u.includes('/rest/v1/chat_sessions')) return json(sessions);
    if (u.includes('/rest/v1/borradores')) return json(drafts);
    return new Response('{}', { status: 404 });
  }));
  return calls;
}
afterEach(() => vi.unstubAllGlobals());

describe('panel del cliente', () => {
  it('rechaza links inventados y el token de onboarding (otro alcance)', async () => {
    stub();
    expect((await get('nada')).status).toBe(404);
    expect((await get(`${A}.${'0'.repeat(32)}`)).status).toBe(404);
    expect((await get(await inviteToken(env, A))).status).toBe(404);
    expect((await get(await panelToken(env, A))).status).toBe(200);
  });

  it('consulta solo las sesiones de las cuentas conectadas del cliente', async () => {
    const calls = stub();
    await get(await panelToken(env, A));
    const q = calls.find((c) => c.includes('/rest/v1/chat_sessions'));
    expect(q).toContain('session_id.like.whatsapp_PN1_*');
    expect(q).toContain('session_id.like.instagram_IG1_*');
    expect(q).toContain('session_id.like.messenger_PAGE1_*');
    expect(q).toContain(`session_id.like.web_${A.replace(/-/g, '')}_*`);
    expect(calls.find((c) => c.includes('/rest/v1/borradores'))).toContain(`cliente_id=eq.${A}`);
  });

  it('sin cuentas conectadas consulta solo su chat web', async () => {
    const calls = [];
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      calls.push(decodeURIComponent(String(url)));
      const body = String(url).includes('/rest/v1/clientes') ? [{ id: A, nombre: 'X' }] : [];
      return new Response(JSON.stringify(body), { status: 200 });
    }));
    const res = await get(await panelToken(env, A));
    expect(res.status).toBe(200);
    const q = calls.find((c) => c.includes('chat_sessions'));
    expect(q).toContain(`or=(session_id.like.web_${A.replace(/-/g, '')}_*)`);
    expect(await res.text()).toContain('Todavía no hay conversaciones');
  });

  it('muestra estadísticas, derivadas y borradores, y escapa el HTML de las personas', async () => {
    stub({
      sessions: [{
        session_id: 'whatsapp_PN1_5691', escalated: true, escalation_reason: 'Reclamo', sender_name: '<img src=x onerror=alert(1)>', updated_at: '2026-12-10T15:00:00Z',
        messages: [{ role: 'user', content: '<script>alert(1)</script> hola', timestamp: '2026-12-10T15:00:00Z' }, { role: 'assistant', content: 'Hola', timestamp: '2026-12-10T15:00:05Z' }]
      }],
      drafts: [{ channel: 'whatsapp', reply: 'Te esperamos <b>mañana</b>', send_after: '2026-12-10T16:00:00Z' }]
    });
    const res = await get(await panelToken(env, A));
    const html = await res.text();
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(res.headers.get('X-Robots-Tag')).toContain('noindex');
    expect(html).toContain('Derivada a humano');
    expect(html).toContain('Motivo: Reclamo');
    expect(html).toContain('2026-12-10');
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).not.toContain('<img src=x');
    expect(html).not.toContain('<b>mañana</b>');
    expect(html).not.toContain('Clínica <b>Sonrisa</b>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('el CSV de contactos neutraliza fórmulas y exige el token del panel', async () => {
    const csv = leadsCsv([{ session_id: 'instagram_IG1_9', sender_name: '=HYPERLINK("http://malo")', lead_contact: '+56911112222', escalated: false, updated_at: '2026-12-10T15:00:00Z', messages: [{ role: 'user', content: 'hola "amigo"\nsegunda línea' }] }]);
    expect(csv).toContain("\"'=HYPERLINK");
    expect(csv).toContain("\"'+56911112222\"");
    expect(csv).toContain('hola ""amigo"" segunda línea');
    stub();
    const bad = await onRequestGetPanelLeads({ request: new Request(`https://x.test/panel/${await inviteToken(env, A)}/leads.csv`), env });
    expect(bad.status).toBe(404);
    const ok = await onRequestGetPanelLeads({ request: new Request(`https://x.test/panel/${await panelToken(env, A)}/leads.csv`), env });
    expect(ok.status).toBe(200);
    expect(ok.headers.get('Content-Type')).toContain('text/csv');
  });
});

