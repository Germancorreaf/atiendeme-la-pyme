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
<meta property="og:image" content="https://atiendemelapyme.cl/og-image.png?v=2">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-192.png">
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
<meta property="og:image" content="https://atiendemelapyme.cl/og-image.png?v=2">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-192.png">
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
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-192.png">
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
            if (pathname === '/og-image.png') {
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
