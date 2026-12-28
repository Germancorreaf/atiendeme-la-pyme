import { describe, it, expect } from 'vitest';
import { detectEscalation } from '../../src/lib/escalation.js';

describe('detectEscalation', () => {
  it('flags when the user explicitly asks to talk to a person', () => {
    const result = detectEscalation('quiero hablar con una persona por favor', 'Claro, te ayudo');
    expect(result).toEqual({ escalate: true, reason: 'user_requested_human' });
  });

  it('flags variations of asking for a human', () => {
    expect(detectEscalation('necesito hablar con el dueño', '').escalate).toBe(true);
    expect(detectEscalation('me pueden llamar?', '').escalate).toBe(true);
    expect(detectEscalation('quiero atención humana porfa', '').escalate).toBe(true);
  });

  it('flags when the bot falls back to its honest "no puedo resolver esto" line', () => {
    const result = detectEscalation(
      '¿tienen integración con SAP?',
      'Esa pregunta la responden mejor en hola@atiendemelapyme.cl — te contestan al tiro'
    );
    expect(result).toEqual({ escalate: true, reason: 'bot_could_not_resolve' });
    expect(detectEscalation('x', 'la responden mejor en contacto@atiendemelapyme.cl').escalate).toBe(true);
  });

  it('flags when the bot uses the "team will respond" fallback for human requests', () => {
    const result = detectEscalation(
      'quiero hablar con alguien',
      'El equipo te responde a la brevedad, te dejo anotado tu mensaje 😊'
    );
    expect(result.escalate).toBe(true);
  });

  it('flags a purchase the business has to close (fixed sales line), on every channel', () => {
    const reply = 'Serían 2 velas de soya, $17.980 en total.\n\nLe aviso al equipo para que te contacte y cierre tu pedido.';
    expect(detectEscalation('quiero 2 velas', reply)).toEqual({ escalate: true, reason: 'wants_to_buy' });
    expect(detectEscalation('quiero 2 velas', reply, { messaging: true })).toEqual({ escalate: true, reason: 'wants_to_buy' });
  });

  it('does not flag a product answer that only sends the store link', () => {
    const result = detectEscalation('¿tienen velas de soya?', 'Sí, a $8.990. Puedes comprarla aquí: https://tienda.cl/velas');
    expect(result).toEqual({ escalate: false, reason: null });
  });

  it('does not flag a normal, resolved exchange', () => {
    const result = detectEscalation(
      '¿cuánto cuesta el plan básico?',
      'El plan básico es $149.990 de implementación + $49.990/mes 😊'
    );
    expect(result).toEqual({ escalate: false, reason: null });
  });

  it('does not false-positive on unrelated uses of "persona" or "humano"', () => {
    const result = detectEscalation(
      'somos una empresa con trato muy humano, buscamos algo parecido',
      'Suena bien, contame más de tu negocio'
    );
    expect(result.escalate).toBe(false);
  });

  it('handles missing/empty inputs without throwing', () => {
    expect(() => detectEscalation()).not.toThrow();
    expect(detectEscalation().escalate).toBe(false);
  });

  it('promesa de confirmar la cita por correo: solo en canales de mensajería', () => {
    const reply = '¡Listo! Te confirmo por correo el jueves a las 10:00.';
    expect(detectEscalation('quiero agendar', reply, { messaging: true }).reason).toBe('wants_to_schedule');
    expect(detectEscalation('quiero agendar', reply).escalate).toBe(false);
  });

  it('"te llega la confirmación por correo" del chat web no es una promesa pendiente', () => {
    const reply = 'Listo, quedó agendada. Te llega la confirmación por correo.';
    expect(detectEscalation('agendar', reply, { messaging: true }).escalate).toBe(false);
  });
});
