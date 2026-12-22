// src/lib/almacenTheme.js
// Diseño compartido por las páginas públicas que no son la portada: rubros y temas,
// /demo, /onboarding, términos, privacidad y 404. Sigue el estilo de la portada
// (lib/landingCss.js): negro y naranja, letra del sistema, encabezado y pie oscuros.
// Aquí están los colores, los botones, el encabezado con su menú, el pie y el JS
// del menú. El pie (PIE_CSS) lo usa también la portada.
//
// El nombre "almacén" es del diseño anterior.

export const THEME_COLOR = '#121214';

export const FONT_LINKS = '';

// Pie de columnas, igual en la portada y en el resto. Usa --az, --cl y --ro de quien lo incluye.
export const PIE_CSS = `.pie{background:var(--az);color:var(--cl);font-size:15px;line-height:1.45;padding:clamp(56px,6vw,88px) 0 104px}.pie a{color:inherit;text-decoration:none;transition:color .2s}.pie a:hover{color:#fff;text-decoration:underline;text-underline-offset:4px}.pie ul{list-style:none;margin:0;padding:0}
.pie .in{max-width:1240px}.pie .cols{display:grid;grid-template-columns:1.3fr .75fr 2.1fr .55fr auto;gap:40px clamp(24px,3vw,48px)}.pie .logo{display:inline-block;min-height:0;color:#fff;font-size:24px;font-weight:600;letter-spacing:-.03em;line-height:1.2}.pie .logo:hover{text-decoration:none}.pie .marca p{margin:14px 0 0;max-width:27em;text-wrap:pretty}
.pie .redes{display:flex;gap:10px;margin-top:24px}.pie .redes a{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#ffffff1f;color:#fff;font-size:20px;transition:background-color .2s}.pie .redes a:hover{background:var(--ro)}
.pie .col-t{margin:4px 0 10px;color:#fff;font-size:15px;font-weight:600;letter-spacing:-.01em;line-height:1.4}.pie li a{display:inline-flex;align-items:center;gap:10px;min-height:36px}.pie .pie-rubros ul{columns:2;column-gap:24px}.pie .pie-rubros li{break-inside:avoid;line-height:1.3}.pie .contacto-pie a{white-space:nowrap}.pie .contacto-pie .ico{font-size:18px;color:#fff}
.pie .pie-fin{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 24px;margin-top:clamp(40px,5vw,64px);padding-top:22px;border-top:1px solid #ffffff2e;font-size:13px}.pie .pie-fin p{margin:0}
@media(max-width:1100px){.pie .cols{grid-template-columns:repeat(2,minmax(0,1fr));gap:36px 24px}.pie .marca,.pie .col:nth-of-type(3){grid-column:1/-1}.pie .col:nth-of-type(3){order:1}.pie .col:nth-of-type(5){order:2;grid-column:1/-1}}@media(max-width:834px){.pie li a{min-height:44px}}`;

export const THEME_CSS = `:root{color-scheme:light;--az:#121214;--ro:#CC4306;--cl:#D2D2D8;--am:#fff;--ink:#121214;--rojo:var(--ro);--blanco:#fff;--rojo-osc:#A63504;--gris:#F5F5F6;--suave:#5E5E66;--suave-osc:var(--cl);--linea:#D7D7DC;--texto:-apple-system,BlinkMacSystemFont,'SF Pro Text','Inter',system-ui,sans-serif;--cartel:var(--texto);--ease:cubic-bezier(.2,.75,.15,1);--bg:var(--am);--panel:var(--blanco);--text:var(--ink);--muted:var(--suave);--muted2:var(--suave);--line:var(--linea);--line-hard:var(--ink);--accent:var(--rojo);--ok:#1F7A45;--err:var(--rojo)}
*{box-sizing:border-box;min-width:0}
html{scroll-behavior:smooth;scroll-padding-top:70px;overflow-x:clip}
body{margin:0;background:var(--am);color:var(--ink);font:400 17px/1.5 var(--texto);letter-spacing:-.016em;overflow-x:clip;-webkit-font-smoothing:antialiased;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
::selection{background:var(--ink);color:var(--am)}
a{color:inherit}
button,input,textarea,select{font-family:inherit}
:focus-visible{outline:3px solid var(--rojo);outline-offset:3px}
svg{display:block}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.ico{width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.in{max-width:1068px;margin:0 auto;padding:0 22px}
h1,h2,h3{margin:0;font-weight:600;letter-spacing:-.022em;line-height:1.14}
p{margin:0;text-wrap:pretty}
h1.cartel,.cartel-h1,h2{font-weight:600;letter-spacing:-.035em;line-height:1.06;text-wrap:balance}
h1.cartel,.cartel-h1{font-size:clamp(42px,6vw,76px)}
h2{font-size:clamp(32px,4.4vw,52px)}
h2 .red,h1 .red{color:var(--rojo)}
section{padding:72px 0}
section[id]{scroll-margin-top:70px}
.lead{margin-top:18px;max-width:60ch;font-size:19px;line-height:1.45}
.kicker{display:inline-block;color:var(--rojo);font-weight:600;font-size:16px}
.saltar{position:fixed;left:16px;top:-80px;z-index:100;background:#fff;color:var(--ink);padding:12px 18px;text-decoration:none}.saltar:focus{top:8px}
.nota{position:relative;background:var(--gris);border-radius:24px;padding:28px 24px}
.link{color:var(--rojo);font-weight:600;text-underline-offset:3px}
/* botones */
.btns{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:44px;text-decoration:none;font:500 17px/1.2 var(--texto);padding:10px 22px;border-radius:99px;border:1px solid var(--linea);background:var(--blanco);color:var(--ink);cursor:pointer;transition:background-color .2s,color .2s}
.btn.solid{background:var(--ink);border-color:var(--ink);color:#fff}
.btn.rojo{background:var(--rojo);border-color:var(--rojo);color:#fff}
.btn:hover{background:var(--gris)}
.btn.solid:hover,.btn.rojo:hover{background:var(--rojo-osc);border-color:var(--rojo-osc)}
.btn .ico{font-size:20px}
/* encabezado */
.top{position:sticky;top:0;z-index:40;background:var(--ink);color:#f5f5f7}
.top .in{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:52px}
.logo{font-weight:600;font-size:18px;letter-spacing:-.025em;text-decoration:none;white-space:nowrap;min-height:44px;display:flex;align-items:center}
.top nav{display:flex;align-items:center;gap:28px;font-size:14px}
.top nav a{text-decoration:none;opacity:.86;min-height:44px;display:flex;align-items:center}
.top nav a:hover{opacity:1}
.top nav .cta{opacity:1;min-height:32px;background:var(--rojo);color:#fff;padding:5px 15px;border-radius:99px}
.top nav .cta:hover{background:var(--rojo-osc)}
.menu{display:none;position:relative}
.menu summary{list-style:none;cursor:pointer;min-height:44px;display:flex;align-items:center;gap:6px;padding:0 4px;font-size:15px}
.menu summary::-webkit-details-marker{display:none}
.menu .panel{position:absolute;right:0;top:48px;display:flex;flex-direction:column;background:var(--ink);border:1px solid #ffffff26;border-radius:18px;padding:8px;min-width:240px;box-shadow:0 24px 60px -20px #0008}
.menu .panel a{padding:12px;text-decoration:none}
.menu .panel a:hover{background:#ffffff1f;border-radius:12px}
/* pie */
${PIE_CSS}
@media (max-width:900px){.top nav{display:none}.menu{display:block}}
@media (max-width:640px){.in{padding:0 18px}section{padding:56px 0}body{font-size:16px}.btns .btn{flex:1 1 100%}}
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

// Páginas de texto (términos, privacidad, onboarding): portada oscura con el
// título y el contenido debajo, sobre blanco.
export const PAGE_CSS = `.wrap{max-width:900px;margin:0 auto;padding:0 22px 80px}
.legal-hero{padding:64px 0 56px;margin-bottom:24px;background:var(--ink);color:#fff;box-shadow:0 0 0 100vmax var(--ink);clip-path:inset(0 -100vmax)}
.sign-badge{display:inline-block;color:var(--cl);font-size:16px}
.sign-badge .dot{display:none}
.legal-hero h1{margin:12px 0 0;font-size:clamp(40px,6vw,72px);letter-spacing:-.035em;line-height:1.06;text-wrap:balance}
.legal-hero .sub{margin:18px 0 0;max-width:56ch;font-size:19px;line-height:1.45;color:var(--cl)}
.clause{padding:30px 0;border-top:1px solid var(--linea)}
.clause:first-child{border-top:0}
.clause .num{display:block;color:var(--rojo);font-weight:600;font-size:15px;margin-bottom:6px}
.clause h2{margin:0 0 12px;font-size:clamp(24px,3vw,30px);line-height:1.14;letter-spacing:-.022em}
.clause p{margin:0 0 12px;font-size:17px;line-height:1.6;max-width:70ch}
.clause p:last-child{margin-bottom:0}
.clause a{color:var(--rojo);text-decoration:underline;text-underline-offset:3px}
.clause ul{margin:0 0 12px 22px;padding:0;font-size:17px;line-height:1.6;max-width:68ch}
.clause ul li{margin-bottom:6px}
.legal-cta{margin-top:56px;text-align:center}
.legal-cta p{margin:0 0 20px;font-size:19px}
.btn-primary{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:44px;padding:10px 22px;border-radius:99px;border:0;background:var(--rojo);color:#fff;font:500 17px/1.2 var(--texto);text-decoration:none;cursor:pointer;transition:background-color .2s}
.btn-primary:hover{background:var(--rojo-osc)}
@media (max-width:640px){.wrap{padding:0 18px 64px}.legal-hero{padding:44px 0 36px}}`;
