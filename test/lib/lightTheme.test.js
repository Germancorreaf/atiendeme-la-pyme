import { describe, it, expect } from 'vitest';
import { SELF } from 'cloudflare:test';

describe('variante clara de la landing (/claro)', () => {
  it('sirve la misma landing con la paleta clara, sin indexar y con canonical a /', async () => {
    const res = await SELF.fetch('https://example.com/claro');
    expect(res.status).toBe(200);
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex');
    const html = await res.text();
    expect(html).toContain('<style id="tema-claro">');
    expect(html).toContain('--bg:#FFFFFF');
    expect(html).toContain('<meta name="robots" content="noindex, follow">');
    expect(html).not.toContain('<meta name="robots" content="index, follow">');
    expect(html).toContain('<link rel="canonical" href="https://atiendemelapyme.cl/">');
  });

  it('no cambia la landing actual en /', async () => {
    const html = await (await SELF.fetch('https://example.com/')).text();
    expect(html).not.toContain('tema-claro');
    expect(html).toContain('<meta name="robots" content="index, follow">');
  });

  it('no aparece en el sitemap', async () => {
    const xml = await (await SELF.fetch('https://example.com/sitemap.xml')).text();
    expect(xml).not.toContain('/claro');
  });
});
