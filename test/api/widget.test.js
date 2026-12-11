import { describe, it, expect, afterEach, vi } from 'vitest';
import { env as workerEnv } from 'cloudflare:test';
import { onRequestGetWidgetScript, onRequestPostWidgetChat, onRequestOptionsWidget, widgetSessionPrefix } from '../../src/api/widget.js';
import { widgetToken, panelToken, inviteToken } from '../../src/lib/clientInvite.js';
import { widgetSnippetHtml } from '../../src/api/admin.js';

// Chat web incrustable de cada cliente: el token tiene su propio alcance, solo
// se activa con bot_prompt, responde el bot del cliente con divulgación de IA
// y guarda la conversación con un session_id que el panel del cliente ve.

const A = '11111111-1111-4111-8111-111111111111';
const VISITOR = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
let ipN = 0;
const env = () => ({
  ADMIN_SESSION_SECRET: 'admin-secret', SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'k',
  ANTHROPIC_API_KEY: 'a', RESEND_API_KEY: 'r', DRAFT_NOTIFICATION_EMAIL: 'german@example.com',
  RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV
});
const CLIENTE = { id: A, nombre: 'Clínica </script> Sonrisa', bot_prompt: 'Limpieza dental: $30.000.' };

function stub({ cliente = CLIENTE, reply = 'La limpieza cuesta $30.000\n\nOPCIONES: Agendar | Otra consulta' } = {}) {
  const calls = { saved: [], claude: [], emails: [] };
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    const u = String(url);
    const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json' } });
    if (u.includes('/rest/v1/clientes')) return json(cliente ? [cliente] : []);
    if (u.includes('/rpc/append_chat_messages')) { calls.saved.push(JSON.parse(init.body)); return json({}); }
    if (u.includes('/rest/v1/chat_sessions')) return json([]);
    if (u.includes('api.anthropic.com')) { calls.claude.push(JSON.parse(init.body)); return json({ content: [{ type: 'text', text: reply }] }); }
    if (u.includes('api.resend.com')) { calls.emails.push(JSON.parse(init.body)); return json({ id: 'e' }); }
    return json({});
  }));
  return calls;
}
afterEach(() => vi.unstubAllGlobals());

const script = async (token) => onRequestGetWidgetScript({ request: new Request(`https://atiendemelapyme.cl/widget/${token}.js`), env: env(), token });
const chat = async (token, body) => {
  ipN += 1;
  return onRequestPostWidgetChat({
    request: new Request(`https://atiendemelapyme.cl/api/widget/${token}/chat`, {
      method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': `198.51.100.${ipN}` }
    }),
    env: env(), ctx: undefined, token
  });
};

describe('script del chat web del cliente', () => {
  it('solo sirve con el token de alcance widget y con un bot configurado', async () => {
    stub();
    const e = env();
    expect((await script('nada')).status).toBe(404);
    expect((await script(await panelToken(e, A))).status).toBe(404);
    expect((await script(await inviteToken(e, A))).status).toBe(404);
    expect((await script(await widgetToken(e, A))).status).toBe(200);
    stub({ cliente: { ...CLIENTE, bot_prompt: '  ' } });
    expect((await script(await widgetToken(e, A))).status).toBe(404);
  });

  it('apunta al endpoint del cliente, escapa el nombre y no usa innerHTML con las respuestas', async () => {
    stub();
    const token = await widgetToken(env(), A);
    const res = await script(token);
    expect(res.headers.get('Content-Type')).toContain('javascript');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
    const js = await res.text();
    expect(js).toContain(`"endpoint":"https://atiendemelapyme.cl/api/widget/${token}/chat"`);
    expect(js).not.toContain('</script>');
    expect(js).toContain('Cl\\u00ednica \\u003c/script> Sonrisa');
    // Solo ASCII: se ve bien aunque el sitio del cliente no esté en UTF-8.
    expect(/^[\x00-\x7f]*$/.test(js)).toBe(true);
    expect(js).toContain('"greetings":["Hola, soy la asistente de IA de Cl\\u00ednica \\u003c/script> Sonrisa. \\u00bfEn qu\\u00e9 te puedo ayudar?"]');
    expect(js).toContain('d.textContent = text');
    // El único innerHTML es la plantilla fija del widget.
    expect(js.match(/innerHTML/g)).toHaveLength(1);
    expect(() => new Function(js)).not.toThrow();
  });
});

describe('chat web del cliente: responder', () => {
  it('responde el preflight CORS', async () => {
    const res = onRequestOptionsWidget();
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Methods')).toContain('POST');
  });

  it('rechaza tokens de otro alcance, mensajes vacíos y sessionId inválidos', async () => {
    stub();
    const e = env();
    expect((await chat(await panelToken(e, A), { message: 'hola', sessionId: VISITOR })).status).toBe(404);
    const token = await widgetToken(e, A);
    expect((await chat(token, { message: '   ', sessionId: VISITOR })).status).toBe(400);
    expect((await chat(token, { message: 'x'.repeat(2001), sessionId: VISITOR })).status).toBe(400);
    expect((await chat(token, { message: 'hola', sessionId: 'web_../x' })).status).toBe(400);
  });

  it('responde con el bot del cliente, divulga IA, separa globos y opciones, y guarda en su prefijo', async () => {
    const calls = stub();
    const res = await chat(await widgetToken(env(), A), { message: '¿Cuánto cuesta una limpieza? mi correo es ana@gmail.com', sessionId: VISITOR });
    expect(res.status).toBe(200);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
    const data = await res.json();
    expect(data.bubbles[0]).toBe('Soy la asistente de IA de Clínica </script> Sonrisa.');
    expect(data.bubbles).toContain('La limpieza cuesta $30.000');
    expect(data.options).toEqual(['Agendar', 'Otra consulta']);

    const system = calls.claude[0].system.map((b) => b.text).join('');
    expect(system).toContain('Eres la asistente de IA de Clínica </script> Sonrisa');
    expect(system).toContain('Limpieza dental: $30.000.');

    expect(calls.saved).toHaveLength(1);
    expect(calls.saved[0].p_session_id).toBe(widgetSessionPrefix(A) + VISITOR);
    expect(calls.saved[0].p_session_id.startsWith('web_11111111111141118111111111111111_')).toBe(true);
    expect(calls.saved[0].p_fields.lead_contact).toBe('ana@gmail.com');
  });

  it('no borra el contacto guardado cuando el mensaje no trae uno', async () => {
    const calls = stub();
    await chat(await widgetToken(env(), A), { message: 'hola', sessionId: VISITOR });
    expect('lead_contact' in calls.saved[0].p_fields).toBe(false);
  });
});

describe('admin: línea para pegar en el sitio', () => {
  it('muestra el script solo si el cliente tiene bot, con el HTML escapado', () => {
    const html = widgetSnippetHtml(CLIENTE, 'https://atiendemelapyme.cl', 'TOKEN');
    expect(html).toContain('&lt;script src=&quot;https://atiendemelapyme.cl/widget/TOKEN.js&quot; defer&gt;&lt;/script&gt;');
    expect(widgetSnippetHtml({ ...CLIENTE, bot_prompt: '' }, 'https://x', 'TOKEN')).toContain('se activa cuando');
  });
});
