import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';
import { typingMs, bubbleDelay, sendPaced } from '../../src/lib/chatPacing.js';
import { widgetScript } from '../../src/api/widget.js';

const noJitter = () => 0;

describe('ritmo de conversación en los canales', () => {
  it('el tiempo de escritura crece con el largo del mensaje, con piso y techo', () => {
    expect(typingMs('Hola', noJitter)).toBe(800);
    expect(typingMs('x'.repeat(100), noJitter)).toBe(2600);
    expect(typingMs('x'.repeat(1000), noJitter)).toBe(3500);
  });

  it('el primer globo descuenta parte de lo que ya tardó en pensar; si tardó mucho, sale sin pausa', () => {
    const text = 'x'.repeat(100); // 2600 ms de escritura
    expect(bubbleDelay(text, 0, 0, noJitter)).toBe(2600);
    expect(bubbleDelay(text, 0, 3000, noJitter)).toBe(800);
    expect(bubbleDelay(text, 0, 20000, noJitter)).toBe(0);
    expect(bubbleDelay(text, 1, 0, noJitter)).toBe(2080);
  });

  it('envía de a un globo, con "escribiendo…" antes de cada globo siguiente y su pausa', async () => {
    const events = [];
    const ok = await sendPaced(
      ['Hola', 'x'.repeat(100)],
      async (b, i) => { events.push(`envia ${i}`); },
      async () => { events.push('escribiendo'); },
      { rand: noJitter, wait: async (ms) => { events.push(`espera ${ms}`); } }
    );
    expect(ok).toBe(true);
    expect(events).toEqual(['espera 800', 'envia 0', 'escribiendo', 'espera 2080', 'envia 1']);
  });

  it('corta si un envío falla y respeta el tope total de pausa', async () => {
    const sent = [];
    expect(await sendPaced(['a', 'b', 'c'], async (b) => { sent.push(b); return b !== 'b'; }, async () => {}, { rand: noJitter, wait: async () => {} })).toBe(false);
    expect(sent).toEqual(['a', 'b']);

    let total = 0;
    const largos = Array.from({ length: 4 }, () => 'x'.repeat(300));
    await sendPaced(largos, async () => {}, async () => {}, { rand: noJitter, wait: async (ms) => { total += ms; } });
    expect(total).toBeLessThanOrEqual(9000);
  });

  it('el widget de clientes muestra tres puntos y entrega la respuesta globo a globo', () => {
    const js = widgetScript({ name: 'Demo', endpoint: '/x', messagesEndpoint: '/m', storageKey: 'k', greetings: ['Hola'], color: '#111111', textColor: '#ffffff', side: 'right' });
    expect(js).toContain('function typingBubble()');
    expect(js).toContain('function deliver(list, elapsed)');
    expect(js).toContain('prefers-reduced-motion');
    expect(js).not.toContain('escribiendo…');
  });

  it('el chat de /demo hace lo mismo', async () => {
    const html = await (await SELF.fetch('https://example.com/demo')).text();
    expect(html).toContain('function dots()');
    expect(html).toContain('demo-punto');
    expect(html).not.toContain("add('bot typing', 'Escribiendo…')");
  });
});
