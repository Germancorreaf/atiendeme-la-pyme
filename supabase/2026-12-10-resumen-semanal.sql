-- Resumen semanal por correo para el dueño de cada negocio (2026-12-10).
-- Se corre a mano en el SQL Editor de Supabase. Sin correrlo, la casilla no aparece en el panel
-- y no se manda ningún resumen. Apagado por defecto: nada cambia hasta que lo prendas por cliente.

alter table clientes add column if not exists resumen_semanal boolean not null default false;
alter table clientes add column if not exists email_resumen text;
