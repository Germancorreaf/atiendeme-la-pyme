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
      .toBe('$138.990 + $45.990/mes = $184.980 · 138990');
    expect(fillPrices('{{landing.unico}}')).toBe('$185.990');
    expect(fillPrices('{{basico.unico_iva}} {{basico.primer_iva}}')).toBe('$165.398 $220.126');
    expect(withIva(100)).toBe(119);
    expect(() => fillPrices('{{premium.unico}}')).toThrow(/desconocido/);
    expect(() => fillPrices('{{basico.anual}}')).toThrow(/desconocido/);
  });

  it('la landing muestra los precios del módulo y no deja marcadores', async () => {
    const html = await SELF.fetch('https://example.com/').then((r) => r.text());
    expect(html).not.toMatch(/\{\{\w+\.\w+\}\}/);
    for (const p of Object.values(PLANS)) {
      expect(html).toContain(`<span class="num">${clp(p.once)}</span>`);
      expect(html).toContain(`+ ${clp(p.monthly)}/mes`);
      expect(html).toContain(`primer pago: ${clp(firstPayment(p))} + IVA (${clp(withIva(firstPayment(p)))} con IVA)`);
      expect(html).toContain(`"price":"${p.once}"`);
    }
    expect(html).toContain(`<span class="num">${clp(LANDING_ADDON.once)}</span>`);
    expect(html).toContain('pago único + IVA');
    expect(html).toContain('"valueAddedTaxIncluded":false');
    expect(html).toContain('se paga al contratar, en 1 o 2 cuotas');
  });

  it('las páginas por rubro y Dominga usan los mismos precios', async () => {
    const vertical = await SELF.fetch('https://example.com/chatbot-ia-para-psicologos').then((r) => r.text());
    const prompt = buildSystemPrompt({ canScheduleViaJSON: true });
    for (const p of Object.values(PLANS)) {
      expect(vertical).toContain(clp(p.once));
      expect(vertical).toContain(clp(p.monthly));
      expect(prompt).toContain(`${clp(p.once)} pago único + ${clp(p.monthly)}/mes (primer pago ${clp(firstPayment(p))})`);
    }
    expect(prompt).toContain(`${clp(LANDING_ADDON.once)} pago único`);
    expect(prompt).toMatch(/\+ IVA/);
    expect(prompt).toContain(clp(withIva(PLANS.experto.monthly)));
    expect(prompt).toContain('en 2 cuotas');
    // Dominga da el primer pago (único + primera mensualidad), también con IVA,
    // igual que la landing, y no solo el pago único.
    for (const p of Object.values(PLANS)) {
      expect(prompt).toContain(clp(withIva(firstPayment(p))));
    }
    expect(prompt).toMatch(/primer pago al contratar es el pago único más la primera mensualidad/);
    expect(vertical).toContain('en 2 cuotas');
    expect(vertical).toContain('(+ IVA)');
  });
});
