// src/lib/consent.js
// Banner de cookies de la landing y las páginas por rubro. Google Analytics y
// Microsoft Clarity (crea cookies y graba la navegación) solo se cargan si la
// persona acepta. Sin decisión o con rechazo no sale ninguna petición a ellos:
// los eventos de gaTrack se quedan en dataLayer y se pierden al cerrar la página.
// El pixel de Metricool (visitas del sitio en Metricool) sigue la misma regla:
// solo con consentimiento, pero sale apenas hay consentimiento (no espera a la
// carga diferida de gtag.js) para no perder las visitas cortas. Es una petición
// de imagen (new Image), así que no toca el DOM ni el diseño; la CSP ya permite
// imágenes https:.

export const METRICOOL_PIXEL_URL = 'https://tracker.metricool.com/c3po.jpg?hash=c8e2fbc647cccc7b784335665292209d';

// Página completa como Referer, para que Metricool sepa qué página se vio.
const PIXEL_JS = `var img = new Image(1, 1); img.referrerPolicy = 'no-referrer-when-downgrade'; img.src = '${METRICOOL_PIXEL_URL}';`;

// Para las páginas sin banner (privacidad, términos, 404): envía el pixel solo
// si la persona ya aceptó en el banner de otra página.
export const PIXEL_IF_CONSENTED = `<script>(function(){ try { if (localStorage.getItem('atp_analytics_consent') !== 'granted') return; } catch (e) { return; } ${PIXEL_JS} })();</script>`;

export const CONSENT_SNIPPET = `<style>
/* Barra baja y compacta: no tapa los botones del inicio. En escritorio queda a la
   derecha, al lado del botón del chat; en móvil ocupa el borde inferior y sube el
   botón del chat y la barra "Probar demo gratis" mientras está abierta. */
#cookie-banner{position:fixed;left:auto;right:104px;bottom:24px;z-index:45;width:min(640px,52vw);display:flex;align-items:center;gap:12px 20px;padding:14px 18px;background:var(--panel);border:1px solid var(--linea,#D7D7DC);border-radius:18px;box-shadow:0 20px 60px -20px #0005;font-size:14px;font-weight:400;line-height:1.5;color:var(--text);}
#cookie-banner[hidden]{display:none;}
#cookie-banner p{margin:0;flex:1;min-width:0;}
#cookie-banner a{color:var(--text);font-weight:600;text-decoration:underline;text-underline-offset:3px;}
#cookie-banner .cookie-actions{display:flex;gap:10px;flex-shrink:0;}
#cookie-banner button{min-height:44px;padding:10px 18px;background:var(--panel);color:var(--text);border:1px solid var(--line-hard);border-radius:999px;font-size:14px;font-weight:500;cursor:pointer;}
#cookie-banner #cookie-accept{background:var(--line-hard);color:var(--bg);}
#cookie-banner button:hover{opacity:.82;}
@media (max-width:768px){
  #cookie-banner{left:0;right:0;bottom:0;width:auto;flex-wrap:wrap;padding:10px 14px calc(10px + env(safe-area-inset-bottom));font-size:14px;line-height:1.4;gap:8px;border:none;border-top:1px solid var(--linea,#D7D7DC);border-radius:0;box-shadow:none;}
  #cookie-banner p{flex-basis:100%;}
  #cookie-banner .cookie-actions{width:100%;}
  #cookie-banner button{flex:1;font-size:14px;padding:8px 14px;}
  body.cookie-open #atp-chat-btn,body.cookie-open .m-cta{margin-bottom:var(--cookie-h,0px);}
}
</style>
<div id="cookie-banner" role="region" aria-label="Preferencias de cookies" hidden>
  <p>Usamos Google Analytics, Microsoft Clarity (graba la navegación) y Metricool para mejorar el sitio, solo si aceptas. <a href="/privacidad">Política de privacidad</a>.</p>
  <div class="cookie-actions">
    <button type="button" id="cookie-accept">Aceptar</button>
    <button type="button" id="cookie-reject">Rechazar</button>
  </div>
</div>
<script>
(function(){
  var KEY = 'atp_analytics_consent';
  var banner = document.getElementById('cookie-banner');
  function read(){ try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v){ try { localStorage.setItem(KEY, v); } catch (e) {} }
  // Mientras el banner está abierto, en móvil los botones fijos suben su alto (--cookie-h).
  function show(open){
    banner.hidden = !open;
    document.body.classList.toggle('cookie-open', open);
    document.documentElement.style.setProperty('--cookie-h', open ? banner.offsetHeight + 'px' : '0px');
  }
  var loaded = false;
  var pixelSent = false;
  function sendPixel(){
    if (pixelSent) return;
    pixelSent = true;
    ${PIXEL_JS}
  }
  var triggers = ['scroll', 'pointerdown', 'keydown', 'touchstart'];
  function loadAnalytics(){
    if (loaded) return;
    loaded = true;
    triggers.forEach(function(t){ window.removeEventListener(t, loadAnalytics); });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=G-V709QK49JE';
    document.head.appendChild(s);
    // Microsoft Clarity (mapas de calor y grabaciones).
    window.clarity = window.clarity || function(){ (window.clarity.q = window.clarity.q || []).push(arguments); };
    var c = document.createElement('script');
    c.async = true;
    c.src = 'https://www.clarity.ms/tag/yu5gw10tb4';
    document.head.appendChild(c);
  }
  function clearCookies(){
    document.cookie.split(';').forEach(function(c){
      var name = c.split('=')[0].trim();
      if (!/^(_ga|_gid|_cl)/.test(name)) return;
      [location.hostname, '.' + location.hostname].forEach(function(d){
        document.cookie = name + '=; Max-Age=0; path=/; domain=' + d;
      });
      document.cookie = name + '=; Max-Age=0; path=/';
    });
  }
  var choice = read();
  if (choice === 'granted') {
    sendPixel();
    // Quien ya aceptó mantiene la carga diferida: gtag.js pesa ~170 KB y bloquea
    // el hilo principal ~300 ms en mobile.
    triggers.forEach(function(t){ window.addEventListener(t, loadAnalytics, { passive: true }); });
    window.addEventListener('load', function(){ setTimeout(loadAnalytics, 6000); });
  } else if (choice !== 'denied') {
    show(true);
  }
  // Total del día de quienes aceptan o rechazan (api/embudo.js): sin cookies ni
  // datos de la persona, solo para saber cuántas visitas no ve Google Analytics.
  function count(evento){ try { navigator.sendBeacon('/api/embudo', JSON.stringify({ evento: evento })); } catch (e) {} }
  document.addEventListener('click', function(e){
    if (e.target.closest('#cookie-accept')) { save('granted'); show(false); count('cookies_acepta'); sendPixel(); loadAnalytics(); }
    else if (e.target.closest('#cookie-reject')) {
      var had = read() === 'granted' || loaded;
      save('denied'); show(false); clearCookies(); count('cookies_rechaza');
      // Los scripts ya cargados no se pueden descargar: recargar los saca de la página.
      if (had) location.reload();
    }
    else if (e.target.closest('.cookie-settings')) { e.preventDefault(); show(true); }
  });
})();
</script>`;
