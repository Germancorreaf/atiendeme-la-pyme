// src/lib/almacenTheme.js
// Lo común a las páginas públicas que no son la portada: rubros y temas, /demo,
// /onboarding, términos, privacidad y 404. Se arman con las mismas piezas de la portada
// (sitioCss.js y bloques.js) más la apertura oscura con el teléfono y las páginas de
// texto, que están aquí. También el encabezado y el pie, que usa la portada.
// El movimiento está en public/landing/paginas.js.
//
// El nombre "almacén" es del diseño anterior.

import { BASE_CSS, BLOQUES_CSS, PIE_CSS, MOVIMIENTO_CSS, COOKIES_CSS } from './sitioCss.js';
import { I } from './bloques.js';

export const THEME_COLOR = '#121214';

// Va en el <head>, antes de los estilos: sin JavaScript o con menos movimiento la página queda "quieto".
export const FUENTE = '<link rel="preload" href="/fuentes/inter.woff2" as="font" type="font/woff2" crossorigin>';
export const CLASE_JS = `${FUENTE}
<script>if(!matchMedia('(prefers-reduced-motion:reduce)').matches)document.documentElement.className='js'</script>`;
export const VIDA_JS = '<script src="/landing/paginas.js" defer></script>';

export const THEME_CSS = `${BASE_CSS}
${BLOQUES_CSS}${PIE_CSS}
/* sin teléfono 3D (solo la portada carga viva.js): se muestra la imagen */
.fin3{height:auto;margin-top:50px}.js .fin .fin3 img{display:block;width:100%;max-width:1105px;height:auto;margin-inline:auto}

${MOVIMIENTO_CSS}
${COOKIES_CSS}
/* páginas interiores */
.sr-only{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.top{view-transition-name:encabezado}.top .btn:hover,.por .btn:hover{color:#fff}
::selection{background:var(--az);color:#fff}

/* apertura: título a la izquierda y teléfono a la derecha, cortado por el borde */
.por{position:relative;isolation:isolate;overflow:hidden;background:var(--az);color:#fff}
.por>.in{max-width:1068px;display:grid;grid-template-columns:minmax(0,1.16fr) minmax(0,.84fr);align-items:center;column-gap:clamp(24px,3vw,44px);min-height:min(100svh,880px);padding-top:52px}
.por .tx{position:relative;z-index:2;padding-block:56px 64px}
.migas{font-size:var(--t2);color:var(--cl);margin-bottom:22px}.migas a{display:inline-block;padding:11px 0;margin:-11px 0;text-decoration:none}.migas a:hover{color:#fff;text-decoration:underline;text-underline-offset:4px}
.por h1{font-size:clamp(42px,5.5vw,78px)}
.por .sub{margin-top:22px;max-width:24em;font-size:var(--tl);line-height:1.4;color:var(--cl)}
.por .acc{justify-content:flex-start;margin-top:32px}.por .mas{color:#fff}
.fono{position:relative;align-self:stretch;margin:0}
.fono::before{content:"";position:absolute;z-index:-1;left:50%;top:50%;width:min(800px,58vw);aspect-ratio:1;border-radius:50%;background:var(--ro);translate:-37% -44%}
.fono>span{position:absolute;left:50%;top:92px;width:min(560px,46vw);translate:-50% var(--y,0px);transform:perspective(1400px) rotateY(var(--gy,0deg)) rotateX(var(--gx,0deg));transition:transform .5s var(--ease)}
.fono img{display:block;width:100%;height:auto}
.js .fono::before{animation:disco 1.6s var(--ease) backwards}.js .fono img{animation:llega 1.8s var(--ease) .1s backwards}
@keyframes disco{from{scale:.2;opacity:0}}@keyframes llega{from{transform:translateY(46%) rotate(9deg);opacity:0}}
.js .por .tx>*{animation:asoma 1.4s var(--ease) backwards}.js .por .tx>:nth-child(2){animation-delay:.07s}.js .por .tx>:nth-child(3){animation-delay:.14s}.js .por .tx>:nth-child(n+4){animation-delay:.21s}@keyframes asoma{from{opacity:0;transform:translateY(34px)}}

/* el problema, en grande: las palabras se encienden al bajar */
.dicho{margin-top:clamp(36px,4.4vw,60px);display:grid;gap:clamp(36px,4.4vw,60px)}
.dicho p:first-child{font-size:clamp(24px,2.9vw,38px);font-weight:500;letter-spacing:-.028em;line-height:1.26}
.dicho p:last-child{justify-self:end;width:min(100%,31em);font-size:var(--tl);line-height:1.45;color:var(--gr)}
.dicho i{font-style:normal;transition:opacity .8s}.js .dicho i:not(.v){opacity:.5}

/* conversación que se escribe sola */
.cnv{position:relative;max-width:560px;min-height:0}.cnv p{max-width:80%}
.js .cnv p{animation:none;opacity:0;transform:translateY(26px) scale(.94);transition:opacity .8s,transform 1.1s var(--ease)}.js .cnv p.v{opacity:1;transform:none}.cnv .a{transform-origin:100% 100%}.cnv .b{transform-origin:0 100%}
.cnv .t{position:absolute;left:0}
.muestra{margin-top:26px;font-size:var(--t1);color:var(--cl);text-align:center}
.prueba{margin-top:clamp(64px,8vw,112px);text-align:center}.prueba h3{font-size:clamp(28px,3.4vw,44px);letter-spacing:-.03em}.prueba>p{margin:14px auto 0;max-width:32em;font-size:var(--tl);color:var(--cl)}
.sug{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:28px}.sug a{display:flex;align-items:center;min-height:48px;padding:10px 20px;border-radius:99px;background:#ffffff1f;font-size:var(--t2);font-weight:500;text-decoration:none;transition:background-color .2s,color .2s}.sug a:hover{background:#fff;color:var(--az)}

/* dibujos de las tarjetas */
.agd,.fic,.avi{margin-top:auto}.agd,.fic,.avi{padding-top:34px}
.caja.ne .gl .a{background:var(--az)}.caja:not(.mar):not(.ne):not(.dur) .gl .b{background:#fff}
.agd>div{display:grid;grid-template-columns:52px minmax(0,1fr);gap:12px;align-items:start;padding:9px 0;border-top:1px solid color-mix(in srgb,var(--pt) 22%,transparent)}.agd time{padding-top:9px;font-size:var(--t1);font-variant-numeric:tabular-nums;color:var(--pt)}.agd p{display:flex;flex-wrap:wrap;gap:0 10px;padding:9px 16px;border-radius:14px;background:color-mix(in srgb,#fff 62%,transparent);font-size:var(--t2);line-height:1.4;color:var(--pt)}.agd b{font-weight:600;color:var(--az)}.agd small{width:100%;font-size:var(--t1)}
.agd .n,.agd .n b{background:var(--ro);color:#fff}.agd .n{padding-block:12px}
.fic{margin-bottom:0}.fic>*{display:flex;justify-content:space-between;gap:16px;padding:15px 20px;background:#fff;color:var(--az);font-size:var(--t2);line-height:1.35}.fic>*+*{border-top:1px solid var(--lu)}.fic>:first-child{border-radius:20px 20px 0 0}.fic>:last-child{border-radius:0 0 20px 20px}.fic dt,.fic span{color:var(--gr)}.fic dd{margin:0;font-weight:600;text-align:right}.fic b{font-weight:600}.fic span{text-align:right}
.avi>div{display:grid;grid-template-columns:48px minmax(0,1fr);gap:16px;padding:20px;border-radius:24px;background:#fff;font-size:var(--t2);line-height:1.4;box-shadow:0 24px 50px -28px color-mix(in srgb,var(--az) 45%,transparent)}.avi span{display:grid;place-items:center;width:48px;height:48px;border-radius:12px;background:var(--ro);color:#fff}.avi svg{width:26px}.avi b{display:block;font-weight:600}.avi p{color:var(--gr)}.avi b{color:var(--az)}
.gl .voz{align-self:flex-end;max-width:92%;padding:16px 20px;border-radius:23px;display:grid;gap:9px}.voz span{display:flex;align-items:center;gap:3px;height:30px}.voz svg{width:22px;height:22px;margin-right:9px;flex:none}.voz i{width:3px;border-radius:3px;background:currentColor}.gl .voz small{align-self:center;margin-left:9px;padding:0;color:inherit}.voz em{font-style:normal;font-size:var(--t2);line-height:1.35}
.quieto .agd [data-t],.quieto .fic [data-t],.quieto .avi [data-t]{opacity:1;transform:none}
.mos.cinco .caja:first-child{grid-column:span 6;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:40px;align-items:center}.mos.cinco .caja:first-child .gl{padding:0;margin:0}
.caja .tx p{margin-top:12px;font-size:var(--t3);line-height:1.42;color:var(--gr);max-width:26em}.caja.ne .tx p{color:#fff}.caja.mar .tx p{color:var(--cl)}.caja.dur .tx p{color:var(--pt)}

/* título fijo a la izquierda y lista a la derecha */
.dos{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(36px,6vw,96px);align-items:start}.dos>div:first-child{position:sticky;top:112px}.dos h2{font-size:var(--h2b)}.dos .lead{margin:18px 0 0}
.renglones li{display:grid;grid-template-columns:26px minmax(0,1fr);gap:18px;padding:22px 0;border-top:1px solid var(--li);font-size:var(--tl);font-weight:500;letter-spacing:-.02em;line-height:1.35}.renglones li:last-child{border-bottom:1px solid var(--li)}.renglones svg{width:24px;height:24px;margin-top:3px;color:var(--ro)}
.gri{background:var(--fo)}.letra{color:var(--gr);font-size:var(--t2)}

/* otros rubros */
.otros{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:clamp(28px,5vw,72px);margin-top:clamp(36px,4.4vw,60px)}.otros a{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:76px;border-top:1px solid var(--li);font-size:clamp(21px,2.2vw,28px);font-weight:600;letter-spacing:-.025em;line-height:1.15;text-decoration:none;transition:color .2s,padding .35s var(--ease)}.otros svg{width:22px;height:22px;flex:none;color:var(--ro)}@media(hover:hover){.otros a:hover{color:var(--ro);padding-left:10px}}
.faq a,.tres a,.linkes a{text-underline-offset:3px}

@media(max-width:560px){.por h1,.demo.por h1{font-size:clamp(34px,10.8vw,46px)}}
@media(max-width:834px){.por>.in{grid-template-columns:minmax(0,1fr);min-height:0;padding-top:52px}.por .tx{padding:40px 0 0;text-align:center}.por .sub{margin-inline:auto}.por .acc{justify-content:center}.fono{height:min(118vw,560px);margin-top:26px}.fono::before{width:min(118vw,640px);translate:-50% -34%}.fono>span{top:20px;width:min(84vw,400px)}
.dos{grid-template-columns:minmax(0,1fr)}.dos>div:first-child{position:static}.cnv p{max-width:88%}.mos.cinco .caja:first-child{display:flex}.agd,.fic,.avi{padding-top:28px}.otros{grid-template-columns:minmax(0,1fr)}.otros a{min-height:64px}}
/* movimiento entre páginas (View Transitions): el contenido se funde y lo que tiene nombre viaja a su nuevo lugar. Navegadores sin soporte cambian de página como siempre. */
::view-transition-group(*){animation-duration:420ms;animation-timing-function:var(--ease)}
::view-transition-old(*),::view-transition-new(*){animation-duration:260ms;animation-timing-function:ease}
@media (prefers-reduced-motion:reduce){::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}}`;

// Cambia el DOM con un fundido (View Transitions) cuando el navegador lo permite y
// la persona no pidió menos movimiento; si no, lo cambia al tiro. Se usa en las
// pestañas del inicio y en los rubros de /demo.
export const FUNDIR_JS = `function fundir(cambio){
  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || quieto) { cambio(); return; }
  document.startViewTransition(cambio);
}`;

// Encabezado, igual en todo el sitio. En la portada los enlaces son anclas (#precios); en
// las demás páginas apuntan a la portada (/#precios).
export function siteHeader({ home = false } = {}) {
  const h = home ? '' : '/';
  const enlaces = `<a href="${h}#solucion">Funciones</a><a href="${h}#probar">Rubros</a><a href="${h}#precios">Precios</a><a href="${h}#faq">Preguntas frecuentes</a>`;
  return `<a class="saltar" href="#contenido">Saltar al contenido</a>
<header class="top"><div class="in"><a class="logo" href="${home ? '#inicio' : '/'}" translate="no"><img src="/logo.svg" alt="Atiéndeme la Pyme" width="200" height="30"></a><nav aria-label="Secciones">${enlaces}</nav><a class="btn" href="/demo" data-cta="nav_probar_demo">Probar demo gratis</a><details class="menu"><summary aria-label="Menú">${I.menu}</summary><div>${enlaces}<a href="${h}#contacto">Agendar llamada</a></div></details></div></header>`;
}

export const RUBRO_LINKS = [
  ['/chatbot-whatsapp-para-pymes', 'WhatsApp para pymes'],
  ['/agendar-horas-por-whatsapp', 'Agendar por WhatsApp'],
  ['/chatbot-instagram-para-negocios', 'Instagram para negocios'],
  ['/atencion-fuera-de-horario', 'Atención fuera de horario'],
  ['/chatbot-ia-para-clinicas-dentales', 'Clínicas dentales'],
  ['/chatbot-ia-para-centros-medicos', 'Centros médicos'],
  ['/chatbot-ia-para-centros-esteticos', 'Centros estéticos'],
  ['/chatbot-ia-para-veterinarias', 'Veterinarias'],
  ['/chatbot-ia-para-peluquerias-y-barberias', 'Peluquerías y barberías'],
  ['/chatbot-ia-para-kinesiologos', 'Kinesiólogos'],
  ['/chatbot-ia-para-psicologos', 'Psicólogos'],
  ['/chatbot-ia-para-spa-y-masajes', 'Spa y masajes'],
  ['/chatbot-ia-para-nutricionistas', 'Nutricionistas'],
  ['/chatbot-ia-para-podologos', 'Podólogos'],
  ['/chatbot-ia-para-fonoaudiologos-y-terapeutas', 'Fonoaudiólogos y terapeutas'],
  ['/chatbot-ia-para-estudios-de-pilates-y-yoga', 'Pilates y yoga'],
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
        <a class="logo" href="/" translate="no"><img src="/logo.svg" alt="Atiéndeme la Pyme" width="226" height="34"></a>
        <p>Tu asistente de IA responde y agenda las consultas de noche y el fin de semana.</p>
        <div class="redes">
          <a href="https://wa.me/56922053594" target="_blank" rel="noopener" aria-label="WhatsApp">${ICON_WA}</a>
          <a href="https://instagram.com/atiendemelapyme" target="_blank" rel="noopener" aria-label="Instagram">${ICON_IG}</a>
          <a href="https://www.facebook.com/atiendemelapyme" target="_blank" rel="noopener" aria-label="Facebook">${ICON_FB}</a>
        </div>
      </div>
      <div class="col">
        <h2 class="col-t">Producto</h2>
        ${lista([['/#solucion', 'Funciones'], ['/#precios', 'Precios'], ['/cuanto-cuesta-un-chatbot-de-whatsapp', 'Guía de precios'], ['/#faq', 'Preguntas'], ['/#contacto', 'Agendar llamada']])}
      </div>
      <div class="col">
        <h2 class="col-t">Canales y rubros</h2>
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
      <p>© 2027 Atiéndeme la Pyme</p>
      <p>Todos los derechos reservados</p>
    </div>
  </div>
</footer>`;
}

// El menú móvil se cierra al elegir un enlace, con Escape o tocando fuera.
export const MENU_JS = `(function(){
  var menu = document.querySelector('.top .menu');
  if (!menu) return;
  menu.querySelectorAll('div a').forEach(function(a){ a.addEventListener('click', function(){ menu.open = false; }); });
  document.addEventListener('click', function(e){ if (menu.open && !menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
})();`;

// Páginas de texto (términos y privacidad): apertura oscura sin teléfono, índice fijo a la
// izquierda y el texto en una columna cómoda de leer.
export const PAGE_CSS = `.por.corta>.in{display:block;min-height:0;padding-block:calc(52px + clamp(56px,8vw,112px)) clamp(52px,7vw,96px);max-width:1068px}.por.corta .tx{padding:0}.por.corta h1{max-width:12em}.por.corta .sub{max-width:31em}
.texto .in{display:grid;grid-template-columns:260px minmax(0,680px);justify-content:space-between;gap:clamp(36px,6vw,88px);align-items:start}
.indice{position:sticky;top:92px;font-size:var(--t2);line-height:1.35;max-height:calc(100vh - 120px);overflow-y:auto;scrollbar-width:none}.indice p{font-weight:600;margin-bottom:10px}.indice ol{list-style:none;margin:0;padding:0;border-left:2px solid var(--lu)}.indice a{display:block;padding:8px 0 8px 18px;margin-left:-2px;border-left:2px solid transparent;color:var(--gr);text-decoration:none;transition:color .2s,border-color .2s}.indice a:hover{color:var(--az)}.indice a[aria-current]{color:var(--az);font-weight:600;border-color:var(--ro)}
.clause{scroll-margin-top:92px}.clause+.clause{margin-top:clamp(52px,6vw,76px)}.clause .num{display:none}.clause h2{font-size:var(--h3);line-height:1.12;letter-spacing:-.03em;margin-bottom:18px}
.clause p,.clause li{font-size:var(--t3);line-height:1.62;letter-spacing:-.012em;color:#3A3A40}.clause p+p,.clause ul+p{margin-top:16px}.clause a{color:var(--ro);text-underline-offset:3px}.clause strong,.clause b{font-weight:600;color:var(--az)}.clause ul{margin:16px 0;display:grid;gap:12px}.clause li{position:relative;padding-left:22px}.clause li::before{content:"";position:absolute;left:2px;top:.68em;width:6px;height:6px;border-radius:50%;background:var(--ro)}
.duda{background:var(--fo);text-align:center}.duda h2{font-size:var(--h2b)}.duda .lead{margin-top:14px}
@media(max-width:834px){.por.corta .tx{text-align:left}.por.corta .sub{margin-inline:0}.texto .in{grid-template-columns:minmax(0,1fr)}.indice{position:static;max-height:none;overflow:visible}.indice a{padding-block:11px}}@media(min-width:561px) and (max-width:834px){.indice ol{columns:2;column-gap:32px;border-left:0}.indice li{break-inside:avoid}.indice a{border-color:var(--lu)}}`;

/** Pone un id a cada cláusula y arma el índice con sus títulos. */
export function conIndice(clausulas) {
  const titulos = [];
  const cuerpo = clausulas.replace(/<div class="clause">([\s\S]*?)<h2>([^<]+)<\/h2>/g, (m, antes, t) => {
    titulos.push(t);
    return `<div class="clause" id="s${titulos.length}">${antes}<h2>${t}</h2>`;
  });
  // "N.° 19.628" no se corta entre líneas.
  const junto = cuerpo.replace(/N\.° /g, 'N.°&nbsp;');
  return `<section class="sec texto"><div class="in"><nav class="indice" aria-label="Contenido"><p>Contenido</p><ol>${titulos.map((t, k) => `<li><a href="#s${k + 1}">${t.replace(/ \(Ley[^)]*\)/, '')}</a></li>`).join('')}</ol></nav><div>${junto}</div></div></section>`;
}
