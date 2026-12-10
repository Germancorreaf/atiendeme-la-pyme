import { describe, it, expect } from 'vitest';
import { escapeHtml, renderEmailShell, COLORS } from '../../src/lib/email-template.js';

describe('plantilla de correos', () => {
  it('escapa HTML', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
    expect(escapeHtml(null)).toBe('');
  });
  it('arma el correo con la etiqueta, el cuerpo y la pie', () => {
    const html = renderEmailShell({ tag: 'ALERTA', bodyHtml: '<p>hola</p>', footerNote: 'nota-pie' });
    expect(html).toContain('ALERTA');
    expect(html).toContain('<p>hola</p>');
    expect(html).toContain('nota-pie');
    expect(html).toContain(COLORS.accent);
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true);
  });
});
