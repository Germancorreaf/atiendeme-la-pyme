import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';

// La política publicada tiene que describir lo que el sistema hace de verdad:
// proveedores reales, panel del negocio, transferencia al extranjero y la ley nueva.
describe('política de privacidad publicada', () => {
  it('lista los proveedores y usos que el sistema tiene hoy', async () => {
    const html = (await (await SELF.fetch('https://example.com/privacidad')).text()).replaceAll('&nbsp;', ' ');
    for (const text of ['Instagram, Facebook Messenger y WhatsApp', 'Resend', 'Google Calendar', 'panel de solo lectura', 'fuera de Chile', 'Ley N.° 21.719', '15 de octubre de 2027', 'Última actualización: 15 de diciembre de 2026']) {
      expect(html).toContain(text);
    }
  });

  it('ya no afirma que no se recibe información de salud', async () => {
    const html = await (await SELF.fetch('https://example.com/privacidad')).text();
    expect(html).not.toContain('ni información sensible de salud');
    expect(html).toContain('no están diseñados para pedir contraseñas');
  });

  it('nombra a Metricool, cuyo pixel se carga con el consentimiento de cookies', async () => {
    const html = await (await SELF.fetch('https://example.com/privacidad')).text();
    expect(html).toContain('<strong>Metricool</strong>');
    expect(html).toContain('Google Analytics, Microsoft Clarity y Metricool');
  });
});
