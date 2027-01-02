import { onRequestPost as chatPost, onRequestGet as chatGet } from './api/chat.js';
import { onRequestPost as schedulePost, onRequestGet as scheduleGet } from './api/schedule.js';
import { onRequestPost as whatsappPost, onRequestGet as whatsappGet } from './api/whatsapp.js';
import { onRequestPost as metaWebhookPost, onRequestGet as metaWebhookGet } from './api/meta-webhook.js';
import { onRequestGetConnect as metaConnectGet, onRequestGetCallback as metaCallbackGet, onRequestGetConnectFacebook as metaConnectFacebookGet, onRequestGetCallbackFacebook as metaCallbackFacebookGet, onRequestPostConnectFacebookConfirm as metaConnectFacebookConfirmPost, onRequestGetDeleteConnection as metaDeleteConnectionGet, onRequestGetInvite as metaInviteGet } from './api/meta-connect.js';
import { onRequestGetConnect as whatsappConnectGet, onRequestPostExchange as whatsappConnectExchangePost, onRequestGetDeleteConnection as whatsappDeleteConnectionGet, onRequestPostAssignCliente as whatsappAssignClientePost } from './api/whatsapp-connect.js';
import { onRequestGetAdmin, onRequestGetPagespeed, onRequestGetGoogleAccount, onRequestPostAdminLogin, onRequestPostAdminLogout, onRequestPostClienteSave, onRequestPostClienteDraft, onRequestPostClienteProbar } from './api/admin.js';
import { handleInboundEmail } from './lib/email-inbound.js';
import { processReminders } from './lib/reminder-cron.js';
import { sendClientReminders } from './lib/clientReminders.js';
import { onRequestGetStatsCsv } from './api/stats.js';
import { onRequestGetPanel, onRequestGetPanelLeads } from './api/panel.js';
import { onRequestGetDashboardScript, onRequestOptionsDashboard, onRequestPostDashboardLink, onRequestPostDashboardSession, onRequestPostDashboardLogout, onRequestGetDashboardData, onRequestPostDashboardReply, onRequestPostDashboardResume } from './api/dashboard.js';
import { onRequestGetWidgetScript, onRequestPostWidgetChat, onRequestOptionsWidget, onRequestGetWidgetMessages } from './api/widget.js';
import { sendWeeklySummaries } from './lib/weeklySummary.js';
import { processDueDrafts } from './lib/draftSender.js';
import { onRequestGetApprove, onRequestPostApprove } from './api/approve.js';
import { refreshInstagramTokens } from './lib/metaConnections.js';
import { refreshWhatsappTokens } from './lib/whatsappConnections.js';
import { onRequestGetOnboardingPersonal, onRequestGetOnboardingStatus, onRequestPostOnboardingSend } from './api/onboarding.js';
import { getVerticalPage, CONTENT_PAGE_SLUGS, renderDemoPage } from './lib/vertical-pages.js';
import { GUIA_PRECIOS_SLUG, renderGuiaPrecios } from './lib/guia-precios.js';
import { onRequestPostDemo } from './api/demo.js';
import { onRequestPostEmbudo } from './api/embudo.js';
import { PIXEL_IF_CONSENTED } from './lib/consent.js';
import { fillPrices } from './lib/pricing.js';
import { checkSessionAuth } from './lib/adminSession.js';
import { FAVICON_ICO_BASE64, ICON_192_PNG_BASE64 } from './lib/icons.js';
import { LOGO_SVG, LOGO_EMAIL_PNG_BASE64 } from './lib/logo.js';
import { buildSitemap } from './lib/sitemap.js';
import { THEME_CSS, PAGE_CSS, THEME_COLOR, CLASE_JS, VIDA_JS, siteHeader, siteFooter, MENU_JS, conIndice } from './lib/almacenTheme.js';
import { LANDING_TEMPLATE } from './lib/landing.js';

export { ChatRoom } from './durable-objects/ChatRoom.js';
export { MessageBuffer } from './durable-objects/MessageBuffer.js';
export { BookingLock } from './durable-objects/BookingLock.js';

// CSP de todas las páginas HTML públicas. Cloudflare inyecta su beacon de Web
// Analytics (static.cloudflareinsights.com); sin permitirlo, el navegador lo
// bloqueaba y dejaba un error en consola en cada visita.
const PUBLIC_CSP = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://static.cloudflareinsights.com https://*.clarity.ms",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: https:",
    "connect-src 'self' https://www.google-analytics.com https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://cloudflareinsights.com https://*.clarity.ms",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'"
].join('; ');

// Cabeceras comunes de las páginas HTML públicas.
function htmlHeaders(cacheControl, extra = {}) {
    return {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': cacheControl,
        'Content-Security-Policy': PUBLIC_CSP,
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
        'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
        'X-Frame-Options': 'DENY',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        ...extra
    };
}

function routeToChatRoom(env, sessionId, role, request) {
    const id = env.CHAT_ROOM.idFromName(sessionId);
    const stub = env.CHAT_ROOM.get(id);
    const roomUrl = new URL(request.url);
    roomUrl.searchParams.set('role', role);
    roomUrl.searchParams.set('sessionId', sessionId);
    return stub.fetch(new Request(roomUrl, request));
}

const TERMS_OF_SERVICE = `<!DOCTYPE html><html lang="es" class="quieto"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Términos y Condiciones — Atiéndeme la Pyme</title>
<meta name="description" content="Términos y condiciones del servicio de agentes de IA de Atiéndeme la Pyme: planes, precios, cancelación y normativa aplicable en Chile.">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="${THEME_COLOR}">
<link rel="canonical" href="https://atiendemelapyme.cl/terminos">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Atiéndeme la Pyme">
<meta property="og:title" content="Términos y Condiciones — Atiéndeme la Pyme">
<meta property="og:description" content="Términos y condiciones del servicio de agentes de IA de Atiéndeme la Pyme para pymes en Chile.">
<meta property="og:url" content="https://atiendemelapyme.cl/terminos">
<meta property="og:locale" content="es_LA">
<meta property="og:image" content="https://atiendemelapyme.cl/og-atiendeme-2027.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:image" content="https://atiendemelapyme.cl/og-atiendeme-2027.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico?v=3" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png?v=3"><link rel="apple-touch-icon" href="/icon-192.png?v=3">
${CLASE_JS}
<style>
${THEME_CSS}
${PAGE_CSS}
</style>
</head>
<body>
${siteHeader()}
<main id="contenido">
<section class="por corta"><div class="in"><div class="tx"><p class="migas">Última actualización: 20 de octubre de 2026</p><h1>Términos y condiciones</h1><p class="sub">Estas son las condiciones bajo las cuales Atiéndeme la Pyme presta sus servicios de agentes de inteligencia artificial a pequeñas y medianas empresas en Chile.</p></div></div></section>

  ${conIndice(`
    <div class="clause">
      <h2>Quiénes somos y aceptación</h2>
      <p>Atiéndeme la Pyme es un servicio de HIGH LIFE SpA, RUT 77.794.178-K ("nosotros", "el proveedor"), que ofrece agentes de inteligencia artificial (chat y voz) para automatizar la atención al cliente, ventas y agendamiento de citas de pequeñas y medianas empresas en Chile, a través de canales como sitio web, WhatsApp, Instagram, Facebook Messenger y correo electrónico. Al contratar nuestros servicios o usar este sitio, aceptas estos Términos y Condiciones. Si no estás de acuerdo, no uses el servicio.</p>
    </div>

    <div class="clause">
      <h2>Naturaleza del servicio</h2>
      <p>El servicio consiste en la configuración, entrenamiento e implementación de asistentes de inteligencia artificial que responden consultas, califican leads y agendan citas en nombre del cliente contratante ("el Cliente"), según el plan contratado. Las respuestas del asistente de IA se generan de forma automatizada y pueden requerir supervisión humana; no garantizamos exactitud absoluta en cada interacción.</p>
    </div>

    <div class="clause">
      <h2>Planes, precios y forma de pago</h2>
      <p>Los precios publicados en el sitio son en pesos chilenos (CLP), incluyen o excluyen IVA según se indique, y están sujetos a cambio sin previo aviso para nuevos contratos (no afectan contratos vigentes). El pago único cubre la configuración inicial; el cobro mensual cubre mantención, hosting y uso continuo de la plataforma. La falta de pago puede resultar en la suspensión del servicio, previo aviso al correo de contacto del Cliente.</p>
    </div>

    <div class="clause">
      <h2>Duración y término</h2>
      <p>El servicio no exige contratos de permanencia mínima forzosa. El Cliente puede solicitar la cancelación en cualquier momento, sin penalización, mediante comunicación escrita a hola@atiendemelapyme.cl. La cancelación aplica al ciclo de facturación siguiente al aviso; no se realizan devoluciones proporcionales de mensualidades ya facturadas, salvo que la ley chilena disponga lo contrario.</p>
    </div>

    <div class="clause">
      <h2>Obligaciones del cliente</h2>
      <p>El Cliente es responsable de: (a) entregar información veraz sobre su negocio para el entrenamiento del asistente; (b) contar con las cuentas y permisos necesarios en WhatsApp Business, Instagram, Facebook u otros canales que desee integrar; (c) supervisar razonablemente las interacciones automatizadas con sus propios clientes finales; y (d) cumplir con la normativa aplicable a su rubro (por ejemplo, si opera en salud, retail regulado u otros sectores con requisitos específicos).</p>
    </div>

    <div class="clause">
      <h2>Limitación de responsabilidad</h2>
      <p>El servicio se entrega "tal cual" ("as is"), sin garantías de disponibilidad ininterrumpida. No nos hacemos responsables por: (a) decisiones comerciales tomadas por el Cliente en base a las interacciones del asistente de IA; (b) pérdidas derivadas de fallas de terceros (WhatsApp, Meta, Google, proveedores de hosting o de modelos de IA); o (c) contenido generado por el asistente que se desvíe de la información proporcionada por el Cliente para su entrenamiento, en la medida permitida por la ley chilena. Nada en esta cláusula limita responsabilidades que, conforme a la Ley N.° 19.496 sobre Protección de los Derechos de los Consumidores, no puedan renunciarse anticipadamente.</p>
    </div>

    <div class="clause">
      <h2>Protección de datos personales</h2>
      <p>El tratamiento de datos personales de los usuarios finales que interactúan con los asistentes de IA se rige por nuestra <a href="/privacidad">Política de Privacidad</a>, elaborada conforme a la Ley N.° 19.628 sobre Protección de la Vida Privada y, en lo que corresponda según su entrada en vigencia, la Ley N.° 21.719 que Regula la Protección y el Tratamiento de los Datos Personales y crea la Agencia de Protección de Datos Personales. El Cliente, como responsable de los datos de sus propios clientes finales, debe asegurarse de contar con las bases de licitud correspondientes para el tratamiento de dichos datos a través de nuestros servicios.</p>
    </div>

    <div class="clause">
      <h2>Derechos del consumidor (Ley N.° 19.496)</h2>
      <p>Conforme a la Ley N.° 19.496 sobre Protección de los Derechos de los Consumidores, el Cliente tiene derecho a: (a) información veraz y oportuna sobre las condiciones del servicio; (b) no ser discriminado arbitrariamente por proveedores de bienes y servicios; (c) la reparación e indemnización adecuada por todos los daños materiales y morales en caso de incumplimiento; y (d) retracto y otros derechos que la ley establezca según corresponda a la modalidad de contratación. Ante cualquier controversia, el Cliente puede recurrir al Servicio Nacional del Consumidor (SERNAC).</p>
    </div>

    <div class="clause">
      <h2>Contratación electrónica y validez de comunicaciones</h2>
      <p>Las comunicaciones, aceptaciones y confirmaciones realizadas por correo electrónico o a través de nuestro sitio web tienen valor conforme a la Ley N.° 19.799 sobre Documentos Electrónicos, Firma Electrónica y Servicios de Certificación de dicha Firma, en lo que resulte aplicable a la naturaleza de este servicio.</p>
    </div>

    <div class="clause">
      <h2>Propiedad intelectual</h2>
      <p>El software, la plataforma, el diseño del sitio y la tecnología subyacente son de propiedad de Atiéndeme la Pyme o de sus licenciantes, y están protegidos conforme a la Ley N.° 17.336 sobre Propiedad Intelectual. La información y contenidos que el Cliente entrega para entrenar su asistente (textos, precios, horarios, marca) permanecen de propiedad del Cliente; el Cliente nos otorga una licencia limitada para usarlos únicamente con el fin de operar su asistente de IA.</p>
    </div>

    <div class="clause">
      <h2>Uso aceptable</h2>
      <p>El Cliente no debe utilizar el servicio para fines ilícitos, para difundir contenido que infrinja derechos de terceros, ni para actividades contrarias al orden público o las buenas costumbres. Nos reservamos el derecho de suspender el servicio ante un uso que incumpla esta cláusula, previa notificación cuando sea razonablemente posible.</p>
    </div>

    <div class="clause">
      <h2>Modificaciones a estos términos</h2>
      <p>Podemos actualizar estos Términos y Condiciones ocasionalmente. Los cambios sustanciales serán notificados a los Clientes activos por correo electrónico. La fecha de "Última actualización" refleja la versión vigente. El uso continuado del servicio tras una actualización constituye aceptación de los nuevos términos.</p>
    </div>

    <div class="clause">
      <h2>Ley aplicable y jurisdicción</h2>
      <p>Estos Términos y Condiciones se rigen por las leyes de la República de Chile. Cualquier controversia derivada de estos términos que no pueda resolverse de forma directa entre las partes, o a través de SERNAC en el caso de consumidores, será sometida a los tribunales ordinarios de justicia con asiento en Santiago de Chile, sin perjuicio de las normas de competencia que la ley establezca en favor del consumidor.</p>
    </div>

    <div class="clause">
      <h2>Contacto</h2>
      <p>Si tienes preguntas sobre estos Términos y Condiciones: <strong>hola@atiendemelapyme.cl</strong></p>
    </div>
`)}
<section class="sec duda"><div class="in"><h2>¿Dudas sobre estos términos?</h2><p class="lead">Escríbenos y te respondemos el mismo día.</p><div class="acc"><a class="btn" href="mailto:hola@atiendemelapyme.cl">hola@atiendemelapyme.cl</a></div></div></section>

</main>
${siteFooter()}
<script>
${MENU_JS}
</script>
${VIDA_JS}
${PIXEL_IF_CONSENTED}
</body></html>
`;

const NOT_FOUND_PAGE = `<!DOCTYPE html><html lang="es" class="quieto"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Página no encontrada — Atiéndeme la Pyme</title><meta name="robots" content="noindex, follow"><meta name="theme-color" content="${THEME_COLOR}">
${CLASE_JS}
<style>
${THEME_CSS}
.nf{min-height:100svh;display:grid;place-items:center;text-align:center;padding:52px 0 72px}
.nf>.in{display:block;min-height:0;padding-top:24px}
.nf .cifra{position:relative;display:flex;justify-content:center;align-items:center;font-size:min(40vw,46vh,400px);font-weight:700;letter-spacing:-.07em;line-height:.9;color:var(--ro)}
.nf .cifra img{height:1.12em;width:auto;margin:0 -.02em 0 .05em}
.js .nf .cifra img{animation:llega 1.2s var(--ease) backwards}
.nf h1{margin-top:clamp(20px,3vw,34px);font-size:clamp(34px,5vw,64px)}
.nf .sub{margin-inline:auto}.nf .acc{justify-content:center}
</style></head><body>
${siteHeader()}
<main id="contenido"><section class="por nf"><div class="in"><div class="cifra" role="img" aria-label="Error 404">4<img src="/landing/final.webp" width="800" height="1100" alt="">4</div><h1>Esta página no existe.</h1><p class="sub">Puede que el enlace esté roto o que la página se haya movido.</p><div class="acc"><a href="/" class="btn">Volver al inicio</a><a href="/demo" class="mas">Probar demo gratis<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></a></div></div></section></main>
${siteFooter()}
<script>${MENU_JS}</script>
${PIXEL_IF_CONSENTED}</body></html>`;

const PRIVACY_POLICY = `<!DOCTYPE html><html lang="es" class="quieto"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Política de Privacidad — Atiéndeme la Pyme</title>
<meta name="description" content="Política de privacidad de Atiéndeme la Pyme: qué datos recopilamos, cómo los usamos y tus derechos según la normativa chilena.">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="${THEME_COLOR}">
<link rel="canonical" href="https://atiendemelapyme.cl/privacidad">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Atiéndeme la Pyme">
<meta property="og:title" content="Política de Privacidad — Atiéndeme la Pyme">
<meta property="og:description" content="Política de privacidad de Atiéndeme la Pyme: qué datos recopilamos, cómo los usamos y tus derechos.">
<meta property="og:url" content="https://atiendemelapyme.cl/privacidad">
<meta property="og:locale" content="es_LA">
<meta property="og:image" content="https://atiendemelapyme.cl/og-atiendeme-2027.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:image" content="https://atiendemelapyme.cl/og-atiendeme-2027.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico?v=3" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png?v=3"><link rel="apple-touch-icon" href="/icon-192.png?v=3">
${CLASE_JS}
<style>
${THEME_CSS}
${PAGE_CSS}
</style>
</head>
<body>
${siteHeader()}
<main id="contenido">
<section class="por corta"><div class="in"><div class="tx"><p class="migas">Última actualización: 15 de diciembre de 2026</p><h1>Política de privacidad</h1><p class="sub">Qué datos recopilamos cuando interactúas con nuestros agentes de IA, para qué los usamos y cómo puedes ejercer tus derechos conforme a la normativa chilena.</p></div></div></section>

  ${conIndice(`
    <div class="clause">
      <h2>Quiénes somos</h2>
      <p>Atiéndeme la Pyme es un servicio de HIGH LIFE SpA, RUT 77.794.178-K ("nosotros"), responsable del tratamiento de los datos descritos en esta política, que ofrece agentes de inteligencia artificial para automatizar la atención al cliente de pequeñas y medianas empresas en Chile, a través de canales como WhatsApp, Instagram, Facebook Messenger y correo electrónico.</p>
    </div>

    <div class="clause">
      <h2>Qué datos recopilamos</h2>
      <p>Cuando un usuario interactúa con nuestro asistente de IA a través de Instagram, Facebook Messenger, WhatsApp o el chat de nuestro sitio web, podemos recopilar:</p>
      <ul>
        <li>Identificador de la cuenta de Instagram/Facebook/WhatsApp del usuario (ID de remitente)</li>
        <li>El contenido de los mensajes enviados a nuestro asistente</li>
        <li>Nombre de contacto y datos que el usuario decida entregar voluntariamente (ej. email, teléfono) para agendar una cita</li>
        <li>Marca de tiempo de la conversación</li>
      </ul>
      <p id="cookies">Además, cuando navegas por nuestro sitio web usamos herramientas de analítica (Google Analytics, Microsoft Clarity y Metricool) que registran datos de uso: páginas visitadas, clics, desplazamiento, tipo de dispositivo y ubicación aproximada. Microsoft Clarity genera mapas de calor y grabaciones de la sesión de navegación; el contenido del chat con nuestro asistente se enmascara y no queda en esas grabaciones. Estas herramientas solo se activan si las aceptas en el aviso de cookies, y puedes cambiar tu decisión cuando quieras con el enlace "Cookies" al pie de la página principal. Aparte, nuestro servidor cuenta cuántas veces al día se usa el chat y la demo y cuántas personas aceptan o rechazan las cookies: solo totales diarios, sin guardar quién fue ni dejar nada en tu navegador.</p>
      <p>Los asistentes no están diseñados para pedir contraseñas ni datos financieros. Si una persona escribe por su cuenta información de salud u otros datos sensibles en una conversación, esa información queda guardada junto con el resto del historial.</p>
    </div>

    <div class="clause">
      <h2>Para qué usamos los datos</h2>
      <ul>
        <li>Responder consultas sobre nuestros servicios de forma automatizada</li>
        <li>Calificar leads comerciales</li>
        <li>Agendar citas o demostraciones cuando el usuario lo solicita</li>
        <li>Mejorar la calidad de las respuestas de nuestro asistente</li>
      </ul>
    </div>

    <div class="clause">
      <h2>Con quién compartimos los datos</h2>
      <p>Para operar el servicio, utilizamos los siguientes proveedores externos:</p>
      <ul>
        <li><strong>Meta Platforms, Inc.</strong> (Instagram, Facebook Messenger y WhatsApp)</li>
        <li><strong>Anthropic</strong> (modelo Claude para IA)</li>
        <li><strong>Supabase</strong> (almacenamiento de conversación)</li>
        <li><strong>Cloudflare</strong> (infraestructura/hosting y transcripción de notas de voz de WhatsApp con Workers AI)</li>
        <li><strong>Google</strong> (Google Analytics, analítica del sitio web; y Google Calendar, donde se registran las citas que se agendan, con el nombre y el dato de contacto de quien agenda)</li>
        <li><strong>Microsoft</strong> (Clarity, mapas de calor y grabaciones de sesión del sitio web)</li>
        <li><strong>Metricool</strong> (estadísticas de visitas del sitio web, para medir el resultado de nuestras publicaciones en redes sociales)</li>
        <li><strong>Resend</strong> (envío de correos de aviso, confirmación y resumen)</li>
      </ul>
      <p>No vendemos ni compartimos datos personales con terceros para marketing ajeno.</p>
      <p>Cuando una persona escribe a un negocio que usa nuestro servicio, ese negocio puede ver la conversación en un panel de solo lectura, descargar los contactos y recibir por correo un resumen semanal de su actividad. Algunos negocios revisan las respuestas del asistente antes de que se envíen.</p>
    </div>

    <div class="clause">
      <h2>Almacenamiento y seguridad</h2>
      <p>Si nos envías una nota de voz por WhatsApp, la convertimos a texto para poder responderte. El audio se procesa en el momento y no se guarda: solo conservamos el texto transcrito, como parte de la conversación.</p>
      <p>Los proveedores indicados en la sección anterior tienen sus servidores fuera de Chile, por lo que los datos se transfieren al extranjero para poder prestar el servicio.</p>
      <p>Los datos de conversación se almacenan de forma segura en Supabase, con acceso restringido. Conservamos el historial mientras sea necesario para el propósito comercial, o hasta que el usuario solicite su eliminación.</p>
    </div>

    <div class="clause">
      <h2>Derechos del usuario (Ley N.° 19.628 de Chile)</h2>
      <p>De acuerdo con la Ley N.° 19.628 sobre Protección de la Vida Privada de Chile, el usuario tiene derecho a:</p>
      <ul>
        <li>Acceder a los datos personales</li>
        <li>Solicitar la rectificación de datos inexactos</li>
        <li>Solicitar la eliminación de sus datos ("derecho al olvido")</li>
        <li>Oponerse al tratamiento para fines específicos</li>
      </ul>
      <p>Para ejercer estos derechos: <a href="mailto:hola@atiendemelapyme.cl">hola@atiendemelapyme.cl</a></p>
    </div>

    <div class="clause">
      <h2>Retención de datos</h2>
      <p>Conservamos datos mientras la relación esté activa o según lo requiera la ley. El usuario puede solicitar eliminación anticipada en cualquier momento.</p>
    </div>

    <div class="clause">
      <h2>Menores de edad</h2>
      <p>Nuestros servicios están dirigidos a empresas y clientes adultos. No recopilamos intencionalmente datos de menores de 18 años.</p>
    </div>

    <div class="clause">
      <h2>Cambios a esta política</h2>
      <p>Podemos actualizar esta política ocasionalmente. La fecha de "Última actualización" refleja la versión vigente.</p>
      <p>La Ley N.° 21.719 sobre protección de datos personales entrará en vigencia el 15 de octubre de 2027. Revisaremos esta política para adecuarla a esa ley antes de esa fecha.</p>
    </div>

    <div class="clause">
      <h2>Contacto</h2>
      <p>Si tienes preguntas: <strong>hola@atiendemelapyme.cl</strong></p>
    </div>
`)}
<section class="sec duda"><div class="in"><h2>¿Dudas sobre tus datos?</h2><p class="lead">Para ejercer tus derechos o resolver una duda, escríbenos y te respondemos el mismo día.</p><div class="acc"><a class="btn" href="mailto:hola@atiendemelapyme.cl">hola@atiendemelapyme.cl</a></div></div></section>

</main>
${siteFooter()}
<script>
${MENU_JS}
</script>
${VIDA_JS}
${PIXEL_IF_CONSENTED}
</body></html>
`;


const OG_IMAGE_PNG_BASE64 = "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";


// Manual de onboarding para clientes nuevos (/onboarding). Página estática
// autocontenida: las respuestas viven solo en el navegador del cliente
// (localStorage), no se envían a ningún servidor. noindex.
const ONBOARDING_HTML = `<!DOCTYPE html><html lang="es" class="quieto"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Manual de Onboarding — Atiéndeme la Pyme</title>
<meta name="description" content="Manual de onboarding para clientes nuevos de Atiéndeme la Pyme.">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="${THEME_COLOR}">
<link rel="icon" href="/favicon.ico?v=3" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png?v=3"><link rel="apple-touch-icon" href="/icon-192.png?v=3">
${CLASE_JS}
<style>
${THEME_CSS}
${PAGE_CSS}
/* onboarding: pasos fijos a la izquierda y el formulario en una columna */
.ob-help{margin-top:26px;color:var(--cl)}
.ob-help a{color:#fff}
.ob .in{display:grid;grid-template-columns:236px minmax(0,680px);justify-content:space-between;gap:clamp(36px,6vw,88px);align-items:start}
.ob-lado{position:sticky;top:92px}
.ob-jump{display:grid;gap:4px}
.ob-jump button{display:flex;align-items:center;gap:14px;min-height:48px;padding:8px 16px 8px 10px;border:0;border-radius:99px;background:none;color:var(--gr);font-size:var(--t2);font-weight:500;letter-spacing:-.016em;text-align:left;cursor:pointer;transition:background-color .2s,color .2s}
.ob-jump button:hover{background:var(--fo);color:var(--az)}
.ob-jump i{display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:50%;background:var(--lu);color:var(--gr);font-size:var(--t2);font-style:normal;font-weight:600;transition:background-color .2s,color .2s}
.ob-jump button[aria-current="step"]{background:var(--fo);color:var(--az);font-weight:600}
.ob-jump button[aria-current="step"] i{background:var(--ro);color:#fff}
.ob-jump button.has-progress:not([aria-current]) i{background:var(--pa);color:var(--ro2)}
.ob-jump button.is-done:not([aria-current]) i{background:var(--az);color:#fff}
.step-progress{display:block;margin:26px 10px 0;font-size:var(--t2);color:var(--gr)}.step-progress .done{color:#1F7A45;font-weight:600}
.bar-track{display:block;height:6px;border-radius:9px;background:var(--lu);margin-bottom:12px;overflow:hidden}.bar-fill{display:block;height:100%;width:0;border-radius:9px;background:var(--ro);transition:width .5s var(--ease)}
.save-pill{display:inline-block;margin:10px 10px 0;font-size:var(--t2);font-weight:500;color:#1F7A45;opacity:0;transition:opacity .25s}.save-pill.show{opacity:1}
.js .block:not([hidden]){animation:asoma .55s var(--ease) backwards}
.block .num{display:none}.block h2{font-size:clamp(38px,5vw,60px)}
.block .intro{margin-top:16px;font-size:var(--tl);line-height:1.45;color:var(--gr)}
h3.sub{margin:60px 0 20px;font-size:var(--h3b)}
.field-group{margin-bottom:30px}.field-group .q{font-size:var(--t3);font-weight:600;letter-spacing:-.018em;line-height:1.35}.filled-dot{display:none}
.tag-ess{margin-left:6px;color:var(--ro);font-size:var(--t2);font-weight:500}
.hint{margin-top:4px;color:var(--gr);font-size:var(--t2);line-height:1.45}
.field-group input[type=text],.field-group textarea{display:block;width:100%;min-height:56px;margin-top:12px;padding:14px 18px;border:1px solid transparent;border-radius:16px;background:var(--fo);color:var(--az);font:400 var(--t2)/1.45 var(--texto);letter-spacing:-.012em;transition:background-color .2s,border-color .2s}
.field-group textarea{min-height:116px;resize:vertical}.field-group ::placeholder{color:#686870}
.field-group input[type=text]:hover,.field-group textarea:hover{border-color:var(--li)}
.field-group input[type=text]:focus,.field-group textarea:focus{outline:2px solid var(--ro);outline-offset:0;border-color:transparent;background:#fff}
.field-row{display:grid;grid-template-columns:1fr 1fr;gap:0 20px;align-items:end}
details.what{margin:14px 0 0}details.what summary{display:inline-flex;align-items:center;min-height:44px;list-style:none;cursor:pointer;color:var(--ro);font-size:var(--t2)}details.what summary::-webkit-details-marker{display:none}details.what summary:hover{text-decoration:underline;text-underline-offset:4px}details.what p,details.what ol{margin:4px 0 0;color:var(--gr);font-size:var(--t2);line-height:1.5}details.what ol{padding-left:22px;display:grid;gap:10px}
.chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}.chip{position:relative;display:flex;align-items:center;min-height:46px;padding:10px 20px;border-radius:99px;background:var(--fo);font-size:var(--t2);font-weight:500;cursor:pointer;transition:background-color .2s,color .2s}.chip:hover{background:var(--lu)}.chip input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}.chip:has(input:checked){background:var(--az);color:#fff}.chip:has(:focus-visible){outline:3px solid var(--ro);outline-offset:3px}
.checklist{display:grid;gap:10px}.checklist+.field-row,.checklist+.field-group{margin-top:34px}.check-item label{display:flex;gap:16px;align-items:flex-start;padding:18px 20px;border-radius:18px;background:var(--fo);cursor:pointer;transition:background-color .2s}.check-item label:hover{background:#EDEDF0}.check-item label:has(input:checked){background:var(--pa)}
.check-item input{appearance:none;-webkit-appearance:none;position:relative;flex:none;width:26px;height:26px;margin:0;border:1.5px solid #8A8A92;border-radius:8px;background:#fff;cursor:pointer;transition:background-color .2s,border-color .2s}.check-item input:checked{background:var(--ro);border-color:var(--ro)}.check-item input:checked::after{content:"";position:absolute;left:8px;top:4px;width:6px;height:11px;border:solid #fff;border-width:0 2.2px 2.2px 0;transform:rotate(45deg)}
.label-txt{padding-top:1px;font-size:var(--t2);font-weight:500;line-height:1.4}.sub-note{display:block;margin-top:4px;font-size:var(--t2);font-weight:400;color:var(--gr)}.check-item label:has(input:checked) .sub-note{color:var(--pt)}
.ob-rule{margin-top:36px;padding:22px 24px;border-radius:20px;background:var(--pa);color:var(--pt);font-size:var(--t2);line-height:1.5}.ob-rule b{color:var(--az);font-weight:600}
.note{margin-top:26px;color:var(--gr);font-size:var(--t2);line-height:1.5}.note:empty{display:none}
.table-scroll{margin-top:16px}table.matrix{width:100%;border-collapse:collapse;font-size:var(--t2)}table.matrix th{padding:0 0 10px;text-align:left;font-size:var(--t2);font-weight:500;color:var(--gr)}table.matrix td{padding:9px 12px 9px 0;border-top:1px solid var(--li)}table.matrix td:first-child{font-weight:500}table.matrix td:last-child{padding-right:0;width:38%}
table.matrix select,table.matrix input{width:100%;min-height:44px;padding:8px 14px;border:0;border-radius:12px;background:var(--fo);color:var(--az);font:400 var(--t2) var(--texto)}
.summary-grid{margin-top:36px}.summary-row{padding:20px 0;border-top:1px solid var(--li)}.summary-row:last-child{border-bottom:1px solid var(--li)}.summary-head{display:flex;justify-content:space-between;gap:16px;margin-bottom:12px}.summary-head .name{font-size:var(--t4);font-weight:600;letter-spacing:-.02em}.summary-head .stat{color:var(--gr);font-variant-numeric:tabular-nums}.summary-head .stat.done{color:#1F7A45}.summary-row .bar-track{margin:0}
.ob-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:22px}.ob-actions button,.ob-pie button{border:0;font:500 var(--t2)/1.2 var(--texto);letter-spacing:-.016em;cursor:pointer}.btn.cla{background:var(--fo);color:var(--az)}.btn.cla:hover{background:var(--lu);color:var(--az)}.ob button:disabled{opacity:.35;cursor:default;transform:none}
.export-out{display:none;width:100%;min-height:220px;margin-top:20px;padding:18px;border:1px solid var(--li);border-radius:16px;background:#fff;color:var(--az);font:400 var(--t2)/1.5 var(--texto)}
.steps{list-style:none;margin:0;padding:0;counter-reset:p}.steps li{counter-increment:p;display:flex;gap:18px;padding:18px 0;border-top:1px solid var(--li);line-height:1.45}.steps li::before{content:counter(p);font-weight:600;color:var(--ro)}.steps .n{display:none}
.ob-pie{display:flex;justify-content:space-between;gap:12px;margin-top:60px;padding-top:26px;border-top:1px solid var(--li)}.ob-pie .btn{min-height:52px;padding-inline:28px}
@media(max-width:834px){.ob .in{grid-template-columns:minmax(0,1fr);gap:36px}.ob{padding-top:0}.ob-lado{top:52px;z-index:20;margin-inline:-22px;padding:12px 22px 14px;background:#fff;border-bottom:1px solid var(--li)}.ob-jump{display:flex;gap:6px;overflow-x:auto;margin-inline:-22px;padding-inline:22px;scrollbar-width:none}.ob-jump button{flex:none;min-height:44px;font-size:var(--t2)}.step-progress{display:flex;align-items:center;gap:14px;margin:10px 0 0;font-size:var(--t1);white-space:nowrap}.step-progress .bar-track{flex:1;margin:0}.save-pill{position:absolute;right:22px;bottom:-34px;margin:0;padding:3px 12px;border-radius:99px;background:#fff;font-size:var(--t1)}.ob .block{scroll-margin-top:170px}}
@media(max-width:560px){.field-row{grid-template-columns:minmax(0,1fr)}.ob-actions .btn{width:100%}.ob-pie .btn{flex:1}table.matrix thead{display:none}table.matrix tr{display:grid;grid-template-columns:1fr 132px;gap:8px 12px;padding:14px 0;border-top:1px solid var(--li);align-items:center}table.matrix td{padding:0;border:0}table.matrix td:last-child{grid-column:1/-1;width:auto}}
</style>
</head>
<body>
${siteHeader()}
<main id="contenido">
<section class="por corta"><div class="in"><div class="tx"><p class="migas">Manual de onboarding, <span id="progressPill">Paso 1 de 5</span></p><h1>Cuéntanos cómo funciona tu negocio.</h1><p class="sub">Es lo que necesitamos para poner en marcha tu asistente. Vamos por partes y se guarda solo en tu navegador: puedes cerrar la página y volver cuando quieras.</p><p class="ob-help">¿Prefieres contárnoslo hablando? <a href="https://wa.me/56922053594?text=Hola%2C%20quiero%20llenar%20el%20manual%20de%20onboarding%20con%20ustedes" target="_blank" rel="noopener">Escríbenos por WhatsApp</a> y lo llenamos juntos.</p></div></div></section>
<section class="sec ob"><div class="in">
  <div class="ob-lado">
  <nav class="ob-jump" id="stepNav" aria-label="Pasos del manual">
    <button type="button" data-goto="0"><i>1</i>Accesos</button>
    <button type="button" data-goto="1"><i>2</i>Tu marca</button>
    <button type="button" data-goto="2"><i>3</i>Tu asistente</button>
    <button type="button" data-goto="3"><i>4</i>Redes</button>
    <button type="button" data-goto="4"><i>5</i>Enviar</button>
  </nav>
  <div class="step-progress"><span class="bar-track"><span class="bar-fill" id="stepBar"></span></span><span id="essentialHint"></span></div>
  <span class="save-pill" id="savePill">Guardado</span>
  </div>
  <div>
  <div class="ob-rule" style="margin:0 0 48px"><b>Nunca escribas contraseñas ni claves acá.</b> Para darnos acceso nos invitas desde tu propia cuenta o usamos un gestor de contraseñas compartido: te explicamos cómo en el paso 1.</div>

  <section class="block" id="s1" data-step data-section="Accesos y Credenciales">
    <span class="num">Paso 1 de 5</span>
    <h2>Accesos</h2>
    <p class="intro">Para trabajar en tu sitio necesitamos poder entrar a donde vive hoy. Si no sabes alguna respuesta, déjala en blanco: la vemos juntos.</p>

    <h3 class="sub">Tu dirección en internet</h3>
    <div class="field-group">
      <div class="q"><span class="filled-dot" data-dot="s1-dom"></span>¿Cuál es tu página web? <span class="tag-ess">esencial</span></div>
      <p class="hint">Escríbela como la busca la gente. Si todavía no tienes, escribe "no tengo".</p>
      <input type="text" data-id="s1-dom" data-essential placeholder="tuempresa.cl" aria-label="Tu página web">
    </div>
    <div class="field-group">
      <div class="q"><span class="filled-dot" data-dot="s1-registrar"></span>¿Quién te vendió esa dirección?</div>
      <p class="hint">La empresa donde la compraste o pagas su renovación cada año.</p>
      <input type="text" data-id="s1-registrar" placeholder="GoDaddy, NIC Chile, un conocido, no lo sé..." aria-label="Quién te vendió el dominio">
      <details class="what"><summary>¿Por qué preguntamos esto?</summary><p>Ahí se configura a qué servidor apunta tu dirección. Sin ese acceso, tu sitio nuevo no puede quedar publicado en tu dominio. No necesitas entender cómo funciona: solo dinos el nombre de la empresa.</p></details>
    </div>
    <div class="field-group">
      <div class="q"><span class="filled-dot" data-dot="s1-cms"></span>¿Con qué está hecho tu sitio actual?</div>
      <p class="hint">Si no sabes, pon el nombre de quien te lo hizo. Si no tienes sitio, escribe "no tengo".</p>
      <input type="text" data-id="s1-cms" placeholder="WordPress, Shopify, Wix, no lo sé..." aria-label="Con qué está hecho tu sitio actual">
    </div>

    <h3 class="sub">Cómo nos darás acceso</h3>
    <ul class="checklist">
      <li class="check-item"><label><input type="checkbox" data-id="s1-invite"><span class="label-txt">Los invito desde mi cuenta, como se invita a alguien a un documento<span class="sub-note">Es la forma que preferimos: así nunca compartes tu contraseña</span></span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s1-pwmanager"><span class="label-txt">Prefiero usar un gestor de contraseñas compartido<span class="sub-note">Tipo 1Password o Bitwarden. Si no usas ninguno, mejor la opción de arriba</span></span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s1-helpaccess"><span class="label-txt">No sé cómo dar acceso, necesito que me guíen</span></label></li>
    </ul>
    <div class="ob-rule"><b>Importante:</b> No escribas contraseñas ni claves en esta página bajo ningún motivo.</div>

    <h3 class="sub">Estadísticas de visitas</h3>
    <ul class="checklist">
      <li class="check-item"><label><input type="checkbox" data-id="s1-ga"><span class="label-txt">Ya mido las visitas de mi sitio y puedo darles acceso<span class="sub-note">Google Analytics o Search Console</span></span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s1-noanalytics"><span class="label-txt">No mido nada todavía, háganlo ustedes y déjenme como dueño</span></label></li>
    </ul>
  </section>

  <section class="block" id="s2" data-step data-section="Identidad Visual" hidden>
    <span class="num">Paso 2 de 5</span>
    <h2>Tu marca</h2>
    <p class="intro">Con esto armamos la cara de tu negocio: lo que ve un cliente cuando entra a tu sitio.</p>

    <h3 class="sub">Lo básico</h3>
    <div class="field-group">
      <div class="q"><span class="filled-dot" data-dot="s2-name"></span>¿Cómo se llama tu negocio? <span class="tag-ess">esencial</span></div>
      <input type="text" data-id="s2-name" data-essential placeholder="Nombre con el que te conocen" aria-label="Nombre del negocio">
    </div>
    <div class="field-group">
      <div class="q"><span class="filled-dot" data-dot="s2-desc"></span>¿Qué haces y para quién? <span class="tag-ess">esencial</span></div>
      <p class="hint">Como se lo explicarías a alguien en la fila del banco. Dos o tres líneas bastan.</p>
      <textarea data-id="s2-desc" data-essential placeholder="Ej: Hacemos tortas por encargo para cumpleaños en Ñuñoa; entregamos a domicilio en 48 horas." aria-label="Qué haces y para quién"></textarea>
    </div>
    <div class="field-group">
      <div class="q"><span class="filled-dot" data-dot="s2-products"></span>¿Qué vendes? <span class="tag-ess">esencial</span></div>
      <p class="hint">Tus productos o servicios principales, con precio si lo publicas. Con los 5 más pedidos basta para partir.</p>
      <textarea data-id="s2-products" data-essential placeholder="Ej: Torta de chocolate, 8 personas, $25.000" aria-label="Qué vendes"></textarea>
    </div>

    <h3 class="sub">Cómo te contactan</h3>
    <div class="field-row">
      <div class="field-group">
        <div class="q"><span class="filled-dot" data-dot="s2-phone"></span>Teléfono <span class="tag-ess">esencial</span></div>
        <input type="text" data-id="s2-phone" data-essential placeholder="+56 9 ..." aria-label="Teléfono de contacto">
      </div>
      <div class="field-group">
        <div class="q"><span class="filled-dot" data-dot="s2-email"></span>Correo <span class="tag-ess">esencial</span></div>
        <input type="text" data-id="s2-email" data-essential placeholder="contacto@tuempresa.cl" aria-label="Correo de contacto">
      </div>
    </div>
    <div class="field-row">
      <div class="field-group">
        <div class="q"><span class="filled-dot" data-dot="s2-address"></span>Dirección</div>
        <input type="text" data-id="s2-address" placeholder="Si atiendes en un local" aria-label="Dirección">
      </div>
      <div class="field-group">
        <div class="q"><span class="filled-dot" data-dot="s2-hours"></span>Horarios de atención</div>
        <input type="text" data-id="s2-hours" placeholder="Lun a vie, 9:00 a 18:00" aria-label="Horarios de atención">
      </div>
    </div>
    <div class="field-group">
      <div class="q"><span class="filled-dot" data-dot="s2-social"></span>Tus redes sociales</div>
      <input type="text" data-id="s2-social" placeholder="@tucuenta en Instagram, Facebook, TikTok..." aria-label="Redes sociales">
    </div>

    <h3 class="sub">Imágenes y colores</h3>
    <ul class="checklist">
      <li class="check-item"><label><input type="checkbox" data-id="s2-logo"><span class="label-txt">Tengo mi logo y se los voy a enviar<span class="sub-note">El archivo de mejor calidad que tengas; si solo tienes el de Instagram, sirve igual para empezar</span></span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s2-photos"><span class="label-txt">Tengo fotos de mi negocio y se las voy a enviar<span class="sub-note">Productos, local, equipo. Fotos reales de celular funcionan mejor que fotos de banco de imágenes</span></span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s2-nophotos"><span class="label-txt">No tengo fotos ni logo, quiero ver qué alternativas hay</span></label></li>
    </ul>
    <div class="field-row">
      <div class="field-group">
        <div class="q"><span class="filled-dot" data-dot="s2-colors"></span>Colores de tu marca</div>
        <p class="hint">Descríbelos no más: "azul como el de mi logo" sirve.</p>
        <input type="text" data-id="s2-colors" placeholder="Azul y blanco, o el código #1A73E8" aria-label="Colores de marca">
      </div>
      <div class="field-group">
        <div class="q"><span class="filled-dot" data-dot="s2-slogan"></span>Tu frase o eslogan</div>
        <input type="text" data-id="s2-slogan" placeholder="Si tienes una" aria-label="Eslogan">
      </div>
    </div>

    <h3 class="sub">Qué páginas quieres</h3>
    <p class="hint" style="margin-bottom:10px;">Si no sabes, deja "por definir": lo proponemos nosotros.</p>
    <div class="table-scroll">
      <table class="matrix">
        <thead><tr><th>Página</th><th>¿La quieres?</th><th>Notas</th></tr></thead>
        <tbody>
          <tr><td>Inicio</td><td><select data-id="pg-inicio" aria-label="¿Quieres página de Inicio?"><option>Sí</option></select></td><td><input type="text" data-id="pg-inicio-note" placeholder="—" aria-label="Notas sobre Inicio"></td></tr>
          <tr><td>Quiénes somos</td><td><select data-id="pg-nosotros" aria-label="¿Quieres página Quiénes somos?"><option>Sí</option><option selected>Por definir</option><option>No</option></select></td><td><input type="text" data-id="pg-nosotros-note" placeholder="—" aria-label="Notas sobre Quiénes somos"></td></tr>
          <tr><td>Productos o servicios</td><td><select data-id="pg-productos" aria-label="¿Quieres página de Productos?"><option>Sí</option><option selected>Por definir</option><option>No</option></select></td><td><input type="text" data-id="pg-productos-note" placeholder="—" aria-label="Notas sobre Productos"></td></tr>
          <tr><td>Precios</td><td><select data-id="pg-precios" aria-label="¿Quieres página de Precios?"><option>Sí</option><option selected>Por definir</option><option>No</option></select></td><td><input type="text" data-id="pg-precios-note" placeholder="—" aria-label="Notas sobre Precios"></td></tr>
          <tr><td>Contacto</td><td><select data-id="pg-contacto" aria-label="¿Quieres página de Contacto?"><option>Sí</option></select></td><td><input type="text" data-id="pg-contacto-note" placeholder="—" aria-label="Notas sobre Contacto"></td></tr>
          <tr><td>Preguntas frecuentes</td><td><select data-id="pg-faq" aria-label="¿Quieres página de Preguntas frecuentes?"><option>Sí</option><option selected>Por definir</option><option>No</option></select></td><td><input type="text" data-id="pg-faq-note" placeholder="—" aria-label="Notas sobre Preguntas frecuentes"></td></tr>
          <tr><td>Blog o noticias</td><td><select data-id="pg-blog" aria-label="¿Quieres Blog?"><option>Sí</option><option selected>Por definir</option><option>No</option></select></td><td><input type="text" data-id="pg-blog-note" placeholder="—" aria-label="Notas sobre Blog"></td></tr>
        </tbody>
      </table>
    </div>
    <p class="note">No necesitas escribir textos "bonitos": con ideas en bruto nosotros los ordenamos y pulimos.</p>
  </section>

  <section class="block" id="s3" data-step data-section="Agente de IA" hidden>
    <span class="num">Paso 3 de 5</span>
    <h2>Tu asistente</h2>
    <p class="intro">Acá decides cómo responde tu asistente y qué sabe de tu negocio. Es lo que más diferencia un buen asistente de uno genérico.</p>

    <h3 class="sub">Cómo habla</h3>
    <div class="field-group">
      <div class="q">Marca todo lo que calce con tu negocio</div>
      <ul class="chips">
        <li><label class="chip"><input type="checkbox" data-id="s3-t-cercano"><span>Cercano y simpático</span></label></li>
        <li><label class="chip"><input type="checkbox" data-id="s3-t-formal"><span>Formal y profesional</span></label></li>
        <li><label class="chip"><input type="checkbox" data-id="s3-t-directo"><span>Directo, sin rodeos</span></label></li>
        <li><label class="chip"><input type="checkbox" data-id="s3-t-emoji"><span>Puede usar emojis</span></label></li>
        <li><label class="chip"><input type="checkbox" data-id="s3-t-noemoji"><span>Nada de emojis</span></label></li>
        <li><label class="chip"><input type="checkbox" data-id="s3-t-tuteo"><span>De tú</span></label></li>
        <li><label class="chip"><input type="checkbox" data-id="s3-t-usted"><span>De usted</span></label></li>
      </ul>
    </div>
    <div class="field-row">
      <div class="field-group">
        <div class="q"><span class="filled-dot" data-dot="s3-botname"></span>¿Cómo quieres que se llame?</div>
        <p class="hint">Si no se te ocurre, lo proponemos nosotros.</p>
        <input type="text" data-id="s3-botname" placeholder="Ej: Dominga" aria-label="Nombre del asistente">
      </div>
      <div class="field-group">
        <div class="q"><span class="filled-dot" data-dot="s3-tone"></span>¿Algo más sobre cómo debe hablar?</div>
        <input type="text" data-id="s3-tone" placeholder="Palabras que usas o que prefieres evitar" aria-label="Detalles del tono">
      </div>
    </div>

    <h3 class="sub">Lo que más te preguntan</h3>
    <div class="field-group">
      <div class="q"><span class="filled-dot" data-dot="s3-faq"></span>Escribe las 3 preguntas que más te hacen, con tu respuesta <span class="tag-ess">esencial</span></div>
      <p class="hint">Tal como las responderías por WhatsApp. Si después quieres agregar más, mejor todavía.</p>
      <textarea data-id="s3-faq" data-essential placeholder="¿Hacen despacho? — Sí, a todo Santiago, $3.000&#10;¿Cuánto se demoran? — 48 horas desde que confirmas" style="min-height:120px;" aria-label="Preguntas frecuentes y sus respuestas"></textarea>
    </div>
    <div class="field-group">
      <div class="q"><span class="filled-dot" data-dot="s3-policies"></span>Tus reglas del negocio</div>
      <p class="hint">Formas de pago, despachos, devoluciones, garantías. Lo que el asistente necesita saber para no inventar.</p>
      <textarea data-id="s3-policies" placeholder="Ej: Aceptamos transferencia y débito. No hacemos devoluciones de productos personalizados." aria-label="Reglas del negocio"></textarea>
    </div>
    <div class="field-row">
      <div class="field-group">
        <div class="q"><span class="filled-dot" data-dot="s3-hours"></span>Horarios que debe informar</div>
        <input type="text" data-id="s3-hours" placeholder="Incluye feriados si atiendes" aria-label="Horarios que debe informar el asistente">
      </div>
      <div class="field-group">
        <div class="q"><span class="filled-dot" data-dot="s3-zones"></span>Dónde llegas con tu servicio</div>
        <input type="text" data-id="s3-zones" placeholder="Comunas, regiones, o todo Chile" aria-label="Zonas de cobertura">
      </div>
    </div>

    <h3 class="sub">Qué quieres que haga</h3>
    <ul class="checklist">
      <li class="check-item"><label><input type="checkbox" data-id="s3-uc1"><span class="label-txt">Responder las preguntas de siempre</span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s3-uc2"><span class="label-txt">Recomendar productos o servicios</span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s3-uc3"><span class="label-txt">Agendar horas o reservas</span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s3-uc4"><span class="label-txt">Tomar pedidos</span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s3-uc5"><span class="label-txt">Dar precios o cotizar</span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s3-uc6"><span class="label-txt">Pedir el contacto de quien escribe, para que tú lo sigas después</span></label></li>
    </ul>

    <h3 class="sub">Cuándo te pasa la conversación a ti</h3>
    <div class="field-group">
      <div class="q"><span class="filled-dot" data-dot="s3-escal"></span>¿En qué casos prefieres responder tú?</div>
      <p class="hint">Ej: reclamos, descuentos, pedidos grandes, cualquier cosa que no esté clara.</p>
      <textarea data-id="s3-escal" placeholder="Escribe aquí..." aria-label="Cuándo pasar la conversación a una persona"></textarea>
    </div>
    <div class="field-row">
      <div class="field-group">
        <div class="q"><span class="filled-dot" data-dot="s3-escalchannel"></span>¿Cómo te avisamos?</div>
        <input type="text" data-id="s3-escalchannel" placeholder="WhatsApp, correo..." aria-label="Cómo avisarte">
      </div>
      <div class="field-group">
        <div class="q"><span class="filled-dot" data-dot="s3-escalhours"></span>¿A qué horas hay alguien para responder?</div>
        <input type="text" data-id="s3-escalhours" placeholder="Ej: lun a vie, 9:00 a 19:00" aria-label="Horarios con alguien disponible">
      </div>
    </div>
    <div class="field-group">
      <div class="q"><span class="filled-dot" data-dot="s3-limits"></span>¿Qué NO debe decir nunca?</div>
      <p class="hint">Ej: no inventar descuentos, no prometer stock, no dar consejos médicos o legales.</p>
      <textarea data-id="s3-limits" placeholder="Escribe aquí..." aria-label="Qué no debe decir el asistente"></textarea>
    </div>

    <p class="note">Si tienes conversaciones reales con clientes por WhatsApp o Instagram, mándanos algunas (sin datos sensibles): es la mejor materia prima para que el asistente hable como tú.</p>
  </section>

  <section class="block" id="s4" data-step data-section="Redes Sociales" hidden>
    <span class="num">Paso 4 de 5</span>
    <h2>Tus redes</h2>
    <p class="intro" id="s4intro">Para que el asistente conteste los mensajes que te llegan por Instagram, Facebook y WhatsApp, conectamos tus cuentas de forma oficial. Este paso lo hacemos juntos en una llamada; acá solo queremos saber cómo estás parado.</p>

    <div data-personal hidden>
      <h3 class="sub">Conecta tu Instagram o Facebook</h3>
      <p class="hint">Tocas el botón, inicias sesión en Instagram o Facebook y aceptas. Se abre en otra pestaña; cuando termines, vuelve acá.</p>
      <div class="ob-actions">
        <a class="btn" data-connect="connect" target="_blank" rel="noopener">Conectar Instagram</a>
        <a class="btn cla" data-connect="connect-facebook" target="_blank" rel="noopener">Conectar Página de Facebook</a>
      </div>
      <p class="note" id="obCuentas" aria-live="polite"></p>

      <h3 class="sub">Tu agenda</h3>
      <div class="field-group">
        <div class="q"><span class="filled-dot" data-dot="s4-calendar"></span>¿Qué Gmail usas para tu Google Calendar?</div>
        <p class="hint">Solo si quieres que el asistente agende horas por ti. Si no usas Google Calendar, déjalo en blanco.</p>
        <input type="text" data-id="s4-calendar" placeholder="tunegocio@gmail.com" aria-label="Gmail de tu Google Calendar" autocomplete="email">
      </div>
      <details class="what" open><summary>Cómo compartir tu calendario (2 minutos)</summary>
        <ol>
          <li>Entra a calendar.google.com desde un computador, con ese Gmail.</li>
          <li>A la izquierda, en "Mis calendarios", pasa el mouse sobre tu calendario, toca los tres puntos y elige "Configuración y uso compartido".</li>
          <li>En "Compartir con personas o grupos específicos", toca "Agregar personas", escribe <b data-google>nuestra cuenta</b> y elige el permiso <b>Hacer cambios en los eventos</b>.</li>
          <li>Toca "Enviar". Vuelve acá y revisa que diga que está listo.</li>
        </ol>
      </details>
      <div class="ob-actions"><button type="button" class="btn cla" id="obCheck">Revisar mi calendario</button></div>
      <p class="note" id="obCalendario" aria-live="polite"></p>
    </div>

    <h3 class="sub">Instagram y Facebook</h3>
    <ul class="checklist">
      <li class="check-item"><label><input type="checkbox" data-id="s4-fbadmin"><span class="label-txt">Soy el dueño o administrador de mi página de Facebook</span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s4-igpro"><span class="label-txt">Mi Instagram es cuenta de empresa o creador<span class="sub-note">No es la cuenta personal. Se cambia gratis desde la app, en Configuración</span></span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s4-iglinked"><span class="label-txt">Mi Instagram está vinculado a mi página de Facebook</span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s4-nosenada"><span class="label-txt">No sé en qué estado están mis cuentas, revísenlo conmigo</span></label></li>
    </ul>
    <details class="what"><summary>¿Por qué me piden esto?</summary><p>Meta (la dueña de Instagram, Facebook y WhatsApp) solo deja que un asistente responda mensajes si la cuenta es de empresa y tú autorizas la conexión. Nosotros nunca te pedimos tu contraseña: tú aceptas desde tu propia cuenta y puedes desconectarnos cuando quieras.</p></details>

    <h3 class="sub">WhatsApp</h3>
    <div class="field-group">
      <div class="q"><span class="filled-dot" data-dot="s4-wanumber"></span>¿Qué número usarías para el asistente?</div>
      <p class="hint">Mejor uno distinto al personal. Puede ser un número nuevo o el del negocio.</p>
      <input type="text" data-id="s4-wanumber" placeholder="+56 9 ..." aria-label="Número para el asistente">
    </div>
    <ul class="checklist">
      <li class="check-item"><label><input type="checkbox" data-id="s4-waregistered"><span class="label-txt">Ese número ya tiene WhatsApp instalado hoy<span class="sub-note">Se puede usar igual, pero hay que liberarlo antes: te avisamos cómo</span></span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s4-waverify"><span class="label-txt">Puedo recibir el código de verificación en ese número</span></label></li>
    </ul>

    <div class="ob-rule"><b>Importante:</b> Meta ya aprobó a Atiéndeme la Pyme para conectar Instagram, Facebook y WhatsApp, así que no hay que esperar su revisión: tú solo autorizas desde tu cuenta. Lo que puede tardar un par de días es que Meta apruebe el nombre que mostrará tu número de WhatsApp.</div>
  </section>

  <section class="block" id="resumen" data-step hidden>
    <span class="num">Paso 5 de 5</span>
    <h2>Enviar</h2>
    <p class="intro">Esto es lo que llevas. Con lo esencial listo ya podemos empezar: el resto lo completamos en el camino.</p>
    <div class="summary-grid" id="summaryGrid"></div>

    <div data-personal hidden>
      <h3 class="sub">Envíanos tus respuestas</h3>
      <p class="note" style="margin-top:0;">Nos llegan directo, no tienes que copiar nada. Puedes volver a enviarlas si después completas algo más.</p>
      <div class="ob-actions"><button type="button" class="btn" id="obSend">Enviar a Atiéndeme la Pyme</button></div>
      <p class="note" id="obSent" aria-live="polite"></p>
    </div>

    <h3 class="sub" data-generic>Cómo nos lo envías</h3>
    <p class="note" style="margin-top:0;" data-generic>Tus respuestas están guardadas solo en este navegador, así que hay que enviárnoslas: presiona copiar y pégalas en un correo o WhatsApp.</p>
    <div class="ob-actions">
      <button class="btn" id="exportBtn">Copiar mis respuestas</button>
      <a class="btn cla" href="https://wa.me/56922053594?text=Hola%2C%20te%20env%C3%ADo%20mis%20respuestas%20del%20manual%20de%20onboarding%3A" target="_blank" rel="noopener">Abrir WhatsApp</a>
      <a class="btn cla" href="mailto:hola@atiendemelapyme.cl?subject=Manual%20de%20onboarding">Abrir correo</a>
    </div>
    <textarea class="export-out" id="exportOut" readonly aria-label="Respuestas para copiar"></textarea>

    <h3 class="sub">Qué pasa después</h3>
    <ol class="steps">
      <li><span class="n">01</span><span>Revisamos todo y te decimos si falta algo.</span></li>
      <li><span class="n">02</span><span>Entrenamos a tu asistente, lo instalamos en tu sitio y conectamos tus redes (y armamos tu página web, si la contrataste).</span></li>
      <li><span class="n">03</span><span>Te mostramos avances antes de publicar nada.</span></li>
      <li><span class="n">04</span><span>Coordinamos contigo la fecha de lanzamiento.</span></li>
    </ol>

    <p class="note">Si el computador es compartido, borra tus respuestas cuando ya nos las hayas enviado.</p>
    <div class="ob-actions"><button class="btn cla" id="resetBtn">Borrar mis respuestas</button></div>
  </section>

  <nav class="ob-pie" aria-label="Navegación entre pasos">
    <button type="button" class="btn cla" id="prevStep">Anterior</button>
    <button type="button" class="btn" id="nextStep">Siguiente</button>
  </nav>
  </div>
</div></section>
<section class="sec duda"><div class="in"><h2>¿Te trabaste en una pregunta?</h2><p class="lead">Escríbenos y la completamos juntos.</p><div class="acc"><a class="btn" href="https://wa.me/56922053594?text=Hola%2C%20tengo%20una%20duda%20con%20el%20manual%20de%20onboarding" target="_blank" rel="noopener">Preguntar por WhatsApp</a></div></div></section>

</main>
${siteFooter()}
<script>
${MENU_JS}
</script>
<script>
(function(){
  // Link personal (/onboarding/<token>, ver src/api/onboarding.js): respuestas por cliente.
  var P = window.__CLIENTE__ || null;
  var STORAGE_KEY = 'atp-onboarding-answers-v2' + (P ? '-' + P.id : '');
  var STEP_KEY = 'atp-onboarding-step' + (P ? '-' + P.id : '');

  var checkboxes = Array.prototype.slice.call(document.querySelectorAll('input[type=checkbox][data-id]'));
  var textFields = Array.prototype.slice.call(document.querySelectorAll('.field-group input[type=text], .field-group textarea'));
  var tableFields = Array.prototype.slice.call(document.querySelectorAll('table.matrix input[type=text], table.matrix select'));
  var steps = Array.prototype.slice.call(document.querySelectorAll('[data-step]'));
  var navButtons = Array.prototype.slice.call(document.querySelectorAll('#stepNav button'));
  var essentials = Array.prototype.slice.call(document.querySelectorAll('[data-essential]'));

  function loadState(){
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
    } catch(e) { return {}; }
  }
  var state = loadState();
  var savePillTimer = null;

  function saveState(){
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch(e) { return; }
    var pill = document.getElementById('savePill');
    pill.classList.add('show');
    clearTimeout(savePillTimer);
    savePillTimer = setTimeout(function(){ pill.classList.remove('show'); }, 1400);
  }

  // restaurar
  checkboxes.forEach(function(cb){ if (state[cb.getAttribute('data-id')]) cb.checked = true; });
  textFields.concat(tableFields).forEach(function(f){
    var v = state[f.getAttribute('data-id')];
    if (typeof v === 'string') f.value = v;
  });

  function updateDot(id){
    var dot = document.querySelector('.filled-dot[data-dot="' + id + '"]');
    if (!dot) return;
    var val = state[id];
    dot.classList.toggle('on', !!(val && String(val).trim().length));
  }

  checkboxes.forEach(function(cb){
    cb.addEventListener('change', function(){
      state[cb.getAttribute('data-id')] = cb.checked;
      saveState(); updateAll();
    });
  });
  textFields.forEach(function(f){
    f.addEventListener('input', function(){
      var id = f.getAttribute('data-id');
      state[id] = f.value;
      updateDot(id);
      saveState(); updateAll();
    });
  });
  tableFields.forEach(function(f){
    f.addEventListener(f.tagName === 'SELECT' ? 'change' : 'input', function(){
      state[f.getAttribute('data-id')] = f.value;
      saveState();
    });
  });

  // ---- pasos ----
  var current = 0;
  try {
    var savedStep = parseInt(localStorage.getItem(STEP_KEY), 10);
    if (savedStep >= 0 && savedStep < steps.length) current = savedStep;
  } catch(e) {}

  function sectionDone(sec){
    var boxes = Array.prototype.slice.call(sec.querySelectorAll('input[type=checkbox][data-id]'));
    var fields = Array.prototype.slice.call(sec.querySelectorAll('.field-group input[type=text], .field-group textarea'));
    var done = boxes.filter(function(b){ return b.checked; }).length +
               fields.filter(function(f){ return f.value.trim().length > 0; }).length;
    return { done: done, total: boxes.length + fields.length };
  }

  function goStep(i, scroll){
    current = Math.max(0, Math.min(i, steps.length - 1));
    steps.forEach(function(s, k){ s.hidden = k !== current; });
    navButtons.forEach(function(b, k){
      if (k === current) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    // En el celular los pasos van en una fila que se desliza: el actual queda a la vista.
    navButtons[current].parentNode.scrollTo({ left: navButtons[current].offsetLeft - 60, behavior: 'smooth' });
    document.getElementById('prevStep').disabled = current === 0;
    var next = document.getElementById('nextStep');
    next.disabled = current === steps.length - 1;
    next.textContent = current === steps.length - 2 ? 'Ir a enviar' : 'Siguiente';
    try { localStorage.setItem(STEP_KEY, String(current)); } catch(e) {}
    if (scroll) {
      var top = document.querySelector('.ob').getBoundingClientRect().top + window.scrollY + (innerWidth > 834 ? 20 : -52);
      window.scrollTo({ top: top, behavior: 'smooth' });
    }
    updateAll();
  }

  navButtons.forEach(function(b){ b.addEventListener('click', function(){ goStep(Number(b.dataset.goto), true); }); });
  document.getElementById('prevStep').addEventListener('click', function(){ goStep(current - 1, true); });
  document.getElementById('nextStep').addEventListener('click', function(){ goStep(current + 1, true); });

  function updateAll(){
    // marcas de avance en la navegación de pasos
    steps.forEach(function(sec, k){
      var btn = navButtons[k];
      if (!btn) return;
      if (sec.id === 'resumen') return;
      var s = sectionDone(sec);
      btn.classList.toggle('has-progress', s.done > 0);
      btn.classList.toggle('is-done', s.total > 0 && s.done === s.total);
    });

    // esenciales
    var filled = essentials.filter(function(f){ return f.value.trim().length > 0; }).length;
    document.getElementById('progressPill').textContent = 'Paso ' + (current + 1) + ' de ' + steps.length;
    var hint = document.getElementById('essentialHint');
    hint.textContent = filled === essentials.length
      ? 'Lo esencial está listo'
      : filled + ' de ' + essentials.length + ' esenciales';
    hint.classList.toggle('done', filled === essentials.length);
    document.getElementById('stepBar').style.width = Math.round(filled / essentials.length * 100) + '%';

    // resumen por sección
    var grid = document.getElementById('summaryGrid');
    grid.textContent = '';
    steps.forEach(function(sec){
      if (!sec.hasAttribute('data-section')) return;
      var s = sectionDone(sec);
      var pct = s.total ? Math.round(s.done / s.total * 100) : 0;
      var row = document.createElement('div');
      row.className = 'summary-row';
      var head = document.createElement('div');
      head.className = 'summary-head';
      var name = document.createElement('span');
      name.className = 'name';
      name.textContent = sec.querySelector('h2').textContent;
      var stat = document.createElement('span');
      stat.className = 'stat' + (s.done === s.total && s.total > 0 ? ' done' : '');
      stat.textContent = s.done + ' de ' + s.total;
      head.appendChild(name); head.appendChild(stat);
      var track = document.createElement('span');
      track.className = 'bar-track';
      var fill = document.createElement('span');
      fill.className = 'bar-fill';
      fill.style.width = pct + '%';
      track.appendChild(fill);
      row.appendChild(head); row.appendChild(track);
      grid.appendChild(row);
    });
  }

  textFields.forEach(function(f){ updateDot(f.getAttribute('data-id')); });
  goStep(current, false);

  document.getElementById('resetBtn').addEventListener('click', function(){
    if (!confirm('¿Borrar todas tus respuestas? Esto no se puede deshacer.')) return;
    checkboxes.forEach(function(cb){ cb.checked = false; });
    textFields.concat(tableFields).forEach(function(f){ f.value = ''; });
    state = {};
    try { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(STEP_KEY); } catch(e) {}
    var out = document.getElementById('exportOut');
    out.value = ''; out.style.display = 'none';
    textFields.forEach(function(f){ updateDot(f.getAttribute('data-id')); });
    goStep(0, true);
  });

  // ---- copiar respuestas ----
  function buildExportText(){
    var lines = ['MANUAL DE ONBOARDING — RESPUESTAS', 'Atiéndeme la Pyme', ''];
    steps.forEach(function(sec){
      if (!sec.hasAttribute('data-section')) return;
      lines.push('== ' + sec.querySelector('h2').textContent.toUpperCase() + ' ==');
      Array.prototype.slice.call(sec.querySelectorAll('.field-group')).forEach(function(g){
        var qEl = g.querySelector('.q');
        var input = g.querySelector('input[type=text], textarea');
        if (!qEl || !input) return;
        lines.push('- ' + qEl.textContent.replace('esencial', '').trim() + ': ' + (input.value.trim() || '(sin responder)'));
      });
      Array.prototype.slice.call(sec.querySelectorAll('.chip')).forEach(function(chip){
        var cb = chip.querySelector('input[type=checkbox]');
        if (cb && cb.checked) lines.push('- [x] ' + chip.textContent.trim());
      });
      Array.prototype.slice.call(sec.querySelectorAll('.check-item')).forEach(function(item){
        var cb = item.querySelector('input[type=checkbox]');
        var label = item.querySelector('.label-txt');
        var text = label ? (label.childNodes[0] ? label.childNodes[0].textContent.trim() : label.textContent.trim()) : '';
        lines.push('- [' + (cb.checked ? 'x' : ' ') + '] ' + text);
      });
      var rows = Array.prototype.slice.call(sec.querySelectorAll('table.matrix tbody tr'));
      rows.forEach(function(tr){
        var sel = tr.querySelector('select');
        var note = tr.querySelector('input[type=text]');
        if (!sel) return;
        lines.push('- Página ' + tr.cells[0].textContent.trim() + ': ' + sel.value + (note && note.value.trim() ? ' (' + note.value.trim() + ')' : ''));
      });
      lines.push('');
    });
    return lines.join('\\n');
  }

  document.getElementById('exportBtn').addEventListener('click', function(){
    var text = buildExportText();
    var out = document.getElementById('exportOut');
    out.value = text;
    out.style.display = 'block';
    var btn = document.getElementById('exportBtn');
    function done(ok){
      btn.textContent = ok ? 'Copiado. Pégalo en tu correo o WhatsApp' : 'Selecciona el texto de abajo y cópialo';
      setTimeout(function(){ btn.textContent = 'Copiar mis respuestas'; }, 2800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function(){ done(true); }, function(){
        out.select(); try { done(document.execCommand('copy')); } catch(e){ done(false); }
      });
    } else {
      out.select();
      try { done(document.execCommand('copy')); } catch(e){ done(false); }
    }
  });

  // ---- link personal: conectar cuentas, revisar calendario y enviar ----
  if (!P) return;
  var base = '/onboarding/' + encodeURIComponent(P.token);
  Array.prototype.slice.call(document.querySelectorAll('[data-personal]')).forEach(function(el){ el.hidden = false; });
  Array.prototype.slice.call(document.querySelectorAll('[data-generic]')).forEach(function(el){ el.hidden = true; });
  document.getElementById('s4intro').textContent = 'Para que el asistente de ' + P.nombre + ' conteste los mensajes de Instagram y Facebook, conecta tus cuentas acá mismo, de forma oficial: nadie más ve tu contraseña y puedes desconectarlas cuando quieras.';
  Array.prototype.slice.call(document.querySelectorAll('[data-connect]')).forEach(function(a){
    a.href = '/admin/meta/' + a.getAttribute('data-connect') + '?invite=' + encodeURIComponent(P.token);
  });
  if (P.google) Array.prototype.slice.call(document.querySelectorAll('[data-google]')).forEach(function(b){ b.textContent = P.google; });

  var CAL = {
    ok: 'Listo: tu calendario está compartido con el permiso correcto.',
    lectura: 'Está compartido, pero solo para ver. Cambia el permiso a "Hacer cambios en los eventos".',
    pendiente: 'Todavía no vemos tu calendario. Sigue los pasos de arriba y vuelve a revisar (a veces tarda un minuto).'
  };
  function refresh(){
    var cal = (state['s4-calendar'] || '').trim();
    fetch(base + '/estado' + (cal ? '?cal=' + encodeURIComponent(cal) : '')).then(function(r){ return r.json(); }).then(function(d){
      document.getElementById('obCuentas').textContent = d.cuentas && d.cuentas.length
        ? 'Conectado: ' + d.cuentas.join(', ')
        : 'Todavía no hay cuentas conectadas.';
      document.getElementById('obCalendario').textContent = d.calendario ? CAL[d.calendario] : (cal ? 'Revisa que el Gmail esté bien escrito.' : '');
      if (d.enviado) document.getElementById('obSent').textContent = 'Recibimos tus respuestas el ' + new Date(d.enviado).toLocaleString('es-CL') + '.';
    }).catch(function(){});
  }
  refresh();
  window.addEventListener('focus', refresh);
  document.getElementById('obCheck').addEventListener('click', refresh);

  document.getElementById('obSend').addEventListener('click', function(){
    var btn = this;
    var msg = document.getElementById('obSent');
    btn.disabled = true;
    msg.textContent = 'Enviando…';
    fetch(base + '/enviar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: buildExportText(), answers: state })
    }).then(function(r){ return r.json().then(function(d){ return { ok: r.ok, d: d }; }); }).then(function(x){
      msg.textContent = x.ok
        ? '¡Listo! Recibimos tus respuestas. Te escribimos si falta algo.'
        : (x.d.error || 'No se pudo enviar. Intenta de nuevo o escríbenos por WhatsApp.');
    }).catch(function(){
      msg.textContent = 'No se pudo enviar. Revisa tu conexión e intenta de nuevo.';
    }).then(function(){ btn.disabled = false; });
  });
})();
</script>

</body></html>`;

// /ws/ y /api/ son direcciones internas del chat (no páginas): Google encontró
// /ws/chat/ dentro del JavaScript de la portada y lo marcó como error 4xx (dic 2026).
const ROBOTS_TXT = `User-agent: *
Allow: /
Disallow: /ws/
Disallow: /api/

Sitemap: https://atiendemelapyme.cl/sitemap.xml
`;

// Páginas públicas del sitemap. Las fechas (lastmod) las calcula lib/sitemap.js
// según cambie el contenido de cada página: no se escriben a mano.
function sitemapPages() {
    return [
        { path: '/', html: LANDING_HTML, changefreq: 'weekly', priority: '1.0' },
        { path: '/demo', html: renderDemoPage(), changefreq: 'monthly', priority: '0.9' },
        ...CONTENT_PAGE_SLUGS.map((slug) => ({ path: `/${slug}`, html: getVerticalPage(slug), changefreq: 'monthly', priority: '0.8' })),
        { path: `/${GUIA_PRECIOS_SLUG}`, html: renderGuiaPrecios(), changefreq: 'monthly', priority: '0.8' },
        { path: '/privacidad', html: PRIVACY_POLICY, changefreq: 'yearly', priority: '0.3' },
        { path: '/terminos', html: TERMS_OF_SERVICE, changefreq: 'yearly', priority: '0.3' }
    ];
}

const LLMS_TXT = `# Atiéndeme la Pyme

> Agentes de inteligencia artificial que automatizan ventas, atención al cliente y agendamiento de citas para pequeñas y medianas empresas (pymes) en Chile, vía WhatsApp, Instagram, Facebook Messenger y correo (llamadas con voicebot a pedido en el Plan Experto). Implementación en 1 a 3 semanas, sin contratos largos.

## Servicios

- [Chatbots con IA para WhatsApp, Instagram y Facebook](https://atiendemelapyme.cl/#solucion): responde consultas, califica leads y agenda citas, también de noche y el fin de semana.
- [Probar la demo](https://atiendemelapyme.cl/demo): chat gratis, sin registro, con el asistente de un negocio de ejemplo de cada rubro (en la web o por WhatsApp).
- [Integración de calendario](https://atiendemelapyme.cl/#solucion): sincronización con Google Calendar, sin dobles reservas.
- [Canales conectados](https://atiendemelapyme.cl/#canales): WhatsApp, Instagram, Facebook, correo y calendario respondidos por un solo asistente.
- [Chatbot de WhatsApp con IA para pymes](https://atiendemelapyme.cl/chatbot-whatsapp-para-pymes): responde el WhatsApp del negocio, entiende notas de voz y agenda horas.
- [Agendar horas por WhatsApp con IA](https://atiendemelapyme.cl/agendar-horas-por-whatsapp): el asistente ofrece solo horas libres de Google Calendar y deja la reserva anotada.
- [Chatbot de Instagram con IA](https://atiendemelapyme.cl/chatbot-instagram-para-negocios): responde los mensajes directos de Instagram y agenda horas (no responde comentarios).
- [Atención fuera de horario con IA](https://atiendemelapyme.cl/atencion-fuera-de-horario): responde de noche, el fin de semana y mientras el negocio atiende.

## Por rubro

- [Chatbot con IA para clínicas dentales](https://atiendemelapyme.cl/chatbot-ia-para-clinicas-dentales)
- [Chatbot con IA para centros médicos](https://atiendemelapyme.cl/chatbot-ia-para-centros-medicos)
- [Chatbot con IA para centros estéticos](https://atiendemelapyme.cl/chatbot-ia-para-centros-esteticos)
- [Chatbot con IA para veterinarias](https://atiendemelapyme.cl/chatbot-ia-para-veterinarias)
- [Chatbot con IA para peluquerías y barberías](https://atiendemelapyme.cl/chatbot-ia-para-peluquerias-y-barberias)
- [Chatbot con IA para kinesiólogos](https://atiendemelapyme.cl/chatbot-ia-para-kinesiologos)
- [Chatbot con IA para psicólogos](https://atiendemelapyme.cl/chatbot-ia-para-psicologos)
- [Chatbot con IA para spa y masajes](https://atiendemelapyme.cl/chatbot-ia-para-spa-y-masajes)
- [Chatbot con IA para nutricionistas](https://atiendemelapyme.cl/chatbot-ia-para-nutricionistas)
- [Chatbot con IA para podólogos](https://atiendemelapyme.cl/chatbot-ia-para-podologos)
- [Chatbot con IA para fonoaudiólogos y terapeutas](https://atiendemelapyme.cl/chatbot-ia-para-fonoaudiologos-y-terapeutas)
- [Chatbot con IA para estudios de pilates y yoga](https://atiendemelapyme.cl/chatbot-ia-para-estudios-de-pilates-y-yoga)

## Precios

- [Planes y precios](https://atiendemelapyme.cl/#precios): desde un chatbot web básico hasta un chatbot IA experto con voicebot a pedido, con pago único más mensualidad.
- [Cuánto cuesta un chatbot de WhatsApp en Chile](https://atiendemelapyme.cl/cuanto-cuesta-un-chatbot-de-whatsapp): pago único, mensualidad, cobro de Meta por mensaje y ejemplo del primer año con IVA.

## Contacto

- [Agendar una llamada o escribir](https://atiendemelapyme.cl/#contacto): consulta gratuita por correo a hola@atiendemelapyme.cl.

## Optional

- [Política de privacidad](https://atiendemelapyme.cl/privacidad): tratamiento de datos conforme a la Ley N.° 19.628 de Chile.
- [Términos y condiciones](https://atiendemelapyme.cl/terminos): condiciones del servicio, precios, cancelación y ley aplicable en Chile.
`;

const HTML_CONTENT = LANDING_TEMPLATE;
// Los precios van como marcadores {{plan.campo}} (lib/pricing.js): se llenan una vez al cargar.
const LANDING_HTML = fillPrices(HTML_CONTENT);

let ogImageBytes;
let demoPageHtml;
let faviconBytes;
let logoEmailBytes;
let icon192Bytes;

export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        const pathname = url.pathname;
        try {
            // SEO: consolidar en el dominio apex (sin www). Google estaba indexando
            // la versión www como canónica pese al <link rel="canonical"> a apex;
            // este redirect 301 fuerza la consolidación en una sola URL.
            if (url.hostname === 'www.atiendemelapyme.cl') {
                url.hostname = 'atiendemelapyme.cl';
                return Response.redirect(url.toString(), 301);
            }
            // SEO: una sola URL por página pública (sin barra final ni /index.html).
            if (request.method === 'GET' || request.method === 'HEAD') {
                const bare = pathname.replace(/\/$/, '').slice(1);
                if (pathname === '/index.html') {
                    url.pathname = '/';
                    return Response.redirect(url.toString(), 301);
                }
                if (pathname.endsWith('/') && (bare === 'privacidad' || bare === 'terminos' || bare === 'demo' || bare === GUIA_PRECIOS_SLUG || CONTENT_PAGE_SLUGS.includes(bare))) {
                    url.pathname = '/' + bare;
                    return Response.redirect(url.toString(), 301);
                }
            }
            if (pathname === '/api/chat' && request.method === 'POST') {
                return await chatPost({ request, env, ctx });
            }
            // Demo pública con negocios de ejemplo (página /demo).
            if (pathname === '/api/demo' && request.method === 'POST') {
                return await onRequestPostDemo({ request, env, ctx });
            }
            // Decisión de cookies para el embudo propio (api/embudo.js).
            if (pathname === '/api/embudo' && request.method === 'POST') {
                return await onRequestPostEmbudo({ request, env });
            }
            // Chat web incrustable de cada cliente (api/widget.js).
            const widgetScriptMatch = pathname.match(/^\/widget\/([^/]+)\.js$/);
            if (widgetScriptMatch && request.method === 'GET') {
                return await onRequestGetWidgetScript({ request, env, token: decodeURIComponent(widgetScriptMatch[1]) });
            }
            const widgetMessagesMatch = pathname.match(/^\/api\/widget\/([^/]+)\/mensajes$/);
            if (widgetMessagesMatch && request.method === 'GET') {
                return await onRequestGetWidgetMessages({ request, env, token: decodeURIComponent(widgetMessagesMatch[1]) });
            }
            const widgetChatMatch = pathname.match(/^\/api\/widget\/([^/]+)\/chat$/);
            if (widgetChatMatch && request.method === 'OPTIONS') {
                return onRequestOptionsWidget();
            }
            if (widgetChatMatch && request.method === 'POST') {
                return await onRequestPostWidgetChat({ request, env, ctx, token: decodeURIComponent(widgetChatMatch[1]) });
            }
            if (pathname === '/api/chat' && request.method === 'GET') {
                return await chatGet({ request, env });
            }
            if (pathname === '/api/schedule' && request.method === 'POST') {
                return await schedulePost({ request, env, ctx });
            }
            if (pathname === '/api/schedule' && request.method === 'GET') {
                return await scheduleGet({ request, env });
            }
            if (pathname === '/webhook/whatsapp' && request.method === 'POST') {
                return await whatsappPost({ request, env, ctx });
            }
            if (pathname === '/webhook/whatsapp' && request.method === 'GET') {
                return await whatsappGet({ request, env });
            }
            if (pathname === '/webhook/meta' && request.method === 'POST') {
                return await metaWebhookPost({ request, env, ctx });
            }
            if (pathname === '/webhook/meta' && request.method === 'GET') {
                return await metaWebhookGet({ request, env });
            }
            // Panel del dueño incrustado en su propio sitio (api/dashboard.js).
            const dashScript = pathname.match(/^\/dashboard\/([^/]+)\.js$/);
            if (dashScript && request.method === 'GET') {
                return await onRequestGetDashboardScript({ request, env, token: decodeURIComponent(dashScript[1]) });
            }
            const dashApi = pathname.match(/^\/api\/dueno\/([^/]+)\/(enlace|sesion|salir|datos|responder|asistente)$/);
            if (dashApi) {
                const args = { request, env, ctx, token: decodeURIComponent(dashApi[1]) };
                const action = dashApi[2];
                if (request.method === 'OPTIONS') return await onRequestOptionsDashboard(args);
                if (action === 'enlace' && request.method === 'POST') return await onRequestPostDashboardLink(args);
                if (action === 'sesion' && request.method === 'POST') return await onRequestPostDashboardSession(args);
                if (action === 'salir' && request.method === 'POST') return await onRequestPostDashboardLogout(args);
                if (action === 'datos' && request.method === 'GET') return await onRequestGetDashboardData(args);
                if (action === 'responder' && request.method === 'POST') return await onRequestPostDashboardReply(args);
                if (action === 'asistente' && request.method === 'POST') return await onRequestPostDashboardResume(args);
            }
            if (/^\/panel\/[^/]+\/leads\.csv$/.test(pathname) && request.method === 'GET') {
                return await onRequestGetPanelLeads({ request, env });
            }
            if (/^\/panel\/[^/]+$/.test(pathname) && request.method === 'GET') {
                return await onRequestGetPanel({ request, env });
            }
            if (pathname === '/admin/estadisticas.csv' && request.method === 'GET') {
                return await onRequestGetStatsCsv({ request, env });
            }
            if (pathname === '/admin/clientes/probar' && request.method === 'POST') {
                return await onRequestPostClienteProbar({ request, env });
            }
            if (pathname === '/admin/clientes/borrador' && request.method === 'POST') {
                return await onRequestPostClienteDraft({ request, env });
            }
            if (pathname === '/admin/clientes/save' && request.method === 'POST') {
                return await onRequestPostClienteSave({ request, env });
            }
            if (pathname.startsWith('/aprobar/') && ['GET', 'POST'].includes(request.method)) {
                const token = decodeURIComponent(pathname.slice('/aprobar/'.length));
                return request.method === 'GET'
                    ? await onRequestGetApprove({ env, token })
                    : await onRequestPostApprove({ request, env, token });
            }
            if (pathname.startsWith('/conectar/') && request.method === 'GET') {
                return await metaInviteGet({ request, env });
            }
            if (pathname === '/admin/meta/connect' && request.method === 'GET') {
                return await metaConnectGet({ request, env });
            }
            if (pathname === '/admin/meta/callback' && request.method === 'GET') {
                return await metaCallbackGet({ request, env });
            }
            if (pathname === '/admin/meta/connect-facebook' && request.method === 'GET') {
                return await metaConnectFacebookGet({ request, env });
            }
            if (pathname === '/admin/meta/callback-facebook' && request.method === 'GET') {
                return await metaCallbackFacebookGet({ request, env });
            }
            if (pathname === '/admin/meta/connect-facebook/confirm' && request.method === 'POST') {
                return await metaConnectFacebookConfirmPost({ request, env });
            }
            if (pathname === '/admin/meta/connections/delete' && request.method === 'POST') {
                return await metaDeleteConnectionGet({ request, env });
            }
            if (pathname === '/admin/whatsapp/connect' && request.method === 'GET') {
                return await whatsappConnectGet({ request, env });
            }
            if (pathname === '/admin/whatsapp/connect/exchange' && request.method === 'POST') {
                return await whatsappConnectExchangePost({ request, env });
            }
            if (pathname === '/admin/whatsapp/connections/delete' && request.method === 'POST') {
                return await whatsappDeleteConnectionGet({ request, env });
            }
            if (pathname === '/admin/whatsapp/connections/assign-cliente' && request.method === 'POST') {
                return await whatsappAssignClientePost({ request, env });
            }
            if (pathname === '/privacidad' || pathname === '/privacidad/') {
                return new Response(PRIVACY_POLICY, {
                    status: 200,
                    headers: htmlHeaders('public, max-age=86400')
                });
            }
            if (pathname.startsWith('/onboarding/') && pathname.endsWith('/estado') && request.method === 'GET') {
                return await onRequestGetOnboardingStatus({ request, env });
            }
            if (pathname.startsWith('/onboarding/') && pathname.endsWith('/enviar') && request.method === 'POST') {
                return await onRequestPostOnboardingSend({ request, env });
            }
            if (/^\/onboarding\/[^/]+$/.test(pathname) && request.method === 'GET') {
                return await onRequestGetOnboardingPersonal({ request, env }, ONBOARDING_HTML);
            }
            if (pathname === '/onboarding' || pathname === '/onboarding/') {
                return new Response(ONBOARDING_HTML, {
                    status: 200,
                    headers: htmlHeaders('public, max-age=86400', { 'X-Robots-Tag': 'noindex, nofollow' })
                });
            }
            if (pathname === '/terminos' || pathname === '/terminos/') {
                return new Response(TERMS_OF_SERVICE, {
                    status: 200,
                    headers: htmlHeaders('public, max-age=86400')
                });
            }
            if (pathname === `/${GUIA_PRECIOS_SLUG}`) {
                return new Response(renderGuiaPrecios(), {
                    status: 200,
                    headers: htmlHeaders('public, max-age=86400')
                });
            }
            if (pathname === '/robots.txt') {
                return new Response(ROBOTS_TXT, {
                    status: 200,
                    headers: {
                        'Content-Type': 'text/plain; charset=utf-8',
                        'Cache-Control': 'public, max-age=86400'
                    }
                });
            }
            if (pathname === '/sitemap.xml') {
                return new Response(await buildSitemap(sitemapPages(), env.RATE_LIMIT_KV), {
                    status: 200,
                    headers: {
                        'Content-Type': 'application/xml; charset=utf-8',
                        'Cache-Control': 'public, max-age=86400'
                    }
                });
            }
            if (pathname === '/llms.txt') {
                return new Response(LLMS_TXT, {
                    status: 200,
                    headers: {
                        'Content-Type': 'text/plain; charset=utf-8',
                        'Cache-Control': 'public, max-age=86400'
                    }
                });
            }
            if (pathname === '/favicon.ico' || pathname === '/icon-192.png') {
                const isIco = pathname === '/favicon.ico';
                const bytes = isIco
                    ? (faviconBytes ??= Uint8Array.from(atob(FAVICON_ICO_BASE64), (c) => c.charCodeAt(0)))
                    : (icon192Bytes ??= Uint8Array.from(atob(ICON_192_PNG_BASE64), (c) => c.charCodeAt(0)));
                return new Response(bytes, {
                    status: 200,
                    headers: {
                        'Content-Type': isIco ? 'image/x-icon' : 'image/png',
                        'Cache-Control': 'public, max-age=604800'
                    }
                });
            }
            if (pathname === '/logo.svg') {
                return new Response(LOGO_SVG, {
                    status: 200,
                    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=604800' }
                });
            }
            if (pathname === '/logo-email.png') {
                logoEmailBytes ??= Uint8Array.from(atob(LOGO_EMAIL_PNG_BASE64), (c) => c.charCodeAt(0));
                return new Response(logoEmailBytes, {
                    status: 200,
                    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=604800' }
                });
            }
            if (pathname === '/og-image.png' || pathname === '/og-atiendeme-2027.png') {
                // Se decodifica una vez por instancia del Worker, no en cada request.
                ogImageBytes ??= Uint8Array.from(atob(OG_IMAGE_PNG_BASE64), (c) => c.charCodeAt(0));
                return new Response(ogImageBytes, {
                    status: 200,
                    headers: {
                        'Content-Type': 'image/png',
                        'Cache-Control': 'public, max-age=86400'
                    }
                });
            }
            if (pathname === '/' || pathname === '/index.html') {
                return new Response(LANDING_HTML, {
                    status: 200,
                    headers: htmlHeaders('public, max-age=300, stale-while-revalidate=600')
                });
            }
            if (pathname.startsWith('/ws/chat/')) {
                const sessionId = pathname.slice('/ws/chat/'.length);
                // Mismo formato que valida /api/chat (hex/guiones, 32-64): evita
                // crear salas arbitrarias del Durable Object con cualquier texto.
                if (!/^[a-f0-9-]{32,64}$/.test(sessionId)) {
                    return new Response('sessionId inválido', { status: 400 });
                }
                return await routeToChatRoom(env, sessionId, 'visitor', request);
            }
            if (pathname.startsWith('/ws/admin-chat/')) {
                if (!(await checkSessionAuth(request, env))) {
                    return new Response('No autorizado', { status: 401 });
                }
                const sessionId = pathname.slice('/ws/admin-chat/'.length);
                // Mismo formato que /ws/chat/ y /api/chat.
                if (!/^[a-f0-9-]{32,64}$/.test(sessionId)) {
                    return new Response('sessionId inválido', { status: 400 });
                }
                return await routeToChatRoom(env, sessionId, 'admin', request);
            }
            if (pathname === '/admin/login' && request.method === 'POST') {
                return await onRequestPostAdminLogin({ request, env });
            }
            if (pathname === '/admin/logout' && request.method === 'POST') {
                return await onRequestPostAdminLogout({ request, env });
            }
            if (pathname === '/admin' || pathname === '/admin/') {
                return await onRequestGetAdmin({ request, env });
            }
            if (pathname === '/api/admin/pagespeed' && request.method === 'GET') {
                return await onRequestGetPagespeed({ request, env });
            }
            if (pathname === '/api/admin/google-account' && request.method === 'GET') {
                return await onRequestGetGoogleAccount({ request, env });
            }
            if (pathname === '/demo') {
                return new Response(demoPageHtml ??= renderDemoPage(), {
                    status: 200,
                    headers: htmlHeaders('public, max-age=3600, stale-while-revalidate=600')
                });
            }
            const verticalSlug = pathname.replace(/^\/|\/$/g, '');
            const verticalPage = getVerticalPage(verticalSlug);
            if (verticalPage) {
                return new Response(verticalPage, {
                    status: 200,
                    headers: htmlHeaders('public, max-age=3600, stale-while-revalidate=600')
                });
            }
            return new Response(NOT_FOUND_PAGE, {
                status: 404,
                headers: htmlHeaders('public, max-age=300')
            });
        } catch (err) {
            // El detalle va solo al log: err.message puede describir secrets
            // faltantes o respuestas internas de otros servicios.
            console.error('Worker error:', err);
            return new Response(JSON.stringify({ error: 'Error interno del servidor' }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            });
        }
    },
    async scheduled(event, env, ctx) {
        // Cada 5 minutos: solo borradores de la aprobación manual.
        if (event.cron === '*/5 * * * *') {
            ctx.waitUntil(processDueDrafts(env));
            return;
        }
        ctx.waitUntil(processReminders(env));
        ctx.waitUntil(sendClientReminders(env));
        ctx.waitUntil(sendWeeklySummaries(env));
        ctx.waitUntil(refreshInstagramTokens(env));
        ctx.waitUntil(refreshWhatsappTokens(env));
    },
    async email(message, env, ctx) {
        ctx.waitUntil(handleInboundEmail(message, env, ctx));
    }
};
