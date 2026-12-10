// src/lib/stats.js
// Estadísticas por día para el CSV del panel. Solo cuenta lo que está guardado
// en las conversaciones (chat_sessions); no estima nada. Días en hora de Chile.

const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit' });
const dayOf = (ts) => {
  const t = Date.parse(ts || '');
  return Number.isFinite(t) ? dayFmt.format(new Date(t)) : null;
};

export function channelOfSession(sessionId = '') {
  const prefix = String(sessionId).split('_')[0];
  return { whatsapp: 'WhatsApp', instagram: 'Instagram', messenger: 'Messenger' }[prefix] || 'Chat web';
}

/**
 * @param {Array<{session_id: string, messages?: any[], escalated?: boolean}>} sessions
 * @param {{ channel?: string }} [opts] filtra por canal
 * @returns {Array<object>} una fila por día con actividad, de la más antigua a la más nueva
 */
export function dailyStats(sessions, { channel } = {}) {
  const days = new Map();
  const row = (day) => {
    if (!days.has(day)) days.set(day, { fecha: day, conversaciones_nuevas: 0, conversaciones_con_actividad: 0, mensajes_de_personas: 0, respuestas_del_bot: 0, respuestas_del_dueno: 0, conversaciones_nuevas_derivadas_a_humano: 0 });
    return days.get(day);
  };
  for (const s of sessions) {
    if (channel && channelOfSession(s.session_id) !== channel) continue;
    const messages = Array.isArray(s.messages) ? s.messages : [];
    const stamped = messages.filter((m) => dayOf(m?.timestamp));
    if (!stamped.length) continue;
    const first = row(dayOf(stamped[0].timestamp));
    first.conversaciones_nuevas += 1;
    if (s.escalated) first.conversaciones_nuevas_derivadas_a_humano += 1;
    const active = new Set();
    for (const m of stamped) {
      const r = row(dayOf(m.timestamp));
      active.add(r.fecha);
      if (m.role === 'user') r.mensajes_de_personas += 1;
      else if (m.sent_by === 'owner') r.respuestas_del_dueno += 1;
      else if (m.role === 'assistant') r.respuestas_del_bot += 1;
    }
    for (const d of active) row(d).conversaciones_con_actividad += 1;
  }
  return [...days.values()].sort((a, b) => a.fecha.localeCompare(b.fecha));
}

export function toCsv(rows) {
  const cols = ['fecha', 'conversaciones_nuevas', 'conversaciones_con_actividad', 'mensajes_de_personas', 'respuestas_del_bot', 'respuestas_del_dueno', 'conversaciones_nuevas_derivadas_a_humano'];
  return '﻿' + [cols.join(','), ...rows.map((r) => cols.map((c) => r[c]).join(','))].join('\r\n') + '\r\n';
}
