import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';
import { typingMs, bubbleDelay, chunkBubbles, sendPaced } from '../../src/lib/chatPacing.js';
import { widgetScript } from '../../src/api/widget.js';

const noJitter = () => 0;

describe('ritmo de conversación en los canales', () => {
  it('el tiempo de escritura es proporcional al largo del mensaje (50 ms por carácter), con techo', () => {
    expect(typingMs('Hola', noJitter)).toBe(700);
    expect(typingMs('x'.repeat(100), noJitter)).toBe(5500);
    expect(typingMs('x'.repeat(1000), noJitter)).toBe(8000);
  });

  it('el primer globo descuenta una parte de lo que ya tardó en pensar, sin bajar del 60 %; si tardó mucho, sale sin pausa', () => {
    const text = 'x'.repeat(100); // 5500 ms de escritura
    expect(bubbleDelay(text, 0, 0, noJitter)).toBe(5500);
    expect(bubbleDelay(text, 0, 3000, noJitter)).toBe(4600);
    expect(bubbleDelay(text, 0, 11000, noJitter)).toBe(5500 * 0.6);
    expect(bubbleDelay(text, 0, 13000, noJitter)).toBe(0);
    expect(bubbleDelay(text, 1, 0, noJitter)).toBeCloseTo(4950);
  });

  it('un bloque largo no sale con una pausa corta: la pausa crece con el texto', () => {
    const corto = bubbleDelay('Hola, ¿cómo estás?', 0, 0, noJitter);
    const largo = bubbleDelay('x'.repeat(140), 0, 0, noJitter);
    expect(largo).toBeGreaterThan(corto * 5);
    expect(largo).toBeGreaterThan(7000);
  });

  it('parte los bloques largos en mensajes de ~140 caracteres, donde termina una oración', () => {
    const oracion = 'Esta es una oración de unos cincuenta caracteres.';
    const bloque = `${oracion} ${oracion} ${oracion} ${oracion}`;
    const partes = chunkBubbles([bloque]);
    expect(partes.length).toBeGreaterThan(1);
    for (const p of partes) {
      expect(p.length).toBeLessThanOrEqual(150);
      expect(p.endsWith('.')).toBe(true);
    }
    expect(partes.join(' ')).toBe(bloque);
    expect(chunkBubbles(['Hola.', 'Todo bien.'])).toEqual(['Hola.', 'Todo bien.']);
    expect(chunkBubbles(Array.from({ length: 9 }, (_, i) => `m${i}`))).toHaveLength(6);
  });

  it('envía de a un globo, con "escribiendo…" y su pausa antes de cada uno', async () => {
    const events = [];
    const ok = await sendPaced(
      ['Hola', 'x'.repeat(100)],
      async (b, i) => { events.push(`envia ${i}`); },
      async () => { events.push('escribiendo'); },
      { rand: noJitter, wait: async (ms) => { events.push(`espera ${Math.round(ms)}`); } }
    );
    expect(ok).toBe(true);
    expect(events).toEqual(['escribiendo', 'espera 700', 'envia 0', 'escribiendo', 'espera 4950', 'envia 1']);
  });

  it('corta si un envío falla y respeta el tope total de pausa', async () => {
    const sent = [];
    expect(await sendPaced(['a', 'b', 'c'], async (b) => { sent.push(b); return b !== 'b'; }, async () => {}, { rand: noJitter, wait: async () => {} })).toBe(false);
    expect(sent).toEqual(['a', 'b']);

    let total = 0;
    const largos = Array.from({ length: 4 }, () => 'x'.repeat(300));
    await sendPaced(largos, async () => {}, async () => {}, { rand: noJitter, wait: async (ms) => { total += ms; } });
    expect(total).toBeLessThanOrEqual(15001);
    expect(total).toBeGreaterThan(14000);
  });

  it('en los tests las pausas están apagadas (setup-sin-pausas)', async () => {
    const t0 = Date.now();
    await sendPaced(['x'.repeat(300)], async () => {}, async () => {});
    expect(Date.now() - t0).toBeLessThan(500);
  });

  it('el widget de clientes muestra tres puntos, parte los bloques largos y entrega globo a globo', () => {
    const js = widgetScript({ name: 'Demo', endpoint: '/x', messagesEndpoint: '/m', storageKey: 'k', greetings: ['Hola'], color: '#111111', textColor: '#ffffff', side: 'right' });
    expect(js).toContain('function typingBubble()');
    expect(js).toContain('function deliver(list, elapsed)');
    expect(js).toContain('function chunk(list)');
    expect(js).toContain('500 + String(t).length * 50');
    expect(js).toContain('prefers-reduced-motion');
    expect(js).not.toContain('escribiendo…');
  });

  it('el chat de /demo y el de la landing hacen lo mismo', async () => {
    const demo = await (await SELF.fetch('https://example.com/demo')).text();
    expect(demo).toContain('function dots()');
    expect(demo).toContain('.demo-msg.typing i{');
    expect(demo).toContain('function chunk(list)');
    expect(demo).not.toContain("add('bot typing', 'Escribiendo…')");
    const home = await (await SELF.fetch('https://example.com/')).text();
    expect(home).toContain('500 + text.length * 50');
    expect(home).toContain('function splitParts(text)');
  });
});
