import { describe, it, expect } from 'vitest';
import { THEME_CSS } from '../../src/lib/almacenTheme.js';

describe('cierre de las páginas sin teléfono 3D', () => {
  it('muestra la imagen de los teléfonos', () => {
    // la regla común `.js .fin3 img{display:none}` es para la portada, que dibuja con viva.js
    expect(THEME_CSS).toContain('.js .fin .fin3 img{display:block');
  });
});
