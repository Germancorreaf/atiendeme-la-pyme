-- Panel del dueño en su propio sitio web (2026-12-11).
-- Se corre a mano en el SQL Editor de Supabase (después de 2026-12-11-aviso-dueno.sql).
-- panel_url = la página privada del sitio del cliente donde está el panel
-- (ej. https://clinicasonrisa.cl/panel). Solo ese dominio puede usar la API del panel,
-- y el enlace de acceso que llega al correo de avisos vuelve a esa página.

alter table clientes add column if not exists panel_url text;
