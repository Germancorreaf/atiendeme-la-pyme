# TODOS

## Producto

- **WhatsApp: globos separados y botones** — encendido en producción el 2026-11-05 (`WHATSAPP_RICH_REPLIES = "1"`
  en `wrangler.toml` `[vars]`), a pedido de Germán. Un mensaje por globo con "escribiendo…" entre ellos, y las
  opciones como botones `interactive` (máx. 3, 20 caracteres); lo que la persona toca llega como `button_reply` y se
  responde como si lo hubiera escrito. El video B del App Review debe grabarse con esto encendido (muestra lo que hay en
  producción). También junta los mensajes seguidos (`MessageBuffer`; espera 3 s, o 6 s si es solo un saludo) y muestra
  "visto" + "escribiendo…". Si la persona vuelve tras 3 h o más de silencio, Claude recibe una nota para tratarlo
  como conversación nueva (`returningNote` en `chatSessions.js`; aplica a todos los canales de mensajería).

### Meta: pasar a producción (Instagram + Messenger aprobados) y WhatsApp como Tech Provider

**Estado (2026-10-20, verificado en el panel):** app Publicada. Aprobados todos los permisos de Instagram/Messenger (`instagram_business_manage_messages`, `pages_messaging`, `pages_manage_metadata`, `pages_show_list`, `instagram_business_basic`, `instagram_basic`, `business_management`, `public_profile`). Negocio verificado (portfolio 104592773922483). ManyChat ya no existe en el código ni en los secrets del Worker.

**Pendiente (lo hace Germán en el panel de Meta):**
1. Probar con una cuenta que NO tenga rol en la app (cliente piloto): conectar y recibir un mensaje real.
2. WhatsApp para clientes (verificado 2026-11-05 en la documentación de Meta):
   - **Meta retiró la "Verificación de acceso" el 2026-10-09** ([aviso oficial](https://developers.facebook.com/blog/post/2026/10/09/retiring-access-verification-for-tech-provider-apps/)): ya no hay que esperarla (el plazo del 19-dic ya no aplica). El "En revisión" que aún se ve en Business Suite es un residuo: no responderlo ni reenviarlo.
   - **Lo que sí falta:** App Review con acceso avanzado para `whatsapp_business_messaging` y `whatsapp_business_management`. Según la doc de Embedded Signup, sin eso no se pueden incorporar clientes. Videos que pide: un mensaje enviado desde la app que llega a WhatsApp, y una plantilla creada desde la app. Para grabarlos: con la app en modo desarrollo el flujo solo aparece a cuentas con rol (admin/developer/tester), o usar la cuenta sandbox (WhatsApp → Quickstart → Testing Integrations, 30 días). Sin aprobación, tope de 10 clientes nuevos por semana; cada cliente debe agregar un medio de pago en su cuenta de WhatsApp Business Platform.
   - **Borrador de App Review armado (2026-11-05):** solicitud con `whatsapp_business_management` y `whatsapp_business_messaging`, descripciones de uso corregidas (solo lo que hace la app). Guía de videos y cuestionario en `~/Documents/Atiéndeme la Pyme/app-review-whatsapp-2026-11.md`. Estado consultable con el conector Meta Developer Tools (`devtools_app_review`).
   - **Pendiente (Germán):** (a) grabar video A ("Conectar WhatsApp" con un número que NO sea +56 9 2205 3594) y video B (Dominga respondiendo); (b) subirlos y marcar las certificaciones; (c) revisar el cuestionario de tratamiento de datos (agregar Resend y Google como encargados); (d) si al enviar aparece "previous submission is in review", abrir caso en soporte de Meta; (e) completar el registro de proveedor de tecnología si el panel lo exige.
   - **Ya hecho:** config de Embedded Signup `1123645077314005` en `WHATSAPP_EMBEDDED_SIGNUP_CONFIG_ID` (flujo v4), renovación diaria de tokens (`refreshWhatsappTokens`), selector de cliente en el panel, `WHATSAPP_VERIFY_TOKEN` cargado, columna `cliente_id` en `whatsapp_connections` con FK a `clientes` y RLS activo (verificado en Supabase 2026-11-05), webhook `/webhook/whatsapp` recibiendo mensajes. Todo desplegado el 2026-11-05.
   - **Número propio +56 9 2205 3594 funcionando (2026-10-20):** WABA "Atiéndeme la pyme" (2499189710563916) suscrita a la app con un token del usuario del sistema "Employee" (sin caducidad) guardado en `WHATSAPP_ACCESS_TOKEN`; `whatsapp.js` lo usa como respaldo porque el número no está en `whatsapp_connections`. Dominga ya responde.
   - **Cobro de mensajes de servicio y fallos de entrega (2026-11-17):** desde el 2026-10-01 Meta cobra los mensajes de servicio sobre los 1.000 gratis al mes por número, y sin medio de pago en el WABA deja de entregarlos ([precios](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)). En Billing Hub (visto 2026-11-17) el portfolio no tiene método de pago y el WABA propio "Atiéndeme la pyme" (2499189710563916) tampoco: **agregarlo es tarea de Germán** (hoy el volumen es bajo, pero al pasar de 1.000 el bot se calla). Los WABA de clientes llevan su propio medio de pago (ver arriba). Desde esta versión, `lib/whatsappStatus.js` procesa los `statuses` del webhook: cuenta los mensajes de servicio por número y mes (KV, aproximado) y manda correo (`DRAFT_NOTIFICATION_EMAIL`) al llegar a 800, al primer mensaje cobrado y cuando un mensaje falla (una vez cada 6 h por error).
   - **Mensajes que no son texto (2026-11-17):** notas de voz, imágenes, videos, documentos y ubicaciones ya no se descartan en silencio: el bot responde con un aviso fijo (se identifica como IA, pide que escriban, una vez por minuto) y lo anota en la conversación. Nada de eso llega a Claude.
   - **Notas de voz de WhatsApp (2026-12-10, `lib/voiceNotes.js`):** decidido transcribirlas. Se bajan de Meta, se transcriben con Workers AI (`@cf/openai/whisper-large-v3-turbo`, binding `AI` en `wrangler.toml`, sin salir de Cloudflare) y se descarta el audio; Claude recibe el texto con el prefijo "[Nota de voz transcrita automáticamente]". Topes: 2 MB por audio y 20 por persona al día. Si no se puede (sin binding, audio largo, sin voz, error, dueño atendiendo) queda el aviso fijo de siempre. Política de privacidad actualizada (Cloudflare y notas de voz). **Falta probar con un audio real** (formato ogg/opus de WhatsApp contra Workers AI) y revisar el costo de Workers AI en el panel de Cloudflare. Instagram y Messenger: no incluido (los audios llegan como adjuntos); solo WhatsApp. En `npm run dev` el binding `AI` es remoto y puede generar costo.
   - **Pausa cuando el dueño responde en Instagram y Messenger (2026-12-10, `meta-webhook.js`):** un mensaje `is_echo` de la cuenta del negocio silencia a Dominga 12 h en esa conversación (igual que WhatsApp); el mensaje del cliente se guarda pero no se responde. Los mensajes del propio bot se descartan por `message_id` y por `app_id`. **Pendiente (Germán):** confirmar en el panel de Meta que el campo de echoes esté suscrito (Messenger: `message_echoes`; Instagram: por verificar). Mientras no lo esté, el código no hace nada.
   - **Días especiales de la agenda (2026-12-10):** `clientes.horario.excepciones` (`{"2026-12-25": [], "2026-12-24": [["10:00","14:00"]]}`, `[]` = cerrado) manda sobre el horario semanal; se edita en Panel → Sistema → Clientes → "Días especiales". Solo aplica a clientes con horario semanal.
   - **Coexistencia (número sin sacarlo de la app del celular):** el código ya está (botón "Ya uso la app WhatsApp Business", no llama a `/register` si `is_on_biz_app`; Dominga se calla 12 h tras un mensaje del dueño desde el celular, `lib/ownerActive.js`, y el mensaje del cliente igual se guarda). Para usarla: suscribir en Meta los campos de webhook `account_update`, `history`, `smb_app_state_sync` y `smb_message_echoes`, y confirmar que `smb_message_echoes` llega con el formato esperado. Opcional: sincronizar contactos/historial con `smb_app_data` dentro de 24 h.

**Landing:** decir "Tech Provider de Meta para WhatsApp Business" solo cuando Meta lo apruebe; nunca "oficial", "partner" ni el logo de Meta.

**Priority:** P1

### Operación y panel del cliente (2026-12-10)

- **Panel del cliente** `/panel/<token>` (solo lectura, `api/panel.js`): estadísticas de 14 días, borradores por aprobar, conversaciones de SUS cuentas y CSV de contactos (`/panel/<token>/leads.csv`). Token firmado con alcance `panel:` (distinto del de onboarding); el link está en Sistema → Clientes. Sin probar con datos reales todavía (falta una cuenta de cliente conectada).
- **Alertas y estado** (`lib/alerts.js`): `reportIncident` anota el fallo (KV, 30 últimos, 14 días), manda un correo por tipo cada hora y se ve en Panel → Sistema → Estado. Cubre: IA caída, borrador no entregado, token de Instagram/WhatsApp sin renovar, resumen semanal no enviado. Los detalles se limpian de tokens.
- **Falla de la IA:** la persona recibe `AI_FAILURE_REPLY` (honesto, sin "intenta de nuevo"), la conversación se marca derivada y llega el aviso de escalamiento. No pasa por aprobación manual.
- **Resumen semanal** (`lib/weeklySummary.js`, SQL `supabase/2026-12-10-resumen-semanal.sql`, **Germán debe correrlo**): los lunes en el cron diario, por cliente con la casilla prendida y correo. Una vez por semana (KV).
- **Simulador del bot** (Sistema → Clientes → "Probar el bot de este cliente", `POST /admin/clientes/probar`): conversa con el bot del cliente con su información guardada; no guarda, no envía y no usa la agenda. Límite 40 pruebas por hora.
- **No hecho a propósito:** seguimiento automático a quien no cerró hora (sin ver conversaciones reales no se puede distinguir quién ya reservó; molestar clientes es peor) y exportar a Google Sheets (requiere volver a autorizar la cuenta de Google con permiso de Sheets; mientras tanto, CSV).

### Plan Experto — voicebot es entregable bajo pedido, no corre por defecto

**What:** El Plan Experto ($449.990 + $179.990/mes) vende "llamadas y voicebot" — un asistente de voz que "contesta llamadas... con acento chileno neutro". No hay integración de voz/telefonía corriendo en este código (sin Twilio, sin API de voz activa).

**Why:** Aclarado con el fundador (2026-09-06): el voicebot ya fue probado y validado con ElevenLabs — la capacidad existe y es entregable si un cliente lo contrata. No se mantiene corriendo en producción por defecto para no pagar el costo de una integración sin cliente activo. No es una promesa vacía, es un modelo de "se activa/construye cuando se vende", igual que la implementación de los otros planes.

**Context:** Bajado de prioridad tras la aclaración; ya no se considera un riesgo de honestidad. Si en el futuro se decide dejarlo siempre activo (ej. demo en vivo en la landing), reevaluar esfuerzo.

**Effort:** —
**Priority:** P3
**Depends on:** None

### Integración con AgendaPro — no está construida, pero es fácil con el plan Pro

**What:** Los planes Recomendado y Experto mencionan "Google Calendar o Agenda Pro" como opciones de agenda. Solo Google Calendar está integrado en el código (`src/lib/google-calendar.js`); AgendaPro no tiene ninguna línea de código todavía.

**Why:** Aclarado con el fundador (2026-09-07): con la versión Pro de AgendaPro la integración es fácil de construir (a diferencia de Calendly, que se sacó del copy por no tener un camino claro de integración). Mismo criterio que el voicebot: no es una promesa vacía, se construye cuando un cliente lo pide.

**Context:** Se decidió NO sacar "Agenda Pro" del copy de precios, a diferencia de Calendly.

**Effort:** M (cuando un cliente lo pida)
**Priority:** P3
**Depends on:** Un cliente que la pida.

### Escalamiento real a humano en el chat en vivo

**What:** Se construyó el mecanismo de notificación por correo: `src/lib/escalation.js` detecta (a) cuando el visitante pide explícitamente hablar con una persona, o (b) cuando Dominga cae en su respuesta honesta de "no sé"/"te dejo anotado tu mensaje". `chat.js` guarda `escalated`/`escalation_reason` en `chat_sessions` (columnas nuevas en Supabase) y envía un correo real a `DRAFT_NOTIFICATION_EMAIL` (mismo buzón que ya recibe los borradores de correo entrante) con el mensaje del visitante, la respuesta de Dominga y un link a la conversación. El dashboard admin ahora muestra "Escalados a humano" y "Fuera de horario" (heurística sobre `updated_at`: fuera de L-V 9-19h Chile) como stats, más un badge "escalado" en la lista de conversaciones. Probado en vivo contra producción: sesión normal se guarda sin escalar, sesión con "quiero hablar con una persona" se marca `escalated=true` y dispara el correo.

**Why:** El copy de ventas prometía "transferencia a humano" sin que existiera. Ahora el "te dejo anotado tu mensaje" que dice el prompt de Dominga es cierto: German recibe un correo real cada vez que pasa.

**Context:** Bonus encontrado en el camino: `saveChatSession` en `chat.js` enviaba un campo `message_count` que no existe en el esquema de `chat_sessions` — Supabase rechazaba el insert desde el 2026-07-15 (commit `7c1ccd3`), así que **ninguna conversación del chat web se guardaba desde esa fecha** (WhatsApp/Instagram/ManyChat sí, porque usan otro código). Se corrigió en el mismo cambio. Sigue pendiente: WhatsApp como canal de notificación (se implementó solo email, que ya tenía la infraestructura lista).

**Effort:** M
**Priority:** P2 (hecho) — WhatsApp como canal adicional queda para más adelante si hace falta.
**Depends on:** ~~Piloto validado con compromiso de pago real~~ — ya no aplica, se hizo directamente.

### Reforzar seguridad del dashboard admin

**What:** Dos mejoras. (1) La comparación de la contraseña usaba `===`, vulnerable a timing attack — se reemplazó por comparación de tiempo constante (`src/lib/timingSafe.js`). (2) Se migró de Basic Auth con contraseña única a login por sesión propio: `POST /admin/login` valida la contraseña (mismo rate limiting de fuerza bruta de antes: 10 intentos/5min + ráfaga 3/5s por IP) y entrega una cookie HttpOnly+Secure+SameSite=Lax firmada con HMAC-SHA256 (`src/lib/adminSession.js`, secret `ADMIN_SESSION_SECRET`, expira sola a los 7 días, sin estado en el servidor). `GET /admin` sin cookie válida muestra un formulario de login en vez de la contraseña compartida; `POST /admin/logout` la invalida. Basic Auth quedó completamente descontinuado.

**Why:** Cierra el timing attack, y una cookie de sesión con expiración es más robusta que reenviar la misma contraseña en cada request para siempre (permite "cerrar sesión" de verdad, y limita la ventana si la cookie se filtra).

**Context:** Encontrado durante la revisión CEO del plan de validación (2026-08-26); ambas partes corregidas el 2026-09-06. Probado en vivo contra producción de punta a punta (login con password incorrecta, cookie válida generada con el secret real, endpoint de PageSpeed protegido, logout) sin necesitar la contraseña real del fundador. El secret de sesión se rotó después de las pruebas para invalidar la cookie usada en la verificación.

**Effort:** S (password) + M (sesión) — ambas hechas
**Priority:** P2 (hecho)
**Depends on:** None

### Cómo configurar un cliente nuevo (desde el panel, 2026-10-21)

1. Panel → Sistema → Clientes → "+ Nuevo cliente" con su nombre (lo demás puede esperar).
2. Abrir el cliente, copiar su **link de onboarding** (`atiendemelapyme.cl/onboarding/…`) y mandárselo. Ahí el cliente:
   responde el manual (marca, asistente, redes), conecta él mismo su Instagram o Página de Facebook, escribe su Gmail y
   comparte su Google Calendar con **gcorref@gmail.com** ("Hacer cambios en los eventos"), con ✅ cuando queda bien, y
   toca "Enviar". Llega un correo y sus respuestas quedan en el panel (y su Gmail en "Calendario" si estaba vacío).
   Con sus respuestas, más el texto de su sitio web (respuesta "¿Cuál es tu página web?") y la bio y publicaciones de su
   Instagram si ya lo conectó (`lib/siteScan.js`), Claude arma la información para el bot, el horario y la duración de
   cada hora (`lib/onboardingDraft.js`), solo en los campos que estaban vacíos. Las respuestas mandan sobre las fuentes.
3. Revisar ese borrador en el panel y corregir lo que haga falta. "Rellenar con las respuestas del onboarding" lo vuelve
   a generar en el formulario (no guarda hasta "Guardar cambios").
   (WhatsApp: cuando Meta apruebe Tech Provider. La tarjeta de WhatsApp en el panel ya tiene un selector para asignar el cliente a cada número sin ir a Supabase.)
4. Probar: escribirle al bot pidiendo hora y revisar que el evento aparece en su calendario.

**Probado** en producción por Instagram el 2026-10-21 con un cliente de prueba y el calendario de gcorref@gmail.com: consulta horas libres, botones, junta mensajes seguidos, "escribiendo…" y reserva. Cliente de prueba borrado después.

**Priority:** P1

## Marketing

### Perfil de Google Business: falta verificar (creado 2026-10-20)

**Estado:** perfil "Atiéndeme la Pyme" creado en la cuenta gcorref@gmail.com como negocio de área de servicio (Región Metropolitana, dirección oculta). Categoría: Empresa de software. Teléfono y WhatsApp: +56 9 2205 3594 (chat → https://wa.me/56922053594, responde Dominga). Sitio: https://atiendemelapyme.cl. **Pendiente la verificación por video** (no aparece en Google hasta verificar): business.google.com → el perfil → Verificar.

**Guion del video (una toma, 30-60 s, sin cortes):** 1) afuera, calle o número de la dirección ingresada; 2) adentro, computador con atiendemelapyme.cl y el panel /admin con sesión ya iniciada (sin mostrar contraseñas ni secretos; pasar rápido por las conversaciones); 3) factura, boleta o e-RUT de HIGH LIFE SpA.

**Después de verificar, completar:** categoría adicional "Diseñador de sitios web", horario, servicios, logo y esta descripción (Google no permite enlaces en ella):

> Atiéndeme la Pyme instala asistentes de inteligencia artificial para pymes chilenas. El asistente responde las consultas de tus clientes por WhatsApp, Instagram, Facebook y tu sitio web, y agenda horas en tu Google Calendar, también de noche y los fines de semana, cuando tu equipo no alcanza a contestar. Lo entrenamos con la información real de tu negocio (servicios, precios y horarios) y tú supervisas cada conversación desde un panel. Trabajamos con clínicas, centros médicos, veterinarias, centros estéticos, peluquerías, kinesiólogos, psicólogos y spas. Implementación en 1 a 3 semanas, sin conocimientos técnicos y sin contratos largos. Agenda una demo gratuita de 20 minutos.

**Priority:** P2


### Sección de testimonios/casos de éxito en la landing

**What:** Agregar una sección en la landing pública para mostrar resultados reales (ej. "recuperamos X ventas nocturnas para [cliente]") una vez que exista un caso validado.

**Why:** Hoy la landing no tiene ningún espacio para mostrar prueba social — si el piloto funciona, no hay dónde exhibirlo.

**Context:** Surgió durante la revisión CEO del plan de validación. Depende de tener un resultado real que mostrar (piloto en curso).

**Effort:** S
**Priority:** P3
**Depends on:** Resultado medible del piloto.

### Método de cobro integrado

**What:** Integrar un método de cobro real (Webpay, Flow, o similar) en vez de depender de transferencia manual.

**Why:** Hoy no hay ninguna pasarela de pago en el código — cualquier cobro (incluso el piloto simbólico) sería manual fuera de la app.

**Context:** Aceptable para un piloto único; no escala a más de un cliente pagando.

**Effort:** S
**Priority:** P3
**Depends on:** Más de un cliente pagando validado.

## Infraestructura

### Otros menores

- **Modelo de borradores de correo:** `src/lib/email-inbound.js` usa el modelo por defecto de `src/lib/anthropic.js` (`claude-sonnet-4-5-20250929`). Cambiarlo es decisión de costo/calidad.
- **Graph API de Meta en v27.0** (2026-11-05), definida solo en `src/lib/graphApi.js`. v21.0 se apagaba el
  21-ene-2027. Subirla de nuevo cuando Meta anuncie el retiro de v27 (revisar su changelog antes).
- **robots.txt administrado por Cloudflare:** bloquea bots de entrenamiento de IA (no los de búsqueda). Decidir si mantenerlo (se cambia en Cloudflare, no en el código).

## Completed

### Índice de horarios, PIN de WhatsApp y guardado atómico (hecho 2026-10-20)

SQL en `supabase/2026-10-20-guardado-atomico-pin-indice.sql`, aplicado en producción: índice único de horas en `scheduled_appointments`; `whatsapp_connections.two_step_pin` (se llena al registrar un número); función `append_chat_messages` (solo `service_role`) que agrega mensajes en una sola operación — la usan el chat web, WhatsApp/Instagram/Messenger y el chat en vivo, así que dos mensajes seguidos ya no se pisan.

### Pendientes de la revisión de código que esperaban al App Review (hecho 2026-10)

Firma `X-Hub-Signature-256` en el webhook de WhatsApp, PIN con `crypto.getRandomValues` y sessionId válido en el WebSocket (`c96b014`); el primer mensaje en WhatsApp/Instagram/Messenger va a Claude con divulgación de IA, "Desconectar" por POST (CSRF) y `/terminos` en "tú" (`7bf4c4c`, desplegado 2026-10-20). Secrets de ManyChat confirmados borrados del Worker.


### Pendientes no-Meta de la revisión de código (hecho 2026-09-14)

**What:** Se resolvió todo lo que no toca la integración con Meta:
- **Agenda sin doble reserva:** `checkAvailability` falla cerrado (503 si Supabase no responde), detecta choques con demos de 20 min, reserva la fila antes de crear el evento y la libera si Google Calendar falla. Rechaza fechas pasadas.
- **Correo de confirmación honesto:** el evento se crea con Google Meet (reintenta sin Meet si la cuenta no puede) y con `sendUpdates=all`, así que la invitación sí llega. Duración unificada en `DEMO_DURATION_MINUTES = 20`. El botón dice "Unirse a Google Meet" solo si el link es de Meet; si no, "Ver cita en Google Calendar".
- **Dominga deriva a hola@** (buzón público con Email Routing); la detección de escalamiento acepta hola@ y contacto@.
- **Chat web sin pérdida de historial:** `/api/chat` agrega el mensaje nuevo y la respuesta al historial guardado en vez de reemplazarlo. Antes, un visitante que recargaba la página borraba su conversación anterior y los mensajes del chat en vivo. `escalated` ya no se desmarca con el siguiente mensaje. El widget también guarda en su historial lo que el visitante escribe durante el chat en vivo.
- **Admin:** máximo 500 filas incrustadas por tabla, con los totales reales en las estadísticas.
- **Logs:** el cron de recordatorios ya no loguea nombre ni correo, y omite reservas provisionales (`pending:`).
- **Google Analytics:** se carga con la primera interacción o a los 6 s (antes bloqueaba ~300 ms el hilo principal en mobile). Desde 2026-11-02 solo se carga con consentimiento (`src/lib/consent.js`).
- **wrangler.toml:** se quitó el `[env.production]` vacío que generaba la advertencia en cada deploy.

**Why:** Pedido explícito de Germán: hacer todo lo que no implique cambios en Meta mientras la app está en revisión de Tech Provider.

**Effort:** M
**Priority:** P1 (hecho)
**Depends on:** None

### Chat en vivo: transferencia real a un humano en tiempo real

**What:** Además del correo de notificación (ver ítem de escalamiento más abajo), se construyó el traspaso real en tiempo real dentro del mismo widget del sitio. Un Durable Object (`src/durable-objects/ChatRoom.js`, uno por sesión de chat) relaya mensajes por WebSocket entre el visitante (`/ws/chat/:sessionId`) y el admin (`/ws/admin-chat/:sessionId`, protegido con la cookie de sesión). En el dashboard, cada conversación escalada tiene un botón "🔴 Tomar en vivo" que abre un panel flotante (igual al widget público) donde German escribe directo; el visitante ve "🟢 Alguien del equipo se unió al chat" y sus mensajes dejan de pasarle a Claude mientras dura la sesión en vivo. Al cerrar el panel, Dominga retoma sola. Toda la conversación (bot + mensajes en vivo) queda en la misma columna `messages` de Supabase, sin duplicar historial.

**Why:** El usuario preguntó explícitamente cómo lograr un traspaso en tiempo real (no solo una notificación asíncrona). Se evaluaron dos caminos (handoff a WhatsApp vs. chat en vivo in-page); se eligió chat en vivo.

**Context:** Requiere Durable Objects — se verificó primero que la cuenta de Cloudflare los soporta gratis usando el backend SQLite (`new_sqlite_classes`, no `new_classes`, que sí exige plan pagado). Probado de punta a punta contra producción real (login admin, WebSocket visitante + admin, relay en ambas direcciones, `human_joined`/`human_left`, persistencia en Supabase), verificado también visualmente en el dashboard. 4 tests nuevos para el relay del Durable Object (incluye un caso de "spoofing": un visitante no puede hacerse pasar por admin) + 3 para el gating de las rutas WebSocket.

**Effort:** L
**Priority:** — (pedido directo, fuera del TODOS original)
**Completed:** 2026-09-07

### Tests automatizados y CI

**What:** Se agregó una suite de 82 tests con `@cloudflare/vitest-pool-workers` (corren dentro del runtime real de Workers, no un mock de Node): validación completa de `validator.js`, redacción de secretos y manejo de errores en `errors.js`, rate limiting con el KV real de `wrangler.toml`, autenticación del admin (`checkAdminAuth`), la capa de validación de `/api/chat` y `/api/schedule` (sin mockear Anthropic/Supabase/Calendar — la validación corre antes de tocar cualquier servicio externo), y un smoke test de rutas estáticas (`/`, `/terminos`, `/privacidad`, `robots.txt`, `sitemap.xml`, 404, redirect www→apex, `/admin` sin auth). CI en GitHub Actions corre `npm test` en cada push/PR a `main`.

**Why:** El proyecto no tenía ningún test ni CI configurado — todo el despliegue era manual vía `wrangler deploy`. Encontrado durante la revisión CEO del plan de validación (2026-08-26).

**Effort:** M
**Priority:** P3
**Completed:** 2026-09-06

### Sacar "automática" de la promesa de transferencia a humano

**What:** Los planes Básico y Recomendado en la landing (`src/index.js`) decían "Transferencia automática a un humano cuando no puede resolver". Se cambió a "Transferencia a un humano cuando no puede resolver": el fundador sí puede transferir la conversación a una persona, pero de forma manual, no automática.

**Why:** El texto anterior prometía un mecanismo automático inexistente. Encontrado en la revisión de copy de la landing (2026-08-26), aclarado y corregido el 2026-09-06.

**Effort:** S
**Priority:** P1
**Completed:** 2026-09-06

### Arreglar número de WhatsApp placeholder en la landing

**What:** El link de WhatsApp en `src/index.js` (y en `src/lib/vertical-pages.js`) apuntaba a `wa.me/56900000000` — número placeholder, no funcionaba. Reemplazado por el número real del negocio (+56 9 2205 3594) en ambos archivos.

**Why:** Encontrado en QA en vivo del sitio (2026-08-26): un prospecto que hacía clic en "WhatsApp" no llegaba a nadie.

**Effort:** S
**Priority:** P0
**Completed:** 2026-09-04

- [x] Aprobación manual por cliente (2026-12-10): `clientes.aprobacion_manual` + `email_aprobacion`, tabla `borradores`
  (SQL `supabase/2026-12-10-aprobacion-manual.sql`, se corre a mano). El bot deja la respuesta como borrador, avisa por
  correo con link firmado `/aprobar/<token>` y, si nadie la aprueba, la envía el cron (`*/5 * * * *`) a los 25 min en
  día hábil o 1 h en fin de semana/festivo (hora de Chile). Festivos en `src/lib/holidays.js`: **agregar los del año
  siguiente cada diciembre** (hoy cubre hasta 2027).
