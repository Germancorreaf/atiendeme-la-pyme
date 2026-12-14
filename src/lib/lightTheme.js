// Variante clara de la landing (fondo blanco), en revisión: se sirve en /claro sin tocar "/".
// La landing usa variables CSS (--bg, --text, --accent…) para casi todo, así que la variante
// es un bloque <style> que se agrega al final del <head> y redefine la paleta, más unos pocos
// ajustes donde el tema oscuro asume "texto claro sobre fondo oscuro".
//
// Paleta clara (contraste sobre #FFFFFF, WCAG):
//   --bg        #FFFFFF  fondo
//   --panel     #F6F5F0  tarjetas/paneles (blanco cálido, sigue el "paper-white" de marca)
//   --line      #E2E1DA  líneas finas y cuadrícula
//   --line-hard #0A0A0A  bordes gruesos y sombras desplazadas (neo-brutalista en negro)
//   --text      #0A0A0A  texto            (19.8:1)
//   --muted     #5C5C55  texto secundario (6.7:1)
//   --muted2    #6B6B63  texto terciario  (5.4:1)
//   --accent    #E8A33D  ámbar de marca, SOLO como relleno (botones, cursor, sombras) con texto negro (9.2:1)
//   --accent-text #A65D08 ámbar oscuro para texto/enlaces sobre blanco (5.0:1)
//   --ok        #178A45  verde "en línea" (4.4:1; el #43D17C original da 2:1 sobre blanco)

export const LIGHT_THEME_CSS = `
:root{
  --bg:#FFFFFF;
  --panel:#F6F5F0;
  --line:#E2E1DA;
  --line-hard:#0A0A0A;
  --text:#0A0A0A;
  --muted:#5C5C55;
  --muted2:#6B6B63;
  --accent:#E8A33D;
  --accent-text:#A65D08;
  --ok:#178A45;
  --err:#D93A30;
  --ink:#0A0A0A;
  color-scheme:light;
}
.grid-bg{opacity:.6;}
.menu-overlay{background:rgba(10,10,10,.35);}

/* Ámbar como texto: sobre blanco el #E8A33D no se lee (2.2:1), se usa la versión oscura. */
a:hover,.hero-alt a,.try-wa a,.hero-visual-cap a,.label b,.menu-list a::before,.menu-list a:hover,
.menu-socials-title,.menu-socials-list a:hover,.faq-q:hover,.faq-q .chev,.faq-a::before,
.plans-try a,footer .links a:hover,.activity-row .tag.on,.addon-plus,.cta-icon{color:var(--accent-text);}
.cta-card:hover .cta-icon{color:var(--ink);}

/* Palabras destacadas del titular: marcador ámbar detrás del texto negro (más marca que texto ámbar). */
.hero h1 em{color:var(--ink);background:linear-gradient(transparent 58%,var(--accent) 58%,var(--accent) 92%,transparent 92%);}
.pill em{color:var(--accent-text);}

/* Fondos "invertidos": en oscuro eran claros con texto negro; en claro son negros con texto blanco. */
body.menu-open .nav-toggle,.btn-outline:hover,.plan-btn:hover,.plan-btn.solid:hover{color:#FFFFFF;}
#atp-chat-send:hover{color:#FFFFFF;}

/* Botón del agregado (fondo ámbar): negro con texto ámbar se mantiene; el hover pasa a blanco. */
.addon-cta .plan-btn:hover{background:#FFFFFF;color:var(--ink);border-color:var(--ink);}
`;

/**
 * Devuelve la landing con la paleta clara aplicada. No indexable (es una vista previa) y con
 * canonical a "/" para que Google no la trate como contenido duplicado.
 */
export function withLightTheme(html) {
    return html
        .replace('<meta name="robots" content="index, follow">', '<meta name="robots" content="noindex, follow">')
        .replace('<meta name="theme-color" content="#0A0A0A">', '<meta name="theme-color" content="#FFFFFF">')
        .replace('</head>', `<style id="tema-claro">${LIGHT_THEME_CSS}</style>\n</head>`);
}
