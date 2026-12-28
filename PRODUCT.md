# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Dueño/a de una pyme en Chile con atención al cliente multicanal (sitio web, WhatsApp, Instagram) que pierde ventas o citas porque nadie responde fuera del horario laboral (noche, fin de semana, feriados). Decisión de compra individual, sin comité — el mismo dueño/a evalúa y contrata.

## Product Purpose

Automatizar la atención al cliente y el agendamiento de citas de una pyme mediante un asistente de IA (Dominga), entrenado con la información real de cada negocio (servicios, precios, horarios), para recuperar ventas y citas que hoy se pierden por falta de respuesta fuera de horario.

## Positioning

No es "otro chatbot IA 24/7" — esa es la categoría saturada en Chile (8+ competidores directos identificados con el mismo mensaje genérico). El posicionamiento validado es "recuperación de ventas/citas fuera de horario": un ángulo específico y medible, respaldado por un caso real (una empresa que paga a una persona específicamente para responder chats y aun así pierde ventas de noche), que ningún competidor identificado usa como mensaje principal.

## Operating Context

El chatbot opera en varios canales: sitio web, WhatsApp Cloud API directo (`src/api/whatsapp.js`), e Instagram/Messenger vía integración nativa directa con Meta (`src/api/meta-connect.js` + `src/api/meta-webhook.js`), que reemplaza a ManyChat (retirado del código, incluido el endpoint `/api/chat-manychat`) y está pendiente de probar de punta a punta con la cuenta real (ver TODOS.md). Agenda citas directo en Google Calendar, sin dobles reservas, y envía recordatorios automáticos un día antes (por correo si la persona lo dejó, y por WhatsApp a quien reservó por WhatsApp cuando el negocio tiene una plantilla aprobada por Meta, `clientes.whatsapp_recordatorio_plantilla`) (el copy de precios también menciona Agenda Pro como opción para el plan Pro del cliente, pero esa integración todavía no tiene código — ver TODOS.md). Un dashboard interno (protegido con login por sesión, cookie HMAC) permite revisar conversaciones, leads y agenda manualmente, y además tomar una conversación en vivo cuando el bot escala.

## Capabilities and Constraints

**Construido y funcionando:** chat con IA (Claude) en web/WhatsApp/Instagram entrenado con datos reales del negocio; agendamiento automático (Google Calendar); recordatorios de citas; calificación de leads; dashboard admin de conversaciones y agenda; rate limiting en los endpoints públicos; escalamiento real a humano en el chat — notificación por correo cuando el visitante pide hablar con una persona o Dominga no sabe responder, más traspaso en tiempo real (Durable Object + WebSocket) donde German puede tomar la conversación en vivo desde el dashboard.

**Vendido pero no construido:** voicebot/llamadas telefónicas (parte del Plan Experto, sin ninguna integración de voz/telefonía en el código todavía — ver TODOS.md); integración con Agenda Pro (mencionada en el copy de precios, sin código todavía — se construye si un cliente la pide).

**Venta desde la lista de productos (28-dic-2026, pedido de Germán):** el asistente de cada cliente ofrece solo los productos de su información, con precio, y manda el link de compra o pago del propio negocio si lo tiene; si no, pide producto, cantidad y nombre, y con la frase fija "Le aviso al equipo para que te contacte y cierre tu pedido" dispara el aviso al dueño (`escalation.js`, motivo `wants_to_buy`). Va en todos los planes. No manda fotos ni usa el catálogo nativo de WhatsApp todavía.

**No construido:** procesamiento de pagos o pedidos (ninguna pasarela integrada; cualquier cobro hoy es manual).

**Terminología:** "Dominga" es el nombre del asistente de IA del producto — el producto en sí se llama "Atiéndeme la Pyme".

## Brand Commitments

Nombre del producto: **Atiéndeme la Pyme**. Nombre del asistente de IA: **Dominga**. Voz confirmada (definida en el prompt del producto, `src/lib/dominga-prompt.js`; actualizada el 2026-10-20 a pedido de Germán): español de Chile, **ni coloquial ni formal** — cálida, clara y profesional, como la mejor recepcionista de una pyme chilena, para que ningún cliente se sienta incómodo. Sin modismos marcados ("al tiro", "cachai", "po") ni fórmulas rígidas ("estimado/a", "usted"). Trato de "tú". Como máximo 1 emoji por mensaje. Cero robótico.

**Prueba gratis (Germán, 2026-12-14/15):** existe una prueba de 14 días con una versión rápida del asistente, pero Germán la ofrece solo en conversación directa: no va en el sitio, en Dominga ni en las redes. Tampoco va nada de clientes fundadores (cupos, precio fundador). No existe garantía ni devolución.

## Evidence on Hand

A la fecha (2026-08-28): **cero clientes pagando confirmados.** Dos pilotos en curso, ninguno con compromiso de pago cerrado todavía:
- La empresa donde trabaja el fundador — evidencia real de dolor (empleado pagado para responder chats, pierde ventas nocturnas igual), sin compromiso comercial cerrado.
- "pizzaparty" — sitio construido aparte por el fundador; estado como cliente pagando de Atiéndeme la Pyme sin confirmar.

Ninguno de los dos debe presentarse como caso de éxito, testimonio o resultado medido en ningún trabajo futuro (landing, páginas de rubro, etc.) hasta que exista un compromiso de pago real. Ya se corrigió una instancia de esto: la sección "Funciona con" de la landing mostraba métricas inventadas ("+38% servicios", "+120 citas/mes") presentadas como resultados reales de clientes.

## Product Principles

1. **Nunca prometer una capacidad que no está construida.** Ya se corrigieron varias instancias de esto en el copy: "transferencia a humano", "consolidar la compra", estadísticas inventadas, prueba social falsa.
2. **Liderar el mensaje con "recuperación de ventas/citas fuera de horario"**, no con "IA 24/7" genérico — es el ángulo diferenciado y validado, no el que usa el resto de la categoría.
3. **No expandir alcance ni construir funcionalidad nueva antes de validar demanda real** (compromiso de pago concreto, no aprobación verbal).
4. **Entrenar el chatbot solo con información real del negocio del cliente** — nunca contenido genérico o inventado, ni para el producto en sí ni para el copy de venta.
