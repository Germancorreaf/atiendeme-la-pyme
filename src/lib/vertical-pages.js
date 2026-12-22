// src/lib/vertical-pages.js
// Páginas de contenido por rubro (SEO long-tail). Reusa el mensaje validado
// ("recupera lo que pierdes fuera de horario") y solo describe capacidades
// reales del producto — nada de casos de éxito o cifras inventadas, ya que
// todavía no hay clientes pagando confirmados.
//
// El diseño (colores, fuentes, encabezado, pie y menú) viene de
// lib/almacenTheme.js, el mismo que usa la landing y el resto del sitio.
// Aquí solo está el CSS propio de las páginas de contenido y de /demo.

import { CONSENT_SNIPPET } from './consent.js';
import { THEME_CSS, THEME_COLOR, FONT_LINKS, siteHeader, siteFooter, MENU_JS, FUNDIR_JS } from './almacenTheme.js';
import { PLANS as PRICES, clp } from './pricing.js';
import { ATIENDEME_WHATSAPP, DEMO_BUSINESSES, DEMO_KEYS, demoWhatsappLink } from './demo-businesses.js';

const CONTENT_CSS = `.wrap{max-width:1180px;margin:0 auto;padding:0 28px 72px}
.hero{padding:56px 0 48px}
.crumbs{font-weight:600;font-size:15px;margin:0 0 22px}
.crumbs a{text-decoration:underline;text-underline-offset:3px;display:inline-block;padding:10px 0;margin:-10px 0}
.crumbs a:hover{color:var(--rojo)}
.sign-badge{display:inline-flex;align-items:center;gap:8px;background:var(--ink);color:var(--blanco);font-weight:600;font-size:14px;padding:6px 12px}
.sign-badge .dot{display:none}
.hero h1{margin:20px 0 0;font-weight:600;letter-spacing:-.03em;font-size:clamp(44px,6.6vw,92px);line-height:.92;text-wrap:balance;max-width:16ch}
.hero .sub{margin:20px 0 0;max-width:60ch;font-size:19px;line-height:1.5}
.btn-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.btn-primary,.btn-outline{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:14px 22px;border-radius:99px;border:1px solid var(--linea);font:600 17px/1.1 var(--texto);text-decoration:none;cursor:pointer;transition:transform 120ms ease;text-align:center}
.btn-primary{background:var(--ink);color:var(--am)}
.btn-outline{background:var(--blanco);color:var(--ink)}
main section{padding:56px 0;border-top:1px solid var(--linea)}
.sec-head{max-width:900px}
.label{display:inline-block;background:var(--ink);color:var(--blanco);font-weight:600;font-size:14px;padding:6px 12px}
.sec-head h2{margin:16px 0 0;font-size:clamp(34px,4.6vw,60px)}
.content-body{margin-top:28px;max-width:820px}
.content-body p{font-size:18px;line-height:1.6;margin:0 0 16px;max-width:66ch}
.content-body a{font-weight:600;text-decoration:underline;text-underline-offset:3px}
.content-body ul{margin:0 0 16px;padding:6px 24px;list-style:none;background:var(--blanco);border:1px solid var(--linea);border-radius:18px}
.content-body li{padding:16px 0;border-top:1px solid var(--linea);font-size:17px;line-height:1.6;font-weight:400}
.content-body li:first-child{border-top:0}
.content-body li b{font-weight:600}
.content-body h3{font-weight:600;letter-spacing:-.03em;font-size:28px;line-height:1;margin:0 0 10px}
.chat-demo{background:var(--blanco);border:1px solid var(--linea);border-radius:18px;padding:20px;max-width:600px;display:flex;flex-direction:column;gap:12px;margin:0 0 14px}
.chat-demo .msg{max-width:86%;padding:12px 16px;font-size:16px;line-height:1.5;font-weight:400;border:1px solid var(--linea);border-radius:16px}
.chat-demo .msg.cli{align-self:flex-start;background:var(--gris);border-bottom-left-radius:4px}
.chat-demo .msg.bot{align-self:flex-end;background:var(--am);border-bottom-right-radius:4px}
.chat-demo .who{display:block;font-size:13px;font-weight:600;margin-bottom:4px}
.demo-note{font-size:15px;font-weight:400;margin:0}
.try-box{margin-top:36px;background:var(--ink);color:var(--blanco);border-radius:18px;padding:28px 26px;max-width:760px}
.try-box h3{color:var(--am)}
.try-box p{margin:0;color:var(--blanco)}
.try-box .btn-primary{background:var(--am);color:var(--ink);border-color:var(--am)}
.try-box .btn-outline{border-color:var(--blanco)}
.steps{margin:0;padding:0;list-style:none;counter-reset:st;display:grid;gap:16px}
.content-body .steps{background:none;border:0;box-shadow:none;padding:0}
.steps li{counter-increment:st;display:flex;gap:18px;align-items:flex-start;background:var(--blanco);border:1px solid var(--linea);border-radius:18px;padding:20px 22px}
.content-body .steps li{border-top:1px solid var(--linea)}
.steps li::before{content:counter(st);flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:999px;background:var(--rojo);color:var(--blanco);font-weight:600;letter-spacing:-.03em;font-size:24px}
.steps li p{margin:0}
.plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:20px;margin:0 0 24px}
.plan{background:var(--blanco);border:1px solid var(--linea);border-radius:18px;padding:22px}
.plan h3{margin:0 0 8px}
.plan .price{color:var(--rojo);font-weight:600;font-size:17px;margin:0 0 10px}
.plan p{font-size:16px;font-weight:400;margin:0}
.content-body .plan .price{font-weight:600}
.faq .content-body{display:grid;gap:12px}
.faq details{background:var(--blanco);border:1px solid var(--linea);border-radius:18px;padding:0 20px}
.faq summary{cursor:pointer;list-style:none;font-weight:600;font-size:18px;min-height:56px;padding:14px 0;display:flex;justify-content:space-between;align-items:center;gap:16px}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:'+';font-weight:600;letter-spacing:-.03em;font-size:28px;color:var(--rojo);flex:none}
.faq details[open] summary::after{content:'−'}
.faq details p{margin:0 0 18px;font-weight:400}
.related ul{display:flex;flex-wrap:wrap;gap:10px;background:none;border:0;box-shadow:none;padding:0}
.related li{border:none;padding:0}
.related a{display:inline-flex;align-items:center;min-height:44px;background:var(--blanco);border:1px solid var(--linea);border-radius:999px;padding:8px 16px;font-size:16px;text-decoration:none}
.related a:hover{background:var(--ink);color:var(--am)}
main section.cta-final{margin:56px 0 0;background:var(--ink);color:var(--blanco);border:0;border-radius:18px;padding:48px clamp(22px,4vw,48px)}
.cta-final h2{color:var(--am);max-width:20ch;font-size:clamp(34px,4.6vw,60px)}
.cta-final p{max-width:60ch;margin:16px 0 0;font-size:18px}
.cta-final .btn-primary{background:var(--am);color:var(--ink);border-color:var(--am)}
.cta-final .btn-outline{border-color:var(--blanco)}
.cta-final + section{border-top:0}
@media (max-width:640px){.wrap{padding:0 18px 56px}.hero{padding:36px 0 36px}.hero .sub{font-size:17px}.btn-row .btn-primary,.btn-row .btn-outline{flex:1 1 100%}main section{padding:44px 0}.content-body ul{padding:4px 18px}.chat-demo{}.try-box,main section.cta-final{}}
/* mismo estilo que la portada: apertura oscura y cierre naranja */
.hero{background:var(--ink);color:#fff;box-shadow:0 0 0 100vmax var(--ink);clip-path:inset(0 -100vmax)}
.hero .sub{color:var(--cl)}.hero .crumbs a:hover{color:#fff}
.hero .sign-badge{background:none;color:var(--cl);padding:0;font-weight:400;font-size:16px}
.hero .btn-primary{background:var(--rojo);border-color:var(--rojo);color:#fff}
.hero .btn-outline{background:transparent;border-color:#ffffff59;color:#fff}
main section.hero,.hero+section{border-top:0}
.label{background:none;color:var(--rojo);padding:0;font-size:16px}
.btn-primary:hover{background:var(--rojo-osc);border-color:var(--rojo-osc);color:#fff}
.btn-outline:hover{background:var(--gris);color:var(--ink)}
.try-box{background:var(--gris);color:var(--ink)}
.try-box h3,.try-box p{color:var(--ink)}
.try-box .btn-primary{background:var(--ink);border-color:var(--ink);color:#fff}
.try-box .btn-outline{border-color:var(--linea);background:#fff;color:var(--ink)}
main section.cta-final{background:var(--rojo);color:#fff;border-radius:28px}
.cta-final h2,.cta-final p{color:#fff}
.cta-final .btn-primary{background:#fff;border-color:#fff;color:var(--rojo-osc)}
.cta-final .btn-outline{background:transparent;border-color:#fff;color:#fff}`;

const SHARED_HEAD_STYLE = `${THEME_CSS}
${CONTENT_CSS}`;

const SHARED_FOOTER = siteFooter({ extra: '\n      <a href="#" class="cookie-settings">Cookies</a>' });

const SHARED_SCRIPT = `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-V709QK49JE');
// gtag.js y Clarity se cargan solo con consentimiento: ver CONSENT_SNIPPET.
// Si no hay consentimiento, estos eventos se quedan en dataLayer y no se envían.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (!a) return;
  const href = a.getAttribute('href') || '';
  if (href.indexOf('/demo') === 0) gtag('event', 'cta_click', { cta_id: 'vertical_probar_demo' });
  else if (href === '/#contacto') gtag('event', 'cta_click', { cta_id: 'vertical_agendar_demo' });
  else if (href.indexOf('https://wa.me/') === 0) gtag('event', 'whatsapp_click', {});
  else if (href.indexOf('mailto:') === 0) gtag('event', 'email_click', {});
});
${MENU_JS}`;

function pageHead({ title, desc, url, ld, extraCss = '' }) {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><meta name="description" content="${desc}"><meta name="robots" content="index, follow"><meta name="theme-color" content="${THEME_COLOR}"><link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="Atiéndeme la Pyme"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:locale" content="es_CL"><meta property="og:image" content="${SITE}/og-image.png"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-192.png">${FONT_LINKS}<script type="application/ld+json">${jsonLd(ld)}</script><style>${SHARED_HEAD_STYLE}${extraCss ? `\n${extraCss}` : ''}</style></head><body>
${siteHeader()}`;
}

// Precios: salen de lib/pricing.js, igual que la landing y el prompt de Dominga.
const plan = (key, what) => ({ name: PRICES[key].name, once: clp(PRICES[key].once), monthly: clp(PRICES[key].monthly), price: PRICES[key].once, priceMonthly: PRICES[key].monthly, what });
const PLANS = [
  plan('basico', 'Chatbot de IA en tu sitio web, con derivación a una persona y panel de control. Listo en 1 semana.'),
  plan('recomendado', 'Todo lo del Básico, más WhatsApp, Instagram y agenda automática con Google Calendar y atención personalizada directa con nuestro equipo. Listo en 2 semanas.'),
  plan('experto', 'Todo lo del Recomendado, más llamadas con voicebot a pedido (se arma y activa al contratarlo). Listo en 3 semanas.')
];

// Preguntas frecuentes que aplican a todos los rubros (van después de las propias).
const SHARED_FAQS = [
  { q: '¿Cuánto cuesta?', a: `Hay tres planes. El Básico, para el chat de tu sitio web, cuesta ${PLANS[0].once} de pago único más ${PLANS[0].monthly} al mes. El Recomendado suma WhatsApp, Instagram y agenda automática por ${PLANS[1].once} más ${PLANS[1].monthly} al mes. El Experto agrega llamadas con voicebot a pedido por ${PLANS[2].once} más ${PLANS[2].monthly} al mes. Todos los precios son + IVA y el pago único se puede pagar en 2 cuotas.` },
  { q: '¿Qué no hace el asistente?', a: 'No cobra ni recibe pagos: no tiene pasarela de pago. No inventa precios, horarios ni políticas: responde solo con la información de tu negocio que cargamos, y si algo no está ahí, deja el mensaje anotado para tu equipo. La agenda automática funciona con Google Calendar; AgendaPro se integra a pedido. Las llamadas con voicebot son solo del Plan Experto y se arman al contratarlo.' },
  { q: '¿Mis clientes saben que hablan con una inteligencia artificial?', a: 'Sí. El asistente siempre se presenta como asistente de IA, y si alguien prefiere hablar con una persona, deja el mensaje anotado para tu equipo.' }
];

// Lo que se pide a cada rubro al configurar el asistente: es propio de cada página.
const VERTICAL_CHECKLISTS = {
  "chatbot-ia-para-centros-esteticos": [
    "Tratamientos faciales y corporales, con precio, duración y número de sesiones sugerido",
    "Packs, promociones vigentes y sus fechas de término",
    "Cuidados previos y posteriores que quieres que informe",
    "Qué casos deben pasar a una evaluación con una especialista",
    "Política de abonos, reagendamiento y atrasos"
  ],
  "chatbot-ia-para-clinicas-dentales": [
    "Prestaciones con sus valores o rangos: limpieza, urgencias, ortodoncia, implantes",
    "Convenios, Fonasa, isapres y formas de pago",
    "Si la evaluación inicial tiene costo y cuánto dura",
    "Profesionales, especialidades y box o sucursal de cada uno",
    "Teléfono y horario de urgencias dentales"
  ],
  "chatbot-ia-para-veterinarias": [
    "Servicios y valores: consulta, vacunas, desparasitación, cirugías y peluquería",
    "Especies que atiendes, como perros, gatos o exóticos",
    "Calendario de vacunas que quieres informar a cada tutor",
    "Si haces visitas a domicilio y en qué comunas",
    "Clínica de urgencia a la que derivas fuera de horario"
  ],
  "chatbot-ia-para-centros-medicos": [
    "Especialidades y profesionales, con sus días de atención",
    "Valores particulares, bonos y convenios vigentes",
    "Preparación de cada examen, como ayuno u orden médica",
    "Sucursales, estacionamiento y cómo llegar",
    "Mensaje de derivación a un servicio de urgencia"
  ],
  "chatbot-ia-para-peluquerias-y-barberias": [
    "Servicios y precios: corte, barba, color, peinados y alisados",
    "Duración de cada servicio, para no topar las horas",
    "Quién atiende cada servicio y qué días",
    "Si recibes sin hora y en qué horarios",
    "Cuánto antes se puede cancelar o cambiar una hora"
  ],
  "chatbot-ia-para-kinesiologos": [
    "Valor de la sesión y de los packs de sesiones",
    "Bonos, reembolsos e isapres con las que trabajas",
    "Comunas y recargo de la atención a domicilio",
    "Áreas de atención, como traumatología, respiratoria o deportiva",
    "Si se necesita orden médica y qué traer a la primera sesión"
  ],
  "chatbot-ia-para-psicologos": [
    "Valor de la sesión, duración y frecuencia habitual",
    "Modalidad online o presencial, y dirección de la consulta",
    "Boletas, reembolsos y convenios",
    "Edades y motivos de consulta que atiendes",
    "Líneas de ayuda que debe entregar si alguien está en crisis"
  ],
  "chatbot-ia-para-spa-y-masajes": [
    "Tipos de masaje y tratamientos, con duración y precio",
    "Cómo comprar una gift card, su vigencia y cómo se canjea",
    "Si atiendes parejas o grupos, y con cuánta anticipación",
    "Qué debe traer la persona y a qué hora llegar",
    "Política de cancelación y reagendamiento"
  ]
};

const VERTICALS = {
  'chatbot-ia-para-centros-esteticos': {
    rubro: 'centros estéticos',
    singular: 'tu centro estético',
    metaTitle: 'Chatbot con IA para Centros Estéticos en Chile | Atiéndeme la Pyme',
    metaDesc: 'Asistente de IA que responde consultas y agenda tratamientos por WhatsApp, Instagram y tu web, también de noche y el fin de semana. Para centros estéticos en Chile.',
    h1: 'Chatbot con IA para centros estéticos',
    sub: 'Responde consultas y agenda tratamientos de noche y el fin de semana, en WhatsApp, Instagram y tu sitio web.',
    intro: [
      'Muchas clientas escriben cuando ven una publicación: un domingo en la noche, después del trabajo o en un feriado. Preguntan cuánto cuesta una limpieza facial, cuántas sesiones necesita un tratamiento o si hay hora el sábado. Si la respuesta llega al día siguiente, muchas ya reservaron en otro centro.',
      'Tu asistente de IA responde esas consultas en el momento con la información real de tu centro (tratamientos, precios, duración y horarios) y deja la hora agendada en tu calendario. Tú revisas todo desde un panel.'
    ],
    example: [
      ['cli', 'Hola! Vi en Instagram la limpieza facial profunda, ¿cuánto sale y tienen hora este sábado?'],
      ['bot', 'Hola, soy la asistente de IA del centro. La limpieza facial profunda cuesta $35.000 y dura 60 minutos. El sábado hay hora a las 10:00 o a las 12:30, ¿cuál te acomoda?'],
      ['cli', 'La de las 10, porfa'],
      ['bot', 'Listo, quedaste agendada el sábado a las 10:00.']
    ],
    solves: [
      { t: 'Responde consultas sobre tratamientos', d: 'precios, duración, número de sesiones y cuidados previos, con la información que tú le entregas.' },
      { t: 'Agenda en tu calendario', d: 'directo en Google Calendar, sin dobles reservas.' },
      { t: 'Ordena a quién responder primero', d: 'sabes qué tratamiento le interesa a cada persona y cómo contactarla.' },
      { t: 'Te avisa cuando hace falta una persona', d: 'si alguien quiere hablar con tu equipo o pregunta algo que no está en la información.' }
    ],
    faqs: [
      { q: '¿Puede responder sobre contraindicaciones o resultados de un tratamiento?', a: 'Responde solo con la información que tú le entregas. Si alguien pregunta algo que requiere una evaluación profesional, le indica que lo verá una especialista y deja la consulta anotada para que la respondas tú.' },
      { q: '¿Sirve si mis clientas me escriben por Instagram?', a: 'Sí. Responde mensajes directos de Instagram, además de WhatsApp, Facebook y el chat de tu sitio web, según el plan que elijas.' },
      { q: '¿Puede ofrecer promociones o packs?', a: 'Sí. Las incluimos en la información del asistente y las menciona cuando corresponde. Cuando cambian, se actualizan.' },
      { q: '¿Funciona con mi agenda actual?', a: 'La agenda automática funciona con Google Calendar, y AgendaPro se integra a pedido. Si usas otro sistema, lo revisamos contigo en la demo.' }
    ]
  },
  'chatbot-ia-para-clinicas-dentales': {
    rubro: 'clínicas dentales',
    singular: 'tu clínica dental',
    metaTitle: 'Chatbot con IA para Clínicas Dentales en Chile | Atiéndeme la Pyme',
    metaDesc: 'Asistente de IA que agenda horas y responde dudas de pacientes por WhatsApp, Instagram y tu web, también fuera de horario. Para clínicas dentales.',
    h1: 'Chatbot con IA para clínicas dentales',
    sub: 'Agenda horas y responde dudas de pacientes, también fuera del horario de atención.',
    intro: [
      'Un paciente con dolor de muela, alguien que quiere cotizar una ortodoncia o una mamá que busca hora para su hijo: muchas de esas consultas llegan de noche o el fin de semana, cuando la recepción está cerrada. Si nadie responde, el paciente sigue buscando.',
      'Tu asistente de IA responde en el momento con la información real de tu clínica (tratamientos, valores, convenios y horarios), y agenda la hora directo en tu calendario.'
    ],
    example: [
      ['cli', 'Hola, ¿tienen hora para limpieza esta semana? ¿Cuánto cuesta?'],
      ['bot', 'Hola, soy la asistente de IA de la clínica. La limpieza dental cuesta $35.000. Hay hora el jueves a las 11:00 o el viernes a las 16:30, ¿cuál prefieres?'],
      ['cli', 'El viernes a las 16:30'],
      ['bot', 'Listo, tu hora quedó agendada para el viernes a las 16:30.']
    ],
    solves: [
      { t: 'Agenda horas en tu calendario', d: 'directo en Google Calendar, sin dobles reservas.' },
      { t: 'Responde preguntas frecuentes', d: 'tratamientos, valores, convenios y horarios, con la información real de tu clínica.' },
      { t: 'Orienta en caso de urgencia', d: 'entrega las indicaciones que tú definas, como el teléfono o el horario de urgencias.' },
      { t: 'Te deja el caso ordenado', d: 'nombre, contacto, motivo de consulta y si es primera vez o control.' }
    ],
    faqs: [
      { q: '¿Qué hace si un paciente escribe por una urgencia?', a: 'Le entrega las indicaciones que tú definas, como el teléfono o el horario de urgencias, y deja la consulta anotada para tu equipo. No da indicaciones clínicas.' },
      { q: '¿Puede informar convenios, Fonasa o isapres?', a: 'Sí, si incluyes esa información al configurarlo. Responde solo con lo que le entregas, para no dar datos equivocados.' },
      { q: '¿Se integra con mi software dental?', a: 'La agenda automática funciona con Google Calendar, y AgendaPro se integra a pedido. Si tu clínica usa otro software, lo revisamos contigo en la demo.' },
      { q: '¿Qué datos del paciente pide?', a: 'Solo lo necesario para agendar: nombre, contacto y motivo de consulta. No pide antecedentes clínicos.' }
    ]
  },
  'chatbot-ia-para-veterinarias': {
    rubro: 'veterinarias',
    singular: 'tu veterinaria',
    metaTitle: 'Chatbot con IA para Veterinarias en Chile | Atiéndeme la Pyme',
    metaDesc: 'Asistente de IA que agenda controles, vacunas y peluquería canina, y responde a los tutores por WhatsApp, Instagram y tu web a cualquier hora. Para veterinarias en Chile.',
    h1: 'Chatbot con IA para veterinarias',
    sub: 'Agenda controles, vacunas y peluquería, y responde las consultas de los tutores a cualquier hora.',
    intro: [
      'Los tutores de mascotas escriben a cualquier hora: para agendar una vacuna, preguntar por un control o porque su perro amaneció decaído. Si nadie contesta a tiempo, agendan en otra veterinaria o van directo a una urgencia.',
      'Tu asistente de IA responde en el momento con la información real de tu veterinaria (servicios, valores, horarios y urgencias) y agenda la hora en tu calendario.'
    ],
    example: [
      ['cli', 'Hola, ¿cuándo tienen hora para vacunar a mi gata? Tiene 3 meses'],
      ['bot', 'Hola, soy la asistente de IA de la veterinaria. Para la vacuna de una gatita de 3 meses hay hora mañana a las 10:00 o el sábado a las 11:30, ¿cuál te acomoda? ¿Cómo se llama?'],
      ['cli', 'Mañana a las 10, se llama Luna'],
      ['bot', 'Listo, Luna quedó agendada para mañana a las 10:00.']
    ],
    solves: [
      { t: 'Agenda controles, vacunas y peluquería', d: 'directo en Google Calendar, sin dobles reservas.' },
      { t: 'Responde preguntas frecuentes', d: 'valores, servicios, horarios y medios de pago, con la información real de tu veterinaria.' },
      { t: 'Orienta en caso de urgencia', d: 'entrega las indicaciones que tú definas, como la dirección o el teléfono de urgencias.' },
      { t: 'Te deja el caso ordenado', d: 'especie, motivo de consulta y datos de contacto del tutor.' }
    ],
    faqs: [
      { q: '¿Qué hace si un tutor escribe por una urgencia?', a: 'Le entrega las indicaciones que tú definas, como la dirección o el teléfono de urgencias, y deja la consulta anotada para tu equipo.' },
      { q: '¿Puede dar indicaciones médicas sobre una mascota?', a: 'No. No diagnostica ni recomienda tratamientos: informa sobre los servicios de tu veterinaria y, si la consulta requiere a un veterinario, la deja anotada para tu equipo.' },
      { q: '¿Sirve para peluquería canina y venta de alimentos?', a: 'Puede agendar horas de peluquería y responder consultas sobre alimentos o productos con la información que le entregues. No procesa pagos ni pedidos en línea.' },
      { q: '¿Funciona con mi agenda actual?', a: 'La agenda automática funciona con Google Calendar, y AgendaPro se integra a pedido. Si usas otro sistema, lo revisamos contigo en la demo.' }
    ]
  },
  'chatbot-ia-para-centros-medicos': {
    rubro: 'centros médicos',
    singular: 'tu centro médico',
    metaTitle: 'Chatbot para Centros Médicos: Agenda Horas con IA | Atiéndeme la Pyme',
    metaDesc: 'Chatbot con IA que agenda horas por especialidad y responde a pacientes por WhatsApp, Instagram y tu web, también fuera de horario. Para centros médicos.',
    h1: 'Chatbot con IA para centros médicos',
    sub: 'Responde las consultas de tus pacientes y agenda horas con tus profesionales, también fuera de horario.',
    intro: [
      'En un centro médico la recepción vive con el teléfono sonando, pacientes en sala y mensajes acumulados. Las consultas que llegan de noche o el fin de semana (qué especialistas atienden, si hay hora esta semana, cuánto cuesta una consulta) quedan para el día siguiente, y algunos pacientes no esperan.',
      'Tu asistente de IA responde en el momento con la información real de tu centro (especialidades, valores, convenios, preparación de exámenes y horarios) y agenda la hora con el profesional que corresponde.'
    ],
    example: [
      ['cli', 'Hola, ¿tienen hora con traumatólogo esta semana? Sería particular'],
      ['bot', 'Hola, soy la asistente de IA del centro. La consulta particular con traumatología cuesta $40.000. Hay hora el jueves a las 11:00 con el Dr. Rojas o el viernes a las 16:30 con la Dra. Muñoz, ¿cuál prefieres?'],
      ['cli', 'El jueves con el Dr. Rojas'],
      ['bot', 'Listo, tu hora quedó agendada para el jueves a las 11:00 con el Dr. Rojas.']
    ],
    solves: [
      { t: 'Agenda por especialidad o profesional', d: 'según cómo organizas hoy la agenda de tu centro, sin dobles reservas.' },
      { t: 'Responde preguntas frecuentes', d: 'especialidades, valores, convenios, bonos e indicaciones de preparación para exámenes que tú definas.' },
      { t: 'Orienta en caso de urgencia', d: 'indica acudir a un servicio de urgencia o llamar al 131 (SAMU), según lo que definas.' },
      { t: 'Alivia a tu recepción', d: 'resuelve lo repetitivo y deja anotado lo que necesita a una persona.' }
    ],
    faqs: [
      { q: '¿Da indicaciones médicas o diagnósticos?', a: 'No. No da indicaciones médicas ni diagnósticos: informa sobre los servicios de tu centro y agenda horas. Si alguien describe una urgencia, le indica acudir a un servicio de urgencia o llamar al 131 (SAMU), según lo que definas, y deja la consulta anotada para tu equipo.' },
      { q: '¿Puede informar bonos Fonasa, isapres y convenios?', a: 'Sí, con la información que le entregues al configurarlo. Responde solo con esos datos, para no confundir a los pacientes.' },
      { q: '¿Sirve si tengo varios profesionales y especialidades?', a: 'Sí. Lo configuramos según cómo organizas hoy la agenda de tus profesionales. La agenda automática funciona con Google Calendar, y AgendaPro se integra a pedido; otros sistemas los revisamos en la demo.' },
      { q: '¿Qué pasa con los datos de los pacientes?', a: 'Solo pide lo necesario para agendar y no pide antecedentes clínicos. Los datos se tratan según nuestra política de privacidad.' }
    ]
  },
  'chatbot-ia-para-peluquerias-y-barberias': {
    rubro: 'peluquerías y barberías',
    singular: 'tu peluquería o barbería',
    metaTitle: 'Chatbot con IA para Peluquerías y Barberías | Atiéndeme la Pyme',
    metaDesc: 'Asistente de IA que agenda horas por WhatsApp e Instagram mientras atiendes o de noche. Responde precios y servicios con la información de tu peluquería o barbería.',
    h1: 'Chatbot con IA para peluquerías y barberías',
    sub: 'Tus clientes reservan hora por WhatsApp o Instagram aunque estés atendiendo o sea de noche.',
    intro: [
      'Mientras haces un corte no puedes tomar el celular, y en la noche es cuando más llegan mensajes: “¿tienes hora mañana?”, “¿cuánto sale el corte con barba?”. Si no respondes rápido, ese cliente reserva en otro lado.',
      'Tu asistente de IA responde en el momento con tus servicios, precios y horarios, y deja la hora agendada en tu calendario. Tú sigues atendiendo tranquilo.'
    ],
    example: [
      ['cli', 'Hola, ¿tienes hora mañana para corte y barba?'],
      ['bot', 'Hola, soy la asistente de IA de la barbería. El corte con barba cuesta $15.000. Mañana hay hora a las 12:00 o a las 18:30, ¿cuál te acomoda?'],
      ['cli', 'A las 18:30'],
      ['bot', 'Listo, quedaste agendado para mañana a las 18:30.']
    ],
    solves: [
      { t: 'Agenda horas por WhatsApp e Instagram', d: 'directo en Google Calendar, sin dobles reservas.' },
      { t: 'Responde precios y servicios', d: 'cortes, color, barba, tratamientos y duración, con tu información.' },
      { t: 'Agenda con el profesional que elijan', d: 'si le entregas la disponibilidad de cada uno.' },
      { t: 'Te deja todo ordenado', d: 'ves en el panel quién escribió, qué pidió y qué hora tomó.' }
    ],
    faqs: [
      { q: '¿Puede agendar con un peluquero o barbero específico?', a: 'Sí, si le entregas la disponibilidad de cada uno. Lo configuramos según cómo organizas hoy tu agenda.' },
      { q: '¿Y si alguien quiere cambiar o cancelar su hora?', a: 'Toma la solicitud y la deja registrada en el panel para que confirmes el cambio.' },
      { q: '¿Sirve si trabajo solo?', a: 'Sí, y es justamente cuando más ayuda: responde mientras atiendes. Si tus clientes te escriben por WhatsApp o Instagram, el plan que incluye esos canales es el Recomendado.' },
      { q: '¿Responde mensajes de Instagram?', a: 'Sí. Responde mensajes directos de Instagram, además de WhatsApp, Facebook y el chat de tu sitio web, según el plan.' }
    ]
  },
  'chatbot-ia-para-kinesiologos': {
    rubro: 'kinesiólogos',
    singular: 'tu consulta de kinesiología',
    metaTitle: 'Chatbot para Kinesiólogos: Agenda Sesiones con IA | Atiéndeme la Pyme',
    metaDesc: 'Chatbot con IA que agenda sesiones y responde sobre valores, bonos y atención a domicilio mientras atiendes, por WhatsApp, Instagram y tu web.',
    h1: 'Chatbot con IA para kinesiólogos',
    sub: 'Agenda sesiones y responde consultas mientras atiendes a tus pacientes.',
    intro: [
      'Durante una sesión no puedes tomar el celular, y entre paciente y paciente apenas alcanzas a responder. Las preguntas por valores, bonos, reembolsos o atención a domicilio se acumulan, y algunos pacientes no esperan la respuesta.',
      'Tu asistente de IA responde en el momento con la información real de tu consulta y agenda las sesiones en tu calendario, para que tú te concentres en atender.'
    ],
    example: [
      ['cli', 'Hola, me operaron la rodilla y necesito kinesiología, ¿atienden con bono Fonasa?'],
      ['bot', 'Hola, soy la asistente de IA de la consulta. Sí, atendemos con bono Fonasa; para comenzar necesitas la orden médica. Hay hora el lunes a las 9:00 o el miércoles a las 18:00, ¿cuál te acomoda?'],
      ['cli', 'El miércoles a las 18:00'],
      ['bot', 'Listo, tu primera sesión quedó agendada para el miércoles a las 18:00. Recuerda traer la orden médica.']
    ],
    solves: [
      { t: 'Agenda sesiones en tu calendario', d: 'directo en Google Calendar, sin dobles reservas.' },
      { t: 'Responde preguntas frecuentes', d: 'valores, bonos, reembolsos, documentos necesarios y atención a domicilio.' },
      { t: 'Te deja el caso ordenado', d: 'motivo de consulta, si tiene orden médica y datos de contacto.' },
      { t: 'Te avisa cuando hace falta tu criterio', d: 'deja anotadas las consultas que requieren tu evaluación.' }
    ],
    faqs: [
      { q: '¿Puede recomendar ejercicios o evaluar una lesión?', a: 'No. No entrega indicaciones clínicas: informa sobre tu servicio, agenda y deja anotadas las consultas que requieren tu evaluación.' },
      { q: '¿Puede informar sobre bonos e isapres?', a: 'Sí, con la información que le entregues al configurarlo. Responde solo con esos datos.' },
      { q: '¿Sirve si atiendo a domicilio?', a: 'Sí. Puede informar las comunas que cubres y el valor de la visita, y pedir la dirección para coordinar la hora.' },
      { q: '¿Funciona con mi agenda actual?', a: 'La agenda automática funciona con Google Calendar, y AgendaPro se integra a pedido. Si usas otro sistema, lo revisamos contigo en la demo.' }
    ]
  },
  'chatbot-ia-para-psicologos': {
    rubro: 'psicólogos',
    singular: 'tu consulta de psicología',
    metaTitle: 'Chatbot con IA para Psicólogos en Chile | Atiéndeme la Pyme',
    metaDesc: 'Asistente de IA que responde consultas sobre valores, modalidad y reembolsos, y agenda sesiones mientras atiendes. Para psicólogos y centros de psicología en Chile.',
    h1: 'Chatbot con IA para psicólogos',
    sub: 'Responde consultas sobre tus sesiones y agenda horas sin interrumpir tu trabajo con los pacientes.',
    intro: [
      'Quien busca terapia muchas veces escribe de noche, después de pensarlo bastante. Pregunta por valores, modalidad online o presencial, reembolsos o disponibilidad. Responder rápido y con calidez ayuda a que esa persona dé el paso, pero en sesión no puedes contestar.',
      'Tu asistente de IA responde en el momento con la información de tu consulta y agenda la sesión en tu calendario. No reemplaza tu atención: se encarga de lo administrativo.'
    ],
    example: [
      ['cli', 'Hola, quería saber si atiendes online y cuánto cuesta la sesión'],
      ['bot', 'Hola, soy la asistente de IA de la consulta. Sí, hay sesiones online y presenciales, de 50 minutos, a $35.000. ¿Te gustaría agendar una primera sesión?'],
      ['cli', 'Sí, ¿qué días tienes?'],
      ['bot', 'Hay disponibilidad el martes a las 19:00 o el jueves a las 18:00, ¿cuál te acomoda?']
    ],
    solves: [
      { t: 'Responde lo administrativo', d: 'valores, modalidad online o presencial, duración, reembolsos y boletas.' },
      { t: 'Agenda la primera sesión y las siguientes', d: 'directo en Google Calendar, sin dobles reservas.' },
      { t: 'Cuida la privacidad', d: 'pide solo lo necesario para agendar y no pregunta por el motivo de consulta.' },
      { t: 'Deriva lo que necesita tu criterio', d: 'deja anotadas las consultas que debes responder tú.' }
    ],
    faqs: [
      { q: '¿Qué pasa si alguien escribe en crisis?', a: 'El asistente no da apoyo psicológico ni reemplaza tu atención. Lo configuramos para que, ante un mensaje de crisis, entregue de inmediato la información de ayuda que tú definas, como la línea *4141 de prevención del suicidio del Ministerio de Salud, y deje la conversación anotada para ti.' },
      { q: '¿Se mantiene la confidencialidad?', a: 'Pide solo lo necesario para agendar (nombre y contacto) y no pregunta por el motivo de consulta. Tú ves las conversaciones en tu panel, y los datos se tratan según nuestra política de privacidad.' },
      { q: '¿Sirve para sesiones online?', a: 'Sí. Informa si la sesión es online o presencial y agenda según tu disponibilidad.' },
      { q: '¿Puedo ajustar cómo habla?', a: 'Sí. Lo configuramos con un tono cálido, sobrio y respetuoso, acorde a tu forma de atender.' }
    ]
  },
  'chatbot-ia-para-spa-y-masajes': {
    rubro: 'spa y centros de masajes',
    singular: 'tu spa o centro de masajes',
    metaTitle: 'Chatbot con IA para Spa y Centros de Masajes | Atiéndeme la Pyme',
    metaDesc: 'Asistente de IA que agenda masajes y tratamientos e informa sobre gift cards por WhatsApp, Instagram y tu web, también de noche y el fin de semana.',
    h1: 'Chatbot con IA para spa y centros de masajes',
    sub: 'Responde consultas, informa sobre gift cards y agenda masajes y tratamientos a cualquier hora.',
    intro: [
      'Las consultas por masajes llegan cuando la gente tiene tiempo para pensar en descansar: de noche y los fines de semana. También preguntan por gift cards para regalar, muchas veces a última hora.',
      'Tu asistente de IA responde en el momento con tus servicios, precios y horarios, explica cómo comprar una gift card y deja la hora agendada en tu calendario.'
    ],
    example: [
      ['cli', 'Hola, ¿tienen masaje descontracturante para el sábado? ¿Y venden gift cards?'],
      ['bot', 'Hola, soy la asistente de IA del spa. El masaje descontracturante dura 60 minutos y cuesta $32.000; el sábado hay hora a las 11:00 o a las 16:00. Las gift cards se pagan por transferencia y te las enviamos por correo. ¿Te agendo una de esas horas?'],
      ['cli', 'Sí, a las 16:00'],
      ['bot', 'Listo, quedaste agendada el sábado a las 16:00.']
    ],
    solves: [
      { t: 'Responde sobre masajes y tratamientos', d: 'duración, precios, beneficios y recomendaciones previas que tú definas.' },
      { t: 'Agenda en tu calendario', d: 'directo en Google Calendar, sin dobles reservas.' },
      { t: 'Informa sobre gift cards y packs', d: 'cómo comprarlas y qué incluyen, con tu información.' },
      { t: 'Te avisa cuando hace falta una persona', d: 'si alguien quiere hablar con tu equipo o pregunta algo que no está en la información.' }
    ],
    faqs: [
      { q: '¿Puede vender gift cards?', a: 'Puede explicar cómo comprarlas y qué incluyen, con la información que le entregues. No procesa pagos en línea: el pago se hace por el medio que tú uses hoy.' },
      { q: '¿Sirve para masajes en pareja o paquetes?', a: 'Sí. Informa los paquetes que ofreces y agenda según tu disponibilidad.' },
      { q: '¿Puede ofrecer promociones?', a: 'Sí. Las incluimos en la información del asistente y las menciona cuando corresponde.' },
      { q: '¿Funciona con mi agenda actual?', a: 'La agenda automática funciona con Google Calendar, y AgendaPro se integra a pedido. Si usas otro sistema, lo revisamos contigo en la demo.' }
    ]
  }
};

export const VERTICAL_SLUGS = Object.keys(VERTICALS);

// Páginas por tema (no por rubro): misma plantilla, con textos propios donde
// la de rubro dice "tu clínica" o "otros rubros". Van aparte de VERTICALS para
// que la lista de rubros (enlaces, pruebas, pie de la landing) no cambie.
const TOPIC_PAGES = {
  'chatbot-whatsapp-para-pymes': {
    rubro: 'pymes',
    singular: 'tu pyme',
    crumb: 'WhatsApp para pymes',
    badge: 'asistente de IA para WhatsApp',
    metaTitle: 'Chatbot de WhatsApp con IA para Pymes en Chile | Atiéndeme la Pyme',
    metaDesc: 'Chatbot con IA que responde el WhatsApp de tu pyme, entiende notas de voz y agenda horas en tu calendario, también de noche y fines de semana. Hecho en Chile.',
    h1: 'Chatbot de WhatsApp con IA para pymes',
    sub: 'Responde el WhatsApp de tu negocio con tu información, entiende notas de voz y agenda horas, también de noche y el fin de semana.',
    problemTitle: 'Los mensajes de WhatsApp que quedan sin respuesta',
    intro: [
      'Muchos clientes preguntan primero por WhatsApp: cuánto cuesta, si hay hora mañana, si hacen despacho, dónde quedan. Muchos de esos mensajes llegan mientras atiendes, de noche o el fin de semana. Si la respuesta llega horas después, esa persona probablemente ya le escribió a otro negocio.',
      'Tu asistente de IA responde el WhatsApp de tu negocio en el momento con tu información real (servicios, precios, horarios y preguntas frecuentes), entiende las notas de voz y deja la hora agendada en tu calendario. Tú ves cada conversación en tu panel y puedes responder tú cuando quieras.'
    ],
    example: [
      ['cli', '🎤 Nota de voz: “Hola, ¿tienen hora el sábado en la mañana? ¿Y cuánto sale?”'],
      ['bot', 'Hola, soy la asistente de IA del negocio. La atención cuesta $25.000 y dura 45 minutos. El sábado hay hora a las 10:00 o a las 11:30, ¿cuál te acomoda?'],
      ['cli', 'A las 11:30'],
      ['bot', 'Listo, quedaste agendado el sábado a las 11:30.']
    ],
    solves: [
      { t: 'Responde con tu información', d: 'servicios, precios, horarios, despacho y preguntas frecuentes, en el tono con que tú le hablas a tus clientes.' },
      { t: 'Entiende notas de voz', d: 'transcribe el audio a texto para responder, sin guardar la grabación.' },
      { t: 'Agenda en tu calendario', d: 'directo en Google Calendar, sin dobles reservas.' },
      { t: 'Te deja responder a ti', d: 'si escribes tú en una conversación, el asistente no se mete en ella, para que no se pisen los mensajes.' },
      { t: 'Te avisa cuando hace falta una persona', d: 'si alguien quiere hablar con tu equipo o pregunta algo que no está en la información.' }
    ],
    checklistLead: 'El asistente responde solo con lo que le entregas. Para conectarlo a tu WhatsApp, esto es lo que suele hacer falta:',
    checklist: [
      'El número que usarás, y si hoy está en la app WhatsApp Business o en WhatsApp personal',
      'Tus servicios o productos, con precios, duración y horarios',
      'Las preguntas que más te hacen por WhatsApp, con la respuesta que das tú',
      'A qué horas hay alguien de tu equipo para responder y cómo te avisamos',
      'Tu cuenta de empresa en Meta; si no la tienes, la vemos juntos en una llamada'
    ],
    faqTitle: 'Preguntas frecuentes sobre el chatbot de WhatsApp',
    ctaTitle: 'Mira cómo funcionaría en el WhatsApp de tu pyme',
    relatedTitle: 'Chatbot de WhatsApp por rubro',
    faqs: [
      { q: '¿Qué plan incluye WhatsApp?', a: 'El Recomendado y el Experto. El Básico es solo para el chat de tu sitio web. Los dos planes con WhatsApp también responden Instagram y Messenger, y agendan en tu calendario.' },
      { q: '¿Meta cobra algo aparte?', a: 'Si usas WhatsApp, Meta cobra aparte los mensajes que envía el asistente cuando superas los 1.000 mensajes de servicio gratuitos al mes por número. Ese cobro lo hace Meta directamente a tu cuenta de WhatsApp Business, y te lo explicamos antes de contratar.' },
      { q: '¿Puedo seguir usando WhatsApp en mi celular?', a: 'Depende de cómo esté hoy tu número. Si está en la app WhatsApp Business, en muchos casos se puede conectar sin dejar de usarla, y cuando respondes tú el asistente no se mete en esa conversación. Lo revisamos contigo antes de conectar.' },
      { q: '¿Tengo que darles mi contraseña?', a: 'No. La conexión la autorizas tú desde tu propia cuenta de Meta, y puedes desconectarnos cuando quieras.' },
      { q: '¿Entiende notas de voz?', a: 'Sí. Convierte la nota de voz a texto para responder. El audio se procesa en el momento y no se guarda: solo queda el texto, como parte de la conversación.' }
    ]
  }
};

export const TOPIC_SLUGS = Object.keys(TOPIC_PAGES);
// Todas las páginas de contenido que sirve getVerticalPage (sitemap, redirecciones).
export const CONTENT_PAGE_SLUGS = [...VERTICAL_SLUGS, ...TOPIC_SLUGS];

const SITE = 'https://atiendemelapyme.cl';

// Nombre corto para los enlaces entre rubros (“Veterinarias”).
function shortName(v) {
  return v.rubro.charAt(0).toUpperCase() + v.rubro.slice(1);
}

// JSON-LD dentro de <script>: escapar “<” evita que un texto cierre la etiqueta.
function jsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function structuredData(v, faqs) {
  const url = `${SITE}/${v.slug}`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: v.h1,
      serviceType: 'Asistente de IA para atención de clientes y agendamiento',
      description: v.metaDesc,
      url,
      areaServed: { '@type': 'Country', name: 'Chile' },
      audience: { '@type': 'BusinessAudience', name: v.rubro },
      provider: { '@type': 'Organization', '@id': `${SITE}/#organizacion`, name: 'Atiéndeme la Pyme', legalName: 'HIGH LIFE SpA', url: SITE },
      offers: PLANS.map((p) => ({
        '@type': 'Offer',
        name: `Plan ${p.name}`,
        price: String(p.price),
        priceCurrency: 'CLP',
        priceSpecification: [
          { '@type': 'UnitPriceSpecification', name: 'Pago único de implementación', price: String(p.price), priceCurrency: 'CLP', valueAddedTaxIncluded: false },
          { '@type': 'UnitPriceSpecification', name: 'Mensualidad', price: String(p.priceMonthly), priceCurrency: 'CLP', unitCode: 'MON', valueAddedTaxIncluded: false }
        ],
        description: `${p.once} de pago único más ${p.monthly} al mes, + IVA. ${p.what}`
      }))
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: v.h1, item: url }
      ]
    }
  ];
}

function renderVerticalPage(v) {
  const faqs = [...v.faqs, ...SHARED_FAQS];
  const intro = v.intro.map((p) => `<p>${p}</p>`).join('');
  const example = v.example
    .map(([who, text]) => `<div class="msg ${who}"><span class="who">${who === 'bot' ? 'Asistente de IA' : 'Cliente'}</span>${text}</div>`)
    .join('');
  const solves = v.solves.map((item) => `<li><b>${item.t}:</b> ${item.d}</li>`).join('');
  const plans = PLANS.map((p) => `<div class="plan"><h3>Plan ${p.name}</h3><p class="price">${p.once} pago único + ${p.monthly}/mes (+ IVA)</p><p>${p.what}</p></div>`).join('');
  const faqHtml = faqs.map((f) => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`).join('');
  const related = VERTICAL_SLUGS.filter((slug) => slug !== v.slug)
    .map((slug) => `<li><a href="/${slug}">${shortName(VERTICALS[slug])}</a></li>`)
    .join('');
  const checklist = (v.checklist || VERTICAL_CHECKLISTS[v.slug]).map((item) => `<li>${item}</li>`).join('');
  // Los rubros enlazan la página de WhatsApp donde nombran el canal.
  const whatsappLink = v.slug === 'chatbot-whatsapp-para-pymes' ? 'WhatsApp' : '<a href="/chatbot-whatsapp-para-pymes">WhatsApp</a>';
  const url = `${SITE}/${v.slug}`;
  // Demo del rubro (negocio de ejemplo en /demo y por WhatsApp). La página de
  // WhatsApp, que no es de un rubro, lleva a elegir uno.
  const demoKey = DEMO_KEYS.find((key) => DEMO_BUSINESSES[key].slug === v.slug) || null;
  const demo = demoKey ? DEMO_BUSINESSES[demoKey] : null;
  const demoHref = demoKey ? `/demo?rubro=${demoKey}` : '/demo';
  const demoWa = demoKey ? demoWhatsappLink(demoKey) : `https://wa.me/${ATIENDEME_WHATSAPP}?text=${encodeURIComponent('Quiero probar una demo')}`;
  const tryIt = `<div class="try-box">
        <h3>Pruébalo tú</h3>
        <p>${demo ? `Escríbele a ${demo.nombre}, un negocio de ejemplo de ${demo.rubro.toLowerCase()}, como si fueras su cliente: pregunta precios, horarios o pide una hora.` : 'Elige tu rubro y escríbele a un negocio de ejemplo como si fueras su cliente: pregunta precios, horarios o pide una hora.'} Responde el mismo asistente de IA que instalamos, sin registro.</p>
        <div class="btn-row" style="margin-top:20px">
          <a href="${demoHref}" class="btn-primary">Probar en la web</a>
          <a href="${demoWa}" class="btn-outline" target="_blank" rel="noopener">Probar en WhatsApp</a>
        </div>
      </div>`;
  return `${pageHead({ title: v.metaTitle, desc: v.metaDesc, url, ld: structuredData(v, faqs) })}
<main id="contenido" class="wrap">
  <section class="hero reveal">
    <nav class="crumbs" aria-label="Migas de pan"><a href="/">Inicio</a> / ${v.crumb || shortName(v)}</nav>
    <span class="sign-badge"><span class="dot"></span>${v.badge || `asistente de IA para ${v.rubro}`}</span>
    <h1>${v.h1}</h1>
    <p class="sub">${v.sub}</p>
    <div class="btn-row">
      <a href="${demoHref}" class="btn-primary">Pruébalo ahora</a>
      <a href="/#contacto" class="btn-outline">Agendar llamada gratis</a>
    </div>
  </section>
  <section class="reveal">
    <div class="sec-head">
      <span class="label">el problema</span>
      <h2>${v.problemTitle || 'Las consultas que se quedan sin respuesta'}</h2>
    </div>
    <div class="content-body">${intro}</div>
  </section>
  <section class="reveal">
    <div class="sec-head">
      <span class="label">así se ve</span>
      <h2>Una conversación de ejemplo</h2>
    </div>
    <div class="content-body">
      <div class="chat-demo" role="img" aria-label="Ejemplo de conversación entre un cliente y el asistente de IA">${example}</div>
      <p class="demo-note">Ejemplo ilustrativo: no es un cliente real. Los precios y horarios son de muestra.</p>
      ${tryIt}
    </div>
  </section>
  <section class="reveal">
    <div class="sec-head">
      <span class="label">qué resuelve</span>
      <h2>Qué hace por ${v.singular}</h2>
    </div>
    <div class="content-body"><ul>${solves}</ul></div>
  </section>
  <section class="reveal">
    <div class="sec-head">
      <span class="label">qué necesita saber</span>
      <h2>La información que cargamos para ${v.singular}</h2>
    </div>
    <div class="content-body">
      <p>${v.checklistLead || `El asistente responde solo con lo que le entregas. Esto es lo que suele hacer falta en ${v.rubro}:`}</p>
      <ul>${checklist}</ul>
    </div>
  </section>
  <section class="reveal">
    <div class="sec-head">
      <span class="label">cómo funciona</span>
      <h2>Así funciona, sin conocimientos técnicos</h2>
    </div>
    <div class="content-body">
      <ol class="steps">
        <li><p>Nos cuentas cómo funciona ${v.singular}: servicios, precios, horarios, preguntas frecuentes y el tono con que hablas a tus clientes.</p></li>
        <li><p>Configuramos el asistente con esa información y lo conectamos a tus canales: sitio web, ${whatsappLink}, Instagram y Facebook, según el plan.</p></li>
        <li><p>El asistente responde y agenda. Tú ves cada conversación en tu panel, y te avisamos cuando alguien pide hablar con una persona.</p></li>
      </ol>
    </div>
  </section>
  <section class="reveal" id="precios">
    <div class="sec-head">
      <span class="label">planes</span>
      <h2>Planes y precios</h2>
    </div>
    <div class="content-body">
      <div class="plans">${plans}</div>
      <p>Pagas una vez al contratar (en 1 o 2 cuotas) y después solo la mensualidad mientras uses el servicio. Sin contratos largos: cancelas cuando quieras. <a href="/#precios">Ver el detalle de cada plan</a>.</p>
    </div>
  </section>
  <section class="reveal faq">
    <div class="sec-head">
      <span class="label">preguntas frecuentes</span>
      <h2>${v.faqTitle || `Preguntas frecuentes de ${v.rubro}`}</h2>
    </div>
    <div class="content-body">${faqHtml}</div>
  </section>
  <section class="reveal cta-final">
    <h2>${v.ctaTitle || `Mira cómo funcionaría en ${v.singular}`}</h2>
    <p>En una llamada de 20 minutos por video vemos tu caso en vivo, sin costo ni compromiso.</p>
    <div class="btn-row">
      <a href="/#contacto" class="btn-primary">Agendar llamada gratis</a>
      <a href="mailto:hola@atiendemelapyme.cl" class="btn-outline">Escribir a hola@atiendemelapyme.cl</a>
    </div>
  </section>
  <section class="reveal related">
    <div class="sec-head">
      <span class="label">${v.relatedTitle ? 'rubros' : 'otros rubros'}</span>
      <h2>${v.relatedTitle || 'También trabajamos con'}</h2>
    </div>
    <div class="content-body"><ul>${related}</ul></div>
  </section>
</main>
${SHARED_FOOTER}
<script>${SHARED_SCRIPT}</script>
${CONSENT_SNIPPET}
</body></html>`;
}

export function getVerticalPage(slug) {
  // hasOwn: sin esto "/constructor" o "/__proto__" encontraban propiedades
  // heredadas de Object y el Worker respondía 500 en vez de 404.
  const v = Object.hasOwn(VERTICALS, slug) ? VERTICALS[slug]
    : Object.hasOwn(TOPIC_PAGES, slug) ? TOPIC_PAGES[slug] : null;
  if (!v) return null;
  return renderVerticalPage({ ...v, slug });
}

// ---------------------------------------------------------------------------
// /demo: probar el asistente con un negocio de ejemplo de cada rubro
// (lib/demo-businesses.js). El chat llama a /api/demo; no guarda nada.
// ---------------------------------------------------------------------------

const DEMO_PAGE_STYLE = `#probar .sec-head{margin-bottom:28px}
.demo-wrap{display:grid;grid-template-columns:minmax(0,270px) minmax(0,1fr);gap:24px;align-items:start}
.demo-rubros{display:flex;flex-direction:column;gap:10px}
.demo-rubros p{margin:0 0 4px;font-weight:600;font-size:14px;letter-spacing:.06em}
.demo-rubro{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:var(--blanco);color:var(--ink);border:1px solid var(--linea);border-radius:999px;min-height:48px;padding:10px 16px;font-size:16px;font-weight:600;transition:transform 120ms ease}
.demo-rubro:hover{background:var(--gris)}
.demo-rubro[aria-pressed="true"]{background:var(--ink);color:var(--am);view-transition-name:rubro-elegido}
.demo-chat{view-transition-name:demo-chat}
.demo-chat{display:flex;flex-direction:column;min-height:560px;background:var(--blanco);border:1px solid var(--linea);border-radius:18px;overflow:hidden}
.demo-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:14px 20px;background:var(--ink);color:var(--blanco)}
.demo-head b{font-weight:600;font-size:19px;color:#fff}
.demo-head small{display:block;font-size:14px;font-weight:600;color:var(--suave-osc)}
.demo-head a{display:inline-flex;align-items:center;min-height:44px;font-size:15px;font-weight:600;color:var(--ink);background:var(--am);border-radius:999px;padding:8px 16px;text-decoration:none}
.demo-log{flex:1;overflow-y:auto;padding:20px;display:flex;flex-direction:column;gap:10px;max-height:62vh;min-height:320px}
.demo-msg{max-width:84%;padding:12px 16px;font-size:16px;line-height:1.5;font-weight:400;border:1px solid var(--linea);border-radius:16px;white-space:pre-wrap;word-wrap:break-word}
.demo-msg.user{align-self:flex-end;background:var(--am);border-bottom-right-radius:4px}
.demo-msg.bot{align-self:flex-start;background:var(--gris);border-bottom-left-radius:4px}
.demo-msg.note{align-self:center;max-width:100%;border:none;font-size:15px;text-align:center;padding:4px;color:var(--suave)}
.demo-msg.typing{display:flex;align-items:center;gap:5px;padding:16px 18px}
.demo-msg.typing i{width:8px;height:8px;border-radius:50%;background:var(--suave);animation:demo-punto 1.2s ease-in-out infinite}
.demo-msg.typing i:nth-child(2){animation-delay:.16s}
.demo-msg.typing i:nth-child(3){animation-delay:.32s}
@keyframes demo-punto{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-5px);opacity:1}}
@media (prefers-reduced-motion:reduce){.demo-msg.typing i{animation:none;opacity:.7}}
.demo-chips{display:flex;flex-wrap:wrap;gap:8px;padding:0 20px 14px}
.demo-chips button{min-height:44px;background:var(--blanco);color:var(--ink);border:1px solid var(--linea);border-radius:999px;padding:8px 14px;font-size:15px;font-weight:600;cursor:pointer}
.demo-chips button:hover{background:var(--ink);color:var(--am)}
.demo-form{display:flex;gap:10px;padding:14px 16px;border-top:1px solid var(--linea)}
.demo-form input{flex:1;min-width:0;background:var(--blanco);color:var(--ink);border:1px solid var(--linea);border-radius:999px;padding:12px 18px;font-family:inherit;font-size:16px;}
.demo-form input:focus{outline:3px solid var(--rojo);outline-offset:2px}
.demo-form button{background:var(--rojo);color:var(--blanco);border:1px solid var(--linea);border-radius:999px;padding:0 22px;min-height:48px;font-weight:600;font-size:16px;cursor:pointer}
.demo-form button:disabled{opacity:.5;cursor:wait}
.demo-foot{padding:0 20px 16px;font-size:14px;font-weight:400;line-height:1.5;margin:0}
@media (max-width:768px){.demo-wrap{grid-template-columns:1fr}.demo-rubros{flex-direction:row;flex-wrap:wrap}.demo-rubros p{width:100%}.demo-rubro{width:auto;font-size:15px}.demo-log{max-height:56vh}.demo-chat{}}`;

// El chat de la página. Sin dependencias; los rubros llegan como JSON.
const DEMO_PAGE_SCRIPT = `(function(){
${FUNDIR_JS}
var data = JSON.parse(document.getElementById('demoData').textContent);
var keys = Object.keys(data);
var log = document.getElementById('demoLog'), chips = document.getElementById('demoChips');
var form = document.getElementById('demoForm'), input = document.getElementById('demoInput'), sendBtn = document.getElementById('demoSend');
var nameEl = document.getElementById('demoName'), waEl = document.getElementById('demoWa');
var current = null, messages = [], busy = false;
function track(name, params){ if (typeof gtag === 'function') gtag('event', name, params || {}); }
function add(cls, text){ var d = document.createElement('div'); d.className = 'demo-msg ' + cls; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
// Ritmo de conversación: globo de tres puntos, pausa según el largo y un globo a la vez.
var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function wait(ms){ return new Promise(function(r){ setTimeout(r, reduce ? Math.min(ms, 1500) : ms); }); }
// Lo que tardaría una persona en escribirlo, un poco más rápido (~240 palabras por minuto).
function pause(t){ return Math.min(8000, 500 + String(t).length * 50) + Math.random() * 300; }
// Los bloques largos salen en mensajes de ~140 caracteres, cortados donde termina una oración.
function chunk(list){
  var out = [];
  list.forEach(function(part){
    var cur = '';
    String(part).split(' ').forEach(function(w){
      var next = cur ? cur + ' ' + w : w;
      if (cur && next.length > 140 && /[.!?:]$/.test(cur)) { out.push(cur); cur = w; } else cur = next;
    });
    if (cur) out.push(cur);
  });
  return out.length > 6 ? out.slice(0, 5).concat([out.slice(5).join(' ')]) : out;
}
function dots(){ var d = add('bot typing', ''); d.setAttribute('role', 'status'); d.setAttribute('aria-label', 'Escribiendo'); for (var k = 0; k < 3; k++) d.appendChild(document.createElement('i')); return d; }
function setChips(list){ chips.textContent = ''; (list || []).forEach(function(t){ var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', function(){ send(t); }); chips.appendChild(b); }); }
function select(key, fromUser){
  if (!data[key] || busy) return;
  // Al cambiar de rubro el chat se funde en el nuevo y la marca del rubro elegido viaja de un botón al otro.
  if (fromUser) { fundir(function(){ pintar(key); }); track('demo_rubro', { rubro: key }); try { history.replaceState(null, '', '/demo?rubro=' + key); } catch (e) {} input.focus(); }
  else pintar(key);
}
function pintar(key){
  current = key; messages = []; log.textContent = '';
  document.querySelectorAll('.demo-rubro').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.key === key ? 'true' : 'false'); });
  var d = data[key];
  nameEl.textContent = d.emoji + ' ' + d.nombre;
  waEl.href = d.wa;
  add('note', 'Estás chateando con ' + d.nombre + ', un negocio de ejemplo de ' + d.rubro.toLowerCase() + '. Escríbele como si fueras su cliente: pregunta precios, horarios o pide una hora.');
  setChips(d.sugerencias);
}
// Si falla: el mensaje vuelve al campo (no hay que reescribirlo) y basta con tocar Enviar.
function failed(text, userMsg, why){
  userMsg.remove();
  input.value = text;
  add('note', why + ' Tu mensaje quedó en el campo: toca Enviar para reintentar.');
  input.focus();
}
function send(text){
  text = String(text || '').trim();
  if (!text || busy || !current) return;
  busy = true; sendBtn.disabled = true; setChips([]);
  messages.push({ role: 'user', content: text.slice(0, 600) });
  var userMsg = add('user', text); input.value = '';
  var t0 = Date.now(), typing = null;
  var typingTimer = setTimeout(function(){ typing = dots(); }, 700);
  function stopTyping(){ clearTimeout(typingTimer); if (typing) { typing.remove(); typing = null; } }
  track('demo_message', { rubro: current, n: messages.length });
  fetch('/api/demo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ demo: current, messages: messages }) })
    .then(function(r){ return r.json().then(function(j){ return { ok: r.ok, status: r.status, j: j }; }); })
    .then(function(res){
      stopTyping();
      if (!res.ok) {
        messages.pop();
        if (res.status === 429 && res.j && res.j.error) { add('note', res.j.error); return; }
        failed(text, userMsg, 'No pude responder ahora.');
        return;
      }
      var bubbles = res.j.bubbles || [];
      messages.push({ role: 'assistant', content: bubbles.join('\\n\\n') + (res.j.options && res.j.options.length ? '\\nOPCIONES: ' + res.j.options.join(' | ') : '') });
      var parts = chunk(bubbles);
      var delays = parts.map(function(b, i){ var t = pause(b); return i === 0 ? t - Math.min((Date.now() - t0) * 0.3, t * 0.4) : t * 0.9; });
      var total = delays.reduce(function(x, y){ return x + y; }, 0), scale = total > 18000 ? 18000 / total : 1;
      var p = Promise.resolve();
      parts.forEach(function(b, i){
        p = p.then(function(){
          var t = dots();
          return wait(delays[i] * scale).then(function(){ t.remove(); add('bot', b); });
        });
      });
      return p.then(function(){ setChips(res.j.options); });
    })
    .catch(function(){ stopTyping(); messages.pop(); failed(text, userMsg, 'No pude conectarme. Revisa tu conexión.'); })
    .then(function(){ busy = false; sendBtn.disabled = false; });
}
document.querySelectorAll('.demo-rubro').forEach(function(b){ b.addEventListener('click', function(){ select(b.dataset.key, true); }); });
form.addEventListener('submit', function(e){ e.preventDefault(); send(input.value); });
var wanted = new URLSearchParams(location.search).get('rubro');
select(keys.indexOf(wanted) >= 0 ? wanted : keys[0], false);
// Quien llega con un rubro elegido (desde el inicio o una página de rubro) parte en el chat,
// para que vea el rubro que tocó llegar a su lugar. Recargar o volver atrás respeta el scroll.
var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
if (keys.indexOf(wanted) >= 0 && !location.hash && (!nav || nav.type === 'navigate')) { var sec = document.getElementById('probar'); if (sec) sec.scrollIntoView({ block: 'start' }); }
})();`;

export function renderDemoPage() {
  const url = `${SITE}/demo`;
  const title = 'Prueba gratis un chatbot con IA para tu negocio | Atiéndeme la Pyme';
  const desc = 'Chatea ahora con el asistente de IA de un negocio de ejemplo de tu rubro: peluquería, dental, centro médico, estética, veterinaria y más. Sin registro.';
  const data = Object.fromEntries(DEMO_KEYS.map((key) => {
    const d = DEMO_BUSINESSES[key];
    return [key, { nombre: d.nombre, rubro: d.rubro, emoji: d.emoji, sugerencias: d.sugerencias, wa: demoWhatsappLink(key) }];
  }));
  const rubros = DEMO_KEYS.map((key) => {
    const d = DEMO_BUSINESSES[key];
    return `<button type="button" class="demo-rubro" data-key="${key}" aria-pressed="false"><span aria-hidden="true">${d.emoji}</span>${d.rubro}</button>`;
  }).join('');
  const ld = [{
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description: desc,
    url,
    breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Probar demo', item: url }
    ] }
  }];
  return `${pageHead({ title, desc, url, ld, extraCss: DEMO_PAGE_STYLE })}
<main id="contenido" class="wrap">
  <section class="hero reveal">
    <nav class="crumbs" aria-label="Migas de pan"><a href="/">Inicio</a> / Probar demo</nav>
    <span class="sign-badge"><span class="dot"></span>demo gratis · sin registro</span>
    <h1>Prueba el asistente de IA como si fueras tu cliente</h1>
    <p class="sub">Elige tu rubro y chatea con un negocio de ejemplo: pregunta precios, horarios o pide una hora. Es el mismo asistente que instalamos en tu negocio, con tu información real en vez de la de muestra.</p>
    <div class="btn-row">
      <a href="#probar" class="btn-primary">Probar ahora</a>
      <a href="https://wa.me/${ATIENDEME_WHATSAPP}?text=${encodeURIComponent('Quiero probar una demo')}" class="btn-outline" target="_blank" rel="noopener">Probar en WhatsApp</a>
    </div>
  </section>
  <section id="probar">
    <div class="sec-head">
      <span class="label">pruébalo</span>
      <h2>Elige un rubro y escríbele</h2>
    </div>
    <div class="demo-wrap">
      <div class="demo-rubros" role="group" aria-label="Rubro del negocio de ejemplo"><p>Rubro</p>${rubros}</div>
      <div class="demo-chat">
        <div class="demo-head"><div><b id="demoName">Negocio de ejemplo</b><small>negocio ficticio · asistente de IA</small></div><a id="demoWa" href="https://wa.me/${ATIENDEME_WHATSAPP}" target="_blank" rel="noopener">Seguir en WhatsApp</a></div>
        <div class="demo-log" id="demoLog" aria-live="polite"></div>
        <div class="demo-chips" id="demoChips"></div>
        <form class="demo-form" id="demoForm" autocomplete="off"><label for="demoInput" class="sr-only">Tu mensaje</label><input id="demoInput" name="mensaje" maxlength="600" placeholder="Escribe como cliente, por ejemplo: ¿tienen hora mañana?" required><button id="demoSend" type="submit">Enviar</button></form>
        <p class="demo-foot">Negocio de ejemplo: los precios y horarios son de muestra y no se reserva nada real. No guardamos esta conversación; no escribas datos personales.</p>
      </div>
    </div>
  </section>
  <section class="reveal">
    <div class="sec-head">
      <span class="label">qué estás viendo</span>
      <h2>Lo mismo que tendría tu negocio</h2>
    </div>
    <div class="content-body"><ul>
      <li><b>Responde con tu información:</b> servicios, precios, horarios y políticas que tú nos entregas. Si algo no está, lo dice y le avisa a tu equipo, en vez de inventar.</li>
      <li><b>Agenda en tu calendario:</b> en tu negocio se conecta a tu Google Calendar y solo ofrece horas libres. En esta demo las horas son de ejemplo.</li>
      <li><b>Se presenta como IA:</b> siempre dice que es una asistente de inteligencia artificial, como piden WhatsApp e Instagram.</li>
      <li><b>Te avisa cuando hace falta una persona:</b> si alguien pide hablar con tu equipo, te llega el aviso con la conversación.</li>
    </ul></div>
  </section>
  <section class="reveal cta-final">
    <h2>¿Te gustaría tenerlo con la información de tu negocio?</h2>
    <p>En una llamada de 20 minutos por video lo vemos con tu caso, sin costo ni compromiso. También puedes revisar los planes y precios.</p>
    <div class="btn-row">
      <a href="/#contacto" class="btn-primary">Agendar llamada gratis</a>
      <a href="/#precios" class="btn-outline">Ver planes y precios</a>
    </div>
  </section>
</main>
${SHARED_FOOTER}
<script type="application/json" id="demoData">${jsonLd(data)}</script>
<script>${SHARED_SCRIPT}</script>
<script>${DEMO_PAGE_SCRIPT}</script>
${CONSENT_SNIPPET}
</body></html>`;
}
