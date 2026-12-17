// src/lib/pricing.js
// Único lugar con los precios. Los usan la landing (index.js, con marcadores
// {{plan.campo}} que se llenan al cargar el Worker), las páginas por rubro
// (vertical-pages.js) y lo que Dominga sabe del producto (dominga-prompt.js).
// Para cambiar un precio basta con cambiarlo acá.
// Bajados ~7% el 11-dic-2026 (pedido de Germán), terminados en 990.
// 14-dic-2026: Germán fija el pago único en 89.990 / 129.990 / 299.990; mensualidades sin cambio.
// 15-dic-2026: Germán sube el pago único del Experto a 399.990.
// 15-dic-2026: mensualidad del Recomendado a 99.990.
// Todos los montos son NETOS: se publican "+ IVA" (dicho por Germán, 11-dic-2026).

export const PLANS = {
  basico: { name: 'Básico', once: 89990, monthly: 45990 },
  recomendado: { name: 'Recomendado', once: 129990, monthly: 99990 },
  experto: { name: 'Experto', once: 399990, monthly: 166990 }
};

// Landing page profesional: adicional para cualquier plan.
export const LANDING_ADDON = { once: 185990 };

export const IVA_RATE = 0.19;

/** Monto con IVA, redondeado al peso. */
export const withIva = (n) => Math.round(n * (1 + IVA_RATE));

/** 149990 -> "$149.990" (formato chileno, sin depender de Intl). */
export function clp(n) {
  return '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Primer pago = pago único + primera mensualidad. */
export const firstPayment = (plan) => plan.once + plan.monthly;

function fieldsOf(key) {
  if (key === 'landing') {
    return { unico: clp(LANDING_ADDON.once), unico_iva: clp(withIva(LANDING_ADDON.once)), unico_n: String(LANDING_ADDON.once) };
  }
  const plan = PLANS[key];
  if (!plan) return null;
  return {
    unico: clp(plan.once),
    mes: clp(plan.monthly),
    primer: clp(firstPayment(plan)),
    unico_iva: clp(withIva(plan.once)),
    mes_iva: clp(withIva(plan.monthly)),
    primer_iva: clp(withIva(firstPayment(plan))),
    unico_n: String(plan.once),
    mes_n: String(plan.monthly)
  };
}

/**
 * Reemplaza {{basico.unico}}, {{experto.mes_n}}, {{landing.unico}}, etc.
 * Un marcador desconocido es un error: mejor que el Worker no arranque (y los
 * tests fallen) a que la página muestre "{{...}}" o un precio viejo.
 */
export function fillPrices(text) {
  return text.replace(/\{\{(\w+)\.(\w+)\}\}/g, (m, key, field) => {
    const value = fieldsOf(key)?.[field];
    if (value === undefined) throw new Error(`Marcador de precio desconocido: ${m}`);
    return value;
  });
}
