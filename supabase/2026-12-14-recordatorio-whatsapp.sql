-- Recordatorio del día antes por WhatsApp (2026-12-14).
-- Se corre a mano en el SQL Editor de Supabase.
--
-- whatsapp_recordatorio_plantilla = nombre de la plantilla aprobada por Meta en la
-- cuenta de WhatsApp Business del cliente (categoría Utilidad). Vacío = no se envía.
-- whatsapp_recordatorio_idioma = código de idioma de esa plantilla (por defecto "es").
--
-- La plantilla debe tener 4 variables en el cuerpo, en este orden. Texto sugerido:
--   Hola {{1}}, te recordamos tu hora en {{2}} para mañana, {{3}}, a las {{4}}.
--   Si necesitas cambiarla o anularla, respóndenos por aquí.
-- {{1}} nombre de pila, {{2}} nombre del negocio, {{3}} fecha ("lunes 1 de marzo de 2027"), {{4}} hora (11:00).

alter table clientes add column if not exists whatsapp_recordatorio_plantilla text;
alter table clientes add column if not exists whatsapp_recordatorio_idioma text default 'es';
