import { describe, it, expect } from 'vitest';
import { buildSystemPrompt } from '../../src/lib/dominga-prompt.js';
import { detectEscalation } from '../../src/lib/escalation.js';

// El prompt de Dominga y el resto del sistema dependen de frases exactas:
// escalation.js detecta las de derivación y agendamiento, y el widget del chat
// web agenda con el JSON. Si se reescribe el prompt, estas pruebas avisan.

const web = buildSystemPrompt({ canScheduleViaJSON: true });
const messaging = buildSystemPrompt({ canScheduleViaJSON: false, brief: true });

function quotedPhrases(prompt) {
  return [...prompt.matchAll(/"([^"]*)"/g)].map((m) => m[1]).filter((f) => f.length >= 12);
}

describe('prompt de Dominga', () => {
  it('pide identificarse como asistente de IA (políticas de Meta)', () => {
    for (const p of [web, messaging]) {
      expect(p).toMatch(/asistente de IA/);
      expect(p).toMatch(/en cada mensaje|en todos tus mensajes/i);
    }
  });

  it('en el chat web, con el saludo ya mostrado, no se vuelve a presentar', () => {
    const shown = buildSystemPrompt({ canScheduleViaJSON: true, greetingShown: true });
    expect(shown).toMatch(/asistente de IA/);
    expect(shown).toMatch(/ya vio tu saludo/);
    expect(shown).toMatch(/no vuelvas a saludar ni a presentarte/);
    expect(shown).not.toMatch(/en cada mensaje/i);
    // WhatsApp, Instagram y Messenger siguen identificándose en cada mensaje.
    expect(messaging).not.toMatch(/ya vio tu saludo/);
  });

  it('las frases de derivación del prompt disparan el aviso al equipo', () => {
    const phrases = quotedPhrases(messaging);
    const human = phrases.find((f) => /te dejo anotado tu mensaje/i.test(f));
    const unknown = phrases.find((f) => /responden mejor en hola@atiendemelapyme\.cl/i.test(f));
    expect(human).toBeDefined();
    expect(unknown).toBeDefined();
    expect(detectEscalation('hola', human).escalate).toBe(true);
    expect(detectEscalation('hola', unknown).escalate).toBe(true);
  });

  it('en mensajería, la frase para agendar dispara el aviso "quiere agendar"', () => {
    const phrase = quotedPhrases(messaging).find((f) => /por correo/i.test(f));
    expect(phrase).toBeDefined();
    expect(detectEscalation('quiero agendar', phrase, { messaging: true }).reason).toBe('wants_to_schedule');
  });

  it('el chat web agenda con el JSON que entiende el widget; mensajería no lo usa', () => {
    expect(web).toContain('{"action": "schedule", "name": "nombre", "email": "email@.com", "date": "YYYY-MM-DD", "time": "HH:MM"}');
    expect(messaging).not.toContain('"action": "schedule"');
  });

  it('trae los precios reales de la landing y no inventa casos de éxito', () => {
    for (const price of ['$89.990', '$45.990', '$129.990', '$99.990', '$399.990', '$166.990', '$185.990']) {
      expect(web).toContain(price);
    }
    expect(web).toMatch(/no inventes/i);
  });

  it('lo que dice del producto coincide con lo que hace: recordatorio por correo y Básico sin agenda', () => {
    for (const p of [web, messaging]) {
      expect(p).not.toContain('No envía recordatorios a los clientes del negocio');
      expect(p).toContain('le llega un recordatorio por correo el día antes');
      expect(p).toContain('el Básico no agenda');
    }
  });

  it('el Básico es solo web y el Recomendado incluye Facebook, como dice la landing', () => {
    for (const p of [web, messaging]) {
      expect(p).toContain('Es SOLO para el sitio web');
      expect(p).toContain('WhatsApp, Instagram y Facebook, más agenda');
    }
  });

  it('pide texto plano: el chat web y WhatsApp muestran los ** y # tal cual', () => {
    for (const p of [web, messaging]) expect(p).toMatch(/texto plano/i);
  });

  it('tono chileno neutro: ni coloquial ni formal', () => {
    for (const p of [web, messaging]) {
      expect(p).toMatch(/ni coloquial ni formal/i);
      // Ya no le pide modismos como antes ("súper", "cachar", "al tiro").
      expect(p).not.toMatch(/con chispa|"cachar"|"súper"/i);
    }
  });

  it('usa las fechas reales de hoy y mañana', () => {
    expect(web).toMatch(/Hoy es \S+ \d{4}-\d{2}-\d{2}\. Próximos días: \S+ \d{4}-\d{2}-\d{2}/);
  });
});

describe('fechas para el modelo', () => {
  it('nextDaysLabel lista los próximos días con su nombre', async () => {
    const { nextDaysLabel } = await import('../../src/lib/dominga-prompt.js');
    expect(nextDaysLabel('2026-10-21', 3)).toBe('jueves 2026-10-22, viernes 2026-10-23, sábado 2026-10-24');
    expect(nextDaysLabel('2026-12-31', 1)).toBe('viernes 2027-01-01');
  });
});

describe('emojis en los chats', () => {
  it('uno que otro emoji, con tope por globo y ninguno si el tema es serio', async () => {
    const { buildClientPrompt } = await import('../../src/lib/dominga-prompt.js');
    const client = buildClientPrompt({ businessName: 'Clínica Sonrisa', info: 'Limpieza: $30.000.' });
    for (const p of [messaging, client]) {
      expect(p).toMatch(/emoji/);
      expect(p).toMatch(/como mucho 1 por globo/);
      expect(p).toMatch(/serio/);
    }
  });
});

describe('recordatorio por correo al agendar', () => {
  it('con agenda, ofrece el recordatorio del día antes como opcional y lo confirma solo si quedó', async () => {
    const { buildClientPrompt } = await import('../../src/lib/dominga-prompt.js');
    const con = buildClientPrompt({ businessName: 'Clínica Sonrisa', info: 'x', booking: true });
    expect(con).toMatch(/recordatorio por correo el día antes \(opcional/);
    expect(con).toMatch(/si trae recordatorio_por_correo/);
    const sin = buildClientPrompt({ businessName: 'Clínica Sonrisa', info: 'x' });
    expect(sin).not.toMatch(/recordatorio_por_correo/);
  });
});

// Auditoría 19-dic-2026: Dominga no promete integraciones ni voz que aún no existen.
describe('Dominga y lo que todavía no está construido', () => {
  it.each([['web', web], ['mensajería', messaging]])('%s: AgendaPro a pedido y voicebot que se arma al contratar', (_, p) => {
    expect(p).not.toMatch(/Agenda Pro se integra si el negocio la usa/);
    expect(p).not.toMatch(/voicebot está incluido/);
    expect(p).toMatch(/AgendaPro todavía no está integrado/);
    expect(p).toMatch(/llamadas con voicebot a pedido/);
  });
});

describe('nombre de la videollamada', () => {
  // En el sitio "demo" es probar uno mismo un negocio de ejemplo (/demo) y la
  // videollamada con el equipo es la "llamada de 20 minutos".
  it('Dominga la llama "llamada de 20 minutos" en todos los canales', () => {
    for (const canScheduleViaJSON of [true, false]) {
      const prompt = buildSystemPrompt({ canScheduleViaJSON });
      expect(prompt).toContain('## Agendar la llamada');
      expect(prompt).not.toMatch(/La demo es una videollamada|## Agendar la demo/);
    }
  });

  it('client bot sells only listed products, sends the store link and uses the fixed order line (wants_to_buy)', async () => {
    const { buildClientPrompt } = await import('../../src/lib/dominga-prompt.js');
    const { detectEscalation } = await import('../../src/lib/escalation.js');
    const p = buildClientPrompt({ businessName: 'Velas Luna', info: 'Vela de soya: $8.990.' });
    expect(p).toContain('ofrece solo los que están en la información');
    expect(p).toContain('link de compra');
    const line = p.match(/"(Le aviso al equipo[^"]+)"/)[1];
    expect(detectEscalation('quiero una', line).reason).toBe('wants_to_buy');
    expect(p).toContain('Nunca digas que el pedido, el pago o el despacho quedaron hechos');
  });

  it('demo bot never promises a real order', async () => {
    const { buildClientPrompt } = await import('../../src/lib/dominga-prompt.js');
    const p = buildClientPrompt({ businessName: 'Velas Luna', info: 'x', demo: { channel: 'web' } });
    expect(p).not.toContain('Le aviso al equipo para que te contacte');
    expect(p).toContain('es una demostración');
  });
});
