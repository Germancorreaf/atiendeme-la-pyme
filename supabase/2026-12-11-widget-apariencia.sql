-- Apariencia del chat web de cada cliente (2026-12-11): color, nombre visible, saludo y lado.
-- Se corre a mano en el SQL Editor de Supabase. Sin correrlo, los campos no aparecen en el panel
-- y el chat se ve como siempre. Vacío = valores por defecto (ver src/lib/widgetLook.js).

alter table clientes add column if not exists widget_apariencia jsonb;
