import { describe, it, expect } from 'vitest';
import { dailyStats, toCsv, channelOfSession } from '../../src/lib/stats.js';

const t = (iso) => iso;
const sessions = [
  { session_id: 'whatsapp_PN_1', escalated: true, messages: [
    { role: 'user', timestamp: t('2026-12-10T15:00:00Z') },
    { role: 'assistant', timestamp: t('2026-12-10T15:00:05Z') },
    { role: 'assistant', sent_by: 'owner', timestamp: t('2026-12-11T15:00:00Z') },
    { role: 'user', timestamp: t('2026-12-11T15:01:00Z') },
  ] },
  { session_id: 'instagram_IG_9', messages: [{ role: 'user', timestamp: t('2026-12-11T16:00:00Z') }, { role: 'assistant', timestamp: t('2026-12-11T16:00:03Z') }] },
  { session_id: 'abc-web', messages: [{ role: 'user' }] }, // sin fechas: no se cuenta
];

describe('estadísticas por día', () => {
  it('cuenta solo lo guardado, por día y por tipo de mensaje', () => {
    expect(dailyStats(sessions)).toEqual([
      { fecha: '2026-12-10', conversaciones_nuevas: 1, conversaciones_con_actividad: 1, mensajes_de_personas: 1, respuestas_del_bot: 1, respuestas_del_dueno: 0, conversaciones_nuevas_derivadas_a_humano: 1 },
      { fecha: '2026-12-11', conversaciones_nuevas: 1, conversaciones_con_actividad: 2, mensajes_de_personas: 2, respuestas_del_bot: 1, respuestas_del_dueno: 1, conversaciones_nuevas_derivadas_a_humano: 0 },
    ]);
  });
  it('filtra por canal', () => {
    expect(dailyStats(sessions, { channel: 'Instagram' }).map((r) => r.fecha)).toEqual(['2026-12-11']);
    expect(channelOfSession('abc-web')).toBe('Chat web');
  });
  it('usa el día de Chile, no el UTC', () => {
    const rows = dailyStats([{ session_id: 'whatsapp_a_b', messages: [{ role: 'user', timestamp: '2026-12-11T02:00:00Z' }] }]);
    expect(rows[0].fecha).toBe('2026-12-10'); // 23:00 en Chile
  });
  it('el CSV trae encabezado y una fila por día', () => {
    const csv = toCsv(dailyStats(sessions));
    expect(csv.split('\r\n')).toHaveLength(4); // encabezado + 2 días + línea final vacía
    expect(csv).toContain('fecha,conversaciones_nuevas');
  });
});
