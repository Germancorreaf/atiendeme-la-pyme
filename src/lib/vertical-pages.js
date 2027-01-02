// src/lib/vertical-pages.js
// Páginas de contenido por rubro (SEO long-tail). Reusa el mensaje validado
// ("recupera lo que pierdes fuera de horario") y solo describe capacidades
// reales del producto — nada de casos de éxito o cifras inventadas, ya que
// todavía no hay clientes pagando confirmados.
//
// El diseño viene de lib/almacenTheme.js y las piezas (planes, tarjetas, cierre) de
// lib/bloques.js, las mismas de la portada. El teléfono de la apertura y los dibujos de las
// tarjetas de cada rubro están en lib/escenasRubros.js.

import { CONSENT_SNIPPET } from './consent.js';
import { THEME_CSS, THEME_COLOR, CLASE_JS, VIDA_JS, siteHeader, siteFooter, MENU_JS, FUNDIR_JS } from './almacenTheme.js';
import { I, cierre, planes, preguntas, tarjeta } from './bloques.js';
import { ESCENAS } from './escenasRubros.js';
import { PLANS as PRICES, clp, fillPrices } from './pricing.js';
import { ATIENDEME_WHATSAPP, DEMO_BUSINESSES, DEMO_KEYS, demoWhatsappLink } from './demo-businesses.js';

export const SHARED_FOOTER = siteFooter({ extra: '\n      <a href="/privacidad#cookies" class="cookie-settings">Cookies</a>' });

export const SHARED_SCRIPT = `window.dataLayer = window.dataLayer || [];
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

export function pageHead({ title, desc, url, ld, extraCss = '' }) {
  return `<!DOCTYPE html><html lang="es" class="quieto"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>${title}</title><meta name="description" content="${desc}"><meta name="robots" content="index, follow"><meta name="theme-color" content="${THEME_COLOR}"><link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="Atiéndeme la Pyme"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:locale" content="es_LA"><meta property="og:image" content="${SITE}/og-atiendeme-2027.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:image" content="${SITE}/og-atiendeme-2027.png"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/favicon.ico?v=3" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png?v=3"><link rel="apple-touch-icon" href="/icon-192.png?v=3">${CLASE_JS}<script type="application/ld+json">${jsonLd(ld)}</script><style>${THEME_CSS}${extraCss ? `\n${extraCss}` : ''}</style></head><body>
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
  ],
  "chatbot-ia-para-nutricionistas": [
    "Valor de la primera consulta, de los controles y de los planes de controles",
    "Si atiendes online, presencial o ambas, y dirección de la consulta",
    "Qué incluye la primera consulta, como bioimpedancia o pauta",
    "Boletas, reembolsos e isapres con las que trabajas",
    "Qué exámenes o datos debe traer la persona a la primera consulta"
  ],
  "chatbot-ia-para-podologos": [
    "Atenciones y valores: atención completa, uña encarnada, pie diabético y ortonixia",
    "Comunas y valor de la atención a domicilio",
    "Duración de cada atención, para no topar las horas",
    "Cuándo derivar a un médico, como una herida que no cicatriza",
    "Formas de pago y política de cancelación"
  ],
  "chatbot-ia-para-fonoaudiologos-y-terapeutas": [
    "Evaluaciones y sesiones que haces, con valor y duración",
    "Edades que atiendes y áreas, como lenguaje, voz, deglución o integración sensorial",
    "Si emites informes para el colegio y con cuánta anticipación se piden",
    "Boletas, reembolsos y packs de sesiones",
    "Profesionales del centro y qué días atiende cada uno"
  ],
  "chatbot-ia-para-estudios-de-pilates-y-yoga": [
    "Tipos de clase, horarios y cupo de cada una",
    "Valor de la clase de prueba, la clase suelta y los planes mensuales",
    "Cómo se reservan las clases grupales hoy, por ejemplo una app o un enlace",
    "Política de cancelación y qué pasa con las clases no usadas del plan",
    "Qué debe traer la persona y qué avisar si tiene una lesión o está embarazada"
  ]
};

const VERTICALS = {
  'chatbot-ia-para-centros-esteticos': {
    rubro: 'centros estéticos',
    singular: 'tu centro estético',
    metaTitle: 'Chatbot para Centros Estéticos con IA | WhatsApp e Instagram',
    metaDesc: 'Asistente de IA que responde precios de tratamientos y agenda horas por Instagram, WhatsApp y tu web, también de noche. Prueba la demo gratis.',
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
    metaTitle: 'Chatbot para Clínicas Dentales con IA | Agenda por WhatsApp',
    metaDesc: 'Asistente de IA que agenda horas y responde a pacientes por WhatsApp, Instagram y tu web, también fuera de horario. Prueba la demo gratis, sin registro.',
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
    metaTitle: 'Chatbot para Veterinarias con IA | Agenda por WhatsApp',
    metaDesc: 'Asistente de IA que agenda vacunas, controles y peluquería, y responde a los tutores por WhatsApp e Instagram a cualquier hora. Prueba la demo gratis.',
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
    metaTitle: 'Chatbot para Centros Médicos con IA | Agenda por WhatsApp',
    metaDesc: 'Asistente de IA que agenda horas por especialidad y responde sobre Fonasa, bonos y exámenes por WhatsApp y tu web, también de noche. Prueba la demo gratis.',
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
    metaTitle: 'Chatbot para Peluquerías y Barberías con IA | Chile',
    metaDesc: 'Asistente de IA para peluquerías y barberías: responde precios y agenda horas por Instagram y WhatsApp mientras cortas o de noche. Prueba la demo gratis.',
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
    metaTitle: 'Chatbot para Kinesiólogos con IA | Agenda por WhatsApp',
    metaDesc: 'Asistente de IA que agenda sesiones y responde sobre valores, bonos y atención a domicilio mientras atiendes, por WhatsApp y tu web. Prueba la demo gratis.',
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
    metaTitle: 'Chatbot para Psicólogos con IA | Agenda por WhatsApp',
    metaDesc: 'Asistente de IA que responde sobre valores, modalidad online y reembolsos, y agenda sesiones mientras atiendes. Para psicólogos. Prueba la demo gratis.',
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
    metaTitle: 'Chatbot para Spa y Masajes con IA | Agenda por WhatsApp',
    metaDesc: 'Asistente de IA que agenda masajes, responde precios e informa sobre gift cards por Instagram, WhatsApp y tu web, también de noche. Prueba la demo gratis.',
    h1: 'Chatbot con IA para spa y centros de masajes',
    sub: 'Responde consultas, informa sobre gift cards y agenda masajes y tratamientos a cualquier hora.',
    intro: [
      'Las consultas por masajes llegan cuando la gente tiene tiempo para pensar en descansar: de noche y los fines de semana. También preguntan por gift cards para regalar, muchas veces a última hora.',
      'Tu asistente de IA responde en el momento con tus servicios, precios y horarios, explica cómo comprar una gift card y deja la hora agendada en tu calendario.'
    ],
    example: [
      ['cli', 'Hola, ¿tienen masaje descontracturante para el sábado? ¿Y venden gift cards?'],
      ['bot', 'Hola, soy la asistente de IA del spa. El masaje descontracturante dura 60 minutos y cuesta $35.000; el sábado hay hora a las 11:00 o a las 16:00. Las gift cards se pagan por transferencia y te las enviamos por correo. ¿Te agendo una de esas horas?'],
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
  },
  'chatbot-ia-para-nutricionistas': {
    rubro: 'nutricionistas',
    singular: 'tu consulta de nutrición',
    metaTitle: 'Chatbot para Nutricionistas con IA | Agenda por WhatsApp',
    metaDesc: 'Asistente de IA que agenda consultas y controles, y responde sobre valores, planes y atención online por WhatsApp y tu web. Prueba la demo gratis.',
    h1: 'Chatbot con IA para nutricionistas',
    sub: 'Agenda consultas y controles, y responde sobre valores y modalidades mientras atiendes.',
    intro: [
      'Muchas personas deciden pedir hora con una nutricionista un domingo en la noche o después de ver una publicación en Instagram. Preguntan cuánto cuesta la primera consulta, si atiendes online, si trabajas con isapres o si haces nutrición deportiva. Si la respuesta llega al día siguiente, muchas ya agendaron en otra consulta.',
      'Tu asistente de IA responde en el momento con la información real de tu consulta (valores, planes de controles, modalidades y horarios) y deja la hora agendada en tu calendario. Tú te concentras en tus pacientes y revisas todo desde un panel.'
    ],
    example: [
      ['cli', 'Hola! ¿Cuánto sale la primera consulta? ¿Atienden online?'],
      ['bot', 'Hola, soy la asistente de IA de la consulta. La primera consulta cuesta $35.000, dura 60 minutos e incluye bioimpedancia. También puede ser online por videollamada. Hay hora el jueves a las 18:00 o el sábado a las 11:00, ¿cuál te acomoda?'],
      ['cli', 'El sábado a las 11'],
      ['bot', 'Listo, quedaste agendada el sábado a las 11:00. Si tienes exámenes de sangre recientes, tráelos.']
    ],
    solves: [
      { t: 'Agenda consultas y controles', d: 'directo en Google Calendar, sin dobles reservas.' },
      { t: 'Responde valores y modalidades', d: 'primera consulta, controles, planes, atención online y reembolsos, con tu información.' },
      { t: 'Te deja el caso ordenado', d: 'motivo de consulta, modalidad y datos de contacto antes de la primera hora.' },
      { t: 'Te avisa cuando hace falta tu criterio', d: 'deja anotadas las preguntas sobre alimentación o salud para que las respondas tú.' }
    ],
    faqs: [
      { q: '¿Puede dar pautas de alimentación o recomendar dietas?', a: 'No. No entrega indicaciones clínicas ni pautas: informa sobre tu servicio, agenda y deja anotadas las preguntas sobre alimentación para que las veas tú en la consulta.' },
      { q: '¿Sirve si atiendo online y presencial?', a: 'Sí. Informa ambas modalidades, pregunta cuál prefiere la persona y deja la hora agendada con ese dato.' },
      { q: '¿Puede informar planes o packs de controles?', a: 'Sí. Los incluimos en la información del asistente y los menciona cuando corresponde. Cuando cambian, se actualizan.' },
      { q: '¿Funciona con mi agenda actual?', a: 'La agenda automática funciona con Google Calendar, y AgendaPro se integra a pedido. Si usas otro sistema, lo revisamos contigo en la demo.' }
    ]
  },
  'chatbot-ia-para-podologos': {
    rubro: 'podólogos',
    singular: 'tu centro de podología',
    metaTitle: 'Chatbot para Podólogos con IA | Agenda por WhatsApp',
    metaDesc: 'Asistente de IA que agenda atenciones, también a domicilio, y responde valores y dudas por WhatsApp e Instagram mientras atiendes. Prueba la demo gratis.',
    h1: 'Chatbot con IA para podólogos',
    sub: 'Agenda atenciones en la consulta y a domicilio, y responde valores mientras tienes las manos ocupadas.',
    intro: [
      'Mientras atiendes no puedes tomar el celular, y muchas consultas llegan justo entonces: cuánto cuesta la atención completa, si van a domicilio, si atienden pie diabético o si hay hora mañana. Muchas veces escribe un hijo o una hija para pedir hora para su papá o su mamá, y si nadie responde, busca a otra persona.',
      'Tu asistente de IA responde en el momento con la información real de tu centro (atenciones, valores, comunas que cubres y horarios) y deja la hora agendada en tu calendario, con la dirección si es a domicilio.'
    ],
    example: [
      ['cli', 'Hola, ¿van a domicilio? Es para mi papá, tiene diabetes'],
      ['bot', 'Hola, soy la asistente de IA de la podología. Sí, vamos a domicilio en Providencia, Ñuñoa y Las Condes por $25.000, y atendemos pie diabético. El jueves hay hora a las 9:00 o a las 11:30, ¿cuál les acomoda?'],
      ['cli', 'A las 9, en Ñuñoa'],
      ['bot', 'Listo, quedó agendada la atención a domicilio el jueves a las 9:00. ¿Me dejas la dirección?']
    ],
    solves: [
      { t: 'Agenda en tu calendario', d: 'atenciones en la consulta y a domicilio, directo en Google Calendar y sin dobles reservas.' },
      { t: 'Responde valores y servicios', d: 'atención completa, uña encarnada, pie diabético y domicilio, con tu información.' },
      { t: 'Te deja la visita ordenada', d: 'nombre, comuna, dirección y motivo, para que llegues con todo claro.' },
      { t: 'Te avisa cuando hace falta una persona', d: 'si alguien describe algo que necesita tu evaluación o la de un médico, queda anotado.' }
    ],
    faqs: [
      { q: '¿Puede decir qué tratamiento necesita una uña o una herida?', a: 'No. No entrega indicaciones clínicas: informa tus servicios y valores, agenda y, si alguien describe una herida o un dolor fuerte, le entrega el mensaje de derivación que tú definas y lo deja anotado.' },
      { q: '¿Sirve si atiendo a domicilio?', a: 'Sí. Informa las comunas que cubres y el valor de la visita, y pide la dirección para dejarla en la hora agendada.' },
      { q: '¿Puede atender a familiares que piden hora para otra persona?', a: 'Sí. Pregunta el nombre de quien se atiende y deja el contacto de quien escribe.' },
      { q: '¿Funciona con mi agenda actual?', a: 'La agenda automática funciona con Google Calendar, y AgendaPro se integra a pedido. Si usas otro sistema, lo revisamos contigo en la demo.' }
    ]
  },
  'chatbot-ia-para-fonoaudiologos-y-terapeutas': {
    rubro: 'fonoaudiólogos y terapeutas',
    singular: 'tu centro terapéutico',
    crumb: 'Fonoaudiólogos y terapeutas',
    metaTitle: 'Chatbot para Fonoaudiólogos y Terapeutas con IA | Chile',
    metaDesc: 'Asistente de IA que agenda evaluaciones y sesiones, y responde a familias sobre valores, edades e informes por WhatsApp y tu web. Prueba la demo gratis.',
    h1: 'Chatbot con IA para fonoaudiólogos y terapeutas',
    sub: 'Agenda evaluaciones y sesiones, y responde a las familias mientras estás en terapia.',
    intro: [
      'Las familias suelen escribir de noche, cuando los niños ya están acostados: si atiendes a niños de cierta edad, cuánto cuesta la evaluación, si haces informes para el colegio o si hay hora en la tarde. Durante una sesión no puedes responder, y una mamá o un papá preocupado no siempre espera.',
      'Tu asistente de IA responde en el momento con la información real de tu centro (evaluaciones, sesiones, valores, edades y horarios) y deja la hora agendada en tu calendario. Sirve para fonoaudiología, terapia ocupacional y centros que trabajan con ambas.'
    ],
    example: [
      ['cli', 'Hola, mi hijo de 4 años habla poco, ¿lo pueden evaluar?'],
      ['bot', 'Hola, soy la asistente de IA del centro. Sí, atendemos niños desde los 2 años. La evaluación fonoaudiológica dura 60 minutos y cuesta $30.000. Hay hora el martes a las 17:00 o el miércoles a las 18:00, ¿cuál les acomoda?'],
      ['cli', 'El martes'],
      ['bot', 'Listo, los esperamos el martes a las 17:00.']
    ],
    solves: [
      { t: 'Agenda evaluaciones y sesiones', d: 'directo en Google Calendar, con el profesional y el horario que correspondan.' },
      { t: 'Responde a las familias', d: 'valores, edades que atiendes, informes para el colegio y reembolsos, con tu información.' },
      { t: 'Te deja el caso ordenado', d: 'nombre y edad del niño o la niña, quién es el apoderado y motivo de consulta.' },
      { t: 'Te avisa cuando hace falta tu criterio', d: 'si una familia pregunta qué terapia necesita su hijo, queda anotado para que respondas tú.' }
    ],
    faqs: [
      { q: '¿Puede decir si un niño necesita terapia?', a: 'No. No entrega indicaciones clínicas ni diagnostica: informa tus servicios, agenda la evaluación y deja anotadas las preguntas que requieren tu criterio.' },
      { q: '¿Sirve para terapia ocupacional y otras terapias?', a: 'Sí. Responde con la información de cada servicio y profesional de tu centro, sea fonoaudiología, terapia ocupacional u otra área.' },
      { q: '¿Puede informar sobre informes para el colegio?', a: 'Sí, con lo que le entregues: quién los emite, cuánto cuestan y con cuánta anticipación se piden.' },
      { q: '¿Funciona con mi agenda actual?', a: 'La agenda automática funciona con Google Calendar, y AgendaPro se integra a pedido. Si usas otro sistema, lo revisamos contigo en la demo.' }
    ]
  },
  'chatbot-ia-para-estudios-de-pilates-y-yoga': {
    rubro: 'estudios de pilates y yoga',
    singular: 'tu estudio',
    crumb: 'Pilates y yoga',
    metaTitle: 'Chatbot para Estudios de Pilates y Yoga con IA | Chile',
    metaDesc: 'Asistente de IA que responde horarios, planes y clases de prueba por Instagram y WhatsApp, y agenda clases y sesiones privadas. Prueba la demo gratis.',
    h1: 'Chatbot con IA para estudios de pilates y yoga',
    sub: 'Responde horarios, planes y clases de prueba por Instagram y WhatsApp mientras haces clases.',
    intro: [
      'Casi todas las consultas de un estudio llegan por Instagram: cuánto cuesta el plan mensual, si hay clase de prueba, a qué hora son las clases de reformer o si sirve para alguien que nunca ha hecho pilates. Muchas llegan mientras estás haciendo clases, y si la respuesta tarda, esa persona sigue mirando otros estudios.',
      'Tu asistente de IA responde en el momento con la información real de tu estudio (clases, horarios, planes y reglas de cancelación), agenda la clase de prueba o la sesión privada en tu calendario y, para las clases grupales, entrega el enlace con que reservas hoy.'
    ],
    example: [
      ['cli', 'Hola! ¿Tienen clase de prueba de reformer? Nunca he hecho pilates'],
      ['bot', 'Hola, soy la asistente de IA del estudio. Sí, la clase de prueba cuesta $8.000 y dura 50 minutos, en grupos de hasta 6 personas; es ideal para partir. Mañana hay a las 7:00 o a las 19:00, ¿cuál te acomoda?'],
      ['cli', 'A las 19'],
      ['bot', 'Listo, quedaste agendada para tu clase de prueba mañana a las 19:00. Trae calcetines antideslizantes.']
    ],
    solves: [
      { t: 'Responde horarios y planes', d: 'clases, planes mensuales, clase de prueba y reglas de cancelación, con tu información.' },
      { t: 'Agenda clases de prueba y sesiones privadas', d: 'directo en Google Calendar, sin dobles reservas.' },
      { t: 'Ordena a quién responder primero', d: 'sabes qué clase o plan le interesa a cada persona y cómo contactarla.' },
      { t: 'Te avisa cuando hace falta una persona', d: 'si alguien tiene una lesión, está embarazada o pregunta algo que no está en la información.' }
    ],
    faqs: [
      { q: '¿Puede manejar los cupos de las clases grupales?', a: 'Hoy la agenda automática reserva horas libres de Google Calendar, como clases de prueba o sesiones privadas. Para las clases grupales con cupos, el asistente informa horarios y entrega el enlace o la app con que reservas hoy.' },
      { q: '¿Sirve si mis alumnas me escriben por Instagram?', a: 'Sí. Responde mensajes directos de Instagram, además de WhatsApp, Facebook y el chat de tu sitio web, según el plan que elijas.' },
      { q: '¿Puede recomendar ejercicios si alguien tiene una lesión?', a: 'No. No entrega indicaciones clínicas ni de ejercicio: le pide que te avise antes de la clase y deja la consulta anotada para que la respondas tú.' },
      { q: '¿Puede informar promociones o planes nuevos?', a: 'Sí. Los incluimos en la información del asistente y los menciona cuando corresponde. Cuando cambian, se actualizan.' }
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
    metaTitle: 'Chatbot de WhatsApp con IA para Pymes en Chile',
    metaDesc: 'Chatbot con IA que responde el WhatsApp de tu pyme, entiende notas de voz y agenda horas en tu calendario, también de noche. Prueba la demo gratis.',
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
  },
  'agendar-horas-por-whatsapp': {
    rubro: 'pymes',
    singular: 'tu negocio',
    crumb: 'Agendar por WhatsApp',
    metaTitle: 'Agendar Horas por WhatsApp con IA | Chile',
    metaDesc: 'Tus clientes piden hora por WhatsApp y un asistente de IA la deja en tu Google Calendar, solo en horas libres, también de noche. Prueba la demo gratis.',
    h1: 'Agendar horas por WhatsApp con IA',
    sub: 'Tus clientes piden hora por WhatsApp y el asistente la deja en tu Google Calendar, solo en horas que de verdad están libres.',
    problemTitle: 'Pedir hora no debería esperar a que contestes',
    intro: [
      'Para tomar una hora por WhatsApp hacen falta varios mensajes: qué día, qué hora, a nombre de quién. Si cada respuesta tarda, la persona termina reservando en otro lado.',
      'Tu asistente de IA revisa tu calendario en el momento, ofrece solo horas libres dentro de tu horario y deja la reserva anotada con el nombre y el servicio. Tú la ves en Google Calendar como cualquier otra.'
    ],
    example: [
      ['cli', 'Hola, ¿tienen hora mañana para corte?'],
      ['bot', 'Hola, soy la asistente de IA de la barbería. Mañana hay a las 11:00, 15:30 o 18:00, ¿cuál te acomoda?'],
      ['cli', 'A las 18, a nombre de Tomás'],
      ['bot', 'Listo, Tomás. Quedaste mañana a las 18:00 para corte.']
    ],
    solves: [
      { t: 'Ofrece solo horas libres', d: 'revisa tu Google Calendar justo antes de ofrecer y de reservar, sin dobles reservas.' },
      { t: 'Deja la reserva completa', d: 'con nombre, servicio y canal, en tu calendario.' },
      { t: 'Respeta tu horario', d: 'días cerrados, colación y nada que empiece en menos de una hora.' },
      { t: 'Recuerda la hora el día antes', d: 'si la persona deja su correo. Si mueves la hora en tu calendario, el recordatorio la sigue.' }
    ],
    checklistLead: 'Para que agende solo, esto es lo que suele hacer falta:',
    checklist: [
      'Tu Google Calendar, compartido con nuestra cuenta con permiso para hacer cambios',
      'Tu horario por día, con colación y días cerrados',
      'Qué servicios se pueden agendar y cuánto dura cada uno',
      'El número de WhatsApp que usarás y tu cuenta de empresa en Meta',
      'Cómo te avisamos cuando alguien necesita a una persona'
    ],
    faqTitle: 'Preguntas frecuentes sobre agendar por WhatsApp',
    ctaTitle: 'Mira cómo funcionaría con tu agenda',
    relatedTitle: 'Por rubro y por canal',
    faqs: [
      { q: '¿Qué plan incluye la agenda automática?', a: 'El Recomendado y el Experto. Los dos agendan por WhatsApp, Instagram, Messenger y el chat de tu sitio web.' },
      { q: '¿Puede cambiar o cancelar una hora?', a: 'Hoy no. Si alguien pide cambiarla, deja el mensaje anotado para tu equipo y la mueves tú en tu calendario.' },
      { q: '¿Y si alguien reserva muchas horas?', a: 'Cada persona puede reservar hasta 3 horas al día. Si necesita más, deja el mensaje anotado para tu equipo.' },
      { q: '¿Funciona con AgendaPro u otro sistema?', a: 'La agenda automática funciona con Google Calendar. AgendaPro se integra a pedido. Con otro sistema, el asistente entrega el enlace con que reservas hoy.' }
    ]
  },
  'chatbot-instagram-para-negocios': {
    rubro: 'pymes',
    singular: 'tu negocio',
    crumb: 'Instagram',
    metaTitle: 'Chatbot de Instagram con IA para Responder DMs | Chile',
    metaDesc: 'Asistente de IA que responde los mensajes directos de Instagram de tu negocio con tu información y agenda horas en tu calendario. Prueba la demo gratis.',
    h1: 'Chatbot de Instagram con IA para tu negocio',
    sub: 'Responde los DM de tu negocio con tus precios, horarios y servicios, y agenda la hora mientras tú sigues trabajando.',
    problemTitle: 'Los “precio?” que se quedan sin respuesta',
    intro: [
      'En Instagram la consulta llega corta y en cualquier momento: “precio?”, “¿hay hora el sábado?”. Si no respondes pronto, esa persona sigue mirando otras cuentas.',
      'Tu asistente de IA responde los mensajes directos con tu información real, agenda la hora en tu calendario y te deja responder a ti cuando quieras.'
    ],
    example: [
      ['cli', 'Hola! precio de las uñas acrílicas?'],
      ['bot', 'Hola, soy la asistente de IA de Uñas Malva. Las acrílicas cuestan $22.000 y duran unas 2 horas. ¿Te busco una hora?'],
      ['cli', 'Sí, el viernes en la tarde'],
      ['bot', 'El viernes hay a las 16:00. ¿A nombre de quién la dejo?']
    ],
    solves: [
      { t: 'Responde los DM con tu información', d: 'precios, servicios, horarios y dirección, en el tono de tu cuenta.' },
      { t: 'Espera a que terminen de escribir', d: 'si alguien manda tres mensajes seguidos, responde una vez a todo.' },
      { t: 'Agenda en tu calendario', d: 'directo en Google Calendar, sin dobles reservas.' },
      { t: 'Te deja responder a ti', d: 'si escribes tú desde Instagram, el asistente no se mete en esa conversación.' },
      { t: 'Te avisa cuando hace falta una persona', d: 'si alguien quiere hablar con tu equipo o pregunta algo que no está en la información.' }
    ],
    checklistLead: 'Para conectarlo a tu Instagram, esto es lo que suele hacer falta:',
    checklist: [
      'Tu cuenta de Instagram profesional; si hoy es personal, te mostramos cómo cambiarla',
      'Tus servicios o productos, con precios y horarios',
      'Las preguntas que más te llegan por mensaje directo, con tu respuesta',
      'Tu enlace de reservas o catálogo, si tienes uno',
      'Cómo te avisamos cuando alguien necesita a una persona'
    ],
    faqTitle: 'Preguntas frecuentes sobre el chatbot de Instagram',
    ctaTitle: 'Mira cómo funcionaría en tu Instagram',
    relatedTitle: 'Por rubro y por canal',
    faqs: [
      { q: '¿Responde los comentarios de las publicaciones?', a: 'No. Responde los mensajes directos. Los comentarios los sigues respondiendo tú.' },
      { q: '¿Entiende audios o fotos por Instagram?', a: 'Hoy responde los mensajes de texto. Las notas de voz las entiende solo en WhatsApp. Si alguien manda un audio o una foto por Instagram, lo ves tú en tu bandeja.' },
      { q: '¿Tengo que darles mi contraseña?', a: 'No. La conexión la autorizas tú desde tu propia cuenta de Meta, y puedes desconectarnos cuando quieras.' },
      { q: '¿Qué plan incluye Instagram?', a: 'El Recomendado y el Experto. Los dos también responden WhatsApp y Messenger, y agendan en tu calendario.' }
    ]
  },
  'atencion-fuera-de-horario': {
    rubro: 'pymes',
    singular: 'tu negocio',
    crumb: 'Fuera de horario',
    metaTitle: 'Responder Mensajes Fuera de Horario con IA | Chile',
    metaDesc: 'Un asistente de IA responde de noche, el fin de semana y mientras atiendes, por WhatsApp, Instagram y tu web, y agenda horas. Prueba la demo gratis.',
    h1: 'Responde los mensajes que llegan fuera de horario',
    sub: 'Un asistente de IA contesta de noche, el fin de semana y mientras atiendes, con tu información, y deja la hora agendada.',
    problemTitle: 'Lo que llega cuando no estás',
    intro: [
      'Muchas consultas llegan cuando nadie puede responder: de noche, el domingo o justo cuando estás atendiendo. Al otro día, esa persona ya reservó en otro lado o se olvidó.',
      'Tu asistente de IA responde en el momento con tu información real y agenda en tu calendario. En la mañana ves cada conversación en tu panel y retomas solo las que te necesitan.'
    ],
    example: [
      ['cli', '¿Atienden mañana domingo?'],
      ['bot', 'Hola, soy la asistente de IA de la consulta. Los domingos está cerrado. El lunes hay hora a las 8:00 o a las 18:30, ¿te sirve alguna?'],
      ['cli', 'El lunes a las 8, soy Javiera'],
      ['bot', 'Listo, Javiera. Te esperamos el lunes a las 8:00.']
    ],
    solves: [
      { t: 'Responde a cualquier hora', d: 'de noche, el fin de semana y en feriados, con tu información.' },
      { t: 'Agenda para el próximo día hábil', d: 'solo en horas libres de tu Google Calendar.' },
      { t: 'No inventa lo que no sabe', d: 'si preguntan algo que no está en tu información, lo deja anotado y te avisamos.' },
      { t: 'En la mañana ves todo', d: 'cada conversación queda en tu panel, con quién escribió y qué pidió.' }
    ],
    checklistLead: 'El asistente responde solo con lo que le entregas. Esto es lo que suele hacer falta:',
    checklist: [
      'Tu horario de atención, con feriados y días cerrados',
      'Tus servicios o productos, con precios y duración',
      'Qué responder ante una urgencia, como un teléfono de turno',
      'Los canales donde te escriben: WhatsApp, Instagram, Facebook o tu web',
      'Cómo te avisamos cuando alguien necesita a una persona'
    ],
    faqTitle: 'Preguntas frecuentes sobre atender fuera de horario',
    ctaTitle: 'Mira cómo respondería cuando no estás',
    relatedTitle: 'Por rubro y por canal',
    faqs: [
      { q: '¿Responde también en horario de atención?', a: 'Sí, a toda hora. Mientras atiendes, puedes responder tú cualquier conversación y el asistente no se mete en ella.' },
      { q: '¿Qué pasa con una urgencia de noche?', a: 'Responde lo que tú definas para urgencias, como el teléfono de un servicio de turno o el 131. No da indicaciones médicas.' },
      { q: '¿En qué canales responde?', a: 'En el chat de tu sitio web en todos los planes. WhatsApp, Instagram y Messenger, en el Recomendado y el Experto.' }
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

// Los enlaces a la demo y a WhatsApp se repiten en la apertura y en la conversación.
function demoDe(slug) {
  const key = DEMO_KEYS.find((k) => DEMO_BUSINESSES[k].slug === slug);
  if (key) return { negocio: DEMO_BUSINESSES[key], href: `/demo?rubro=${key}`, wa: demoWhatsappLink(key) };
  // La página de WhatsApp no es de un rubro: lleva a elegir uno.
  return { negocio: null, href: '/demo', wa: `https://wa.me/${ATIENDEME_WHATSAPP}?text=${encodeURIComponent('Quiero probar una demo')}` };
}

function renderVerticalPage(v) {
  const faqs = [...v.faqs, ...SHARED_FAQS];
  const url = `${SITE}/${v.slug}`;
  const escena = ESCENAS[v.slug];
  const { negocio, href: demoHref, wa: demoWa } = demoDe(v.slug);
  const checklist = v.checklist || VERTICAL_CHECKLISTS[v.slug];
  const chips = negocio
    ? negocio.sugerencias.map((q) => `<a href="${demoHref}&amp;pregunta=${encodeURIComponent(q)}">${q}</a>`)
    : DEMO_KEYS.map((k) => `<a href="/demo?rubro=${k}">${DEMO_BUSINESSES[k].rubro}</a>`);
  // Los rubros enlazan la página de WhatsApp donde nombran el canal.
  const whatsappLink = v.slug === 'chatbot-whatsapp-para-pymes' ? 'WhatsApp' : '<a href="/chatbot-whatsapp-para-pymes">WhatsApp</a>';
  const otros = VERTICAL_SLUGS.filter((slug) => slug !== v.slug).map((slug) => [slug, shortName(VERTICALS[slug])]);
  // Todas enlazan a las páginas por tema (menos a sí misma).
  otros.push(...TOPIC_SLUGS.filter((slug) => slug !== v.slug).map((slug) => [slug, TOPIC_PAGES[slug].crumb]));
  return `${pageHead({ title: v.metaTitle, desc: v.metaDesc, url, ld: structuredData(v, faqs) })}
<main id="contenido">
<section class="por"><div class="in"><div class="tx"><nav class="migas" aria-label="Migas de pan"><a href="/">Inicio</a> / ${v.crumb || shortName(v)}</nav><h1>${v.h1}</h1><p class="sub">${v.sub}</p><div class="acc"><a class="btn" href="${demoHref}">Probar demo gratis</a><a class="mas" href="/#contacto">Agendar llamada${I.chev}</a></div></div><figure class="fono"><span><img src="/landing/rubros/${v.slug}.webp" srcset="/landing/rubros/${v.slug}-700.webp 700w, /landing/rubros/${v.slug}.webp 1000w" sizes="(max-width:834px) min(84vw,400px), min(560px,46vw)" width="1000" height="1700" fetchpriority="high" alt="Teléfono con una conversación de ejemplo: ${escena.fono.nombre} responde por ${escena.fono.canal} con su asistente de IA"></span></figure></div></section>
<section class="sec"><div class="in"><h2>${v.problemTitle || 'Las consultas que se quedan sin respuesta.'}</h2><div class="dicho">${v.intro.map((p) => `<p>${p}</p>`).join('')}</div></div></section>
<section class="sec rub"><div class="in"><h2 class="cen">Pregunta, respuesta, hora tomada.</h2><div class="conv cnv">${v.example.map(([quien, texto]) => `<p class="${quien === 'bot' ? 'b' : 'a'}"><span class="sr-only">${quien === 'bot' ? 'Asistente de IA' : 'Cliente'}: </span>${texto}</p>`).join('')}</div><p class="muestra">Ejemplo ilustrativo: no es un cliente real. Los precios y horarios son de muestra.</p>
<div class="prueba"><h3>${negocio ? 'Ahora pregunta tú.' : 'Pruébalo con tu rubro.'}</h3><p>${negocio ? `${negocio.nombre} es un negocio de ejemplo. Le responde el mismo asistente de IA que instalamos, sin registro.` : 'Cada uno es un negocio de ejemplo. Le responde el mismo asistente de IA que instalamos, sin registro.'}</p><div class="sug">${chips.join('')}</div><div class="acc"><a class="btn" href="${demoHref}">Probar en la web</a><a class="mas" href="${demoWa}" target="_blank" rel="noopener">Probar en WhatsApp${I.chev}</a></div></div></div></section>
<section class="sec"><div class="in"><h2 class="cen">Qué hace por ${v.singular}.</h2><div class="mos${v.solves.length === 5 ? ' cinco' : ''}">${v.solves.map((x, k) => tarjeta(x.t + '.', x.d.charAt(0).toUpperCase() + x.d.slice(1), escena.vis[k], { pausa: k === 0 })).join('')}</div></div></section>
<section class="sec gri"><div class="in dos"><div><h2>Lo que cargamos para ${v.singular}.</h2><p class="lead">${v.checklistLead || `El asistente responde solo con lo que le entregas. Esto es lo que suele hacer falta en ${v.rubro}.`}</p></div><ul class="renglones">${checklist.map((t) => `<li>${I.listo}<span>${t}</span></li>`).join('')}</ul></div></section>
<section class="sec"><div class="in"><h2 class="cen">Tú nos cuentas. Nosotros lo armamos.</h2><div class="pas"><div class="linea" aria-hidden="true"></div><div class="tres"><div><h3>Conversamos</h3><p>Nos cuentas cómo funciona ${v.singular}: servicios, precios, horarios y el tono con que hablas a tus clientes.</p></div><div><h3>Lo configuramos</h3><p>Cargamos esa información y lo conectamos a tus canales: sitio web, ${whatsappLink}, Instagram y Facebook, según el plan.</p></div><div><h3>Empieza a atender</h3><p>Responde y agenda. Tú ves cada conversación en tu panel y te avisamos cuando alguien pide hablar con una persona.</p></div></div></div></div></section>
<section class="sec pre" id="precios"><div class="in"><h2 class="cen">Elige tu plan.</h2><p class="lead cen">Un pago único al contratar, en 1 o 2 cuotas, y después solo la mensualidad. Sin contratos largos: cancelas cuando quieras.</p>${fillPrices(planes('/#contacto'))}<p class="web letra">Si la persona deja su correo, le llega un recordatorio el día anterior.</p><p class="web letra"><a href="/cuanto-cuesta-un-chatbot-de-whatsapp">Cuánto cuesta en total, con IVA y lo que cobra Meta por WhatsApp</a></p></div></section>
<section class="sec" id="faq"><div class="in"><h2 class="cen">${v.faqTitle || `Preguntas frecuentes de ${v.rubro}`}.</h2>${preguntas(faqs.map((f) => [f.q, f.a]))}</div></section>
<section class="sec gri"><div class="in"><h2>${v.relatedTitle || 'También para otros rubros'}.</h2><nav class="otros" aria-label="Otros rubros y temas">${otros.map(([slug, n]) => `<a href="/${slug}">${n}${I.chev}</a>`).join('')}</nav></div></section>
${cierre(`${v.ctaTitle || `Mira cómo funcionaría en ${v.singular}`}.`, 'En una llamada de 20 minutos por video vemos tu caso en vivo.', `<a class="btn bl" href="/#contacto">Agendar llamada gratis</a><a class="mas" href="mailto:hola@atiendemelapyme.cl">Escribir a hola@atiendemelapyme.cl${I.chev}</a>`)}
</main>
${SHARED_FOOTER}
<script>${SHARED_SCRIPT}</script>
${VIDA_JS}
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

const DEMO_PAGE_STYLE = `.demo>.in{grid-template-columns:minmax(0,1.06fr) minmax(0,.94fr);min-height:max(700px,min(100svh,960px))}
.demo h1{font-size:clamp(42px,5vw,72px)}.demo .sub{max-width:22em}
.demo-rubros{display:flex;flex-wrap:wrap;gap:10px;margin-top:34px;max-width:600px}
.demo-rubro{display:flex;align-items:center;min-height:46px;padding:10px 20px;border:0;border-radius:99px;background:#ffffff1f;color:#fff;font-size:var(--t2);font-weight:500;letter-spacing:-.016em;cursor:pointer;transition:background-color .2s,color .2s}
.demo-rubro:hover{background:#ffffff33}
.demo-rubro[aria-pressed="true"]{background:#fff;color:var(--az);view-transition-name:rubro-elegido}
.demo .acc{margin-top:26px}
.demo .fono{display:grid;place-items:center;padding-block:40px 44px}
.demo .fono::before{width:min(740px,52vw);translate:-40% -50%}
.marco{position:relative;width:min(100%,420px);height:min(800px,100svh - 136px);min-height:560px;padding:11px;border-radius:58px;background:#000;box-shadow:0 0 0 2px #8a8581,0 0 0 5px #4b4845,0 50px 90px -30px #000c}
.js .marco{animation:llega 1.1s var(--ease) .1s backwards}
.demo-chat{view-transition-name:demo-chat}
.demo-chat{display:flex;flex-direction:column;height:100%;background:#fff;color:var(--az);border-radius:47px;overflow:hidden}
.demo-head{display:flex;align-items:center;gap:12px;padding:20px 18px 13px;border-bottom:1px solid var(--lu)}
.demo-head div{flex:1}.demo-head b{display:block;font-weight:600;font-size:var(--t2);letter-spacing:-.02em;line-height:1.25}.demo-head small{display:block;font-size:var(--t1);color:var(--gr)}
.demo-ini{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--az);color:#fff;font-size:var(--t2);font-weight:600;flex:none}
.demo-log{flex:1;overflow-y:auto;padding:16px 14px;display:flex;flex-direction:column;gap:8px;overscroll-behavior:contain}
.demo-msg{max-width:80%;padding:10px 15px;border-radius:21px;font-size:var(--t2);line-height:1.35;white-space:pre-wrap;overflow-wrap:anywhere}
.js .demo-msg{animation:su .45s var(--ease) backwards}
.demo-msg.user{align-self:flex-end;background:var(--ro);color:#fff}
.demo-msg.bot{align-self:flex-start;background:#ECECF0}
.demo-msg.note{align-self:center;max-width:94%;padding:4px 6px 8px;font-size:var(--t1);line-height:1.4;text-align:center;color:var(--gr)}
.demo-msg.typing{display:flex;gap:5px;padding:16px}
.demo-msg.typing i{width:8px;height:8px;border-radius:50%;background:var(--pu);animation:pu 1s ease-in-out infinite}
.demo-msg.typing i:nth-child(2){animation-delay:.15s}
.demo-msg.typing i:nth-child(3){animation-delay:.3s}
.demo-chips{display:flex;flex-wrap:wrap;gap:8px;padding:4px 14px 12px}.demo-chips:empty{padding:0}
.demo-chips button{min-height:44px;padding:8px 16px;border:1px solid var(--li);border-radius:99px;background:#fff;color:var(--ro);font-size:var(--t2);font-weight:500;letter-spacing:-.016em;cursor:pointer;transition:background-color .2s,color .2s,border-color .2s}
.demo-chips button:hover{background:var(--ro);border-color:var(--ro);color:#fff}
.demo-form{display:flex;align-items:center;gap:9px;padding:8px 12px 20px 14px}
.demo-form input{flex:1;min-width:0;min-height:46px;padding:10px 18px;border:1px solid var(--li);border-radius:99px;background:#fff;color:var(--az);font-size:var(--t2);}
.demo-form input:focus{outline:2px solid var(--ro);outline-offset:0;border-color:transparent}
.demo-form button{display:grid;place-items:center;flex:none;width:46px;height:46px;border:0;border-radius:50%;background:var(--ro);color:#fff;cursor:pointer;transition:background-color .2s}.demo-form button svg{width:23px}
.demo-form button:hover{background:var(--ro2)}.demo-form button:disabled{opacity:.45;cursor:wait}
.demo-nota{padding:26px 22px;background:var(--az);color:var(--cl);font-size:var(--t1);line-height:1.5;text-align:center}.demo-nota p{max-width:52em;margin:auto}
@media(min-width:835px){body #cookie-banner{left:20px;right:auto}}
@media(max-width:834px){.demo>.in{grid-template-columns:minmax(0,1fr);min-height:0}.demo .tx{text-align:left}.demo .sub{margin-inline:0}.demo .acc{align-items:flex-start;justify-content:flex-start;margin-top:16px}.demo-rubros{flex-wrap:nowrap;overflow-x:auto;margin:26px -22px 0;padding:4px 22px;max-width:none;scrollbar-width:none}.demo-rubro{flex:none}.demo .fono{height:auto;margin-top:0;padding-block:22px 40px}.demo .fono::before{width:150vw;translate:-50% -30%}.marco{height:min(680px,100svh - 90px);min-height:480px;border-radius:46px;padding:8px}.demo-chat{border-radius:38px}}`;

// El chat de la página. Sin dependencias; los rubros llegan como JSON.
const DEMO_PAGE_SCRIPT = `(function(){
${FUNDIR_JS}
var data = JSON.parse(document.getElementById('demoData').textContent);
var keys = Object.keys(data);
var log = document.getElementById('demoLog'), chips = document.getElementById('demoChips');
var form = document.getElementById('demoForm'), input = document.getElementById('demoInput'), sendBtn = document.getElementById('demoSend');
var nameEl = document.getElementById('demoName'), iniEl = document.getElementById('demoIni'), waEl = document.getElementById('demoWa');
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
  document.querySelectorAll('.demo-rubro').forEach(function(b){ var si = b.dataset.key === key; b.setAttribute('aria-pressed', si ? 'true' : 'false'); if (si) b.parentNode.scrollTo({ left: b.offsetLeft - b.parentNode.offsetLeft - 40 }); });
  var d = data[key];
  nameEl.textContent = d.nombre; iniEl.textContent = d.ini;
  waEl.href = d.wa;
  add('note', 'Negocio de ejemplo. Escríbele como si fueras su cliente.');
  // El saludo va también en el historial: así la primera respuesta no vuelve a presentarse.
  var saludo = 'Hola, soy la asistente de IA de ' + d.nombre + '. ¿En qué te ayudo?';
  add('bot', saludo);
  messages.push({ role: 'assistant', content: saludo });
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
var url = new URLSearchParams(location.search), wanted = url.get('rubro');
select(keys.indexOf(wanted) >= 0 ? wanted : keys[0], false);
// Las páginas de rubro traen una pregunta escrita: queda en el campo, la persona decide si la envía.
var pregunta = (url.get('pregunta') || '').slice(0, 200);
if (pregunta && keys.indexOf(wanted) >= 0) { input.value = pregunta; setChips([]); }
// Quien llega con un rubro elegido (desde el inicio o una página de rubro) parte en el chat,
// para que vea el rubro que tocó llegar a su lugar. Recargar o volver atrás respeta el scroll.
var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
if (keys.indexOf(wanted) >= 0 && !location.hash && (!nav || nav.type === 'navigate')) { var sec = document.getElementById('probar'); if (sec && sec.getBoundingClientRect().top > innerHeight * .3) sec.scrollIntoView({ block: 'start' }); }
})();`;

export function renderDemoPage() {
  const url = `${SITE}/demo`;
  const title = 'Prueba gratis un chatbot con IA | Atiéndeme la Pyme';
  const desc = 'Chatea ahora con el asistente de IA de un negocio de ejemplo de tu rubro: peluquería, dental, centro médico, estética, veterinaria y más. Sin registro.';
  const data = Object.fromEntries(DEMO_KEYS.map((key) => {
    const d = DEMO_BUSINESSES[key];
    return [key, { nombre: d.nombre, rubro: d.rubro, ini: ESCENAS[d.slug].fono.ini, sugerencias: d.sugerencias, wa: demoWhatsappLink(key) }];
  }));
  const rubros = DEMO_KEYS.map((key) => {
    const d = DEMO_BUSINESSES[key];
    return `<button type="button" class="demo-rubro" data-key="${key}" aria-pressed="false">${d.rubro}</button>`;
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
<main id="contenido">
<section class="por demo"><div class="in"><div class="tx"><nav class="migas" aria-label="Migas de pan"><a href="/">Inicio</a> / Probar demo</nav><h1>Escríbele como si fueras tu cliente.</h1><p class="sub">Elige un rubro y pregunta precios, horarios o pide una hora. Responde el mismo asistente de IA que instalamos en tu negocio. Gratis y sin registro.</p><div class="demo-rubros" role="group" aria-label="Rubro del negocio de ejemplo">${rubros}</div><div class="acc"><a class="mas" id="demoWa" href="https://wa.me/${ATIENDEME_WHATSAPP}" target="_blank" rel="noopener">Prefiero probarlo en WhatsApp${I.chev}</a></div></div>
<div class="fono" id="probar"><div class="marco"><div class="demo-chat"><div class="demo-head"><span class="demo-ini" id="demoIni" aria-hidden="true"></span><div><b id="demoName">Negocio de ejemplo</b><small>Asistente de IA, negocio ficticio</small></div></div>
<div class="demo-log" id="demoLog" aria-live="polite" tabindex="0" aria-label="Conversación"></div><div class="demo-chips" id="demoChips"></div>
<form class="demo-form" id="demoForm" autocomplete="off"><label for="demoInput" class="sr-only">Tu mensaje</label><input id="demoInput" name="mensaje" maxlength="600" placeholder="Escribe un mensaje" enterkeyhint="send" required><button id="demoSend" type="submit" aria-label="Enviar">${I.sube}</button></form></div></div></div></div></section>
<div class="demo-nota"><p>Negocio de ejemplo: los precios y horarios son de muestra y no se reserva nada real. No guardamos esta conversación; no escribas datos personales.</p></div>
<section class="sec"><div class="in"><h2 class="cen">Lo mismo, con tu información.</h2><div class="mos tri">
${tarjeta('Responde lo que tú le entregas.', 'Servicios, precios, horarios y políticas. Si algo no está, lo dice y le avisa a tu equipo, en vez de inventar.', ['chat', 'mar', ['¿Atienden con mi seguro?', 'Ese dato no lo tengo. Le aviso al equipo para que te responda.']], { pausa: true })}
${tarjeta('Agenda en tu calendario.', 'Se conecta a tu Google Calendar y solo ofrece horas libres. En esta demo las horas son de ejemplo.', ['agenda', 'dur', [['9:00', 'Control', 'Paula'], ['10:00', 'Evaluación', 'Rodrigo'], ['11:00', 'Limpieza', 'Camila', 1], ['12:30', 'Control', 'Antonia']]])}
${tarjeta('Te avisa cuando haces falta.', 'Si alguien pide hablar con tu equipo, te llega un correo con su mensaje y el enlace a la conversación.', ['aviso', '', ['Una persona te necesita', 'Camila pregunta por su seguro. Tu asistente no tenía ese dato y te dejó el mensaje.']])}
</div></div></section>
${cierre('¿Lo quieres para tu negocio?', 'En una llamada de 20 minutos por video lo vemos con tu caso.', `<a class="btn bl" href="/#contacto">Agendar llamada gratis</a><a class="mas" href="/#precios">Ver planes y precios${I.chev}</a>`)}
</main>
${SHARED_FOOTER}
<script type="application/json" id="demoData">${jsonLd(data)}</script>
<script>${SHARED_SCRIPT}</script>
<script>${DEMO_PAGE_SCRIPT}</script>
${VIDA_JS}
${CONSENT_SNIPPET}
</body></html>`;
}
