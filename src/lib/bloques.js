// src/lib/bloques.js
// Piezas de HTML que comparten la portada (landing.js) y las demás páginas públicas:
// íconos, planes, preguntas, cierre y los dibujos de las tarjetas. Estilos en sitioCss.js;
// el movimiento de las páginas que no son la portada está en public/landing/paginas.js.

const icono = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const I = {
  wa: icono('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>', 1.9),
  ig: icono('<rect width="20" height="20" x="2" y="2" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><path d="M17.5 6.5h.01"/>', 1.9),
  fb: icono('<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>', 1.9),
  web: icono('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>', 1.9),
  chev: icono('<path d="m9 5 7 7-7 7"/>', 2.2),
  menu: icono('<path d="M4 8h16"/><path d="M4 16h16"/>', 2),
  down: icono('<path d="m5 9 7 7 7-7"/>', 2),
  mail: icono('<rect width="20" height="16" x="2" y="4" rx="2.5"/><path d="m22 7-8.9 5.7a2 2 0 0 1-2.2 0L2 7"/>', 1.9),
  mic: icono('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>', 1.9),
  sube: icono('<path d="M12 19V5M6 11l6-6 6 6"/>', 2.4),
  listo: icono('<path d="m5 12.500 4.500 4.500L19 7.500"/>', 2.4),
  escudo: icono('<path d="M12 2.500 4.500 5.500v6c0 4.600 3.200 8.300 7.500 10 4.300-1.700 7.500-5.400 7.500-10v-6z"/><path d="m8.500 12 2.500 2.500 4.500-5"/>', 1.9),
  candado: icono('<rect width="16" height="11" x="4" y="10.500" rx="2.500"/><path d="M8 10.500V7a4 4 0 0 1 8 0v3.500"/>', 1.9),
};

// Qué trae cada plan. Los precios quedan como marcadores {{plan.campo}}: ver fillPrices (pricing.js).
const inc = {
  basico: ['Responde en tu sitio web', 'Ofrece tus productos con precio y link de compra', 'Paso a una persona cuando hace falta', 'Panel con conversaciones y contactos', 'Capacitación de tu equipo', 'Primeros 30 días de soporte'],
  recomendado: ['Sitio web, WhatsApp, Instagram y Facebook', 'Agenda automática en Google Calendar', 'Ofrece tus productos con precio y link de compra', 'Recordatorio por correo el día antes', 'Panel con conversaciones, contactos y citas', 'Capacitación de tu equipo', 'Atención directa con nuestro equipo'],
  experto: ['Todo lo del plan Recomendado', 'Voicebot para llamadas a pedido: se arma y activa al contratar']
};
const plan = (contacto, k, nombre, interes, para, dias) => `<article class="plan ${k}"><h3 class="plan-tag"><b class="plan-name">${nombre}</b></h3><p class="para">${para}</p><p class="mes">{{${k}.mes}}</p><p class="uni">al mes<br>Pago único: {{${k}.unico}}</p><a class="btn ${k === 'recomendado' ? 'bl' : 'gris'} plan-btn" href="${contacto}" data-plan="${interes}">Contratar ${nombre}</a><ul><li>Listo en ${dias}</li>${inc[k].map((t) => `<li>${t}</li>`).join('')}</ul></article>`;
/** Las tres tarjetas de planes. `contacto`: "#contacto" en la portada, "/#contacto" en el resto. */
export const planes = (contacto) => `<p class="neto">Todos los precios son + IVA.</p><div class="planes">${plan(contacto, 'basico', 'Básico', 'Básico', 'Para responder en tu sitio web.', '1 semana')}${plan(contacto, 'recomendado', 'Recomendado', 'Recomendado (IA + Agenda + RRSS)', 'Para responder y agendar en todos tus canales.', '2 semanas')}${plan(contacto, 'experto', 'Experto', 'Experto (con voicebot)', 'Para sumar también las llamadas.', '3 semanas')}</div>`;

/** Lista de preguntas: [[pregunta, respuesta]]. */
export const preguntas = (lista) => `<div class="faq">${lista.map(([q, a]) => `<details><summary>${q}${I.down}</summary><p>${a}</p></details>`).join('')}</div>`;

/** Tres teléfonos del cierre naranja (la portada los reemplaza por la escena 3D). */
export const TRIO = '<div class="fin3" aria-hidden="true"><img src="/landing/trio.webp" srcset="/landing/trio-560.webp 560w, /landing/trio-1105.webp 1105w, /landing/trio.webp 2210w" sizes="(max-width: 1105px) 100vw, 1105px" alt="" loading="lazy" width="2210" height="1300"></div>';

const PUNTOS = '<i></i><i></i><i></i>';
const DIBUJOS = {
  // Pregunta y respuesta, con la IA "escribiendo" entre medio.
  chat: ([q, a]) => `<div class="gl" data-loop="8500"><p class="a" data-t="300">${q}</p><div class="pila"><p class="b t" data-t="1100" data-h="2300" aria-hidden="true">${PUNTOS}</p><p class="b" data-t="2450">${a}</p></div></div>`,
  voz: ([q, a]) => `<div class="gl" data-loop="9500"><div class="a voz" data-t="300"><span aria-hidden="true">${I.mic}${Array.from({ length: 22 }, (_, k) => `<i style="height:${[8, 14, 22, 12, 26, 18, 9, 20, 28, 15, 10][k % 11]}px"></i>`).join('')}<small>0:06</small></span><em>${q}</em></div><p class="b" data-t="2300">${a}</p></div>`,
  humano: ([a, nota, c]) => `<div class="gl" data-loop="9000"><p class="b" data-t="300">${a}</p><small data-t="1500">${nota}</small><p class="c" data-t="2700">${c}</p></div>`,
  // El día en el calendario; la hora marcada con 1 es la que acaba de tomar el asistente.
  agenda: (filas) => `<div class="agd" data-loop="9000">${filas.map(([h, t, n, nueva]) => `<div><time>${h}</time>${nueva ? `<p class="n" data-t="900"><b>${t}</b>${n}<small>Agendada por tu asistente</small></p>` : `<p><b>${t}</b>${n}</p>`}</div>`).join('')}</div>`,
  ficha: (filas) => `<dl class="fic" data-loop="9000">${filas.map(([t, d], k) => `<div data-t="${400 + k * 420}"><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`,
  lista: (filas) => `<ul class="fic lis" data-loop="9000">${filas.map(([t, d], k) => `<li data-t="${400 + k * 480}"><b>${t}</b><span>${d}</span></li>`).join('')}</ul>`,
  aviso: ([t, d]) => `<div class="avi" data-loop="8000"><div data-t="500"><span>${I.mail}</span><p><b>${t}</b>${d}</p></div></div>`,
};
// Pausa todas las escenas de las tarjetas (paginas.js): va en la primera tarjeta.
const PAUSA = '<button class="pausa" type="button" aria-pressed="false" aria-label="Pausar animaciones"><svg class="p" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg><svg class="r" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.500v15l12-7.500z"/></svg></button>';
/** Tarjeta del mosaico con su dibujo: [tipo, color, datos] de escenasRubros.js. */
export const tarjeta = (titulo, texto, [tipo, color, datos], { pausa = false } = {}) => `<article class="caja ${color}">${pausa ? PAUSA : ''}<div class="tx"><h3>${titulo}</h3><p>${texto}</p></div>${DIBUJOS[tipo](datos)}</article>`;

/** Cierre naranja a todo el ancho. */
export const cierre = (titulo, texto, acciones) => `<section class="sec fin"><div class="in"><h2>${titulo}</h2><p class="lead">${texto}</p><div class="acc">${acciones}</div></div>${TRIO}</section>`;
