import { describe, it, expect, afterEach, vi } from 'vitest';
import { env as workerEnv } from 'cloudflare:test';
import { widgetLook, widgetLookField, textOn, DEFAULT_COLOR } from '../../src/lib/widgetLook.js';
import { onRequestGetWidgetScript } from '../../src/api/widget.js';
import { widgetToken } from '../../src/lib/clientInvite.js';

const base = { id: '11111111-1111-4111-8111-111111111111', nombre: 'Clínica Sonrisa', bot_prompt: 'x' };

afterEach(() => vi.unstubAllGlobals());

describe('apariencia del chat web de cada cliente', () => {
  it('sin configuración: negro, a la derecha, nombre del cliente y saludo estándar con IA', () => {
    expect(widgetLook(base)).toEqual({
      color: DEFAULT_COLOR, textColor: '#ffffff', name: 'Clínica Sonrisa', side: 'right',
      greetings: ['Hola, soy la asistente de IA de Clínica Sonrisa. ¿En qué te puedo ayudar?']
    });
  });

  it('usa color, nombre visible, lado y saludo del cliente; texto legible sobre el color', () => {
    const look = widgetLook({ ...base, widget_apariencia: { color: '#FFD400', titulo: 'Sonrisa', saludo: 'Hola, soy la asistente IA de Sonrisa 😊', lado: 'izquierda' } });
    expect(look).toMatchObject({ color: '#ffd400', textColor: '#111111', name: 'Sonrisa', side: 'left', greetings: ['Hola, soy la asistente IA de Sonrisa 😊'] });
    expect(textOn('#1a73e8')).toBe('#ffffff');
  });

  it('si el saludo propio no dice que es IA, el chat se presenta primero como IA', () => {
    expect(widgetLook({ ...base, widget_apariencia: { saludo: '¡Bienvenida! ¿Agendamos tu limpieza?' } }).greetings).toEqual([
      'Hola, soy la asistente de IA de Clínica Sonrisa.', '¡Bienvenida! ¿Agendamos tu limpieza?'
    ]);
  });

  it('ignora un color inválido guardado (nada de CSS arbitrario en el sitio del cliente)', () => {
    expect(widgetLook({ ...base, widget_apariencia: { color: 'red;}body{display:none' } }).color).toBe(DEFAULT_COLOR);
  });

  it('formulario: guarda solo lo distinto al valor por defecto y rechaza colores inválidos', () => {
    expect(widgetLookField({ color: DEFAULT_COLOR, titulo: '', saludo: ' ', lado: 'derecha' })).toBeNull();
    expect(widgetLookField({ color: '#1A73E8', titulo: 'Sonrisa', saludo: 'Hola', lado: 'izquierda' }))
      .toEqual({ color: '#1a73e8', titulo: 'Sonrisa', saludo: 'Hola', lado: 'izquierda' });
    expect(() => widgetLookField({ color: 'azul' })).toThrow(/color/);
  });

  it('el script del sitio lleva la apariencia del cliente', async () => {
    const cliente = { ...base, widget_apariencia: { color: '#1a73e8', lado: 'izquierda' } };
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify([cliente]), { headers: { 'Content-Type': 'application/json' } })));
    const env = { ADMIN_SESSION_SECRET: 's', SUPABASE_URL: 'https://supabase.test', SUPABASE_SERVICE_KEY: 'k', RATE_LIMIT_KV: workerEnv.RATE_LIMIT_KV };
    const token = await widgetToken(env, base.id);
    const js = await (await onRequestGetWidgetScript({ request: new Request(`https://atiendemelapyme.cl/widget/${token}.js`), env, token })).text();
    expect(js).toContain('"color":"#1a73e8","textColor":"#ffffff"');
    expect(js).toContain('"side":"left"');
    expect(js).toContain("CFG.side === 'left'");
    expect(js).toContain('background:var(--c);color:var(--t)');
    expect(() => new Function(js)).not.toThrow();
  });
});
