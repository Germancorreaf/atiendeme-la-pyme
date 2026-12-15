// src/lib/almacenTheme.js
// Diseño "almacén" compartido por todas las páginas públicas: la landing, las
// páginas de rubro y de tema, /demo, /onboarding, términos, privacidad y 404.
// Aquí están los colores, las fuentes, los botones, el encabezado con su menú,
// el pie y el JS del menú, para que cada página no tenga su propia copia.
//
// La paleta vive en 5 variables de :root (--am fondo, --ink tinta, --rojo acento,
// --blanco papel, --rojo-osc hover). Cambiar de paleta es cambiar esas 5.
// Las variables antiguas (--bg, --panel, --text, --muted, --line, --accent…) se
// mantienen como alias para que piezas comunes como el aviso de cookies sigan
// tomando los colores del tema.

export const THEME_COLOR = '#E2BF5E';

export const FONT_LINKS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;800&family=Caveat:wght@700&display=swap" rel="stylesheet">`;

export const THEME_CSS = `:root{color-scheme:light;--am:#E2BF5E;--ink:#211D18;--rojo:#A8432B;--blanco:#FBF7EE;--rojo-osc:#8E3622;--gris:#F1EEE6;--suave:color-mix(in srgb,var(--ink) 80%,transparent);--suave-osc:color-mix(in srgb,var(--blanco) 82%,transparent);--linea:color-mix(in srgb,var(--ink) 45%,transparent);--cartel:'Anton',Impact,'Arial Narrow',sans-serif;--texto:'Archivo',system-ui,-apple-system,'Segoe UI',sans-serif;--mano:'Caveat',cursive;--ease:cubic-bezier(0.23,1,0.32,1);--bg:var(--am);--panel:var(--blanco);--text:var(--ink);--muted:var(--suave);--muted2:var(--suave);--line:var(--linea);--line-hard:var(--ink);--accent:var(--rojo);--ok:#1F7A45;--err:var(--rojo)}
*{box-sizing:border-box;min-width:0}
html{scroll-behavior:smooth;scroll-padding-top:90px;overflow-x:clip}
body{margin:0;background:var(--am);color:var(--ink);font:500 17px/1.55 var(--texto);font-synthesis:none;overflow-x:clip;-webkit-font-smoothing:antialiased;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
::selection{background:var(--ink);color:var(--am)}
a{color:inherit}
button,input,textarea,select{font-family:inherit}
:focus-visible{outline:3px solid var(--rojo);outline-offset:3px}
svg{display:block}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.ico{width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.in{max-width:1180px;margin:0 auto;padding:0 28px}
h1,h2,h3{margin:0;font-weight:400}
p{margin:0;text-wrap:pretty}
h1.cartel,.cartel-h1{font-family:var(--cartel);font-size:clamp(48px,7vw,96px);line-height:.92;text-transform:uppercase;text-wrap:balance}
h2{font-family:var(--cartel);font-size:clamp(38px,5.6vw,72px);line-height:.95;text-transform:uppercase;text-wrap:balance}
h2 .red,h1 .red{color:var(--rojo)}
section{padding:72px 0}
section[id]{scroll-margin-top:90px}
.lead{margin-top:18px;max-width:60ch;font-size:19px;line-height:1.5}
.kicker{display:inline-block;background:var(--ink);color:var(--blanco);font-weight:800;font-size:14px;letter-spacing:.06em;text-transform:uppercase;padding:6px 12px}
.mano{font-family:var(--mano);font-weight:700;font-size:30px;line-height:1;color:var(--rojo)}
.saltar{position:fixed;left:16px;top:-80px;z-index:100;background:var(--ink);color:var(--am);padding:12px 18px;font-weight:800;text-decoration:none}.saltar:focus{top:12px}
.nota{position:relative;background:var(--blanco);border:3px solid var(--ink);border-radius:6px;padding:28px 24px;box-shadow:10px 10px 0 var(--ink)}
.link{font-weight:800;text-decoration-thickness:3px;text-underline-offset:3px}
/* botones */
.btns{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;text-decoration:none;font:800 17px/1.1 var(--texto);padding:14px 20px;border-radius:12px;border:3px solid var(--ink);background:var(--blanco);color:var(--ink);cursor:pointer;box-shadow:4px 4px 0 var(--ink);transition:background-color 120ms ease,color 120ms ease,transform 120ms ease,box-shadow 120ms ease}
.btn.solid{background:var(--ink);color:var(--am)}
.btn.rojo{background:var(--rojo);color:var(--blanco)}
/* hover: el botón se hunde 2 px contra su sombra y cambia de color. Sin giros ni escalas. */
.btn:hover{transform:translate(2px,2px);box-shadow:2px 2px 0 var(--ink);background:var(--ink);color:var(--am)}
.btn.solid:hover,.btn.rojo:hover{background:var(--rojo-osc);color:var(--blanco)}
.btn:active,.btn-primary:active{transform:translate(2px,2px);box-shadow:2px 2px 0 var(--ink)}
.btn .ico{font-size:20px}
/* encabezado */
.top{position:sticky;top:0;z-index:40;background:var(--am);border-bottom:3px solid var(--ink)}
.top .in{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:72px}
.logo{font-family:var(--cartel);font-weight:400;font-size:26px;letter-spacing:.01em;text-transform:uppercase;background:var(--ink);color:var(--am);padding:4px 12px 2px;transform:rotate(-2deg);text-decoration:none;white-space:nowrap}
.top nav{display:flex;align-items:center;gap:20px;font-weight:800;font-size:16px}
.top nav a{text-decoration:none;padding:8px 0}
.top nav a:hover{text-decoration:underline;text-decoration-thickness:3px}
.top nav .cta{background:var(--rojo);color:var(--blanco);padding:11px 18px;border-radius:12px}
.top nav .cta:hover{text-decoration:none;background:var(--rojo-osc)}
.menu{display:none;position:relative}
.menu summary{list-style:none;cursor:pointer;min-height:44px;display:flex;align-items:center;gap:6px;padding:8px 14px;border:3px solid var(--ink);border-radius:12px;font-weight:800;background:var(--blanco)}
.menu summary::-webkit-details-marker{display:none}
.menu .panel{position:absolute;right:0;top:56px;display:flex;flex-direction:column;background:var(--blanco);border:3px solid var(--ink);border-radius:6px;padding:8px;min-width:240px;box-shadow:8px 8px 0 var(--ink)}
.menu .panel a{padding:12px;text-decoration:none;font-weight:800}
.menu .panel a:hover{background:var(--am)}
/* pie */
.pie{background:var(--ink);color:var(--blanco);padding:48px 0 110px;font-size:15px}
.pie .logo{display:inline-block;background:var(--am);color:var(--ink)}
.pie nav{display:flex;flex-wrap:wrap;gap:4px 20px;margin-top:22px}
.pie nav a{text-decoration:none;padding:6px 0;font-weight:600}
.pie nav a:hover{color:var(--am);text-decoration:underline}
.pie .legal{margin-top:20px;color:var(--suave-osc);font-weight:400}
@media (max-width:900px){.top nav{display:none}.menu{display:block}}
@media (max-width:640px){.in{padding:0 18px}section{padding:56px 0}body{font-size:16px}.logo{font-size:22px}.btn{flex:1 1 100%}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}`;

const ICON_CHEVRON = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

// Encabezado con el menú. En la landing los enlaces son anclas (#precios); en las
// demás páginas apuntan a la landing (/#precios).
export function siteHeader({ home = false } = {}) {
  const h = home ? '' : '/';
  return `<a class="saltar" href="#contenido">Saltar al contenido</a>
<header class="top">
  <div class="in">
    <a class="logo" href="${home ? '#inicio' : '/'}" translate="no">Atiéndeme la Pyme</a>
    <nav class="nav-links" aria-label="Secciones">
      <a href="${h}#solucion">Solución</a>
      <a href="${h}#precios">Precios</a>
      <a href="${h}#faq">Preguntas</a>
      <a href="${h}#contacto">Agendar llamada</a>
      <a class="cta" href="/demo" data-cta="nav_probar_demo">Probar demo gratis</a>
    </nav>
    <details class="menu">
      <summary>Menú ${ICON_CHEVRON}</summary>
      <div class="panel">
        <a href="${h}#probar">Probar con tu rubro</a>
        <a href="${h}#solucion">Solución</a>
        <a href="${h}#canales">Canales</a>
        <a href="${h}#precios">Precios</a>
        <a href="${h}#faq">Preguntas</a>
        <a href="${h}#contacto">Agendar llamada</a>
        <a href="/demo">Probar demo gratis</a>
      </div>
    </details>
  </div>
</header>`;
}

export const RUBRO_LINKS = [
  ['/chatbot-whatsapp-para-pymes', 'WhatsApp para pymes'],
  ['/chatbot-ia-para-clinicas-dentales', 'Clínicas dentales'],
  ['/chatbot-ia-para-centros-medicos', 'Centros médicos'],
  ['/chatbot-ia-para-centros-esteticos', 'Centros estéticos'],
  ['/chatbot-ia-para-veterinarias', 'Veterinarias'],
  ['/chatbot-ia-para-peluquerias-y-barberias', 'Peluquerías y barberías'],
  ['/chatbot-ia-para-kinesiologos', 'Kinesiólogos'],
  ['/chatbot-ia-para-psicologos', 'Psicólogos'],
  ['/chatbot-ia-para-spa-y-masajes', 'Spa y masajes'],
];

export function siteFooter({ extra = '' } = {}) {
  return `<footer class="pie">
  <div class="in">
    <a class="logo" href="/" translate="no">Atiéndeme la Pyme</a>
    <nav class="links rubros" aria-label="Chatbot por canal y rubro">
      ${RUBRO_LINKS.map(([href, label]) => `<a href="${href}">${label}</a>`).join('\n      ')}
    </nav>
    <nav aria-label="Legal">
      <a href="/terminos">Términos</a>
      <a href="/privacidad">Privacidad</a>
      <a href="mailto:hola@atiendemelapyme.cl">Contacto</a>
      <a href="https://instagram.com/atiendemelapyme" target="_blank" rel="noopener">Instagram</a>${extra}
    </nav>
    <p class="legal">© 2026 Atiéndeme la Pyme</p>
  </div>
</footer>`;
}

// El menú móvil se cierra al elegir un enlace, con Escape o tocando fuera.
export const MENU_JS = `(function(){
  var menu = document.querySelector('.top .menu');
  if (!menu) return;
  menu.querySelectorAll('.panel a').forEach(function(a){ a.addEventListener('click', function(){ menu.open = false; }); });
  document.addEventListener('click', function(e){ if (menu.open && !menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
})();`;

// Páginas de texto (términos, privacidad, onboarding): portada con título de
// cartel y el contenido en una hoja blanca.
export const PAGE_CSS = `.wrap{max-width:980px;margin:0 auto;padding:0 28px 80px}
.legal-hero{padding:56px 0 36px}
.sign-badge{display:inline-flex;align-items:center;gap:8px;background:var(--ink);color:var(--blanco);font-weight:800;font-size:14px;letter-spacing:.04em;padding:6px 12px}
.sign-badge .dot{display:none}
.legal-hero h1{margin:18px 0 0;font-family:var(--cartel);font-size:clamp(44px,7vw,84px);line-height:.92;text-transform:uppercase;text-wrap:balance}
.legal-hero .sub{margin:18px 0 0;max-width:62ch;font-size:19px;line-height:1.5}
.legal-body{background:var(--blanco);border:3px solid var(--ink);border-radius:6px;box-shadow:10px 10px 0 var(--ink);padding:8px clamp(20px,4vw,40px)}
.clause{padding:30px 0;border-top:2px dashed var(--linea)}
.clause:first-child{border-top:0}
.clause .num{display:inline-grid;place-items:center;min-width:40px;height:40px;padding:0 8px;border-radius:999px;background:var(--rojo);color:var(--blanco);font-weight:800;font-size:15px;margin-bottom:12px}
.clause h2{margin:0 0 12px;font-family:var(--cartel);font-size:clamp(26px,3vw,34px);line-height:1.05;text-transform:uppercase;color:var(--ink)}
.clause p{margin:0 0 12px;font-size:17px;line-height:1.65;max-width:70ch}
.clause p:last-child{margin-bottom:0}
.clause a{color:var(--rojo);font-weight:800;text-decoration:underline;text-underline-offset:3px}
.clause ul{margin:0 0 12px 22px;padding:0;font-size:17px;line-height:1.65;max-width:68ch}
.clause ul li{margin-bottom:6px}
.legal-cta{margin-top:56px;text-align:center}
.legal-cta p{margin:0 0 20px;font-size:19px}
.btn-primary{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:14px 22px;border-radius:12px;border:3px solid var(--ink);background:var(--ink);color:var(--am);font:800 17px/1.1 var(--texto);text-decoration:none;cursor:pointer;box-shadow:4px 4px 0 var(--ink);transition:background-color 120ms ease,color 120ms ease,transform 120ms ease,box-shadow 120ms ease}
.btn-primary:hover{transform:translate(2px,2px);box-shadow:2px 2px 0 var(--ink);background:var(--rojo-osc);color:var(--blanco)}
@media (max-width:640px){.wrap{padding:0 18px 64px}.legal-hero{padding:40px 0 28px}.legal-body{box-shadow:6px 6px 0 var(--ink)}}`;
