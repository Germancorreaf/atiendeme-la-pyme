import { describe, it, expect, afterEach, vi } from 'vitest';
import { env as workerEnv, SELF } from 'cloudflare:test';
import {
  onRequestGetDashboardScript, onRequestOptionsDashboard, onRequestPostDashboardLink,
  onRequestPostDashboardSession, onRequestPostDashboardLogout, onRequestGetDashboardData,
  onRequestPostDashboardReply, onRequestPostDashboardResume
} from '../../src/api/dashboard.js';
import { isOwnerActive } from '../../src/lib/ownerActive.js';
import { parseSessionId, windowOpen } from '../../src/lib/ownerReply.js';
import { dashboardToken, panelToken } from '../../src/lib/clientInvite.js';
import { panelUrlField } from '../../src/api/admin.js';

// Panel del dueño incrustado en su propio sitio: el token del script solo
// identifica al cliente; los datos exigen la sesión que abre el enlace del correo,
// y solo el dominio de panel_url puede llamar a la API desde un navegador.

const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';
const SITE = 'https://clinicasonrisa.cl';
const env = { ADMIN_SESSION_SECRET: 's3cret', SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'k', RESEND_API_KEY: 're_test', RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV };

let clientes;
let emails;
let sent;
let appended;
let lastUserAt;
function stub() {
  emails = []; sent = []; appended = [];
  vi.stubGlobal('fetch', vi.fn(async (url, init) => {
    const u = decodeURIComponent(String(url));
    const json = (d) => new Response(JSON.stringify(d), { status: 200, headers: { 'Content-Type': 'application/json' } });
    if (u.includes('api.resend.com')) { emails.push(JSON.parse(init.body)); return json({ id: 'e1' }); }
    if (u.includes('/rest/v1/clientes')) {
      const id = /id=eq\.([0-9a-f-]+)/.exec(u)?.[1];
      return json(clientes[id] ? [clientes[id]] : []);
    }
    if (u.includes('graph.facebook.com') && u.includes('/messages')) { sent.push({ url: u, body: JSON.parse(init.body) }); return json({ messages: [{ id: 'wamid.1' }] }); }
    if (u.includes('/rest/v1/rpc/append_chat_messages')) { appended.push(JSON.parse(init.body)); return json(null); }
    if (u.includes('/rest/v1/chat_sessions') && u.includes('session_id=eq.')) {
      const id = /session_id=eq\.([A-Za-z0-9_]+)/.exec(u)[1];
      return json(id === 'whatsapp_PN1_569' ? [{ session_id: id, messages: [{ role: 'user', content: 'Hola', timestamp: new Date(lastUserAt).toISOString() }] }] : []);
    }
    if (u.includes('/rest/v1/whatsapp_connections')) return json([{ phone_number_id: 'PN1', access_token: 'tok' }]);
    if (u.includes('/rest/v1/meta_connections')) return json([]);
    if (u.includes('/rest/v1/chat_sessions')) return json([{ session_id: 'whatsapp_PN1_569', sender_name: '<b>Ana</b>', escalated: true, escalation_reason: 'Quiere hablar con alguien', updated_at: '2026-12-11T12:00:00Z', messages: [{ role: 'user', content: 'Hola', timestamp: new Date(lastUserAt).toISOString() }, { role: 'assistant', content: 'Hola, soy la asistente de IA', timestamp: new Date(lastUserAt + 5000).toISOString() }] }]);
    if (u.includes('/rest/v1/borradores')) return json([]);
    return new Response('{}', { status: 404 });
  }));
}
afterEach(() => vi.unstubAllGlobals());

let ipN = 0;
const req = (path, { method = 'GET', body, origin = SITE, session } = {}) => new Request(`https://atiendemelapyme.cl${path}`, {
  method,
  headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': `10.0.0.${++ipN}`, ...(origin ? { Origin: origin } : {}), ...(session ? { Authorization: `Bearer ${session}` } : {}) },
  body: body ? JSON.stringify(body) : undefined
});

async function login(token, email = 'dueno@clinica.cl') {
  await onRequestPostDashboardLink({ request: req('/x', { method: 'POST', body: { email } }), env, token });
  const link = /href="([^"]+#atp_login=[^"]+)"/.exec(emails.at(-1).html)[1];
  const code = link.split('#atp_login=')[1];
  const res = await onRequestPostDashboardSession({ request: req('/x', { method: 'POST', body: { code } }), env, token });
  return { res, code, link, session: (await res.clone().json()).session };
}

function reset() {
  lastUserAt = Date.now() - 60 * 60 * 1000;
  clientes = {
    [A]: { id: A, nombre: 'Clínica Sonrisa', email_avisos: 'Dueno@Clinica.cl', panel_url: `${SITE}/panel` },
    [B]: { id: B, nombre: 'Otro', email_avisos: 'otro@negocio.cl', panel_url: 'https://otro.cl/panel' }
  };
  stub();
}

describe('panel del dueño en su sitio', () => {
  it('el script existe solo con panel_url, es ASCII y no sirve con el token de otro alcance', async () => {
    reset();
    const tA = await dashboardToken(env, A);
    const ok = await onRequestGetDashboardScript({ request: req('/x'), env, token: tA });
    expect(ok.status).toBe(200);
    const js = await ok.text();
    expect(js).not.toMatch(/[^\x00-\x7f]/);
    expect(js).toContain(`/api/dueno/${encodeURIComponent(tA)}`);
    expect((await onRequestGetDashboardScript({ request: req('/x'), env, token: await panelToken(env, A) })).status).toBe(404);
    delete clientes[A].panel_url;
    expect((await onRequestGetDashboardScript({ request: req('/x'), env, token: tA })).status).toBe(404);
  });

  it('CORS: solo el dominio de panel_url', async () => {
    reset();
    const t = await dashboardToken(env, A);
    const pre = await onRequestOptionsDashboard({ request: req('/x', { method: 'OPTIONS' }), env, token: t });
    expect(pre.status).toBe(204);
    expect(pre.headers.get('Access-Control-Allow-Origin')).toBe(SITE);
    const evil = await onRequestPostDashboardLink({ request: req('/x', { method: 'POST', body: { email: 'dueno@clinica.cl' }, origin: 'https://malo.cl' }), env, token: t });
    expect(evil.status).toBe(403);
    expect(evil.headers.get('Access-Control-Allow-Origin')).toBeNull();
    expect(emails).toHaveLength(0);
  });

  it('el enlace llega solo al correo de avisos y la respuesta no revela si el correo existe', async () => {
    reset();
    const t = await dashboardToken(env, A);
    const wrong = await onRequestPostDashboardLink({ request: req('/x', { method: 'POST', body: { email: 'otro@x.cl' } }), env, token: t });
    const right = await onRequestPostDashboardLink({ request: req('/x', { method: 'POST', body: { email: ' DUENO@clinica.cl ' } }), env, token: t });
    expect(await wrong.json()).toEqual(await right.json());
    expect(emails).toHaveLength(1);
    expect(emails[0].to).toBe('Dueno@Clinica.cl');
    expect(emails[0].html).toContain(`${SITE}/panel#atp_login=`);
  });

  it('el enlace abre una sesión una sola vez y solo para su cliente', async () => {
    reset();
    const tA = await dashboardToken(env, A);
    const { res, code, session } = await login(tA);
    expect(res.status).toBe(200);
    expect(session).toMatch(/^[A-Za-z0-9_-]{40,60}$/);
    const again = await onRequestPostDashboardSession({ request: req('/x', { method: 'POST', body: { code } }), env, token: tA });
    expect(again.status).toBe(401);
    // Un código de A no sirve en el panel de B.
    const { code: code2 } = await (async () => {
      await onRequestPostDashboardLink({ request: req('/x', { method: 'POST', body: { email: 'dueno@clinica.cl' } }), env, token: tA });
      return { code: /#atp_login=([^"]+)"/.exec(emails.at(-1).html)[1] };
    })();
    const tB = await dashboardToken(env, B);
    const cross = await onRequestPostDashboardSession({ request: req('/x', { method: 'POST', body: { code: code2 }, origin: 'https://otro.cl' }), env, token: tB });
    expect(cross.status).toBe(401);
  });

  it('los datos exigen sesión, no incluyen HTML y la sesión de A no abre B', async () => {
    reset();
    const tA = await dashboardToken(env, A);
    expect((await onRequestGetDashboardData({ request: req('/x'), env, token: tA })).status).toBe(401);
    const { session } = await login(tA);
    const res = await onRequestGetDashboardData({ request: req('/x', { session }), env, token: tA });
    expect(res.status).toBe(200);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(SITE);
    const d = await res.json();
    expect(d.negocio).toBe('Clínica Sonrisa');
    expect(d.conversaciones[0]).toMatchObject({ canal: 'WhatsApp', nombre: '<b>Ana</b>', derivada: true });
    expect(d.conversaciones[0].mensajes.map((m) => m.de)).toEqual(['cliente', 'asistente']);
    const tB = await dashboardToken(env, B);
    expect((await onRequestGetDashboardData({ request: req('/x', { session, origin: 'https://otro.cl' }), env, token: tB })).status).toBe(401);
  });

  it('cambiar el correo de avisos o cerrar sesión deja la sesión sin efecto', async () => {
    reset();
    const t = await dashboardToken(env, A);
    const { session } = await login(t);
    clientes[A].email_avisos = 'nuevo@clinica.cl';
    expect((await onRequestGetDashboardData({ request: req('/x', { session }), env, token: t })).status).toBe(401);
    clientes[A].email_avisos = 'dueno@clinica.cl';
    expect((await onRequestGetDashboardData({ request: req('/x', { session }), env, token: t })).status).toBe(200);
    await onRequestPostDashboardLogout({ request: req('/x', { method: 'POST', session }), env, token: t });
    expect((await onRequestGetDashboardData({ request: req('/x', { session }), env, token: t })).status).toBe(401);
  });

  it('la página del panel en el admin exige https', () => {
    expect(panelUrlField('')).toBeNull();
    expect(panelUrlField('https://a.cl/panel#x')).toBe('https://a.cl/panel');
    expect(() => panelUrlField('http://a.cl/panel')).toThrow(/https/);
    expect(() => panelUrlField('a.cl')).toThrow(/URL completa/);
  });

  it('las rutas están conectadas en el Worker', async () => {
    const js = await SELF.fetch('https://example.com/dashboard/no-existe.js');
    expect(js.status).toBe(404);
    expect(js.headers.get('Content-Type')).toContain('javascript');
    const api = await SELF.fetch('https://example.com/api/dueno/no-existe/datos');
    expect(api.status).toBe(404);
    expect((await api.json()).error).toMatch(/no está disponible/);
  });

  it('el dueño responde por el canal, queda guardado y la asistente se pausa hasta que la devuelve', async () => {
    reset();
    const t = await dashboardToken(env, A);
    const { session } = await login(t);
    const res = await onRequestPostDashboardReply({ request: req('/x', { method: 'POST', session, body: { id: 'whatsapp_PN1_569', texto: 'Hola Ana, soy la dueña' } }), env, token: t });
    expect(res.status).toBe(200);
    expect(sent).toHaveLength(1);
    expect(sent[0].url).toContain('/PN1/messages');
    expect(sent[0].body).toMatchObject({ to: '569', text: { body: 'Hola Ana, soy la dueña' } });
    expect(appended[0].p_messages[0]).toMatchObject({ role: 'assistant', content: 'Hola Ana, soy la dueña', sent_by: 'owner' });
    expect(await isOwnerActive(env.RATE_LIMIT_KV, 'PN1', '569')).toBe(true);
    const data = await (await onRequestGetDashboardData({ request: req('/x', { session }), env, token: t })).json();
    expect(data.conversaciones[0]).toMatchObject({ se_puede_responder: true, pausada: true });
    const back = await onRequestPostDashboardResume({ request: req('/x', { method: 'POST', session, body: { id: 'whatsapp_PN1_569' } }), env, token: t });
    expect(back.status).toBe(200);
    expect(await isOwnerActive(env.RATE_LIMIT_KV, 'PN1', '569')).toBe(false);
  });

  it('no responde fuera de las 24 h, sin sesión ni conversaciones de otro negocio', async () => {
    reset();
    const t = await dashboardToken(env, A);
    const { session } = await login(t);
    const post = (body, s = session) => onRequestPostDashboardReply({ request: req('/x', { method: 'POST', session: s, body }), env, token: t });
    expect((await post({ id: 'whatsapp_PN1_569', texto: 'hola' }, null)).status).toBe(401);
    expect((await post({ id: 'whatsapp_OTRO_569', texto: 'hola' })).status).toBe(404);
    expect((await post({ id: 'whatsapp_PN1_569', texto: '' })).status).toBe(400);
    lastUserAt = Date.now() - 25 * 60 * 60 * 1000;
    const late = await post({ id: 'whatsapp_PN1_569', texto: 'hola' });
    expect(late.status).toBe(409);
    expect((await late.json()).error).toMatch(/24 horas/);
    expect(sent).toHaveLength(0);
  });

  it('reconoce canal, cuenta y persona del id de conversación y la ventana de 24 h', () => {
    expect(parseSessionId('instagram_IG1_999')).toEqual({ channel: 'instagram', accountId: 'IG1', recipient: '999' });
    expect(parseSessionId('web_abc_def')).toBeNull();
    expect(parseSessionId('whatsapp_PN1_56 9')).toBeNull();
    const now = Date.parse('2026-12-11T12:00:00Z');
    expect(windowOpen([{ role: 'user', timestamp: '2026-12-10T12:30:00Z' }], now)).toBe(true);
    expect(windowOpen([{ role: 'user', timestamp: '2026-12-10T11:30:00Z' }, { role: 'assistant', timestamp: '2026-12-11T11:00:00Z' }], now)).toBe(false);
    expect(windowOpen([], now)).toBe(false);
  });
});
