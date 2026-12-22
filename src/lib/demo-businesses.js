// src/lib/demo-businesses.js
// Negocios FICTICIOS para que un dueño de pyme pruebe el asistente de IA de su
// rubro: en la web (/demo, api/demo.js) y en el WhatsApp de Atiéndeme la Pyme
// ("Quiero probar la demo de peluquería", ver api/whatsapp.js).
//
// El bot es el mismo que el de un cliente real (buildClientPrompt), con el modo
// demo: no hay calendario (la agenda se simula y se avisa) y nadie del negocio
// responde. Los precios y horarios son de muestra (PRODUCT.md: nada se presenta
// como cliente real). Los nombres llevan "(demo)" en la interfaz y el aviso de IA.

import { buildClientPrompt } from './dominga-prompt.js';

// Orden = orden de la página /demo. `slug` enlaza con la página de rubro
// (vertical-pages.js). `sugerencias`: hasta 3, de máx. 20 caracteres (botones de WhatsApp).
export const DEMO_BUSINESSES = {
  peluqueria: {
    rubro: 'Peluquería y barbería',
    nombre: 'Peluquería Tijera Feliz',
    emoji: '✂️',
    slug: 'chatbot-ia-para-peluquerias-y-barberias',
    palabras: /peluquer|barber/i,
    sugerencias: ['¿Precio corte mujer?', '¿Hay hora el sábado?', '¿Hacen mechas?'],
    info: `Peluquería y barbería de barrio en Santiago (negocio de ejemplo).
Servicios y precios:
- Corte de mujer: $18.000 (45 min, incluye lavado)
- Corte de hombre: $10.000 (30 min)
- Perfilado de barba: $7.000 (20 min). Corte + barba: $15.000
- Color de raíz: $28.000 (90 min)
- Mechas o balayage: desde $45.000 según largo (2 a 3 horas; se confirma en una evaluación gratis de 10 minutos)
- Brushing: $12.000 (30 min)
Horario: martes a sábado de 10:00 a 20:00. Domingo y lunes cerrado.
Pagos: débito, crédito y transferencia.
Cancelaciones: avisar con 24 horas de anticipación.
Estilistas: Cata (color y mechas) y Nico (cortes de hombre y barba).`
  },
  dental: {
    rubro: 'Clínica dental',
    nombre: 'Clínica Dental Sonrisa',
    emoji: '🦷',
    slug: 'chatbot-ia-para-clinicas-dentales',
    palabras: /dent|odont/i,
    sugerencias: ['¿Precio limpieza?', 'Me duele una muela', '¿Hora el lunes?'],
    info: `Clínica dental en Santiago (negocio de ejemplo).
Prestaciones y precios particulares:
- Evaluación con odontólogo general: $15.000 (30 min)
- Limpieza (destartraje y pulido): $35.000 (45 min)
- Blanqueamiento en clínica: $150.000 (incluye evaluación previa)
- Tapadura (resina) simple: desde $40.000, el valor exacto se da en la evaluación
- Evaluación de ortodoncia: $20.000
- Urgencia dental (dolor, pieza rota): se atiende el mismo día si hay cupo; valor desde $25.000
Horario: lunes a viernes de 9:00 a 19:00 y sábado de 9:00 a 13:00.
Previsión: atención particular; no atendemos con bono Fonasa. Entregamos boleta para pedir reembolso a tu Isapre o seguro.
Pagos: débito, crédito (hasta 6 cuotas sin interés en tratamientos sobre $200.000) y transferencia.
No damos diagnósticos por chat: eso lo hace el odontólogo en la evaluación.`
  },
  medico: {
    rubro: 'Centro médico',
    nombre: 'Centro Médico Los Aromos',
    emoji: '🩺',
    slug: 'chatbot-ia-para-centros-medicos',
    palabras: /m[eé]dic/i,
    sugerencias: ['¿Atienden Fonasa?', 'Hora con pediatra', '¿Toman exámenes?'],
    info: `Centro médico ambulatorio en Santiago (negocio de ejemplo).
Especialidades y valor particular de la consulta:
- Medicina general: $25.000
- Pediatría: $35.000
- Ginecología: $40.000
- Nutrición: $30.000
Previsión: atendemos Fonasa con bono (modalidad libre elección) e Isapres; el copago depende de tu plan y se calcula en recepción.
Toma de muestras: lunes a viernes de 7:30 a 10:00, sin hora previa. Para exámenes de sangre se viene en ayunas de 8 horas. Se necesita la orden médica.
Horario de consultas: lunes a viernes de 8:00 a 20:00 y sábado de 9:00 a 14:00.
Urgencias: no somos servicio de urgencia. Ante una emergencia, llamar al 131 (SAMU) o ir al servicio de urgencia más cercano.
No damos diagnósticos ni indicaciones médicas por chat.`
  },
  estetica: {
    rubro: 'Centro estético',
    nombre: 'Centro Estético Piel Serena',
    emoji: '✨',
    slug: 'chatbot-ia-para-centros-esteticos',
    palabras: /est[eé]tic/i,
    sugerencias: ['¿Limpieza facial?', '¿Depilación láser?', '¿Tienen packs?'],
    info: `Centro estético en Santiago (negocio de ejemplo).
Tratamientos y precios:
- Limpieza facial profunda: $35.000 (60 min)
- Depilación láser diodo: axilas $20.000 por sesión, rebaje $25.000, piernas completas $55.000. Pack de 6 sesiones con 20% de descuento. Se recomiendan 6 a 8 sesiones, cada 4 a 6 semanas.
- Masaje reductor: $28.000 (50 min). Pack de 10 sesiones: $240.000
- Lifting de pestañas: $25.000 (60 min)
- Evaluación: gratis, 15 minutos
Horario: lunes a sábado de 10:00 a 19:00.
Antes de depilación láser: no tomar sol 15 días antes y venir con la zona rasurada.
Pagos: débito, crédito y transferencia. Los packs se pagan al inicio.
Contraindicaciones o resultados específicos los evalúa la especialista en la evaluación gratuita.`
  },
  veterinaria: {
    rubro: 'Veterinaria',
    nombre: 'Veterinaria Patitas del Valle',
    emoji: '🐾',
    slug: 'chatbot-ia-para-veterinarias',
    palabras: /veterin|mascota/i,
    sugerencias: ['¿Precio vacunas?', 'Mi perro no come', '¿Peluquería canina?'],
    info: `Veterinaria de barrio en Santiago (negocio de ejemplo). Atiende perros y gatos.
Servicios y precios:
- Consulta general: $20.000 (30 min)
- Vacuna antirrábica: $12.000. Vacuna óctuple (perros) o triple felina (gatos): $18.000
- Desparasitación interna: desde $6.000 según peso
- Peluquería canina: desde $15.000 según tamaño y pelaje (incluye baño, corte y uñas)
- Esterilización: desde $60.000 en gatas y desde $90.000 en perras, con evaluación previa
Horario: lunes a sábado de 10:00 a 20:00.
Urgencias: no atendemos 24 horas. Si tu mascota tiene una urgencia fuera de horario (no respira bien, convulsiona, sangra o tuvo un accidente), llévala de inmediato a una clínica veterinaria de urgencia 24 horas.
Pagos: débito, crédito y transferencia.
No damos diagnósticos por chat: eso lo hace el veterinario en la consulta.`
  },
  kine: {
    rubro: 'Kinesiología',
    nombre: 'Kinesiología Movimiento Sur',
    emoji: '🏃',
    slug: 'chatbot-ia-para-kinesiologos',
    palabras: /kine/i,
    sugerencias: ['¿Precio por sesión?', '¿Necesito orden?', '¿Tienen packs?'],
    info: `Centro de kinesiología en Santiago (negocio de ejemplo).
Prestaciones y precios:
- Evaluación inicial: $25.000 (45 min)
- Sesión de kinesiterapia: $22.000 (45 min)
- Pack de 10 sesiones: $190.000
- Rehabilitación deportiva y de lesiones de rodilla, hombro y columna. Kinesiología respiratoria infantil.
Fonasa e Isapres: atendemos con bono Fonasa (modalidad libre elección) y entregamos boleta para pedir reembolso a tu Isapre o seguro. Para el bono Fonasa o el reembolso necesitas orden médica; si pagas particular, no es obligatoria.
Horario: lunes a viernes de 8:00 a 20:00 y sábado de 9:00 a 13:00.
Pagos: débito, crédito y transferencia.
Qué traer: ropa cómoda y exámenes previos si los tienes (resonancia, radiografía).`
  },
  nutricion: {
    rubro: 'Nutrición',
    nombre: 'Consulta Nutricional Raíz',
    emoji: '🥗',
    slug: 'chatbot-ia-para-nutricionistas',
    palabras: /nutri/i,
    sugerencias: ['¿Valor consulta?', '¿Atienden online?', '¿Tienen planes?'],
    info: `Consulta de nutrición en Santiago (negocio de ejemplo).
Atenciones y precios:
- Primera consulta con evaluación de composición corporal (bioimpedancia): $35.000 (60 min)
- Control: $25.000 (40 min)
- Plan de 3 controles: $65.000
- Consulta online por videollamada: mismo valor que la presencial
- Atendemos adultos y adolescentes desde 14 años. Nutrición deportiva, vegetariana y vegana.
Fonasa e Isapres: la atención es particular; entregamos boleta para pedir reembolso a tu Isapre o seguro complementario.
Horario: lunes a viernes de 9:00 a 19:00 y sábado de 9:00 a 13:00.
Pagos: débito, crédito y transferencia.
Qué traer: exámenes de sangre recientes si los tienes, y ropa liviana para la bioimpedancia.
Importante: no damos pautas ni indicaciones de alimentación por chat; eso se ve en la consulta.`
  },
  podologia: {
    rubro: 'Podología',
    nombre: 'Podología Paso Firme',
    emoji: '🦶',
    slug: 'chatbot-ia-para-podologos',
    palabras: /pod[oó]l/i,
    sugerencias: ['¿Van a domicilio?', '¿Uña encarnada?', '¿Hay hora mañana?'],
    info: `Centro de podología en Santiago (negocio de ejemplo).
Atenciones y precios:
- Atención podológica completa (corte de uñas, durezas y callosidades): $18.000 (45 min)
- Uña encarnada: desde $25.000 según el caso (se confirma en la atención)
- Pie diabético: $20.000 (60 min)
- Ortonixia (corrección de uña con brackets): $30.000 la instalación
- Atención a domicilio en Providencia, Ñuñoa y Las Condes: $25.000
Horario: lunes a sábado de 9:00 a 19:00.
Pagos: débito, crédito y transferencia.
Cancelaciones: avisar con 12 horas de anticipación.
Importante: si alguien cuenta que tiene una herida que no cicatriza, fiebre, o mucho dolor e hinchazón, recomiéndale consultar con un médico o en un servicio de urgencia.`
  },
  fono: {
    rubro: 'Fonoaudiología',
    nombre: 'Centro Terapéutico Crecer',
    emoji: '🗣️',
    slug: 'chatbot-ia-para-fonoaudiologos-y-terapeutas',
    palabras: /fono|ocupacional|terapeut/i,
    sugerencias: ['¿Valor evaluación?', '¿Atienden niños?', '¿Hacen informes?'],
    info: `Centro de fonoaudiología y terapia ocupacional en Santiago (negocio de ejemplo).
Atenciones y precios:
- Evaluación fonoaudiológica infantil o adulta: $30.000 (60 min)
- Sesión de fonoaudiología (lenguaje, habla, voz o deglución): $25.000 (45 min)
- Evaluación de terapia ocupacional infantil: $35.000 (60 min)
- Sesión de terapia ocupacional (integración sensorial): $28.000 (45 min)
- Pack de 8 sesiones: 10% de descuento
Atendemos niños desde los 2 años y adultos.
Informes para el colegio: después de la evaluación, se piden con una semana de anticipación.
Fonasa e Isapres: la atención es particular; entregamos boleta para pedir reembolso.
Horario: lunes a viernes de 9:00 a 19:00 y sábado de 9:00 a 13:00.
Pagos: débito, crédito y transferencia.`
  },
  psicologo: {
    rubro: 'Psicología',
    nombre: 'Centro de Psicología Brújula',
    emoji: '🧭',
    slug: 'chatbot-ia-para-psicologos',
    palabras: /psic[oó]l|terapia/i,
    sugerencias: ['¿Atienden online?', '¿Valor sesión?', '¿Terapia de pareja?'],
    info: `Centro de psicología en Santiago (negocio de ejemplo).
Atenciones y precios:
- Psicoterapia individual adultos y adolescentes (desde 14 años): $35.000 la sesión de 50 minutos, presencial u online por videollamada
- Terapia de pareja: $45.000 la sesión de 60 minutos
- Primera sesión: es de evaluación, mismo valor
Entregamos boleta de honorarios para pedir reembolso a tu Isapre o seguro complementario.
Horario: lunes a viernes de 9:00 a 21:00 y sábado de 10:00 a 14:00.
Pagos: transferencia o débito, antes de la sesión.
Cancelaciones: con 24 horas de anticipación; si no, se cobra la sesión.
Importante: este no es un servicio de urgencia. Si alguien dice estar en riesgo, pensar en hacerse daño o estar en crisis, no agendes: dile con calidez que llame ahora al *4141 (línea de prevención del suicidio, gratuita, 24 horas) o al 131 (SAMU), o que vaya al servicio de urgencia más cercano.`
  },
  spa: {
    rubro: 'Spa y masajes',
    nombre: 'Spa Agua Tibia',
    emoji: '💆',
    slug: 'chatbot-ia-para-spa-y-masajes',
    palabras: /\bspa\b|masaj/i,
    sugerencias: ['¿Masaje en pareja?', '¿Tienen gift card?', '¿Hora hoy?'],
    info: `Spa urbano en Santiago (negocio de ejemplo).
Masajes y precios:
- Masaje de relajación: $32.000 (60 min)
- Masaje descontracturante: $35.000 (60 min)
- Masaje con piedras calientes: $40.000 (75 min)
- Masaje en pareja (dos camillas, misma sala): $60.000 (60 min)
- Facial hidratante: $28.000 (45 min)
Gift cards: de cualquier servicio, por transferencia; se envían por correo o WhatsApp el mismo día y duran 6 meses.
Horario: martes a domingo de 11:00 a 21:00. Lunes cerrado.
Llegar 10 minutos antes. Avisar si estás embarazada o tienes alguna lesión, para adaptar el masaje.
Pagos: débito, crédito y transferencia.`
  },
  pilates: {
    rubro: 'Pilates y yoga',
    nombre: 'Estudio Equilibrio',
    emoji: '🧘',
    slug: 'chatbot-ia-para-estudios-de-pilates-y-yoga',
    palabras: /pilates|yoga/i,
    sugerencias: ['¿Clase de prueba?', '¿Valor planes?', '¿Horarios?'],
    info: `Estudio de pilates y yoga en Santiago (negocio de ejemplo).
Clases y precios:
- Clase de prueba de reformer: $8.000 (50 min, una por persona)
- Clase suelta de pilates reformer: $15.000 (50 min, grupos de hasta 6 personas)
- Clase suelta de yoga: $10.000 (60 min)
- Plan mensual de 8 clases de reformer: $90.000; de 12 clases: $120.000
- Plan mensual de yoga ilimitado: $55.000
- Sesión privada de reformer: $30.000 (50 min)
Horario de clases: lunes a viernes de 7:00 a 21:00 y sábado de 9:00 a 13:00.
Reservas: la clase de prueba y las sesiones privadas se agendan por este chat; las clases grupales de los planes se reservan en la app del estudio.
Cancelaciones: hasta 6 horas antes de la clase; si no, se descuenta del plan.
Pagos: débito, crédito y transferencia.
Qué traer: calcetines antideslizantes para reformer (también se venden a $5.000) y ropa cómoda. Si tienes una lesión o estás embarazada, avísanos antes de la clase.`
  }
};

export const DEMO_KEYS = Object.keys(DEMO_BUSINESSES);

export function getDemoBusiness(key) {
  return typeof key === 'string' && Object.hasOwn(DEMO_BUSINESSES, key) ? DEMO_BUSINESSES[key] : null;
}

/** Línea de aviso de IA del bot de demo (withAiDisclosure). */
export function demoDisclosureLine(demo) {
  return `Soy la asistente de IA de ${demo.nombre}, un negocio de ejemplo.`;
}

/**
 * Bot de demo con la misma forma que botFor (dominga-prompt.js).
 * @param {string} key - clave de DEMO_BUSINESSES.
 * @param {'web'|'whatsapp'} channel
 */
export function demoBot(key, channel = 'web') {
  const demo = getDemoBusiness(key);
  if (!demo) return null;
  return {
    systemPrompt: buildClientPrompt({ businessName: demo.nombre, info: demo.info, booking: false, demo: { channel } }),
    disclosureLine: demoDisclosureLine(demo),
    businessName: demo.nombre
  };
}

// "Quiero probar la demo de peluquería" (botón del sitio) o "demo peluquería".
// Tiene que empezar así: "quiero agendar una demo para mi peluquería" es una
// demo con el equipo, no esta, y sigue con Dominga.
const DEMO_TRIGGER_RE = /^\s*(?:hola[,!.]?\s*)?(?:(?:quiero|quisiera)\s+)?(?:probar|prueba|pruebo)\s+(?:la|el|una|un)\s+demo\b(.*)$|^\s*demo\s+(.+)$/i;

/**
 * "Quiero probar una demo" sin rubro (o con uno que no tenemos), como el botón
 * "Probar en WhatsApp" de /demo: se responde con la lista de rubros en vez de
 * pasárselo a Dominga, que podría tomarlo como la llamada con el equipo.
 * Solo la forma "probar … demo": "demo …" a secas sigue con Dominga.
 */
export function isGenericDemoRequest(text) {
  const m = DEMO_TRIGGER_RE.exec(String(text || '').split('\n')[0]);
  return Boolean(m && m[1] !== undefined && !parseDemoTrigger(text));
}

/** Clave del rubro si el mensaje pide empezar una demo, o null. */
export function parseDemoTrigger(text) {
  const m = DEMO_TRIGGER_RE.exec(String(text || '').split('\n')[0]);
  if (!m) return null;
  const rest = (m[1] ?? m[2] ?? '').trim();
  if (!rest) return null;
  return DEMO_KEYS.find((key) => DEMO_BUSINESSES[key].palabras.test(rest)) || null;
}

/** "salir", "terminar", "salir de la demo"… (el mensaje completo). */
export function isDemoExit(text) {
  return /^\s*(?:salir|terminar|terminar(?: la)? demo|salir de(?: la)? demo|volver)\s*[.!]*\s*$/i.test(String(text || ''));
}

/** Mensaje fijo con el que parte la demo por WhatsApp (sin llamar a la IA). */
export function demoWelcome(key) {
  const demo = getDemoBusiness(key);
  if (!demo) return null;
  return {
    bubbles: [
      `${demoDisclosureLine(demo)} ${demo.emoji}`,
      `Esto es una demo de Atiéndeme la Pyme: escríbeme como si fueras cliente de ${demo.nombre} (pregunta precios, horarios o pide una hora). Los datos son de muestra y no se reserva nada real.`,
      'Cuando quieras volver con Dominga, escribe SALIR. ¿Por dónde partimos?'
    ],
    options: demo.sugerencias.slice(0, 3)
  };
}

/** Link de WhatsApp que abre la demo de un rubro (número de Atiéndeme la Pyme). */
export const ATIENDEME_WHATSAPP = '56922053594';
export function demoWhatsappLink(key) {
  const demo = getDemoBusiness(key);
  const rubro = demo ? demo.rubro.toLowerCase() : '';
  return `https://wa.me/${ATIENDEME_WHATSAPP}?text=${encodeURIComponent(`Quiero probar la demo de ${rubro}`)}`;
}
