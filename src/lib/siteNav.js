// src/lib/siteNav.js
// CSS del encabezado y del menú lateral, compartido por la landing, las páginas
// legales, el onboarding y las páginas de contenido (rubros, /demo). Antes estaba
// copiado en 5 plantillas y cada arreglo había que repetirlo en todas.
// Con el menú cerrado, visibility:hidden lo saca del orden de tabulación.

export const NAV_CSS = `.nav-header{position:fixed;top:0;left:0;width:100%;z-index:50;display:flex;align-items:stretch;justify-content:space-between;background:var(--bg);border-bottom:2px solid var(--line-hard);}
.nav-logo{font-weight:800;font-size:13px;letter-spacing:.06em;text-transform:uppercase;padding:18px 20px;display:flex;align-items:center;gap:10px;}
.nav-logo .cursor{display:inline-block;width:9px;height:16px;background:var(--accent);}
/* Desde 961 px, Precios y la demo quedan a la vista sin abrir el menú. */
.nav-links{display:none;}
@media (min-width:961px){
  .nav-links{display:flex;align-items:stretch;margin-left:auto;}
  .nav-links a{display:flex;align-items:center;padding:0 22px;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;border-left:2px solid var(--line-hard);}
  .nav-links .nav-cta{background:var(--accent);color:var(--ink);}
  .nav-links .nav-cta:hover{background:var(--text);color:var(--ink);}
}
.nav-toggle{display:inline-flex;align-items:center;gap:10px;background:var(--bg);border:none;border-left:2px solid var(--line-hard);padding:0 26px;color:var(--text);font-weight:700;font-size:12px;letter-spacing:.14em;text-transform:uppercase;transition:background 150ms var(--ease),color 150ms var(--ease);}
.nav-toggle:hover{background:var(--accent);color:var(--ink);}
body.menu-open .nav-toggle{background:var(--text);color:var(--ink);}
.nav-toggle .bars{position:relative;width:14px;height:10px;flex:0 0 14px;}
.nav-toggle .bars span{position:absolute;left:0;width:100%;height:2px;background:currentColor;transition:transform 200ms var(--ease);}
.nav-toggle .bars span:nth-child(1){top:0;}
.nav-toggle .bars span:nth-child(2){bottom:0;}
body.menu-open .nav-toggle .bars span:nth-child(1){transform:translateY(4px) rotate(45deg);}
body.menu-open .nav-toggle .bars span:nth-child(2){transform:translateY(-4px) rotate(-45deg);}
.menu-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.7);opacity:0;pointer-events:none;transition:opacity 200ms var(--ease);z-index:39;}
body.menu-open .menu-overlay{opacity:1;pointer-events:auto;}
.menu-panel{position:fixed;top:0;right:0;height:100%;width:clamp(300px,36vw,420px);background:var(--bg);border-left:2px solid var(--line-hard);display:flex;flex-direction:column;padding:96px 32px 32px;overflow-y:auto;z-index:40;transform:translateX(105%);visibility:hidden;transition:transform 300ms var(--ease),visibility 0s linear 300ms;}
body.menu-open .menu-panel{transform:translateX(0);visibility:visible;transition:transform 300ms var(--ease),visibility 0s;}
.menu-list{list-style:none;margin:0 0 auto;padding:0;display:flex;flex-direction:column;counter-reset:mi;}
.menu-list li{counter-increment:mi;border-bottom:1px solid var(--line);}
.menu-list a{display:flex;align-items:baseline;gap:14px;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1.9rem;line-height:1.1;letter-spacing:-0.01em;text-transform:uppercase;padding:18px 2px;opacity:0;transform:translateX(20px);transition:opacity 250ms var(--ease),transform 250ms var(--ease),color 150ms var(--ease),padding-left 150ms var(--ease);}
body.menu-open .menu-list a{opacity:1;transform:translateX(0);}
.menu-list li:nth-child(1) a{transition-delay:50ms;}
.menu-list li:nth-child(2) a{transition-delay:100ms;}
.menu-list li:nth-child(3) a{transition-delay:150ms;}
.menu-list li:nth-child(4) a{transition-delay:200ms;}
.menu-list li:nth-child(5) a{transition-delay:250ms;}
.menu-list li:nth-child(6) a{transition-delay:300ms;}
.menu-list a::before{content:'0' counter(mi);font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:400;color:var(--accent);}
.menu-list a:hover{color:var(--accent);padding-left:10px;}
.menu-socials{margin-top:2.5rem;padding-top:1.5rem;border-top:2px solid var(--line-hard);display:flex;flex-direction:column;gap:.75rem;}
.menu-socials-title{margin:0;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);}
.menu-socials-list{list-style:none;margin:0;padding:0;display:flex;gap:1.4rem;flex-wrap:wrap;}
.menu-socials-list a{font-size:13px;color:var(--muted);display:inline-block;padding:10px 4px;}
.menu-socials-list a:hover{color:var(--accent);}`;
