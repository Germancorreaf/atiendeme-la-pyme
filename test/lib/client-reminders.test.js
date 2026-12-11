import { describe, it, expect, afterEach, vi } from 'vitest';
import { env as workerEnv } from 'cloudflare:test';
import { sendClientReminders, reminderFor, nextDay } from '../../src/lib/clientReminders.js';
import { bookingRunner } from '../../src/lib/booking.js';

const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'Content-Type': 'application/json' } });
const TODAY = '2027-02-28';
const TOMORROW = '2027-03-01';

const cliente = {
  id: 'c1', nombre: 'Clínica Sonrisa', calendar_id: 'clinica@example.com', slot_minutes: 60,
  horario: { lun: [['09:00', '13:00']] }, email_avisos: 'dueno@clinica.cl'
};
const ev = (id, { start = `${TOMORROW}T11:00:00-03:00`, description, summary = 'Limpieza — Ana' } = {}) => ({
  id, summary, start: { dateTime: start }, end: { dateTime: start.replace('T11', 'T12') },
  description: description ?? `Agendado por la asistente de IA por WhatsApp.\nNombre: Ana Pérez\nContacto: +56911112222\nRecordatorio por correo: ana@correo.cl\nConversación: whatsapp_PN_1`
});

function stub({ clientes = [cliente], items = {}, calendarStatus = 200, resendOk = true } = {}) {
  const log = { emails: [], calendars: [] };
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    const u = String(url);
    if (u.includes('oauth2.googleapis.com/token')) return json({ access_token: 'g' });
    if (u.includes('/rest/v1/clientes')) return json(clientes);
    if (u.includes('/events')) {
      const cal = decodeURIComponent(u.match(/calendars\/([^/]+)\/events/)[1]);
      log.calendars.push({ cal, url: u });
      return calendarStatus === 200 ? json({ items: items[cal] || [] }) : json({ error: { message: 'nope' } }, calendarStatus);
    }
    if (u.includes('api.resend.com')) {
      log.emails.push(JSON.parse(init.body));
      return resendOk ? json({ id: 'e' }) : json({ message: 'fail' }, 422);
    }
    return json({});
  }));
  return log;
}

let n = 0;
const env = () => ({
  SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'svc', RESEND_API_KEY: 'rk',
  GOOGLE_CLIENT_ID: 'c', GOOGLE_CLIENT_SECRET: 's', GOOGLE_REFRESH_TOKEN: 'r',
  RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV, BOOKING_LOCK: workerEnv.BOOKING_LOCK
});

afterEach(() => vi.unstubAllGlobals());

describe('recordatorio del día antes a quien reservó con el asistente de un cliente', () => {
  it('nextDay cruza fin de mes', () => {
    expect(nextDay('2027-02-28')).toBe('2027-03-01');
    expect(nextDay('2026-12-31')).toBe('2027-01-01');
  });

  it('reminderFor: solo eventos que pidieron recordatorio y que empiezan ese día', () => {
    expect(reminderFor(ev('a'), TOMORROW)).toEqual({ to: 'ana@correo.cl', time: '11:00', personName: 'Ana Pérez', motivo: 'Limpieza' });
    expect(reminderFor(ev('b', { description: 'Reunión interna' }), TOMORROW)).toBeNull();
    expect(reminderFor(ev('c', { start: `${TODAY}T23:00:00-03:00` }), TOMORROW)).toBeNull();
    expect(reminderFor({ ...ev('d'), start: { date: TOMORROW } }, TOMORROW)).toBeNull();
    expect(reminderFor(ev('e', { description: 'Recordatorio por correo: no-es-correo' }), TOMORROW)).toBeNull();
  });

  it('envía un correo por reserva de mañana, con respuesta al dueño, y no lo repite', async () => {
    const id = `ev-${++n}`;
    const log = stub({ items: { 'clinica@example.com': [ev(id), ev('otro', { description: 'Evento del dueño' })] } });
    const e = env();
    expect(await sendClientReminders(e, { today: TODAY })).toEqual({ clientes: 1, sent: 1, failed: 0 });
    expect(log.calendars[0].url).toContain(`timeMin=${encodeURIComponent(`${TOMORROW}T00:00:00-03:00`)}`);
    expect(log.emails).toHaveLength(1);
    const mail = log.emails[0];
    expect(mail.to).toBe('ana@correo.cl');
    expect(mail.reply_to).toBe('dueno@clinica.cl');
    expect(mail.subject).toBe('Recordatorio: tu hora en Clínica Sonrisa es mañana a las 11:00');
    expect(mail.html).toContain('Ana Pérez');
    expect(mail.html).toContain('lunes 1 de marzo de 2027 a las 11:00');
    expect(mail.html).toContain('Limpieza');
    expect(mail.html).toContain('asistente de IA de Clínica Sonrisa');

    expect(await sendClientReminders(e, { today: TODAY })).toEqual({ clientes: 1, sent: 0, failed: 0 });
    expect(log.emails).toHaveLength(1);
  });

  it('sin correo de avisos del dueño, pide escribir por el chat y no pone reply_to', async () => {
    const log = stub({ clientes: [{ ...cliente, email_avisos: null }], items: { 'clinica@example.com': [ev(`ev-${++n}`)] } });
    await sendClientReminders(env(), { today: TODAY });
    expect(log.emails[0].reply_to).toBeUndefined();
    expect(log.emails[0].html).toContain('por el mismo chat');
  });

  it('si el correo falla, no lo marca (se reintenta en el próximo cron)', async () => {
    const id = `ev-${++n}`;
    stub({ items: { 'clinica@example.com': [ev(id)] }, resendOk: false });
    const e = env();
    expect(await sendClientReminders(e, { today: TODAY })).toEqual({ clientes: 1, sent: 0, failed: 1 });
    const log = stub({ items: { 'clinica@example.com': [ev(id)] } });
    expect(await sendClientReminders(e, { today: TODAY })).toEqual({ clientes: 1, sent: 1, failed: 0 });
    expect(log.emails).toHaveLength(1);
  });

  it('omite clientes sin agenda y sigue si un calendario falla', async () => {
    const log = stub({ clientes: [{ ...cliente, calendar_id: null }, cliente], calendarStatus: 403 });
    expect(await sendClientReminders(env(), { today: TODAY })).toEqual({ clientes: 0, sent: 0, failed: 1 });
    expect(log.calendars).toHaveLength(1);
  });

  it('sin RESEND_API_KEY no hace nada', async () => {
    const log = stub();
    expect(await sendClientReminders({ ...env(), RESEND_API_KEY: undefined }, { today: TODAY })).toEqual({ clientes: 0, sent: 0, failed: 0 });
    expect(log.calendars).toHaveLength(0);
  });

  it('lo que agendar_hora guarda en el evento es lo que lee el recordatorio', async () => {
    const inserted = [];
    vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
      const u = String(url);
      if (u.includes('oauth2.googleapis.com/token')) return json({ access_token: 'g' });
      if (u.includes('/events') && init.method === 'POST') { inserted.push(JSON.parse(init.body)); return json({ id: 'ev' }); }
      if (u.includes('/events')) return json({ items: [] });
      return json({});
    }));
    const run = bookingRunner(cliente, env(), { sessionId: `whatsapp_PN_r${++n}`, contact: '+56911112222', channel: 'WhatsApp' });
    const res = await run('agendar_hora', { fecha: '2027-03-01', hora: '11:00', nombre: 'Ana Pérez', motivo: 'Limpieza', correo: ' Ana@Correo.cl ' });
    expect(res.recordatorio_por_correo).toBe('ana@correo.cl');
    const event = { id: 'x', ...inserted[0], start: { dateTime: `${TOMORROW}T11:00:00-03:00` } };
    expect(reminderFor(event, TOMORROW)).toEqual({ to: 'ana@correo.cl', time: '11:00', personName: 'Ana Pérez', motivo: 'Limpieza' });
  });

  it('agendar_hora rechaza un correo inválido y sin correo no pide recordatorio', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
      const u = String(url);
      if (u.includes('oauth2.googleapis.com/token')) return json({ access_token: 'g' });
      if (u.includes('/events') && init.method === 'POST') return json({ id: 'ev' });
      if (u.includes('/events')) return json({ items: [] });
      return json({});
    }));
    const run = bookingRunner(cliente, env(), { sessionId: `whatsapp_PN_r${++n}`, contact: null, channel: 'WhatsApp' });
    await expect(run('agendar_hora', { fecha: '2027-03-01', hora: '10:00', nombre: 'Ana', correo: 'ana@' })).rejects.toThrow(/correo no parece válido/);
    const res = await run('agendar_hora', { fecha: '2027-03-01', hora: '12:00', nombre: 'Ana' });
    expect(res.recordatorio_por_correo).toBeUndefined();
  });
});
