import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';

// El chat de la landing responde con ritmo de conversación: globo de tres puntos,
// pausa según el largo y respuestas largas en varios globos. Dominga sigue
// presentándose como asistente de IA.
const home = async () => (await SELF.fetch('https://example.com/')).text();

describe('chat de la landing: ritmo de conversación', () => {
  it('muestra el globo de tres puntos y no el texto "escribiendo…" con emoji', async () => {
    const html = await home();
    expect(html).toContain("div.innerHTML = '<i></i><i></i><i></i>'");
    expect(html).toContain('@keyframes atp-punto');
    expect(html).not.toContain('✏️ escribiendo');
  });

  it('la respuesta pasa por una pausa según su largo y se parte en globos', async () => {
    const html = await home();
    expect(html).toContain('await deliver(displayText, Date.now() - startedAt)');
    expect(html).toContain('function typingTime(text)');
    expect(html).toContain('500 + text.length * 50');
    expect(html).toContain('function splitParts(text)');
    expect(html).toContain('const typingTimer = setTimeout(showTyping, 700)');
  });

  it('respeta movimiento reducido: sin animación y con pausas acotadas', async () => {
    const html = await home();
    expect(html).toContain('.atp-msg.bot-typing i{animation:none');
    expect(html).toContain('reduceMotion ? Math.min(ms, 1500) : ms');
  });

  it('los saludos siguen diciendo que es una asistente de IA', async () => {
    const html = await home();
    expect(html).toContain('Soy Dominga, la asistente de IA de Atiéndeme la Pyme');
  });
});
