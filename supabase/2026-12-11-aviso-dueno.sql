-- Aviso directo al dueño cuando una conversación necesita una persona (2026-12-11).
-- Se corre a mano en el SQL Editor de Supabase. Sin correrlo, el campo no aparece en el panel
-- y los avisos siguen llegando solo a DRAFT_NOTIFICATION_EMAIL. Vacío = sin aviso al dueño.

alter table clientes add column if not exists email_avisos text;
