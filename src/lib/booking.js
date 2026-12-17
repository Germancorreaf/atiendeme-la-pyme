// src/lib/booking.js
// Agenda automática del bot de un cliente: herramientas que Claude usa para
// ver las horas realmente libres en el Google Calendar del cliente y reservar.
// El cliente comparte su calendario con la cuenta de Google de Atiéndeme la
// Pyme (la del GOOGLE_REFRESH_TOKEN) con permiso para hacer cambios.
//
// Claude no puede inventar disponibilidad: solo se reserva una hora que el
// calendario confirma libre en ese momento. Quien escribe al bot es un
// desconocido, así que hay un tope de reservas por persona y por día.

import { busyRanges, freeSlots, chileNow, createCalendarEvent } from './google-calendar.js';
import { checkRateLimit } from './rateLimit.js';

const MAX_BOOKINGS_PER_DAY = 3;
// Hoy no se ofrecen horas que empiezan dentro de la próxima hora: nadie alcanza a llegar.
const MIN_LEAD_MINUTES = 60;

export const BOOKING_TOOLS = [
  {
    name: 'consultar_disponibilidad',
    description: 'Devuelve las horas libres de un día en la agenda del negocio y las horas que esta misma persona ya reservó ese día (reservas_de_esta_persona: están confirmadas). Úsala antes de ofrecer horarios, y otra vez si la persona pide otro día.',
    input_schema: {
      type: 'object',
      properties: { fecha: { type: 'string', description: 'Día a consultar, en formato AAAA-MM-DD.' } },
      required: ['fecha'],
      additionalProperties: false
    }
  },
  {
    name: 'agendar_hora',
    description: 'Reserva una hora en la agenda del negocio. Úsala solo cuando la persona eligió el día y la hora y te dio su nombre.',
    input_schema: {
      type: 'object',
      properties: {
        fecha: { type: 'string', description: 'Día, en formato AAAA-MM-DD.' },
        hora: { type: 'string', description: 'Hora de inicio en formato HH:MM, una de las horas libres.' },
        nombre: { type: 'string', description: 'Nombre de la persona.' },
        motivo: { type: 'string', description: 'Servicio o motivo, si lo dijo.' },
        correo: { type: 'string', description: 'Correo de la persona, solo si lo dio para recibir el recordatorio el día antes.' }
      },
      required: ['fecha', 'hora', 'nombre'],
      additionalProperties: false
    }
  }
];

// Una respuesta que nombra una hora (09:00, 9 am, 13 hrs…) sin haber mirado la
// agenda en este turno se le devuelve a Claude para que la consulte primero.
export const BOOKING_CHECK = {
  test: (text) => /\b\d{1,2}(:\d{2}|\s?(am|pm|hrs?\b|horas\b))/i.test(text),
  reminder: '(Mensaje del sistema, no de la persona) Antes de responder, revisa la agenda con consultar_disponibilidad: no ofrezcas ni confirmes ninguna hora que la herramienta no haya devuelto en este turno (una hora que ya quedó reservada en esta conversación sí puedes nombrarla). Luego responde de nuevo a la persona.'
};

const SLOT_LOCK_MS = 2 * 60 * 1000;

// Línea en la descripción del evento que pide el recordatorio por correo del
// día antes (lo envía lib/clientReminders.js leyendo el calendario: si el
// dueño mueve o borra el evento, el recordatorio sigue al calendario).
export const REMINDER_PREFIX = 'Recordatorio por correo: ';
export const NAME_PREFIX = 'Nombre: ';
// Reserva hecha por WhatsApp en un negocio que tiene plantilla de recordatorio
// aprobada por Meta: el recordatorio del día antes sale por WhatsApp, desde el
// número del negocio. Formato: "Recordatorio por WhatsApp: +56911112222 · <phone_number_id>".
export const WHATSAPP_REMINDER_PREFIX = 'Recordatorio por WhatsApp: ';

/** ¿El cliente tiene una plantilla de recordatorio de WhatsApp configurada? */
export function hasWhatsappReminder(cliente) {
  return /^[a-z0-9_]{1,512}$/.test(String(cliente?.whatsapp_recordatorio_plantilla || ''));
}
const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i;
export const validReminderEmail = (v) => {
  const email = String(v || '').trim().toLowerCase();
  return email.length <= 120 && EMAIL_RE.test(email) ? email : null;
};

/**
 * Aparta una hora para una conversación mientras se crea el evento. Hay un
 * Durable Object por hora y calendario (BookingLock): atiende una petición a
 * la vez, así que de dos pedidos simultáneos solo uno gana. Sin el binding
 * (entornos de prueba antiguos) no se bloquea.
 */
export async function claimSlot(env, calendarId, fecha, hora, sessionId) {
  const ns = env.BOOKING_LOCK;
  if (!ns) return { ok: true, release: async () => {} };
  const stub = ns.get(ns.idFromName(`${calendarId}|${fecha}|${hora}`));
  const call = (op) => stub.fetch('https://booking-lock/', {
    method: 'POST',
    body: JSON.stringify({ op, holder: sessionId, ttlMs: SLOT_LOCK_MS })
  }).then((r) => r.json());
  const { ok } = await call('claim');
  return { ok, release: () => call('release').catch(() => {}) };
}

/** ¿El cliente tiene configurada la agenda automática? */
export function hasBooking(cliente) {
  return Boolean(cliente?.calendar_id && cliente?.horario && typeof cliente.horario === 'object');
}

/**
 * Ejecutor de las herramientas para una conversación.
 * @param {object} cliente - fila de `clientes` (calendar_id, horario, slot_minutes, nombre)
 * @param {object} env
 * @param {object} who - { sessionId, contact, channel, whatsapp } de quien escribe;
 *   whatsapp = { phoneNumberId, to } cuando la conversación es por WhatsApp
 * @returns {(name: string, input: object) => Promise<object>}
 */
export function bookingRunner(cliente, env, { sessionId, contact, channel, whatsapp = null }) {
  const slotMinutes = Number(cliente.slot_minutes) || 60;

  // Marca en la descripción del evento: así se reconocen las reservas de esta
  // conversación (el historial que ve Claude no guarda las llamadas a herramientas).
  const marker = `Conversación: ${sessionId}`;
  const dia = (fecha) => new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', weekday: 'long' }).format(new Date(`${fecha}T12:00:00Z`));
  const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

  async function slotsFor(fecha) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(fecha || ''))) throw new Error('Fecha inválida: usa el formato AAAA-MM-DD.');
    const now = chileNow();
    const busy = await busyRanges(env, cliente.calendar_id, fecha, { mineMarker: marker });
    return {
      libres: freeSlots({ horario: cliente.horario, slotMinutes, busy, date: fecha, nowDate: now.date, nowMinutes: now.minutes + MIN_LEAD_MINUTES }),
      mias: busy.filter(([, , mine]) => mine).map(([start]) => hhmm(start))
    };
  }

  return async (name, input = {}) => {
    if (name === 'consultar_disponibilidad') {
      const { libres, mias } = await slotsFor(input.fecha);
      return {
        fecha: input.fecha,
        dia: dia(input.fecha),
        horas_libres: libres,
        ...(mias.length && { reservas_de_esta_persona: mias }),
        ...(!libres.length && { nota: 'Ese día no hay horas libres (cerrado o con la agenda llena).' })
      };
    }

    if (name === 'agendar_hora') {
      const { fecha, hora, motivo } = input;
      const nombre = String(input.nombre || '').trim().slice(0, 80);
      if (!/^\d{2}:\d{2}$/.test(String(hora || ''))) throw new Error('Hora inválida: usa el formato HH:MM.');
      if (!nombre) throw new Error('Falta el nombre de la persona.');
      const correo = input.correo ? validReminderEmail(input.correo) : null;
      if (input.correo && !correo) throw new Error('El correo no parece válido: pídeselo de nuevo, o agenda sin correo si no quiere recordatorio.');

      const { libres, mias } = await slotsFor(fecha);
      if (mias.includes(hora)) return { ok: true, fecha, dia: dia(fecha), hora, nombre, ya_estaba_reservada: true };
      if (!libres.includes(hora)) {
        throw new Error(`La hora ${hora} del ${fecha} no está disponible. Horas libres ese día: ${libres.join(', ') || 'ninguna'}.`);
      }
      // Dos personas pueden ver la misma hora libre y pedirla casi a la vez: el
      // calendario no lo impide. Se aparta la hora (BookingLock) antes de crear
      // el evento; la segunda conversación recibe "acaba de tomarse".
      const lock = await claimSlot(env, cliente.calendar_id, fecha, hora, sessionId);
      if (!lock.ok) {
        throw new Error(`Otra persona acaba de tomar la hora ${hora} del ${fecha}. Horas libres ese día: ${libres.filter((h) => h !== hora).join(', ') || 'ninguna'}.`);
      }
      const quota = await checkRateLimit(`booking:${sessionId}`, env.RATE_LIMIT_KV, MAX_BOOKINGS_PER_DAY, 24 * 60 * 60);
      if (!quota.allowed) {
        await lock.release();
        throw new Error('Esta persona ya agendó varias horas hoy. Ofrécele que el equipo la contacte.');
      }

      const waTo = String(whatsapp?.to || '').replace(/\D/g, '');
      const waReminder = hasWhatsappReminder(cliente) && /^\d{8,15}$/.test(waTo) && /^\d+$/.test(String(whatsapp?.phoneNumberId || ''))
        ? `${WHATSAPP_REMINDER_PREFIX}+${waTo} · ${whatsapp.phoneNumberId}`
        : null;

      const titulo = `${motivo ? `${String(motivo).slice(0, 60)} — ` : ''}${nombre}`;
      try {
        await createCalendarEvent({
          title: titulo,
          date: fecha,
          time: hora,
          durationMinutes: slotMinutes,
          withMeet: false,
          calendarId: cliente.calendar_id,
          description: [
            `Agendado por la asistente de IA por ${channel}.`,
            `${NAME_PREFIX}${nombre.replace(/\s+/g, ' ')}`,
            `Contacto: ${contact || 'no informado'}`,
            ...(correo ? [`${REMINDER_PREFIX}${correo}`] : []),
            ...(waReminder ? [waReminder] : []),
            marker
          ].join('\n')
        }, { env });
      } catch (err) {
        // Si no se creó el evento, la hora vuelve a quedar disponible.
        await lock.release();
        throw err;
      }
      // Con el evento creado, el calendario ya muestra la hora ocupada.
      await lock.release();
      return {
        ok: true, fecha, dia: dia(fecha), hora, nombre,
        ...(correo && { recordatorio_por_correo: correo }),
        ...(waReminder && { recordatorio_por_whatsapp: 'Le llegará un recordatorio por este WhatsApp el día antes.' })
      };
    }

    throw new Error(`Herramienta desconocida: ${name}`);
  };
}
