-- Aprobación manual de respuestas (2026-12-10). Se corre a mano en el SQL Editor de Supabase.
-- Por cliente: si `aprobacion_manual` es true, el bot deja la respuesta como borrador y avisa
-- por correo; si nadie la aprueba a tiempo (25 min en día hábil, 1 h en fin de semana o festivo)
-- el bot la envía solo. Con la opción apagada (por defecto) nada cambia.

alter table clientes add column if not exists aprobacion_manual boolean not null default false;
alter table clientes add column if not exists email_aprobacion text;

create table if not exists borradores (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  send_after timestamptz not null,
  -- pending | sent (aprobado a mano) | auto_sent (venció el plazo) | discarded | superseded | failed
  status text not null default 'pending',
  cliente_id uuid,
  session_id text not null,
  channel text not null,          -- whatsapp | instagram | messenger
  account_id text not null,       -- phone_number_id (WhatsApp) o id de Página/Instagram
  recipient text not null,
  user_message text,
  reply text not null,
  disclosure_line text,
  edited boolean not null default false,
  resolved_at timestamptz
);

create index if not exists borradores_pending_idx on borradores (send_after) where status = 'pending';
create index if not exists borradores_session_idx on borradores (session_id, status);

-- Solo el Worker (service key) la usa.
alter table borradores enable row level security;
