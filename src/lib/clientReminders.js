// src/lib/clientReminders.js
// Recordatorio del día antes para quien reservó hora con el asistente de IA
// de un cliente: por correo si lo dejó (agendar_hora con `correo`,
// lib/booking.js), y por WhatsApp si reservó por WhatsApp y el negocio tiene
// una plantilla de recordatorio aprobada por Meta (clientes.whatsapp_recordatorio_plantilla).
//
// La fuente es el Google Calendar del cliente, no una tabla aparte: si el
// dueño mueve la hora, el recordatorio sale para el día nuevo; si la borra,
// no sale. Corre en el cron diario (10:00 de Chile en verano).
// KV guarda qué evento ya se recordó para ese día, así un segundo cron no
// lo repite.

import { listClientes } from './clients.js';
import { hasBooking, hasWhatsappReminder, REMINDER_PREFIX, NAME_PREFIX, WHATSAPP_REMINDER_PREFIX, validReminderEmail } from './booking.js';
import { dayEvents, chileStartTime, chileNow } from './google-calendar.js';
import { sendClientReminderEmail, formatDateSpanish } from './email.js';
import { getConnectionByPhoneNumberId } from './whatsappConnections.js';
import { sendTemplateToWhatsapp } from '../api/whatsapp.js';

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

/** Datos del recordatorio por WhatsApp de un evento, o null si no corresponde. */
export function whatsappReminderFor(event, date) {
  const line = lineValue(event?.description, WHATSAPP_REMINDER_PREFIX);
  const m = line && line.match(/^\+(\d{8,15}) · (\d+)$/);
  const time = chileStartTime(event);
  if (!m || !time) return null;
  const startDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }).format(new Date(event.start.dateTime));
  if (startDay !== date) return null;
  const nombre = lineValue(event.description, NAME_PREFIX) || '';
  return { to: m[1], phoneNumberId: m[2], time, personName: nombre.split(' ')[0] || 'Hola' };
}

/**
 * Parámetros de la plantilla (en este orden, ver supabase/2026-12-14-recordatorio-whatsapp.sql):
 * {{1}} nombre de pila, {{2}} negocio, {{3}} fecha ("lunes 1 de marzo de 2027"), {{4}} hora.
 */
async function sendWhatsappReminder(env, cliente, reminder, date) {
  // El número tiene que ser de este mismo negocio: la línea del evento la
  // puede editar cualquiera con acceso al calendario.
  const conn = await getConnectionByPhoneNumberId(reminder.phoneNumberId, env);
  if (!conn || conn.cliente_id !== cliente.id) return false;
  return sendTemplateToWhatsapp(env, reminder.phoneNumberId, reminder.to, {
    name: cliente.whatsapp_recordatorio_plantilla,
    language: /^[a-z]{2}(_[A-Z]{2})?$/.test(cliente.whatsapp_recordatorio_idioma || '') ? cliente.whatsapp_recordatorio_idioma : 'es',
    params: [reminder.personName, cliente.nombre || 'tu reserva', formatDateSpanish(date), reminder.time]
  }, conn);
}

export async function sendClientReminders(env, { today = chileNow().date } = {}) {
  const result = { clientes: 0, sent: 0, failed: 0 };
  const email = Boolean(env.RESEND_API_KEY);
  const date = nextDay(today);
  const clientes = (await listClientes(env)).filter((c) => hasBooking(c) && (email || hasWhatsappReminder(c)));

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
      const wa = hasWhatsappReminder(cliente) ? whatsappReminderFor(event, date) : null;
      if (wa) {
        const waKey = `recordatorio-wa:${event.id}:${date}`;
        if (!(env.RATE_LIMIT_KV && await env.RATE_LIMIT_KV.get(waKey))) {
          if (await sendWhatsappReminder(env, cliente, wa, date)) {
            result.sent++;
            if (env.RATE_LIMIT_KV) await env.RATE_LIMIT_KV.put(waKey, '1', { expirationTtl: SENT_TTL_SECONDS });
          } else {
            result.failed++;
          }
        }
      }
      const reminder = email ? reminderFor(event, date) : null;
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
