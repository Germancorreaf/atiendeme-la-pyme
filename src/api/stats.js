// src/api/stats.js
// GET /admin/estadisticas.csv[?canal=WhatsApp|Instagram|Messenger|Chat web]
// CSV por día con datos reales de las conversaciones. Solo para el panel (sesión admin).

import { checkSessionAuth } from '../lib/adminSession.js';
import { dailyStats, toCsv } from '../lib/stats.js';

const PAGE = 1000;
const MAX_PAGES = 20;

async function fetchSessions(env) {
  const out = [];
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const res = await fetch(
      `${env.SUPABASE_URL}/rest/v1/chat_sessions?select=session_id,messages,escalated&order=updated_at.asc&limit=${PAGE}&offset=${page * PAGE}`,
      { headers: { apikey: env.SUPABASE_SERVICE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}` } }
    );
    if (!res.ok) throw new Error(`chat_sessions [${res.status}]`);
    const rows = await res.json();
    out.push(...rows);
    if (rows.length < PAGE) break;
  }
  return out;
}

export async function onRequestGetStatsCsv({ request, env }) {
  if (!(await checkSessionAuth(request, env))) return new Response('Unauthorized', { status: 401 });
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY) return new Response('Supabase no configurado', { status: 503 });
  try {
    const channel = new URL(request.url).searchParams.get('canal') || undefined;
    const csv = toCsv(dailyStats(await fetchSessions(env), { channel }));
    return new Response(csv, { headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="estadisticas-por-dia.csv"',
      'Cache-Control': 'no-store'
    } });
  } catch (err) {
    console.error('Stats CSV error:', err.message);
    return new Response('No se pudieron leer las conversaciones.', { status: 502 });
  }
}
