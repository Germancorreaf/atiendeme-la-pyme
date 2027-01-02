import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';

// Auditoría de Ahrefs del 27-dic-2026: /terminos y /privacidad tenían Open Graph
// incompleto (sin og:image) y sin tarjeta de X (Twitter), al revés que el resto del sitio.
const page = async (path) => (await SELF.fetch('https://example.com' + path)).text();

describe('auditoría Ahrefs 27-dic', () => {
  it.each(['/terminos', '/privacidad'])('%s: Open Graph completo y tarjeta de X', async (path) => {
    const html = await page(path);
    expect(html).toContain('<meta property="og:image" content="https://atiendemelapyme.cl/og-atiendeme-2027.png">');
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image">');
    expect(html).toContain('<meta property="og:locale" content="es_LA">');
  });
});
