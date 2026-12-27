# Atiéndeme la Pyme — manual para Claude Code

Cloudflare Worker (`atiendeme-la-pyme`, dominio `atiendemelapyme.cl`) con la landing, el panel `/admin`
y "Dominga", un bot con IA que responde por web, Messenger, Instagram y WhatsApp.
Datos en Supabase; modelo: API de Anthropic. Idioma del proyecto: español de Chile.

## Antes de tocar nada
1. `git status` y `git log --oneline -3`. **Si hay archivos modificados que no son tuyos, otra sesión está
   trabajando: no los edites, no los incluyas en tu commit, no los reviertas.** Commitea solo tus archivos
   (`git add <archivo>`, nunca `git add -A`).
2. Trabaja siempre en `~/atiendeme-la-pyme`, la única copia del repo. Si aparece otra copia (Escritorio,
   Descargas…) es vieja: no se usa ni se despliega desde ahí (la del Escritorio estaba 100+ commits atrás y se
   retiró el 2026-10-02).

## Comandos
- `npm test` — vitest con el pool de Cloudflare Workers (hay que dejarlo en verde antes de commitear).
- `npm run dev` — wrangler local.
- `npm run deploy` — ejecuta primero `scripts/predeploy-check.mjs` (rama `main`, árbol limpio, al día con
  `origin/main`) y luego los tests. Si hay cambios ajenos sin commitear, **despliega desde una copia limpia**:
  `git worktree add /tmp/deploy <commit>` + enlace a `node_modules`, y bórrala al terminar.
  `ALLOW_DIRTY_DEPLOY=1` salta el guardia: úsalo solo a conciencia.

## Mapa
- `src/index.js` — enrutador y páginas legales/onboarding/404 (HTML en strings, incluye imágenes en base64). La portada
  vive en `src/lib/landing.js` (textos y chat) y `src/lib/landingCss.js` (estilos), con diseño propio desde el 22-dic-2026;
  su movimiento está en `public/landing/viva.js`. Las demás páginas públicas usan las mismas piezas: `src/lib/sitioCss.js`
  (colores, botones, tarjetas, planes, pie), `src/lib/bloques.js` (HTML de planes, preguntas, tarjetas y cierre) y
  `src/lib/almacenTheme.js` (encabezado, pie, apertura oscura, páginas de texto); su movimiento, en `public/landing/paginas.js`.
  El teléfono y las tarjetas de cada rubro salen de `src/lib/escenasRubros.js`: si cambia una conversación `fono`, corre
  `npm run rubros` (regenera `public/landing/rubros/*.webp`). `index.js` es enorme: no lo
  reformatees ni lo muevas de sitio sin un motivo concreto.
- `src/api/` — `chat.js` (web), `meta-webhook.js` (Messenger + Instagram), `whatsapp.js`, `meta-connect.js` y
  `whatsapp-connect.js` (conexión de cuentas), `admin.js` (panel, incluye el simulador `/admin/clientes/probar`),
  `schedule.js` (agenda), `approve.js` (aprobación manual), `widget.js` (chat web incrustable de cada cliente:
  `/widget/<token>.js` + `/api/widget/<token>/chat`, token con alcance `widget:`; apariencia por cliente en `clientes.widget_apariencia`, ver `lib/widgetLook.js`), `panel.js` (panel de solo lectura del cliente
  `/panel/<token>` y su CSV), `dashboard.js` (panel del dueño incrustado en SU sitio: `/dashboard/<token>.js` + API `/api/dueno/<token>/…`, login por enlace al correo de avisos en `lib/ownerAuth.js`, CORS solo al origen de `clientes.panel_url`), `stats.js` (CSV de estadísticas del admin), `onboarding.js`.
- `public/` — archivos estáticos que sirve Cloudflare directo (`[assets]` en `wrangler.toml`; caché de la letra en `_headers`). `public/landing/escena.js` se
  genera con `npm run escena` desde `landing3d/escena.js` (teléfono 3D con three.js) y `texturas.js` + `tex/*.webp` con
  `landing3d/texturas.mjs` (necesita Playwright; las pantallas del teléfono están en `landing3d/pantallas.mjs`). No se editan a mano.
- `src/lib/sitemap.js` — `/sitemap.xml` con `lastmod` automático: hash del contenido visible de cada página guardado en KV (`sitemap-lastmod:<ruta>`); la fecha cambia solo si cambia el texto. Las páginas se listan en `sitemapPages()` (`index.js`).
- `src/lib/vertical-pages.js` — páginas de contenido SEO: los 12 rubros en `VERTICALS` y las páginas por tema (hoy `/chatbot-whatsapp-para-pymes`) en `TOPIC_PAGES`, con la misma plantilla. `CONTENT_PAGE_SLUGS` reúne ambas para el sitemap y las redirecciones.
  `src/lib/guia-precios.js` — `/cuanto-cuesta-un-chatbot-de-whatsapp` (guía de costos, página de texto): precios de `pricing.js` más la tarifa de Meta para Chile con fecha de consulta (revisarla al actualizar). Sin nombres ni precios de otras plataformas (Germán, 27-dic).
  `src/lib/icons.js` — `/favicon.ico` y `/icon-192.png` (Google no rastrea favicons en data: URI).
- `src/lib/embudo.js` — "Qué hacen las visitas" en el panel: totales diarios en KV (`embudo:<día>:<evento>`) de demos, chats web y decisiones de cookies, contados por el servidor (incluye a quien rechaza cookies; sin datos de la persona). El banner avisa la decisión por `POST /api/embudo` (`api/embudo.js`). GA4 (`G-V709QK49JE`), Clarity y Metricool solo cargan con consentimiento (`lib/consent.js`).
- `src/lib/alerts.js` — `reportIncident`: anota fallos (KV) y avisa por correo, uno por tipo cada hora; se ve en Sistema → Estado.
  Cubre la IA de cada canal, el chat del sitio, la demo y el widget (`chat_web`), agendar llamadas (`agenda`), respuestas que Meta
  rechazó (`envio`) y avisos de escalamiento que no salieron. Un 4xx del visitante no alerta.
  `weeklySummary.js` — resumen semanal por correo (lunes, en el cron diario). `drafts.js`/`draftSender.js`/`holidays.js` —
  aprobación manual y sus plazos.
- `src/lib/` — `dominga-prompt.js` (prompt, saludos y divulgación de IA), `chatSessions.js` (flujo común de respuesta
  de WhatsApp/Instagram/Messenger), `metaConnections.js`, `anthropic.js`, etc.
- `src/durable-objects/ChatRoom.js` — chat en vivo/escalamiento a humano. `MessageBuffer.js` — junta los mensajes
  seguidos de una persona en Instagram/Messenger (espera 5 s sin mensajes nuevos) y responde una vez a todo.
- `test/` — espejo de `src/`.
- `supabase/` — SQL que se corre a mano en el SQL Editor de Supabase (con fecha), para tener registro.
- `PRODUCT.md` (propuesta de valor, reglas de honestidad) · `DESIGN.md` (sistema de diseño) · `TODOS.md`.

## Reglas que no se negocian
- **Secretos:** nunca en el repo, en logs ni en mensajes. Los valores los pega Germán (wrangler secret /
  Supabase). El scanner dará falsos positivos en `src/index.js` (base64 con muchas "A"): no son credenciales.
- **Dominga siempre se identifica como IA.** Está forzado en código (`withAiDisclosure` en `dominga-prompt.js`,
  usado por `meta-webhook.js` y `whatsapp.js`) y cubierto por tests. No lo quites ni lo debilites.
- **Honestidad de producto (PRODUCT.md):** no inventar métricas, casos de éxito ni políticas de facturación.
- **Meta tiene dos conexiones posibles para el mismo Instagram** (tabla `meta_connections`, clave `page_id`):
  "Conectar Instagram" → `page_id` = ID de Instagram + token de Instagram; "Conectar Página de Facebook" →
  `page_id` = ID de la Página + token de Facebook + `ig_business_account_id`. El host de la Graph API
  (`graph.instagram.com` vs `graph.facebook.com`) depende del **tipo de token**, no del canal
  (`usesInstagramToken`, `pickInstagramConnection`). Mezclarlos da "Cannot parse access token".

## Bot de cada cliente
- Tabla `clientes` (`supabase/2026-10-20-clientes.sql`): `nombre`, `bot_prompt` (información del negocio que escribe
  Germán), `calendar_id`, `horario` (jsonb `{"lun": ["09:00","18:00"], "sab": [["10:00","13:00"]]}`; claves
  dom..sab, sin clave = cerrado, colación = varios rangos) y `slot_minutes`. Las conexiones apuntan con `cliente_id`
  (en `meta_connections` y `whatsapp_connections`). Un mismo Instagram puede tener dos filas (ver arriba): ambas con
  el mismo `cliente_id`.
- Con `bot_prompt`, Claude responde como "la asistente de IA de {nombre}" (`botFor` / `buildClientPrompt`); sin
  cliente ni `bot_prompt` = Dominga de Atiéndeme la Pyme. `bot_prompt` en la conexión sigue funcionando (legado).
- Agenda automática (`lib/booking.js`): con `calendar_id` + `horario`, Claude usa `consultar_disponibilidad` y
  `agendar_hora` y reserva en el Google Calendar del cliente. El cliente comparte su calendario con la cuenta del
  sistema (la del `GOOGLE_REFRESH_TOKEN`; hoy gcorref@gmail.com, se ve en Panel → Sistema) con permiso "Hacer cambios
  en los eventos". Solo se reservan horas que el calendario confirma libres; tope 3 reservas por persona al día.
  Si la persona deja su correo, `agendar_hora` lo anota en el evento (`Recordatorio por correo: …`) y
  `lib/clientReminders.js` (cron diario) le envía el recordatorio el día antes leyendo el calendario (si el dueño
  mueve o borra el evento, el recordatorio lo sigue); responde al `email_avisos` del cliente si existe.
- Alta desde el panel (Sistema → Clientes, `clienteFormHtml` en `admin.js`). Cada cliente tiene su link de onboarding
  `/onboarding/<token>` (`api/onboarding.js`: el manual de `/onboarding` con envío a `clientes.onboarding`, estado de
  sus cuentas y de su calendario) y `/conectar/<token>` (`lib/clientInvite.js`, id firmado con `ADMIN_SESSION_SECRET`) para que conecte él mismo su
  Instagram/Página: usa el mismo OAuth del panel (`whoConnects` en `meta-connect.js`) y guarda `cliente_id`.
- Los tokens de "Conectar Instagram" vencen a los 60 días: el cron diario los renueva (`refreshInstagramTokens`).
- Los avisos de escalamiento llegan a Germán con el nombre del cliente en el asunto.

## App Review de Meta
Instagram/Messenger: aprobado (2026-10-20). WhatsApp (`whatsapp_business_messaging` y
`whatsapp_business_management`, acceso avanzado): aprobado (2026-12-11). Meta pide renovar los permisos con los
mismos videos, así que **no renombres los textos y botones del panel que salen en ellos** (`Conectar WhatsApp`,
`Desconectar`, tarjeta "Conexión con Meta") ni cambies `OAUTH_SCOPES` (`meta-connect.js`) ni las URLs de
los webhooks sin avisar a Germán.

## Convenciones
- Commits en español, estilo `tipo(ámbito): qué y por qué` (`fix(instagram): …`, `chore: …`).
- Cambios de comportamiento ⇒ test que falle sin el cambio. Corre `npm test` completo antes de subir.
- Ramas de trabajo se borran al integrarlas; las `respaldo-*` son copias antiguas a propósito.
- Respaldo antes de limpiezas grandes: `git bundle create ~/atiende-backups/<fecha>.bundle --all`.
- Material no-código (marca, diseño histórico, evidencia y videos del App Review): `~/Documents/Atiéndeme la Pyme/`.
  No va al repo (`*.mov`/`*.mp4` están en `.gitignore`).
