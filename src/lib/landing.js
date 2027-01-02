// src/lib/landing.js
// La página principal (/), versión "viva" (Germán, 22-dic-2026): negro y naranja, un
// teléfono 3D que acompaña el scroll y conversaciones que se escriben solas.
//  - Estilos: lib/landingCss.js. Movimiento: public/landing/viva.js (lo sirve Cloudflare
//    como archivo estático). Escena 3D: landing3d/ → `npm run escena`.
//  - Los precios van como marcadores {{plan.campo}} que llena fillPrices (lib/pricing.js)
//    al armar LANDING_HTML en index.js.
//  - El chat de Dominga es el mismo de siempre (/api/chat, chat en vivo con el equipo,
//    agenda): primero se elige el canal (aquí, WhatsApp, Facebook o Instagram).

import { FUENTE, siteHeader, siteFooter } from './almacenTheme.js';
import { I, TRIO, planes, preguntas } from './bloques.js';
import { CONSENT_SNIPPET } from './consent.js';
import { LANDING_CSS } from './landingCss.js';
import { MARCAS_META } from './marcasMeta.js';

// Negocios ficticios (los mismos de /demo): rubro de /demo, nombre, pregunta y respuesta.
const RUBROS = [
  ['peluqueria', 'Peluquería', '¿Cuánto sale corte y barba?', 'Corte y barba juntos cuestan $15.000. Atendemos de martes a sábado, de 10:00 a 20:00.'],
  ['dental', 'Dental', 'Me duele una muela, ¿me pueden ver hoy?', 'Las urgencias se atienden el mismo día si hay cupo, desde $25.000. ¿Te busco una hora?'],
  ['medico', 'Médico', '¿Atienden por Fonasa?', 'Sí, con bono en modalidad libre elección. El copago se calcula en recepción.'],
  ['estetica', 'Estética', '¿Qué hago antes de la depilación láser?', 'No tomes sol los 15 días previos y ven con la zona rasurada.'],
  ['veterinaria', 'Veterinaria', '¿Cuánto cuesta la vacuna antirrábica?', 'Cuesta $12.000. Atendemos de lunes a sábado, de 10:00 a 20:00.'],
  ['kine', 'Kinesiología', '¿Necesito orden médica?', 'Para usar bono Fonasa o pedir reembolso, sí. Si pagas particular, no es obligatoria.'],
  ['nutricion', 'Nutrición', '¿Atienden online?', 'Sí, por videollamada, con el mismo valor que la presencial. La primera consulta cuesta $35.000.'],
  ['podologia', 'Podología', '¿Van a domicilio?', 'Sí, en Providencia, Ñuñoa y Las Condes. La atención a domicilio cuesta $25.000.'],
  ['fono', 'Fonoaudiología', '¿Atienden niños?', 'Sí, desde los 2 años. La evaluación dura 60 minutos y cuesta $30.000.'],
  ['psicologo', 'Psicología', '¿Tienen sesiones online?', 'Sí, por videollamada. La sesión dura 50 minutos y cuesta $35.000.'],
  ['spa', 'Spa', '¿Tienen gift cards?', 'Sí, de cualquier servicio. Se envían el mismo día y duran 6 meses.'],
  ['pilates', 'Pilates y yoga', '¿Tienen clase de prueba?', 'Sí, de reformer: dura 50 minutos y cuesta $8.000.'],
];
const PREG = [['wa', '¿Cuánto sale una limpieza?'], ['ig', 'Hola! hacen mechas?'], ['web', '¿Atienden por Fonasa?'], ['fb', '¿Abren el sábado?'], ['wa', '¿Tienen hora para mañana?'], ['ig', '¿Tienen gift cards?'], ['fb', '¿Dónde están ubicados?'], ['web', '¿Tienen sesiones online?'], ['ig', '¿Cuánto sale corte y barba?'], ['wa', '¿Puedo cambiar mi hora?'], ['wa', '¿Necesito orden médica?'], ['fb', '¿Cuánto cuesta la vacuna antirrábica?'], ['web', '¿Tienen estacionamiento?'], ['ig', '¿Me pueden ver hoy?'], ['fb', '¿Hasta qué hora atienden?'], ['wa', '¿Aceptan tarjeta?']];
const FAQ = [
  ['¿Necesito conocimientos técnicos?', 'No. Nosotros hacemos toda la configuración. Tú solo nos das la información de tu negocio.'],
  ['¿Es un chatbot o un agente de IA?', 'Es un agente de IA: entiende lo que cada cliente escribe con sus propias palabras, responde con la información de tu negocio y hace tareas, como ofrecer horas libres y agendarlas en tu Google Calendar (en los planes Recomendado y Experto). Un chatbot de menú solo sigue opciones fijas.'],
  ['¿Puede vender mis productos?', 'Sí, en todos los planes. Cargamos tus productos con sus precios y, si los tienes, los links de tu tienda o de pago. El asistente ofrece lo que tienes, responde dudas y manda el link para comprar. Si no tienes tienda en línea, anota qué quiere la persona y te avisa por correo para que cierres la venta. No cobra ni recibe pagos: el pago lo haces tú como hoy.'],
  ['¿Cuánto tarda la implementación?', 'Entre 1 y 3 semanas según el plan, desde que contratas hasta que está 100% operativo.'],
  ['¿Hay costos adicionales?', 'Los precios que ves aquí (+ IVA) son los que pagas a Atiéndeme la Pyme. Si usas WhatsApp, Meta cobra aparte los mensajes que envía el asistente cuando superas los 1.000 mensajes de servicio gratuitos al mes por número. Ese cobro lo hace Meta directamente a tu cuenta de WhatsApp Business.'],
  ['¿Puedo responder yo cuando quiera?', 'Sí. Desde tu panel ves cada conversación y puedes escribir tú. Mientras atiendes, la asistente queda en pausa en ese chat.'],
  ['¿Tengo que entregar mis claves?', 'No. Conectas tus cuentas con la autorización de Meta, desde un enlace. Somos Tech Provider de Meta: nuestra app pasó su revisión para atender mensajes de WhatsApp, Instagram y Facebook, y nuestra empresa está verificada por Meta.'],
  ['¿Qué pasa con los datos de mis clientes?', `Los tratamos según nuestra <a href="/privacidad">Política de Privacidad</a>, que explica qué guardamos, para qué y cómo pedir su eliminación.`],
];
// Las mismas preguntas visibles, para Google.
const FAQ_JSONLD = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: FAQ.map(([name, a]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });

export const LANDING_TEMPLATE = `<!DOCTYPE html>
<html lang="es" class="quieto"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Chatbot con IA para WhatsApp de Pymes en Chile | Atiéndeme la Pyme</title>
<meta name="description" content="Agente de IA que responde el WhatsApp, Instagram y la web de tu pyme y agenda horas, también de noche. Desde {{basico.unico}} + IVA. Prueba la demo gratis.">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#121214">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Atiéndeme la Pyme">
<meta property="og:title" content="Chatbot con IA para WhatsApp de Pymes en Chile | Atiéndeme la Pyme">
<meta property="og:description" content="Un asistente de IA atiende, resuelve y agenda cada consulta de tus clientes al instante. Revisas cada conversación desde tu panel.">
<meta property="og:locale" content="es_LA">
<meta property="og:image" content="https://atiendemelapyme.cl/og-atiendeme-2027.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Tu equipo se fue a casa. Tu IA sigue atendiendo. Atiéndeme la Pyme">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Chatbot con IA para Pymes en Chile | Atiéndeme la Pyme">
<meta name="twitter:description" content="Un asistente de IA atiende, resuelve y agenda cada consulta de tus clientes al instante.">
<meta name="twitter:image" content="https://atiendemelapyme.cl/og-atiendeme-2027.png">
<link rel="icon" href="/favicon.ico?v=3" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png?v=3"><link rel="apple-touch-icon" href="/icon-192.png?v=3">
<link rel="canonical" href="https://atiendemelapyme.cl/">
<meta property="og:url" content="https://atiendemelapyme.cl/">
${FUENTE}
<script>if(!matchMedia('(prefers-reduced-motion:reduce)').matches)document.documentElement.className='js'</script>
<style>
${LANDING_CSS}</style>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"Atiéndeme la Pyme","alternateName":["Atiendeme la Pyme","atiendemelapyme.cl"],"url":"https://atiendemelapyme.cl/"}</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","@id":"https://atiendemelapyme.cl/#organizacion","name":"Atiéndeme la Pyme","alternateName":"Atiendeme la Pyme","legalName":"HIGH LIFE SpA","url":"https://atiendemelapyme.cl/","logo":"https://atiendemelapyme.cl/icon-192.png","sameAs":["https://instagram.com/atiendemelapyme","https://www.facebook.com/atiendemelapyme"],"email":"hola@atiendemelapyme.cl","telephone":"+56922053594","contactPoint":{"@type":"ContactPoint","contactType":"ventas","telephone":"+56922053594","email":"hola@atiendemelapyme.cl","areaServed":"CL","availableLanguage":"es"},"description":"Agentes de inteligencia artificial que automatizan ventas, atención al cliente y agendamiento de citas para pequeñas y medianas empresas en Chile, vía WhatsApp, Instagram y Facebook.","areaServed":"CL","address":{"@type":"PostalAddress","addressLocality":"Santiago","addressCountry":"CL"}}</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Service","serviceType":"Chatbot de inteligencia artificial para atención al cliente y ventas","provider":{"@type":"Organization","@id":"https://atiendemelapyme.cl/#organizacion","name":"Atiéndeme la Pyme","url":"https://atiendemelapyme.cl/"},"areaServed":"CL","description":"Agentes de IA que responden WhatsApp, Instagram y sitio web, califican leads y agendan citas para pymes en Chile.","offers":[{"@type":"Offer","name":"Plan Básico","price":"{{basico.unico_n}}","priceCurrency":"CLP","priceSpecification":[{"@type":"UnitPriceSpecification","name":"Pago único de implementación","price":"{{basico.unico_n}}","priceCurrency":"CLP","valueAddedTaxIncluded":false},{"@type":"UnitPriceSpecification","name":"Mensualidad","price":"{{basico.mes_n}}","priceCurrency":"CLP","unitCode":"MON","valueAddedTaxIncluded":false}],"description":"Chatbot IA en tu sitio web, 30 días de soporte. Pago único de implementación {{basico.unico}} CLP + {{basico.mes}} CLP/mes, + IVA.","url":"https://atiendemelapyme.cl/#precios"},{"@type":"Offer","name":"Plan Recomendado","price":"{{recomendado.unico_n}}","priceCurrency":"CLP","priceSpecification":[{"@type":"UnitPriceSpecification","name":"Pago único de implementación","price":"{{recomendado.unico_n}}","priceCurrency":"CLP","valueAddedTaxIncluded":false},{"@type":"UnitPriceSpecification","name":"Mensualidad","price":"{{recomendado.mes_n}}","priceCurrency":"CLP","unitCode":"MON","valueAddedTaxIncluded":false}],"description":"Chatbot en sitio web, WhatsApp, Instagram y Facebook, con agenda automática. Pago único de implementación {{recomendado.unico}} CLP + {{recomendado.mes}} CLP/mes, + IVA.","url":"https://atiendemelapyme.cl/#precios"},{"@type":"Offer","name":"Plan Experto","price":"{{experto.unico_n}}","priceCurrency":"CLP","priceSpecification":[{"@type":"UnitPriceSpecification","name":"Pago único de implementación","price":"{{experto.unico_n}}","priceCurrency":"CLP","valueAddedTaxIncluded":false},{"@type":"UnitPriceSpecification","name":"Mensualidad","price":"{{experto.mes_n}}","priceCurrency":"CLP","unitCode":"MON","valueAddedTaxIncluded":false}],"description":"Sitio web, WhatsApp, Instagram y Facebook, con agenda automática; voicebot para llamadas a pedido. Pago único de implementación {{experto.unico}} CLP + {{experto.mes}} CLP/mes, + IVA.","url":"https://atiendemelapyme.cl/#precios"}]}</script>
<script type="application/ld+json">${FAQ_JSONLD}</script>
<!-- Google tag (gtag.js): cola de eventos; el script se carga con consentimiento -->
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-V709QK49JE');
// gtag.js y Clarity se cargan solo con consentimiento: ver CONSENT_SNIPPET.
</script>
</head>
<body>
${siteHeader({ home: true })}
<main id="contenido">
<section class="viaje" id="inicio"><i id="solucion" style="top:50vh"></i><div class="esc"><div class="disco"></div><div class="disco d1"></div><div class="disco d2"></div><div class="tit"><div class="in"><span class="estela" aria-hidden="true"><i></i><i></i><i></i></span><h1><span>Tu equipo se fue a casa.</span><span>Tu IA sigue atendiendo.</span></h1><p class="sub">Un chatbot con IA que responde y agenda a tus clientes por WhatsApp, Instagram, Facebook y tu sitio web.</p><div class="acc"><a class="btn" href="/demo" data-cta="hero_probar_demo">Probar demo gratis${I.chev}</a></div><p class="dos">Revisa todas las conversaciones en un solo lugar y, si alguien necesita hablar con tu equipo, te avisamos.</p></div></div><img class="foto" src="/landing/final.webp" srcset="/landing/final-560.webp 560w, /landing/final.webp 800w" sizes="(max-width: 600px) 100vw, 520px" width="800" height="1100" loading="lazy" alt="">
<div class="tx3 cap i"><small class="h">23:47</small><h2>Una clienta pregunta.</h2></div><div class="tx3 cap d"><small class="h">23:48</small><h2>Tu asistente responde.</h2><p>Precios, horarios y servicios, con la información que tú le das.</p></div><div class="tx3 cap i"><small class="h">23:49</small><h2>La hora queda tomada.</h2></div>
<div class="num ya"><div class="in" style="width:100%"><output>168</output><div class="tx"><p>horas a la semana contesta un negocio que abre de lunes a viernes, de 9 a 18.</p><p>horas a la semana contesta tu asistente. Todas las que hay.</p></div><div class="hrs" aria-hidden="true">${Array.from({ length: 168 }, (_, h) => `<i${h < 120 && h % 24 >= 9 && h % 24 < 18 ? ' class="on"' : ''}></i>`).join('')}</div></div></div>
<div class="tx3 gr os i"><h2>Agenda.</h2><p>Ofrece solo las horas libres de tu Google Calendar y deja la cita anotada. Nunca la misma hora dos veces.</p><small class="n">En los planes Recomendado y Experto.</small><img class="foto" src="/landing/agenda.webp" srcset="/landing/agenda-320.webp 320w, /landing/agenda.webp 701w" sizes="300px" width="701" height="1435" loading="lazy" alt=""></div><div class="tx3 gr az d"><h2>Y te avisa.</h2><p>Cuando alguien necesita hablar contigo, te llega un correo con su mensaje y el enlace a la conversación.</p><img class="foto" src="/landing/aviso.webp" srcset="/landing/aviso-320.webp 320w, /landing/aviso.webp 701w" sizes="300px" width="701" height="1435" loading="lazy" alt=""></div></div></section><p class="nota">Los ejemplos de esta página son de negocios ficticios.</p>
<section class="sellos" aria-label="Con qué trabaja Atiéndeme la Pyme"><div class="in"><ul><li><span class="vis ic sello-meta">${I.escudo}</span><span class="tx"><b>Verificados por Meta</b>para WhatsApp, Instagram y Facebook</span></li><li><span class="vis gc"><img src="/landing/google-calendar.png" width="24" height="24" alt="" loading="lazy"></span><span class="tx"><b>Funciona con Google Calendar</b>agenda en tu propio calendario</span></li><li><span class="vis ic">${I.candado}</span><span class="tx"><b>Sin entregar tus claves</b>autorizas tus cuentas desde Meta</span></li></ul><small>Atiéndeme la Pyme es Tech Provider de Meta. WhatsApp, Instagram y Facebook son marcas de Meta Platforms, Inc. Google Calendar es una marca de Google LLC. Atiéndeme la Pyme no es parte de Meta ni de Google. Es proveedor tecnológico autorizado por Meta y se conecta a Google Calendar con tu permiso.</small></div></section>
<section class="sec"><div class="in"><h2 class="cen">Hecho para que confíes.</h2><div class="mos tri">
<article class="caja an" id="canales"><h3>Contesta donde ya te escriben.</h3><p>El mismo asistente, con la misma información, en todos tus canales.</p><button class="pausa" type="button" aria-pressed="false" aria-label="Pausar animaciones"><svg class="p" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg><svg class="r" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.500v15l12-7.500z"/></svg></button><div class="filas" aria-hidden="true">${[0, 1].map((f) => { const q = PREG.filter((_, k) => k % 2 === f).map(([c, t]) => `<span>${I[c]}${t}</span>`).join(''); return `<div class="fila">${q}${q}</div>`; }).join('')}</div><ul class="can"><li>${I.wa}WhatsApp</li><li>${I.ig}Instagram</li><li>${I.fb}Facebook</li><li>${I.web}Tu sitio web</li></ul></article>
<article class="caja dur"><h3>Si no lo sabe, no lo inventa.</h3><p>Lo dice y te avisa para que respondas tú.</p><div class="movil"><div class="isla" aria-hidden="true"></div><div class="cab" aria-hidden="true"><i>CD</i><b>Clínica Dental Sonrisa</b></div><div class="gl" data-loop="8000"><p class="a" data-t="300">¿Atienden con mi seguro?</p><div class="pila"><p class="b t" data-t="1100" data-h="2300" aria-hidden="true"><i></i><i></i><i></i></p><p class="b" data-t="2450">Ese dato no lo tengo. Le aviso al equipo para que te responda.</p></div></div></div></article>
<article class="caja mar"><h3>Entra cuando quieras.</h3><p>Lees cada conversación en tu panel y respondes desde ahí.</p><div class="movil"><div class="isla" aria-hidden="true"></div><div class="cab" aria-hidden="true"><i>CD</i><b>Clínica Dental Sonrisa</b></div><div class="gl" data-loop="9000"><p class="b" data-t="300">Claro, le aviso al equipo ahora.</p><small data-t="1500">Respondes tú. La asistente está en pausa.</small><p class="c" data-t="2700">Hola Camila, soy Andrea, de la clínica. Te ayudo yo.</p></div></div></article>
<article class="caja"><h3>Recuerda la cita el día antes.</h3><p>Si la persona deja su correo, le llega un recordatorio el día anterior.*<small class="ast">* En Recomendado y Experto.</small></p><div class="movil"><div class="isla" aria-hidden="true"></div><div class="cab" aria-hidden="true"><i>@</i><b>Correo</b></div><div data-loop="7000"><div class="dia"><span><b>12</b><b data-t="700">13</b></span>de enero, el día antes</div><div class="carta" data-t="1500"><small>Clínica Dental Sonrisa</small><b>Mañana tienes hora a las 11:00</b><p>Limpieza dental, jueves 14 de enero.</p></div></div></div></article></div></div></section>
<section class="sec meta" id="meta" aria-labelledby="meta-t"><div class="in"><h2 id="meta-t">Empresa verificada por Meta.</h2><p class="sub">Somos Tech Provider de Meta.</p><ul class="apps">${MARCAS_META.map((m) => `<li><span class="logo">${m.svg}</span>${m.nombre}</li>`).join('')}</ul><small class="marcas">WhatsApp, Messenger e Instagram son marcas de Meta Platforms, Inc. Atiéndeme la Pyme no es parte de Meta.</small></div></section>
<section class="sec rub crece" id="probar"><div class="in cen"><h2>Pregúntale como si fueras tu cliente.</h2><div class="tabs" role="tablist" aria-label="Rubros"><u></u>${RUBROS.map(([k, n, q, a], x) => `<button type="button" role="tab" id="t-${k}" aria-controls="conv" aria-selected="${x === 1}" tabindex="${x === 1 ? 0 : -1}" data-q="${q}" data-a="${a}">${n}</button>`).join('')}</div>
<div class="conv" id="conv" role="tabpanel" aria-labelledby="t-dental"><p class="a">${RUBROS[1][2]}</p><p class="b">${RUBROS[1][3]}</p></div><p class="pie-r"><a class="mas" id="ir" href="/demo?rubro=dental" data-cta="home_demo_rubro"><span>Seguir la conversación</span>${I.chev}</a></p></div></section>
<section class="sec"><div class="in"><h2 class="cen">Tú nos cuentas. Nosotros lo armamos.</h2><div class="pas"><div class="linea" aria-hidden="true"></div><div class="tres"><div><h3>Conversamos</h3><p>En 20 minutos vemos qué te preguntan más, tus horarios y cómo agendas hoy.</p></div><div><h3>Lo configuramos</h3><p>Cargamos tus servicios y precios, y revisamos contigo cómo responde.</p></div><div><h3>Empieza a atender</h3><p>Entre 1 y 3 semanas después, según el plan. Autorizas tus canales desde un enlace.</p></div></div></div></div></section>
<section class="sec pre" id="precios"><div class="in"><h2 class="cen">Elige tu plan.</h2><p class="lead cen">Un pago único al contratar, en 1 o 2 cuotas, y después solo la mensualidad. Sin contratos largos.</p>${planes('#contacto')}<p class="web">¿También necesitas una página web? La hacemos en 1 semana por {{landing.unico}}.<br><a class="mas plan-btn" href="#contacto" data-plan="Landing page profesional">Pedir mi página web${I.chev}</a></p></div></section>
<section class="sec" id="faq"><div class="in"><h2 class="cen">Preguntas frecuentes.</h2>${preguntas(FAQ)}</div></section>
<section class="sec fin crece" id="contacto"><div class="in"><h2>Esta noche, nadie queda sin respuesta.</h2><p class="lead">En una llamada de 20 minutos vemos cómo respondería tu asistente.</p><div class="acc"><a class="btn bl" href="#contacto" id="cta-final-agendar">Agendar llamada gratis</a><a class="mas" href="/demo" data-cta="final_probar_demo">Probar demo gratis${I.chev}</a></div></div>${TRIO}</section>
</main>
${siteFooter({ extra: '<a href="/privacidad#cookies" class="cookie-settings">Cookies</a>' })}
<div class="flotante">
  <button type="button" id="atp-chat-btn" aria-label="Hablar con Dominga: aquí, por WhatsApp, Facebook o Instagram" aria-expanded="false" aria-controls="atp-chat-panel"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg></button>
</div>
<div class="atp-velo" aria-hidden="true"></div>
<div id="atp-chat-panel" class="elige" data-clarity-mask="true" role="dialog" aria-modal="true" aria-label="Chat con Dominga">
  <div id="atp-chat-header"><span class="ava" aria-hidden="true">D</span><div><b id="atp-chat-title">Dominga</b><small id="atp-chat-subtitle">Asistente de IA · el equipo también puede ayudar</small></div><button type="button" id="atp-chat-close" aria-label="Cerrar chat"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18" /> <path d="m6 6 12 12" /></svg></button></div>
  <div class="atp-canales">
    <p class="hola">Hola, soy Dominga, la asistente de IA de Atiéndeme la Pyme. ¿Por dónde prefieres hablar?</p>
    <p class="rotulo">Elige un canal</p>
    <div class="canal-opciones">
      <button type="button" class="canal web" id="atp-chat-aqui"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /> <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /> <path d="M2 12h20" /></svg><span>Chatear aquí <small>En esta página</small></span></button>
      <a class="canal c-wa" href="https://wa.me/56922053594?text=Hola%20Dominga%2C%20quiero%20probar%20c%C3%B3mo%20atiendes" data-cta="chat_canal_whatsapp" target="_blank" rel="noopener"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg><span>WhatsApp <small>+56 9 2205 3594</small></span></a>
      <a class="canal c-fb" href="https://m.me/atiendemelapyme" data-cta="chat_canal_facebook" target="_blank" rel="noopener"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg><span>Facebook <small>@atiendemelapyme</small></span></a>
      <a class="canal c-ig" href="https://ig.me/m/atiendemelapyme" data-cta="chat_canal_instagram" target="_blank" rel="noopener"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /> <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /> <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg><span>Instagram <small>@atiendemelapyme</small></span></a>
    </div>
    <small class="canal-nota">WhatsApp, Facebook e Instagram se abren en otra pestaña. En todos te responde Dominga y, si lo pides, una persona del equipo.</small>
  </div>
  <button type="button" class="volver" id="atp-chat-volver"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg> Otros canales</button>
  <div id="atp-chat-messages" aria-live="polite"></div>
  <div id="atp-chat-input-wrap">
    <div id="atp-chat-input-row">
      <input id="atp-chat-input" name="mensaje" type="text" placeholder="Escribe tu mensaje…" aria-label="Escribe tu mensaje" autocomplete="off" enterkeyhint="send">
      <button type="button" id="atp-chat-send" aria-label="Enviar mensaje"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" /> <path d="m21.854 2.147-10.94 10.939" /></svg></button>
    </div>
  </div>
  <p class="teclas" aria-hidden="true"><kbd>esc</kbd> cerrar</p>
</div>
<script>
/* ---------- GA4 event tracking ---------- */
function gaTrack(name, params){ if (typeof gtag === 'function') { gtag('event', name, params || {}); } }
document.addEventListener('click', function(e){
  var el = e.target.closest('a, button');
  if (!el) return;
  var href = el.getAttribute('href') || '';
  // "Agendar llamada gratis" abre el chat con Dominga, que agenda la llamada ahí mismo.
  if (el.id === 'cta-final-agendar') {
    e.preventDefault();
    gaTrack('cta_click', {cta_id: 'final_agendar_consulta', action: 'opened_chat'});
    var chatBtn = document.getElementById('atp-chat-btn');
    if (chatBtn) { chatBtn.click(); }
  }
  else if (href.indexOf('https://wa.me/') === 0) { gaTrack('whatsapp_click', {cta_id: el.getAttribute('data-cta') || 'otro'}); }
  else if (href.indexOf('https://m.me/') === 0 || href.indexOf('https://ig.me/') === 0) { gaTrack('social_click', {channel: href.indexOf('https://m.me/') === 0 ? 'facebook' : 'instagram', cta_id: el.getAttribute('data-cta') || 'otro'}); }
  else if (href.indexOf('mailto:') === 0) { gaTrack('email_click', {}); }
  else if (href.indexOf('/demo') === 0) { gaTrack('cta_click', {cta_id: el.getAttribute('data-cta') || 'demo'}); }
  else if (el.getAttribute('data-cta') === 'hero_agendar_demo') { gaTrack('cta_click', {cta_id: 'hero_agendar_demo'}); }
  else if (el.classList.contains('plan-btn')) { gaTrack('cta_click', {cta_id: 'plan_comenzar_ahora', plan: el.dataset.plan || 'otro'}); }
  else if (el.id === 'atp-chat-btn') { gaTrack('chat_opened', {}); }
  else if (el.id === 'atp-chat-aqui') { gaTrack('chat_canal', {canal: 'web'}); }
});
</script>
<script>
(function () {
  const atpBtn = document.getElementById('atp-chat-btn');
  const atpPanel = document.getElementById('atp-chat-panel');
  const atpClose = document.getElementById('atp-chat-close');
  const atpMessages = document.getElementById('atp-chat-messages');
  const atpInput = document.getElementById('atp-chat-input');
  const atpSend = document.getElementById('atp-chat-send');

  let history = [];
  let opened = false;
  let isSending = false;
  let liveSocket = null;
  let humanConnected = false;

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  let sessionId = localStorage.getItem('atp_session_id');
  if (!sessionId) {
    sessionId = generateId();
    localStorage.setItem('atp_session_id', sessionId);
  }

  atpBtn.addEventListener('click', () => {
    opened = true;
    atpPanel.classList.add('open');
    setTimeout(()=>atpInput.focus(), 250);
  });

  /* El saludo se escribe recién cuando la persona entra a "Chatear aquí", para que lo vea llegar. */
  let greeted = false;
  /* motivo: 'plan' (ya viene escrito el plan en el campo) o 'agendar' (viene de "Agendar llamada").
     Sin esto el chat se abría vacío desde esos botones. */
  function greet(motivo) {
    if (greeted) return;
    greeted = true;
      const greetings = [
        {
          first: '¡Hola! Soy Dominga, la asistente de IA de Atiéndeme la Pyme 👋',
          second: 'Cuéntame qué tipo de negocio tienes y te muestro cómo respondería y agendaría a tus clientes cuando tú no alcanzas a contestar.'
        },
        {
          first: 'Hola, ¿cómo estás? Soy Dominga, asistente de IA de Atiéndeme la Pyme.',
          second: '¿A qué se dedica tu negocio? Con eso te doy un par de ejemplos concretos de cómo podría ayudarte.'
        },
        {
          first: '¡Hola! Soy Dominga, asistente de IA de Atiéndeme la Pyme 😊',
          second: '¿Por dónde te escriben más tus clientes: WhatsApp, Instagram o tu sitio web? Te cuento cómo funcionaría en tu caso.'
        },
        {
          first: 'Hola, soy Dominga, la asistente de IA de Atiéndeme la Pyme.',
          second: 'Si me cuentas tu rubro, te muestro cómo se responderían las consultas que hoy llegan de noche o el fin de semana.'
        },
        {
          first: '¡Hola! Soy Dominga, asistente de IA de Atiéndeme la Pyme.',
          second: '¿Qué te gustaría saber? Te puedo contar cómo funciona, qué incluye cada plan o agendarte una llamada de 20 minutos.'
        }
      ];
      const rg = greetings[Math.floor(Math.random() * greetings.length)];
      if (motivo === 'agendar') rg.second = 'Te dejé escrito el mensaje para agendar la llamada de 20 minutos por video. Envíalo y te propongo horas de lunes a viernes.';
      (async () => {
        showTyping();
        await wait(900);
        hideTyping();
        await typeBubble(rg.first);
        if (motivo === 'plan') return;
        await wait(350);
        showTyping();
        await wait(1100);
        hideTyping();
        await typeBubble(rg.second);
      })();
  }
  document.getElementById('atp-chat-aqui').addEventListener('click', () => greet());
  const ctaAgendar = document.getElementById('cta-final-agendar');
  if (ctaAgendar) ctaAgendar.addEventListener('click', () => {
    if (!atpInput.value && !history.length) atpInput.value = 'Hola, quiero agendar la llamada de 20 minutos.';
    greet('agendar');
  });

  function closeAtpChat(){ atpPanel.classList.remove('open'); atpBtn.focus(); }
  atpClose.addEventListener('click', closeAtpChat);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && atpPanel.classList.contains('open')) { closeAtpChat(); } });
  /* Es un diálogo modal: Tab y Shift+Tab dan la vuelta dentro del panel. */
  atpPanel.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const items = [...atpPanel.querySelectorAll('button:not([disabled]),input,a[href]')].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  function connectLiveSocket() {
    if (liveSocket) return;
    try {
      const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
      liveSocket = new WebSocket(proto + '//' + location.host + '/ws/chat/' + encodeURIComponent(sessionId));
      liveSocket.addEventListener('message', (evt) => {
        let data;
        try { data = JSON.parse(evt.data); } catch (e) { return; }
        if (data.type === 'human_joined') {
          humanConnected = true;
          addBubble('🟢 Alguien del equipo se unió al chat', 'atp-system');
        } else if (data.type === 'human_left') {
          humanConnected = false;
          addBubble('El equipo salió del chat — Dominga sigue ayudando', 'atp-system');
        } else if (data.type === 'human_message') {
          addBubble(data.text, 'human');
          history.push({ role: 'assistant', content: data.text });
        }
      });
      liveSocket.addEventListener('close', () => { liveSocket = null; humanConnected = false; });
      liveSocket.addEventListener('error', () => { liveSocket = null; humanConnected = false; });
    } catch (e) {
      console.error('No se pudo conectar el chat en vivo:', e);
    }
  }

  function addBubble(text, role) {
    const div = document.createElement('div');
    div.className = 'atp-msg ' + role;
    div.textContent = text;
    atpMessages.appendChild(div);
    atpMessages.scrollTop = atpMessages.scrollHeight;
    return div;
  }

  /* El mensaje de Dominga se va escribiendo palabra por palabra, como si lo fuera diciendo.
     aria-busy hace que el lector de pantalla lo lea una sola vez, ya completo. */
  async function typeBubble(text) {
    if (reduceMotion) { addBubble(text, 'bot'); return; }
    atpMessages.setAttribute('aria-busy', 'true');
    const div = addBubble('', 'bot');
    for (const piece of text.split(/(\\s+)/)) {
      div.textContent += piece;
      atpMessages.scrollTop = atpMessages.scrollHeight;
      if (piece.trim()) await wait(/[.!?,:]$/.test(piece) ? 380 : 115);
    }
    atpMessages.setAttribute('aria-busy', 'false');
  }

  /* Ritmo de conversación: globo con tres puntos mientras Dominga "escribe", una
     pausa según el largo del mensaje y las respuestas largas en varios globos.
     Sigue siendo una asistente de IA (se presenta como tal); esto solo evita que
     la respuesta aparezca de golpe. Con movimiento reducido, las pausas son cortas. */
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reduceMotion ? Math.min(ms, 1500) : ms));
  function showTyping() {
    hideTyping();
    const div = document.createElement('div');
    div.className = 'atp-msg bot bot-typing';
    div.setAttribute('role', 'status');
    div.setAttribute('aria-label', 'Dominga está escribiendo');
    div.innerHTML = '<i></i><i></i><i></i>';
    atpMessages.appendChild(div);
    atpMessages.scrollTop = atpMessages.scrollHeight;
  }
  function hideTyping() {
    atpMessages.querySelectorAll('.bot-typing').forEach((el) => el.remove());
  }
  /* Lo que tardaría una persona en escribirlo, un poco más rápido (~240 palabras por minuto). */
  function typingTime(text) {
    return Math.min(8000, 500 + text.length * 50) + Math.random() * 300;
  }
  /* Los bloques largos salen en mensajes de ~140 caracteres, cortados donde termina una oración. */
  function splitParts(text) {
    const out = [];
    text.split(/\\n{2,}/).map((x) => x.trim()).filter(Boolean).forEach((part) => {
      let cur = '';
      part.split(' ').forEach((word) => {
        const next = cur ? cur + ' ' + word : word;
        if (cur && next.length > 140 && /[.!?:]$/.test(cur)) { out.push(cur); cur = word; } else { cur = next; }
      });
      if (cur) out.push(cur);
    });
    return out.length > 6 ? out.slice(0, 5).concat([out.slice(5).join('\\n\\n')]) : out;
  }
  async function deliver(text, elapsedMs) {
    const parts = splitParts(text);
    const delays = parts.map((p, i) => { const t = typingTime(p); return i === 0 ? t - Math.min(elapsedMs * 0.3, t * 0.4) : t * 0.9; });
    const total = delays.reduce((x, y) => x + y, 0);
    const scale = total > 18000 ? 18000 / total : 1;
    for (let i = 0; i < parts.length; i++) {
      showTyping();
      await wait(delays[i] * scale * 0.5);
      hideTyping();
      await typeBubble(parts[i]);
    }
  }

  /* Si la respuesta falla: el mensaje no se pierde. "Reintentar" lo vuelve a
     enviar tal cual, y queda WhatsApp como otra vía. */
  function showRetry(msg, text, userBubble) {
    if (history.length && history[history.length - 1].role === 'user') history.pop();
    const box = addBubble(msg, 'bot');
    const row = document.createElement('div');
    row.className = 'atp-retry';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Reintentar';
    btn.addEventListener('click', () => {
      box.remove(); userBubble.remove();
      atpInput.value = text;
      sendMessage();
    });
    const wa = document.createElement('a');
    wa.href = 'https://wa.me/56922053594?text=' + encodeURIComponent(text);
    wa.target = '_blank'; wa.rel = 'noopener';
    wa.textContent = 'o escríbenos por WhatsApp';
    row.append(btn, wa);
    box.appendChild(row);
    atpMessages.scrollTop = atpMessages.scrollHeight;
  }

  async function sendMessage() {
    if (isSending) return;
    const text = atpInput.value.trim();
    if (!text) return;

    isSending = true;
    atpSend.disabled = true;
    atpInput.value = '';
    const userBubble = addBubble(text, 'user');
    if (typeof gaTrack === 'function') { gaTrack('chat_message_sent', {}); }

    if (humanConnected && liveSocket && liveSocket.readyState === WebSocket.OPEN) {
      liveSocket.send(JSON.stringify({ type: 'visitor_message', text: text }));
      history.push({ role: 'user', content: text });
      isSending = false;
      atpSend.disabled = false;
      return;
    }

    history.push({ role: 'user', content: text });
    const startedAt = Date.now();
    const typingTimer = setTimeout(showTyping, 700);
    const loadingDiv = { remove() { clearTimeout(typingTimer); hideTyping(); } };

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, sessionId: sessionId })
      });

      let data;
      try {
        data = await res.json();
      } catch (parseErr) {
        loadingDiv.remove();
        showRetry('No pude leer la respuesta.', text, userBubble);
        return;
      }

      loadingDiv.remove();

      if (data.liveHandoffAvailable) {
        connectLiveSocket();
      }

      if (!res.ok || data.error) {
        showRetry('Tuve un problema técnico y no alcancé a responder.', text, userBubble);
        console.error('Error del servidor /api/chat:', data);
        return;
      }

      const botReply = data.reply ?? data.message ?? data.response ?? data.text ?? data.answer;

      if (botReply) {
        let scheduleData = null;
        let displayText = botReply;

        try {
          scheduleData = JSON.parse(botReply);
        } catch (e) {
          const jsonMatch = botReply.match(/\\{[\\s\\S]*"action"\\s*:\\s*"schedule"[\\s\\S]*\\}/);
          if (jsonMatch) {
            try {
              scheduleData = JSON.parse(jsonMatch[0]);
              displayText = botReply.replace(jsonMatch[0], '').trim();
            } catch (parseErr) {}
          }
        }

        if (scheduleData && scheduleData.action === 'schedule') {
          addBubble('Procesando tu cita…', 'bot');

          try {
            const scheduleRes = await fetch('/api/schedule', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                date: scheduleData.date,
                time: scheduleData.time,
                name: scheduleData.name,
                email: scheduleData.email,
                sessionId: sessionId
              })
            });

            const scheduleResult = await scheduleRes.json();

            if (scheduleRes.ok && scheduleResult.success) {
              addBubble(\`✅ \${scheduleResult.message}\\n\\n\${scheduleResult.emailSent ? 'Te envié la confirmación a ' + scheduleData.email + '.' : 'Te llega la invitación de Google Calendar a ' + scheduleData.email + '.'}\`, 'bot');
              history.push({ role: 'assistant', content: scheduleResult.message });
              if (typeof gaTrack === 'function') { gaTrack('appointment_scheduled', {via: 'chat_widget'}); }
            } else {
              addBubble(\`❌ No pude agendar la cita: \${scheduleResult.error || 'Error desconocido'}\`, 'bot');
            }
          } catch (scheduleErr) {
            addBubble('❌ Error al procesar tu cita. Intenta de nuevo.', 'bot');
            console.error('Scheduling error:', scheduleErr);
          }
        } else {
          if (displayText) {
            history.push({ role: 'assistant', content: displayText });
            await deliver(displayText, Date.now() - startedAt);
          }
        }
      } else {
        showRetry('No me llegó una respuesta.', text, userBubble);
        console.warn('Respuesta de /api/chat sin campo reconocido:', data);
      }

      if (data.debugInfo) {
        addBubble('🔧 DEBUG: ' + data.debugInfo, 'bot');
      }
    } catch (e) {
      loadingDiv.remove();
      showRetry('No pude conectarme. Revisa tu conexión.', text, userBubble);
      console.error('Error de red al llamar /api/chat:', e);
    } finally {
      isSending = false;
      atpSend.disabled = false;
    }
  }

  atpSend.addEventListener('click', sendMessage);
  atpInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  /* Botones de los planes: abren el chat con el plan escrito (sin enviarlo),
     para que la conversación parta sabiendo qué le interesa. */
  document.querySelectorAll('.plan-btn[data-plan]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (!atpPanel.classList.contains('open')) atpBtn.click();
      atpInput.value = 'Hola, me interesa el plan ' + btn.dataset.plan + '. ¿Cómo partimos?';
      greet('plan');
    });
  });

  /* Enlace del mockup del hero: abre el mismo widget real, no uno falso. */
  const heroTryChat = document.getElementById('heroTryChat');
  if (heroTryChat) {
    heroTryChat.addEventListener('click', (e) => {
      e.preventDefault();
      atpBtn.click();
    });
  }

  /* Pulso de atención una sola vez, para que el botón de chat no pase
     desapercibido en la primera visita. No se repite si ya lo abrió. */
  window.addEventListener('load', () => {
    setTimeout(() => {
      if (!opened) atpBtn.classList.add('attn');
    }, 3200);
  });
})();
</script>
<script>
/* ---------- chat: primero se elige el canal (aquí, WhatsApp, Facebook o Instagram) ---------- */
(function(){
  const panel = document.getElementById('atp-chat-panel');
  const btn = document.getElementById('atp-chat-btn');
  const input = document.getElementById('atp-chat-input');
  const aqui = document.getElementById('atp-chat-aqui');
  if (!panel || !btn || !aqui) return;
  function web(on){
    panel.classList.toggle('elige', !on);
    setTimeout(() => { (on ? input : aqui).focus(); }, 60);
  }
  aqui.addEventListener('click', () => web(true));
  /* tocar fuera del chat (en la página desenfocada) lo cierra */
  const velo = document.querySelector('.atp-velo');
  if (velo) velo.addEventListener('click', () => document.getElementById('atp-chat-close').click());
  document.getElementById('atp-chat-volver').addEventListener('click', () => web(false));
  btn.addEventListener('click', () => { setTimeout(() => { if (panel.classList.contains('elige')) aqui.focus(); }, 260); });
  /* Los planes y "Agendar llamada" van directo al chat de esta página. */
  document.querySelectorAll('.plan-btn[data-plan], #cta-final-agendar').forEach((el) => el.addEventListener('click', () => web(true)));
  /* "Agendar llamada" del menú y del pie, y quien llega desde otra página a /#contacto:
     abren el mismo chat que el botón final, sin tener que tocar un segundo botón. */
  const agendar = document.getElementById('cta-final-agendar');
  if (agendar) {
    document.querySelectorAll('a[href="#contacto"]:not(.plan-btn):not(#cta-final-agendar), a[href="/#contacto"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); agendar.click(); }));
    if (location.hash === '#contacto') window.addEventListener('load', () => agendar.click());
  }
  new MutationObserver(() => {
    const abierto = panel.classList.contains('open');
    btn.setAttribute('aria-expanded', String(abierto));
    document.body.classList.toggle('chat-abierto', abierto);
  }).observe(panel, { attributes: true, attributeFilter: ['class'] });
})();
</script>
${CONSENT_SNIPPET}
<script src="/landing/viva.js" defer onerror="document.documentElement.className='quieto'"></script>
</body></html>
`;
