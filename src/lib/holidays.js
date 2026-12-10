// src/lib/holidays.js
// Plazo de la aprobación manual: cuánto espera el bot antes de responder solo.
// Día hábil (lun-vie, hora de Chile) = 25 min; fin de semana o festivo = 60 min.
//
// Festivos nacionales de Chile según los calendarios oficiales publicados
// (2026: los que quedan; 2027: los 17). Hay que agregar el año siguiente cada
// diciembre; un año que no esté aquí solo cuenta sábados y domingos.

export const FESTIVOS_CL = new Set([
  // 2026
  '2026-12-25',
  // 2027
  '2027-01-01', '2027-03-26', '2027-03-27', '2027-05-01', '2027-05-21', '2027-06-21',
  '2027-06-28', '2027-07-16', '2027-08-15', '2027-09-17', '2027-09-18', '2027-09-19',
  '2027-10-11', '2027-10-31', '2027-11-01', '2027-12-08', '2027-12-25'
]);

export const WAIT_WEEKDAY_MINUTES = 25;
export const WAIT_OFFDAY_MINUTES = 60;

/** Fecha (YYYY-MM-DD) y día de la semana (0=domingo) en Chile. */
function chileDay(date) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' })
    .formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t).value;
  const iso = `${get('year')}-${get('month')}-${get('day')}`;
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { iso, dow };
}

export function isOffDay(date = new Date()) {
  const { iso, dow } = chileDay(date);
  return dow === 0 || dow === 6 || FESTIVOS_CL.has(iso);
}

/** Minutos que espera el bot antes de enviar solo un borrador creado en `date`. */
export function approvalWaitMinutes(date = new Date()) {
  return isOffDay(date) ? WAIT_OFFDAY_MINUTES : WAIT_WEEKDAY_MINUTES;
}
