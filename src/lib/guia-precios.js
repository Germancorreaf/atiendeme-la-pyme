// src/lib/guia-precios.js
// Guía "¿Cuánto cuesta un chatbot de WhatsApp en Chile?" (auditoría SEO/IA del 19-dic-2026,
// acción 9). Página de texto con el mismo diseño de términos y privacidad.
//
// Los precios propios salen de lib/pricing.js: si cambian allá, la guía cambia sola.
// Lo de Meta y lo de otras plataformas son datos de terceros con fecha de consulta:
// hay que revisarlos cuando Meta cambie sus tarifas (META_CHILE) o al actualizar la guía.
// Sin fundadores ni prueba gratis de 14 días (Germán, 14 y 15-dic-2026).

import { PAGE_CSS, VIDA_JS, conIndice } from './almacenTheme.js';
import { I, cierre, preguntas } from './bloques.js';
import { CONSENT_SNIPPET } from './consent.js';
import { PLANS, LANDING_ADDON, clp, withIva, firstPayment } from './pricing.js';
import { pageHead, SHARED_FOOTER, SHARED_SCRIPT } from './vertical-pages.js';

export const GUIA_PRECIOS_SLUG = 'cuanto-cuesta-un-chatbot-de-whatsapp';

const SITE = 'https://atiendemelapyme.cl';
const URL = `${SITE}/${GUIA_PRECIOS_SLUG}`;
const ACTUALIZADA = '24 de diciembre de 2026';
const ACTUALIZADA_ISO = '2026-12-24';

// Meta, mercado Chile, en pesos. Fuentes, consultadas el 24-dic-2026:
// - developers.facebook.com/documentation/business-messaging/whatsapp/pricing: desde el
//   1-oct-2026 los mensajes de servicio se cobran desde el 1.001 de cada mes, por número.
// - .../pricing/non-template-messages: el mensaje de servicio cuesta lo mismo que uno de
//   utilidad o autenticación del mismo mercado.
// - whatsappbusiness.com/products/platform-pricing (Chile, CLP): utilidad y autenticación a
//   CLP 17,6584 en el primer tramo de volumen.
export const META_CHILE = {
  gratisAlMes: 1000,
  tarifa: 17.6584,
  fuente: 'https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing',
  tarifas: 'https://whatsappbusiness.com/products/platform-pricing/'
};

// Otras plataformas, solo con lo que publican en su página de precios (consultadas el 24-dic-2026).
const OTRAS = {
  wati: { nombre: 'Wati', url: 'https://www.wati.io/pricing/' },
  leadsales: { nombre: 'Leadsales', url: 'https://leadsales.io/precios/' }
};

/** Pago único más 12 mensualidades. */
export const primerAnio = (plan) => plan.once + 12 * plan.monthly;

/** 17.6584 -> "$17,66" (pesos con decimales, coma chilena). */
/** 1000 -> "1.000". */
const miles = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const pesosConDecimales = (n) => '$' + n.toFixed(2).replace('.', ',');

const P = PLANS;
const metaEjemplo = (mensajes) => Math.round(Math.max(0, mensajes - META_CHILE.gratisAlMes) * META_CHILE.tarifa);

const DESC = `Cuánto cuesta un chatbot de WhatsApp con IA en Chile: pago único, mensualidad y lo que cobra Meta por mensaje, con un ejemplo del primer año con IVA. Desde ${clp(P.basico.once)} + IVA.`;

const FAQS = [
  ['¿Los precios incluyen IVA?', `No. Todos los precios de Atiéndeme la Pyme son netos y se les suma el IVA. Con IVA, el Plan Recomendado queda en ${clp(withIva(P.recomendado.once))} de pago único y ${clp(withIva(P.recomendado.monthly))} al mes.`],
  ['¿Puedo pagar el pago único en cuotas?', 'Sí. El pago único se puede pagar en 1 o 2 cuotas. Después pagas solo la mensualidad.'],
  ['¿Hay contrato de permanencia?', 'No. Puedes cancelar cuando quieras escribiendo a hola@atiendemelapyme.cl. La cancelación aplica desde el ciclo de facturación siguiente al aviso.'],
  ['¿A quién le pago lo de Meta?', 'A Meta, directamente. El cobro por mensajes de WhatsApp llega a tu propia cuenta de WhatsApp Business y no pasa por nosotros. Esa cuenta necesita un medio de pago: sin él, Meta deja de entregar los mensajes de servicio una vez que se acaban los gratis del mes.'],
  ['¿Cuántos mensajes envía el asistente al mes?', `Depende de cuántas personas te escriben y de cuánto conversan: cada respuesta que entrega el asistente es un mensaje. Como referencia, ${miles(META_CHILE.gratisAlMes)} mensajes al mes son unas 250 conversaciones de 4 respuestas.`],
  ['¿El Plan Básico responde WhatsApp?', 'No. El Básico responde solo en el chat de tu sitio web, así que no tiene cobro de Meta. WhatsApp, Instagram y Messenger vienen en el Recomendado y el Experto.']
];

const filaPlan = (plan, que) => `<tr><th scope="row">${plan.name}</th><td>${que}</td><td class="n">${clp(plan.once)}</td><td class="n">${clp(plan.monthly)}</td></tr>`;
const filaAnio = (plan) => {
  const neto = primerAnio(plan);
  return `<tr><th scope="row">${plan.name}</th><td class="n">${clp(plan.once)} + 12 × ${clp(plan.monthly)}</td><td class="n">${clp(neto)}</td><td class="n">${clp(withIva(neto))}</td></tr>`;
};

const CLAUSULAS = `
    <div class="clause">
      <h2>La respuesta corta</h2>
      <p class="resp">En Atiéndeme la Pyme, un asistente de IA que responde tu WhatsApp parte en <strong>${clp(P.recomendado.once)} + IVA de pago único</strong> y <strong>${clp(P.recomendado.monthly)} + IVA al mes</strong> (Plan Recomendado). Si solo quieres el chat de tu sitio web, el Plan Básico cuesta ${clp(P.basico.once)} + IVA y ${clp(P.basico.monthly)} + IVA al mes.</p>
      <p>A eso se suma lo que cobra Meta por los mensajes de WhatsApp. Si el asistente envía hasta ${miles(META_CHILE.gratisAlMes)} mensajes de servicio al mes por número, Meta no cobra nada. Desde el ${miles(META_CHILE.gratisAlMes + 1)}, cobra cerca de ${pesosConDecimales(META_CHILE.tarifa)} por cada uno en Chile.</p>
    </div>

    <div class="clause">
      <h2>Las tres partes del costo</h2>
      <ul>
        <li><b>Pago único:</b> cubre la configuración. Cargamos la información de tu negocio, conectamos tus canales y lo dejamos funcionando en 1 a 3 semanas según el plan.</li>
        <li><b>Mensualidad:</b> cubre la mantención, el hosting y el uso continuo de la plataforma.</li>
        <li><b>Cobro de Meta:</b> lo que Meta cobra por los mensajes de WhatsApp. Lo paga tu cuenta de WhatsApp Business directamente a Meta.</li>
      </ul>
    </div>

    <div class="clause">
      <h2>Precios de cada plan</h2>
      <p>Montos netos, en pesos chilenos. Se les suma el IVA.</p>
      <div class="tabla"><table>
        <thead><tr><th scope="col">Plan</th><th scope="col">Qué incluye</th><th scope="col" class="n">Pago único</th><th scope="col" class="n">Mensualidad</th></tr></thead>
        <tbody>
          ${filaPlan(P.basico, 'Chat con IA en tu sitio web y panel de conversaciones. Listo en 1 semana.')}
          ${filaPlan(P.recomendado, 'Sitio web, WhatsApp, Instagram y Facebook, con agenda automática en Google Calendar. Listo en 2 semanas.')}
          ${filaPlan(P.experto, 'Todo lo del Recomendado, más llamadas con voicebot a pedido, que se arma al contratar. Listo en 3 semanas.')}
        </tbody>
      </table></div>
      <p>Si además necesitas una landing page profesional, es un adicional de ${clp(LANDING_ADDON.once)} + IVA de pago único para cualquier plan.</p>
    </div>

    <div class="clause">
      <h2>Ejemplo del primer año, con IVA</h2>
      <p>El primer año suma el pago único y 12 mensualidades. No incluye lo que cobre Meta.</p>
      <div class="tabla"><table>
        <thead><tr><th scope="col">Plan</th><th scope="col" class="n">Cálculo</th><th scope="col" class="n">Neto</th><th scope="col" class="n">Con IVA</th></tr></thead>
        <tbody>
          ${filaAnio(P.basico)}
          ${filaAnio(P.recomendado)}
          ${filaAnio(P.experto)}
        </tbody>
      </table></div>
      <p>El segundo año suma solo las 12 mensualidades. El primer pago, al contratar, es el pago único más la primera mensualidad: ${clp(firstPayment(P.recomendado))} + IVA en el Plan Recomendado.</p>
    </div>

    <div class="clause">
      <h2>Cuánto cobra Meta por los mensajes de WhatsApp</h2>
      <p>Para que un asistente de IA responda tu WhatsApp, los mensajes pasan por la plataforma de WhatsApp Business de Meta, que cobra por mensaje entregado. Según <a href="${META_CHILE.fuente}" target="_blank" rel="noopener">las reglas de Meta</a> vigentes desde el 1 de octubre de 2026:</p>
      <ul>
        <li>Los mensajes que tus clientes te envían no se cobran.</li>
        <li>Las respuestas del asistente dentro de las 24 horas desde el último mensaje del cliente son <b>mensajes de servicio</b>. Los primeros ${miles(META_CHILE.gratisAlMes)} de cada mes son gratis, por número de WhatsApp.</li>
        <li>Desde el mensaje ${miles(META_CHILE.gratisAlMes + 1)}, cada mensaje de servicio cuesta lo mismo que uno de utilidad. En Chile, <a href="${META_CHILE.tarifas}" target="_blank" rel="noopener">la tarifa publicada por Meta</a> es de ${pesosConDecimales(META_CHILE.tarifa)} por mensaje.</li>
      </ul>
      <p>Los recordatorios por WhatsApp del día antes son distintos: van como plantilla aprobada por Meta, que es un mensaje de utilidad, y se cobran desde el primero, a la misma tarifa. Si no los usas, ese cobro no existe.</p>
      <p><b>Ejemplo:</b> si en un mes el asistente envía 800 respuestas, Meta no cobra nada. Si envía 1.500, cobra las 500 que pasan de los gratis: unos ${clp(metaEjemplo(1500))}.</p>
      <p>Meta puede cambiar sus tarifas, así que te explicamos este cobro antes de contratar. Tarifa consultada el ${ACTUALIZADA}.</p>
    </div>

    <div class="clause">
      <h2>¿Y si uso la app WhatsApp Business, que es gratis?</h2>
      <p>La app WhatsApp Business es gratis, pero la respondes tú. Para que un asistente de IA conteste por ti, la conexión se hace por la plataforma de WhatsApp Business de Meta, y ahí aplica el cobro por mensaje que explicamos arriba.</p>
      <p>En muchos casos tu número se puede conectar sin dejar de usar la app en tu celular. Lo revisamos contigo antes de conectar.</p>
    </div>

    <div class="clause">
      <h2>Comparado con plataformas donde armas el bot tú</h2>
      <p>También hay plataformas de autoservicio, donde pagas una suscripción mensual en dólares y armas y mantienes el bot tú mismo. Por ejemplo, el ${ACTUALIZADA}:</p>
      <ul>
        <li><a href="${OTRAS.wati.url}" target="_blank" rel="noopener">${OTRAS.wati.nombre}</a> publicaba planes de US$64, US$135 y US$315 al mes, con facturación trimestral, y cobra aparte los mensajes de plantilla.</li>
        <li><a href="${OTRAS.leadsales.url}" target="_blank" rel="noopener">${OTRAS.leadsales.nombre}</a> publicaba planes de US$97, US$133 y US$247 al mes con pago mensual. Su agente de IA se paga aparte después del primer mes, desde US$87 al mes.</li>
      </ul>
      <p>La diferencia con Atiéndeme la Pyme es quién hace el trabajo. Allá configuras tú el bot, sus respuestas y sus conexiones. Acá lo configuramos nosotros con la información de tu negocio, lo dejamos conectado a tus canales y lo mantenemos.</p>
    </div>

    <div class="clause">
      <h2>Lo que no está en estos montos</h2>
      <ul>
        <li>El cobro de Meta por mensajes de WhatsApp, que pagas directo a Meta.</li>
        <li>La landing page profesional, si la contratas.</li>
        <li>La integración con AgendaPro, que se hace a pedido. La agenda automática incluida funciona con Google Calendar.</li>
        <li>El voicebot del Plan Experto se arma al contratarlo: en esa conversación vemos cómo funcionarán tus llamadas.</li>
      </ul>
    </div>`;

const EXTRA_CSS = `.resp{font-size:var(--tl)!important;line-height:1.45!important;color:var(--az)!important}
.tabla{margin:20px 0;overflow-x:auto}.tabla table{width:100%;min-width:520px;border-collapse:collapse;font-size:var(--t2);line-height:1.4}.tabla th,.tabla td{padding:14px 12px 14px 0;border-bottom:1px solid var(--li);text-align:left;vertical-align:top;color:#3A3A40}.tabla thead th{font-weight:600;color:var(--gr)}.tabla tbody th{font-weight:600;color:var(--az)}.tabla .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}`;

function structuredData() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: '¿Cuánto cuesta un chatbot de WhatsApp en Chile?',
      description: DESC,
      url: URL,
      inLanguage: 'es-CL',
      dateModified: ACTUALIZADA_ISO,
      author: { '@type': 'Organization', '@id': `${SITE}/#organizacion`, name: 'Atiéndeme la Pyme' },
      publisher: { '@type': 'Organization', '@id': `${SITE}/#organizacion`, name: 'Atiéndeme la Pyme' }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Cuánto cuesta un chatbot de WhatsApp', item: URL }
      ]
    }
  ];
}

let cache;

export function renderGuiaPrecios() {
  return (cache ??= `${pageHead({ title: '¿Cuánto Cuesta un Chatbot de WhatsApp en Chile? | Guía de precios', desc: DESC, url: URL, ld: structuredData(), extraCss: `${PAGE_CSS}\n${EXTRA_CSS}` })}
<main id="contenido">
<section class="por corta"><div class="in"><div class="tx"><nav class="migas" aria-label="Migas de pan"><a href="/">Inicio</a> / Guía de precios · Actualizada el ${ACTUALIZADA}</nav><h1>¿Cuánto cuesta un chatbot de WhatsApp en Chile?</h1><p class="sub">Lo que pagas al instalarlo, cada mes y a Meta por los mensajes, con un ejemplo del primer año con IVA.</p></div></div></section>
${conIndice(CLAUSULAS)}
<section class="sec gri" id="faq"><div class="in"><h2 class="cen">Preguntas frecuentes sobre el costo.</h2>${preguntas(FAQS)}</div></section>
${cierre('Mira cómo respondería en tu WhatsApp.', 'Prueba la demo gratis, sin registro, o vemos tu caso en una llamada de 20 minutos por video.', `<a class="btn bl" href="/demo">Probar demo gratis</a><a class="mas" href="/#contacto">Agendar llamada gratis${I.chev}</a>`)}
</main>
${SHARED_FOOTER}
<script>${SHARED_SCRIPT}</script>
${VIDA_JS}
${CONSENT_SNIPPET}
</body></html>`);
}
