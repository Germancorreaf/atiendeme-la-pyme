import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';
import { semanaHtml } from '../src/lib/landing.js';

// Landing que informa más (Germán, 21-dic-2026, a partir de withmia.com): horas sin respuesta
// calculadas con el horario de la persona, seis funciones numeradas, cómo empezamos, confianza y
// tres preguntas nuevas. Todo lo que dice tiene que existir en el código: nada de cifras inventadas.
const page = async (path) => (await SELF.fetch('https://example.com' + path)).text();

describe('landing que informa (21-dic-2026)', () => {
  it('las horas sin respuesta son una cuenta con el horario por defecto (lunes a viernes, 9 a 18): 123 de 168, 73 %', async () => {
    const html = await page('/');
    expect(html).toContain('<b id="fh-horas">123</b>');
    expect(html).toContain('<b id="fh-pct">el 73 %</b>');
    expect(html).toContain('no un dato de clientes');
    expect(html).toContain('<option value="9" selected>09:00</option>');
    expect(html).toContain('<option value="18" selected>18:00</option>');
  });

  it('la semana pinta 7 × 24 horas y marca abiertas solo las del horario', () => {
    const lv = semanaHtml(5, 9, 18);
    expect(lv.match(/<i/g)).toHaveLength(168);
    expect(lv.match(/class="ab"/g)).toHaveLength(45);
    expect(semanaHtml(7, 10, 20).match(/class="ab"/g)).toHaveLength(70);
  });

  it('seis funciones numeradas, todas construidas, y los ejemplos se rotulan como ficticios', async () => {
    const html = await page('/');
    const fns = html.split('<ol class="funciones">')[1].split('</ol>')[0];
    expect(fns.match(/<li class="funcion">/g)).toHaveLength(6);
    for (const n of ['01', '02', '03', '04', '05', '06']) expect(fns).toContain(`<span class="fn-num">${n}</span>`);
    expect(html).toContain('Los ejemplos son de un negocio ficticio.');
    // los mensajes de ejemplo de la asistente también se presentan como IA
    expect(fns).toContain('soy la asistente de IA');
  });

  it('cómo empezamos en 3 pasos y la confianza sin sellos que no tenemos', async () => {
    const html = await page('/');
    const pasos = html.split('<ol class="pasos">')[1].split('</ol>')[0];
    expect(pasos.match(/<li class="paso">/g)).toHaveLength(3);
    const conf = html.split('<ul class="confianza">')[1].split('</ul>')[0];
    expect(conf.match(/<li>/g)).toHaveLength(4);
    // TODOS.md: nunca "partner", "oficial" ni logos de Meta; tampoco cifras de clientes
    expect(conf).not.toMatch(/partner|oficial/i);
    expect(html).not.toMatch(/\d+ ?% de (los )?(mensajes|clientes|consultas)|\+\d[\d.]* (empresas|clientes|citas)/i);
  });

  it('las preguntas nuevas están visibles y en el JSON-LD', async () => {
    const html = await page('/');
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema.org","@type":"FAQPage".*?)<\/script>/)[1]);
    const nombres = ld.mainEntity.map((q) => q.name);
    for (const q of ['¿Se nota que es una IA?', '¿Qué pasa si no sabe una respuesta?', '¿Puedo responder yo cuando quiera?']) {
      expect(nombres).toContain(q);
      expect(html).toContain(`<summary>${q}`);
    }
  });

  it('en el celular los ejemplos de cada función se esconden para no alargar la página', async () => {
    const html = await page('/');
    const movil = html.slice(html.indexOf('@media (max-width:640px){'));
    expect(movil).toContain('.fn-ej{display:none}');
  });
});
