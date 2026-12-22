// src/lib/landingCss.js
// Estilos de la portada "viva" (22-dic-2026): azul marino y coral, un teléfono 3D que
// acompaña el scroll (public/landing/viva.js) y el chat de Dominga. El resto del sitio
// público sigue con lib/almacenTheme.js.
// La clase del <html> manda: "js" = con movimiento; "quieto" = página estática, para quien
// pidió menos movimiento, no tiene WebGL o no tiene JavaScript.

export const LANDING_CSS = `/* Variables que usan el chat y el aviso de cookies (consent.js), con los colores de esta página */
:root{--am:#fff;--ink:var(--az);--rojo:var(--ro);--rojo-osc:var(--ro2);--blanco:#fff;--gris:#ECEFF7;--suave:var(--gr);--suave-osc:var(--cl);--linea:var(--li);--borde:var(--li);--cartel:var(--texto);--texto:-apple-system,BlinkMacSystemFont,'SF Pro Text','Inter',system-ui,sans-serif;--bg:#fff;--panel:#fff;--text:var(--az);--line-hard:var(--az)}
button,input{font-family:inherit}.ico{width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none;display:block}
:root{color-scheme:light;--az:#0B1740;--az2:#142563;--ro:#DC3418;--ro2:#B92710;--pa:#FFE6DE;--fo:#F3F5FB;--tx:var(--az);--gr:#56607F;--cl:#C9D2F0;--li:#CFD6EA;--lu:#DDE3F3;--pt:#5A4A5E;--pu:#8E97B5;--ease:cubic-bezier(.2,.75,.15,1)}
@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}
*{box-sizing:border-box;min-width:0}html{scroll-behavior:smooth;scroll-padding-top:60px;-webkit-text-size-adjust:100%}
body{margin:0;background:#fff;color:var(--tx);font:400 17px/1.47 -apple-system,BlinkMacSystemFont,'SF Pro Text','Inter',system-ui,sans-serif;letter-spacing:-.016em;overflow-x:clip;-webkit-font-smoothing:antialiased}
h1,h2,h3,p,ul{margin:0;padding:0}ul{list-style:none}a{color:inherit}
h1,h2{font-weight:600;letter-spacing:-.035em;line-height:1.06;text-wrap:balance}h1{font-size:clamp(44px,7vw,88px)}h2{font-size:clamp(36px,5.2vw,64px)}h3{font-weight:600;letter-spacing:-.022em;line-height:1.14}
p{text-wrap:pretty}.in{max-width:1068px;margin:auto;padding-inline:22px}.cen{text-align:center}.sec{padding-block:clamp(88px,11vw,160px)}
:focus-visible{outline:3px solid var(--ro);outline-offset:3px;border-radius:8px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 22px;border-radius:99px;background:var(--ro);color:#fff;text-decoration:none;font-weight:500;transition:background-color .2s,transform .2s var(--ease)}.btn:active{transform:scale(.97)}.btn:hover{background:var(--ro2)}.btn.gris{background:var(--az)}.btn.gris:hover{background:var(--az2)}.btn.bl{background:#fff;color:var(--ro2)}.btn.bl:hover{background:var(--pa)}
.mas{display:inline-flex;align-items:center;gap:3px;min-height:44px;color:var(--ro);text-decoration:none}.mas svg{width:15px;height:15px;transition:transform .25s var(--ease)}.mas:hover svg{transform:translateX(4px)}
.acc{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 28px;margin-top:28px}
.saltar{position:absolute;left:-999px}.saltar:focus{left:12px;top:8px;z-index:99;background:#fff;color:var(--tx);padding:10px}
.top{position:sticky;top:0;margin-bottom:-52px;z-index:30;background:color-mix(in srgb,var(--az) 97%,transparent);color:#f5f5f7}.top .in{display:flex;align-items:center;gap:30px;min-height:52px}
.logo{font-weight:600;font-size:18px;letter-spacing:-.025em;text-decoration:none;margin-right:auto;white-space:nowrap;min-height:44px;display:flex;align-items:center}.top nav{display:flex;gap:28px}.top nav a{font-size:14px;letter-spacing:-.01em;text-decoration:none;opacity:.86;min-height:44px;display:flex;align-items:center}.top nav a:hover{opacity:1}.top .btn{white-space:nowrap;min-height:32px;padding:5px 15px;font-size:14px;position:relative}.top .btn::after{content:"";position:absolute;inset:-7px 0}
.menu{display:none;position:relative}.menu summary{list-style:none;width:44px;height:44px;display:grid;place-items:center;cursor:pointer;margin-right:-10px}.menu summary::-webkit-details-marker{display:none}.menu summary svg{width:20px;height:20px;transition:transform .2s}.menu[open] summary svg{transform:rotate(180deg)}.menu div{position:fixed;left:0;right:0;top:52px;background:var(--az);padding:10px 22px 34px;height:calc(100dvh - 52px)}.menu div a{display:block;padding:11px 0;font-size:26px;font-weight:600;letter-spacing:-.025em;text-decoration:none}

/* el viaje: un solo teléfono en vivo, de la portada al aviso */
.viaje{position:relative;height:1100vh;background:var(--az);color:#fff}.viaje>i{position:absolute}.esc{position:sticky;top:0;height:100vh;height:100lvh;overflow:hidden}.esc canvas,.fin3 canvas{position:absolute;inset:0;z-index:2;width:100%;height:100%;pointer-events:none}
.tit{position:relative;z-index:3;text-align:center;padding-top:calc(52px + clamp(34px,7.5vh,84px));will-change:transform}.tit h1{font-size:clamp(44px,min(7vw,11vh),92px)}.tit h1 span{display:block}.tit .sub{margin:18px auto 0;max-width:33em;font-size:clamp(18px,1.8vw,23px);line-height:1.38;color:var(--cl)}.tit .acc{margin-top:24px}.tit .mas{color:#fff}
.disco{position:absolute;left:0;top:0;width:1200px;height:1200px;margin:-600px;border-radius:50%;background:var(--ro);will-change:transform;visibility:hidden}.disco.d1{background:var(--pa)}.disco.d2{background:var(--az)}
.tx3{position:absolute;z-index:3;top:0;height:100vh;height:100svh;width:min(31vw,440px);display:flex;flex-direction:column;justify-content:center;padding-top:52px;will-change:transform,opacity;visibility:hidden}.tx3.i{left:max(22px,calc(50vw - 600px))}.tx3.d{right:max(22px,calc(50vw - 600px))}.tx3>small.h{font-size:17px;font-weight:500;letter-spacing:-.01em;margin-bottom:12px}.tx3 h2{font-size:clamp(34px,4.1vw,60px)}.tx3>p{margin-top:16px;font-size:clamp(19px,1.7vw,22px);line-height:1.4;max-width:21em}.tx3>small.n{display:block;margin-top:12px;font-size:14px}.tx3.os{color:var(--tx);width:min(38vw,520px)}.tx3.os>p,.tx3.os>small{color:var(--gr)}.tx3.az{width:min(38vw,520px)}.tx3.az>p{color:var(--cl)}.tx3.gr h2{font-size:clamp(46px,6.6vw,84px)}.foto{display:none}
.num{position:absolute;inset:0;height:100vh;height:100svh;display:flex;flex-direction:column;justify-content:center;padding-top:52px;visibility:hidden;will-change:transform,opacity}
.num output{display:block;font-size:min(29vw,52vh,470px);font-weight:700;letter-spacing:-.075em;line-height:.86;margin-left:-.04em;font-variant-numeric:tabular-nums}.num .tx{position:relative;margin-top:28px;min-height:3em;font-size:clamp(21px,2.3vw,30px);font-weight:500;letter-spacing:-.024em;line-height:1.26}.num .tx p{position:absolute;inset:0 0 auto;max-width:21em;transition:opacity .4s,transform .5s var(--ease)}.num .tx p:nth-child(2),.num.ya .tx p:nth-child(1){opacity:0;transform:translateY(18px)}.num.ya .tx p:nth-child(1){transform:translateY(-18px)}.num.ya .tx p:nth-child(2){opacity:1;transform:none}
.hrs{display:grid;grid-template-columns:repeat(24,1fr);gap:5px;margin-top:30px;max-width:560px}.hrs i{height:13px;border-radius:3px;background:#fff;opacity:.24;transition:opacity .25s,transform .35s var(--ease);transform:scale(.72)}.hrs i.on{opacity:1;transform:none}
.nota{font-size:13px;color:var(--cl);text-align:center;padding:0 22px 40px;background:var(--az)}

/* mosaico */
.mos{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:20px;margin-top:clamp(44px,5vw,72px)}.caja{grid-column:span 3;background:var(--fo);border-radius:28px;padding:clamp(28px,3.4vw,44px);overflow:hidden;min-height:480px;will-change:transform;display:flex;flex-direction:column;position:relative}.caja h3{font-size:clamp(27px,2.9vw,38px);text-wrap:balance}.caja>p{margin-top:12px;color:var(--gr);font-size:18px;line-height:1.42;max-width:26em}.caja.an{grid-column:span 6;min-height:0;text-align:center;align-items:center}.caja.ne{background:var(--ro);color:#fff}.caja.ne>p{color:#fff}.caja.mar{background:var(--az);color:#fff}.caja.mar>p{color:var(--cl)}.caja.dur{background:var(--pa)}.caja.dur>p{color:var(--pt)}
.caja.an{padding-inline:0;padding-bottom:clamp(30px,3.4vw,48px)}.caja.an h3,.caja.an>p{padding-inline:28px}.filas{width:100%;overflow:hidden;margin-top:clamp(30px,4vw,48px);display:grid;gap:14px}.fila{display:flex;width:max-content;will-change:transform}.fila span{display:flex;align-items:center;gap:11px;margin-right:14px;padding:14px 22px 14px 16px;border-radius:99px;background:#fff;font-size:18px;font-weight:500;white-space:nowrap}.fila span:nth-child(3n+2){background:var(--az);color:#fff}.fila span:nth-child(4n+4){background:var(--ro);color:#fff}.fila svg{width:24px;height:24px;color:var(--ro);flex:none}.fila span:nth-child(3n+2) svg,.fila span:nth-child(4n+4) svg{color:inherit}
.can{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 30px;margin-top:clamp(26px,3vw,38px);padding-inline:20px;font-weight:500}.can li{display:flex;align-items:center;gap:9px}.can svg{width:24px;height:24px;color:var(--ro)}
.pausa{position:absolute;right:16px;top:16px;width:44px;height:44px;border:0;border-radius:50%;background:#fff;color:var(--tx);display:grid;place-items:center;cursor:pointer}.pausa svg{width:18px;height:18px}.pausa .r,.pausa[aria-pressed=true] .p{display:none}.pausa[aria-pressed=true] .r{display:block}.quieto .pausa{display:none}
.gira3{margin-top:auto;padding-top:34px;display:grid;font-size:clamp(23px,2.5vw,32px);font-weight:500;letter-spacing:-.024em;line-height:1.22}.gira3 p{grid-area:1/1;align-self:end;background:#fff;color:var(--tx);border-radius:26px;padding:20px 24px}
[data-t]{opacity:0;transform:translateY(26px) scale(.9);transition:opacity .35s,transform .7s cubic-bezier(.2,1.35,.35,1)}[data-t].v{opacity:1;transform:none}.gl .a,.gl .c{transform-origin:100% 100%}.gl .b,.gira3 p{transform-origin:0 100%}.quieto .gira3 p:not(:last-child){display:none}
.gl .pila{align-self:flex-start;display:grid;max-width:84%}.gl .pila>p{grid-area:1/1;max-width:none;justify-self:start;align-self:start}.gl .t{display:flex;gap:6px;padding:17px 18px}.gl .t i{width:9px;height:9px;border-radius:50%;background:var(--pu)}
.gl{margin-top:auto;padding-top:34px;display:flex;flex-direction:column;gap:9px;font-size:18px;line-height:1.35}.gl p{max-width:84%;padding:12px 18px;border-radius:23px}.gl .a{align-self:flex-end;background:var(--ro);color:#fff}.gl .b{align-self:flex-start;background:#fff;color:var(--tx)}.gl .c{align-self:flex-end;background:var(--ro);color:#fff}.gl small{align-self:center;color:var(--cl);font-size:14px;padding:5px}
.carta[data-t]{transform:translateY(90px) rotate(5deg)}.carta[data-t].v{transform:none}.dia{margin-top:auto;padding-top:26px;display:flex;align-items:baseline;gap:12px;font-size:18px;color:var(--gr)}.dia span{display:grid;overflow:hidden;font-size:84px;font-weight:700;letter-spacing:-.06em;line-height:1;color:var(--ro)}.dia b{grid-area:1/1}.dia b[data-t]{opacity:1;transform:translateY(105%);background:var(--fo)}.dia b[data-t].v{transform:none}.carta{margin-top:16px;background:#fff;border-radius:20px;padding:24px;line-height:1.4}.carta small{color:var(--gr);font-size:14px}.carta b{display:block;font-size:23px;font-weight:600;letter-spacing:-.022em;margin:7px 0 6px}.carta p{color:var(--gr)}

/* rubros */
.rub{background:var(--az);color:#fff}.tabs{position:relative;isolation:isolate;display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:36px}.tabs button{min-height:44px;padding:9px 19px;border:0;border-radius:99px;background:#ffffff1f;color:#fff;font-family:inherit;font-size:16px;font-weight:500;line-height:1;letter-spacing:-.016em;cursor:pointer;transition:background-color .2s,color .2s}.tabs button:hover{background:#ffffff33}.tabs button[aria-selected=true]{background:none;color:var(--az)}.tabs u{position:absolute;z-index:-1;left:0;top:0;width:var(--w);height:44px;border-radius:99px;overflow:hidden;background:#fff;transform:translate(var(--x),var(--y));transition:transform .5s var(--ease),width .5s var(--ease)}
.conv{max-width:720px;margin:clamp(40px,5vw,64px) auto 0;display:grid;gap:14px;font-size:clamp(21px,2.6vw,30px);line-height:1.3;letter-spacing:-.022em;text-align:left;min-height:232px;align-content:start}.conv p{padding:.62em .95em;border-radius:1.15em;max-width:86%}.conv .a{justify-self:end;background:var(--ro);color:#fff}.conv .b{justify-self:start;background:#fff;color:var(--tx)}.conv .t{display:flex;gap:8px;padding:.85em .95em}.conv .a span{opacity:0}.conv .a span.v{opacity:1}.conv .t i{width:11px;height:11px;border-radius:50%;background:var(--pu)}
.rub .pie-r{margin-top:18px}.rub .mas{color:#fff}

/* pasos, precios, preguntas */
.linea{position:relative;height:4px;border-radius:9px;background:var(--lu);margin-top:clamp(44px,5vw,72px)}.linea::before,.linea::after{content:"";position:absolute}.linea::before{inset:0;border-radius:9px;background:var(--ro);transform-origin:0 0;transform:scaleX(var(--l,1))}.linea::after{width:24px;height:24px;margin:-10px -12px;border-radius:50%;background:var(--ro);left:calc(var(--l,1)*100%)}.js .tres h3,.js .tres p{transition:color .45s,transform .7s var(--ease)}.js .tres>div:not(.on) h3,.js .tres>div:not(.on) p{color:#A9B3CF;transform:translateY(12px)}
.tres{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:44px;margin-top:36px}.tres h3{font-size:clamp(26px,2.9vw,36px)}.tres p{margin-top:10px;color:var(--gr);font-size:18px;line-height:1.42}
.pre{background:var(--fo)}.pre .lead,.lead{margin:18px auto 0;font-size:clamp(19px,1.8vw,22px);line-height:1.42;color:var(--gr);max-width:32em}
.planes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin-top:clamp(44px,5vw,72px)}.plan{background:#fff;border-radius:28px;padding:34px 30px 38px;display:flex;flex-direction:column}.plan.recomendado{background:var(--ro);color:#fff}.plan.recomendado .para,.plan.recomendado .uni{color:#fff}.plan.recomendado li{border-color:#ffffff59}.plan h3{font-size:28px}.para{margin-top:6px;color:var(--gr);min-height:3em}.mes{margin-top:22px;font-size:clamp(38px,4vw,48px);font-weight:600;letter-spacing:-.04em;line-height:1.1}.uni{margin:6px 0 24px;color:var(--gr);font-size:15px;line-height:1.4;min-height:2.8em}.plan ul{margin-top:26px;font-size:16px;line-height:1.4}.plan li{padding:12px 0;border-top:1px solid var(--li)}.plan li:first-child{font-weight:600}
.web{margin-top:36px;text-align:center}
.faq{max-width:780px;margin:clamp(40px,5vw,64px) auto 0}.faq details{border-top:1px solid var(--li)}.faq details:last-child{border-bottom:1px solid var(--li)}.faq summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:20px;min-height:72px;padding:12px 0;font-size:20px;font-weight:600;letter-spacing:-.02em;line-height:1.3}.faq summary::-webkit-details-marker{display:none}.faq summary svg{width:20px;flex:none;color:var(--gr);transition:transform .25s}.faq [open] summary svg{transform:rotate(180deg)}.faq p{padding:0 44px 26px 0;color:var(--gr);font-size:18px;line-height:1.47}
.fin{background:var(--ro);color:#fff;text-align:center;padding-bottom:0;overflow:hidden}.fin .lead{color:#fff}.fin3{position:relative;height:clamp(440px,64vh,680px);margin-top:20px}.fin h2{font-size:clamp(42px,6.6vw,80px)}.fin .mas{color:#fff}
.pie{background:var(--az);color:var(--cl);font-size:15px;line-height:1.45;padding:clamp(56px,6vw,88px) 0 104px}.pie a{color:inherit;text-decoration:none;transition:color .2s}.pie a:hover{color:#fff;text-decoration:underline;text-underline-offset:4px}.pie ul{list-style:none;margin:0;padding:0}
.pie .in{max-width:1240px}.pie .cols{display:grid;grid-template-columns:1.3fr .75fr 2.1fr .55fr auto;gap:40px clamp(24px,3vw,48px)}.pie .logo{display:inline-block;min-height:0;color:#fff;font-size:24px;font-weight:600;letter-spacing:-.03em;line-height:1.2}.pie .logo:hover{text-decoration:none}.pie .marca p{margin:14px 0 0;max-width:27em;text-wrap:pretty}
.pie .redes{display:flex;gap:10px;margin-top:24px}.pie .redes a{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#ffffff1f;color:#fff;font-size:20px;transition:background-color .2s}.pie .redes a:hover{background:var(--ro)}
.pie .col-t{margin:4px 0 10px;color:#fff;font-size:15px;font-weight:600;letter-spacing:-.01em;line-height:1.4}.pie li a{display:inline-flex;align-items:center;gap:10px;min-height:36px}.pie .pie-rubros ul{columns:2;column-gap:24px}.pie .pie-rubros li{break-inside:avoid;line-height:1.3}.pie .contacto-pie a{white-space:nowrap}.pie .contacto-pie .ico{font-size:18px;color:#fff}
.pie .pie-fin{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 24px;margin-top:clamp(40px,5vw,64px);padding-top:22px;border-top:1px solid #ffffff2e;font-size:13px}.pie .pie-fin p{margin:0}
@media(max-width:1100px){.pie .cols{grid-template-columns:repeat(2,minmax(0,1fr));gap:36px 24px}.pie .marca,.pie .col:nth-of-type(3){grid-column:1/-1}.pie .col:nth-of-type(3){order:1}.pie .col:nth-of-type(5){order:2;grid-column:1/-1}}@media(max-width:834px){.pie li a{min-height:44px}}

/* movimiento */
.js .ap{opacity:0;transform:translateY(44px);transition:opacity .8s var(--ease) var(--d,0s),transform .9s var(--ease) var(--d,0s)}.js .ap.si{opacity:1;transform:none}
.pl{display:inline-block;overflow:hidden;padding:.08em .05em .16em;margin:-.08em -.05em -.16em;vertical-align:top}.pl>span{display:inline-block;transform:translateY(112%);transition:transform .95s var(--ease) calc(var(--p)*55ms)}.si .pl>span{transform:none}
.conv p{animation:su .55s cubic-bezier(.2,1.3,.35,1) backwards}@keyframes su{from{opacity:0;transform:translateY(30px) scale(.92)}}
.conv .t i,.gl .t i{animation:pu 1s ease-in-out infinite}.conv .t i:nth-child(2),.gl .t i:nth-child(2){animation-delay:.15s}.conv .t i:nth-child(3),.gl .t i:nth-child(3){animation-delay:.3s}@keyframes pu{50%{opacity:.35;transform:translateY(-3px)}}
.faq details{interpolate-size:allow-keywords}.faq details::details-content{height:0;overflow:clip;transition:height .45s var(--ease),content-visibility .45s allow-discrete}.faq details[open]::details-content{height:auto}
.btn{will-change:transform}@media(hover:hover){.btn:hover{transform:translateY(-2px)}.plan{transition:box-shadow .3s}.plan:hover{box-shadow:0 26px 50px -24px color-mix(in srgb,var(--az) 33%,transparent)}}.detenido .conv i,.detenido .gl i{animation-play-state:paused}
.quieto .viaje,.quieto .esc{height:auto;position:relative}.quieto .disco,.quieto .tx3.cap{display:none}.quieto .foto{display:block;width:min(100%,520px);height:auto;margin:30px auto 0}.quieto .num,.quieto .tx3{position:static;visibility:visible;height:auto;width:auto;padding:90px 22px}.quieto .num{background:var(--ro)}.quieto .tx3{align-items:center;text-align:center}.quieto .tx3.os{background:var(--pa)}.quieto .tx3 .foto{width:min(78vw,300px);margin-top:40px}.quieto .hrs i{opacity:1;transform:none}.quieto .num output{font-size:min(43vw,470px)}.quieto [data-t],.quieto .carta[data-t],.quieto .dia b[data-t]{opacity:1;transform:none}.quieto .pila [data-h]{display:none}.quieto .pl>span{transform:none}.quieto .tabs button[aria-selected=true]{background:#fff}.quieto .fin3{height:auto;margin-top:50px}.quieto .fin3 img{display:block;width:100%;height:auto}.js .fin3 img{display:none}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important;animation:none!important}}
@media(max-width:834px){.tx3,.tx3.os,.tx3.az{left:22px!important;right:22px!important;width:auto;height:auto;padding-top:78px;text-align:center;align-items:center;justify-content:flex-start}.tx3 h2{font-size:clamp(30px,8.2vw,46px)}.tx3.gr h2{font-size:clamp(44px,12.5vw,70px)}.tx3>small.h{margin-bottom:5px;font-size:16px}.tx3.cap>p{display:none}.tx3>p{margin-top:10px;font-size:18px}.tx3>small.n{margin-top:8px}.num{justify-content:flex-start;padding-top:84px}.num output{font-size:min(51vw,34vh)}.num .tx{margin-top:18px;min-height:3.9em}.hrs{gap:4px;margin-top:10px;max-width:none}.hrs i{height:11px}.top nav{display:none}.menu{display:block}.top .in{gap:10px}.caja,.caja.an{grid-column:span 6;min-height:0}.caja .gl{margin-top:26px;padding-top:0}.caja .carta{padding:22px}.caja.ne{min-height:400px}.fila span{font-size:16px;padding:12px 18px 12px 13px}.tres,.planes{grid-template-columns:minmax(0,1fr)}.pas{position:relative;padding-left:44px;margin-top:44px}.linea{position:absolute;left:6px;top:0;bottom:0;width:4px;height:auto;margin:0}.linea::before{transform:scaleY(var(--l,1))}.linea::after{left:2px;top:calc(var(--l,1)*100%);margin:-12px}.tres{gap:52px;margin-top:0}.para,.uni{min-height:0}.fin3{height:min(64vh,480px)}}
@media(max-width:560px){.tabs{flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;margin-inline:-22px;padding:4px 22px;scrollbar-width:none}.tabs button{flex:none}.acc .btn{min-width:210px}.acc{flex-direction:column;align-items:center}}

/* chat flotante */
.flotante{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:50;display:flex;gap:10px;align-items:center}
#atp-chat-btn{width:58px;height:58px;border-radius:50%;border:2px solid #fff;background:var(--rojo);color:var(--blanco);display:grid;place-items:center;cursor:pointer;box-shadow:0 10px 28px -6px color-mix(in srgb,var(--az) 60%,transparent)}
#atp-chat-btn .ico{font-size:26px}
#atp-chat-panel{position:fixed;right:16px;bottom:86px;z-index:60;width:min(370px,calc(100vw - 32px));background:var(--blanco);border:1px solid var(--borde);border-radius:26px;box-shadow:0 24px 70px -12px color-mix(in srgb,var(--az) 40%,transparent);display:none;flex-direction:column;overflow:hidden;overscroll-behavior:contain}
#atp-chat-panel.open{display:flex;animation:panelSube 240ms var(--ease)}
@keyframes panelSube{from{opacity:0;transform:translateY(10px)}}
/* 4. desenfoque: con el chat abierto, la página de atrás se desenfoca y el ojo va al chat */
.atp-velo{position:fixed;inset:0;z-index:55;background:color-mix(in srgb,var(--ink) 18%,transparent);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity 240ms var(--ease),visibility 0s linear 240ms}
body.chat-abierto .atp-velo{opacity:1;visibility:visible;transition:opacity 240ms var(--ease)}
#atp-chat-header{display:flex;align-items:center;justify-content:space-between;background:var(--ink);color:var(--blanco);padding:10px 10px 10px 18px}
#atp-chat-title{font-family:var(--cartel);font-size:20px;letter-spacing:-.025em;color:var(--am);font-weight:600}
#atp-chat-subtitle{display:block;font-size:14px;color:var(--suave-osc)}
#atp-chat-close{width:44px;height:44px;border:0;background:transparent;color:var(--blanco);display:grid;place-items:center;cursor:pointer}
#atp-chat-close .ico{font-size:22px}
.atp-canales{padding:16px;display:flex;flex-direction:column;gap:10px}
.atp-canales .hola{max-width:94%;padding:11px 15px;border-radius:18px;background:var(--gris);font-size:16px;line-height:1.4}
.canal-opciones{display:grid;gap:10px}
.canal{display:flex;align-items:center;gap:14px;min-height:60px;padding:10px 16px;border:1px solid var(--borde);border-radius:12px;text-decoration:none;font:600 17px/1.15 var(--texto);background:var(--blanco);color:var(--ink);transition:background-color 120ms ease}
.canal:hover{background:var(--gris)}
.canal.web:hover{background:color-mix(in srgb,var(--ink) 88%,var(--blanco))}
.canal .ico{font-size:26px;flex:none}
.canal small{display:block;font-weight:600;font-size:14px;color:var(--suave)}
.canal.c-wa .ico{color:#128C4A}.canal.c-fb .ico{color:#1565D8}.canal.c-ig .ico{color:#C1357B}
button.canal{width:100%;text-align:left;cursor:pointer}
.canal.web{background:var(--ink);color:var(--blanco)}.canal.web small{color:var(--suave-osc)}.canal.web .ico{color:var(--am)}
.canal-nota{font-size:14px;color:var(--suave);font-weight:600}

/* chat real (mismo script de siempre): primero se elige el canal */
#atp-chat-title{display:block;line-height:1.2;font-weight:600}
#atp-chat-close{margin-left:auto;width:44px;height:44px;}
#atp-chat-panel.elige #atp-chat-messages,#atp-chat-panel.elige #atp-chat-input-wrap,#atp-chat-panel.elige .volver{display:none}
#atp-chat-panel:not(.elige) .atp-canales{display:none}
#atp-chat-panel .volver{margin:10px 16px 0;align-self:flex-start;display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 8px;border:0;background:none;font:600 15px var(--texto);color:var(--ink);cursor:pointer;text-decoration:underline;text-underline-offset:3px}
#atp-chat-panel .volver .ico{transform:rotate(90deg)}
#atp-chat-messages{display:flex;flex-direction:column;gap:8px;padding:14px 16px;max-height:min(46vh,380px);min-height:180px;overflow-y:auto;overscroll-behavior:contain}
.atp-msg{max-width:88%;padding:10px 13px;border-radius:14px;font-size:15px;line-height:1.4;font-weight:400;white-space:pre-wrap;overflow-wrap:anywhere}
.atp-msg.bot,.atp-msg.bot-typing{align-self:flex-start;background:var(--gris);border-bottom-left-radius:4px}
.atp-msg.bot-typing{display:flex;align-items:center;gap:5px;padding:14px 16px}
.atp-msg.bot-typing i{width:8px;height:8px;border-radius:50%;background:var(--suave);animation:atp-punto 1.2s ease-in-out infinite}
.atp-msg.bot-typing i:nth-child(2){animation-delay:.16s}
.atp-msg.bot-typing i:nth-child(3){animation-delay:.32s}
@keyframes atp-punto{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-5px);opacity:1}}
@media (prefers-reduced-motion:reduce){.atp-msg.bot-typing i{animation:none;opacity:.7}}
.atp-msg.user{align-self:flex-end;background:var(--ink);color:var(--blanco);border-bottom-right-radius:4px}
.atp-msg.human{align-self:flex-start;background:var(--am);border:1px solid var(--borde);border-bottom-left-radius:4px}
.atp-msg.atp-system{align-self:center;max-width:100%;background:none;padding:2px;font-size:13px;color:var(--suave);text-align:center}
.atp-retry{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:8px}
.atp-retry button{min-height:44px;padding:0 14px;border:1px solid var(--borde);border-radius:12px;background:var(--am);font:600 15px var(--texto);cursor:pointer;color:var(--ink)}
.atp-retry a{font-weight:600;text-decoration:underline;text-underline-offset:3px}
#atp-chat-input-wrap{padding:0 16px 16px}
#atp-chat-input-row{display:flex;gap:8px;align-items:center}
#atp-chat-input{flex:1;min-height:52px;padding:12px 14px;border:1px solid var(--borde);border-radius:12px;background:#fff;color:var(--ink);font:600 16px/1.4 var(--texto)}
#atp-chat-input:focus-visible{outline:3px solid var(--rojo);outline-offset:2px}
#atp-chat-send{width:52px;height:52px;flex:none;border-radius:12px;border:1px solid var(--borde);background:var(--rojo);color:var(--blanco);display:grid;place-items:center;cursor:pointer;font-size:22px}
#atp-chat-send[disabled]{opacity:.55;cursor:progress}
@keyframes attnHop{50%{transform:translateY(-6px)}}
#atp-chat-btn.attn{animation:attnHop .5s var(--ease) 1}
@media(max-width:640px){
  /* Chat abierto en el celular: hoja de pantalla completa, sin la barra ni el botón flotante encima. */
  #atp-chat-panel{left:0;right:0;bottom:0;top:auto;width:auto;max-height:100dvh;height:100dvh;border-width:0;border-radius:0;box-shadow:none}
  #atp-chat-panel #atp-chat-messages{flex:1;max-height:none}
  #atp-chat-panel #atp-chat-input-wrap{padding-bottom:max(16px,env(safe-area-inset-bottom))}
  body.chat-abierto .flotante{display:none}
  body.chat-abierto{overflow:hidden}
  .atp-velo{display:none}
}
/* aviso de cookies con la forma de esta página */
body #cookie-banner{border:0;border-radius:24px;box-shadow:0 20px 60px -14px color-mix(in srgb,var(--az) 45%,transparent);font-weight:400;color:var(--az)}body #cookie-banner a{font-weight:500}body #cookie-banner button{border:0;font-weight:500;background:var(--gris)}body #cookie-banner #cookie-accept{background:var(--az);color:#fff}body #cookie-banner button:hover{transform:none}
@media(max-width:768px){body #cookie-banner{border-radius:22px 22px 0 0}}
`;
