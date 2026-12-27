-- Mensaje privado a quien comenta en Instagram (2026-12-14).
-- Se corre a mano en el SQL Editor de Supabase.
--
-- instagram_comentarios_palabras = palabras que activan el mensaje, separadas por coma
--   (ej. "precio, hora, info"). Vacío = apagado.
-- instagram_comentarios_mensaje = texto del mensaje privado. Vacío = el mensaje por defecto
--   (lib/instagramComments.js). Si no dice que es IA, el código antepone la presentación.
--
-- Requiere que Meta apruebe el permiso de comentarios de la app y que la cuenta esté
-- suscrita al campo "comments" (la conexión por "Conectar Instagram" ya lo pide).

alter table clientes add column if not exists instagram_comentarios_palabras text;
alter table clientes add column if not exists instagram_comentarios_mensaje text;
