// src/lib/weeklySummary.js
// Resumen semanal por correo para el dueño de cada negocio (opción por cliente:
// clientes.resumen_semanal + clientes.email_resumen, SQL 2026-12-10-resumen-semanal.sql).
// Corre dentro del cron diario, solo los lunes (hora de Chile), con las mismas
// cifras del panel: lo guardado en las conversaciones, sin estimar nada.
// Cubre los 7 días anteriores (lunes a domingo). Una vez por cliente y semana (KV).

import { listClientes } from './clients.js';
import { panelToken } from './clientInvite.js';
import { dailyStats } from './stats.js';
import { sendViaResend } from './email.js';
import { renderEmailShell, escapeHtml } from './email-template.js';
import { reportIncident } from './alerts.js';
import { sessionPrefixes, loadSessions } from '../api/panel.js';

const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit' });
const weekdayFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Santiago', weekday: 'short' });
export const chileDay = (d) => dayFmt.format(d);
export const isMondayInChile = (d) => weekdayFmt.format(d) === 'Mon';

/** Rango [desde, hasta] en días de Chile de la semana que terminó ayer (lunes a domingo). */
export function previousWeek(now = new Date()) {
  const day = (offset) => chileDay(new Date(now.getTime() - offset * 86400000));
  return { from: day(7), to: day(1) };
}

export function summarize(sessions, { from, to }) {
  const rows = dailyStats(sessions).filter((r) => r.fecha >= from && r.fecha <= to);
  const sum = (k) => rows.reduce((a, r) => a + r[k], 0);
  return {
    nuevas: sum('conversaciones_nuevas'),
    personas: sum('mensajes_de_personas'),
    bot: sum('respuestas_del_bot'),
    dueno: sum('respuestas_del_dueno'),
    derivadas: sum('conversaciones_nuevas_derivadas_a_humano')
  };
}

export function summaryHtml({ nombre, range, totals, panelUrl }) {
  const item = (n, label) => `<tr><td style="padding:6px 12px 6px 0;font-size:22px;font-weight:700;">${n}</td><td style="padding:6px 0;">${escapeHtml(label)}</td></tr>`;
  return renderEmailShell({
    tag: 'RESUMEN SEMANAL',
    bodyHtml: `<p><b>${escapeHtml(nombre)}</b>: así fue la semana del ${escapeHtml(range.from)} al ${escapeHtml(range.to)}.</p>
<table role="presentation">${item(totals.nuevas, 'conversaciones nuevas')}${item(totals.personas, 'mensajes de tus clientes')}${item(totals.bot, 'respuestas del asistente')}${item(totals.dueno, 'respuestas tuyas')}${item(totals.derivadas, 'conversaciones nuevas que pasaron a una persona')}</table>
<p>Son las cifras guardadas en tus conversaciones, sin estimaciones. Para ver el detalle y descargar tus contactos: <a href="${escapeHtml(panelUrl)}">abrir mi panel</a>.</p>`
  });
}

export async function sendWeeklySummaries(env, now = new Date()) {
  if (!isMondayInChile(now) || !env.RESEND_API_KEY || !env.SUPABASE_URL || !env.ADMIN_SESSION_SECRET) return 0;
  const range = previousWeek(now);
  let sent = 0;
  for (const cliente of await listClientes(env)) {
    if (!cliente.resumen_semanal || !cliente.email_resumen) continue;
    const flag = `resumen:${cliente.id}:${range.from}`;
    try {
      if (env.RATE_LIMIT_KV && (await env.RATE_LIMIT_KV.get(flag))) continue;
      const sessions = await loadSessions(env, await sessionPrefixes(env, cliente.id));
      const result = await sendViaResend({
        to: cliente.email_resumen,
        subject: `Resumen semanal de ${cliente.nombre}`,
        html: summaryHtml({ nombre: cliente.nombre, range, totals: summarize(sessions, range), panelUrl: `https://atiendemelapyme.cl/panel/${await panelToken(env, cliente.id)}` })
      }, env, '[RESUMEN]');
      if (result.success) {
        sent += 1;
        if (env.RATE_LIMIT_KV) await env.RATE_LIMIT_KV.put(flag, '1', { expirationTtl: 8 * 86400 });
      } else {
        await reportIncident(env, 'resumen', JSON.stringify(result.error), { context: cliente.nombre });
      }
    } catch (err) {
      await reportIncident(env, 'resumen', err.message, { context: cliente.nombre });
    }
  }
  return sent;
}
