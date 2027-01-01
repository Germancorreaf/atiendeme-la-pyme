import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';
import { buildSystemPrompt, buildClientPrompt, DATE_STYLE_RULE } from '../src/lib/dominga-prompt.js';
import { META_CHILE } from '../src/lib/guia-precios.js';

// Revisión del sitio como si fuera una pyme (1-ene-2027), antes de escribirle a las primeras pymes.
const page = async (path) => (await SELF.fetch(`https://example.com${path}`)).text();
const web = buildSystemPrompt({ canScheduleViaJSON: true, greetingShown: true });
const messaging = buildSystemPrompt({ canScheduleViaJSON: false, brief: true });

describe('Dominga responde lo que pregunta un dueño de pyme', () => {
  it('sabe cómo se conecta WhatsApp y si se puede seguir usando la app WhatsApp Business', () => {
    for (const p of [web, messaging]) {
      expect(p).toContain('desde su propia cuenta de Meta');
      expect(p).toContain('sin dejar de usarla en el celular');
      expect(p).toContain('la asistente no se mete en esa conversación');
    }
  });

  it('sabe lo que cobra Meta por WhatsApp, con el mismo tope gratis de la guía de precios', () => {
    const gratis = String(META_CHILE.gratisAlMes).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    for (const p of [web, messaging]) {
      expect(p).toContain(`pasan de los ${gratis} mensajes de servicio gratuitos al mes por número`);
      expect(p).toContain('/cuanto-cuesta-un-chatbot-de-whatsapp');
    }
  });

  it('ya no dice que por WhatsApp no hay recordatorios (existen con plantilla de Meta)', () => {
    expect(web).not.toContain('Por WhatsApp todavía no envía recordatorios');
    expect(web).toContain('El recordatorio por WhatsApp se puede activar aparte');
  });

  it('escribe las fechas como en una conversación y no supone el género de la persona', () => {
    for (const p of [web, messaging]) {
      expect(p).toContain(DATE_STYLE_RULE);
      expect(p).toContain('No supongas si la persona es hombre o mujer');
    }
  });

  it('el bot de cada cliente (y la demo) también escribe las fechas como en una conversación', () => {
    const p = buildClientPrompt({ businessName: 'Peluquería X', info: 'Corte: $10.000' });
    expect(p).toContain(DATE_STYLE_RULE);
  });
});

describe('chat de la portada desde los botones', () => {
  it('"Agendar llamada" abre el chat con saludo y el mensaje para agendar ya escrito', async () => {
    const html = await page('/');
    expect(html).toContain("greet('agendar')");
    expect(html).toContain("atpInput.value = 'Hola, quiero agendar la llamada de 20 minutos.'");
  });

  it('los botones de los planes muestran el saludo de Dominga (antes el chat se abría vacío)', async () => {
    expect(await page('/')).toContain("greet('plan')");
  });
});

describe('demo por rubro', () => {
  it('el saludo del negocio de ejemplo va en el historial, para que la primera respuesta no se presente de nuevo', async () => {
    const html = await page('/demo');
    expect(html).toContain("messages.push({ role: 'assistant', content: saludo })");
  });
});

it('el pie muestra el año en curso', async () => {
  for (const path of ['/', '/demo', '/chatbot-ia-para-peluquerias-y-barberias']) {
    const html = await page(path);
    expect(html).toContain('© 2027 Atiéndeme la Pyme');
    expect(html).not.toContain('© 2026 Atiéndeme la Pyme');
  }
});
