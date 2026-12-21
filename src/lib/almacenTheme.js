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

export const THEME_COLOR = '#F8F9FB';

export const FONT_LINKS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;800&family=Caveat:wght@700&display=swap" rel="stylesheet">`;

export const THEME_CSS = `:root{color-scheme:light;--am:#F8F9FB;--ink:#0F1B2D;--rojo:#C8412B;--blanco:#FFFFFF;--rojo-osc:#A33220;--gris:#F1EEE6;--suave:color-mix(in srgb,var(--ink) 80%,transparent);--suave-osc:color-mix(in srgb,var(--blanco) 82%,transparent);--linea:color-mix(in srgb,var(--ink) 45%,transparent);--cartel:'Anton',Impact,'Arial Narrow',sans-serif;--texto:'Archivo',system-ui,-apple-system,'Segoe UI',sans-serif;--mano:'Caveat',cursive;--ease:cubic-bezier(0.23,1,0.32,1);--bg:var(--am);--panel:var(--blanco);--text:var(--ink);--muted:var(--suave);--muted2:var(--suave);--line:var(--linea);--line-hard:var(--ink);--accent:var(--rojo);--ok:#1F7A45;--err:var(--rojo)}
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
.pie .cols{display:grid;grid-template-columns:1.5fr 1fr 1.1fr .9fr 1.3fr;gap:40px}
.pie .marca p{margin-top:20px;max-width:34ch;color:var(--suave-osc);font-weight:500;line-height:1.6}
.pie .redes{display:flex;gap:12px;margin-top:24px}
.pie .redes a{display:grid;place-items:center;width:44px;height:44px;border:2px solid var(--suave-osc);border-radius:12px;font-size:22px;transition:background-color 120ms ease,color 120ms ease}
.pie .redes a:hover{background:var(--am);color:var(--ink);border-color:var(--am)}
.pie .col-t{margin:0 0 20px;font:800 17px/1.2 var(--texto);color:var(--blanco)}
.pie ul{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.pie ul a{text-decoration:none;font-weight:500;font-size:15px;color:var(--suave-osc)}
.pie ul a:hover{color:var(--am);text-decoration:underline}
.pie .contacto-pie a{display:flex;align-items:center;gap:10px}
.pie .contacto-pie .ico{font-size:20px;color:var(--blanco)}
.pie .pie-fin{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px 24px;margin-top:56px;padding-top:24px;border-top:1px solid var(--suave-osc);font-size:14px;color:var(--suave-osc)}
@media (max-width:1000px){.pie .cols{grid-template-columns:repeat(2,minmax(0,1fr));gap:32px 20px}.pie .marca{grid-column:1/-1}.pie .marca{order:0}.pie .col:nth-of-type(2){order:1}.pie .col:nth-of-type(4){order:2}.pie .col:nth-of-type(3),.pie .col:nth-of-type(5){grid-column:1/-1}.pie .col:nth-of-type(3){order:3}.pie .col:nth-of-type(5){order:4}.pie .pie-rubros ul{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 20px}.pie .col-t{margin-bottom:14px}.pie .marca p{margin-top:16px}.pie .redes{margin-top:18px}.pie .pie-fin{margin-top:36px}}
@media (max-width:900px){.top nav{display:none}.menu{display:block}}
@media (max-width:640px){.in{padding:0 18px}section{padding:56px 0}body{font-size:16px}.logo{font-size:22px}.btn{flex:1 1 100%}}
/* movimiento entre páginas (View Transitions): el contenido se funde y lo que tiene nombre viaja a su nuevo lugar. Navegadores sin soporte cambian de página como siempre. */
@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}
.top{view-transition-name:encabezado}
::view-transition-group(*){animation-duration:420ms;animation-timing-function:var(--ease)}
::view-transition-old(*),::view-transition-new(*){animation-duration:260ms;animation-timing-function:ease}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}}`;

// Cambia el DOM con un fundido (View Transitions) cuando el navegador lo permite y
// la persona no pidió menos movimiento; si no, lo cambia al tiro. Se usa en las
// pestañas del inicio y en los rubros de /demo.
export const FUNDIR_JS = `function fundir(cambio){
  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || quieto) { cambio(); return; }
  document.startViewTransition(cambio);
}`;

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

const ICON = (d) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON_MAIL = ICON('<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>');
const ICON_PHONE = ICON('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>');
const ICON_WA = ICON('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>');
const ICON_IG = ICON('<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>');
const ICON_FB = ICON('<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>');

export function siteFooter({ extra = '' } = {}) {
  const lista = (items) => `<ul>${items.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul>`;
  return `<footer class="pie">
  <div class="in">
    <div class="cols">
      <div class="marca">
        <a class="logo" href="/" translate="no">Atiéndeme la Pyme</a>
        <p>Tu asistente de IA responde y agenda las consultas de noche y el fin de semana.</p>
        <div class="redes">
          <a href="https://wa.me/56922053594" target="_blank" rel="noopener" aria-label="WhatsApp">${ICON_WA}</a>
          <a href="https://instagram.com/atiendemelapyme" target="_blank" rel="noopener" aria-label="Instagram">${ICON_IG}</a>
          <a href="https://www.facebook.com/atiendemelapyme" target="_blank" rel="noopener" aria-label="Facebook">${ICON_FB}</a>
        </div>
      </div>
      <div class="col">
        <h2 class="col-t">Producto</h2>
        ${lista([['/#solucion', 'Solución'], ['/#precios', 'Precios'], ['/#faq', 'Preguntas'], ['/#contacto', 'Agendar llamada']])}
      </div>
      <div class="col">
        <h2 class="col-t">Rubros</h2>
        <nav class="pie-rubros" aria-label="Chatbot por canal y rubro">${lista(RUBRO_LINKS)}</nav>
      </div>
      <div class="col">
        <h2 class="col-t">Legal</h2>
        <ul>
          <li><a href="/terminos">Términos</a></li>
          <li><a href="/privacidad">Privacidad</a></li>${extra ? extra.replace(/<a /g, '<li><a ').replace(/<\/a>/g, '</a></li>') : ''}
        </ul>
      </div>
      <div class="col">
        <h2 class="col-t">Contacto</h2>
        <ul class="contacto-pie">
          <li><a href="mailto:hola@atiendemelapyme.cl">${ICON_MAIL}<span>hola@atiendemelapyme.cl</span></a></li>
          <li><a href="https://wa.me/56922053594" target="_blank" rel="noopener">${ICON_PHONE}<span>+56 9 2205 3594</span></a></li>
        </ul>
      </div>
    </div>
    <div class="pie-fin">
      <p>© 2026 Atiéndeme la Pyme</p>
      <p>Todos los derechos reservados</p>
    </div>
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
