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
import { onRequestPostDemo } from './api/demo.js';
import { CONSENT_SNIPPET, PIXEL_IF_CONSENTED } from './lib/consent.js';
import { fillPrices } from './lib/pricing.js';
import { checkSessionAuth } from './lib/adminSession.js';
import { FAVICON_ICO_BASE64, ICON_192_PNG_BASE64 } from './lib/icons.js';
import { buildSitemap } from './lib/sitemap.js';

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

const TERMS_OF_SERVICE = `<!DOCTYPE html><html lang="es"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Términos y Condiciones — Atiéndeme la Pyme</title>
<meta name="description" content="Términos y condiciones del servicio de agentes de IA de Atiéndeme la Pyme: planes, precios, cancelación y normativa aplicable en Chile.">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#0A0A0A">
<link rel="canonical" href="https://atiendemelapyme.cl/terminos">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Atiéndeme la Pyme">
<meta property="og:title" content="Términos y Condiciones — Atiéndeme la Pyme">
<meta property="og:description" content="Términos y condiciones del servicio de agentes de IA de Atiéndeme la Pyme para pymes en Chile.">
<meta property="og:url" content="https://atiendemelapyme.cl/terminos">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Space+Grotesk:wght@700&display=swap" rel="stylesheet">
<style>
:root{--bg:#0A0A0A;--panel:#0F0F0F;--line:#242424;--line-hard:#EDEDE8;--text:#EDEDE8;--muted:#8A8A82;--muted2:#7D7D74;--accent:#E8A33D;--ok:#43D17C;--ink:#0A0A0A;--ease:cubic-bezier(0.23,1,0.32,1);}
*{box-sizing:border-box;border-radius:0 !important;}
html{scroll-behavior:smooth;scrollbar-color:var(--accent) var(--bg);}
body{margin:0;background:var(--bg);color:var(--text);font-family:'JetBrains Mono',ui-monospace,monospace;font-size:14px;line-height:1.6;-webkit-font-smoothing:antialiased;overflow-x:hidden;}
::selection{background:var(--accent);color:var(--ink);}
a{color:var(--text);text-decoration:none;transition:color 150ms var(--ease);}
a:hover{color:var(--accent);}
button{font-family:inherit;cursor:pointer;}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}
@media (prefers-reduced-motion: reduce){
  *,*::before,*::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}
}
@keyframes blink{0%,49%{opacity:1;}50%,100%{opacity:0;}}
.grid-bg{position:fixed;inset:0;z-index:0;pointer-events:none;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:64px 64px;opacity:.35;}
.wrap{max-width:1180px;margin:0 auto;position:relative;z-index:1;border-left:1px solid var(--line);border-right:1px solid var(--line);background:var(--bg);}
.label{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);}
.label b{color:var(--accent);font-weight:400;}

/* nav */
.nav-header{position:fixed;top:0;left:0;width:100%;z-index:50;display:flex;align-items:stretch;justify-content:space-between;background:var(--bg);border-bottom:2px solid var(--line-hard);}
.nav-logo{font-weight:800;font-size:13px;letter-spacing:.06em;text-transform:uppercase;padding:18px 20px;display:flex;align-items:center;gap:10px;}
.nav-logo .cursor{display:inline-block;width:9px;height:16px;background:var(--accent);animation:blink 1.1s steps(1) infinite;}
.nav-toggle{display:inline-flex;align-items:center;gap:10px;background:var(--bg);border:none;border-left:2px solid var(--line-hard);padding:0 26px;color:var(--text);font-weight:700;font-size:12px;letter-spacing:.14em;text-transform:uppercase;transition:background 150ms var(--ease),color 150ms var(--ease);}
.nav-toggle:hover{background:var(--accent);color:var(--ink);}
body.menu-open .nav-toggle{background:var(--text);color:var(--ink);}
.nav-toggle .bars{position:relative;width:14px;height:10px;flex:0 0 14px;}
.nav-toggle .bars span{position:absolute;left:0;width:100%;height:2px;background:currentColor;transition:transform 200ms var(--ease);}
.nav-toggle .bars span:nth-child(1){top:0;}
.nav-toggle .bars span:nth-child(2){bottom:0;}
body.menu-open .nav-toggle .bars span:nth-child(1){transform:translateY(4px) rotate(45deg);}
body.menu-open .nav-toggle .bars span:nth-child(2){transform:translateY(-4px) rotate(-45deg);}
.menu-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.7);opacity:0;pointer-events:none;transition:opacity 200ms var(--ease);z-index:39;}
body.menu-open .menu-overlay{opacity:1;pointer-events:auto;}
.menu-panel{position:fixed;top:0;right:0;height:100%;width:clamp(300px,36vw,420px);background:var(--bg);border-left:2px solid var(--line-hard);display:flex;flex-direction:column;padding:96px 32px 32px;overflow-y:auto;z-index:40;transform:translateX(105%);visibility:hidden;transition:transform 300ms var(--ease),visibility 0s linear 300ms;}
body.menu-open .menu-panel{transform:translateX(0);visibility:visible;transition:transform 300ms var(--ease),visibility 0s;}
.menu-list{list-style:none;margin:0 0 auto;padding:0;display:flex;flex-direction:column;counter-reset:mi;}
.menu-list li{counter-increment:mi;border-bottom:1px solid var(--line);}
.menu-list a{display:flex;align-items:baseline;gap:14px;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1.9rem;line-height:1.1;letter-spacing:-0.01em;text-transform:uppercase;padding:18px 2px;transition:color 150ms var(--ease),transform 150ms var(--ease);}
.menu-list a::before{content:'0' counter(mi);font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:400;color:var(--accent);}
.menu-list a:hover{color:var(--accent);transform:translateX(10px);}
.menu-socials{margin-top:2.5rem;padding-top:1.5rem;border-top:2px solid var(--line-hard);display:flex;flex-direction:column;gap:.75rem;}
.menu-socials-title{margin:0;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);}
.menu-socials-list{list-style:none;margin:0;padding:0;display:flex;gap:1.4rem;flex-wrap:wrap;}
.menu-socials-list a{font-size:13px;color:var(--muted);display:inline-block;padding:10px 4px;}
.menu-socials-list a:hover{color:var(--accent);}

/* hero */
.legal-hero{padding:150px 40px 60px;border-bottom:2px solid var(--line-hard);}
.sign-badge{display:inline-flex;align-items:center;gap:10px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--text);border:1px solid var(--accent);padding:8px 14px;background:var(--bg);box-shadow:4px 4px 0 var(--accent);}
.sign-badge .dot{width:8px;height:8px;background:var(--ok);animation:blink 1.4s steps(1) infinite;}
.legal-hero h1{margin:28px 0 0;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:clamp(32px,6vw,58px);line-height:1;letter-spacing:-0.02em;text-transform:uppercase;}
.legal-hero .sub{margin:20px 0 0;max-width:640px;font-size:14px;line-height:1.75;color:var(--muted);}

/* clauses */
.clause{padding:36px 40px;border-bottom:1px solid var(--line);position:relative;}
.clause .num{display:inline-block;font-size:11px;letter-spacing:.1em;color:var(--muted);border:1px solid var(--line-hard);padding:4px 10px;margin-bottom:14px;}
.clause h2{margin:0 0 14px;font-family:'Space Grotesk',sans-serif;font-size:19px;font-weight:700;letter-spacing:-0.01em;text-transform:uppercase;color:var(--accent);}
.clause p{margin:0 0 12px;font-size:13.5px;line-height:1.8;color:var(--muted);}
.clause p:last-child{margin-bottom:0;}
.clause p strong{color:var(--text);font-weight:700;}
.clause a{color:var(--accent);text-decoration:underline;text-underline-offset:2px;}
.clause ul{margin:0 0 12px 20px;padding:0;color:var(--muted);font-size:13.5px;line-height:1.8;}
.clause ul:last-child{margin-bottom:0;}
.clause ul li{margin-bottom:4px;}
.clause ul strong{color:var(--text);}

/* cta */
.legal-cta{padding:56px 40px;text-align:center;border-bottom:2px solid var(--line-hard);}
.legal-cta p{margin:0 0 24px;color:var(--muted);font-size:13.5px;}
.btn-primary{display:inline-block;background:var(--accent);color:var(--ink);font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:16px 30px;border:2px solid var(--accent);box-shadow:5px 5px 0 var(--line-hard);transition:transform 150ms var(--ease),box-shadow 150ms var(--ease);}
.btn-primary:hover{transform:translate(-2px,-2px);box-shadow:7px 7px 0 var(--line-hard);color:var(--ink);}

footer{padding:0;display:flex;flex-wrap:wrap;align-items:stretch;justify-content:space-between;font-size:11px;letter-spacing:.06em;color:var(--muted2);}
footer .cell{padding:20px 24px;display:flex;align-items:center;gap:8px;}
footer .cell .ok-dot{width:7px;height:7px;background:var(--ok);display:inline-block;animation:blink 1.4s steps(1) infinite;}
footer .links{display:flex;align-items:stretch;}
footer .links a{color:var(--muted2);padding:20px 20px;display:flex;align-items:center;border-left:1px solid var(--line);text-transform:uppercase;}
footer .links a:hover{color:var(--accent);background:var(--panel);}

@media (max-width:640px){
  .legal-hero{padding:120px 20px 40px;}
  .clause{padding:28px 20px;}
  .legal-cta{padding:40px 20px;}
  .menu-panel{width:min(calc(100vw - 16px),320px);padding:88px 20px 20px;}
  .menu-list a{font-size:1.4rem;}
}
</style>
</head>
<body>
<div class="grid-bg"></div>
<header class="nav-header">
  <div class="nav-logo"><svg class="brand-mark" width="26" height="26" viewBox="0 0 64 64" aria-hidden="true" focusable="false" style="flex-shrink:0"><rect width="64" height="64" fill="var(--bg)"/><text x="10" y="48" font-family="'Space Grotesk','Arial Black',sans-serif" font-weight="700" font-size="42" fill="var(--text)">a</text><rect x="40" y="16" width="13" height="34" fill="var(--accent)"/></svg>ATIÉNDEME_LA_PYME<span class="cursor"></span></div>
  <button class="nav-toggle" id="menuToggle" aria-label="Abrir menú" aria-expanded="false" aria-controls="menuPanel">
    <span class="bars"><span></span><span></span></span>
    Menú
  </button>
</header>
<div class="menu-overlay" id="menuOverlay"></div>
<nav class="menu-panel" id="menuPanel" aria-label="Navegación principal">
  <ul class="menu-list">
    <li><a href="/#solucion" class="menu-link">Solución</a></li>
    <li><a href="/#canales" class="menu-link">Canales</a></li>
    <li><a href="/#precios" class="menu-link">Precios</a></li>
    <li><a href="/#faq" class="menu-link">FAQ</a></li>
    <li><a href="/#contacto" class="menu-link">Agendar demo</a></li>
  </ul>
  <div class="menu-socials">
    <p class="menu-socials-title">Síguenos</p>
    <div class="menu-socials-list">
      <a href="https://instagram.com/atiendemelapyme" target="_blank" rel="noopener">Instagram</a>
      <a href="https://wa.me/56922053594" target="_blank" rel="noopener">WhatsApp</a>
      <a href="mailto:hola@atiendemelapyme.cl">Correo</a>
    </div>
  </div>
</nav>
<main class="wrap">

  <section class="legal-hero">
    <span class="sign-badge"><span class="dot"></span>Última actualización: 20 de octubre de 2026</span>
    <h1>Términos y condiciones</h1>
    <p class="sub">Estas son las condiciones bajo las cuales Atiéndeme la Pyme presta sus servicios de agentes de inteligencia artificial a pequeñas y medianas empresas en Chile.</p>
  </section>

  <section class="legal-body">

    <div class="clause">
      <span class="num">01</span>
      <h2>Quiénes somos y aceptación</h2>
      <p>Atiéndeme la Pyme es un servicio de HIGH LIFE SpA, RUT 77.794.178-K ("nosotros", "el proveedor"), que ofrece agentes de inteligencia artificial (chat y voz) para automatizar la atención al cliente, ventas y agendamiento de citas de pequeñas y medianas empresas en Chile, a través de canales como sitio web, WhatsApp, Instagram, Facebook Messenger y correo electrónico. Al contratar nuestros servicios o usar este sitio, aceptas estos Términos y Condiciones. Si no estás de acuerdo, no uses el servicio.</p>
    </div>

    <div class="clause">
      <span class="num">02</span>
      <h2>Naturaleza del servicio</h2>
      <p>El servicio consiste en la configuración, entrenamiento e implementación de asistentes de inteligencia artificial que responden consultas, califican leads y agendan citas en nombre del cliente contratante ("el Cliente"), según el plan contratado. Las respuestas del asistente de IA se generan de forma automatizada y pueden requerir supervisión humana; no garantizamos exactitud absoluta en cada interacción.</p>
    </div>

    <div class="clause">
      <span class="num">03</span>
      <h2>Planes, precios y forma de pago</h2>
      <p>Los precios publicados en el sitio son en pesos chilenos (CLP), incluyen o excluyen IVA según se indique, y están sujetos a cambio sin previo aviso para nuevos contratos (no afectan contratos vigentes). El pago único cubre la configuración inicial; el cobro mensual cubre mantención, hosting y uso continuo de la plataforma. La falta de pago puede resultar en la suspensión del servicio, previo aviso al correo de contacto del Cliente.</p>
    </div>

    <div class="clause">
      <span class="num">04</span>
      <h2>Duración y término</h2>
      <p>El servicio no exige contratos de permanencia mínima forzosa. El Cliente puede solicitar la cancelación en cualquier momento, sin penalización, mediante comunicación escrita a hola@atiendemelapyme.cl. La cancelación aplica al ciclo de facturación siguiente al aviso; no se realizan devoluciones proporcionales de mensualidades ya facturadas, salvo que la ley chilena disponga lo contrario.</p>
    </div>

    <div class="clause">
      <span class="num">05</span>
      <h2>Obligaciones del cliente</h2>
      <p>El Cliente es responsable de: (a) entregar información veraz sobre su negocio para el entrenamiento del asistente; (b) contar con las cuentas y permisos necesarios en WhatsApp Business, Instagram, Facebook u otros canales que desee integrar; (c) supervisar razonablemente las interacciones automatizadas con sus propios clientes finales; y (d) cumplir con la normativa aplicable a su rubro (por ejemplo, si opera en salud, retail regulado u otros sectores con requisitos específicos).</p>
    </div>

    <div class="clause">
      <span class="num">06</span>
      <h2>Limitación de responsabilidad</h2>
      <p>El servicio se entrega "tal cual" ("as is"), sin garantías de disponibilidad ininterrumpida. No nos hacemos responsables por: (a) decisiones comerciales tomadas por el Cliente en base a las interacciones del asistente de IA; (b) pérdidas derivadas de fallas de terceros (WhatsApp, Meta, Google, proveedores de hosting o de modelos de IA); o (c) contenido generado por el asistente que se desvíe de la información proporcionada por el Cliente para su entrenamiento, en la medida permitida por la ley chilena. Nada en esta cláusula limita responsabilidades que, conforme a la Ley N.° 19.496 sobre Protección de los Derechos de los Consumidores, no puedan renunciarse anticipadamente.</p>
    </div>

    <div class="clause">
      <span class="num">07</span>
      <h2>Protección de datos personales</h2>
      <p>El tratamiento de datos personales de los usuarios finales que interactúan con los asistentes de IA se rige por nuestra <a href="/privacidad">Política de Privacidad</a>, elaborada conforme a la Ley N.° 19.628 sobre Protección de la Vida Privada y, en lo que corresponda según su entrada en vigencia, la Ley N.° 21.719 que Regula la Protección y el Tratamiento de los Datos Personales y crea la Agencia de Protección de Datos Personales. El Cliente, como responsable de los datos de sus propios clientes finales, debe asegurarse de contar con las bases de licitud correspondientes para el tratamiento de dichos datos a través de nuestros servicios.</p>
    </div>

    <div class="clause">
      <span class="num">08</span>
      <h2>Derechos del consumidor (Ley N.° 19.496)</h2>
      <p>Conforme a la Ley N.° 19.496 sobre Protección de los Derechos de los Consumidores, el Cliente tiene derecho a: (a) información veraz y oportuna sobre las condiciones del servicio; (b) no ser discriminado arbitrariamente por proveedores de bienes y servicios; (c) la reparación e indemnización adecuada por todos los daños materiales y morales en caso de incumplimiento; y (d) retracto y otros derechos que la ley establezca según corresponda a la modalidad de contratación. Ante cualquier controversia, el Cliente puede recurrir al Servicio Nacional del Consumidor (SERNAC).</p>
    </div>

    <div class="clause">
      <span class="num">09</span>
      <h2>Contratación electrónica y validez de comunicaciones</h2>
      <p>Las comunicaciones, aceptaciones y confirmaciones realizadas por correo electrónico o a través de nuestro sitio web tienen valor conforme a la Ley N.° 19.799 sobre Documentos Electrónicos, Firma Electrónica y Servicios de Certificación de dicha Firma, en lo que resulte aplicable a la naturaleza de este servicio.</p>
    </div>

    <div class="clause">
      <span class="num">10</span>
      <h2>Propiedad intelectual</h2>
      <p>El software, la plataforma, el diseño del sitio y la tecnología subyacente son de propiedad de Atiéndeme la Pyme o de sus licenciantes, y están protegidos conforme a la Ley N.° 17.336 sobre Propiedad Intelectual. La información y contenidos que el Cliente entrega para entrenar su asistente (textos, precios, horarios, marca) permanecen de propiedad del Cliente; el Cliente nos otorga una licencia limitada para usarlos únicamente con el fin de operar su asistente de IA.</p>
    </div>

    <div class="clause">
      <span class="num">11</span>
      <h2>Uso aceptable</h2>
      <p>El Cliente no debe utilizar el servicio para fines ilícitos, para difundir contenido que infrinja derechos de terceros, ni para actividades contrarias al orden público o las buenas costumbres. Nos reservamos el derecho de suspender el servicio ante un uso que incumpla esta cláusula, previa notificación cuando sea razonablemente posible.</p>
    </div>

    <div class="clause">
      <span class="num">12</span>
      <h2>Modificaciones a estos términos</h2>
      <p>Podemos actualizar estos Términos y Condiciones ocasionalmente. Los cambios sustanciales serán notificados a los Clientes activos por correo electrónico. La fecha de "Última actualización" refleja la versión vigente. El uso continuado del servicio tras una actualización constituye aceptación de los nuevos términos.</p>
    </div>

    <div class="clause">
      <span class="num">13</span>
      <h2>Ley aplicable y jurisdicción</h2>
      <p>Estos Términos y Condiciones se rigen por las leyes de la República de Chile. Cualquier controversia derivada de estos términos que no pueda resolverse de forma directa entre las partes, o a través de SERNAC en el caso de consumidores, será sometida a los tribunales ordinarios de justicia con asiento en Santiago de Chile, sin perjuicio de las normas de competencia que la ley establezca en favor del consumidor.</p>
    </div>

    <div class="clause">
      <span class="num">14</span>
      <h2>Contacto</h2>
      <p>Si tienes preguntas sobre estos Términos y Condiciones: <strong>hola@atiendemelapyme.cl</strong></p>
    </div>

  </section>

  <section class="legal-cta">
    <p>¿Tienes dudas sobre estos términos? Escríbenos y te respondemos el mismo día.</p>
    <a href="mailto:hola@atiendemelapyme.cl" class="btn-primary">Escribir a hola@atiendemelapyme.cl</a>
  </section>

  <footer>
    <span class="cell"><span class="ok-dot"></span>SYS.OK — © 2026 ATIÉNDEME LA PYME · HIGH LIFE SPA · RUT 77.794.178-K</span>
    <div class="links">
      <a href="/terminos">Términos</a>
      <a href="/privacidad">Privacidad</a>
      <a href="mailto:hola@atiendemelapyme.cl">Contacto</a>
    </div>
  </footer>

</main>
<script>
const menuOverlay = document.getElementById('menuOverlay');
document.addEventListener('click', (e) => {
  if (e.target.closest('#menuToggle')) { document.body.classList.toggle('menu-open'); syncMenu(); return; }
  if (e.target === menuOverlay || e.target.closest('.menu-link')) { document.body.classList.remove('menu-open'); syncMenu(); }
});
function syncMenu(){ document.getElementById('menuToggle').setAttribute('aria-expanded', document.body.classList.contains('menu-open')); }
document.addEventListener('keydown', (e)=>{ if(e.key==='Escape' && document.body.classList.contains('menu-open')){ document.body.classList.remove('menu-open'); syncMenu(); } });
</script>
${PIXEL_IF_CONSENTED}
</body></html>
`;

const NOT_FOUND_PAGE = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Página no encontrada — Atiéndeme la Pyme</title><meta name="robots" content="noindex, follow"><style>:root{--bg:#0A0A0A;--text:#EDEDE8;--accent:#E8A33D;--muted:#8A8A82;--line-hard:#EDEDE8;}*{box-sizing:border-box;margin:0;padding:0;}@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}}body{background:var(--bg);color:var(--text);font-family:'JetBrains Mono',ui-monospace,monospace;line-height:1.6;min-height:100vh;display:flex;align-items:center;justify-content:center;}.container{max-width:560px;margin:0 auto;padding:40px 20px;text-align:center;}.code{font-family:'Space Grotesk',sans-serif;font-size:clamp(64px,14vw,120px);font-weight:700;letter-spacing:-0.03em;color:var(--accent);line-height:1;}.code .caret{display:inline-block;width:.5em;height:.75em;background:var(--accent);vertical-align:baseline;margin-left:4px;animation:blink 1s steps(1) infinite;}@keyframes blink{0%,49%{opacity:1;}50%,100%{opacity:0;}}h1{font-family:'Space Grotesk',sans-serif;font-size:clamp(20px,3vw,28px);font-weight:700;text-transform:uppercase;letter-spacing:-0.01em;margin-top:20px;}p{color:var(--muted);font-size:13.5px;margin-top:14px;line-height:1.8;}.btn-row{display:flex;gap:14px;justify-content:center;margin-top:32px;flex-wrap:wrap;}.btn-primary{display:inline-block;background:var(--accent);color:#0A0A0A;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:14px 26px;border:2px solid var(--accent);box-shadow:5px 5px 0 var(--line-hard);transition:transform 150ms ease,box-shadow 150ms ease;}.btn-primary:hover{transform:translate(-2px,-2px);box-shadow:7px 7px 0 var(--line-hard);}.btn-outline{display:inline-block;background:var(--bg);color:var(--text);font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:14px 26px;border:2px solid var(--line-hard);box-shadow:5px 5px 0 var(--accent);transition:transform 150ms ease,box-shadow 150ms ease,background 150ms ease,color 150ms ease;}.btn-outline:hover{transform:translate(-2px,-2px);box-shadow:7px 7px 0 var(--accent);background:var(--text);color:#0A0A0A;}.comment{color:#5C5C55;font-size:11px;letter-spacing:.14em;text-transform:uppercase;margin-top:36px;}.comment::before{content:'// ';}</style></head><body><div class="container"><div class="code">404<span class="caret"></span></div><h1>Esta página no existe</h1><p>La ruta que buscas no está disponible. Puede que el enlace esté roto o la página se haya movido.</p><div class="btn-row"><a href="/" class="btn-primary">Volver al inicio</a><a href="/#contacto" class="btn-outline">Agendar demo</a></div><div class="comment">error: ruta no encontrada</div></div>${PIXEL_IF_CONSENTED}</body></html>`;

const PRIVACY_POLICY = `<!DOCTYPE html><html lang="es"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Política de Privacidad — Atiéndeme la Pyme</title>
<meta name="description" content="Política de privacidad de Atiéndeme la Pyme: qué datos recopilamos, cómo los usamos y tus derechos según la normativa chilena.">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#0A0A0A">
<link rel="canonical" href="https://atiendemelapyme.cl/privacidad">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Atiéndeme la Pyme">
<meta property="og:title" content="Política de Privacidad — Atiéndeme la Pyme">
<meta property="og:description" content="Política de privacidad de Atiéndeme la Pyme: qué datos recopilamos, cómo los usamos y tus derechos.">
<meta property="og:url" content="https://atiendemelapyme.cl/privacidad">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Space+Grotesk:wght@700&display=swap" rel="stylesheet">
<style>
:root{--bg:#0A0A0A;--panel:#0F0F0F;--line:#242424;--line-hard:#EDEDE8;--text:#EDEDE8;--muted:#8A8A82;--muted2:#7D7D74;--accent:#E8A33D;--ok:#43D17C;--ink:#0A0A0A;--ease:cubic-bezier(0.23,1,0.32,1);}
*{box-sizing:border-box;border-radius:0 !important;}
html{scroll-behavior:smooth;scrollbar-color:var(--accent) var(--bg);}
body{margin:0;background:var(--bg);color:var(--text);font-family:'JetBrains Mono',ui-monospace,monospace;font-size:14px;line-height:1.6;-webkit-font-smoothing:antialiased;overflow-x:hidden;}
::selection{background:var(--accent);color:var(--ink);}
a{color:var(--text);text-decoration:none;transition:color 150ms var(--ease);}
a:hover{color:var(--accent);}
button{font-family:inherit;cursor:pointer;}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}
@media (prefers-reduced-motion: reduce){
  *,*::before,*::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}
}
@keyframes blink{0%,49%{opacity:1;}50%,100%{opacity:0;}}
.grid-bg{position:fixed;inset:0;z-index:0;pointer-events:none;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:64px 64px;opacity:.35;}
.wrap{max-width:1180px;margin:0 auto;position:relative;z-index:1;border-left:1px solid var(--line);border-right:1px solid var(--line);background:var(--bg);}
.label{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);}
.label b{color:var(--accent);font-weight:400;}

/* nav */
.nav-header{position:fixed;top:0;left:0;width:100%;z-index:50;display:flex;align-items:stretch;justify-content:space-between;background:var(--bg);border-bottom:2px solid var(--line-hard);}
.nav-logo{font-weight:800;font-size:13px;letter-spacing:.06em;text-transform:uppercase;padding:18px 20px;display:flex;align-items:center;gap:10px;}
.nav-logo .cursor{display:inline-block;width:9px;height:16px;background:var(--accent);animation:blink 1.1s steps(1) infinite;}
.nav-toggle{display:inline-flex;align-items:center;gap:10px;background:var(--bg);border:none;border-left:2px solid var(--line-hard);padding:0 26px;color:var(--text);font-weight:700;font-size:12px;letter-spacing:.14em;text-transform:uppercase;transition:background 150ms var(--ease),color 150ms var(--ease);}
.nav-toggle:hover{background:var(--accent);color:var(--ink);}
body.menu-open .nav-toggle{background:var(--text);color:var(--ink);}
.nav-toggle .bars{position:relative;width:14px;height:10px;flex:0 0 14px;}
.nav-toggle .bars span{position:absolute;left:0;width:100%;height:2px;background:currentColor;transition:transform 200ms var(--ease);}
.nav-toggle .bars span:nth-child(1){top:0;}
.nav-toggle .bars span:nth-child(2){bottom:0;}
body.menu-open .nav-toggle .bars span:nth-child(1){transform:translateY(4px) rotate(45deg);}
body.menu-open .nav-toggle .bars span:nth-child(2){transform:translateY(-4px) rotate(-45deg);}
.menu-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.7);opacity:0;pointer-events:none;transition:opacity 200ms var(--ease);z-index:39;}
body.menu-open .menu-overlay{opacity:1;pointer-events:auto;}
.menu-panel{position:fixed;top:0;right:0;height:100%;width:clamp(300px,36vw,420px);background:var(--bg);border-left:2px solid var(--line-hard);display:flex;flex-direction:column;padding:96px 32px 32px;overflow-y:auto;z-index:40;transform:translateX(105%);visibility:hidden;transition:transform 300ms var(--ease),visibility 0s linear 300ms;}
body.menu-open .menu-panel{transform:translateX(0);visibility:visible;transition:transform 300ms var(--ease),visibility 0s;}
.menu-list{list-style:none;margin:0 0 auto;padding:0;display:flex;flex-direction:column;counter-reset:mi;}
.menu-list li{counter-increment:mi;border-bottom:1px solid var(--line);}
.menu-list a{display:flex;align-items:baseline;gap:14px;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1.9rem;line-height:1.1;letter-spacing:-0.01em;text-transform:uppercase;padding:18px 2px;transition:color 150ms var(--ease),transform 150ms var(--ease);}
.menu-list a::before{content:'0' counter(mi);font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:400;color:var(--accent);}
.menu-list a:hover{color:var(--accent);transform:translateX(10px);}
.menu-socials{margin-top:2.5rem;padding-top:1.5rem;border-top:2px solid var(--line-hard);display:flex;flex-direction:column;gap:.75rem;}
.menu-socials-title{margin:0;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);}
.menu-socials-list{list-style:none;margin:0;padding:0;display:flex;gap:1.4rem;flex-wrap:wrap;}
.menu-socials-list a{font-size:13px;color:var(--muted);display:inline-block;padding:10px 4px;}
.menu-socials-list a:hover{color:var(--accent);}

/* hero */
.legal-hero{padding:150px 40px 60px;border-bottom:2px solid var(--line-hard);}
.sign-badge{display:inline-flex;align-items:center;gap:10px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--text);border:1px solid var(--accent);padding:8px 14px;background:var(--bg);box-shadow:4px 4px 0 var(--accent);}
.sign-badge .dot{width:8px;height:8px;background:var(--ok);animation:blink 1.4s steps(1) infinite;}
.legal-hero h1{margin:28px 0 0;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:clamp(32px,6vw,58px);line-height:1;letter-spacing:-0.02em;text-transform:uppercase;}
.legal-hero .sub{margin:20px 0 0;max-width:640px;font-size:14px;line-height:1.75;color:var(--muted);}

/* clauses */
.clause{padding:36px 40px;border-bottom:1px solid var(--line);position:relative;}
.clause .num{display:inline-block;font-size:11px;letter-spacing:.1em;color:var(--muted);border:1px solid var(--line-hard);padding:4px 10px;margin-bottom:14px;}
.clause h2{margin:0 0 14px;font-family:'Space Grotesk',sans-serif;font-size:19px;font-weight:700;letter-spacing:-0.01em;text-transform:uppercase;color:var(--accent);}
.clause p{margin:0 0 12px;font-size:13.5px;line-height:1.8;color:var(--muted);}
.clause p:last-child{margin-bottom:0;}
.clause p strong{color:var(--text);font-weight:700;}
.clause a{color:var(--accent);text-decoration:underline;text-underline-offset:2px;}
.clause ul{margin:0 0 12px 20px;padding:0;color:var(--muted);font-size:13.5px;line-height:1.8;}
.clause ul:last-child{margin-bottom:0;}
.clause ul li{margin-bottom:4px;}
.clause ul strong{color:var(--text);}

/* cta */
.legal-cta{padding:56px 40px;text-align:center;border-bottom:2px solid var(--line-hard);}
.legal-cta p{margin:0 0 24px;color:var(--muted);font-size:13.5px;}
.btn-primary{display:inline-block;background:var(--accent);color:var(--ink);font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:16px 30px;border:2px solid var(--accent);box-shadow:5px 5px 0 var(--line-hard);transition:transform 150ms var(--ease),box-shadow 150ms var(--ease);}
.btn-primary:hover{transform:translate(-2px,-2px);box-shadow:7px 7px 0 var(--line-hard);color:var(--ink);}

footer{padding:0;display:flex;flex-wrap:wrap;align-items:stretch;justify-content:space-between;font-size:11px;letter-spacing:.06em;color:var(--muted2);}
footer .cell{padding:20px 24px;display:flex;align-items:center;gap:8px;}
footer .cell .ok-dot{width:7px;height:7px;background:var(--ok);display:inline-block;animation:blink 1.4s steps(1) infinite;}
footer .links{display:flex;align-items:stretch;}
footer .links a{color:var(--muted2);padding:20px 20px;display:flex;align-items:center;border-left:1px solid var(--line);text-transform:uppercase;}
footer .links a:hover{color:var(--accent);background:var(--panel);}

@media (max-width:640px){
  .legal-hero{padding:120px 20px 40px;}
  .clause{padding:28px 20px;}
  .legal-cta{padding:40px 20px;}
  .menu-panel{width:min(calc(100vw - 16px),320px);padding:88px 20px 20px;}
  .menu-list a{font-size:1.4rem;}
}
</style>
</head>
<body>
<div class="grid-bg"></div>
<header class="nav-header">
  <div class="nav-logo"><svg class="brand-mark" width="26" height="26" viewBox="0 0 64 64" aria-hidden="true" focusable="false" style="flex-shrink:0"><rect width="64" height="64" fill="var(--bg)"/><text x="10" y="48" font-family="'Space Grotesk','Arial Black',sans-serif" font-weight="700" font-size="42" fill="var(--text)">a</text><rect x="40" y="16" width="13" height="34" fill="var(--accent)"/></svg>ATIÉNDEME_LA_PYME<span class="cursor"></span></div>
  <button class="nav-toggle" id="menuToggle" aria-label="Abrir menú" aria-expanded="false" aria-controls="menuPanel">
    <span class="bars"><span></span><span></span></span>
    Menú
  </button>
</header>
<div class="menu-overlay" id="menuOverlay"></div>
<nav class="menu-panel" id="menuPanel" aria-label="Navegación principal">
  <ul class="menu-list">
    <li><a href="/#solucion" class="menu-link">Solución</a></li>
    <li><a href="/#canales" class="menu-link">Canales</a></li>
    <li><a href="/#precios" class="menu-link">Precios</a></li>
    <li><a href="/#faq" class="menu-link">FAQ</a></li>
    <li><a href="/#contacto" class="menu-link">Agendar demo</a></li>
  </ul>
  <div class="menu-socials">
    <p class="menu-socials-title">Síguenos</p>
    <div class="menu-socials-list">
      <a href="https://instagram.com/atiendemelapyme" target="_blank" rel="noopener">Instagram</a>
      <a href="https://wa.me/56922053594" target="_blank" rel="noopener">WhatsApp</a>
      <a href="mailto:hola@atiendemelapyme.cl">Correo</a>
    </div>
  </div>
</nav>
<main class="wrap">

  <section class="legal-hero">
    <span class="sign-badge"><span class="dot"></span>Última actualización: 10 de diciembre de 2026</span>
    <h1>Política de privacidad</h1>
    <p class="sub">Qué datos recopilamos cuando interactúas con nuestros agentes de IA, para qué los usamos y cómo puedes ejercer tus derechos conforme a la normativa chilena.</p>
  </section>

  <section class="legal-body">

    <div class="clause">
      <span class="num">01</span>
      <h2>Quiénes somos</h2>
      <p>Atiéndeme la Pyme es un servicio de HIGH LIFE SpA, RUT 77.794.178-K ("nosotros"), responsable del tratamiento de los datos descritos en esta política, que ofrece agentes de inteligencia artificial para automatizar la atención al cliente de pequeñas y medianas empresas en Chile, a través de canales como WhatsApp, Instagram, Facebook Messenger y correo electrónico.</p>
    </div>

    <div class="clause">
      <span class="num">02</span>
      <h2>Qué datos recopilamos</h2>
      <p>Cuando un usuario interactúa con nuestro asistente de IA a través de Instagram, Facebook Messenger, WhatsApp o el chat de nuestro sitio web, podemos recopilar:</p>
      <ul>
        <li>Identificador de la cuenta de Instagram/Facebook/WhatsApp del usuario (ID de remitente)</li>
        <li>El contenido de los mensajes enviados a nuestro asistente</li>
        <li>Nombre de contacto y datos que el usuario decida entregar voluntariamente (ej. email, teléfono) para agendar una cita</li>
        <li>Marca de tiempo de la conversación</li>
      </ul>
      <p>Además, cuando navegas por nuestro sitio web usamos herramientas de analítica (Google Analytics y Microsoft Clarity) que registran datos de uso: páginas visitadas, clics, desplazamiento, tipo de dispositivo y ubicación aproximada. Microsoft Clarity genera mapas de calor y grabaciones de la sesión de navegación; el contenido del chat con nuestro asistente se enmascara y no queda en esas grabaciones. Estas herramientas solo se activan si las aceptas en el aviso de cookies, y puedes cambiar tu decisión cuando quieras con el enlace "Cookies" al pie de la página principal.</p>
      <p>Los asistentes no están diseñados para pedir contraseñas ni datos financieros. Si una persona escribe por su cuenta información de salud u otros datos sensibles en una conversación, esa información queda guardada junto con el resto del historial.</p>
    </div>

    <div class="clause">
      <span class="num">03</span>
      <h2>Para qué usamos los datos</h2>
      <ul>
        <li>Responder consultas sobre nuestros servicios de forma automatizada</li>
        <li>Calificar leads comerciales</li>
        <li>Agendar citas o demostraciones cuando el usuario lo solicita</li>
        <li>Mejorar la calidad de las respuestas de nuestro asistente</li>
      </ul>
    </div>

    <div class="clause">
      <span class="num">04</span>
      <h2>Con quién compartimos los datos</h2>
      <p>Para operar el servicio, utilizamos los siguientes proveedores externos:</p>
      <ul>
        <li><strong>Meta Platforms, Inc.</strong> (Instagram, Facebook Messenger y WhatsApp)</li>
        <li><strong>Anthropic</strong> (modelo Claude para IA)</li>
        <li><strong>Supabase</strong> (almacenamiento de conversación)</li>
        <li><strong>Cloudflare</strong> (infraestructura/hosting y transcripción de notas de voz de WhatsApp con Workers AI)</li>
        <li><strong>Google</strong> (Google Analytics, analítica del sitio web; y Google Calendar, donde se registran las citas que se agendan, con el nombre y el dato de contacto de quien agenda)</li>
        <li><strong>Microsoft</strong> (Clarity, mapas de calor y grabaciones de sesión del sitio web)</li>
        <li><strong>Resend</strong> (envío de correos de aviso, confirmación y resumen)</li>
      </ul>
      <p>No vendemos ni compartimos datos personales con terceros para marketing ajeno.</p>
      <p>Cuando una persona escribe a un negocio que usa nuestro servicio, ese negocio puede ver la conversación en un panel de solo lectura, descargar los contactos y recibir por correo un resumen semanal de su actividad. Algunos negocios revisan las respuestas del asistente antes de que se envíen.</p>
    </div>

    <div class="clause">
      <span class="num">05</span>
      <h2>Almacenamiento y seguridad</h2>
      <p>Si nos envías una nota de voz por WhatsApp, la convertimos a texto para poder responderte. El audio se procesa en el momento y no se guarda: solo conservamos el texto transcrito, como parte de la conversación.</p>
      <p>Los proveedores indicados en la sección anterior tienen sus servidores fuera de Chile, por lo que los datos se transfieren al extranjero para poder prestar el servicio.</p>
      <p>Los datos de conversación se almacenan de forma segura en Supabase, con acceso restringido. Conservamos el historial mientras sea necesario para el propósito comercial, o hasta que el usuario solicite su eliminación.</p>
    </div>

    <div class="clause">
      <span class="num">06</span>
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
      <span class="num">07</span>
      <h2>Retención de datos</h2>
      <p>Conservamos datos mientras la relación esté activa o según lo requiera la ley. El usuario puede solicitar eliminación anticipada en cualquier momento.</p>
    </div>

    <div class="clause">
      <span class="num">08</span>
      <h2>Menores de edad</h2>
      <p>Nuestros servicios están dirigidos a empresas y clientes adultos. No recopilamos intencionalmente datos de menores de 18 años.</p>
    </div>

    <div class="clause">
      <span class="num">09</span>
      <h2>Cambios a esta política</h2>
      <p>Podemos actualizar esta política ocasionalmente. La fecha de "Última actualización" refleja la versión vigente.</p>
      <p>La Ley N.° 21.719 sobre protección de datos personales entrará en vigencia el 15 de octubre de 2027. Revisaremos esta política para adecuarla a esa ley antes de esa fecha.</p>
    </div>

    <div class="clause">
      <span class="num">10</span>
      <h2>Contacto</h2>
      <p>Si tienes preguntas: <strong>hola@atiendemelapyme.cl</strong></p>
    </div>

  </section>

  <section class="legal-cta">
    <p>¿Quieres ejercer tus derechos sobre tus datos o tienes dudas? Escríbenos y te respondemos el mismo día.</p>
    <a href="mailto:hola@atiendemelapyme.cl" class="btn-primary">Escribir a hola@atiendemelapyme.cl</a>
  </section>

  <footer>
    <span class="cell"><span class="ok-dot"></span>SYS.OK — © 2026 ATIÉNDEME LA PYME · HIGH LIFE SPA · RUT 77.794.178-K</span>
    <div class="links">
      <a href="/terminos">Términos</a>
      <a href="/privacidad">Privacidad</a>
      <a href="mailto:hola@atiendemelapyme.cl">Contacto</a>
    </div>
  </footer>

</main>
<script>
const menuOverlay = document.getElementById('menuOverlay');
document.addEventListener('click', (e) => {
  if (e.target.closest('#menuToggle')) { document.body.classList.toggle('menu-open'); syncMenu(); return; }
  if (e.target === menuOverlay || e.target.closest('.menu-link')) { document.body.classList.remove('menu-open'); syncMenu(); }
});
function syncMenu(){ document.getElementById('menuToggle').setAttribute('aria-expanded', document.body.classList.contains('menu-open')); }
document.addEventListener('keydown', (e)=>{ if(e.key==='Escape' && document.body.classList.contains('menu-open')){ document.body.classList.remove('menu-open'); syncMenu(); } });
</script>
${PIXEL_IF_CONSENTED}
</body></html>
`;


const OG_IMAGE_PNG_BASE64 = "iVBORw0KGgoAAAANSUhEUgAABLAAAAJ2CAIAAADAIuwLAACRmElEQVR42u3ddXwU19rA8bMWd3dCEiC4e3B3KVBaKJXb25b2ttT93tptb29dbt2dlhqFom1xKBIIGiRK3N2T3fePafdNN9nJZrNJdpPf98Mfy449c+bMyTw7Z84ooqKiBAAAAACg+1ELITIzM213B4KCgoif+Imf+Imf+Imf+Imf+Imf+InfDEpyYgAAAADontT6T2lpSRQHAAAAAHQHoaERgjuEAAAAANBtkRACAAAAQDelbvqVdOvQVvBQKfETP/ETP/ETP/ETP/ETP/ETv4kMHhXkDiEAAAAAdFMkhAAAAABAQggAAAAAICEEAAAAAJAQAgAAAABICAEAAAAAJIQAAAAAABJCAAAAAAAJIQAAAACAhBAAAAAAQEIIAAAAACAhBAAAAACQEAIAAAAASAgBAAAAACSEAAAAAAASQgAAAAAACSEAAAAAgIQQAAAAAEBCCAAAAABoC3VnbfjgwT2hoaFCiPz8/KFDR+m/DwkJOXRor8yCU6bMSEhInDVr5vvvv93sDOvW3f399z8KIZYuXfzqqy81O8+ePXtXr75OCLF79y+RkRFCiKeeeubdd9+Xpr7zzptz585OTb0cEzNZCPHmm68tWDBfCKHVaktLS1NTL+/ff/CTTz7NysrWr7DFbUVFRe7atVP65qGHHv388y+FECtWLHvxxeekL+fNW3Tq1GlTYjbRli0/DRw4QAgxePDwwsIi8w6Hia67bs1TTz0ufdbpdFVVVZmZmUePxn744cfnz18QQrz77ltz5swSQjz66GOffPKZfkF9CezZs/fxx5/q4CICAADoRP369VmxYokQ4ocfNp88eUb//cyZU8eNk7seO3Lk+JYtO9Rq9aOP3tvsDM8++0p1dbUQwsnJ8f7718msRAixdOmCQYP6NzQ0vPTSGxUVlX9ekwfdeOOa8+cvrV//nRBi2bJFAwb0la6HKyursrNzzp49f/LkGa1Wq19hi9vy8fH+xz/+LoQ4ders999v0k9dsmT+4MEDhBBvv/1RdnaOKTELIe6993YXF+fnnnu1srLKvHJuNuyGBm15eXlKyuV9+w7l5xcIIQYN6r906YKkpJRPP11vsOyqVct79YrctGlbamqaBXetVVVoxIihgYEBKpWqsLDo7Nn4I0eO19TUtKqIOucOYUhIiJR+CCF8fHz69Ond6Sfk8uVXtDiPUqn08PAYPHjQbbfdsnv3L9OmTTFvW+PGjZE+jB07xhoaI8seDoVC4eTkFBUVddVVV27dunny5ElCiFdeeU2n0wkhbrnl72q1Sj/n2rU3S59feeU1ay4iAAAAi+vdO8rgQydSqVRDhgw05XrYxcU5Kipi0aK511+/ytHRobUb0ulE795RKpVSv8LevaN0OmspZ5VK6e7uNnjwgJtvvi44OFAIcfr02YyMrIiI8MjI8MZz9ugR2qtXZE5O3okTJzt+1xQKsWDB7BUrlkREhDs6OtjZaQIC/KZNmzR69PDWrqpz7hBOmDBe+qDVapVKZUzM+AsXLkrfpKenh4ZGSJ/1952effa5N974y/3A7dt3SLOtW3f7vffe1ew8eq+//sZzz70oH1J0dJ+BAwecPn1GZp5Fi664ePHSvHlznn76SScnp//977Vp02ZmZma1dltjxoxuMdsxZT0dcDha69lnn3vzzXf8/f3Xrr3phhuuU6tVTz752MSJU8+di9+xY+esWTNDQkIWLlwg3cKdPXtmVFSkEGLfvv3Hjh2XPltnEQEAAFj8gj4qKqKwsKi+viEqqqdKpWxo+ONu244dv+3Y8Zt+zocfvsfOTvPkk881vh0nhKivr3/88Welz//61wNKpUL/XwOlpWUvvfSG/r9BQUGZmZkG8zQ0NAwbNuTAgcMyMX/zzY/nz190cXGOiAifMmVCaGjwvHmzvv12o8y2msrIyAwJCerZs0dCQrIQomfPMEdHh/T0zJCQoFatp+3l3Ozm7Ow0QUGBc+bM8Pf3nT17+gcffKbTie3bf73hhtXTp09OSvpYn+BNnz5ZCLF9+69ara5Vu1ZRUfn886+1cb9Gjhw2fPiQ2tq6X37ZffZsfHV1jZeX55AhA/W3B03XOXcIY2LGCSGSk1MuXUoQQowfP84aTstly5a2OE95efnXX2949dX/CSFcXJyvvfaa1m6loKDQ19c3KioqLCwsODioqKio03fcsodDp9NlZ2c/+eTTJSUlQoiePcMDAwOEEK+88ro0w9q1NysUCiHEbbetlb55+eXXZIpIulkPAADQlQQHB7m4OCcnp6akpNrb24eFhXZuPOfPX/L29uzZs4f8bFqttrS0LC7u9EcffVFXVzdgQF9vb89Wbai4uCQ7Oyc6uo/03759++Tk5LX4fFOHlXNtbV1KyuUNG34UQoSEBNvZ2QkhLl9OP3fuQmBgQP/+faXZoqN7h4YGX7yYkJSU0vG7plIpJ02KEUL8+OPPR47EVlRUNjQ05OXl79y56/DhWBtICBUKxbhx44QQJ07ExcYeF0KMHTta342wUyQlJQshFi9epFabdMt08+afpQ/Tpk1t7bZiY2OlXR47drQQQv6epO0ejoaGhpycXOmzp6enEOLMmbM7d/4qhIiO7jNt2pSYmHGDBw8SQhw4cOjo0WMyRXT8+HH+ZgAAgC5G6r6YnJyanJwqhOjTp5N7jZ4+fa62tnb48CGm53Xnz1+SLu1au634+IvR0b0UCoVCIfr06XX+/EVrK+f8/IL6+nqFQuj7xO7cuauhoWHq1IlKpVKpVEybNlGr1Ta+kduRuxYe3sPZ2Sk/v/DcufNtX1snJITR0X18fLyFEMePnzh+/IQQwsXFZfDgwZ14AiQnp8TGHvfy8jQxwUtJSa2trRVCREZGmphD6h07dlwIMW7c2HHjxgohTp3q5ISwnQ6HSqXy9/eTPuvvguofFLz11rW33XarwZfGikj6LwAAQNdLCFNSLqekXNbpdJ3+GGFtbe3p0+eio3s7OTmauEh6eqYQIiDAr/UJ4QUXF+fQ0ODQ0BBXV5f4+IvWVs4+Pt5qtVqnE9LYPEKIoqLiw4ePeXl5Dh8+ePDggb6+PkePHs/PL+yUXZMebkxJSbXI2jrhGUKpg6KUgVRV/VHE48ePk25PtYfbb7/t9ttva/zNhAlTDEpww4bvhg8ftnz50u3bWx7eR6fTFRUV+fv7q9UqDw/3xn0aW9zW5cuX8/LyxowZXVdXV15ekZiYZHbM1nk4FAqFn5/frbfe7O7uLiXb+uFYT506/dtvu6dOnTxy5B9Pu/7+++Hffzfsqm5QRBcuXOjcIgIAALAsNzfXgAC/vLz88vIKIUR2dm5goL+Pj1fTBMNSm3v88QcNvvz8828SEv5yIRobGzd8+JAhQwYePHjElNWWlZUJIVxcnFu7rdzc/IKCwr59e4s/u1maHbPFy1n/DKEQIj09o6amVj9p796DQ4YMmjQppqGhoaqqevfu/U0XN2XXnJ2d2rhrrq6u0votUj064Q7h+PHjhRDV1dXx8fGJiYmlpaWN05LO8tNPm2tqaqZNm+rlZVI3aOkOoRDCwcGxtduKjT3u4+MdGBhw4kScTqft3B237OF48MH7L19OPHbs0A03XCeEqK9v+Ne/nmg8w8svv/rX/77WYhHpn9MFAADoGvT9GKX/Sh86/SZhZmZ2Vlb2sGFDTJy/vr5eCKHRaMzYVnz8xejo3tHRvTvg9qAp5Szln48//uDDD99z3XVX+/v71tXVb9/+a+N5qqtrdu/e5+Li7O7utnv3fv2tlI7fNY1GLYSoq6u3yNo6+g6hWq0aPXqUEOL06TP19Q1CiBMn4iZNmjh8+DAHBwf9PVnLMmU4yrKysu3bdyxcuGDx4kWmrFN6wFQIUVVV2dptHTt2fPbsWUL26biOGUKzPQ7Hn+8hzDp69Jj+PYR6cXEnd+/eI72L4siRowcPHrLyIgIAALA46Um25OTL0n9TUlLHjRvVu3eUibfmWsuUUUYlsbEn58+fFR4eJiV7LV1JSmlJncy2jDl//mJMzBjpgykxd1g5a7Xa8vIK6T2EeXn5Ta5R4+bMmaFQKGSeaWpx19o+yqiUCkppoe0lhEOHDpFuK48cOSItLalxfjVy5Ih9+/Z34pn5zTffLVy4YNmypWlp6fJzKhQKaaCU+vqGkpLS1m7o2LFYfdrj7e3Vibts8cMh8/IPvV9/3SUlhL/9tsuUIuJvBgAA6Eo0GnV4eA+d7v+fAUtNTdNqtWFhIe13g8REp0+fnTlz6vDhQw4fPtbizFLHRak3ZmtlZGSWlpapVKrLl9OtoZxNzD+1Wq1OJxQK0ey7Kzps16TOuh4e7jaZEEodFJs1YcL4zk0I9+3bn52dPXDgACcnJ/k5w8N7SHcIExISTPn5pMlPL8f171q84oolnbjLVns4GheRlD0CAAB0DRER4dK9nQceuNNgUlRUzzNn4jsxtpqa2jNnzg0aNOD06bMtziy9Xk8/sHyr6HTCIq8ZtMJy7oBdy8jIEkKEh4dZZG0d/Qyh9HBaZWVleHiv0NCI0NCIHj2iysvLhRAxMeM79+TUarXfffejECIyMkJ+zvnz50kfpPco2C5rPhwAAABdksyzgp3+GKEQIjY2Tq1WDR48UH42Dw/36OhewnjHSMq5/aSkpFZWVvn4ePft26fta+vQO4SOjo7Dhg0VQpw8eaqhoUGfhp04ETdhQkz//v3c3d2lt5l3lm+//e62226RmcHFxWXu3Nnr1v1DCFFeXv7pp5/bbk2y/sMBAADQ9fTqFSmE+OyzrxMTk/VfRkSEr1mzslevSKVS0bkj6mVkZGVn50jJXlNKpdLFxTkiInzKlAkajebcufPtNDJqly/nFoWEBN144xohxIcffm7Q+7ShQbtnz4E5c6YvWTLPxcX53LnzdXV1Xl6e/fv3LS8vb+276Ts0IRw1aqQ0DNHx43GNvz92LHbChBilUjlu3JitW7ebsqpZs2a+//5fnlV78MH7H3zwfiHEunV3f//9j40nNX0/wZ49e1evvq7pahMSEk+ciBs6dEizG9248Tv954qKyltvvSM7O9tgHtO3Jc9S6xFCnDxpWCeWLl1x9OgxCx6OTmHBIgIAAOgYgYEBbm6uFRWVyckpjb9PTk4tLS1zc3MNDQ1JTU0z6TperX700Xsbf6N/mcGzz77S+Bm5Zl/hcPly+ocfNn9vIzb25Lx5M5t+v2LF4sb/TU/P3LRpm8E8rd2WMSau5/771zVd9pVX3nJ0dLRUOVtcs6+daG0RHTkSGxDgN3TooHnzZjY+WL/9ttdgzqZF9MEH71555VUuLq5/JPkdufONX3nX+PujR//IWCZMiOn0s3TDhu+MTdJqtSUlJSdPnnrjjbcnT56+a9dum26PbOJwAAAAdCW9e0cKIc6ePW9we0qn050+fU4/Q+c6depsbW2dsevhiorKxMTkn37a+tFHnxt79QLl3N50Ot3GjVs2bPgxOTm1qqq6trYuOzv3t9/2tvb2oBBCERUVJQ07qx9kUj+Yh02QGTaX+Imf+Imf+Imf+Imf+Imf+Imf+BszyPuUAgAAAADQLZEQAgAAAEA3paYIbEvj18cbEx09oKKi0hY3BwAAAKAjcYcQAAAAALop7hDamA4e8qfFzQUFBXF7EAAAALBR3CEEAAAAABJCAAAAAAAJIQAAAACAhBAAAAAAQEIIAAAAACAhBAAAAACQEAIAAAAASAgBAAAAACSEAAAAAAASQgAAAAAACSEAAAAAgIQQAAAAAEBCCAAAAAAgIQQAAAAAkBACAAAAAEgIAQAAAAAkhAAAAAAAC1FERUVJnw4f3i99GD06hnIBAAAAgK7HIO9TCyEyMzMbz2HwXysXFBRkWwETP/ETP/ETP/ETP/ETP/ETP/F3OikMuowCAAAAQDdFQggAAAAAJIQAAAAAABJCAAAAAECXp276VVpaEuUCAAAAAF0edwgBAAAAoJtq5g5haGiEDe0Aw84SP/ETP/ETP/ETP/ETP/ETP/GbyKBDKHcIAQAAAKCbIiEEAAAAABJCAAAAAAAJIQAAAACAhBAAAAAAQEIIAAAAACAhBAAAAACQEAIAAAAASAgBAAAAACSEAAAAAAASQgAAAAAACSEAAAAAgIQQAAAAAEBCCAAAAAAgIQQAAAAAkBACAAAAAEgIAQAAAAAkhAAAAAAAEkIAAAAAAAkhAAAAAICEEAAAAABAQggAAAAAICEEAAAAAJAQAgAAAABICAEAAACAhBAAAAAAQEIIAAAAACAhBAAAAACQEAIAAAAASAgBAAAAACSEAAAAAAASQgAAAAAACSEAAAAAgIQQAAAAAEBCCAAAAAAgIQQAAAAAkBACAAAAAEgIAQAAAAAkhAAAAAAAEkIAAAAAAAkhAAAAAICEEAAAAABAQggAAAAAICEEAAAAAJAQAgAAAABICAEAAAAAJIQAAAAAABJCAAAAACAhpAgAAAAAgIQQAAAAAEBCCAAAAAAgIQQAAAAAkBACAAAAAEgIAQAAAAAkhAAAAAAAW6SIioqSPh0+vF/6MHp0DOUCAAAAAF2PQd6nFkJkZmY2nsPgv1YuKCjItgImfuInfuInfuInfuInfuInfuLvdFIYdBkFAAAAgG6KhBAAAAAASAgBAAAAACSEAAAAAAASQgAAAAAACSEAAAAAgIQQAAAAAEBCCAAAAAAgIQQAAAAAkBACAAAAAEgIAQAAAAAkhAAAAAAAEkIAAAAAAAkhAAAAAICEEAAAAABAQggAAAAAICEEAAAAAJAQAgAAAABICAEAAAAAJIQAAAAAABJCAAAAAAAJIQAAAACAhBAAAAAAQEIIAAAAACAhBAAAAAASQgAAAAAACSEAAAAAgIQQAAAAAEBCCAAAAAAgIQQAAAAAkBACAAAAAEgIAQAAAAAkhAAAAAAAEkIAAAAAAAkhAAAAAICEEAAAAABAQggAAAAAICEEAAAAAJAQAgAAAABICAEAAAAAJIQAAAAAABJCAAAAAAAJIQAAAACAhBAAAAAAQEIIAAAAACAhBAAAAACQEAIAAAAASAgBAAAAgISQIgAAAAAAEkIAAAAAAAkhAAAAAICEEAAAAABAQggAAAAAICEEAAAAAJAQAgAAAABICAEAAAAAJIQAAAAAABJCAAAAAAAJIQAAAACAhBAAAAAAQEIIAAAAACAhBAAAAAB0EEVUVJT06fDh/dKH0aNjKBcAAAAA6HoM8j61ECIzM7PxHAb/tXJBQUG2FTDxEz/xEz/xEz/xEz/xEz/xE3+nk8KgyygAAAAAdFMkhAAAAABAQggAAAAAICEEAAAAAJAQAgAAAABICAEAAAAAJIQAAAAAABJCAAAAAAAJIQAAAACAhBAAAAAAQEIIAAAAACAhBAAAAACQEAIAAAAASAgBAAAAACSEAAAAAAASQgAAAAAACSEAAAAAgIQQAAAAAGAhaooAaJG3t9fYsWNGjRoZGRnRo0cPDw93JycnrVZbXFxcVFR86dKlEyfijh07Hhd3UqfTtWVDrq6ukydPiokZ16dP7x49wlxcXNRqTWVlRUFBYUJCYlzcyV27dp8+fab99tTd3X3MmNGjR4/q1SsyLCzMy8vTyclJqVRVVJSXl1ekp6cnJSWfOxe/f//BhIQE2zqInV62AAAAJISW1L9/v23bNrfrJvbs2bt69XUGX37wwTszZ85odv4333z7P/95rsXV2tvbJyTEG5s6e/b8s2fPdXrxTp486bPPPjI29dy5+Fmz5rW4kuXLl730UjMF8vvvh5cvv6rZRTZs+GrMmNEW350bb7xl+/YdZiw4Y8a01atXTZw4Qa1WNZ3q7+/v7+8fHd1nwYL5Qoj09Iwff/xp/fqvU1Mvt3ZDgYEB69bdvnTpYkdHR4NJbm5ubm5uPXuGz5gx7b777o6PP//OO+99//2PbUw+DUyYMH7NmtXTpk3VaDTNJoru7u7BwUGjR4+SvsnIyPz22++++urrjIxMY+t86aXnly+/wrKHcsqUGQkJibZVtgAAAFaLLqMwR79+fQcM6N+193HIkMGbN//44YfvTZ06udlssKmQkOB//GPt7t2/Pvvs04GBAaZv67rr1uze/cuqVVc1zVia6ts3+pVXXvzhhw2hoaEW2dPo6D7ffff1l19+Nnv2rGazwWYFBwetW3f7W2/9z8qPY+eWLQAAAAkhuqYrr1zeVXdNoVDcffe6H3/8dvDgQWYsrlarVq266p//fNiUmVUq1UsvPf/UU487OTm1aivDhw/bsmXjkCGD27izf//737Zs+WnUqJFd7zi2sWy7ZJkAAACQEMIyFi9eaGdn1/X2S61Wv/76K3fdtU6lUrX3thQKRVs6VXp4eLzyygtDhw4x8+RXKp955ql//esR0+8K2lZW38ay/fTTj8wuWwAAABJCdHEeHh6zZs3oelnEyy+/sGjRgo7Z3M03/33p0sVtWYOjo+N7773l7e1lxrKPP/7Pa65Z1VXrZ9vL1tnZyeyyBQAAICFE17dixbIutkfr1t2+ePHCjtlWdHSfBx64r+3r8ff3/+9/n2ntUmvWrL7++mu7as3s3LIFAAAgIUS3MHHiBD8/vy6zO8OGDb3zzts7bHNPPvmYiWPVtGjWrJmTJk00ff6oqCgTH3G0UZ1YtgAAALaF9xDCfEqlcu7c2XFxcV1jX5599ukWnxtMTEzasOHbgwd/T05OKS8vs7e39/X1jY6OnjgxZsGCeR4eHiZubvz4sWPHjpGZ4dy5+Nde+9+JE3ElJSXh4eFXXLHkmmtWOTg4GJv/nnvu3LNnr4lbf/rpJ2RWJUlNvbx+/df79x9MSkqurKzw8vIOCPAfOXLEnDmzRo4coVRa729JnVu2AAAAJIQd5OzZc6GhEUFBQZmZRl+DtnDhgjfeeLXZSenpGWPHTqAGtNH8+XOfeebZjtnWs88+98Ybb7fTyq+4YmnfvtEyM1RWVj7xxL+/+urrxm+oq6+vrKhITUlJ3bZt+5NPPr169dV33XWHm5tbi5u7+ea/y0zdunX7rbf+o76+QV/Vz549t3nzli+//MzZufkBM4cOHTJy5IijR4+1uOlp06aMGzdWZob6+vpnnvnvhx9+3NDQoP8yNzc3Nzf31KnTH3zwUXh4j7vvvnPJkkUtbuvuu++7++77Ovjc7MSyBQAAsDl0GUWbhIaGdI3R+W+99SaZqaWlpcuWrfzyy/Uy7yuvrq5+//0Pp02bfeTIUflt+fn5yfRCTExMuu22O/QZi97x4yfuu+9BmdWa+CKQW2+9RWZqbW3tmjU3vPfeB42zQQMpKal33HHXypWrsrKyre04dm7ZAgAAkBCi2+kC18oxMeOioqKMTdXpdLfeesfp02dMWVV2dvZVV12zffsOmXkWLpwv0+XyP/95rq6urtlJmzZtPnEiztiCc+fObvEFEtHRfeQT+EcffWzfvv2m7OmBA4dmz5538ODvVnUoO7FsAQAASAjRHc2bN9dYXztbIf9+gm+++bZVj5DV1tauXXv7oUOHjc0wdepkY5PS09N37Ngps/IPPvjI2CRXV9cRI4bLxybfz/Po0WNfffW16XtaWFj07LPPWdWh7MSyBQAAICFE19e0z6Szs9O8eXNtd49UKtX06dOMTa2vb3jppVdau866urrPPvui2UkajWbkyBHGFty+fadMr1QhxK+/7mra41FvwoTx8oHNnj1LZuqrr/7Ppitn55YtAAAACSG6vtTUy9nZhk+OrVy5wnb3aNCggZ6ensaThF8zM7MsuLl+/frKDGjZYg/M8vLy06dPG5s6dOhQmWVDQkIiInoamxoff97Wx9LsxLIFAAAgIUS30NDQ8O23Pxh8OXLkiJ49w210j+S7Am7a9LNlNzdgQH+ZqTIJSaN5jD7N2L9/X5kFR46U21P57pQ2oRPLFgAAgIQQ3cXXX3/T9Mvly5fZ6O4MHTpEZur+/Qcsu7k+fXobm1RRUWnKuJ2XLiUYm+Tp6enr62venu7atcfWa2Ynli0AAAAJIbqLlJTUpm9WWL58aYtvdbdOvXpFyexpQUGhZTcXGhpqbFJaWpopa5CfLSzM6PqjoiKNTaqqqoqLO2nrNbMTyxYAAICEEN3I119vMPgmICBgwoQY2zsBlEqZzq7x8efbIWkJMTYpK8ukhxWzs3PMW39ERIRM6ivz4kHbSQg7rWwBAABslJoigBk2b97y5JOPG7xt4sorl+/e3Y7dDh988P4HH7y/tUs98cS/33//Q2NTPTw87O3tjU1NTU21+F7IdDssKio2ZQ2FhYWy6/cxlvoGBPgbWyo5OaULVMvOKlsAAADbxR1CmKOysnLzZsPRVmbOnO7h4WFbOyIzvqgQwrLji0rc3NyMTSopKTFlDcXFcrMZOwSenh4yfXpTUrpCQthZZQsAAEBCiG6n6dAydnZ28u89t0IeHu4yU4uKiiy7ORcXZ7VaZTzNrjJlJdXV1TLv03N3dzeSEHrJrLOkpNTWK2Qnli0AAAAJIbqdo0djExOTDL5cscLGxhqVeW2dEKKsrMyym5PpniplI6asRKfT1dbWtnYTjo5ye1pVVWXrFbITyxYAAMB28QwhzPfNN98+9NBfHuobMKB/v359z52Lt5VdsLPTyExtNjdwc3M7ezbOxPXfeOMt27fv0P9Xo7GTmbmhod7E1coMAKPRaIwkM3KbrqystPXa2IllCwAAYLu4Qwjzffvt91qt1uDLK69cbkO7IP+qjIYGrWU3J9OnUQjRtDDNmFOtVhvZU7lff2pqamy9NnZi2QIAAJAQojvKzc09ePB3gy+XLFlkQzdS5N+14OBg4S6C9fVym1MqTT0fFQql8U3UG9lTuVtkXaAzZCeWLQAAAAkhuqlNmzYbfOPp6Tlz5nRbib+2tk5mqqOjo2U3V1dXKzNV/iZeYzJ3w+rqmt+jmprajtzTjteJZQsAAGC76AGFNtm//2BBQaG3919GsFyxYvnPP2+1+Laeffa5N95427LrlB9rxMnJybKbk++ZKT/CjZ5CobCzs2vtJqqqOnRPO14nli0AAIDt4g4h2qS+vv777380+HLSpAn+/v42EX9xcbHMVIu/ZqC8vEKmZ6P8QKCNcxuFQmFsqrEX7hUVFcruqZutV8VOLFsAAAASQnRf69d/bfCNSqVatmyJTQRfWCj3psEePcIsvsXS0tI25p/y7040luIWFRXLPDDZo0ePLlAVO6tsAQAASAjRfV28eOnkyVMGX65YYRtjjRYXF8v0Gg0Pt3yalJeXZ2ySl5enKWvw9PSUXX9+s99rtdqcnFxjS/XsGd4FqmJnlS0AAAAJYTdi8VcRGLDFkQy//nqDwTcRET1Hjhxu/ZHrdLrk5BRjUyMjI5p+WVpaGhoaYfDv998Pm7jF9PQMY5MCAwNNWUNAgL/s+tONTUpMTJJJCE0fh9NqdWLZAgAAkBB2F/KDGbZdsy9Dt3I//vhT0/tstnKTMCEhwdik0NDQ4OAgy27u8uXLxiaFhISYsoawsDDZ9aebsaeOjo5Dhgy29XOzE8sWAACAhLC7qKysMjZJ/i3nJs4mPxqkdSorK9u6dbvBl/Pnz3NysoGXGRw/HiczdeLECZbd3IULF41NcnFxDggIaHENvXpFGZtUXFycm2u0X2hc3EmZ1U6ZMsnWz81OLFsAAAASwu6isNDoaI2urq6mrMHNTW5Ex4KCAlsslq+//qbpJfi8eXOsP/IjR47KTJ0xw8LvVDx79pzM1EGDBra4hoEDBxhfebzsnh7ryD3teJ1YtgAAACSE3UVurtGBK+T7mzWaLdTYpJKSEht9+fXBg7+npaUZfDlmzGjrj/zMmbP5+UaT8GnTpjT7JKHZzp2LlxnGZuzYFkrMxcV54ECjic3x4ydklk1PT5d5YLJ//34TJsTY9LnZiWULAABAQthdJCcnG5s0dOgQmbda640ePcrYpKSkZBstFp1O98033xl8KfNKN+uh1Wp37vzF6BmiVK5de7MFN1dbW3v0qNE7dbNnz5QvtGnTpqrVRrsc79u3X37r27Ztl5m6bt0/bPrc7NyyBQAAICHsFi5evGRskrOz06JFC1oocaVy5Uqjo61cupRguyWzYcO3Wq3WFiP/7rsfZKYuX36FZUdM/e233cYmhYSEzJw5Q2bZv/3temOTysrKjh2Lld/0Dz9slP+pYsWKZabviKen54MP3m9Vh7ITyxYAAICEsFtIT8/IyckxNvWBB+718PCQWfzWW2+W6Vlq0xedGRmZBw4cssXIDx8+cv78BZkc/p133jSxP7ApNm36WSZzfvDB+9RqdbOTFiyYN3ToEGMLbtmyrcX+xvHx5+WfmfzPf/49fvxYU/Zi3Lix27f/PG7cGKs6lJ1YtgAAACSE3cW+fQeMTfL39//ii098fHyanbpq1VX33nu3zJptNKHSazq0jK144423ZKb6+vpu3PitpR6xy8nJ2bNnr7GpUVGRb7zxWtOhaIcNG/rcc8/KFv4GU7b+5ptvy0y1s7P77LOP//a362VeSxgaGvryyy+sX/95YGCAtR3Hzi1bAAAAm6OmCMywZcvWZcuWGps6aNDAvXt//fDDj3fs+CU5OaW6utrHx3vEiBGrV181bpzcvZfTp8/IvEjNJmzbtqOkpMTd3b09Vv7gg/eb3UHxxhtv2b59h8wMGzduuummG2UGmfTx8fnyy0/37t23YcN3sbEncnJytFqtp6dnv359lyxZJPNcaLPeeee9KVMmG5s6d+7sn3/e+Npr/ztxIq6kpDQ8vMfSpYuvvfYaBwcHY4vExZ2UeXyusV9/3XXo0O9jxxq9s6fRaB5//J/XXnvN+vXf7N9/IDk5paqq0tPTKyDAf/jwYbNnzxozZpSJb1h56aXnly+/orUHKyQkOC0tydjUKVNmJCQkWmfZAgAAkBB2C7t27c7MzAoKCjQ2g6ur67p1t69bd3urVvv551/aesnU1NRs3LhpzZrVNhe5Tqd78MFHNm78XmZYESHExIkTLPJmwgMHDv3++2GZUVj79+/3zjtvmr7CF1542fSZH374X1u3/iSTAgkhevYMf+ih+22xEnZu2QIAANgWuoyao76+Qb6HoRkyM7PkhzaxFevX22qv0VOnTr/00isdtrl//vPx+voGi6xq+/YdMv0km0pISHjqqWe68BnaiWULAABAQtgtfPHFV6dPn7HgCh9//MmampouUDKnT585d85WX+H9+utvyI/DaUHnz1/473+fb/t6cnJyHnzwkdYu9emnn3/88add9fTs3LIFAACwIWohRFBQUOOvDP5r/WQC9vT0NLrnalUb9/Txx5/66KP33Nzc2r4LGzZ8d/LkaasqeW9vLyPlpm6xwmzbtqNfv74yK7ezsze2s3Z29u2xO15ensa2aPD9iy++4ubmNm3alLZvtKampr6+Xuawbtr08/Dhw2bPnmn2Jqqqqh5++F8y5SnjnXfed3d3X7JkUVv20c7OTmbTTk5OFj+Ufn5+lZVVLc7WYWVrcw0m8RM/8RM/8RM/8RN/4zDUQojMzMzGEwz+a/2lKRNwUVGRsUn19Q1t3NPMzMwVK67+/PNPfHy827Ker776+sEHH7G2N/gVFBQaKbf6xuXWbPl//PGnt99+q0ajMbby2toaY4VfW9sut0kLC4ua3WKz8d9ww9/vv//etWtvkhlps0UXLly84467WrxZesstt73wwn9lxiiSUVJScv/9D+/YsdPsIO+4464zZ84++OB9MgdLXm1trcx5VFlZafFDmZuba+KZ28ayveGGm+Rf0dFi+2Pr7SfxEz/xEz/xEz/xd+34pTDoMtomZ8+emzVr3q5du81bvLS09Jln/nv//Q/Z6PvcZfLwHTt+sd34tVrts88+d9VV11y6dMm8XOI//3lu9uz5pnSdbWhouOuue//1rydamzvFxh6fO3dRXNzJNu7su+++P2/eoi45imYby7bFbBAAAKALICFsq9zc3DVrbrj66jW7du02Pa/Lzc199dXXY2KmbNy4qUsWSxd4b9vBg4emT5+zbt3dx44dN3GRxMSkf//7P2PHTnzzzbfr6+tN39ZHH30yefL0L774qqqq5c6Q589fuPPOe5YsWW6pl5TEx59funTF1Vev2b59h+lhp6env/zyq2vX/sPKj2Pnli0AAICVU0RFRUn3CvUv/goNjbChHbCqW8ZeXp6TJk0cOnRInz69g4KCvL29HB0dlUplbW1teXl5dnZOSkrq2bNnDx06fOJEnJQ9csvbJuIPDQ2dMGH8iBHDIiIiQkNDXFxcHBwc6urqysrKs7KyEhIS4+JO7tt3wLw7io25ublNmTIpJmZ8nz69Q0NDXV1d1Gp1VVVVQUFhQkLiiRNxu3btPnXqdPuVv4eHx9ixo0eNGtm7d6+wsDBPTw8nJyeFQllZWVFWVp6RkZGYmHTmzNkDBw4mJibZVv1pbdlS/4mf+Imf+Imf+Im/S8ZvkPfxHkJLKiws+uGHjR02TCU68LRJ+/LL9V9+ub69N1RaWrpx46ZOvG9cXFy8dev2rVu3d72D2OllCwAAYIXoMgoAAAAAJIQAAAAAABJCAAAAAAAJIQAAAACAhBAAAAAAQEIIAAAAACAhBAAAAACQEAIAAAAASAgBAAAAACSEAAAAAAASQgAAAAAACSEAAAAAgIQQAAAAAEBCCAAAAAAgIQQAAAAAkBACAAAAAEgIAQAAAAAkhAAAAAAAEkIAAAAAAAkhAAAAAICEEAAAAABAQggAAAAAICEEAAAAAJAQAgAAAAAJIQAAAACg21FTBDZNpVQM7OE0PNJlRJRLqI+dh7Pa3Ullr1GWVTeUVTUUl9dfzKy+kFF1Lr3yeGJFTZ2WEoM1cHVUTervNi7abUBPtwA3HxdHlUalqKjWFpbXJ2ZXn0yu2H225ExqJQVFgwAAAEgIW/Diaq/RkYHGpmp1oqZOW1OnLa5oyCmuzS6qu5BRFZ9eGZtYUV7d0JbtfnVP79G9XS20E/8f/y1vJe6IKzZlGTcn1ZUxPtdO8Qvysms61dNZ7emsDvOxHxTuLH1TXac9dL7st9MlW2KLisrrTYzs5CtDXB1VLcbfoNXV1usqqhuKKhryS+su59UkZlefSa2MS66obuVF5/PXhV8x1tuylWTGY2cTs6s76miKFo/mL0/2j/B3aHFxnU7UN+hq67WlVQ2F5fWZhbUpOTVn0ypjE8szCmpND6NfqNPmR/u262m492zpda9dMmXOAE+72+cFLh7t5WinbFql3ZxU4X720wa5370o6Hx61Xs7c348XKDT0VC3V4Nw/LL48je1iQ2CtZ6bgRY5N2cO8Xh7baTMIufTq+Y+dU5mhkWjvV6+oafMDEk51dP/dbYNLa2wYEvbwa1Qp7S0AIDukhDKUyqEo53S0U7p4awO97Nv/Gf1eGLFz7FFPx4uKK1ssLn9WjDS69+rwky5gNBz0CinDHSfMtD9nytCt8QWfb4n73hiuaXiUSkVjnYKRzulj5umV6DD2D6ujS86vz1YsPNkcX0D1/Wto1AIjVqhUaucHVSBnnb9Q530ky5lVn3/e+HX+/Nta4/WTPG7f0mwk71JPdWjQxxfvD581STfuz5ITsuvoT60T4Mgbp81yOINQpcUHeLo46bJL60zNsP4aLf2jqHjW1r5VuiXc/XvbVEXV9RTPQDAtjOm7rnbKqViZC+Xx1eG/v7coEeXh3g620xirFErnrs2/NUbe7bq4q8xO7Vi8Wivb+/v4+akau9opYvON26O+OXJ/nOHe3K+WUqvIMcHlgbvfWbAyrHOSoVtnHHPXxf++MpQE7NBvWERzhsfjh7Zy4WD3gUaBFs3vq+r2VO7XkvbK8hx7XTXvc8MuHGGv020QgAAEkKjf0dvmO7/278HzBthA+mKSql46+bIZeO8ba6cw3zs/3dTxIvXh2vUXDhYjIuD6h8z3d5aG6my7ssxhaJNvQ09nNUf3d5rSE9njniXaRBsVExfo/cAIwMcAj3tumFL6+KgenhZiPW3QgAAEsIWuDupXv97xKPLQxTW/Rft3sVBUwe52245Lxnj/dbNkVw2WNaMwR4vXh9uzaX69xn+i0d7tWUNTvbKt26J9HJlEKwu1SB0pYRwfF8364mz41ta62+FAAAkhCa5Ybr/k1eHWW14A3o4/X1mgK0X8tRB7usWBFHZLGvhKK8rxvlYZ2x9gh3vWxLc9vX4e2ieWd2DY93FGgTb4u+h6RXoYCRXdLWqUDu+pbXmVggAQELYCqsm+q6e7Gudsd29MKhr/P66dnZA4wF+YBF3Lgi0s8ruuI+tDLVUX7KZQzwm9nfjWHexBsG2xPRrpgaqlIoxfVytLdSOb2mtthUCAMijC5ahR5eH7jtXmpprXaMaBnvbTeov1zcst6Ruw4H8/fFlidnVJZX1QggXB1Wwl13vIMehkc6T+7sHe9tZS51TKW6aGfDw56lUNgsK9LRbOMrr24MFVhXV2GjXMbKjzCfk1L38Y1pcckVJZX24n8OSMV6rJvk6aJTGrziD9p4t5XB3pQbBtoyPdvvo11yDLwf3dHZxsLoheTq+pbXOVggA0K0Twlc3Z726KVMI4WSv9HHVBHrZTeznNnOoR2SA3MuX7NSKx64MveH1BLO3+9wPGW9vyzZx5qCgoMzMzBZnmzHYQ+b5xp+OFD78eWplzV/eQ1VUXl9UXn/mcuX3vxcIIYZFOK+e7Dd3uKelfsG9/rVLe86WSvGrVQpne6WXqybC335MH9f5I7z8PTQyyy4Y6fn4+su19c0Mj37fxyn3fZxiZCmvV29s/jVfGQW1Ex4+3R61qFVHs+3u/ySl8eWUo53S3UkVEeAwoZ/bsnE+3rIP0U3o59bspdi5tMqIm2Plt9tOZfv3Gf4yU7efKH5mc1VaepE+znNplVtiiz67s7exwUiH9HQeEeVyLKG7vyDBUg3CvBGeGpWpDYIVnps/nVKa0n5a0Jg+rmqVwuDVDu3aX1RqafU5nqVa2g5uhaytpQUANNYtuoxW1mgv59ccvlj2/I8ZMx8/+6+vLsu/lX7yAPfGb1uyBsMjjQ67fzyp4u4Pkw0u/ozNNvaBU29vy27t9UGL6ht0JZUNyTnVv54qeXpD+pRHz3y2O09mfmcH1aherpx+Laqq1WYX1x08X/bf7zOm/+vMgXi5m2NjrazTmp+7ZqLxu1hJOdV3vJ/U0KTankiqePDTFJnVLmdQTcs1CItfym2PBqGL/flo/F8ne+XQCMMBbw0Gm2mx8G2rpbXpVggAQELYDJ1OfL4776oXLsr/zb5hup9VhS1zV/O9Hdlaky/nisrrn/shY8ZjZ7efKNa120VgdZ32sa8u7zpdIjMPbxForZLKhlvfSSqpNPpbho+bxtdNYz0Bzx/hKfOQ23PfZ9QZyUM2HyuKS64wtuDsYZ68vMRSDUJJpbYDGgSbdjypXD79c7JXGrRmTRfpMi2tzbVCAAASQqPOplWuez9JZoZZQz3tNVZUODL9gk6nVrZ2bWn5NWvfTiyramjXmP+3Jcu8K1oYU1bV8MPvct2xPFysqBP45IFGbw+mF9TuPFkss2zTx7T0XB1VwyO6+3vqbbFBsFE5xXWX82tkEsLRvV3Vf+12e/RSh3Zp7uCW1rZaIQAACaGcX0+V7DE+OoWTvXLyACsaz1AmO62z1u5eJ5MrZLrmBnjyK7I5jifKXWt6OlvLyBYatWJElNG0bWdcC/ejdp0uaTB+n2t83+7eLc0WGwTbdeTiX066QeFOro4qY/lhxyeEHd/S2korBAAgIWzZx7/myEy1qmchauqNdnDtH+ZkncWr1YnMwlpjU10cuWgwR35pvcxUZ6sZ6rBviJPMYKG/XyiTX7y8ukHmTtfQbn+H0BYbBBtOCC/9pbqqlIrGfx0MRpQpLKtPzK7u2i2trbRCAAASwpbtjy8rNf4sxPAoK7roLK0wGuctswNU1vo+snLjndDs1LwD0xwK2WKznl5//UMdZaaevtxyt8YzxhPCvrIr7w5stEGw1YTwotHHCP3cNb2C/lIbj3bGELgd3NLaSisEACAhbFmDVmfw029j0cGOapW1XFelFxh9L+KoXi4v3RBubJj+ziXz43RtvZbTzww+rnIdwIor6q0kzt7BRnO2yhptdlFti2tIMH6bxdNZ3c0HrrDRBsFGXc6vMaix+tfTj2+mv2hZl29pbaUVAgCQEJpEZjBDlVIR7mdvJXGeMB6nEGLBSK9fnui/bJy39WSwQgilQgR6Gn35dUU1CaE5hkcaHTOwqlabnFNjJXGGehs9d9LyTQpSfrZQn279XnVbbBBsmsF9v3A/+2BvO9HcGwiPXOroO4Qd39LaSisEACAhNIn8wx49/axlJMy9Z0vlZwjwtHvu2vC9zwxcNz8wyMsqrpUH93R2Nf67dVZhLadfa7k7qZaMMfoWvrjkigattQwoEmI8YcsqMunQ5xTXya7fvjvXBFtsEGyasV6j46Ld/pp9NcSnV3XtltaGWiEAgIm6+/DQGQVyfyz93M3plnb/kuD7lwS3ZolAIcS/v0n70PhQ+8cSyi9mVvUOauHRqQAPzboFQbfPDzoQX7rhQP6OuOJOfOX0P+YGmp2KW4/WH03R4tE0j4ez+s1bImSu/L47WGA95SbTpbO4wqRHjArL5Tqe+XTvLqO22CC0z7n5R/vZ3udm04cLYvq6HU+qMHj/R2xiJ6RDHdnStl8rZD0tLQCQEHY78nchvN2sqHye/yHjvduiTJlTqRAT+rlN6OdWUtmw8XDB53vyErI6NPty0CgfWhYyxfhr6IRsZ100Lkl3Z1VkgMOEfm7Lx/l4uaplftr4ObbIeiJ3czJ6yVhSadIjRiWyTyJ5dPuh7W2oQegCLmVVF5bVNz4Bx0W7nmjyAvoOHlGmY1pa222FAAAkhCYplR0PzcPZisrn11MlGw7kLx/vY/oi7k6qNVP81kzx2x9f+s72nAPxpe0Um0qpcLJXermqIwMcxvR2nT/SK8BD7gZORXXDkc4YesH6PXdt+HPXhrd2KZ1OPPBpSk2dtTyW6eygkhnosqrGpDir67Q6nVAojNXt7t52WXOD0CUdTSifNdRD/19PF/V10/wN5mnvZq1jWtqu0QoBAEgITVVTp61v0BkbekHm7c+d4tEvL7s5qRtflJgopq9bTF+3306VPP1tenKOZW4OfHRHrz8/BrZ22c3Himp5fbaF6HTikS9SD563ogTbXqOQz/RM3K/aeq2xc1B+E91E2xuE9/bWZmZSkKYlhJfKDIo6xPsvD2fW1utOtkPHh0Ytbat1WEtrha0QAMB0DE0u6hqM/r20U1vXRWddve62dxJf/znLvKdUpg5y//mffZcaHw+gY9Q36N7dkUPFs4jc0oYb30hYvy/fqqKykx3csr7B1OrbYDxz1DB+piUahI9v8en0BsFWtDh86KmUCqv6navDWtqsolorbIUAAKZTUwQyYwBYW0IohNDqxMs/Zf56quSpq8MG9nBq7eIOGuUL14f3DXV8ekN6Z+3CO9uzLXWXstvS6sSZ1IoNBwsOpdglpZZYW3gq2WzN9OxFqzM6Ky9UsEiDYK9WdHqDYCvOpVWWVTXIjKfS8S+c6NyWVqsTF7Lqvtyd9cPvBZU19BQFABJCWybzsJPVdms8lVKx+D/xC0Z63T4vMDKg1e/G+Nt0/8oa7cs/dUJfsd1nSl7ZlEWta4sLGVX//PLysYRyIURQUJAVRtggew9QaXIqp1QYndX024zdge02CLaVe8cmlk8eYHQEl6PW9Fx0e7e0UiuUWemWmZlH3QAAW0eXUbnbgNb8nJtOJ346Ujjr8bO3vJV46EKrL0Runxc4fbBHB8e86WjhLW8l8paqNuoT7PjVPb1XT/a12ghrZbM102/uqYy3T3UkhLbfINgcmXuAWp2ITbSWkZM7oKWVWqElI52oFQDQBXT3O4QOGqXMHcLqWnO6wTz3Q8bb27JNnDkoKCizDaM6aHViR1zxjrjiCH+HlRN8Fo/2Mv39bE9cFXrwfGnHdPXJKKh9/seMn44U2lwNadXR7DAqpeKJlWHp+bUXrbJEa+p08iedKStRKISdWmneJrotW2kQLHVu/nRKmdmBo+LIJITx6ZXl1Q2dXiYd2dKqlIq757qfTXTffabEIkfTCltaAOgmuvsdQpm3pQkhisrrbWVHknKqn/k2fewDp295K/HXUyWm/DYc6Gm3ojVj1puhtl6352zpuveTp/7rjC1mg9ZMoRBPrw6zV1vjo3QV1Q0yNdDBzqRmx0Ej02PU1JcZdlvW2SDYulMpFVVGfiU8crEzHyDsrJZWIcTTq8McNHQ1AgDb1t3vEPrJvsSpsNzGLjobtDrp/oC/h+baqX7XT/WTf3PGVRN9P/4t1yLbrWvQVVZriyrq80rr0vNrE7KqTl+ujEsyev2EZt3/Scq3BwuEEBq1IjrY8ZbZAXOGecpcwV851vnZy9a4I6WVDZ4uzTcv7k4mvVPeXfYtoMUVDdQWq20Quqr6Bl1ccsXYPq5NJ3XMK+k7pqVtbSt0w3S/N7dycw8ASAhtVoi3vczUnOJaG92vnOK6577P2HCg4O21kb0CjQ4y0SvQIczX/nJejRmbuP61S3vOlraxyyuMqavXnU6tvO2dpL/P9H/oihCjV/DjnP+3UWUNfdUM5JXWGUsIjX1vOJuzXN6YX1pHJbGqBqGbOHKxrNmE8Fi7JYRSS2vNrdDfZwZ8uivPClshAICJuntPjyjZEfmScmz7wig5p/rqFy9kFMiltUN6OnMaWLP3duR8ttvoOH6uDsprp/pZYdgytS7Q086UNfh7yM2WXlBL3aBB6Hivbs6KuDm26b+u/QuFfCvk7qSyzlYIAEBCaBKZq5/6Bl0X+KW8oKz+ia/TZGaIDnbkNLByz3ybnpZvtCreMN3Pyd7qTuTLxgMO8TYpIQzzlbt7n57PXSwaBNAKAQAsQC2avMrMOt9sZgZXV1f5fVErxag+bsamJuTU+wcEGptqb2/0atXNzS0oqBV/Gtu7wOPzREG51tul+ZCCfN2CgowOOKFQGt0RL2/voCCXjqwwnp5GL1VVapXZYQQFBVnwaJp01qmN9pn08PAICmommPd3Vz2xrPkgPZ3VaxdEfnWwwqrKNqfCaJE6O6gG9wnNK2uQr/+DI42+8K20Sqt29g2yjltZNtdgtqVB6OBzs8WWVohyS5W/p1fzvUWcnJxauwkvI2WrVqubrkr6xpSWtgu0Qh3c0nbJ85f4iZ/4ib89wlALIQyeAbO1R8K8jE0oKyuT35fJA9xd7I2OY3gwvkhm8ZoaFyGav9FRWlqamdlBr50w0ekUJ2PvU1aLGpkAdFo/IZp/lKuwoCAzs0OfISwK9hLCo9lJDfUN5oUhxW+po2mi+npPY4/vFhcXZ2YWNP3+iyyxJqa/sXeOXzna8Y2NidV1Wusp20N2zmK+0YzOz6Hs5IVi+frf08fojzVnUyuspJmy0WdozW4QOvLcNKWlFcJir50o8vMQopmhUyorK1u7iTo3jRD+zZ349Qar0tefFltai9eBTmmFOril7arnL/ETP/ETvwVJYXTrPh7XT5N77OHg+dIus6cyb/HmLfE2QasT7+3IMTbVx02zcoJ1vTAgPr1S5tJwdHPDcjTm7KAa2MPoO69PJFdQJWgQQCsEALCI7psQzhjsMaGf0VsQ5dUN+89ZUUL4xFVhfUPMf7YnyMvoU1uVNQwNZxt+OFyQU2x04IqbZgXYWdM7CWvrdTLjLs4c4qGQDXbqQHeV0ugcVnVu0iCAVsg6WyEAgIm66WsnBoQ5vfy3njIzbI0tqq23op/KB/Zwunpi349/y33956zSytZdsQV42vULMXqzJauI4fttQ1297uPfch9YGtz8UfbQLB/n88XePOsJePfpkpi+zf/mEuJtN2Owx464YmPLyty9L6tqiE0yc4j/f68Ku3qir7Gp8/8dfy6t0iYqAw0CaIUAAJbS7e4QKhVi9WTfL+/pLT8k2oe/Wt3bmVVKxd+m++/694C1cwKcHVSmL/jwshCZuzFJ2dWcBrbiiz15ZVVGr/5vmR2gVlnRz/M/xxbJ9D+8b0mwsWjnjfCUGf532/Giunr6NdIggFYIAEBCaDIne2Woj/3IXi73Lg7e8UT/J68Kc5G9ftp5svhCRpV17ouns/q+xcEHnx34+MrQ/qFO8jM72imfWd1j/ghPmXliE8s5DWxFeXWDzK/vwd52S8Z4W0+0OcV1e8+WGJsaGeDw2o09m3YLHRrh/Ow1PWRWu+FgATWBBgG0QgAAS+nKXUbXzQ9cNz+wtUvV1Gn//U16W7Z7/5Lg+5cEt2aJ/w/ylrcSZfrR6bk6qtZM8VszxS+9oHbv2ZK45IqLmdXpBTXlVQ1anXB1VEUGOIyPdl0R4yP/EvDz6VWZhdb1gu/nrwu/YmyrryeCve2S3hlubOqMx84mmnvfo/VHU7T2aLbKR7/k3jDN39iDOrfODvj+UEGD1QwM8t7OHGOjWQohZg/zjAyqe3ljVVxyRWllfQ9f+8Wjva+Z4uugMfpD1cmUCplHE7utjmkQrPLc/Ev72bnnZvfRHq2QtbW0AEBC2K09+XVamu288zrE2+7qib4yj0XJ+3p/PkfctuSV1v3we8GVMc2P5tfDz37+SM+NhwutJNpD58sOXywb3dvomKK9AjRv3hxh+gpf/imTOkCDAFohAIAFKSmCxj7dlfvVvu5ySZRdVPvNAa7/bM+7O3Jkfny/bU6g0poe4Xl8fZql7ljuiCvee7aUCkCDAFohAAAJYbt4f2fO4+vTusnO6nTin19erqrVctxtTnJO9U7j/aOiAh1mD/O0nmgvZFQ9/0NG29eTU1z3yOepHH0aBNAKAQBICC2vpLLhtneSnvk2vfvs8iubMn89VcKht1HvbM+WmfqPuYEKa/p5/r2dOW3sP1ZZo731ncSCsnoOPQ0CaIUAACSEllRdp/3gl5wpj57Zeryom+xyg1b3n+/SX/85i9pvu+KSK45cMjq2SnSI4/RBHtYTrU4n7v045fvfzRwdtKSy4frXL51Iqmh7JO5ORp+arqnT5hTXdsO6RIMAs1uhuNRaW2mFAAAkhM1cAx29VP74+rQx9596ekN6cYW133m4/b2k1zZnZRe19YL1XFrllc9feG9HDlXf1r29Tfbn+XmB1nbG3ftRyhPr0yprWtcp8XhSxaKn449essDIogqFGNPH6PA2n+3Os6E7kJZqEC5l19EgwGxfHCi3oVYIAGBMFx9lVKsTtfXa6lptSUVDTkldVmHthcyq8+lVxxLKy6sbbGhHMgpqX9mU+frPWTF9XacMdJ/Y3z3cz970xesbdPvjS7/am//rqWIt7/TuEnafKbmQUdUn2LHZqQN7OE0e4L77jHV1AvxkV+72uOLb5wUuHu3laNfCr1EXMqre3ZHz4+ECnYVqbJ9gR2/X5lu8iuqGt2QT7K7aIMTnO6VnVHA2wTyHLtXYXCsEAGhKERUVlZmZKYRIS0uSvgoNjbChHQgKCpLit1Fmxx/ibTekp3NkoGOvQIcefvbuTmoXB6WLg0qhELX1urKqhvzSuvSC2oSs6hNJ5UcTyksrGyh/4rcSbk6qSf3dx/d1HRDu7u+mcHFQqlWKqlptYVl9YnZ1XHLF7jMlp1MrLbvRv033f2R5SLOTXtuc9cqmTJsuf/MaBOo/8RM/8RM/8RN/N4zfIO/jPYS2Kr2gNr2gVogiigI2p7SyYdPRwk1HCzuyQRzft/n+okUV9e/vzKFBAAAA3ROjjALo+tQqxahezSeE72zLtq0O5AAAACSEANAKQyOcneybae5yS+o+3ZVH+QAAABJCAOiyxkW7Nfv9/7ZkVdfxNnYAAEBCCABdV0xzDxCm5des35dP4QAAABJCAOiynOyVg8Odm37/6qas+gZewwIAAEgIAaDrGt3bVa1SGHx5Kav6x8MFFA4AACAhBICubHx0M/1FX9qYoeXuIAAA6PZ4DyGALu7fG9L/vSGdcgAAAGiKO4QAAAAAQEIIAAAAACAhBAAAAACQEAIAAAAASAgBAAAAACSEAAAAAAASQgAAAAAACSEAAAAAgIQQAAAAAEBCCAAAAAAgIQQAAAAAkBACAAAAAEgIAQAAAAAkhAAAAAAAEkIAAAAAAAkhAAAAAICEEAAAAABAQggAAAAAICEEAAAAAJAQAgAAAABICAEAAAAAJIQAAAAAABJCAAAAAAAJIQAAAACQEAIAAAAASAgBAAAAACSEAAAAAAASQgAAAAAACSEAAAAAgIQQAAAAAEBCCAAAAAAgIQQAAAAAkBACAAAAAEgIAQAAAAAkhAAAAAAAEkIAAAAAAAkhAAAAAICEEAAAAABAQggAAAAAaCeKqKgo6dPhw/ulD6NHx1AuAAAAAND1GOR9aiFEZmZm4zkM/mvlgoKCWhvw9GmTn3v2SSHEVav+duHiJSuJf+6cmf9+8lEhxNLlq1NSLnfh8id+4id+4u+Y+Nve2j94/10rli8pL6+YOGVOszOs//LD3r2iGn9z5GjsLbfeRfkTP/ETP/ETv/XHL4Wh7krJ7oAB/ebPmzVy+DBfXx+1WpWXV5CenvHb7r2//Lq7pKSUHwPQAUYMH/ru26/KzzN1xoLi4pJmJy1ftvihB+6WPt9y611HjsZSpICx1n7smFGeHh609gAAtEUXSQjt7DSPPHTfgvmzG38ZGhocGho8duyoMaNH3vfAPzvtN4DAgM0/fSOEeOrp5374cbO1/DJhlVFh8qQJ+s9TJk8gIQSsvLVfefUN+s+ffvT2gAH9OEYAABLCjqZSqV59+b+jR40QQuw/8PvnX3x9/sLF2tq6nj17zJk1fcXyJRxmdJhjsSeGjZyo/+/vB361s9PEx19YtebvLS7r7Ow8YvgQIURycmrPnj0mT4r57/OvUKSAsdZ+6/ZfDhw41K6t/bPPvfzscy9T8gAAEkKrdsP1q6Xrgy+/2vDCS6/rv4+PvxAff+HrDT/MnTODIw3rNyFmrEajaWhoeOHl19947QV/f7++ffvEx1+gZIBmW/ugoKDS0jJaewAA2sLmXzvh4uL8t+uvEUKkpF5+6ZU3ms6QkZH53vufcKRh/aZMniCEOHnqzO+/Hy0oLBJCTGnUgxTo5tzcXGntAQCwOJu/Qzhl8gQ7OzshxPqvv9Nqta1d3NvL8/rrVk+cMM7Pz7e6uubkqTPvvvfR2XPnm84ZHh42buzo0aNGhAQH+fr62NnZlZaWXrqUuHf/wR83/lxTU9N45n59oz//9F2DNfzzkfv/+cj9jb+ZM++KZqMaOLD/9deuGjxogLOzc25u7r79hz78+POCgsJmZ7azs1u2dOG0qZMjIsKdnZ1KS8vOX7i4ddsvW7ftNCgQ06PKyc1rshXNksULpk+bHBnR08XFubS0LDcv/1z8+ePHT2VnZ5tR8jIGDxqwaOG8IUMG+vp4q9XqxKTkjT9t+f6HTQ0NDW3Z/cbjDebn5/953P2qq6tljnuH0Wg048aOEkLs3XtAp9Pt339w0cJ5kydPePPt9y2y/mVXLHr4wXuEEPMXrvDz873u2qsHDRzg5OSYnZO7Z8+Bjz75vNlxblpV7SVOTo7792wXQrz59vvvf/Cpn6/vDdevHj16RIC/X25u/pmz8Z98+uXFSwlt2UR77/uihfMe++cDQoh/3HHfwUOHm67Qz9d3y+YNSqXyp83bHn/iGSHEbWtv/NsNa86cOffeB5/c/o9bwkJDUlJTX37lzdjjcXf84+Z5c2c5OTkeP37y3/95ISsru+kKRwwfunjRvMGDB/p4e9XX16ekpu3Y+evX33xfW1vXXJ1v/mTcuXPX0WPHLXgymh6VkZOrhUa1tebOmdkxrf3NN11/89+vb/yNzCijbTFwQL9bb7nBxOMOAAAJYfOGDhkofThw8HBrlw0LC/nfa897e3vpU4sJMWNHjxpxy613xp083XhOV1eX7zd8brC4j4+3j4/32LGj1qxeefu6+5OSUyyyR9OmTr7lputVKpX035CQ4KtWLps7d+baW+86f8Fw2PTAwIA3XnshPDxM/42Xl+e4saPHjR29aOHcu+99uLy8ou0heXp6vPPmK1FREY234uXlGd2n19LFC8rKy/btO2iRfXdwcHjsnw/MmjnNII/t1zd64YK5d9/7cF5eftt3v8lx1xg77h1p1Mjhzs7OQoi9+w8KIfbuO7Ro4byoyJ4hIcHp6RkW3NCsWdNuW/t3pfKP3gFhoSHXrL5y7tyZt6y9MzEp2bLVvlevyHffftXdzU36rzTyR3iPUP0Tlc7Ozl9/+UHHnFmm7/uOnb/ee8/tzk5OixfNazYhXDB/trSSHTt/a/x9cHDQi88/rVarhRC9e0W98tJ/ftu1b87s6dLUsWNH/efpx667Ya3BLxqP/fNB/TxCCHt7+/79ovv3i14wb87a2+6S7hWbeDKuu/tBi5yMrY3KjEbVDGNGj+iA1r5jmF3CAACQEBqKiooUQlRVVWdmZrV22YceuDs7J/ehR544feach4f7gvmzb7npBjs7zb333L56zU2N59TpdCkplw8c/P3Q70cTk5KLioq1Wq23t9f4saPvXHdrYGDAa68+t3jp1fX19dL85+LP60cWkR/PMygoyOCbtTffkJae8dwLr544ccre3m7mjKl3rbvV3c3t5Rf/s2zFmorKSv2cGo3m5RefCQ8P0+l0H378+fc/bMrPLwgODrz2mqsWLZw3YvjQJx57+J77HtHPb3pUBtbdfktUVIROp3v3vY+3bNuRm5tvb2/n7+/XN7rPooXzGuobLHIolUrli8/9e+zYUUKIffsPff7l1/HxF2pr64KDA2fNnLZm9cqlSxa88+5HZu9+s8e9T5/eo0YONXbcO9KUyTFCiLS0DOktlL8fPlJbW2dnp5kyOeazz7+24IZuW/v3lNTLz7/w2slTZxwc7KUK5u3l+dILzyxfeW1tba3Z1d6wcVGrX3nxP3l5Bf9++vnY43GVlVXRfXrduvZGVxeXxqdWWzbRTvteVVW9bdsvVyxdOGnieA8P96b3ThcsmCOdUAavDPX09HjrnQ++Wv/t+HFj/vP0Y/b29nNmT3/q6ed27Nw1f96sB+67c9DA/o0zfIVC8ewzj0+eFCOEOPT70bff/fDChUtOTo6TJ8Xcte62qKiIl1545vobb2t8N0zmZJw9a7pFTkYzojKjUTVDv77RHdDaCyHeefcjfVMjvYfQsid7W0oYAAASQsMUwtPDXQiRk5ur0+lau3h9ff3Na9eVlZULIXJycqXubcuuWNSvb3RAgH92do5+zvLyiqXLVxssnpOT+/2Pm6qqq55+6l9BgQEjhg/5/fCxtu9UdXXNLWvvlDptVldXb/j2x4qKyn8/+ai/v9+KFUs++vgL/Zzz5s6UXoj87nsfv/PeH5cvKSmXn3jqvxqNZu6cmVMmTxgyZFBc3Kk25yoThRA7f9ml30pNTU1padmlS4nHYuMs9WLNJYvnS9ng+q+/e+6F/3+VX3Jy6tvvfLhjx2+DBvVvPL/Zu9/4uOfnF8gc9w6jUCgmThgvhNi3/6A+J4mNPTF27KgpkyZYNiGsqKi8ee2dUg/k6urqbzb8UF1V/fhjD4WGBi9eOO+bb3+wVLWfN2dmQWHRzWvXVVVVS9+cOn321n/cc/VVy/8/mMrKDjuzWrXv3/+46YqlCzUazby5s7748pvGKxk6dFBYaIgQoukvKbW1tR9+9HlDQ8P2Hb/efNP14T3CLqelS7N9s+GH22+72cnJsW90b31COH/eLCkr2LV7730P/EtKAGpra3/c+PPly+nvvfPawIH9Z8+avmXrDlNOxp82bbFIKZkRlRmNqhmtvXR/r71b+w6gL+FDvx+9fd19rSphAAAsn1LZdPTOzk4KhUIIUf3nFWerfPf9T9L1gd6uPfukD5ERPU1cyZEjf7wpLiws1CI7tXnLNoNH+LZu2yk9dzRn9szG30v/raqq/uSzrwxW8vafP2/Pnzuz7Vm3k5OjEMKgrCxu9aorhRC5eXkvv/pm06lJySk/bvzZIrtvkeNuWQMH9PPx8RZC7Nl3QP+l9HnQoAFeXp4W3NbGn342eB5185bt+fkFQojZjTqwtb3aBwcHPfX0c1V/PTe1Wu3nX3zdKWdWq/Y9Pv7ChYuXhBCLF80zWMmihfOkfHLb9l+bpLJ5+idds7NzhRD63E+n0+Xl5wshfH28/7/OX32llAk88+xLBreDjp84Kb2FUtpcR56MrY2qY04ua2jtLV7Cb779QWtLGAAAi7PtO4TS9YHZTp0+Y/CN/hE1NzeXpvMPHjRgwYI5gwb0Dwjwd3Jy1D+JJHFycrLITh07dsLgG51OF3s8bv682RE9ezg6OkhX2Eqlsn+/aCHEyVNnqqsNr5DS0zMys7KDAgPa/pZkrVabkno5MqLn3DkzDx46vGfvgfboyOTv79cjLFQIsXPnrrq6lgdUaMvut/a4dwBpfNGKiooTJ/7/fua+/YcevP8upVI5ccI4g2S4LY7Gnmh6iGOPx82aOa1vdG+lUmlwfM2u9hcuXrp0KdGUkDrmzGrtvv/ww+YHH7grMqLngAH9zpw592cwjjOmTRFC7Pxld0VFhbu7e+O1VVT8/zOrVVWVQoiKiv/v411VWSWEcHL+Y3e8vb169YoUQhz6/WizQ0YdORo7etSIQQP7qVQqKc/sgJPRjKg65uTq4Na+/TQu4aKi4taWMAAAJIR/UV5eodPpFAqFg6ODGYsXNXk0SP+okkatMUg/Hn7w7qVLFsoVpVplkZ3KzGxmEMKMzCwpDB8f77S0DCGEi4uzdK8gI6P5HpsZ6ZlBgQH+fn5tD+nd9z7+73+ecHR0ePH5p8vLK06dPhMff+H0mXjpl2yLCAsNlj5cSkgyZf627L7px73DTJoUI4Q4eOhI44flsrKyExKSoqIipkyaYMGEMKu556+kW9D29vaeHu760SzaWO1NGVhSqVQ++vC9HXNmtWrfhRBbtu24c91aBweHxYvm6RPCGdOnOjo6CCF+/KmZJ28bH776+gYhRN1fvqkXQthp7P6o82Eh0oczZ+ObjVbqx2hvb+/v55v559ikMidj019GzDkTzYqqA06uDmvt21sbSxgAABLCv9BqtcXFJZ6eHv5+fgqForUPlui0ps5/w/WrpWvWuLhTn3z21Zkz54qKS6Tf5p2dnPbt2WbBnWr2qq6m5o/hLhwdHP/84CAzv/57R0fHtoe085ddCoVi7S1/6xEW6uLiLA3jKYSoqalZ/80Pr//v7bbfppAG2BRCVDYaNUdGW3bf9OPeMcLDw8J7hAkhZkyfMmP6lKYzjB49Qn9nuO2qqmvkKpiTk/gzKWpjtS8yYZjEFcsWd9iZ1ap9lzKQnb/sXjB/9qyZ01548XWpRi1aMEcIkXo5rfG93OabFyPNkf5Gl8ufdX7tzTesvfmGRjMoxF9viLk0GoZH5mR87/1PPv70yzaejOZF1QEnl1arLSws8vb2au/Wvr21sYQBACAhNJSYlDxi+FBHR4egwICM1g89ZwqlUnn1yuVCiLiTp/9+yzqDPjwurhb+m+3g0Mzv3/b2f9xVqKyq+vPStlpmfv33VX/O30Y7dv62Y+dvET3DBw7sP2hg/5EjhoaEBNvb2197zcrioqKmT/G1lr6vnYn9Azt499vV1MkT5Wews7MbN3b0r7/tscjmHB3sZSqYvsTaXu1rGg1YauzMWrhgToedWabvu94PGzcvmD/b2clpxvTJmzZvCwsNGTJkkBDCIjdsy/+s8wZdZJtpptVqU07Gf9x2U0NDQxtPRrOj6gDx5y/GjB/Trq19B7DmEgYAkBDapLi40yOGDxVCjB83pvEggRYUGODv4eEuhNi8eVvTJzqiIiMsu7mgoIBz8YZ97YICA4UQWq1W/9xLeXlFVVW1o6NDcHBQs+sJDgkSQuQ2ecV8WyQlpyQlp2z86WchxIQJ455+8p8uLs6rV13Z9oTwctofY2/07hVp0kVVZ+x+O5k8eYIQ4uChw/+4476mU7f+/J2/n++UyRMslRAGBgUmJCYbfhkYIISora3Tv2KhA6p9YIC/m5trh51Zpu97o+blVHJyas+ePRYvnL9p87aFC+cKIRoaGjZv3tr2YNL+rPOP/PPJrdt+sZKTsY1RtavDR47FjB/Trq19G0n3LRVCYWIJnzx1zlKjNAMAYDalre/Arj37pTFIVl55RYs/uJpHY/fnEybNjWowa+ZU+cVr/xwixcTemyNGDDX4RqFQjBg+RAhxKSGxpuaPPm9arfbsuXghxOBBA+ztDe97hIQEBwUGCCFOnzlrkaia2rfv4HffbxRCeHt7OZr1VE9jOTm5qZfThBDTp0/WaFp+pKeNu289fHy8pdFxYo/HNTtDbOwJIUTM+LEqlWUepRs53LCCKZXKYUMHCyEuXLioT8zaWO074Mxqv31v7IeNm4UQQ4cO6tmzx/x5s4QQe/cdtMhLw/PzCxKTkoUQgwYOaOOqLHgyWjAqi9uydUd7t/ZtVFFZJYTwlB0W2JpLGABAQmiTSkpKP/18vRAiPDxs3e1rm84QFBhw49/WtGUT2dm50lXI+HGjDa8vRwydO6eF9zqUlpZKF5q9oky64zF/7mx/P9/G38yZNV26ibF1687G32/b9osQwtHR4dprrjJYyS03Xf/nJdROi0TVLOl9ABUVFRZ5vE1625ufr+9d625tOjU0NHjhgrmW2n3rMWXyBOmpodjY5hPCY7EnhBBubq7Dhw2xyBYXLZwnvc+tUZWb5evrI4TYsm2npaq9iWeWNLBH+23CvH1vbPPP26RyeOqJR/x8fYUQP27cbKl4Pv/iGyHEksXzpVeuN1c9Jt5043UdfDJaMCrLKioqbu/Wvo2SklOEED3CQrxlc0J9CRtrfjurhAEAJIS26r33P447eVoIcc3qK199+b8jRwx1cXG2t7eP7tNr3e23fPvNp31692rL+qurq3/btVe6dn/w/rvCQkPs7DSBgQHXX7fq1Zf/m52TK794bW2dNJrc3DkzFy+a5+3lKT9+uoOD/dtvvTJ2zEh7e3t3N7dlVyx69JH7hBDZ2TkbvvvxL5eqW7YlJCQJIW76+3W3rb0xIMBfo9GE9wh77J8PSBfTe/cdOH7iZBuj8vby/PabT+++87aY8WPCw8OcnZ0dHR1694p69JH7pJclbP55u0WO4/c/bDp85JgQYuWVV7z68n9Hjhzm7OxsZ6cJDw/7+43XfvX5h4GB/pbafesxedIEIURVVfW5+AvNznD0z9eQSKXdds7OTu+89cqokcPt7e3d3d1WLFvy0IN3CyHS0jIaPxrXxmpv4pl18NCRdt2EefveWHFxye49+4UQUnaUl5d/4OBhS8WzafPWffsP2dnZffDe67ffdnN0dG9HRweNRhMSErx0ycIvP3v/xef/HRDg38EnY2uj6sTWftDA/pZt7dtox45fhRAajebJJx4NDQ021qjqS/i//3nc2koYANANdYVn1mtr6267/Z7H//XQjOlTJsSMnRAz1uKbeP7F16Kje/cIC12xfMmK5Uv03+fm5d3/wL8+//Rd+cXfeffD/732gkaj+dejDzT+fs68K5rO/NbbH6y95W9vvP6iwVXpnXc/ZPDbf21t3V33PPS/11/oERb6txvW/O2Gv/w0fuLEqX8+9rR5UeU0fvROoYjoGR7RM1x6cbyBuJOnX3/jHYsUslarvee+Rx7754PNHsfz5y/+8MNmC+5+OxkxfOi7b79q8GXfvn2OH92r/+/UGQukx9WcnZ2lzsAnT51p/MaCxjIyMrOzcwIC/CdPivnv86+0PUKpgr395suNvywoLLr73of1HZItUu1N8e57H/foEdqumzBv3w1+qtCP/rr55+0WfPWfVqt94KHHHn343rlzZl5/3arrr1tlMMOu3fveee8jE0/Gw0eOWeRkbHVUXau1v/eeO65euczgSxcX58ancHl5xcQpc5oue+r02W+/27jsikVjx4zc+P3/P8y5aOlV+kcHrbyEAQAkhLaqqqr6gYce++rr7+bPnTl8+FAfH2+1SpWXl5+Wnrlr995fft3dxvUXFhatXnPTmtUrp02bFBIcXFdfl5WVs2fv/s8//7quvuW3qP9++NgNN9626uoVgwb29/LylH9G7tdde44eO37D9asHDxro6OiYk5O7b//BDz/+vLC5x5YyMrNWXn3DsisWTZs6KaJnuLOzU2lp2YWLCdu27dy8pYUrVxOjKigoXH7ltWPHjho1cnhISJCfr69Goy4sKj5//uKWrTvOxV+srLTYSJ6VlVUPPPTY+m++Wzh/zpAhg3x9fFQqZXJy6k+bt2749semj3i1ZfetQcz4MVKxG3uAUHL02IkF82f7+/v17dsn3siNRNNt3bYz7uTp6669esCAfo4Ojjk5uXv27v/w48+bDqnSxmpviuKS0vbehHn73tiRo7EZGZnS8EWbLDGcTGPV1dWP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27b92n4bcnJyHDZskBDi+PGTrXoyZciQgdIVINcngCm6QpdR6UNDg7ZxJxP9nxOdThQWFrZxK1u37gwM9Pf29ho1atioUf//Q2lpadk33/xw003XyS++e/e+VauuVKlUCxfOafz9Sy+90fi/vr4+vr4+0ltrDSQlpfzyy57GuZn0w3laWoaxB6yLiopLSkrd3d369Om1ZctOg6m//bZ36tSJa9asbPxleXnF+vXfGfThkV+kqqpaZhGrEh4edt11Vxt86ePjLT3ILnnuuVfb/jCk6cexVVWltLSsaYXs379P//59TKmQFRWV69d/t2rVcgcH+4UL5+jXX1VV/dtve+bOndn2Em7jadJl1NXVJyen9O4d5eXlIYzfHpQuPdev/2716hXe3l4TJ46bOHFc46mpqWk//LC58Tf6d/EFBQU88si9za7z/fc/bUt3uw5gdvNlRh3W6XQbNvy4YMHsQYP6x8SMiYkZYzDD+fMXm32DtunKysq/+eaHq666wtnZadmyRY2rwZ49+6WLZmNniunnb4edjzt2/Hbddas0GvWkSeP1907Lyys2bdq2cuVSs//SNW6+WlvtrepPduMdmT17+pgxIwyWdXCwb/w3pbq65tlnX248g1arW7/++0WL5vbvH927d6TBmyqzsrINxmWR2Zdff927ZMk8+X1pnM3qdBZ7smPChD+OmkFUBtcMZo8pqjd69AiNRqPVaqU7q6aThpOpr69vp+7iAAmhtSWEpdKboDMzsxoPY52Xly89cFJWVtb2ATArKirfffeTceNG9evXx9PTs6GhoaSk5MKFhIMHD5sy4FViYspHH30+ZszIkJAgFxfnZp8KKC+vePPN9yMjIyIienh6erq5uahUqoqKyqys7FOnzp47d77xj829ekX8eVP0ssx2k5NThwwZ6O7uFhQUoH9NtuT06XNpaRnjx48JCQnSaDSlpaUXLlzat++QTDrU7CKXLiXn5uZzIpl3HM2rKo0r5KBBA1xdXUyskKmpaW+++cGECWOjoiJcXJwrK6uSk1N3794v5S2ipXFE2/s06UouXEiQxsSTTwilzOfttz8cMWJo3759fH197O3tqqqqs7NzT58+e+rUmXZ6mUTnakvzZVCHa2pqExKS5OtwXV3d999vOnIkdujQQT16hLq6uqpUqtLS0qSk1NjYuKYvTDNDUlLKm29+EBMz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";


// Manual de onboarding para clientes nuevos (/onboarding). Página estática
// autocontenida: las respuestas viven solo en el navegador del cliente
// (localStorage), no se envían a ningún servidor. noindex.
const ONBOARDING_HTML = `<!DOCTYPE html><html lang="es"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Manual de Onboarding — Atiéndeme la Pyme</title>
<meta name="description" content="Manual de onboarding para clientes nuevos de Atiéndeme la Pyme.">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0A0A0A">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Space+Grotesk:wght@700&display=swap" rel="stylesheet">
<style>
:root{--bg:#0A0A0A;--panel:#0F0F0F;--line:#242424;--line-hard:#EDEDE8;--text:#EDEDE8;--muted:#8A8A82;--muted2:#7D7D74;--accent:#E8A33D;--ok:#43D17C;--ink:#0A0A0A;--ease:cubic-bezier(0.23,1,0.32,1);}
*{box-sizing:border-box;border-radius:0 !important;}
html{scroll-behavior:smooth;scrollbar-color:var(--accent) var(--bg);}
body{margin:0;background:var(--bg);color:var(--text);font-family:'JetBrains Mono',ui-monospace,monospace;font-size:14px;line-height:1.6;-webkit-font-smoothing:antialiased;overflow-x:hidden;}
::selection{background:var(--accent);color:var(--ink);}
a{color:var(--text);text-decoration:none;transition:color 150ms var(--ease);}
a:hover{color:var(--accent);}
button{font-family:inherit;cursor:pointer;}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}
@media (prefers-reduced-motion: reduce){
  *,*::before,*::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}
}
@keyframes blink{0%,49%{opacity:1;}50%,100%{opacity:0;}}
.grid-bg{position:fixed;inset:0;z-index:0;pointer-events:none;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:64px 64px;opacity:.35;}
.wrap{max-width:1180px;margin:0 auto;position:relative;z-index:1;border-left:1px solid var(--line);border-right:1px solid var(--line);background:var(--bg);}
.label{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);}
.label b{color:var(--accent);font-weight:400;}

/* nav */
.nav-header{position:fixed;top:0;left:0;width:100%;z-index:50;display:flex;align-items:stretch;justify-content:space-between;background:var(--bg);border-bottom:2px solid var(--line-hard);}
.nav-logo{font-weight:800;font-size:13px;letter-spacing:.06em;text-transform:uppercase;padding:18px 20px;display:flex;align-items:center;gap:10px;}
.nav-logo .cursor{display:inline-block;width:9px;height:16px;background:var(--accent);animation:blink 1.1s steps(1) infinite;}
.nav-toggle{display:inline-flex;align-items:center;gap:10px;background:var(--bg);border:none;border-left:2px solid var(--line-hard);padding:0 26px;color:var(--text);font-weight:700;font-size:12px;letter-spacing:.14em;text-transform:uppercase;transition:background 150ms var(--ease),color 150ms var(--ease);}
.nav-toggle:hover{background:var(--accent);color:var(--ink);}
body.menu-open .nav-toggle{background:var(--text);color:var(--ink);}
.nav-toggle .bars{position:relative;width:14px;height:10px;flex:0 0 14px;}
.nav-toggle .bars span{position:absolute;left:0;width:100%;height:2px;background:currentColor;transition:transform 200ms var(--ease);}
.nav-toggle .bars span:nth-child(1){top:0;}
.nav-toggle .bars span:nth-child(2){bottom:0;}
body.menu-open .nav-toggle .bars span:nth-child(1){transform:translateY(4px) rotate(45deg);}
body.menu-open .nav-toggle .bars span:nth-child(2){transform:translateY(-4px) rotate(-45deg);}
.menu-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.7);opacity:0;pointer-events:none;transition:opacity 200ms var(--ease);z-index:39;}
body.menu-open .menu-overlay{opacity:1;pointer-events:auto;}
.menu-panel{position:fixed;top:0;right:0;height:100%;width:clamp(300px,36vw,420px);background:var(--bg);border-left:2px solid var(--line-hard);display:flex;flex-direction:column;padding:96px 32px 32px;overflow-y:auto;z-index:40;transform:translateX(105%);visibility:hidden;transition:transform 300ms var(--ease),visibility 0s linear 300ms;}
body.menu-open .menu-panel{transform:translateX(0);visibility:visible;transition:transform 300ms var(--ease),visibility 0s;}
.menu-list{list-style:none;margin:0 0 auto;padding:0;display:flex;flex-direction:column;counter-reset:mi;}
.menu-list li{counter-increment:mi;border-bottom:1px solid var(--line);}
.menu-list a{display:flex;align-items:baseline;gap:14px;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1.9rem;line-height:1.1;letter-spacing:-0.01em;text-transform:uppercase;padding:18px 2px;transition:color 150ms var(--ease),transform 150ms var(--ease);}
.menu-list a::before{content:'0' counter(mi);font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:400;color:var(--accent);}
.menu-list a:hover{color:var(--accent);transform:translateX(10px);}
.menu-socials{margin-top:2.5rem;padding-top:1.5rem;border-top:2px solid var(--line-hard);display:flex;flex-direction:column;gap:.75rem;}
.menu-socials-title{margin:0;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);}
.menu-socials-list{list-style:none;margin:0;padding:0;display:flex;gap:1.4rem;flex-wrap:wrap;}
.menu-socials-list a{font-size:13px;color:var(--muted);display:inline-block;padding:10px 4px;}
.menu-socials-list a:hover{color:var(--accent);}

/* hero */
.legal-hero{padding:150px 40px 60px;border-bottom:2px solid var(--line-hard);}
.sign-badge{display:inline-flex;align-items:center;gap:10px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--text);border:1px solid var(--accent);padding:8px 14px;background:var(--bg);box-shadow:4px 4px 0 var(--accent);}
.sign-badge .dot{width:8px;height:8px;background:var(--ok);animation:blink 1.4s steps(1) infinite;}
.legal-hero h1{margin:28px 0 0;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:clamp(32px,6vw,58px);line-height:1;letter-spacing:-0.02em;text-transform:uppercase;}
.legal-hero .sub{margin:20px 0 0;max-width:640px;font-size:14px;line-height:1.75;color:var(--muted);}

/* clauses */
.clause{padding:36px 40px;border-bottom:1px solid var(--line);position:relative;}
.clause .num{display:inline-block;font-size:11px;letter-spacing:.1em;color:var(--muted);border:1px solid var(--line-hard);padding:4px 10px;margin-bottom:14px;}
.clause h2{margin:0 0 14px;font-family:'Space Grotesk',sans-serif;font-size:19px;font-weight:700;letter-spacing:-0.01em;text-transform:uppercase;color:var(--accent);}
.clause p{margin:0 0 12px;font-size:13.5px;line-height:1.8;color:var(--muted);}
.clause p:last-child{margin-bottom:0;}
.clause p strong{color:var(--text);font-weight:700;}
.clause a{color:var(--accent);text-decoration:underline;text-underline-offset:2px;}
.clause ul{margin:0 0 12px 20px;padding:0;color:var(--muted);font-size:13.5px;line-height:1.8;}
.clause ul:last-child{margin-bottom:0;}
.clause ul li{margin-bottom:4px;}
.clause ul strong{color:var(--text);}

/* cta */
.legal-cta{padding:56px 40px;text-align:center;border-bottom:2px solid var(--line-hard);}
.legal-cta p{margin:0 0 24px;color:var(--muted);font-size:13.5px;}
.btn-primary{display:inline-block;background:var(--accent);color:var(--ink);font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:16px 30px;border:2px solid var(--accent);box-shadow:5px 5px 0 var(--line-hard);transition:transform 150ms var(--ease),box-shadow 150ms var(--ease);}
.btn-primary:hover{transform:translate(-2px,-2px);box-shadow:7px 7px 0 var(--line-hard);color:var(--ink);}

footer{padding:0;display:flex;flex-wrap:wrap;align-items:stretch;justify-content:space-between;font-size:11px;letter-spacing:.06em;color:var(--muted2);}
footer .cell{padding:20px 24px;display:flex;align-items:center;gap:8px;}
footer .cell .ok-dot{width:7px;height:7px;background:var(--ok);display:inline-block;animation:blink 1.4s steps(1) infinite;}
footer .links{display:flex;align-items:stretch;}
footer .links a{color:var(--muted2);padding:20px 20px;display:flex;align-items:center;border-left:1px solid var(--line);text-transform:uppercase;}
footer .links a:hover{color:var(--accent);background:var(--panel);}

@media (max-width:640px){
  .legal-hero{padding:120px 20px 40px;}
  .clause{padding:28px 20px;}
  .legal-cta{padding:40px 20px;}
  .menu-panel{width:min(calc(100vw - 16px),320px);padding:88px 20px 20px;}
  .menu-list a{font-size:1.4rem;}
}

/* onboarding: marco del sitio, pero el formulario se lee en letra normal */
:root{--sans:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;}
.save-pill{color:var(--ok);font-size:11px;letter-spacing:.1em;text-transform:uppercase;opacity:0;transition:opacity 200ms var(--ease);}
.save-pill.show{opacity:1;}
.legal-hero .sub{font-family:var(--sans);font-size:15.5px;line-height:1.7;color:var(--muted);max-width:60ch;}
.ob-rule{margin:24px 0 0;max-width:62ch;border:1px solid var(--line-hard);border-left:2px solid var(--accent);background:var(--panel);padding:14px 16px;font-family:var(--sans);font-size:14px;line-height:1.65;color:var(--muted);}
.ob-rule b{color:var(--accent);font-family:'JetBrains Mono',monospace;margin-right:6px;}
.ob-help{margin:18px 0 0;font-family:var(--sans);font-size:14px;color:var(--muted);}
.ob-help a{color:var(--accent);text-decoration:underline;text-underline-offset:3px;}

/* navegación de pasos */
.ob-jump{display:flex;flex-wrap:wrap;border-bottom:1px solid var(--line);position:sticky;top:64px;background:var(--bg);z-index:20;}
.ob-jump button{display:flex;min-height:44px;align-items:center;gap:8px;background:none;border:0;border-right:1px solid var(--line);color:var(--muted);font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.1em;text-transform:uppercase;padding:14px 16px;transition:color 150ms var(--ease),background 150ms var(--ease);}
.ob-jump button:hover{color:var(--text);background:var(--panel);}
.ob-jump button[aria-current="step"]{color:var(--ink);background:var(--accent);font-weight:700;}
.ob-jump button i{width:7px;height:7px;background:var(--line-hard);opacity:.3;flex-shrink:0;}
.ob-jump button.has-progress i{background:var(--accent);opacity:1;}
.ob-jump button.is-done i{background:var(--ok);opacity:1;}
.ob-jump button[aria-current="step"] i{background:var(--ink);opacity:1;}

.ob-steps-foot{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:22px 40px;border-bottom:1px solid var(--line);flex-wrap:wrap;}
.ob-steps-foot .btn-primary,.ob-steps-foot .btn-ghost{padding:13px 22px;font-size:12px;}
.ob-steps-foot button:disabled{opacity:.35;cursor:default;}
.step-progress{flex:1;min-width:180px;display:flex;flex-direction:column;gap:7px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);}
.step-progress .done{color:var(--ok);}

/* secciones */
.block{padding:40px;border-bottom:1px solid var(--line);font-family:var(--sans);}
.block .num{display:inline-block;font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);border:1px solid var(--line-hard);padding:4px 10px;}
.block h2{margin:14px 0 0;font-family:'Space Grotesk',sans-serif;font-size:26px;font-weight:700;letter-spacing:-0.01em;text-transform:uppercase;color:var(--accent);}
.block .intro{margin:12px 0 0;max-width:62ch;font-size:15.5px;line-height:1.7;color:var(--muted);}
h3.sub{margin:36px 0 14px;font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);font-weight:400;}
h3.sub b{color:var(--accent);font-weight:400;}

/* preguntas y campos */
.field-group{margin:0 0 22px;max-width:640px;}
.field-group .q{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap;font-size:16px;line-height:1.45;color:var(--text);}
.field-group .q .filled-dot{width:7px;height:7px;background:var(--line-hard);flex-shrink:0;opacity:.3;transition:background 150ms var(--ease),opacity 150ms var(--ease);}
.field-group .q .filled-dot.on{background:var(--ok);opacity:1;}
.tag-ess{font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--accent);border:1px solid var(--accent);padding:1px 6px;}
.field-group .hint{margin:6px 0 10px;font-size:14px;line-height:1.6;color:var(--muted);}
.field-group input[type=text],.field-group textarea{width:100%;background:var(--panel);border:1px solid var(--line);color:var(--text);font-family:var(--sans);font-size:15px;padding:12px 13px;transition:border-color 150ms var(--ease);}
.field-group textarea{min-height:92px;resize:vertical;line-height:1.6;}
.field-group input[type=text]:focus,.field-group textarea:focus{outline:none;border-color:var(--accent);}
.field-group ::placeholder{color:var(--muted2);}
.field-row{display:grid;grid-template-columns:1fr 1fr;gap:18px;max-width:640px;}

details.what{margin-top:10px;font-size:14px;color:var(--muted);}
details.what summary{cursor:pointer;color:var(--accent);text-underline-offset:3px;}
details.what summary:hover{text-decoration:underline;}
details.what p{margin:8px 0 0;line-height:1.65;max-width:60ch;border-left:1px solid var(--line-hard);padding-left:12px;}

/* opciones rápidas */
.chips{list-style:none;display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0;padding:0;}
.chips .chip{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--line);background:var(--panel);padding:9px 13px;font-size:14px;color:var(--text);cursor:pointer;transition:border-color 150ms var(--ease),background 150ms var(--ease);}
.chips .chip:hover{border-color:var(--muted);}
.chips .chip input{appearance:none;-webkit-appearance:none;width:13px;height:13px;border:2px solid var(--line-hard);background:transparent;cursor:pointer;flex-shrink:0;}
.chips .chip input:checked{background:var(--accent);border-color:var(--accent);}
.chips .chip:has(input:checked){border-color:var(--accent);background:rgba(232,163,61,.08);}

/* casillas */
.checklist{list-style:none;margin:0;padding:0;border-top:1px solid var(--line);max-width:760px;}
.check-item{border-bottom:1px solid var(--line);transition:background 150ms var(--ease);}
/* Toda la fila (casilla + texto) es el <label>: se marca tocando cualquier parte. */
.check-item label{display:flex;gap:14px;align-items:flex-start;padding:14px 4px;cursor:pointer;}
.check-item:hover{background:var(--panel);}
.check-item input{appearance:none;-webkit-appearance:none;width:17px;height:17px;margin:2px 0 0;flex-shrink:0;border:2px solid var(--line-hard);background:var(--bg);cursor:pointer;position:relative;}
.check-item input:checked{background:var(--accent);border-color:var(--accent);}
.check-item input:checked::after{content:'';position:absolute;left:4px;top:0;width:4px;height:9px;border:solid var(--ink);border-width:0 2px 2px 0;transform:rotate(45deg);}
.check-item .label-txt{font-size:15px;line-height:1.55;color:var(--text);}
.check-item input:checked ~ .label-txt{color:var(--muted2);}
.check-item .sub-note{display:block;color:var(--muted);font-size:13.5px;line-height:1.55;margin-top:5px;}

.note{margin:22px 0 0;max-width:62ch;font-size:14px;line-height:1.7;color:var(--muted);border-left:1px solid var(--line-hard);padding-left:14px;}
.steps{list-style:none;margin:0;padding:0;display:grid;gap:12px;max-width:62ch;}
.steps li{display:flex;gap:14px;font-size:15px;line-height:1.6;color:var(--muted);}
.steps .n{font-family:'JetBrains Mono',monospace;color:var(--accent);font-size:11px;letter-spacing:.1em;flex-shrink:0;padding-top:4px;}

/* tabla de páginas */
.table-scroll{overflow-x:auto;margin-top:6px;}
table.matrix{width:100%;border-collapse:collapse;font-size:14.5px;min-width:520px;}
table.matrix th,table.matrix td{border-bottom:1px solid var(--line);text-align:left;padding:12px 10px;}
table.matrix th{font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);font-weight:400;}
table.matrix td:first-child{color:var(--text);}
table.matrix input[type=text]{width:100%;background:transparent;border:0;border-bottom:1px solid var(--line);color:var(--muted);font-family:var(--sans);font-size:14px;padding:5px 0;}
table.matrix input[type=text]:focus{outline:none;border-bottom-color:var(--accent);}
table.matrix select{background:var(--panel);color:var(--text);border:1px solid var(--line);font-family:var(--sans);font-size:14px;padding:6px 8px;}
table.matrix select:focus{outline:none;border-color:var(--accent);}

/* resumen */
.summary-grid{display:grid;gap:0;margin:20px 0 0;border-top:1px solid var(--line);max-width:640px;}
.summary-row{border-bottom:1px solid var(--line);padding:14px 4px;}
.summary-head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;}
.summary-row .name{font-size:15px;color:var(--text);}
.summary-row .stat{font-family:'JetBrains Mono',monospace;font-size:12px;color:var(--muted);}
.summary-row .stat.done{color:var(--ok);}
.bar-track{display:block;height:3px;background:var(--line);margin-top:9px;}
.bar-fill{display:block;height:100%;background:var(--accent);width:0;transition:width 200ms var(--ease);}

.ob-actions{display:flex;flex-wrap:wrap;gap:14px;margin-top:18px;}
.btn-ghost{display:inline-block;background:var(--bg);color:var(--text);border:2px solid var(--line-hard);font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:16px 30px;transition:background 150ms var(--ease),color 150ms var(--ease);}
.btn-ghost:hover{background:var(--text);color:var(--ink);}
.export-out{display:none;width:100%;max-width:760px;min-height:220px;margin-top:18px;background:var(--panel);border:1px solid var(--line);color:var(--muted);font-family:'JetBrains Mono',ui-monospace,monospace;font-size:12px;line-height:1.7;padding:14px;white-space:pre-wrap;}
.legal-cta p{font-family:var(--sans);font-size:15px;}

@media (max-width:640px){
  .block{padding:28px 20px;}
  .ob-steps-foot{padding:18px 20px;}
  .ob-jump{top:59px;}
  .ob-jump button{flex:1 1 auto;justify-content:center;min-height:44px;padding:12px 10px;font-size:11px;letter-spacing:.06em;}
  .field-row{grid-template-columns:1fr;}
  .ob-actions .btn-primary,.ob-actions .btn-ghost{width:100%;text-align:center;}
  .ob-steps-foot .btn-primary,.ob-steps-foot .btn-ghost{flex:1;}
}
</style>
</head>
<body>
<div class="grid-bg"></div>
<header class="nav-header">
  <div class="nav-logo"><svg class="brand-mark" width="26" height="26" viewBox="0 0 64 64" aria-hidden="true" focusable="false" style="flex-shrink:0"><rect width="64" height="64" fill="var(--bg)"/><text x="10" y="48" font-family="'Space Grotesk','Arial Black',sans-serif" font-weight="700" font-size="42" fill="var(--text)">a</text><rect x="40" y="16" width="13" height="34" fill="var(--accent)"/></svg>ATIÉNDEME_LA_PYME<span class="cursor"></span></div>
  <button class="nav-toggle" id="menuToggle" aria-label="Abrir menú" aria-expanded="false" aria-controls="menuPanel">
    <span class="bars"><span></span><span></span></span>
    Menú
  </button>
</header>
<div class="menu-overlay" id="menuOverlay"></div>
<nav class="menu-panel" id="menuPanel" aria-label="Navegación principal">
  <ul class="menu-list">
    <li><a href="/#solucion" class="menu-link">Solución</a></li>
    <li><a href="/#canales" class="menu-link">Canales</a></li>
    <li><a href="/#precios" class="menu-link">Precios</a></li>
    <li><a href="/#faq" class="menu-link">FAQ</a></li>
    <li><a href="/#contacto" class="menu-link">Agendar demo</a></li>
  </ul>
  <div class="menu-socials">
    <p class="menu-socials-title">Síguenos</p>
    <div class="menu-socials-list">
      <a href="https://instagram.com/atiendemelapyme" target="_blank" rel="noopener">Instagram</a>
      <a href="https://wa.me/56922053594" target="_blank" rel="noopener">WhatsApp</a>
      <a href="mailto:hola@atiendemelapyme.cl">Correo</a>
    </div>
  </div>
</nav>
<main class="wrap">

  <section class="legal-hero">
    <span class="sign-badge"><span class="dot"></span><span id="progressPill">Paso 1 de 5</span></span>
    <h1>Manual de onboarding</h1>
    <p class="sub">Esto es lo que necesitamos para poner en marcha tu proyecto. Vamos por partes: una sección a la vez, y se guarda solo en tu navegador. Puedes cerrar la página y volver cuando quieras. <span class="save-pill" id="savePill">guardado ✓</span></p>
    <div class="ob-rule"><b>//</b> Nunca escribas contraseñas ni claves acá. Para darnos acceso, nos invitas desde tu propia cuenta o usamos un gestor de contraseñas compartido: te explicamos cómo en el paso 1.</div>
    <p class="ob-help">¿Prefieres contárnoslo hablando? <a href="https://wa.me/56922053594?text=Hola%2C%20quiero%20llenar%20el%20manual%20de%20onboarding%20con%20ustedes" target="_blank" rel="noopener">Escríbenos por WhatsApp</a> y lo llenamos juntos.</p>
  </section>

  <nav class="ob-jump" id="stepNav" aria-label="Pasos del manual">
    <button type="button" data-goto="0"><i></i>1. Accesos</button>
    <button type="button" data-goto="1"><i></i>2. Tu marca</button>
    <button type="button" data-goto="2"><i></i>3. Tu asistente</button>
    <button type="button" data-goto="3"><i></i>4. Redes</button>
    <button type="button" data-goto="4"><i></i>5. Enviar</button>
  </nav>

  <section class="block" id="s1" data-step data-section="Accesos y Credenciales">
    <span class="num">Paso 1 de 5</span>
    <h2>Accesos</h2>
    <p class="intro">Para trabajar en tu sitio necesitamos poder entrar a donde vive hoy. Si no sabes alguna respuesta, déjala en blanco: la vemos juntos.</p>

    <h3 class="sub"><b>//</b> tu dirección en internet</h3>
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

    <h3 class="sub"><b>//</b> cómo nos darás acceso</h3>
    <ul class="checklist">
      <li class="check-item"><label><input type="checkbox" data-id="s1-invite"><span class="label-txt">Los invito desde mi cuenta, como se invita a alguien a un documento<span class="sub-note">Es la forma que preferimos: así nunca compartes tu contraseña</span></span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s1-pwmanager"><span class="label-txt">Prefiero usar un gestor de contraseñas compartido<span class="sub-note">Tipo 1Password o Bitwarden. Si no usas ninguno, mejor la opción de arriba</span></span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s1-helpaccess"><span class="label-txt">No sé cómo dar acceso — necesito que me guíen</span></label></li>
    </ul>
    <div class="ob-rule"><b>//</b> No escribas contraseñas ni claves en esta página bajo ningún motivo.</div>

    <h3 class="sub"><b>//</b> estadísticas de visitas</h3>
    <ul class="checklist">
      <li class="check-item"><label><input type="checkbox" data-id="s1-ga"><span class="label-txt">Ya mido las visitas de mi sitio y puedo darles acceso<span class="sub-note">Google Analytics o Search Console</span></span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s1-noanalytics"><span class="label-txt">No mido nada todavía — háganlo ustedes y déjenme como dueño</span></label></li>
    </ul>
  </section>

  <section class="block" id="s2" data-step data-section="Identidad Visual" hidden>
    <span class="num">Paso 2 de 5</span>
    <h2>Tu marca</h2>
    <p class="intro">Con esto armamos la cara de tu negocio: lo que ve un cliente cuando entra a tu sitio.</p>

    <h3 class="sub"><b>//</b> lo básico</h3>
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

    <h3 class="sub"><b>//</b> cómo te contactan</h3>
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

    <h3 class="sub"><b>//</b> imágenes y colores</h3>
    <ul class="checklist">
      <li class="check-item"><label><input type="checkbox" data-id="s2-logo"><span class="label-txt">Tengo mi logo y se los voy a enviar<span class="sub-note">El archivo de mejor calidad que tengas; si solo tienes el de Instagram, sirve igual para empezar</span></span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s2-photos"><span class="label-txt">Tengo fotos de mi negocio y se las voy a enviar<span class="sub-note">Productos, local, equipo. Fotos reales de celular funcionan mejor que fotos de banco de imágenes</span></span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s2-nophotos"><span class="label-txt">No tengo fotos ni logo — quiero ver qué alternativas hay</span></label></li>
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

    <h3 class="sub"><b>//</b> qué páginas quieres</h3>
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

    <h3 class="sub"><b>//</b> cómo habla</h3>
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

    <h3 class="sub"><b>//</b> lo que más te preguntan</h3>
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

    <h3 class="sub"><b>//</b> qué quieres que haga</h3>
    <ul class="checklist">
      <li class="check-item"><label><input type="checkbox" data-id="s3-uc1"><span class="label-txt">Responder las preguntas de siempre</span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s3-uc2"><span class="label-txt">Recomendar productos o servicios</span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s3-uc3"><span class="label-txt">Agendar horas o reservas</span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s3-uc4"><span class="label-txt">Tomar pedidos</span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s3-uc5"><span class="label-txt">Dar precios o cotizar</span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s3-uc6"><span class="label-txt">Pedir el contacto de quien escribe, para que tú lo sigas después</span></label></li>
    </ul>

    <h3 class="sub"><b>//</b> cuándo te pasa la conversación a ti</h3>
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
      <h3 class="sub"><b>//</b> conecta tu instagram o facebook</h3>
      <p class="hint">Tocas el botón, inicias sesión en Instagram o Facebook y aceptas. Se abre en otra pestaña; cuando termines, vuelve acá.</p>
      <div class="ob-actions">
        <a class="btn-primary" data-connect="connect" target="_blank" rel="noopener">Conectar Instagram</a>
        <a class="btn-ghost" data-connect="connect-facebook" target="_blank" rel="noopener">Conectar Página de Facebook</a>
      </div>
      <p class="note" id="obCuentas" aria-live="polite"></p>

      <h3 class="sub"><b>//</b> tu agenda</h3>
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
          <li>Toca "Enviar". Vuelve acá y revisa que diga ✅.</li>
        </ol>
      </details>
      <div class="ob-actions"><button type="button" class="btn-ghost" id="obCheck">Revisar mi calendario</button></div>
      <p class="note" id="obCalendario" aria-live="polite"></p>
    </div>

    <h3 class="sub"><b>//</b> instagram y facebook</h3>
    <ul class="checklist">
      <li class="check-item"><label><input type="checkbox" data-id="s4-fbadmin"><span class="label-txt">Soy el dueño o administrador de mi página de Facebook</span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s4-igpro"><span class="label-txt">Mi Instagram es cuenta de empresa o creador<span class="sub-note">No es la cuenta personal. Se cambia gratis desde la app, en Configuración</span></span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s4-iglinked"><span class="label-txt">Mi Instagram está vinculado a mi página de Facebook</span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s4-nosenada"><span class="label-txt">No sé en qué estado están mis cuentas — revísenlo conmigo</span></label></li>
    </ul>
    <details class="what"><summary>¿Por qué me piden esto?</summary><p>Meta (la dueña de Instagram, Facebook y WhatsApp) solo deja que un asistente responda mensajes si la cuenta es de empresa y tú autorizas la conexión. Nosotros nunca te pedimos tu contraseña: tú aceptas desde tu propia cuenta y puedes desconectarnos cuando quieras.</p></details>

    <h3 class="sub"><b>//</b> whatsapp</h3>
    <div class="field-group">
      <div class="q"><span class="filled-dot" data-dot="s4-wanumber"></span>¿Qué número usarías para el asistente?</div>
      <p class="hint">Mejor uno distinto al personal. Puede ser un número nuevo o el del negocio.</p>
      <input type="text" data-id="s4-wanumber" placeholder="+56 9 ..." aria-label="Número para el asistente">
    </div>
    <ul class="checklist">
      <li class="check-item"><label><input type="checkbox" data-id="s4-waregistered"><span class="label-txt">Ese número ya tiene WhatsApp instalado hoy<span class="sub-note">Se puede usar igual, pero hay que liberarlo antes: te avisamos cómo</span></span></label></li>
      <li class="check-item"><label><input type="checkbox" data-id="s4-waverify"><span class="label-txt">Puedo recibir el código de verificación en ese número</span></label></li>
    </ul>

    <div class="ob-rule"><b>//</b> Algunos permisos de Instagram y Facebook los tiene que aprobar Meta, y puede tomar días o semanas. Te vamos contando en qué va.</div>
  </section>

  <section class="block" id="resumen" data-step hidden>
    <span class="num">Paso 5 de 5</span>
    <h2>Enviar</h2>
    <p class="intro">Esto es lo que llevas. Con lo esencial listo ya podemos empezar: el resto lo completamos en el camino.</p>
    <div class="summary-grid" id="summaryGrid"></div>

    <div data-personal hidden>
      <h3 class="sub"><b>//</b> envíanos tus respuestas</h3>
      <p class="note" style="margin-top:0;">Nos llegan directo, no tienes que copiar nada. Puedes volver a enviarlas si después completas algo más.</p>
      <div class="ob-actions"><button type="button" class="btn-primary" id="obSend">Enviar a Atiéndeme la Pyme</button></div>
      <p class="note" id="obSent" aria-live="polite"></p>
    </div>

    <h3 class="sub" data-generic><b>//</b> cómo nos lo envías</h3>
    <p class="note" style="margin-top:0;" data-generic>Tus respuestas están guardadas solo en este navegador, así que hay que enviárnoslas: presiona copiar y pégalas en un correo o WhatsApp.</p>
    <div class="ob-actions">
      <button class="btn-primary" id="exportBtn">Copiar mis respuestas</button>
      <a class="btn-ghost" href="https://wa.me/56922053594?text=Hola%2C%20te%20env%C3%ADo%20mis%20respuestas%20del%20manual%20de%20onboarding%3A" target="_blank" rel="noopener">Abrir WhatsApp</a>
      <a class="btn-ghost" href="mailto:hola@atiendemelapyme.cl?subject=Manual%20de%20onboarding">Abrir correo</a>
    </div>
    <textarea class="export-out" id="exportOut" readonly aria-label="Respuestas para copiar"></textarea>

    <h3 class="sub"><b>//</b> qué pasa después</h3>
    <ol class="steps">
      <li><span class="n">01</span><span>Revisamos todo y te decimos si falta algo.</span></li>
      <li><span class="n">02</span><span>Construimos el sitio, entrenamos a tu asistente y conectamos tus redes.</span></li>
      <li><span class="n">03</span><span>Te mostramos avances antes de publicar nada.</span></li>
      <li><span class="n">04</span><span>Coordinamos contigo la fecha de lanzamiento.</span></li>
    </ol>

    <p class="note">Si el computador es compartido, borra tus respuestas cuando ya nos las hayas enviado.</p>
    <div class="ob-actions"><button class="btn-ghost" id="resetBtn">Borrar mis respuestas</button></div>
  </section>

  <nav class="ob-steps-foot" aria-label="Navegación entre pasos">
    <button type="button" class="btn-ghost" id="prevStep">← Anterior</button>
    <span class="step-progress"><span class="bar-track"><span class="bar-fill" id="stepBar"></span></span><span id="essentialHint"></span></span>
    <button type="button" class="btn-primary" id="nextStep">Siguiente →</button>
  </nav>

  <section class="legal-cta">
    <p>¿Te trabaste en alguna pregunta? No te frenes: escríbenos y la completamos juntos.</p>
    <a class="btn-primary" href="https://wa.me/56922053594?text=Hola%2C%20tengo%20una%20duda%20con%20el%20manual%20de%20onboarding" target="_blank" rel="noopener">Preguntar por WhatsApp</a>
  </section>

  <footer>
    <span class="cell"><span class="ok-dot"></span>SYS.OK — © 2026 ATIÉNDEME LA PYME · HIGH LIFE SPA · RUT 77.794.178-K</span>
    <div class="links">
      <a href="/terminos">Términos</a>
      <a href="/privacidad">Privacidad</a>
      <a href="mailto:hola@atiendemelapyme.cl">Contacto</a>
    </div>
  </footer>

</main>
<script>
const menuOverlay = document.getElementById('menuOverlay');
document.addEventListener('click', (e) => {
  if (e.target.closest('#menuToggle')) { document.body.classList.toggle('menu-open'); syncMenu(); return; }
  if (e.target === menuOverlay || e.target.closest('.menu-link')) { document.body.classList.remove('menu-open'); syncMenu(); }
});
function syncMenu(){ document.getElementById('menuToggle').setAttribute('aria-expanded', document.body.classList.contains('menu-open')); }
document.addEventListener('keydown', (e)=>{ if(e.key==='Escape' && document.body.classList.contains('menu-open')){ document.body.classList.remove('menu-open'); syncMenu(); } });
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
    document.getElementById('prevStep').disabled = current === 0;
    var next = document.getElementById('nextStep');
    next.disabled = current === steps.length - 1;
    next.textContent = current === steps.length - 2 ? 'Ir a enviar →' : 'Siguiente →';
    try { localStorage.setItem(STEP_KEY, String(current)); } catch(e) {}
    if (scroll) {
      var top = document.querySelector('#stepNav').getBoundingClientRect().top + window.scrollY - 70;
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
      ? 'Lo esencial está listo ✓'
      : filled + ' de ' + essentials.length + ' datos esenciales';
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
      btn.textContent = ok ? '✓ Copiado — pégalo en tu correo o WhatsApp' : 'Selecciona el texto de abajo y cópialo';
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
    ok: '✅ Listo: tu calendario está compartido con el permiso correcto.',
    lectura: '⚠️ Está compartido, pero solo para ver. Cambia el permiso a "Hacer cambios en los eventos".',
    pendiente: 'Todavía no vemos tu calendario. Sigue los pasos de arriba y vuelve a revisar (a veces tarda un minuto).'
  };
  function refresh(){
    var cal = (state['s4-calendar'] || '').trim();
    fetch(base + '/estado' + (cal ? '?cal=' + encodeURIComponent(cal) : '')).then(function(r){ return r.json(); }).then(function(d){
      document.getElementById('obCuentas').textContent = d.cuentas && d.cuentas.length
        ? '✅ Conectado: ' + d.cuentas.join(', ')
        : 'Todavía no hay cuentas conectadas.';
      document.getElementById('obCalendario').textContent = d.calendario ? CAL[d.calendario] : (cal ? 'Revisa que el Gmail esté bien escrito.' : '');
      if (d.enviado) document.getElementById('obSent').textContent = '✅ Recibimos tus respuestas el ' + new Date(d.enviado).toLocaleString('es-CL') + '.';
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
        ? '✅ ¡Listo! Recibimos tus respuestas. Te escribimos si falta algo.'
        : (x.d.error || 'No se pudo enviar. Intenta de nuevo o escríbenos por WhatsApp.');
    }).catch(function(){
      msg.textContent = 'No se pudo enviar. Revisa tu conexión e intenta de nuevo.';
    }).then(function(){ btn.disabled = false; });
  });
})();
</script>

</body></html>`;

const ROBOTS_TXT = `User-agent: *
Allow: /

Sitemap: https://atiendemelapyme.cl/sitemap.xml
`;

// Páginas públicas del sitemap. Las fechas (lastmod) las calcula lib/sitemap.js
// según cambie el contenido de cada página: no se escriben a mano.
function sitemapPages() {
    return [
        { path: '/', html: LANDING_HTML, changefreq: 'weekly', priority: '1.0' },
        { path: '/demo', html: renderDemoPage(), changefreq: 'monthly', priority: '0.9' },
        ...CONTENT_PAGE_SLUGS.map((slug) => ({ path: `/${slug}`, html: getVerticalPage(slug), changefreq: 'monthly', priority: '0.8' })),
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

## Por rubro

- [Chatbot con IA para clínicas dentales](https://atiendemelapyme.cl/chatbot-ia-para-clinicas-dentales)
- [Chatbot con IA para centros médicos](https://atiendemelapyme.cl/chatbot-ia-para-centros-medicos)
- [Chatbot con IA para centros estéticos](https://atiendemelapyme.cl/chatbot-ia-para-centros-esteticos)
- [Chatbot con IA para veterinarias](https://atiendemelapyme.cl/chatbot-ia-para-veterinarias)
- [Chatbot con IA para peluquerías y barberías](https://atiendemelapyme.cl/chatbot-ia-para-peluquerias-y-barberias)
- [Chatbot con IA para kinesiólogos](https://atiendemelapyme.cl/chatbot-ia-para-kinesiologos)
- [Chatbot con IA para psicólogos](https://atiendemelapyme.cl/chatbot-ia-para-psicologos)
- [Chatbot con IA para spa y masajes](https://atiendemelapyme.cl/chatbot-ia-para-spa-y-masajes)

## Precios

- [Planes y precios](https://atiendemelapyme.cl/#precios): desde un chatbot web básico hasta un chatbot IA experto con voicebot a pedido, con pago único más mensualidad.

## Contacto

- [Agendar una demo o escribir](https://atiendemelapyme.cl/#contacto): consulta gratuita por correo a hola@atiendemelapyme.cl.

## Optional

- [Política de privacidad](https://atiendemelapyme.cl/privacidad): tratamiento de datos conforme a la Ley N.° 19.628 de Chile.
- [Términos y condiciones](https://atiendemelapyme.cl/terminos): condiciones del servicio, precios, cancelación y ley aplicable en Chile.
`;

const HTML_CONTENT = "<!DOCTYPE html>\n<html lang=\"es\"><head>\n<meta charset=\"UTF-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>Chatbot con IA para Pymes en Chile | Ati\u00e9ndeme la Pyme</title>\n<meta name=\"description\" content=\"Chatbot con IA para tu pyme: responde WhatsApp, Instagram y tu web, y agenda horas tambi\u00e9n de noche y fines de semana. Desde {{basico.unico}} + IVA.\">\n<meta name=\"robots\" content=\"index, follow\">\n<meta name=\"theme-color\" content=\"#0A0A0A\">\n<meta property=\"og:type\" content=\"website\">\n<meta property=\"og:site_name\" content=\"Ati\u00e9ndeme la Pyme\">\n<meta property=\"og:title\" content=\"Chatbot con IA para Pymes en Chile | Ati\u00e9ndeme la Pyme\">\n<meta property=\"og:description\" content=\"Un asistente de IA atiende, resuelve y agenda cada consulta de tus clientes al instante. Revisas cada conversaci\u00f3n desde tu panel.\">\n<meta property=\"og:locale\" content=\"es_CL\">\n<meta property=\"og:image\" content=\"https://atiendemelapyme.cl/og-image.png\">\n<meta property=\"og:image:width\" content=\"1200\">\n<meta property=\"og:image:height\" content=\"630\">\n<meta property=\"og:image:alt\" content=\"Ati\u00e9ndeme la Pyme \u2014 chatbots con IA para pymes en Chile\">\n<meta name=\"twitter:card\" content=\"summary_large_image\">\n<meta name=\"twitter:title\" content=\"Chatbot con IA para Pymes en Chile | Ati\u00e9ndeme la Pyme\">\n<meta name=\"twitter:description\" content=\"Un asistente de IA atiende, resuelve y agenda cada consulta de tus clientes al instante.\">\n<meta name=\"twitter:image\" content=\"https://atiendemelapyme.cl/og-image.png\">\n<link rel=\"icon\" href=\"/favicon.ico\" sizes=\"48x48\"><link rel=\"icon\" type=\"image/png\" sizes=\"192x192\" href=\"/icon-192.png\"><link rel=\"apple-touch-icon\" href=\"/icon-192.png\">\n<link rel=\"canonical\" href=\"https://atiendemelapyme.cl/\">\n<meta property=\"og:url\" content=\"https://atiendemelapyme.cl/\">\n<link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin=\"\">\n<link rel=\"preload\" as=\"font\" type=\"font/woff2\" crossorigin href=\"https://fonts.gstatic.com/s/spacegrotesk/v22/V8mQoQDjQSkFtoMM3T6r8E7mF71Q-gOoraIAEj4PVnskPMA.woff2\">\n<link rel=\"preload\" as=\"font\" type=\"font/woff2\" crossorigin href=\"https://fonts.gstatic.com/s/jetbrainsmono/v24/tDbv2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKwBNntkaToggR7BYRbKPxDcwg.woff2\">\n<script>document.documentElement.classList.add('js')</script>\n<style>\n@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:400;font-display:swap;src:url(https://fonts.gstatic.com/s/jetbrainsmono/v24/tDbv2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKwBNntkaToggR7BYRbKPxDcwg.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}\n@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:700;font-display:swap;src:url(https://fonts.gstatic.com/s/jetbrainsmono/v24/tDbv2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKwBNntkaToggR7BYRbKPxDcwg.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}\n@font-face{font-family:'Space Grotesk';font-style:normal;font-weight:700;font-display:swap;src:url(https://fonts.gstatic.com/s/spacegrotesk/v22/V8mQoQDjQSkFtoMM3T6r8E7mF71Q-gOoraIAEj4PVnskPMA.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}\n:root{\n  color-scheme:dark;\n  --bg:#0A0A0A;\n  --panel:#0F0F0F;\n  --line:#242424;\n  --line-hard:#EDEDE8;\n  --text:#EDEDE8;\n  --muted:#8A8A82;\n  --muted2:#7D7D74;\n  --accent:#E8A33D;\n  --ok:#43D17C;\n  --err:#FF5F57;\n  --ink:#0A0A0A;\n  --ease:cubic-bezier(0.23,1,0.32,1);\n}\n*{box-sizing:border-box;border-radius:0 !important;}\nhtml{scroll-behavior:smooth;scroll-padding-top:72px;scrollbar-color:var(--accent) var(--bg);}\nbody{margin:0;background:var(--bg);color:var(--text);font-family:'JetBrains Mono',ui-monospace,monospace;font-size:14px;line-height:1.6;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent;overflow-x:hidden;}\n::selection{background:var(--accent);color:var(--ink);}\na{color:var(--text);text-decoration:none;transition:color 150ms var(--ease),background 150ms var(--ease);}\na:hover{color:var(--accent);}\nbutton{font-family:inherit;cursor:pointer;}\n:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}\np{text-wrap:pretty;}\n.num-tab{font-variant-numeric:tabular-nums;}\n@media (prefers-reduced-motion: reduce){\n  *,*::before,*::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}\n}\n\n/* fondo: cuadr\u00edcula de terminal */\n.grid-bg{position:fixed;inset:0;z-index:0;pointer-events:none;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:64px 64px;opacity:.35;}\n\n@keyframes blink{0%,49%{opacity:1;}50%,100%{opacity:0;}}\n@keyframes flowdash{to{stroke-dashoffset:-24;}}\n@keyframes nodepulse{0%,100%{opacity:.4;}50%{opacity:1;}}\n@keyframes barmove{to{transform:translateX(-48px);}}\n@keyframes revealFade{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:translateY(0);}}\n.reveal{opacity:0;}\n.reveal.in{animation:revealFade .4s var(--ease) both;}\n\n.wrap{max-width:1180px;margin:0 auto;position:relative;z-index:1;border-left:1px solid var(--line);border-right:1px solid var(--line);background:var(--bg);}\nsection{border-bottom:1px solid var(--line);position:relative;}\n/* Secciones bajo el hero: el navegador se salta su maquetado/pintado hasta que\n   se acercan a la pantalla. Los altos son aproximados (mobile/desktop) para que\n   la barra de scroll y los links del men\u00fa no salten; \"auto\" recuerda el real. */\nmain > section:not(.hero){content-visibility:auto;contain-intrinsic-size:auto 600px;}\n#solucion{contain-intrinsic-size:auto 1000px;}\n#canales{contain-intrinsic-size:auto 420px;}\n.scale-banner{contain-intrinsic-size:auto 240px;}\n.brand-lockup{contain-intrinsic-size:auto 140px;}\n.always{contain-intrinsic-size:auto 500px;}\n#precios{contain-intrinsic-size:auto 2900px;}\n#faq{contain-intrinsic-size:auto 560px;}\n#probar{contain-intrinsic-size:auto 420px;}\n.hero-alt{margin:18px 0 0;font-size:13px;color:var(--muted);}\n.hero-alt a{color:var(--accent);text-decoration:underline;text-underline-offset:3px;}\n.try-lead{margin:16px 0 0;color:var(--muted);font-size:14px;line-height:1.7;max-width:620px;}\n.try-grid{display:grid;grid-template-columns:repeat(4,1fr);margin:40px 0 0;border-top:1px solid var(--line);}\n.try-rubro{display:flex;align-items:center;gap:12px;padding:22px 24px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;}\n.try-rubro:nth-child(4n){border-right:none;}\n.try-rubro span{font-size:20px;}\n.try-rubro:hover{background:var(--accent);color:var(--ink);}\n.try-wa{margin:0;padding:24px 40px 48px;color:var(--muted);font-size:13px;}\n.try-wa a{color:var(--accent);text-decoration:underline;text-underline-offset:3px;}\n@media (max-width:768px){.try-grid{grid-template-columns:repeat(2,1fr);}.try-rubro:nth-child(2n){border-right:none;}.try-rubro{padding:18px 16px;font-size:12px;}.try-wa{padding:20px 20px 36px;}}\n#contacto{contain-intrinsic-size:auto 800px;}\n.sec-num{position:absolute;top:0;left:0;font-size:11px;color:var(--muted2);padding:10px 16px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);letter-spacing:.1em;user-select:none;}\n\n/* etiquetas */\n.label{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);}\n.label b{color:var(--accent);font-weight:400;}\n.comment{color:var(--muted2);}\n.comment::before{content:'// ';}\n\n/* ---------- nav ---------- */\n.nav-header{position:fixed;top:0;left:0;width:100%;z-index:50;display:flex;align-items:stretch;justify-content:space-between;background:var(--bg);border-bottom:2px solid var(--line-hard);}\n.nav-logo{font-weight:800;font-size:13px;letter-spacing:.06em;text-transform:uppercase;padding:18px 20px;display:flex;align-items:center;gap:10px;}\n.nav-logo .cursor{display:inline-block;width:9px;height:16px;background:var(--accent);}\n.nav-links{display:none;}\n@media (min-width:961px){\n  .nav-links{display:flex;align-items:stretch;margin-left:auto;}\n  .nav-links a{display:flex;align-items:center;padding:0 22px;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;border-left:2px solid var(--line-hard);}\n  .nav-links .nav-cta{background:var(--accent);color:var(--ink);}\n  .nav-links .nav-cta:hover{background:var(--text);color:var(--ink);}\n}\n.nav-toggle{display:inline-flex;align-items:center;gap:10px;background:var(--bg);border:none;border-left:2px solid var(--line-hard);padding:0 26px;color:var(--text);font-weight:700;font-size:12px;letter-spacing:.14em;text-transform:uppercase;transition:background 150ms var(--ease),color 150ms var(--ease);}\n.nav-toggle:hover{background:var(--accent);color:var(--ink);}\nbody.menu-open .nav-toggle{background:var(--text);color:var(--ink);}\n.nav-toggle .bars{position:relative;width:14px;height:10px;flex:0 0 14px;}\n.nav-toggle .bars span{position:absolute;left:0;width:100%;height:2px;background:currentColor;transition:transform 200ms var(--ease);}\n.nav-toggle .bars span:nth-child(1){top:0;}\n.nav-toggle .bars span:nth-child(2){bottom:0;}\nbody.menu-open .nav-toggle .bars span:nth-child(1){transform:translateY(4px) rotate(45deg);}\nbody.menu-open .nav-toggle .bars span:nth-child(2){transform:translateY(-4px) rotate(-45deg);}\n\n.menu-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.7);opacity:0;pointer-events:none;transition:opacity 200ms var(--ease);z-index:39;}\nbody.menu-open .menu-overlay{opacity:1;pointer-events:auto;}\n.menu-panel{position:fixed;top:0;right:0;height:100%;width:clamp(300px,36vw,420px);background:var(--bg);border-left:2px solid var(--line-hard);display:flex;flex-direction:column;padding:96px 32px 32px;overflow-y:auto;z-index:40;transform:translateX(105%);visibility:hidden;transition:transform 300ms var(--ease),visibility 0s linear 300ms;}\nbody.menu-open .menu-panel{transform:translateX(0);visibility:visible;transition:transform 300ms var(--ease),visibility 0s;}\n.menu-list{list-style:none;margin:0 0 auto;padding:0;display:flex;flex-direction:column;counter-reset:mi;}\n.menu-list li{counter-increment:mi;border-bottom:1px solid var(--line);}\n.menu-list a{display:flex;align-items:baseline;gap:14px;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1.9rem;line-height:1.1;letter-spacing:-0.01em;text-transform:uppercase;padding:18px 2px;opacity:0;transform:translateX(20px);transition:opacity 250ms var(--ease),transform 250ms var(--ease),color 150ms var(--ease),padding-left 150ms var(--ease);}\nbody.menu-open .menu-list a{opacity:1;transform:translateX(0);}\n.menu-list li:nth-child(1) a{transition-delay:50ms;}\n.menu-list li:nth-child(2) a{transition-delay:100ms;}\n.menu-list li:nth-child(3) a{transition-delay:150ms;}\n.menu-list li:nth-child(4) a{transition-delay:200ms;}\n.menu-list li:nth-child(5) a{transition-delay:250ms;}\n.menu-list li:nth-child(6) a{transition-delay:300ms;}\n.menu-list a::before{content:'0' counter(mi);font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:400;color:var(--accent);}\n.menu-list a:hover{color:var(--accent);padding-left:10px;}\n.menu-socials{margin-top:2.5rem;padding-top:1.5rem;border-top:2px solid var(--line-hard);display:flex;flex-direction:column;gap:.75rem;}\n.menu-socials-title{margin:0;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);}\n.menu-socials-list{list-style:none;margin:0;padding:0;display:flex;gap:1.4rem;flex-wrap:wrap;}\n.menu-socials-list a{font-size:13px;color:var(--muted);display:inline-block;padding:10px 4px;}\n.menu-socials-list a:hover{color:var(--accent);}\n\n/* ---------- hero ---------- */\n.hero{padding:150px 40px 90px;border-bottom:2px solid var(--line-hard);}\n.hero-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:32px;align-items:center;}\n.hero-copy{min-width:0;}\n.hero-visual{margin:0;min-width:0;container-type:inline-size;display:flex;flex-direction:column;align-items:center;}\n.hero-visual-cap{align-self:stretch;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px 10px;margin-top:22px;padding-top:12px;border-top:1px solid var(--line);font-size:11.5px;color:var(--muted);text-align:center;}\n.hero-visual-cap .hero-demo-dot{width:7px;height:7px;background:var(--accent);display:inline-block;flex-shrink:0;}\n.hero-visual-cap a{color:var(--accent);font-weight:600;}\n/* 3 iPhones en HTML/CSS: todo en em, 1em = ancho del contenedor / 67 \u2192 n\u00edtido a cualquier tama\u00f1o */\n.hp-stage{font-size:calc(100cqw / 67);width:100%;display:flex;align-items:center;justify-content:center;gap:2em;padding-bottom:.6em;}\n.hp-stage svg{display:block;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;}\n.hp-stage svg.fill,.hp-stage .hp-sys{fill:currentColor;stroke:none;}\n.hp-phone{width:20em;flex-shrink:0;position:relative;padding:.7em;border-radius:3.3em !important;background:linear-gradient(155deg,#5c5c5f,#1d1d1f 42%,#060606);box-shadow:.6em .6em 0 var(--line),inset 0 0 0 .14em rgba(255,255,255,.1);}\n.hp-phone.hp-main{width:22em;}\n.hp-screen{position:relative;height:41em;border-radius:2.65em !important;overflow:hidden;display:flex;flex-direction:column;background:#fff;color:#111;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;}\n.hp-main .hp-screen{height:46em;}\n.hp-island{position:absolute;top:.8em;left:50%;transform:translateX(-50%);width:5.4em;height:1.7em;background:#000;border-radius:1em !important;z-index:2;}\n.hp-status{display:flex;justify-content:space-between;align-items:center;height:3.5em;padding:0 1.5em 0 2.1em;font-size:1em;font-weight:600;flex-shrink:0;}\n.hp-status span{font-size:1.15em;}\n.hp-sys{width:3.7em;height:.8em;}\n.hp-head{display:flex;align-items:center;gap:.7em;padding:.5em 1em .8em;border-bottom:.08em solid #ececec;flex-shrink:0;}\n.hp-av{width:2.7em;height:2.7em;border-radius:50% !important;background:#4a4f55;color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.1em;flex-shrink:0;}\n.hp-av-ig{background:linear-gradient(45deg,#F58529,#DD2A7B 55%,#8134AF);}\n.hp-who{display:flex;flex-direction:column;min-width:0;flex:1;line-height:1.25;}\n.hp-who b{font-size:1.15em;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}\n.hp-who small{font-size:.9em;color:#6b6b6b;white-space:nowrap;}\n.hp-ico{width:1.8em;height:1.8em;color:#0a84ff;flex-shrink:0;}\n.hp-body{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:flex-end;gap:.55em;padding:.8em .8em 1em;overflow:hidden;}\n.hp-msg{max-width:84%;font-size:1.12em;line-height:1.32;padding:.6em .85em;border-radius:1.25em !important;}\n.hp-ig-body .hp-msg.in{align-self:flex-start;background:#efefef;}\n.hp-ig-body .hp-msg.out{align-self:flex-end;background:#3797f0;color:#fff;}\n.hp-wa-head{background:#f7f7f7;}\n.hp-wa .hp-status{background:#f7f7f7;}\n.hp-wa-body{background:#efeae2;}\n.hp-wa-body .hp-msg{max-width:88%;border-radius:.7em !important;padding:.5em .7em .35em;}\n.hp-wa-body .hp-msg.in{align-self:flex-start;background:#fff;border-top-left-radius:.15em !important;}\n.hp-wa-body .hp-msg.out{align-self:flex-end;background:#d9fdd3;border-top-right-radius:.15em !important;}\n.hp-msg i{display:flex;justify-content:flex-end;align-items:center;gap:.25em;font-style:normal;font-size:.68em;color:#4f5d65;margin-top:.15em;}\n.hp-msg i svg{width:1.45em;height:.9em;color:#53bdeb;}\n.hp-input{display:flex;align-items:center;gap:.6em;height:4.6em;padding:0 1em 1.2em;flex-shrink:0;border-top:.08em solid #ececec;}\n.hp-wa .hp-input{background:#f7f7f7;}\n.hp-circle{width:1.9em;height:1.9em;border-radius:50% !important;border:.12em solid #111;display:flex;align-items:center;justify-content:center;font-size:.95em;line-height:1;flex-shrink:0;}\n.hp-field{flex:1;height:2.5em;display:flex;align-items:center;padding:0 .9em;border:.08em solid #dcdcdc;border-radius:1.25em !important;background:#fff;color:#6b6b6b;font-size:.95em;}\n.hp-mic{width:2.5em;height:2.5em;border-radius:50% !important;background:#00a884;color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;}\n.hp-mic svg{width:1.3em;height:1.3em;}\n.hp-call{align-items:center;background:#f5f5f7;}\n.hp-call .hp-status{align-self:stretch;}\n.hp-call-top{display:flex;flex-direction:column;align-items:center;gap:.35em;margin-top:2.2em;}\n.hp-av-lg{width:5.4em;height:5.4em;font-size:1.4em;margin-bottom:.4em;}\n.hp-call-top b{font-size:1.5em;font-weight:600;letter-spacing:-.01em;}\n.hp-call-top small{font-size:.95em;color:#636366;}\n.hp-call-grid{display:grid;grid-template-columns:repeat(3,4.4em);gap:1.3em 1.5em;margin-top:2.8em;}\n.hp-call-grid span{width:4.4em;height:4.4em;border-radius:50% !important;background:#e3e3e8;color:#1c1c1e;display:flex;align-items:center;justify-content:center;}\n.hp-call-grid span.on{background:#1c1c1e;color:#fff;}\n.hp-call-grid svg{width:1.8em;height:1.8em;}\n.hp-end{width:4.4em;height:4.4em;border-radius:50% !important;background:#ff3b30;color:#fff;display:flex;align-items:center;justify-content:center;margin-top:2.4em;}\n.hp-end svg{width:2em;height:2em;}\n.hp-home{position:absolute;bottom:.55em;left:50%;transform:translateX(-50%);width:8.5em;height:.32em;background:#111;border-radius:.2em !important;}\n@media (max-width:960px){.hero-grid{grid-template-columns:1fr;gap:0;}.hero-visual{margin-top:48px;}}\n.hp-tabs{display:none;}\n@media (max-width:560px){\n  .hp-tabs{display:flex;align-self:stretch;margin-bottom:24px;border:2px solid var(--line-hard);}\n  .hp-tabs button{flex:1;min-height:44px;background:none;border:none;border-right:1px solid var(--line);color:var(--muted);font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.1em;text-transform:uppercase;padding:12px 4px;cursor:pointer;transition:background 150ms var(--ease),color 150ms var(--ease);}\n  .hp-tabs button:last-child{border-right:none;}\n  .hp-tabs button[aria-pressed=\"true\"]{background:var(--accent);color:var(--ink);font-weight:700;}\n  .hp-stage{font-size:calc(100cqw / 32);}\n  .hp-phone,.hp-phone.hp-main{width:22em;}\n  .hp-phone .hp-screen{height:46em;}\n  .hp-phone:not(.is-active){display:none;}\n  .hero-visual-cap-text{display:none;}\n}\n@keyframes attnPulse{0%{box-shadow:5px 5px 0 var(--accent),0 0 0 0 rgba(232,163,61,.55);}70%{box-shadow:5px 5px 0 var(--accent),0 0 0 14px rgba(232,163,61,0);}100%{box-shadow:5px 5px 0 var(--accent),0 0 0 0 rgba(232,163,61,0);}}\n#atp-chat-btn.attn{animation:attnPulse 1.6s var(--ease) 2;}\n.sign-badge{display:inline-flex;align-items:center;gap:10px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--text);border:1px solid var(--accent);padding:8px 14px;background:var(--bg);box-shadow:4px 4px 0 var(--accent);}\n.sign-badge .dot{width:8px;height:8px;background:var(--ok);}\n.hero h1{margin:36px 0 0;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:clamp(40px,7vw,84px);line-height:0.98;letter-spacing:-0.03em;text-transform:uppercase;max-width:960px;}\n.hero h1 .h1-kicker{display:block;margin-bottom:18px;font-family:'JetBrains Mono',ui-monospace,monospace;font-size:clamp(13px,1.6vw,16px);line-height:1.4;letter-spacing:.1em;color:var(--text);}\n.hero h1 em{font-style:normal;color:var(--accent);position:relative;}\n.hero h1 .caret{display:inline-block;width:.55em;height:.82em;background:var(--accent);vertical-align:baseline;margin-left:6px;animation:blink 1s steps(1) 6;}\n.hero .sub{margin:28px 0 0;max-width:600px;font-size:15px;line-height:1.75;color:var(--muted);}\n.hero .sub b{color:var(--text);font-weight:400;}\n.btn-row{display:flex;gap:16px;margin-top:40px;flex-wrap:wrap;}\n.btn-primary{display:inline-block;background:var(--accent);color:var(--ink);font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:16px 30px;border:2px solid var(--accent);box-shadow:5px 5px 0 var(--line-hard);transition:transform 150ms var(--ease),box-shadow 150ms var(--ease),background 150ms var(--ease);}\n.btn-primary:hover{transform:translate(-2px,-2px);box-shadow:7px 7px 0 var(--line-hard);color:var(--ink);}\n.btn-primary:active{transform:translate(3px,3px);box-shadow:2px 2px 0 var(--line-hard);}\n.btn-outline{display:inline-block;background:var(--bg);color:var(--text);font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:16px 30px;border:2px solid var(--line-hard);box-shadow:5px 5px 0 var(--accent);transition:transform 150ms var(--ease),box-shadow 150ms var(--ease),background 150ms var(--ease),color 150ms var(--ease);}\n.btn-outline:hover{transform:translate(-2px,-2px);box-shadow:7px 7px 0 var(--accent);background:var(--text);color:var(--ink);}\n.btn-outline:active{transform:translate(3px,3px);box-shadow:2px 2px 0 var(--accent);}\n\n/* ---------- section head ---------- */\n.sec-head{padding:64px 40px 0;max-width:720px;}\n.sec-head h2,h2.big{margin:14px 0 0;font-family:'Space Grotesk',sans-serif;font-size:clamp(26px,3.6vw,42px);font-weight:700;letter-spacing:-0.02em;line-height:1.08;text-transform:uppercase;}\n\n/* ---------- features ---------- */\n.features-grid{display:grid;grid-template-columns:repeat(3,1fr);margin-top:48px;border-top:1px solid var(--line);}\n.feature{padding:36px 32px 40px;border-right:1px solid var(--line);display:flex;flex-direction:column;gap:14px;transition:background 150ms var(--ease);position:relative;}\n.feature:last-child{border-right:none;}\n.feature:hover{background:var(--panel);}\n.feature:hover .f-idx{background:var(--accent);color:var(--ink);}\n.f-idx{align-self:flex-start;font-size:11px;letter-spacing:.1em;color:var(--muted);border:1px solid var(--line-hard);padding:4px 10px;transition:background 150ms var(--ease),color 150ms var(--ease);}\n.feature h3{margin:6px 0 0;font-family:'Space Grotesk',sans-serif;font-size:20px;font-weight:700;letter-spacing:-0.01em;text-transform:uppercase;}\n.feature p{margin:0;font-size:14px;line-height:1.7;color:var(--muted);}\n.preview-box{margin-top:auto;border:1px solid var(--line-hard);background:var(--panel);}\n.preview-dots{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--line-hard);font-size:11px;color:var(--muted2);letter-spacing:.1em;}\n.preview-dots span{width:8px;height:8px;display:inline-block;}\n.preview-body{padding:16px;min-height:118px;}\n.chat-row{display:flex;margin-bottom:8px;}\n.chat-row.mine{justify-content:flex-end;}\n.chat-bubble{max-width:88%;font-size:11px;line-height:1.5;padding:7px 10px;border:1px solid var(--line);color:var(--text);}\n.chat-row.mine .chat-bubble{background:var(--accent);border-color:var(--accent);color:var(--ink);}\n.voice-bars{display:flex;align-items:flex-end;gap:3px;height:44px;}\n.voice-bars i{width:5px;background:var(--line);display:block;}\n.voice-bars i.on{background:var(--accent);animation:nodepulse 1.8s ease-in-out infinite;}\n.voice-meta{font-size:11.5px;color:var(--muted2);display:flex;gap:8px;align-items:center;margin-top:10px;}\n.voice-meta .live{width:7px;height:7px;background:var(--ok);display:inline-block;animation:blink 1.4s steps(1) infinite;}\n.cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin-bottom:10px;}\n.cal-grid .h{font-size:9px;color:var(--muted2);text-align:center;}\n.cal-grid .c{height:16px;background:var(--line);border:1px solid var(--line-hard);}\n.cal-grid .c.on{background:var(--accent);}\n.cal-meta{font-size:11.5px;color:var(--muted2);}\n\n/* ---------- canales ---------- */\n.canales{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));}\n.canales-diagram{padding:70px 32px;border-right:1px solid var(--line);display:flex;align-items:center;justify-content:center;}\n.canales-text{padding:70px 40px;display:flex;flex-direction:column;justify-content:center;gap:18px;}\n.canales-text h2{margin:0;font-family:'Space Grotesk',sans-serif;font-size:clamp(22px,2.6vw,30px);line-height:1.25;letter-spacing:-0.01em;font-weight:700;}\n.canales-text h2 span{color:var(--muted);font-weight:500;}\n.canales-text p{margin:0;font-size:13.5px;line-height:1.8;color:var(--muted);max-width:480px;}\n\n/* ---------- banner ---------- */\n.scale-banner{padding:80px 40px;text-align:center;}\n.scale-banner .row{font-family:'Space Grotesk',sans-serif;font-size:clamp(22px,3.6vw,34px);font-weight:700;text-transform:uppercase;letter-spacing:-0.01em;line-height:1.5;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:14px;max-width:820px;margin:0 auto;}\n.pill{display:inline-flex;align-items:center;gap:10px;background:var(--bg);border:2px solid var(--line-hard);padding:8px 20px;font-family:'JetBrains Mono',monospace;font-size:.5em;letter-spacing:.1em;box-shadow:4px 4px 0 var(--accent);transition:transform 150ms var(--ease),box-shadow 150ms var(--ease);}\n.pill:hover{transform:translate(-2px,-2px);box-shadow:6px 6px 0 var(--accent);}\n.pill em{font-style:normal;color:var(--accent);}\n\n/* ---------- lockup horizontal ---------- */\n.brand-lockup{padding:56px 40px;display:flex;align-items:center;justify-content:center;}\n.lockup-mark{display:flex;align-items:center;gap:18px;}\n.lockup-divider{width:2px;height:34px;background:var(--line-hard);flex-shrink:0;}\n.lockup-word{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:clamp(16px,2.6vw,26px);letter-spacing:.05em;text-transform:uppercase;color:var(--text);}\n@media (max-width:480px){.brand-lockup{padding:40px 20px;}.lockup-mark{gap:12px;}.lockup-divider{height:26px;}}\n\n/* ---------- 24/7 ---------- */\n.always{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));}\n.always-text{padding:70px 40px;border-right:1px solid var(--line);display:flex;flex-direction:column;justify-content:center;gap:18px;}\n.always-text h2{margin:0;font-family:'Space Grotesk',sans-serif;font-size:clamp(26px,3.4vw,38px);line-height:1.1;letter-spacing:-0.02em;font-weight:700;text-transform:uppercase;max-width:420px;}\n.always-text p{margin:0;font-size:13.5px;line-height:1.8;color:var(--muted);max-width:440px;}\n.always-viz{padding:70px 40px;display:flex;align-items:center;}\n.activity-card{width:100%;border:2px solid var(--line-hard);background:var(--panel);padding:22px 20px;display:flex;flex-direction:column;gap:16px;box-shadow:6px 6px 0 var(--line);}\n.activity-head{display:flex;justify-content:space-between;font-size:11px;letter-spacing:.1em;color:var(--muted2);}\n.activity-head .on{color:var(--ok);}\n.activity-row{display:flex;align-items:center;gap:14px;}\n.activity-row .lbl{font-size:11px;color:var(--muted2);width:96px;flex-shrink:0;}\n.activity-bar{flex:1;height:10px;overflow:hidden;position:relative;}\n.activity-bar::before{content:'';position:absolute;top:0;left:0;width:200%;height:100%;background-image:inherit;background-size:48px 10px;animation:barmove 2.8s linear infinite;}\n.activity-row .tag{font-size:11px;color:var(--muted2);width:100px;text-align:right;flex-shrink:0;}\n.activity-row .tag.on{color:var(--accent);}\n\n/* ---------- precios ---------- */\n.pricing{padding-bottom:80px;}\n.pricing-head{padding:64px 40px 0;text-align:left;max-width:720px;}\n.pricing-head p{margin:14px 0 0;color:var(--muted);font-size:13px;}\n.plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:32px;max-width:900px;margin:48px auto 0;padding:0 40px;}\n.plans-3{max-width:1180px;}\n/* Las 3 tarjetas comparten filas (subgrid): el precio, la lista y el bot\u00f3n quedan a la misma altura\n   aunque el nombre de un plan ocupe 2 l\u00edneas. Sin soporte, cada tarjeta sigue como columna flex. */\n@supports (grid-template-rows:subgrid){\n  @media (min-width:1100px){.plans-3>.plan-card{display:grid;grid-row:span 5;grid-template-rows:subgrid;row-gap:0;}}\n}\n.plan-price-sub{margin-top:8px;font-size:13px;color:var(--muted);}\n.addon-wrap{max-width:1180px;margin:36px auto 0;padding:0 40px;position:relative;}\n.addon-plus{position:absolute;top:-15px;left:50%;transform:translateX(-50%);width:30px;height:30px;background:var(--bg);border:2px solid var(--line-hard);display:flex;align-items:center;justify-content:center;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:16px;color:var(--accent);z-index:2;}\n.addon-card{border:2px solid var(--line-hard);background:var(--accent);color:var(--ink);box-shadow:8px 8px 0 var(--line);display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px;padding:28px 40px;transition:transform 150ms var(--ease),box-shadow 150ms var(--ease);}\n.addon-card:hover{transform:translate(-3px,-3px);box-shadow:11px 11px 0 var(--line);}\n.addon-card .plan-tag{color:var(--ink);opacity:.7;}\n.addon-card .plan-price .period{color:var(--ink);opacity:.7;}\n.addon-main{display:flex;flex-direction:column;align-items:center;gap:8px;}\n.addon-main h3{margin:0;font-family:'Space Grotesk',sans-serif;font-size:22px;font-weight:700;text-transform:uppercase;letter-spacing:-0.01em;color:var(--ink);}\n.addon-items-inline{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 20px;}\n.addon-items-inline span{font-size:12px;color:var(--ink);opacity:.8;}\n.addon-cta{display:flex;flex-direction:column;align-items:center;gap:10px;}\n.addon-cta .plan-price{flex-direction:column;align-items:center;gap:2px;margin-top:0;}\n.addon-cta .plan-btn{background:var(--ink);color:var(--accent);border-color:var(--ink);}\n.addon-cta .plan-btn:hover{background:var(--bg);color:var(--accent);border-color:var(--bg);}\n.addon-note{margin-top:18px;font-size:12px;color:var(--muted);text-align:center;}\n.plan-card{border:2px solid var(--line-hard);padding:32px 28px;background:var(--panel);display:flex;flex-direction:column;position:relative;box-shadow:8px 8px 0 var(--line);transition:transform 150ms var(--ease),box-shadow 150ms var(--ease);}\n.plan-card:hover{transform:translate(-3px,-3px);box-shadow:11px 11px 0 var(--line);}\n.plan-card.highlight{box-shadow:8px 8px 0 var(--accent);}\n.plan-card.highlight:hover{box-shadow:11px 11px 0 var(--accent);}\n.plan-badge{position:absolute;top:-13px;right:20px;font-size:11px;letter-spacing:.12em;padding:5px 12px;background:var(--accent);color:var(--ink);font-weight:700;}\n.plan-tag{font-size:12px;letter-spacing:.14em;color:var(--muted);}\n.plan-price{display:flex;align-items:baseline;gap:10px;margin-top:16px;}\n.plan-price .num{font-family:'Space Grotesk',sans-serif;font-size:40px;font-weight:700;letter-spacing:-0.02em;font-variant-numeric:tabular-nums;}\n.plan-price .period{font-size:12px;color:var(--muted2);}\n\n/* ---------- tabla comparativa ---------- */\n.compare-wrap{max-width:1180px;margin:56px auto 0;padding:0 40px;overflow-x:auto;}\n.compare-table{width:100%;border-collapse:collapse;min-width:640px;border:2px solid var(--line-hard);}\n.compare-table th,.compare-table td{border:1px solid var(--line);padding:12px 14px;font-size:12.5px;text-align:center;color:var(--muted);}\n.compare-table th{background:var(--panel);font-family:'Space Grotesk',sans-serif;text-transform:uppercase;font-size:11.5px;letter-spacing:.04em;color:var(--text);font-weight:700;}\n.compare-table td:first-child,.compare-table th:first-child{text-align:left;color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;background:var(--panel);}\n.compare-table td.yes{color:var(--ok);font-weight:700;}\n.compare-table td.no{color:var(--muted2);}\n.compare-table td.val{color:var(--text);font-weight:600;}\n.compare-table .highlight-col{background:rgba(232,163,61,.07);}\n@media (max-width:768px){.compare-wrap{padding:0 20px;}}\n.plan-items{display:flex;flex-direction:column;margin-top:24px;margin-bottom:28px;border-top:1px solid var(--line);}\n.plan-item{display:flex;gap:12px;font-size:12.5px;color:var(--muted);line-height:1.5;padding:9px 0;border-bottom:1px solid var(--line);}\n.plan-item .check{color:var(--ok);}\n.plan-btn{margin-top:auto;text-align:center;border:2px solid var(--line-hard);color:var(--text);font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;padding:14px 18px;background:var(--bg);transition:background 150ms var(--ease),color 150ms var(--ease);}\n.plan-btn:hover{background:var(--text);color:var(--ink);}\n.plan-btn.solid{background:var(--accent);color:var(--ink);border-color:var(--accent);}\n.plan-btn.solid:hover{background:var(--text);border-color:var(--text);}\n.plans-try{text-align:center;margin:28px auto 0;max-width:720px;color:var(--muted);font-size:15px;line-height:1.6;}\n.plans-try a{color:var(--accent);font-weight:700;text-decoration:underline;text-underline-offset:3px;}\n\n/* ---------- faq ---------- */\n.faq{padding:0 40px 80px;}\n.faq .sec-head{padding:64px 0 0;}\n.faq-list{max-width:760px;margin-top:40px;border:2px solid var(--line-hard);}\n.faq-item{border-bottom:1px solid var(--line);}\n.faq-item:last-child{border-bottom:none;}\n.faq-q{width:100%;display:flex;justify-content:space-between;align-items:center;gap:16px;background:none;border:none;color:var(--text);font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:500;text-align:left;padding:18px 20px;transition:background 150ms var(--ease),color 150ms var(--ease);}\n.faq-q:hover{background:var(--panel);color:var(--accent);}\n.faq-q .chev{color:var(--accent);font-size:16px;transition:transform 250ms var(--ease);}\n.faq-item.open .faq-q{background:var(--panel);}\n.faq-item.open .faq-q .chev{transform:rotate(45deg);}\n.faq-a{display:none;padding:0 20px 20px;font-size:14px;line-height:1.8;color:var(--muted);max-width:620px;}\n.faq-a::before{content:'> ';color:var(--accent);}\n.faq-item.open .faq-a{display:block;}\n\n/* ---------- cta ---------- */\n.cta{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:32px;padding:70px 40px;border-bottom:2px solid var(--line-hard);align-items:stretch;}\n.cta-left{padding:0 20px 0 0;display:flex;flex-direction:column;justify-content:center;gap:18px;}\n.cta-left h2{margin:0;font-family:'Space Grotesk',sans-serif;font-size:clamp(26px,3.4vw,40px);line-height:1.05;letter-spacing:-0.02em;font-weight:700;text-transform:uppercase;}\n.cta-left p{margin:0;font-size:13px;color:var(--muted);line-height:1.7;}\n.cta-card{padding:36px 28px;border:2px solid var(--line-hard);background:var(--panel);box-shadow:6px 6px 0 var(--line);display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:14px;cursor:pointer;transition:transform 150ms var(--ease),box-shadow 150ms var(--ease),background 150ms var(--ease);}\n.cta-card:hover{transform:translate(-3px,-3px);box-shadow:9px 9px 0 var(--line);}\n.cta-card:hover .cta-icon{background:var(--accent);color:var(--ink);border-color:var(--accent);}\n.cta-icon{width:52px;height:52px;border:2px solid var(--line-hard);display:flex;align-items:center;justify-content:center;color:var(--accent);transition:background 150ms var(--ease),color 150ms var(--ease),border-color 150ms var(--ease);}\n.cta-card .lbl{font-family:'Space Grotesk',sans-serif;font-size:16px;font-weight:700;text-transform:uppercase;letter-spacing:.02em;}\n.cta-card .sub{font-size:12px;color:var(--muted);max-width:230px;line-height:1.7;}\n\n/* ---------- footer ---------- */\nfooter{padding:0;display:flex;flex-wrap:wrap;align-items:stretch;justify-content:space-between;font-size:11px;letter-spacing:.06em;color:var(--muted2);}\nfooter .cell{padding:20px 24px;display:flex;align-items:center;gap:8px;}\nfooter .cell .ok-dot{width:7px;height:7px;background:var(--ok);display:inline-block;animation:blink 1.4s steps(1) infinite;}\nfooter .links{display:flex;align-items:stretch;}\nfooter .links a{color:var(--muted2);padding:20px 20px;display:flex;align-items:center;border-left:1px solid var(--line);text-transform:uppercase;}\nfooter .links a:hover{color:var(--accent);background:var(--panel);}\n@media (max-width:768px){footer{flex-direction:column;}footer .links{border-top:1px solid var(--line);}footer .links a:first-child{border-left:none;}footer .rubros{flex-direction:column;}footer .rubros a{border-left:none;}footer .rubros a+a{border-top:1px solid var(--line);}}\n\n/* ---------- responsive ---------- */\n@media (max-width:1024px){\n  .wrap{border-left:none;border-right:none;}\n  .cta{grid-template-columns:1fr 1fr;}\n  .cta-left{grid-column:1/-1;padding:0 0 10px;}\n}\n@media (max-width:768px){\n  .hero{padding:120px 20px 60px;}\n  .sec-head,.pricing-head{padding:48px 20px 0;}\n  .features-grid{grid-template-columns:1fr;}\n  .feature{border-right:none;border-bottom:1px solid var(--line);}\n  .canales-diagram,.canales-text,.always-text,.always-viz{padding:40px 20px;border-right:none;}\n  .canales-diagram,.always-text{border-bottom:1px solid var(--line);}\n  .cta{grid-template-columns:1fr;padding:40px 20px;gap:24px;}\n  .cta-card{padding:28px 22px;}\n  .plans{padding:0 20px;gap:36px;}\n  .addon-wrap{padding:0 20px;}\n  .addon-card{padding:28px 22px;}\n  .addon-cta{width:100%;}\n  .addon-cta .plan-btn{width:100%;text-align:center;}\n  .faq{padding:0 20px 60px;}\n  .scale-banner{padding:60px 20px;}\n  .menu-list a{font-size:1.5rem;}\n  #atp-chat-btn{bottom:16px;right:16px;}\n  #atp-chat-panel{width:calc(100vw - 32px);bottom:76px;right:16px;height:55vh;max-height:70vh;}\n}\n@media (max-width:480px){\n  html{scroll-padding-top:64px;}\n  .nav-logo{padding:14px 14px;font-size:11px;}\n  .nav-toggle{padding:0 18px;font-size:11px;}\n  .hero{padding:104px 16px 48px;}\n  .hero .sub{font-size:14px;}\n  .btn-row{flex-direction:column;gap:14px;}\n  .btn-primary,.btn-outline{width:100%;text-align:center;}\n  .plan-card{padding:24px 18px;}\n  .menu-panel{width:min(100vw - 16px,320px);padding:88px 20px 20px;}\n  .menu-list a{font-size:1.3rem;}\n  #atp-chat-panel{bottom:70px;right:12px;width:calc(100vw - 24px);height:58vh;max-height:75vh;}\n  #atp-chat-btn{bottom:12px;right:12px;}\n}\n@media (max-height:600px) and (orientation:landscape){\n  .hero{padding:100px 20px 40px;}\n  #atp-chat-panel{bottom:56px;}\n}\n\n/* ---------- ATP CHAT WIDGET ---------- */\n#atp-chat-btn{position:fixed;bottom:24px;right:24px;z-index:9999;width:56px;height:56px;border:2px solid var(--line-hard);background:var(--bg);color:var(--text);box-shadow:5px 5px 0 var(--accent);display:flex;align-items:center;justify-content:center;transition:transform 150ms var(--ease),box-shadow 150ms var(--ease),background 150ms var(--ease);}\n#atp-chat-btn:hover{transform:translate(-2px,-2px);box-shadow:7px 7px 0 var(--accent);background:var(--panel);}\n#atp-chat-btn:active{transform:translate(3px,3px);box-shadow:2px 2px 0 var(--accent);}\n#atp-chat-btn::after{content:'';position:absolute;top:-4px;right:-4px;width:12px;height:12px;background:var(--ok);border:2px solid var(--bg);}\n#atp-chat-panel{position:fixed;bottom:96px;right:24px;z-index:9999;width:clamp(300px,95vw - 48px,420px);max-width:90vw;height:clamp(400px,60vh,600px);max-height:80vh;background:var(--bg);border:2px solid var(--line-hard);box-shadow:8px 8px 0 var(--accent);display:none;flex-direction:column;overflow:hidden;font-family:'JetBrains Mono',monospace;}\n#atp-chat-panel.open{display:flex;animation:panelIn 200ms var(--ease);}\n@keyframes panelIn{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:translateY(0);}}\n#atp-chat-header{display:flex;align-items:center;gap:12px;padding:16px;border-bottom:2px solid var(--line-hard);}\n#atp-chat-avatar{width:36px;height:36px;background:var(--accent);display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0;}\n#atp-chat-title{color:var(--text);font-weight:700;font-size:13px;letter-spacing:.08em;text-transform:uppercase;}\n#atp-chat-subtitle{color:var(--muted2);font-size:11px;margin-top:2px;}\n#atp-chat-close{margin-left:auto;width:44px;height:44px;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:none;border:1px solid var(--line);color:var(--muted);font-size:16px;padding:0;transition:background 150ms ease,color 150ms ease;}\n#atp-chat-close:hover{background:var(--err);color:var(--ink);border-color:var(--err);}\n#atp-chat-messages{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;}\n.atp-msg{max-width:88%;padding:10px 13px;font-size:12.5px;line-height:1.6;white-space:pre-line;animation:atpPop 0.2s var(--ease);}\n@keyframes atpPop{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:translateY(0);}}\n.atp-msg.user{align-self:flex-end;background:var(--accent);color:var(--ink);}\n.atp-msg.bot{align-self:flex-start;background:var(--panel);border:1px solid var(--line);color:var(--text);}\n.atp-msg.human{align-self:flex-start;background:var(--panel);border:1px solid var(--ok);color:var(--text);}\n.atp-msg.atp-system{align-self:center;background:none;border:none;color:var(--muted2);font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;padding:2px 0;}\n#atp-chat-input-wrap{padding:12px;border-top:2px solid var(--line-hard);}\n#atp-chat-input-row{display:flex;align-items:center;gap:8px;border:1px solid var(--line-hard);padding:4px 4px 4px 12px;background:var(--panel);}\n#atp-chat-input-row::before{content:'>';color:var(--accent);}\n#atp-chat-input-row:focus-within{border-color:var(--accent);}\n#atp-chat-input{flex:1;border:none;background:transparent;color:var(--text);padding:8px 0;font-size:16px;outline:none;font-family:'JetBrains Mono',monospace;}\n#atp-chat-input::placeholder{color:var(--muted2);}\n#atp-chat-send{width:44px;height:44px;border:none;background:var(--accent);color:var(--ink);font-size:14px;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:background 150ms ease;}\n#atp-chat-send:hover{background:var(--text);}\n#atp-chat-send:disabled{opacity:0.5;cursor:not-allowed;}\n.atp-retry{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-top:10px;white-space:normal;}\n.atp-retry button{min-height:44px;padding:0 16px;background:var(--accent);color:var(--ink);border:none;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;}\n.atp-retry button:hover{background:var(--text);}\n.atp-retry a{color:var(--accent);text-decoration:underline;text-underline-offset:3px;font-size:12px;}\n\n/* ---------- m\u00f3vil: menos densidad ----------\n   Solo bajo 640px. Lo decorativo se oculta y el detalle queda detr\u00e1s de un toque\n   (.m-more abre el .m-fold que lo sigue). Escritorio no cambia. */\n.m-more,.m-cta{display:none;}\n@media (max-width:640px){\n  .hero-alt{display:none;}\n  .hero .btn-row{margin-top:32px;}\n  .preview-box{display:none;}\n  .features-grid{margin-top:32px;}\n  .feature{padding:28px 20px 30px;gap:10px;}\n  .scale-banner,.brand-lockup,.always-viz{display:none;}\n  .always-text{border-bottom:none;}\n  .m-more{display:flex;width:100%;justify-content:space-between;align-items:center;gap:12px;margin:22px 0 0;padding:14px 0;background:none;border:none;border-top:1px solid var(--line);border-bottom:1px solid var(--line);color:var(--text);font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;text-align:left;}\n  .m-more::after{content:'+';color:var(--accent);font-size:18px;line-height:1;}\n  .m-more[aria-expanded=\"true\"]::after{content:'\\2212';}\n  .js .m-fold:not(.is-open){display:none;}\n  .plan-card .m-more{margin-bottom:22px;}\n  .plan-card .m-more+.plan-items{margin-top:-22px;border-top:none;}\n  .plans{gap:28px;margin-top:36px;}\n  .compare-more{width:calc(100% - 40px);margin:36px 20px 0;}\n  .compare-more+.compare-wrap{margin-top:16px;}\n  .addon-wrap{margin-top:44px;}\n  .cta-icon{display:none;}\n  .cta-card{padding:22px 20px;gap:8px;}\n  footer .rubros{display:grid;grid-template-columns:1fr 1fr;width:100%;}\n  footer .rubros a{border-left:none;padding:16px 20px;}\n  footer .rubros a,footer .rubros a+a{border-top:1px solid var(--line);}\n  footer .rubros a:nth-child(2n){border-left:1px solid var(--line);}\n  footer .links:not(.rubros) a{flex:1;justify-content:center;padding:18px 8px;}\n  /* Mismo alto (56px) y misma base que el bot\u00f3n del chat (24px del borde), 12px a su izquierda. */\n  .m-cta{display:flex;align-items:center;justify-content:center;position:fixed;left:auto;right:92px;bottom:24px;width:auto;height:56px;z-index:30;padding:0 18px;font-size:11px;letter-spacing:.08em;line-height:1.2;text-align:center;box-shadow:5px 5px 0 var(--line-hard);transform:translateY(calc(100% + 32px));transition:transform 250ms var(--ease);}\n\n  body.m-cta-on .m-cta{transform:none;}\n  /* La barra fija y el bot\u00f3n del chat no tapan el final de la p\u00e1gina. */\n  footer{padding-bottom:96px;}\n  body.m-cta-on .m-cta:hover{transform:none;}\n}\n</style>\n<script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"WebSite\",\"name\":\"Ati\u00e9ndeme la Pyme\",\"alternateName\":[\"Atiendeme la Pyme\",\"atiendemelapyme.cl\"],\"url\":\"https://atiendemelapyme.cl/\"}</script>\n<script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"Organization\",\"name\":\"Ati\u00e9ndeme la Pyme\",\"legalName\":\"HIGH LIFE SpA\",\"url\":\"https://atiendemelapyme.cl/\",\"sameAs\":[\"https://instagram.com/atiendemelapyme\"],\"email\":\"hola@atiendemelapyme.cl\",\"description\":\"Agentes de inteligencia artificial que automatizan ventas, atenci\u00f3n al cliente y agendamiento de citas para peque\u00f1as y medianas empresas en Chile, v\u00eda WhatsApp, Instagram y Messenger.\",\"areaServed\":\"CL\",\"address\":{\"@type\":\"PostalAddress\",\"addressLocality\":\"Santiago\",\"addressCountry\":\"CL\"}}</script>\n<script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"Service\",\"serviceType\":\"Chatbot de inteligencia artificial para atenci\u00f3n al cliente y ventas\",\"provider\":{\"@type\":\"Organization\",\"name\":\"Ati\u00e9ndeme la Pyme\",\"url\":\"https://atiendemelapyme.cl/\"},\"areaServed\":\"CL\",\"description\":\"Agentes de IA que responden WhatsApp, Instagram y sitio web, califican leads y agendan citas para pymes en Chile.\",\"offers\":[{\"@type\":\"Offer\",\"name\":\"Plan B\u00e1sico\",\"price\":\"{{basico.unico_n}}\",\"priceCurrency\":\"CLP\",\"priceSpecification\":[{\"@type\":\"UnitPriceSpecification\",\"name\":\"Pago \u00fanico de implementaci\u00f3n\",\"price\":\"{{basico.unico_n}}\",\"priceCurrency\":\"CLP\",\"valueAddedTaxIncluded\":false},{\"@type\":\"UnitPriceSpecification\",\"name\":\"Mensualidad\",\"price\":\"{{basico.mes_n}}\",\"priceCurrency\":\"CLP\",\"unitCode\":\"MON\",\"valueAddedTaxIncluded\":false}],\"description\":\"Chatbot IA en tu sitio web, 30 d\u00edas de soporte. Pago \u00fanico de implementaci\u00f3n {{basico.unico}} CLP + {{basico.mes}} CLP/mes, + IVA.\",\"url\":\"https://atiendemelapyme.cl/#precios\"},{\"@type\":\"Offer\",\"name\":\"Plan Recomendado\",\"price\":\"{{recomendado.unico_n}}\",\"priceCurrency\":\"CLP\",\"priceSpecification\":[{\"@type\":\"UnitPriceSpecification\",\"name\":\"Pago \u00fanico de implementaci\u00f3n\",\"price\":\"{{recomendado.unico_n}}\",\"priceCurrency\":\"CLP\",\"valueAddedTaxIncluded\":false},{\"@type\":\"UnitPriceSpecification\",\"name\":\"Mensualidad\",\"price\":\"{{recomendado.mes_n}}\",\"priceCurrency\":\"CLP\",\"unitCode\":\"MON\",\"valueAddedTaxIncluded\":false}],\"description\":\"Chatbot en sitio web, WhatsApp e Instagram, con agenda autom\u00e1tica. Pago \u00fanico de implementaci\u00f3n {{recomendado.unico}} CLP + {{recomendado.mes}} CLP/mes, + IVA.\",\"url\":\"https://atiendemelapyme.cl/#precios\"},{\"@type\":\"Offer\",\"name\":\"Plan Experto\",\"price\":\"{{experto.unico_n}}\",\"priceCurrency\":\"CLP\",\"priceSpecification\":[{\"@type\":\"UnitPriceSpecification\",\"name\":\"Pago \u00fanico de implementaci\u00f3n\",\"price\":\"{{experto.unico_n}}\",\"priceCurrency\":\"CLP\",\"valueAddedTaxIncluded\":false},{\"@type\":\"UnitPriceSpecification\",\"name\":\"Mensualidad\",\"price\":\"{{experto.mes_n}}\",\"priceCurrency\":\"CLP\",\"unitCode\":\"MON\",\"valueAddedTaxIncluded\":false}],\"description\":\"Sitio web, WhatsApp, Instagram y Messenger, con agenda autom\u00e1tica; voicebot para llamadas a pedido. Pago \u00fanico de implementaci\u00f3n {{experto.unico}} CLP + {{experto.mes}} CLP/mes, + IVA.\",\"url\":\"https://atiendemelapyme.cl/#precios\"}]}</script>\n<script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"FAQPage\",\"mainEntity\":[{\"@type\":\"Question\",\"name\":\"\u00bfNecesito conocimientos t\u00e9cnicos?\",\"acceptedAnswer\":{\"@type\":\"Answer\",\"text\":\"No. Nosotros hacemos toda la configuraci\u00f3n t\u00e9cnica. T\u00fa solo nos das informaci\u00f3n sobre tu negocio.\"}},{\"@type\":\"Question\",\"name\":\"\u00bfCu\u00e1nto tarda la implementaci\u00f3n?\",\"acceptedAnswer\":{\"@type\":\"Answer\",\"text\":\"Entre 1 y 3 semanas seg\u00fan el plan, desde que contratas hasta que est\u00e1 100% operativo.\"}},{\"@type\":\"Question\",\"name\":\"\u00bfFunciona con mi calendario actual?\",\"acceptedAnswer\":{\"@type\":\"Answer\",\"text\":\"S\u00ed, si usas Google Calendar: el asistente agenda directo ah\u00ed. AgendaPro lo integramos a pedido, y si usas otro sistema lo revisamos en la demo.\"}},{\"@type\":\"Question\",\"name\":\"\u00bfPuedo cancelar cuando quiera?\",\"acceptedAnswer\":{\"@type\":\"Answer\",\"text\":\"S\u00ed. Sin penalizaciones, sin contratos largos. Cancela cuando quieras.\"}},{\"@type\":\"Question\",\"name\":\"\u00bfHay costos adicionales?\",\"acceptedAnswer\":{\"@type\":\"Answer\",\"text\":\"Los precios que ves aqu\u00ed (+ IVA) son los que pagas a Ati\u00e9ndeme la Pyme. Si usas WhatsApp, Meta cobra aparte los mensajes que env\u00eda el asistente cuando superas los 1.000 mensajes de servicio gratuitos al mes por n\u00famero; ese cobro lo hace Meta directamente a tu cuenta de WhatsApp Business. Te lo explicamos antes de contratar.\"}},{\"@type\":\"Question\",\"name\":\"\u00bfQu\u00e9 pasa con los datos de mis clientes?\",\"acceptedAnswer\":{\"@type\":\"Answer\",\"text\":\"Tratamos tus datos seg\u00fan nuestra Pol\u00edtica de Privacidad, que explica qu\u00e9 guardamos, para qu\u00e9 y c\u00f3mo pedir su eliminaci\u00f3n.\"}}]}</script>\n<!-- Google tag (gtag.js): cola de eventos; el script se carga con consentimiento -->\n<script>\nwindow.dataLayer = window.dataLayer || [];\nfunction gtag(){dataLayer.push(arguments);}\ngtag('js', new Date());\ngtag('config', 'G-V709QK49JE');\n// gtag.js y Clarity se cargan solo con consentimiento: ver CONSENT_SNIPPET.\n</script>\n</head>\n<body>\n\n\n<div class=\"grid-bg\"></div>\n\n<!-- NAV -->\n<a href=\"#contenido\" class=\"skip-link\" style=\"position:fixed;top:-60px;left:16px;z-index:100;background:var(--accent);color:var(--ink);padding:10px 18px;font-weight:700;font-size:12px;letter-spacing:.1em;text-transform:uppercase;transition:top 150ms var(--ease);\" onfocus=\"this.style.top='16px'\" onblur=\"this.style.top='-60px'\">Saltar al contenido</a>\n<header class=\"nav-header\">\n  <div class=\"nav-logo\"><svg class=\"brand-mark\" width=\"26\" height=\"26\" viewBox=\"0 0 64 64\" aria-hidden=\"true\" focusable=\"false\" style=\"flex-shrink:0\"><rect width=\"64\" height=\"64\" fill=\"var(--bg)\"/><text x=\"10\" y=\"48\" font-family=\"'Space Grotesk','Arial Black',sans-serif\" font-weight=\"700\" font-size=\"42\" fill=\"var(--text)\">a</text><rect x=\"40\" y=\"16\" width=\"13\" height=\"34\" fill=\"var(--accent)\"/></svg>ATI\u00c9NDEME_LA_PYME<span class=\"cursor\"></span></div>\n  <nav class=\"nav-links\" aria-label=\"Secciones\">\n    <a href=\"#solucion\">Soluci\u00f3n</a>\n    <a href=\"#precios\">Precios</a>\n    <a href=\"#faq\">FAQ</a>\n    <a href=\"/demo\" class=\"nav-cta\" data-cta=\"nav_probar_demo\">Probar demo gratis</a>\n  </nav>\n  <button class=\"nav-toggle\" id=\"menuToggle\" aria-label=\"Abrir men\u00fa\" aria-expanded=\"false\" aria-controls=\"menuPanel\">\n    <span class=\"bars\"><span></span><span></span></span>\n    Men\u00fa\n  </button>\n</header>\n<div class=\"menu-overlay\" id=\"menuOverlay\"></div>\n<nav class=\"menu-panel\" id=\"menuPanel\" aria-label=\"Navegaci\u00f3n principal\">\n  <ul class=\"menu-list\">\n    <li><a href=\"#solucion\" class=\"menu-link\">Soluci\u00f3n</a></li>\n    <li><a href=\"#canales\" class=\"menu-link\">Canales</a></li>\n    <li><a href=\"#precios\" class=\"menu-link\">Precios</a></li>\n    <li><a href=\"#faq\" class=\"menu-link\">FAQ</a></li>\n    <li><a href=\"/demo\" class=\"menu-link\">Probar demo</a></li>\n    <li><a href=\"#contacto\" class=\"menu-link\">Agendar llamada</a></li>\n  </ul>\n  <div class=\"menu-socials\">\n    <p class=\"menu-socials-title\">S\u00edguenos</p>\n    <div class=\"menu-socials-list\">\n      <a href=\"https://instagram.com/atiendemelapyme\" target=\"_blank\" rel=\"noopener\">Instagram</a>\n      <a href=\"https://wa.me/56922053594\" target=\"_blank\" rel=\"noopener\">WhatsApp</a>\n      <a href=\"mailto:hola@atiendemelapyme.cl\">Correo</a>\n    </div>\n  </div>\n</nav>\n\n<main class=\"wrap\" id=\"contenido\" tabindex=\"-1\">\n\n  <!-- HERO -->\n  <section class=\"hero\" data-screen-label=\"Hero\">\n    <div class=\"hero-grid\">\n      <div class=\"hero-copy\">\n        <span class=\"sign-badge\"><span class=\"dot\"></span>Implementaci\u00f3n en 1\u20133 semanas</span>\n        <h1><span class=\"h1-kicker\">Chatbot con IA para pymes en Chile</span>Tu equipo se fue a casa. <em>Tu IA, no.</em><span class=\"caret\"></span></h1>\n        <p class=\"sub\">Las consultas que llegan de noche o el fin de semana ya no quedan esperando: tu asistente de IA las responde y agenda la hora en tu calendario. <b>T\u00fa ves cada conversaci\u00f3n en tu panel</b> y puedes tomarla cuando quieras.</p>\n        <div class=\"btn-row\">\n          <a href=\"/demo\" class=\"btn-primary\" data-cta=\"hero_probar_demo\">Probar demo gratis</a>\n          <a href=\"https://wa.me/56922053594?text=Hola%20Dominga%2C%20quiero%20probar%20c%C3%B3mo%20atiendes\" class=\"btn-outline\" data-cta=\"hero_probar_whatsapp\" target=\"_blank\" rel=\"noopener\">Pru\u00e9bala en WhatsApp</a>\n        </div>\n        <p class=\"hero-alt\">\u00bfPrefieres verlo con tu caso? <a href=\"#contacto\" data-cta=\"hero_agendar_demo\">Agenda una llamada de 20 minutos</a>, sin costo.</p>\n      </div>\n      <figure class=\"hero-visual\">\n        <svg width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\" focusable=\"false\">\n          <symbol id=\"hp-sys\" viewBox=\"0 0 64 14\"><rect x=\"0\" y=\"9\" width=\"3\" height=\"4\" rx=\".8\"/><rect x=\"5\" y=\"6.5\" width=\"3\" height=\"6.5\" rx=\".8\"/><rect x=\"10\" y=\"4\" width=\"3\" height=\"9\" rx=\".8\"/><rect x=\"15\" y=\"1.5\" width=\"3\" height=\"11.5\" rx=\".8\"/><path d=\"M31 13.2l2.6-2.9a3.6 3.6 0 00-5.2 0zM25.3 7.3l1.7 1.8a5.8 5.8 0 018 0l1.7-1.8a8.3 8.3 0 00-11.4 0zM22.4 4.3l1.7 1.8a9.9 9.9 0 0113.8 0l1.7-1.8a12.4 12.4 0 00-17.2 0z\"/><rect x=\"43.5\" y=\"2\" width=\"17\" height=\"10\" rx=\"3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" opacity=\".45\"/><rect x=\"45.3\" y=\"3.8\" width=\"13.4\" height=\"6.4\" rx=\"1.6\"/><path d=\"M62 5.5v3a1.6 1.6 0 000-3z\" opacity=\".45\"/></symbol>\n          <symbol id=\"hp-ticks\" viewBox=\"0 0 18 11\"><path d=\"M1 6l3.2 3.2L11 2.4M8 8.6l.6.6L15.4 2.4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></symbol>\n        </svg>\n        <div class=\"hp-tabs\" role=\"group\" aria-label=\"Elegir canal del ejemplo\">\n          <button type=\"button\" data-hp=\"0\" aria-pressed=\"false\">Instagram</button>\n          <button type=\"button\" data-hp=\"1\" aria-pressed=\"true\">WhatsApp</button>\n          <button type=\"button\" data-hp=\"2\" aria-pressed=\"false\">Llamada</button>\n        </div>\n        <div class=\"hp-stage\" role=\"img\" aria-label=\"Ejemplo de un centro m\u00e9dico atendido por su asistente de IA en tres canales: responde y agenda por Instagram, por WhatsApp y en una llamada telef\u00f3nica (voicebot del Plan Experto).\">\n\n          <div class=\"hp-phone\" data-hp=\"0\" aria-hidden=\"true\"><div class=\"hp-screen\">\n            <div class=\"hp-island\"></div>\n            <div class=\"hp-status\"><span>9:41</span><svg class=\"hp-sys\"><use href=\"#hp-sys\"/></svg></div>\n            <div class=\"hp-head hp-ig-head\"><span class=\"hp-av hp-av-ig\">+</span><span class=\"hp-who\"><b>centromedico.andes</b><small>Activo hace 5 min</small></span></div>\n            <div class=\"hp-body hp-ig-body\">\n              <div class=\"hp-msg in\">Vi el post de chequeos \ud83d\udc40 \u00bfhacen control general?</div>\n              <div class=\"hp-msg out\">Hola, soy la asistente de IA del centro \ud83d\ude0a S\u00ed: presi\u00f3n, glicemia y m\u00e9dico general, desde $25.000. \u00bfTe agendo?</div>\n              <div class=\"hp-msg in\">S\u00ed, el s\u00e1bado si se puede \ud83d\ude4f</div>\n              <div class=\"hp-msg out\">Perfecto \u2713 S\u00e1bado 10:00 confirmado</div>\n            </div>\n            <div class=\"hp-input\"><span class=\"hp-circle\">+</span><span class=\"hp-field\">Mensaje...</span></div>\n            <div class=\"hp-home\"></div>\n          </div></div>\n\n          <div class=\"hp-phone hp-main is-active\" data-hp=\"1\" aria-hidden=\"true\"><div class=\"hp-screen hp-wa\">\n            <div class=\"hp-island\"></div>\n            <div class=\"hp-status\"><span>9:41</span><svg class=\"hp-sys\"><use href=\"#hp-sys\"/></svg></div>\n            <div class=\"hp-head hp-wa-head\"><svg class=\"hp-ico\" viewBox=\"0 0 24 24\"><path d=\"M15 5l-7 7 7 7\"/></svg><span class=\"hp-av\">+</span><span class=\"hp-who\"><b>Centro M\u00e9dico</b><small>en l\u00ednea</small></span><svg class=\"hp-ico\" viewBox=\"0 0 24 24\"><path d=\"M5 3.5h3.5l1.8 4.6-2.3 1.5a11 11 0 006.4 6.4l1.5-2.3 4.6 1.8V19a2 2 0 01-2 2A17.5 17.5 0 013 5.5a2 2 0 012-2z\"/></svg></div>\n            <div class=\"hp-body hp-wa-body\">\n              <div class=\"hp-msg in\">Hola, \u00bftienen hora con m\u00e9dico general esta semana?<i>10:19</i></div>\n              <div class=\"hp-msg out\">Hola, soy la asistente de IA del centro \ud83d\ude0a Hay hora jueves 11:00 o viernes 16:30. \u00bfCu\u00e1l prefieres?<i>10:20 <svg><use href=\"#hp-ticks\"/></svg></i></div>\n              <div class=\"hp-msg in\">El jueves a las 11 porfa \ud83d\udc4d<i>10:20</i></div>\n              <div class=\"hp-msg out\">Listo \u2713 Qued\u00f3 agendado el jueves 11:00 con el Dr. Rojas \ud83d\udcc5<i>10:21 <svg><use href=\"#hp-ticks\"/></svg></i></div>\n            </div>\n            <div class=\"hp-input\"><span class=\"hp-circle\">+</span><span class=\"hp-field\">Mensaje</span><span class=\"hp-mic\"><svg viewBox=\"0 0 24 24\"><rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5.5 11a6.5 6.5 0 0013 0M12 17.5V21\"/></svg></span></div>\n            <div class=\"hp-home\"></div>\n          </div></div>\n\n          <div class=\"hp-phone\" data-hp=\"2\" aria-hidden=\"true\"><div class=\"hp-screen hp-call\">\n            <div class=\"hp-island\"></div>\n            <div class=\"hp-status\"><span>9:41</span><svg class=\"hp-sys\"><use href=\"#hp-sys\"/></svg></div>\n            <div class=\"hp-call-top\"><span class=\"hp-av hp-av-lg\">+</span><b>Centro M\u00e9dico</b><small>llamada \u00b7 03:45</small></div>\n            <div class=\"hp-call-grid\">\n              <span><svg viewBox=\"0 0 24 24\"><rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5.5 11a6.5 6.5 0 0013 0M12 17.5V21M4 4l16 16\"/></svg></span>\n              <span class=\"on\"><svg viewBox=\"0 0 24 24\" class=\"fill\"><circle cx=\"6\" cy=\"5\" r=\"1.7\"/><circle cx=\"12\" cy=\"5\" r=\"1.7\"/><circle cx=\"18\" cy=\"5\" r=\"1.7\"/><circle cx=\"6\" cy=\"11\" r=\"1.7\"/><circle cx=\"12\" cy=\"11\" r=\"1.7\"/><circle cx=\"18\" cy=\"11\" r=\"1.7\"/><circle cx=\"6\" cy=\"17\" r=\"1.7\"/><circle cx=\"12\" cy=\"17\" r=\"1.7\"/><circle cx=\"18\" cy=\"17\" r=\"1.7\"/><circle cx=\"12\" cy=\"22\" r=\"1.7\"/></svg></span>\n              <span><svg viewBox=\"0 0 24 24\"><path d=\"M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9a4.5 4.5 0 010 6M18.5 6.5a8 8 0 010 11\"/></svg></span>\n              <span><svg viewBox=\"0 0 24 24\"><circle cx=\"10\" cy=\"8\" r=\"3.5\"/><path d=\"M3.5 20a6.5 6.5 0 0113 0M19 8v6M16 11h6\"/></svg></span>\n              <span><svg viewBox=\"0 0 24 24\"><rect x=\"2\" y=\"6.5\" width=\"13\" height=\"11\" rx=\"2.5\"/><path d=\"M15 10.5l6-3.5v10l-6-3.5\"/></svg></span>\n              <span><svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"8\" r=\"3.8\"/><path d=\"M4.5 20.5a7.5 7.5 0 0115 0\"/></svg></span>\n            </div>\n            <span class=\"hp-end\"><svg viewBox=\"0 0 24 24\"><path d=\"M3 13.5c5-4.5 13-4.5 18 0l-2.2 2.6-3.3-1.4v-2.5a11 11 0 00-7 0v2.5l-3.3 1.4z\" class=\"fill\"/></svg></span>\n            <div class=\"hp-home\"></div>\n          </div></div>\n\n        </div>\n        <figcaption class=\"hero-visual-cap\"><span class=\"hero-demo-dot\"></span><span class=\"hero-visual-cap-text\">Simulaci\u00f3n de ejemplo, no son clientes reales</span> <a href=\"/demo?rubro=medico\" data-cta=\"hero_visual_demo\">Chatea t\u00fa con un negocio de ejemplo \u2192</a></figcaption>\n      </figure>\n    </div>\n  </section>\n\n  <!-- PROBAR -->\n  <section id=\"probar\" class=\"reveal try-sec\" data-screen-label=\"Probar\">\n    <div class=\"sec-head\">\n      <span class=\"label\"><b>./</b>pru\u00e9balo ahora</span>\n      <h2>Chatea con el asistente de un negocio como el tuyo</h2>\n      <p class=\"try-lead\">Elige tu rubro y escr\u00edbele como si fueras su cliente: pregunta precios, horarios o pide una hora. Es un negocio de ejemplo, sin registro y gratis.</p>\n    </div>\n    <div class=\"try-grid\">\n        <a href=\"/demo?rubro=peluqueria\" class=\"try-rubro\" data-cta=\"home_demo_peluqueria\"><span aria-hidden=\"true\">\u2702\ufe0f</span>Peluquer\u00eda</a>\n        <a href=\"/demo?rubro=dental\" class=\"try-rubro\" data-cta=\"home_demo_dental\"><span aria-hidden=\"true\">\ud83e\uddb7</span>Cl\u00ednica dental</a>\n        <a href=\"/demo?rubro=medico\" class=\"try-rubro\" data-cta=\"home_demo_medico\"><span aria-hidden=\"true\">\ud83e\ude7a</span>Centro m\u00e9dico</a>\n        <a href=\"/demo?rubro=estetica\" class=\"try-rubro\" data-cta=\"home_demo_estetica\"><span aria-hidden=\"true\">\u2728</span>Centro est\u00e9tico</a>\n        <a href=\"/demo?rubro=veterinaria\" class=\"try-rubro\" data-cta=\"home_demo_veterinaria\"><span aria-hidden=\"true\">\ud83d\udc3e</span>Veterinaria</a>\n        <a href=\"/demo?rubro=kine\" class=\"try-rubro\" data-cta=\"home_demo_kine\"><span aria-hidden=\"true\">\ud83c\udfc3</span>Kinesiolog\u00eda</a>\n        <a href=\"/demo?rubro=psicologo\" class=\"try-rubro\" data-cta=\"home_demo_psicologo\"><span aria-hidden=\"true\">\ud83e\udded</span>Psicolog\u00eda</a>\n        <a href=\"/demo?rubro=spa\" class=\"try-rubro\" data-cta=\"home_demo_spa\"><span aria-hidden=\"true\">\ud83d\udc86</span>Spa y masajes</a>\n    </div>\n    <p class=\"try-wa\">\u00bfLo prefieres en WhatsApp? Escribe <b>demo</b> y tu rubro a <a href=\"https://wa.me/56922053594?text=Quiero%20probar%20una%20demo\" data-cta=\"home_demo_whatsapp\" target=\"_blank\" rel=\"noopener\">nuestro WhatsApp</a>, por ejemplo \"demo peluquer\u00eda\".</p>\n  </section>\n\n  <!-- FEATURES -->\n  <section id=\"solucion\" class=\"reveal\" data-screen-label=\"Soluci\u00f3n\">\n    <span class=\"sec-num\">01</span>\n    <div class=\"sec-head\">\n      <span class=\"label\"><b>./</b>soluci\u00f3n</span>\n      <h2>Responde, agenda y te avisa cuando te necesitan</h2>\n    </div>\n    <div class=\"features-grid\">\n      <div class=\"feature\">\n        <span class=\"f-idx\">[01] CHAT</span>\n        <h3>Respuestas con tu informaci\u00f3n</h3>\n        <p>Contesta precios, horarios y servicios con los datos reales de tu negocio, y anota el contacto de quien escribe.</p>\n        <div class=\"preview-box\">\n          <div class=\"preview-dots\"><span style=\"background:#FF5F57\"></span><span style=\"background:#FEBC2E\"></span><span style=\"background:#28C840\"></span>&nbsp;chat.log</div>\n          <div class=\"preview-body\">\n            <div class=\"chat-row\"><div class=\"chat-bubble\">Hola, \u00bftienen hora para ma\u00f1ana?</div></div>\n            <div class=\"chat-row mine\"><div class=\"chat-bubble\">\u00a1S\u00ed! Tengo a las 10:30 o 16:00. \u00bfCu\u00e1l te acomoda?</div></div>\n            <div class=\"chat-row\"><div class=\"chat-bubble\">La de 10:30 \u2713</div></div>\n          </div>\n        </div>\n      </div>\n      <div class=\"feature\">\n        <span class=\"f-idx\">[02] AVISO</span>\n        <h3>Te avisa cuando piden a una persona</h3>\n        <p>Si alguien pide hablar con una persona, te llega un aviso con la conversaci\u00f3n completa para que la retomes sin perder el hilo.</p>\n        <div class=\"preview-box\">\n          <div class=\"preview-dots\"><span style=\"background:#FF5F57\"></span><span style=\"background:#FEBC2E\"></span><span style=\"background:#28C840\"></span>&nbsp;live.log</div>\n          <div class=\"preview-body\">\n            <div class=\"chat-row\"><div class=\"chat-bubble\">Necesito hablar con alguien del equipo</div></div>\n            <div class=\"chat-row mine\"><div class=\"chat-bubble\">Le aviso al equipo para que te contacte \u2713</div></div>\n          </div>\n        </div>\n      </div>\n      <div class=\"feature\">\n        <span class=\"f-idx\">[03] AGENDA</span>\n        <h3>Calendario integrado</h3>\n        <p>Agenda directo en tu Google Calendar, solo en horas que tu calendario confirma libres.</p>\n        <div class=\"preview-box\">\n          <div class=\"preview-dots\"><span style=\"background:#FF5F57\"></span><span style=\"background:#FEBC2E\"></span><span style=\"background:#28C840\"></span>&nbsp;cal.db</div>\n          <div class=\"preview-body\">\n            <div class=\"cal-grid\" id=\"calGrid\"></div>\n            <div class=\"cal-meta\">4 citas confirmadas esta semana</div>\n          </div>\n        </div>\n      </div>\n    </div>\n  </section>\n\n  <!-- CANALES -->\n  <section id=\"canales\" class=\"canales reveal\" data-screen-label=\"Canales\">\n    <span class=\"sec-num\">02</span>\n    <div class=\"canales-diagram\" id=\"diagramHost\"></div>\n    <div class=\"canales-text\">\n      <span class=\"label\"><b>./</b>canales \u2014 todos conectados</span>\n      <h2>De la consulta a la cita agendada, sin que muevas un dedo.</h2>\n      <p>Un mismo asistente atiende tu sitio web, WhatsApp, Instagram y Messenger. Responde en segundos y con el tono de tu marca, est\u00e9 donde est\u00e9 tu cliente.</p>\n    </div>\n  </section>\n\n  <!-- SCALE BANNER -->\n  <section class=\"scale-banner reveal\" data-screen-label=\"Banner\">\n    <div class=\"row\">\n      <span>Atiende</span>\n      <span class=\"pill\"><em>\u2197</em> m\u00e1s consultas</span>\n      <span>sin contratar</span>\n      <span class=\"pill\"><em>\uff0b</em> m\u00e1s gente</span>\n    </div>\n  </section>\n\n  <!-- LOCKUP -->\n  <section class=\"brand-lockup reveal\" data-screen-label=\"Marca\">\n    <div class=\"lockup-mark\">\n      <svg class=\"brand-mark-lg\" width=\"44\" height=\"44\" viewBox=\"0 0 64 64\" aria-hidden=\"true\" focusable=\"false\"><rect width=\"64\" height=\"64\" fill=\"var(--bg)\"/><text x=\"10\" y=\"48\" font-family=\"'Space Grotesk','Arial Black',sans-serif\" font-weight=\"700\" font-size=\"42\" fill=\"var(--text)\">a</text><rect x=\"40\" y=\"16\" width=\"13\" height=\"34\" fill=\"var(--accent)\"/></svg>\n      <span class=\"lockup-divider\"></span>\n      <span class=\"lockup-word\">ATI\u00c9NDEME_LA_PYME</span>\n    </div>\n  </section>\n\n  <!-- 24/7 -->\n  <section class=\"always reveal\" data-screen-label=\"24/7\">\n    <span class=\"sec-num\">03</span>\n    <div class=\"always-text\">\n      <span class=\"label\"><b>status:</b> siempre_activo</span>\n      <h2>En horario, junto a tu equipo. Fuera de horario, por su cuenta.</h2>\n      <p>En horario de oficina, tu equipo puede tomar cualquier conversaci\u00f3n desde el panel. De noche y el fin de semana, tu asistente sigue respondiendo y agendando.</p>\n      <a href=\"#precios\" class=\"btn-outline\" style=\"align-self:flex-start;margin-top:6px;padding:12px 22px;font-size:12px;\">Ver planes</a>\n    </div>\n    <div class=\"always-viz\">\n      <div class=\"activity-card\">\n        <div class=\"activity-head\"><span>ACTIVIDAD \u00b7 \u00daLTIMAS 24H</span><span class=\"on\">\u25cf EN L\u00cdNEA</span></div>\n        <div class=\"activity-row\">\n          <span class=\"lbl\">09:00 \u2013 18:00</span>\n          <div class=\"activity-bar\" style=\"background-image:repeating-linear-gradient(90deg, var(--ok) 0 14px, transparent 14px 24px)\"></div>\n          <span class=\"tag\" style=\"color:var(--ok)\">Tu equipo + IA</span>\n        </div>\n        <div class=\"activity-row\">\n          <span class=\"lbl\">18:00 \u2013 00:00</span>\n          <div class=\"activity-bar\" style=\"background-image:repeating-linear-gradient(90deg, var(--accent) 0 14px, transparent 14px 24px)\"></div>\n          <span class=\"tag on\">IA activa</span>\n        </div>\n        <div class=\"activity-row\">\n          <span class=\"lbl\">00:00 \u2013 09:00</span>\n          <div class=\"activity-bar\" style=\"background-image:repeating-linear-gradient(90deg, var(--accent) 0 14px, transparent 14px 24px)\"></div>\n          <span class=\"tag on\">IA activa</span>\n        </div>\n        <div class=\"activity-row\">\n          <span class=\"lbl\">Fin de semana</span>\n          <div class=\"activity-bar\" style=\"background-image:repeating-linear-gradient(90deg, var(--accent) 0 14px, transparent 14px 24px)\"></div>\n          <span class=\"tag on\">IA activa</span>\n        </div>\n      </div>\n    </div>\n  </section>\n\n  <!-- PRECIOS -->\n  <section id=\"precios\" class=\"pricing reveal\" data-screen-label=\"Precios\">\n    <span class=\"sec-num\">04</span>\n    <div class=\"pricing-head\">\n      <span class=\"label\"><b>./</b>precios</span>\n      <h2 class=\"big\">Precios transparentes</h2>\n      <p><span class=\"comment\">sin sorpresas. sin contratos largos.</span></p>\n      <p style=\"margin-top:12px;font-size:14px;color:var(--text);max-width:600px;line-height:1.7;\">El <b style=\"color:var(--text);font-weight:600;\">pago \u00fanico</b> se paga al contratar, en 1 o 2 cuotas, y despu\u00e9s solo la mensualidad mientras uses el servicio. Precios en pesos chilenos, <b style=\"color:var(--text);font-weight:600;\">+ IVA</b>. Si usas WhatsApp, Meta cobra aparte los mensajes sobre 1.000 al mes por n\u00famero (lo explicamos en las preguntas frecuentes).</p>\n    </div>\n    <div class=\"plans plans-3\">\n      <div class=\"plan-card\">\n        <div class=\"plan-tag\">CHATBOT WEB IA B\u00c1SICO</div>\n        <div class=\"plan-price\"><span class=\"num\">{{basico.unico}}</span><span class=\"period\">pago \u00fanico + IVA</span></div>\n        <div class=\"plan-price-sub\">+ {{basico.mes}}/mes + IVA</div>\n        <button type=\"button\" class=\"m-more\" aria-expanded=\"false\">Ver qu\u00e9 incluye</button>\n        <div class=\"plan-items m-fold\">\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Chatbot IA entrenado con la informaci\u00f3n de tu negocio</span></div>\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Instalado en tu sitio web</span></div>\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Transferencia a un humano cuando no puede resolver</span></div>\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Panel de control: conversaciones, leads y citas en un solo lugar</span></div><div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Capacitaci\u00f3n de tu equipo</span></div>\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Primeros 30 d\u00edas de soporte</span></div>\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Listo en 1 semana</span></div>\n        </div>\n        <a href=\"#contacto\" class=\"plan-btn\" data-plan=\"B\u00e1sico\">Comenzar ahora</a>\n      </div>\n      <div class=\"plan-card highlight\">\n        <div class=\"plan-badge\">RECOMENDADO</div>\n        <div class=\"plan-tag\">CHATBOT IA + AGENDA + RRSS</div>\n        <div class=\"plan-price\"><span class=\"num\">{{recomendado.unico}}</span><span class=\"period\">pago \u00fanico + IVA</span></div>\n        <div class=\"plan-price-sub\">+ {{recomendado.mes}}/mes + IVA</div>\n        <button type=\"button\" class=\"m-more\" aria-expanded=\"false\">Ver qu\u00e9 incluye</button>\n        <div class=\"plan-items m-fold\">\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Chatbot IA entrenado con la informaci\u00f3n de tu negocio</span></div>\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Instalado en tu sitio web, WhatsApp, Instagram y Messenger</span></div>\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Agenda autom\u00e1tica (Google Calendar o Agenda Pro)</span></div>\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Transferencia a un humano cuando no puede resolver</span></div>\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Panel de control: conversaciones, leads y citas en un solo lugar</span></div><div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Capacitaci\u00f3n de tu equipo</span></div><div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Atenci\u00f3n personalizada directa con nuestro equipo</span></div>\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Listo en 2 semanas</span></div>\n        </div>\n        <a href=\"#contacto\" class=\"plan-btn solid\" data-plan=\"Recomendado (IA + Agenda + RRSS)\">Comenzar ahora</a>\n      </div>\n      <div class=\"plan-card\">\n        <div class=\"plan-tag\">CHATBOT IA EXPERTO + RRSS + VOICEBOT</div>\n        <div class=\"plan-price\"><span class=\"num\">{{experto.unico}}</span><span class=\"period\">pago \u00fanico + IVA</span></div>\n        <div class=\"plan-price-sub\">+ {{experto.mes}}/mes + IVA</div>\n        <button type=\"button\" class=\"m-more\" aria-expanded=\"false\">Ver qu\u00e9 incluye</button>\n        <div class=\"plan-items m-fold\">\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Chatbot IA entrenado con la informaci\u00f3n de tu negocio</span></div>\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Instalado en sitio web, WhatsApp, Instagram y Messenger</span></div>\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Voicebot para llamadas a pedido: se arma y activa al contratar</span></div>\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Agenda autom\u00e1tica (Google Calendar o Agenda Pro)</span></div>\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Transferencia a un humano cuando no puede resolver</span></div>\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Panel de control: conversaciones, leads y citas en un solo lugar</span></div><div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Capacitaci\u00f3n de tu equipo</span></div><div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Atenci\u00f3n personalizada directa con nuestro equipo</span></div>\n          <div class=\"plan-item\"><span class=\"check\">\u2713</span><span>Listo en 3 semanas</span></div>\n        </div>\n        <a href=\"#contacto\" class=\"plan-btn\" data-plan=\"Experto (con voicebot)\">Comenzar ahora</a>\n      </div>\n    </div>\n    <p class=\"plans-try\">\u00bfQuieres verla funcionando antes de decidir? <a href=\"/demo\" data-cta=\"precios_probar_demo\">Prueba la demo de tu rubro</a> o <a href=\"https://wa.me/56922053594?text=Hola%20Dominga%2C%20quiero%20probar%20c%C3%B3mo%20atiendes\" data-cta=\"precios_probar_whatsapp\" target=\"_blank\" rel=\"noopener\">escr\u00edbele a Dominga por WhatsApp</a>.</p>\n    <button type=\"button\" class=\"m-more compare-more\" aria-expanded=\"false\">Comparar los 3 planes</button>\n    <div class=\"compare-wrap m-fold\">\n      <table class=\"compare-table\">\n        <thead>\n          <tr>\n            <th scope=\"col\">&nbsp;</th>\n            <th scope=\"col\">B\u00e1sico</th>\n            <th scope=\"col\" class=\"highlight-col\">Recomendado</th>\n            <th scope=\"col\">Experto</th>\n          </tr>\n        </thead>\n        <tbody>\n          <tr>\n            <th scope=\"row\">Canales</th>\n            <td class=\"val\">Sitio web</td>\n            <td class=\"val highlight-col\">Sitio web + WhatsApp + Instagram + Messenger</td>\n            <td class=\"val\">Sitio web + WhatsApp + Instagram + Messenger + Llamadas (a pedido)</td>\n          </tr>\n          <tr>\n            <th scope=\"row\">Agenda autom\u00e1tica</th>\n            <td class=\"no\">\u2014</td>\n            <td class=\"yes highlight-col\">\u2713</td>\n            <td class=\"yes\">\u2713</td>\n          </tr>\n          <tr>\n            <th scope=\"row\">Voicebot por voz (a pedido)</th>\n            <td class=\"no\">\u2014</td>\n            <td class=\"no highlight-col\">\u2014</td>\n            <td class=\"yes\">\u2713</td>\n          </tr>\n          <tr>\n            <th scope=\"row\">Atenci\u00f3n personalizada de nuestro equipo</th>\n            <td class=\"no\">\u2014</td>\n            <td class=\"yes highlight-col\">\u2713</td>\n            <td class=\"yes\">\u2713</td>\n          </tr>\n          <tr>\n            <th scope=\"row\">Transferencia a humano</th>\n            <td class=\"yes\">\u2713</td>\n            <td class=\"yes highlight-col\">\u2713</td>\n            <td class=\"yes\">\u2713</td>\n          </tr>\n          <tr>\n            <th scope=\"row\">Panel de control</th>\n            <td class=\"yes\">\u2713</td>\n            <td class=\"yes highlight-col\">\u2713</td>\n            <td class=\"yes\">\u2713</td>\n          </tr>\n          <tr>\n            <th scope=\"row\">Implementaci\u00f3n</th>\n            <td class=\"val\">1 semana</td>\n            <td class=\"val highlight-col\">2 semanas</td>\n            <td class=\"val\">3 semanas</td>\n          </tr>\n          <tr>\n            <th scope=\"row\">Pago \u00fanico (+ IVA)</th>\n            <td class=\"val\">{{basico.unico}}</td>\n            <td class=\"val highlight-col\">{{recomendado.unico}}</td>\n            <td class=\"val\">{{experto.unico}}</td>\n          </tr>\n          <tr>\n            <th scope=\"row\">Mensualidad (+ IVA)</th>\n            <td class=\"val\">{{basico.mes}}</td>\n            <td class=\"val highlight-col\">{{recomendado.mes}}</td>\n            <td class=\"val\">{{experto.mes}}</td>\n          </tr>\n        </tbody>\n      </table>\n    </div>\n    <div class=\"addon-wrap\">\n      <div class=\"addon-plus\">+</div>\n      <div class=\"addon-card\">\n        <div class=\"addon-main\">\n          <span class=\"plan-tag\">LANDING PAGE PROFESIONAL</span>\n          <h3>\u00bfNecesitas tambi\u00e9n una p\u00e1gina web?</h3>\n          <div class=\"addon-items-inline\">\n            <span>\u2713 Dise\u00f1o mobile-first con tu marca</span>\n            <span>\u2713 SEO b\u00e1sico configurado</span>\n            <span>\u2713 Conectada con tu asistente de IA</span>\n            <span>\u2713 Google Analytics configurado</span>\n            <span>\u2713 Entrega en 1 semana</span>\n          </div>\n        </div>\n        <div class=\"addon-cta\">\n          <div class=\"plan-price\"><span class=\"num\">{{landing.unico}}</span><span class=\"period\">pago \u00fanico + IVA \u00b7 aplica a cualquier plan</span></div>\n          <a href=\"#contacto\" class=\"plan-btn\" data-plan=\"Landing page profesional\">Comenzar ahora</a>\n        </div>\n      </div>\n      <p class=\"addon-note\">\u00bfContratas landing + cualquier plan de chatbot juntos? Escr\u00edbenos y te armamos un precio combinado.</p>\n    </div>\n  </section>\n\n  <!-- FAQ -->\n  <section id=\"faq\" class=\"faq reveal\" data-screen-label=\"FAQ\">\n    <span class=\"sec-num\">05</span>\n    <div class=\"sec-head\">\n      <span class=\"label\"><b>./</b>faq</span>\n      <h2>Preguntas frecuentes</h2>\n    </div>\n    <div class=\"faq-list\" id=\"faqList\">\n      <div class=\"faq-item\">\n        <button class=\"faq-q\" type=\"button\" aria-expanded=\"false\"><span>\u00bfNecesito conocimientos t\u00e9cnicos?</span><span class=\"chev\">+</span></button>\n        <div class=\"faq-a\">No. Nosotros hacemos toda la configuraci\u00f3n t\u00e9cnica. T\u00fa solo nos das informaci\u00f3n sobre tu negocio.</div>\n      </div>\n      <div class=\"faq-item\">\n        <button class=\"faq-q\" type=\"button\" aria-expanded=\"false\"><span>\u00bfCu\u00e1nto tarda la implementaci\u00f3n?</span><span class=\"chev\">+</span></button>\n        <div class=\"faq-a\">Entre 1 y 3 semanas seg\u00fan el plan, desde que contratas hasta que est\u00e1 100% operativo.</div>\n      </div>\n      <div class=\"faq-item\">\n        <button class=\"faq-q\" type=\"button\" aria-expanded=\"false\"><span>\u00bfFunciona con mi calendario actual?</span><span class=\"chev\">+</span></button>\n        <div class=\"faq-a\">S\u00ed, si usas Google Calendar: el asistente agenda directo ah\u00ed. AgendaPro lo integramos a pedido, y si usas otro sistema lo revisamos en la demo.</div>\n      </div>\n      <div class=\"faq-item\">\n        <button class=\"faq-q\" type=\"button\" aria-expanded=\"false\"><span>\u00bfPuedo cancelar cuando quiera?</span><span class=\"chev\">+</span></button>\n        <div class=\"faq-a\">S\u00ed. Sin penalizaciones, sin contratos largos. Cancela cuando quieras.</div>\n      </div>\n      <div class=\"faq-item\">\n        <button class=\"faq-q\" type=\"button\" aria-expanded=\"false\"><span>\u00bfHay costos adicionales?</span><span class=\"chev\">+</span></button>\n        <div class=\"faq-a\">Los precios que ves aqu\u00ed (+ IVA) son los que pagas a Ati\u00e9ndeme la Pyme. Si usas WhatsApp, Meta cobra aparte los mensajes que env\u00eda el asistente cuando superas los 1.000 mensajes de servicio gratuitos al mes por n\u00famero; ese cobro lo hace Meta directamente a tu cuenta de WhatsApp Business. Te lo explicamos antes de contratar.</div>\n      </div>\n      <div class=\"faq-item\">\n        <button class=\"faq-q\" type=\"button\" aria-expanded=\"false\"><span>\u00bfQu\u00e9 pasa con los datos de mis clientes?</span><span class=\"chev\">+</span></button>\n        <div class=\"faq-a\">Tratamos tus datos seg\u00fan nuestra Pol\u00edtica de Privacidad, que explica qu\u00e9 guardamos, para qu\u00e9 y c\u00f3mo pedir su eliminaci\u00f3n.</div>\n      </div>\n    </div>\n  </section>\n\n  <!-- CTA FINAL -->\n  <section id=\"contacto\" class=\"cta reveal\" data-screen-label=\"Contacto\">\n    <span class=\"sec-num\">06</span>\n    <div class=\"cta-left\">\n      <span class=\"label\"><b>./</b>contacto</span>\n      <h2>Veamos c\u00f3mo funcionar\u00eda en tu negocio.</h2>\n      <p>En una llamada de 20 minutos revisamos las consultas que m\u00e1s recibes y te mostramos c\u00f3mo las responder\u00eda tu asistente.</p>\n      <p><span class=\"comment\">sin costo. sin compromiso.</span></p>\n      <a href=\"#contacto\" id=\"cta-final-agendar\" class=\"btn-primary\" style=\"align-self:flex-start;margin-top:6px;\">Agendar llamada gratis</a>\n    </div>\n    <a href=\"https://wa.me/56922053594?text=Hola%20Dominga%2C%20quiero%20probar%20c%C3%B3mo%20atiendes\" class=\"cta-card\" data-cta=\"contacto_probar_whatsapp\" target=\"_blank\" rel=\"noopener\">\n      <div class=\"cta-icon\"><svg aria-hidden=\"true\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"square\"><path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22z\"></path></svg></div>\n      <div class=\"lbl\">Pru\u00e9bala en WhatsApp</div>\n      <div class=\"sub\">Escr\u00edbele a Dominga y mira c\u00f3mo responde, a cualquier hora.</div>\n    </a>\n    <a href=\"mailto:hola@atiendemelapyme.cl\" class=\"cta-card\">\n      <div class=\"cta-icon\"><svg aria-hidden=\"true\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"square\"><path d=\"M3 5h18v14H3z\"></path><path d=\"M3 6l9 7 9-7\"></path></svg></div>\n      <div class=\"lbl\">Escr\u00edbenos</div>\n      <div class=\"sub\">hola@atiendemelapyme.cl. Respondemos el mismo d\u00eda.</div>\n    </a>\n  </section>\n\n  <footer>\n    <span class=\"cell\"><span class=\"ok-dot\"></span>SYS.OK \u2014 \u00a9 2026 ATI\u00c9NDEME LA PYME \u00b7 HIGH LIFE SPA \u00b7 RUT 77.794.178-K</span>\n    <nav class=\"links rubros\" aria-label=\"Chatbot por canal y rubro\">\n      <a href=\"/chatbot-whatsapp-para-pymes\">WhatsApp para pymes</a>\n      <a href=\"/chatbot-ia-para-clinicas-dentales\">Cl\u00ednicas dentales</a>\n      <a href=\"/chatbot-ia-para-centros-medicos\">Centros m\u00e9dicos</a>\n      <a href=\"/chatbot-ia-para-centros-esteticos\">Centros est\u00e9ticos</a>\n      <a href=\"/chatbot-ia-para-veterinarias\">Veterinarias</a>\n      <a href=\"/chatbot-ia-para-peluquerias-y-barberias\">Peluquer\u00edas y barber\u00edas</a>\n      <a href=\"/chatbot-ia-para-kinesiologos\">Kinesi\u00f3logos</a>\n      <a href=\"/chatbot-ia-para-psicologos\">Psic\u00f3logos</a>\n      <a href=\"/chatbot-ia-para-spa-y-masajes\">Spa y masajes</a>\n    </nav>\n    <div class=\"links\">\n      <a href=\"/terminos\">T\u00e9rminos</a>\n      <a href=\"/privacidad\">Privacidad</a>\n      <a href=\"#\" class=\"cookie-settings\">Cookies</a>\n      <a href=\"mailto:hola@atiendemelapyme.cl\">Contacto</a>\n    </div>\n  </footer>\n\n</main>\n\n<script>\n/* ---------- m\u00f3vil: \"ver m\u00e1s\" y barra con el CTA ---------- */\ndocument.querySelectorAll('.m-more').forEach((btn) => {\n  btn.addEventListener('click', () => {\n    const fold = btn.nextElementSibling;\n    const open = !fold.classList.contains('is-open');\n    fold.classList.toggle('is-open', open);\n    btn.setAttribute('aria-expanded', open);\n  });\n});\n(function(){\n  const heroCta = document.querySelector('.hero .btn-row');\n  const contacto = document.getElementById('contacto');\n  if (!heroCta || !contacto || !('IntersectionObserver' in window)) return;\n  let pastHero = false, atContact = false;\n  const sync = () => document.body.classList.toggle('m-cta-on', pastHero && !atContact);\n  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; sync(); }).observe(heroCta);\n  new IntersectionObserver(([e]) => { atContact = e.isIntersecting || e.boundingClientRect.top < 0; sync(); }).observe(contacto);\n})();\n\n/* ---------- men\u00fa lateral ---------- */\nconst menuOverlay = document.getElementById('menuOverlay');\ndocument.addEventListener('click', (e) => {\n  if (e.target.closest('#menuToggle')) { document.body.classList.toggle('menu-open'); syncMenu(); return; }\n  if (e.target === menuOverlay || e.target.closest('.menu-link')) { document.body.classList.remove('menu-open'); syncMenu(); }\n});\nfunction syncMenu(){ document.getElementById('menuToggle').setAttribute('aria-expanded', document.body.classList.contains('menu-open')); }\ndocument.addEventListener('keydown', (e)=>{ if(e.key==='Escape' && document.body.classList.contains('menu-open')){ document.body.classList.remove('menu-open'); syncMenu(); } });\n\n/* ---------- init diferido ----------\n   El calendario y el diagrama est\u00e1n bajo el pliegue: se construyen reci\u00e9n\n   cuando se acercan a la pantalla, para no bloquear el primer pintado. */\nfunction whenNear(el, fn){\n  if(!el) return;\n  if(!('IntersectionObserver' in window)){ fn(); return; }\n  const obs = new IntersectionObserver((entries)=>{\n    if(entries.some(en=>en.isIntersecting)){ obs.disconnect(); fn(); }\n  },{rootMargin:'0px 0px 600px 0px'});\n  obs.observe(el);\n}\n\n/* ---------- calendar grid ---------- */\nfunction drawCalendar(){\n  const days = ['L','M','M','J','V','S','D'];\n  const activeCells = [3,6,10,12];\n  const cg = document.getElementById('calGrid');\n  const frag = document.createDocumentFragment();\n  days.forEach(d=>{ const el=document.createElement('div'); el.className='h'; el.textContent=d; frag.appendChild(el); });\n  for(let i=0;i<14;i++){\n    const el = document.createElement('div');\n    el.className = 'c' + (activeCells.includes(i)?' on':'');\n    frag.appendChild(el);\n  }\n  cg.appendChild(frag);\n}\nwhenNear(document.getElementById('calGrid'), drawCalendar);\n\n/* ---------- diagrama de canales (SVG) ---------- */\nconst chansBase = [\n  {name:'WhatsApp', color:'#25D366', y:30},\n  {name:'Instagram', color:'#E1306C', y:85},\n  {name:'Facebook', color:'#1877F2', y:140},\n  {name:'Correo', color:'#F59E0B', y:195},\n  {name:'Calendario', color:null, y:251},\n];\nfunction drawDiagram(){\n  const rootStyle = getComputedStyle(document.documentElement);\n  const cssVar = (n)=>rootStyle.getPropertyValue(n).trim();\n  const A1 = cssVar('--accent'), BG = cssVar('--bg'), PANEL = cssVar('--panel'), HARD = cssVar('--line-hard'), MUT = cssVar('--muted');\n  const chans = chansBase.map(c=>({...c, color:c.color||A1}));\n  let svg = `<svg aria-hidden=\"true\" width=\"420\" height=\"292\" viewBox=\"0 0 420 292\" style=\"max-width:100%;height:auto;\">`;\n  chans.forEach((c)=>{\n    svg += `<path d=\"M 78 140 L 180 140 L 200 ${c.y+15} L 268 ${c.y+15}\" stroke=\"${c.color}\" stroke-width=\"1.5\" fill=\"none\" opacity=\"0.35\"/>`;\n  });\n  svg += `<rect x=\"26\" y=\"112\" width=\"56\" height=\"56\" fill=\"none\" stroke=\"${A1}\" stroke-width=\"2\" opacity=\"0\"><animate attributeName=\"opacity\" values=\"0;0.5;0\" dur=\"2.2s\" repeatCount=\"indefinite\"/><animate attributeName=\"x\" values=\"26;18;26\" dur=\"2.2s\" repeatCount=\"indefinite\"/><animate attributeName=\"y\" values=\"112;104;112\" dur=\"2.2s\" repeatCount=\"indefinite\"/><animate attributeName=\"width\" values=\"56;72;56\" dur=\"2.2s\" repeatCount=\"indefinite\"/><animate attributeName=\"height\" values=\"56;72;56\" dur=\"2.2s\" repeatCount=\"indefinite\"/></rect>`;\n  svg += `<rect x=\"30\" y=\"116\" width=\"48\" height=\"48\" fill=\"${BG}\" stroke=\"${A1}\" stroke-width=\"2\"/>`;\n  svg += `<text x=\"54\" y=\"147\" text-anchor=\"middle\" fill=\"${A1}\" font-size=\"16\" font-weight=\"700\" font-family=\"JetBrains Mono,monospace\">&gt;_</text>`;\n  chans.forEach((c,i)=>{\n    const pathIn = `M 268 ${c.y+15} L 200 ${c.y+15} L 180 140 L 78 140`;\n    svg += `<circle r=\"4\" fill=\"${c.color}\"><animateMotion dur=\"2.2s\" begin=\"${i*0.4}s\" repeatCount=\"indefinite\" path=\"${pathIn}\"/></circle>`;\n  });\n  chans.forEach((c,i)=>{\n    svg += `<g><rect x=\"268\" y=\"${c.y}\" width=\"132\" height=\"30\" fill=\"${PANEL}\" stroke=\"${HARD}\" stroke-width=\"1\"/>`;\n    svg += `<rect x=\"280\" y=\"${c.y+11}\" width=\"8\" height=\"8\" fill=\"${c.color}\" style=\"animation:nodepulse 2.2s ease-in-out ${i*0.4}s infinite\"/>`;\n    svg += `<text x=\"298\" y=\"${c.y+20}\" fill=\"${MUT}\" font-size=\"11\" font-family=\"JetBrains Mono,monospace\">${c.name}</text></g>`;\n  });\n  svg += `</svg>`;\n  svg += `<div style=\"text-align:center;margin-top:14px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:${MUT};font-family:'JetBrains Mono',monospace;\">mensajes en tiempo real &rarr; un solo cerebro</div>`;\n  document.getElementById('diagramHost').innerHTML = svg;\n}\nwhenNear(document.getElementById('diagramHost'), drawDiagram);\n\n/* ---------- hero: selector de tel\u00e9fono (solo se ve en mobile) ---------- */\ndocument.querySelector('.hp-tabs').addEventListener('click', (e) => {\n  const btn = e.target.closest('button[data-hp]');\n  if (!btn) return;\n  document.querySelectorAll('.hp-tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));\n  document.querySelectorAll('.hp-phone').forEach((ph) => ph.classList.toggle('is-active', ph.dataset.hp === btn.dataset.hp));\n});\n\n/* ---------- FAQ acorde\u00f3n ---------- */\ndocument.getElementById('faqList').addEventListener('click', (e)=>{\n  const q = e.target.closest('.faq-q');\n  if(!q) return;\n  const item = q.closest('.faq-item');\n  const wasOpen = item.classList.contains('open');\n  document.querySelectorAll('.faq-item').forEach(el=>{ el.classList.remove('open'); el.querySelector('.faq-q').setAttribute('aria-expanded','false'); });\n  if(!wasOpen){ item.classList.add('open'); q.setAttribute('aria-expanded','true'); }\n});\n\n/* ---------- reveal on scroll ----------\n   Antes disparaba reci\u00e9n al 12% de intersecci\u00f3n visible. En secciones\n   altas (o con scroll r\u00e1pido de rueda) eso dejaba una ventana donde la\n   secci\u00f3n siguiente ya estaba en pantalla pero segu\u00eda en opacity:0 (su\n   estado inicial), es decir, un corte visible a fondo negro s\u00f3lido\n   entre secciones. Con rootMargin positivo, el observer la considera\n   \"intersectando\" 320px ANTES de que entre a la pantalla real, as\u00ed que\n   la animaci\u00f3n de aparici\u00f3n ya termin\u00f3 cuando el usuario la ve. */\nconst io = new IntersectionObserver((entries)=>{\n  entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });\n},{threshold:0, rootMargin:'0px 0px 320px 0px'});\ndocument.querySelectorAll('.reveal').forEach(el=>io.observe(el));\n\n/* ---------- GA4 event tracking ---------- */\nfunction gaTrack(name, params){ if (typeof gtag === 'function') { gtag('event', name, params || {}); } }\ndocument.addEventListener('click', function(e){\n  var el = e.target.closest('a, button');\n  if (!el) return;\n  var href = el.getAttribute('href') || '';\n  // Los botones que abren el chat van primero: tambi\u00e9n son .btn-primary con href #contacto.\n  if (el.id === 'cta-final-agendar' || el.id === 'cta-card-demo') {\n    e.preventDefault();\n    gaTrack('cta_click', {cta_id: el.id === 'cta-final-agendar' ? 'final_agendar_consulta' : 'contacto_card_demo', action: 'opened_chat'});\n    var chatBtn = document.getElementById('atp-chat-btn');\n    if (chatBtn) { chatBtn.click(); }\n  }\n  else if (href.indexOf('https://wa.me/') === 0) { gaTrack('whatsapp_click', {cta_id: el.getAttribute('data-cta') || 'otro'}); }\n  else if (href.indexOf('mailto:') === 0) { gaTrack('email_click', {}); }\n  else if (href.indexOf('/demo') === 0) { gaTrack('cta_click', {cta_id: el.getAttribute('data-cta') || 'demo'}); }\n  else if (el.classList.contains('btn-primary') && href === '#contacto') { gaTrack('cta_click', {cta_id: 'hero_agendar_demo'}); }\n  else if (el.getAttribute('data-cta') === 'hero_agendar_demo') { gaTrack('cta_click', {cta_id: 'hero_agendar_demo'}); }\n  else if (el.classList.contains('btn-outline') && href === '#solucion') { gaTrack('cta_click', {cta_id: 'hero_ver_como_funciona'}); }\n  else if (el.classList.contains('plan-btn')) {\n    var card = el.closest('.plan-card, .addon-card');\n    var tagEl = card ? card.querySelector('.plan-tag') : null;\n    var planName = tagEl ? tagEl.textContent.trim() : 'landing_addon';\n    gaTrack('cta_click', {cta_id: 'plan_comenzar_ahora', plan: planName});\n  }\n  else if (el.closest('.menu-socials-list')) { gaTrack('social_click', {channel: el.textContent.trim().toLowerCase()}); }\n  else if (el.id === 'atp-chat-btn') { gaTrack('chat_opened', {}); }\n});\n</script>\n\n<a href=\"/demo\" class=\"btn-primary m-cta\" data-cta=\"movil_barra_probar_demo\">Probar demo gratis</a>\n\n<!-- ATP CHAT WIDGET -->\n<button id=\"atp-chat-btn\" aria-label=\"Abrir chat\">\n  <svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"square\">\n    <path d=\"M4 5.5C4 4.7 4.7 4 5.5 4h13c.8 0 1.5.7 1.5 1.5v10c0 .8-.7 1.5-1.5 1.5H9l-4 3.5v-3.5H5.5C4.7 17 4 16.3 4 15.5v-10z\"></path>\n    <line x1=\"8\" y1=\"9\" x2=\"16\" y2=\"9\"></line>\n    <line x1=\"8\" y1=\"12.5\" x2=\"13\" y2=\"12.5\"></line>\n  </svg>\n</button>\n\n<div id=\"atp-chat-panel\" data-clarity-mask=\"true\" role=\"dialog\" aria-modal=\"true\" aria-label=\"Chat con Dominga\">\n  <div id=\"atp-chat-header\">\n    <div id=\"atp-chat-avatar\">\ud83d\udc69\u200d\ud83d\udcbb</div>\n    <div>\n      <div id=\"atp-chat-title\">Dominga</div>\n      <div id=\"atp-chat-subtitle\">El equipo tambi\u00e9n puede ayudar</div>\n    </div>\n    <button id=\"atp-chat-close\" aria-label=\"Cerrar chat\">\u2715</button>\n  </div>\n  <div id=\"atp-chat-messages\" aria-live=\"polite\"></div>\n  <div id=\"atp-chat-input-wrap\">\n    <div id=\"atp-chat-input-row\">\n      <input id=\"atp-chat-input\" type=\"text\" placeholder=\"Haz una pregunta...\" aria-label=\"Escribe tu mensaje\" autocomplete=\"off\">\n      <button id=\"atp-chat-send\" aria-label=\"Enviar mensaje\">\u27a4</button>\n    </div>\n  </div>\n</div>\n\n<script>\n(function () {\n  const atpBtn = document.getElementById('atp-chat-btn');\n  const atpPanel = document.getElementById('atp-chat-panel');\n  const atpClose = document.getElementById('atp-chat-close');\n  const atpMessages = document.getElementById('atp-chat-messages');\n  const atpInput = document.getElementById('atp-chat-input');\n  const atpSend = document.getElementById('atp-chat-send');\n\n  let history = [];\n  let opened = false;\n  let isSending = false;\n  let liveSocket = null;\n  let humanConnected = false;\n\n  function generateId() {\n    if (window.crypto && typeof window.crypto.randomUUID === 'function') {\n      return window.crypto.randomUUID();\n    }\n    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {\n      const r = Math.random() * 16 | 0;\n      const v = c === 'x' ? r : (r & 0x3 | 0x8);\n      return v.toString(16);\n    });\n  }\n\n  let sessionId = localStorage.getItem('atp_session_id');\n  if (!sessionId) {\n    sessionId = generateId();\n    localStorage.setItem('atp_session_id', sessionId);\n  }\n\n  atpBtn.addEventListener('click', () => {\n    atpPanel.classList.add('open');\n    setTimeout(()=>atpInput.focus(), 250);\n    if (!opened) {\n      opened = true;\n      const greetings = [\n        {\n          first: '\u00a1Hola! Soy Dominga, la asistente de IA de Ati\u00e9ndeme la Pyme \ud83d\udc4b',\n          second: 'Cu\u00e9ntame qu\u00e9 tipo de negocio tienes y te muestro c\u00f3mo responder\u00eda y agendar\u00eda a tus clientes cuando t\u00fa no alcanzas a contestar.'\n        },\n        {\n          first: 'Hola, \u00bfc\u00f3mo est\u00e1s? Soy Dominga, asistente de IA de Ati\u00e9ndeme la Pyme.',\n          second: '\u00bfA qu\u00e9 se dedica tu negocio? Con eso te doy un par de ejemplos concretos de c\u00f3mo podr\u00eda ayudarte.'\n        },\n        {\n          first: '\u00a1Hola! Soy Dominga, asistente de IA de Ati\u00e9ndeme la Pyme \ud83d\ude0a',\n          second: '\u00bfPor d\u00f3nde te escriben m\u00e1s tus clientes: WhatsApp, Instagram o tu sitio web? Te cuento c\u00f3mo funcionar\u00eda en tu caso.'\n        },\n        {\n          first: 'Hola, soy Dominga, la asistente de IA de Ati\u00e9ndeme la Pyme.',\n          second: 'Si me cuentas tu rubro, te muestro c\u00f3mo se responder\u00edan las consultas que hoy llegan de noche o el fin de semana.'\n        },\n        {\n          first: '\u00a1Hola! Soy Dominga, asistente de IA de Ati\u00e9ndeme la Pyme.',\n          second: '\u00bfQu\u00e9 te gustar\u00eda saber? Te puedo contar c\u00f3mo funciona, qu\u00e9 incluye cada plan o agendarte una llamada de 20 minutos.'\n        }\n      ];\n      const rg = greetings[Math.floor(Math.random() * greetings.length)];\n      addBubble(rg.first, 'bot');\n      setTimeout(() => {\n        addBubble('\u270f\ufe0f escribiendo...', 'bot-typing');\n      }, 800);\n      setTimeout(() => {\n        document.querySelectorAll('.bot-typing').forEach(el => el.remove());\n        addBubble(rg.second, 'bot');\n      }, 1800);\n    }\n  });\n\n  function closeAtpChat(){ atpPanel.classList.remove('open'); atpBtn.focus(); }\n  atpClose.addEventListener('click', closeAtpChat);\n  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && atpPanel.classList.contains('open')) { closeAtpChat(); } });\n  /* Es un di\u00e1logo modal: Tab y Shift+Tab dan la vuelta dentro del panel. */\n  atpPanel.addEventListener('keydown', (e) => {\n    if (e.key !== 'Tab') return;\n    const items = [...atpPanel.querySelectorAll('button:not([disabled]),input,a[href]')].filter((el) => el.offsetParent !== null);\n    if (!items.length) return;\n    const first = items[0], last = items[items.length - 1];\n    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }\n    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }\n  });\n\n  function connectLiveSocket() {\n    if (liveSocket) return;\n    try {\n      const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';\n      liveSocket = new WebSocket(proto + '//' + location.host + '/ws/chat/' + encodeURIComponent(sessionId));\n      liveSocket.addEventListener('message', (evt) => {\n        let data;\n        try { data = JSON.parse(evt.data); } catch (e) { return; }\n        if (data.type === 'human_joined') {\n          humanConnected = true;\n          addBubble('\ud83d\udfe2 Alguien del equipo se uni\u00f3 al chat', 'atp-system');\n        } else if (data.type === 'human_left') {\n          humanConnected = false;\n          addBubble('El equipo sali\u00f3 del chat \u2014 Dominga sigue ayudando', 'atp-system');\n        } else if (data.type === 'human_message') {\n          addBubble(data.text, 'human');\n          history.push({ role: 'assistant', content: data.text });\n        }\n      });\n      liveSocket.addEventListener('close', () => { liveSocket = null; humanConnected = false; });\n      liveSocket.addEventListener('error', () => { liveSocket = null; humanConnected = false; });\n    } catch (e) {\n      console.error('No se pudo conectar el chat en vivo:', e);\n    }\n  }\n\n  function addBubble(text, role) {\n    const div = document.createElement('div');\n    div.className = 'atp-msg ' + role;\n    div.textContent = text;\n    atpMessages.appendChild(div);\n    atpMessages.scrollTop = atpMessages.scrollHeight;\n    return div;\n  }\n\n  /* Si la respuesta falla: el mensaje no se pierde. \"Reintentar\" lo vuelve a\n     enviar tal cual, y queda WhatsApp como otra v\u00eda. */\n  function showRetry(msg, text, userBubble) {\n    if (history.length && history[history.length - 1].role === 'user') history.pop();\n    const box = addBubble(msg, 'bot');\n    const row = document.createElement('div');\n    row.className = 'atp-retry';\n    const btn = document.createElement('button');\n    btn.type = 'button';\n    btn.textContent = 'Reintentar';\n    btn.addEventListener('click', () => {\n      box.remove(); userBubble.remove();\n      atpInput.value = text;\n      sendMessage();\n    });\n    const wa = document.createElement('a');\n    wa.href = 'https://wa.me/56922053594?text=' + encodeURIComponent(text);\n    wa.target = '_blank'; wa.rel = 'noopener';\n    wa.textContent = 'o escr\u00edbenos por WhatsApp';\n    row.append(btn, wa);\n    box.appendChild(row);\n    atpMessages.scrollTop = atpMessages.scrollHeight;\n  }\n\n  async function sendMessage() {\n    if (isSending) return;\n    const text = atpInput.value.trim();\n    if (!text) return;\n\n    isSending = true;\n    atpSend.disabled = true;\n    atpInput.value = '';\n    const userBubble = addBubble(text, 'user');\n    if (typeof gaTrack === 'function') { gaTrack('chat_message_sent', {}); }\n\n    if (humanConnected && liveSocket && liveSocket.readyState === WebSocket.OPEN) {\n      liveSocket.send(JSON.stringify({ type: 'visitor_message', text: text }));\n      history.push({ role: 'user', content: text });\n      isSending = false;\n      atpSend.disabled = false;\n      return;\n    }\n\n    history.push({ role: 'user', content: text });\n    const loadingDiv = addBubble('...', 'bot');\n\n    try {\n      const res = await fetch('/api/chat', {\n        method: 'POST',\n        headers: { 'Content-Type': 'application/json' },\n        body: JSON.stringify({ messages: history, sessionId: sessionId })\n      });\n\n      let data;\n      try {\n        data = await res.json();\n      } catch (parseErr) {\n        loadingDiv.remove();\n        showRetry('No pude leer la respuesta.', text, userBubble);\n        return;\n      }\n\n      loadingDiv.remove();\n\n      if (data.liveHandoffAvailable) {\n        connectLiveSocket();\n      }\n\n      if (!res.ok || data.error) {\n        showRetry('Tuve un problema t\u00e9cnico y no alcanc\u00e9 a responder.', text, userBubble);\n        console.error('Error del servidor /api/chat:', data);\n        return;\n      }\n\n      const botReply = data.reply ?? data.message ?? data.response ?? data.text ?? data.answer;\n\n      if (botReply) {\n        let scheduleData = null;\n        let displayText = botReply;\n\n        try {\n          scheduleData = JSON.parse(botReply);\n        } catch (e) {\n          const jsonMatch = botReply.match(/\\{[\\s\\S]*\"action\"\\s*:\\s*\"schedule\"[\\s\\S]*\\}/);\n          if (jsonMatch) {\n            try {\n              scheduleData = JSON.parse(jsonMatch[0]);\n              displayText = botReply.replace(jsonMatch[0], '').trim();\n            } catch (parseErr) {}\n          }\n        }\n\n        if (scheduleData && scheduleData.action === 'schedule') {\n          addBubble('Procesando tu cita...', 'bot');\n\n          try {\n            const scheduleRes = await fetch('/api/schedule', {\n              method: 'POST',\n              headers: { 'Content-Type': 'application/json' },\n              body: JSON.stringify({\n                date: scheduleData.date,\n                time: scheduleData.time,\n                name: scheduleData.name,\n                email: scheduleData.email,\n                sessionId: sessionId\n              })\n            });\n\n            const scheduleResult = await scheduleRes.json();\n\n            if (scheduleRes.ok && scheduleResult.success) {\n              addBubble(`\u2705 ${scheduleResult.message}\\n\\nTe enviaremos un correo de confirmaci\u00f3n a ${scheduleData.email}`, 'bot');\n              history.push({ role: 'assistant', content: `Cita agendada exitosamente para ${scheduleData.date} a las ${scheduleData.time}` });\n              if (typeof gaTrack === 'function') { gaTrack('appointment_scheduled', {via: 'chat_widget'}); }\n            } else {\n              addBubble(`\u274c No pude agendar la cita: ${scheduleResult.error || 'Error desconocido'}`, 'bot');\n            }\n          } catch (scheduleErr) {\n            addBubble('\u274c Error al procesar tu cita. Intenta de nuevo.', 'bot');\n            console.error('Scheduling error:', scheduleErr);\n          }\n        } else {\n          if (displayText) {\n            addBubble(displayText, 'bot');\n            history.push({ role: 'assistant', content: displayText });\n          }\n        }\n      } else {\n        showRetry('No me lleg\u00f3 una respuesta.', text, userBubble);\n        console.warn('Respuesta de /api/chat sin campo reconocido:', data);\n      }\n\n      if (data.debugInfo) {\n        addBubble('\ud83d\udd27 DEBUG: ' + data.debugInfo, 'bot');\n      }\n    } catch (e) {\n      loadingDiv.remove();\n      showRetry('No pude conectarme. Revisa tu conexi\u00f3n.', text, userBubble);\n      console.error('Error de red al llamar /api/chat:', e);\n    } finally {\n      isSending = false;\n      atpSend.disabled = false;\n    }\n  }\n\n  atpSend.addEventListener('click', sendMessage);\n  atpInput.addEventListener('keydown', (e) => {\n    if (e.key === 'Enter') sendMessage();\n  });\n\n  /* Botones de los planes: abren el chat con el plan escrito (sin enviarlo),\n     para que la conversaci\u00f3n parta sabiendo qu\u00e9 le interesa. */\n  document.querySelectorAll('.plan-btn[data-plan]').forEach((btn) => {\n    btn.addEventListener('click', (e) => {\n      e.preventDefault();\n      if (!atpPanel.classList.contains('open')) atpBtn.click();\n      atpInput.value = 'Hola, me interesa el plan ' + btn.dataset.plan + '. \u00bfC\u00f3mo partimos?';\n    });\n  });\n\n  /* Enlace del mockup del hero: abre el mismo widget real, no uno falso. */\n  const heroTryChat = document.getElementById('heroTryChat');\n  if (heroTryChat) {\n    heroTryChat.addEventListener('click', (e) => {\n      e.preventDefault();\n      atpBtn.click();\n    });\n  }\n\n  /* Pulso de atenci\u00f3n una sola vez, para que el bot\u00f3n de chat no pase\n     desapercibido en la primera visita. No se repite si ya lo abri\u00f3. */\n  window.addEventListener('load', () => {\n    setTimeout(() => {\n      if (!opened) atpBtn.classList.add('attn');\n    }, 3200);\n  });\n})();\n</script>\n\n\n" + CONSENT_SNIPPET + "\n</body></html>";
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
                if (pathname.endsWith('/') && (bare === 'privacidad' || bare === 'terminos' || bare === 'demo' || CONTENT_PAGE_SLUGS.includes(bare))) {
                    url.pathname = '/' + bare;
                    return Response.redirect(url.toString(), 301);
                }
            }
            if (pathname === '/api/chat' && request.method === 'POST') {
                return await chatPost({ request, env, ctx });
            }
            // Demo pública con negocios de ejemplo (página /demo).
            if (pathname === '/api/demo' && request.method === 'POST') {
                return await onRequestPostDemo({ request, env });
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
                return await schedulePost({ request, env });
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
