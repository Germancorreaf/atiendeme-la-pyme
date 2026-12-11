// src/lib/clientReminders.js
// Recordatorio del día antes para quien reservó hora con el asistente de IA
// de un cliente y dejó su correo (agendar_hora con `correo`, lib/booking.js).
//
// La fuente es el Google Calendar del cliente, no una tabla aparte: si el
// dueño mueve la hora, el recordatorio sale para el día nuevo; si la borra,
// no sale. Corre en el cron diario (10:00 de Chile en verano).
// KV guarda qué evento ya se recordó para ese día, así un segundo cron no
// lo repite.

import { listClientes } from './clients.js';
import { hasBooking, REMINDER_PREFIX, NAME_PREFIX, validReminderEmail } from './booking.js';
import { dayEvents, chileStartTime, chileNow } from './google-calendar.js';
import { sendClientReminderEmail } from './email.js';

const SENT_TTL_SECONDS = 3 * 24 * 60 * 60;

/** Fecha (YYYY-MM-DD) del día siguiente a `date`. */
export function nextDay(date) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function lineValue(description, prefix) {
  const line = String(description || '').split('\n').find((l) => l.startsWith(prefix));
  return line ? line.slice(prefix.length).trim() : null;
}

/** Datos del recordatorio de un evento, o null si no lo pidió. */
export function reminderFor(event, date) {
  const to = validReminderEmail(lineValue(event?.description, REMINDER_PREFIX));
  const time = chileStartTime(event);
  if (!to || !time) return null;
  // Un evento que empezó el día anterior también aparece en la lista del día.
  const startDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }).format(new Date(event.start.dateTime));
  if (startDay !== date) return null;
  const summary = String(event.summary || '');
  const motivo = summary.includes(' — ') ? summary.split(' — ')[0].trim() : null;
  return { to, time, personName: lineValue(event.description, NAME_PREFIX) || '', motivo };
}

export async function sendClientReminders(env, { today = chileNow().date } = {}) {
  const result = { clientes: 0, sent: 0, failed: 0 };
  if (!env.RESEND_API_KEY) return result;
  const date = nextDay(today);
  const clientes = (await listClientes(env)).filter(hasBooking);

  for (const cliente of clientes) {
    let events;
    try {
      events = await dayEvents(env, cliente.calendar_id, date);
    } catch (err) {
      console.error(`[RECORDATORIO CLIENTE] No se pudo leer el calendario de ${cliente.id}:`, err.message);
      result.failed++;
      continue;
    }
    result.clientes++;
    for (const event of events) {
      const reminder = reminderFor(event, date);
      if (!reminder) continue;
      const key = `recordatorio:${event.id}:${date}`;
      if (env.RATE_LIMIT_KV && await env.RATE_LIMIT_KV.get(key)) continue;
      const res = await sendClientReminderEmail({
        ...reminder,
        businessName: cliente.nombre || 'tu reserva',
        date,
        replyTo: cliente.email_avisos || null
      }, env);
      if (res?.success) {
        result.sent++;
        if (env.RATE_LIMIT_KV) await env.RATE_LIMIT_KV.put(key, '1', { expirationTtl: SENT_TTL_SECONDS });
      } else {
        result.failed++;
      }
    }
  }
  console.log(`[RECORDATORIO CLIENTE] ${date}: ${result.sent} enviados, ${result.failed} fallidos`);
  return result;
}
