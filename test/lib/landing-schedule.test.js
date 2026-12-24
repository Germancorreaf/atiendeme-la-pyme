import { describe, it, expect } from 'vitest';
import { LANDING_TEMPLATE } from '../../src/lib/landing.js';
import { siteFooter } from '../../src/lib/almacenTheme.js';

describe('chat de la portada al agendar la llamada', () => {
  it('solo promete el correo de confirmación si de verdad salió', () => {
    expect(LANDING_TEMPLATE).toContain('scheduleResult.emailSent ?');
    expect(LANDING_TEMPLATE).not.toContain('Te enviaremos un correo de confirmación');
  });
});

describe('pie del sitio', () => {
  it('la columna con páginas por canal y por rubro no se titula solo "Rubros"', () => {
    const html = siteFooter();
    expect(html).toContain('Canales y rubros');
    expect(html).not.toContain('<h2 class="col-t">Rubros</h2>');
  });
});
