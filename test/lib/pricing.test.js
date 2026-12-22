import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';
import { PLANS, LANDING_ADDON, clp, firstPayment, fillPrices, withIva } from '../../src/lib/pricing.js';
import { buildSystemPrompt } from '../../src/lib/dominga-prompt.js';

// Los precios viven solo en lib/pricing.js: la landing, las páginas por rubro y
// el prompt de Dominga los leen de ahí.

describe('lib/pricing', () => {
  it('formatea en pesos chilenos', () => {
    expect(clp(149990)).toBe('$149.990');
    expect(clp(1234567)).toBe('$1.234.567');
    expect(clp(990)).toBe('$990');
  });

  it('llena marcadores y falla con uno desconocido', () => {
    expect(fillPrices('{{basico.unico}} + {{basico.mes}}/mes = {{basico.primer}} · {{basico.unico_n}}'))
      .toBe('$89.990 + $45.990/mes = $135.980 · 89990');
    expect(fillPrices('{{landing.unico}}')).toBe('$185.990');
    expect(fillPrices('{{basico.unico_iva}} {{basico.primer_iva}}')).toBe('$107.088 $161.816');
    expect(withIva(100)).toBe(119);
    expect(() => fillPrices('{{premium.unico}}')).toThrow(/desconocido/);
    expect(() => fillPrices('{{basico.anual}}')).toThrow(/desconocido/);
  });

  it('la landing muestra los precios del módulo y no deja marcadores', async () => {
    const html = await SELF.fetch('https://example.com/').then((r) => r.text());
    expect(html).not.toMatch(/\{\{\w+\.\w+\}\}/);
    for (const p of Object.values(PLANS)) {
      expect(html).toContain(`Pago único: ${clp(p.once)}</p>`);
      expect(html).toContain(`<p class="mes">${clp(p.monthly)}</p><p class="uni">al mes<br>`);
      expect(html).not.toContain(clp(firstPayment(p)));
      expect(html).toContain(`"price":"${p.once}"`);
    }
    expect(html).toContain(`por ${clp(LANDING_ADDON.once)}.`);
    expect(html).toContain('Todos los precios son + IVA.');
    expect(html).toContain('"valueAddedTaxIncluded":false');
    expect(html).toContain('Un pago único al contratar, en 1 o 2 cuotas');
  });

  it('las páginas por rubro y Dominga usan los mismos precios', async () => {
    const vertical = await SELF.fetch('https://example.com/chatbot-ia-para-psicologos').then((r) => r.text());
    const prompt = buildSystemPrompt({ canScheduleViaJSON: true });
    for (const p of Object.values(PLANS)) {
      expect(vertical).toContain(clp(p.once));
      expect(vertical).toContain(clp(p.monthly));
      expect(prompt).toContain(`${clp(p.once)} pago único + ${clp(p.monthly)}/mes.`);
      expect(prompt).not.toContain(clp(firstPayment(p)));
    }
    expect(prompt).toContain(`${clp(LANDING_ADDON.once)} pago único`);
    expect(prompt).toMatch(/\+ IVA/);
    expect(prompt).toContain(clp(withIva(PLANS.experto.monthly)));
    expect(prompt).toContain('en 2 cuotas');
    // Germán (15-dic): no se publica un "primer pago" sumado; Dominga da el pago
    // único y la mensualidad por separado, igual que la landing.
    for (const p of Object.values(PLANS)) {
      expect(prompt).not.toContain(clp(withIva(firstPayment(p))));
    }
    expect(prompt).toMatch(/no sumes los dos montos/);
    expect(vertical).toContain('en 2 cuotas');
    expect(vertical).toContain('al mes<br>Pago único:');
    expect(vertical).toContain('Todos los precios son + IVA.');
  });
});
