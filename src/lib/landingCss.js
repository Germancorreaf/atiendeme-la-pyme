// src/lib/landingCss.js
// Estilos de la portada "viva" (22-dic-2026): negro y naranja, un teléfono 3D que
// acompaña el scroll (public/landing/viva.js) y el chat de Dominga. Lo común
// con las demás páginas viene de sitioCss.js.
// La clase del <html> manda: "js" = con movimiento; "quieto" = página estática, para quien
// pidió menos movimiento, no tiene WebGL o no tiene JavaScript.

import { BASE_CSS, BLOQUES_CSS, PIE_CSS, MOVIMIENTO_CSS, COOKIES_CSS } from './sitioCss.js';

export const LANDING_CSS = `${BASE_CSS}
/* el viaje: un solo teléfono en vivo, de la portada al aviso */
.viaje{position:relative;height:475vh;background:var(--az);color:#fff}.viaje>i{position:absolute}.esc{position:sticky;top:0;height:100vh;height:100lvh;overflow:hidden}.esc canvas,.fin3 canvas{position:absolute;inset:0;z-index:2;width:100%;height:100%;pointer-events:none}
.tit{position:relative;z-index:3;text-align:center;padding-top:calc(52px + clamp(34px,7.5vh,84px));will-change:transform}.tit h1{font-size:clamp(38px,min(7vw,11vh),88px)}.tit h1 span{display:block}.tit .sub{margin:18px auto 0;max-width:33em;font-size:var(--tl);line-height:1.38;color:var(--cl)}.tit .acc{margin-top:24px}.tit .dos{margin:14px auto 0;max-width:34em;font-size:var(--t2);line-height:1.45;color:var(--cl)}.caja .ast{display:block;margin-top:8px;font-size:13px}
.disco{position:absolute;left:0;top:0;width:1200px;height:1200px;margin:-600px;border-radius:50%;background:var(--ro);will-change:transform;visibility:hidden}.disco.d1{background:var(--pa)}.disco.d2{background:var(--az)}
.tx3{position:absolute;z-index:3;top:0;height:100vh;height:100svh;width:min(31vw,440px);display:flex;flex-direction:column;justify-content:center;padding-top:52px;will-change:transform,opacity;visibility:hidden}.tx3.i{left:max(22px,calc(50vw - 600px))}.tx3.d{right:max(22px,calc(50vw - 600px))}.tx3>small.h{font-size:var(--t2);font-weight:500;letter-spacing:-.01em;margin-bottom:12px}.tx3 h2{font-size:var(--h2b)}.tx3>p{margin-top:16px;font-size:var(--tl);line-height:1.4;max-width:21em}.tx3>small.n{display:block;margin-top:12px;font-size:var(--t1)}.tx3.os{color:var(--tx);width:min(38vw,520px)}.tx3.os>p,.tx3.os>small{color:var(--gr)}.tx3.az{width:min(38vw,520px)}.tx3.az>p{color:var(--cl)}.tx3.gr h2{font-size:clamp(46px,6.6vw,84px)}.foto{display:none}
.num{position:absolute;inset:0;height:100vh;height:100svh;display:flex;flex-direction:column;justify-content:center;padding-top:52px;visibility:hidden;will-change:transform,opacity}
.num output{display:block;font-size:min(29vw,52vh,470px);font-weight:700;letter-spacing:-.075em;line-height:.86;margin-left:-.04em;font-variant-numeric:tabular-nums}.num .tx{position:relative;margin-top:28px;min-height:3em;font-size:clamp(21px,2.3vw,30px);font-weight:500;letter-spacing:-.024em;line-height:1.26}.num .tx p{text-wrap:balance;position:absolute;inset:0 0 auto;max-width:21em;transition:opacity .4s,transform .5s var(--ease)}.num .tx p:nth-child(2),.num.ya .tx p:nth-child(1){opacity:0;transform:translateY(18px)}.num.ya .tx p:nth-child(1){transform:translateY(-18px)}.num.ya .tx p:nth-child(2){opacity:1;transform:none}
.hrs{display:grid;grid-template-columns:repeat(24,1fr);gap:5px;margin-top:30px;max-width:560px}.hrs i{height:13px;border-radius:3px;background:#fff;opacity:.24;transition:opacity .25s,transform .35s var(--ease);transform:scale(.72)}.hrs i.on{opacity:1;transform:none}
.nota{font-size:var(--t1);color:var(--cl);text-align:center;padding:0 22px 40px;background:var(--az)}

${BLOQUES_CSS}${PIE_CSS}

${MOVIMIENTO_CSS}
/* chat flotante */
.flotante{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:50;display:flex;gap:10px;align-items:center}
#atp-chat-btn{width:58px;height:58px;border-radius:50%;border:2px solid #fff;background:var(--rojo);color:var(--blanco);display:grid;place-items:center;cursor:pointer;box-shadow:0 10px 28px -6px color-mix(in srgb,var(--az) 60%,transparent)}
#atp-chat-btn .ico{font-size:26px}
#atp-chat-panel{position:fixed;right:16px;bottom:86px;z-index:60;width:min(380px,calc(100vw - 32px));max-height:calc(100dvh - 102px);background:var(--blanco);border-radius:28px;box-shadow:0 30px 80px -16px #00000073,0 0 0 1px #0000000f;display:none;flex-direction:column;overflow:hidden;overscroll-behavior:contain}
#atp-chat-panel.open{display:flex;transform-origin:100% 100%;animation:panelSube .5s var(--ease)}
@keyframes panelSube{from{opacity:0;transform:translateY(14px) scale(.96)}}
/* 4. desenfoque: con el chat abierto, la página de atrás se desenfoca y el ojo va al chat */
.atp-velo{position:fixed;inset:0;z-index:55;background:color-mix(in srgb,var(--ink) 18%,transparent);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity 240ms var(--ease),visibility 0s linear 240ms}
body.chat-abierto .atp-velo{opacity:1;visibility:visible;transition:opacity 240ms var(--ease)}
#atp-chat-header{display:flex;align-items:center;gap:12px;background:var(--ink);color:var(--blanco);padding:14px 10px 14px 16px}
#atp-chat-header .ava{width:44px;height:44px;flex:none;border-radius:50%;background:var(--rojo);color:var(--blanco);display:grid;place-items:center;font-size:var(--t4);font-weight:600}
#atp-chat-title{font-family:var(--cartel);font-size:var(--t3);letter-spacing:-.02em;font-weight:600}
#atp-chat-subtitle{display:block;font-size:var(--t1);line-height:1.3;color:var(--suave-osc)}
#atp-chat-close{width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:var(--blanco);display:grid;place-items:center;cursor:pointer;transition:background-color .2s}
#atp-chat-close:hover{background:#ffffff1f}
#atp-chat-close .ico{font-size:22px}
.atp-canales{padding:16px;display:flex;flex-direction:column;gap:12px;overflow-y:auto}
.atp-canales .hola{align-self:flex-start;max-width:90%;padding:11px 16px;border-radius:20px 20px 20px 6px;background:var(--gris);font-size:var(--t2);line-height:1.4}

/* chat real (mismo script de siempre): primero se elige el canal */
#atp-chat-title{display:block;line-height:1.2;font-weight:600}
#atp-chat-close{margin-left:auto;width:44px;height:44px;}
#atp-chat-panel.elige #atp-chat-messages,#atp-chat-panel.elige #atp-chat-input-wrap,#atp-chat-panel.elige .volver{display:none}
#atp-chat-panel:not(.elige) .atp-canales{display:none}
#atp-chat-panel .volver{margin:10px 16px 0;align-self:center;flex:none;display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 16px 0 12px;border:0;border-radius:99px;background:var(--gris);font:500 var(--t1) var(--texto);color:var(--ink);cursor:pointer}
#atp-chat-panel .volver .ico{transform:rotate(90deg)}
#atp-chat-messages{display:flex;flex-direction:column;gap:8px;padding:14px 16px;max-height:min(46vh,380px);min-height:180px;overflow-y:auto;overscroll-behavior:contain}
.atp-msg{max-width:86%;padding:11px 16px;border-radius:20px;font-size:var(--t2);line-height:1.4;font-weight:400;white-space:pre-wrap;overflow-wrap:anywhere}
.atp-msg.bot,.atp-msg.bot-typing{align-self:flex-start;background:var(--gris);border-bottom-left-radius:6px}
.atp-msg.bot-typing{display:flex;align-items:center;gap:5px;padding:14px 16px}
.atp-msg.bot-typing i{width:8px;height:8px;border-radius:50%;background:var(--suave);animation:atp-punto 1.2s ease-in-out infinite}
.atp-msg.bot-typing i:nth-child(2){animation-delay:.16s}
.atp-msg.bot-typing i:nth-child(3){animation-delay:.32s}
@keyframes atp-punto{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-5px);opacity:1}}
@media (prefers-reduced-motion:reduce){.atp-msg.bot-typing i{animation:none;opacity:.7}}
.atp-msg.user{align-self:flex-end;background:var(--rojo);color:var(--blanco);border-bottom-right-radius:6px}
.atp-msg.human{align-self:flex-start;background:var(--am);border:1px solid var(--borde);border-bottom-left-radius:6px}
.atp-msg.atp-system{align-self:center;max-width:100%;background:none;padding:2px;font-size:var(--t1);color:var(--suave);text-align:center}
.atp-retry{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:8px}
.atp-retry button{min-height:44px;padding:0 14px;border:1px solid var(--borde);border-radius:12px;background:var(--am);font:600 var(--t2) var(--texto);cursor:pointer;color:var(--ink)}
.atp-retry a{font-weight:600;text-decoration:underline;text-underline-offset:3px}
#atp-chat-input-wrap{padding:0 16px 16px}
#atp-chat-input-row{display:flex;gap:8px;align-items:center}
#atp-chat-input{flex:1;min-width:0;min-height:48px;padding:12px 18px;border:1px solid transparent;border-radius:99px;background:var(--gris);color:var(--ink);font:400 var(--t2)/1.4 var(--texto)}
#atp-chat-input:focus-visible{outline:3px solid var(--rojo);outline-offset:2px}
#atp-chat-send{width:48px;height:48px;flex:none;border-radius:50%;border:0;background:var(--rojo);color:var(--blanco);display:grid;place-items:center;cursor:pointer;font-size:22px}
#atp-chat-send[disabled]{opacity:.55;cursor:progress}
@keyframes attnHop{50%{transform:translateY(-6px)}}
#atp-chat-btn.attn{animation:attnHop .5s var(--ease) 1}
/* vidrio oscuro: el panel deja ver la página desenfocada y todo lo de adentro va en blanco translúcido */
#atp-chat-panel{color:#fff;color-scheme:dark;background:radial-gradient(120% 70% at 85% 108%,#cc450666,transparent 70%),#1d1d22c9;-webkit-backdrop-filter:blur(34px) saturate(1.7);backdrop-filter:blur(34px) saturate(1.7);box-shadow:0 30px 80px -16px #000000a6,inset 0 0 0 1px #ffffff26}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){#atp-chat-panel{background:#232328}}
#atp-chat-panel #atp-chat-header{background:none;border-bottom:1px solid #ffffff1f}
#atp-chat-panel #atp-chat-header .ava{position:relative}
#atp-chat-panel #atp-chat-header .ava::after{content:'';position:absolute;right:0;bottom:0;width:11px;height:11px;border-radius:50%;background:#2fbf71;border:2px solid #232328}
#atp-chat-panel #atp-chat-title{color:#fff}
#atp-chat-panel #atp-chat-subtitle,#atp-chat-panel .canal small,#atp-chat-panel .canal-nota,#atp-chat-panel .rotulo,#atp-chat-panel .teclas,#atp-chat-panel .atp-msg.atp-system{color:#ffffffb8}
#atp-chat-panel :focus-visible{outline:2px solid #fff;outline-offset:2px}
#atp-chat-panel .atp-canales{gap:4px;padding:14px 10px}
#atp-chat-panel .hola{margin:0 6px 6px;background:#ffffff24;transform-origin:0 100%;animation:globo .75s var(--ease) .1s backwards}
.rotulo{margin:8px 10px 2px;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase}
.canal-opciones{display:grid;gap:2px}
#atp-chat-panel .canal{display:flex;flex-direction:row;align-items:center;gap:12px;width:100%;min-height:56px;margin:0;padding:8px 10px;border:0;border-radius:14px;background:none;color:#fff;text-align:left;font:600 var(--t2)/1.25 var(--texto);text-decoration:none;cursor:pointer;transition:background-color .2s;animation:fila .7s var(--ease) backwards}
#atp-chat-panel .canal:hover,#atp-chat-panel .canal.web{background:#ffffff1a}
#atp-chat-panel .canal.web:hover{background:#ffffff29}
#atp-chat-panel .canal .ico{width:38px;height:38px;flex:none;padding:9px;border-radius:50%;background:#fff;font-size:20px}
#atp-chat-panel .canal.c-wa .ico{color:#128C4A}#atp-chat-panel .canal.c-fb .ico{color:#1565D8}#atp-chat-panel .canal.c-ig .ico{color:#C1357B}
#atp-chat-panel .canal.web .ico{background:var(--rojo);color:#fff}
#atp-chat-panel .canal span{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 10px;flex:1;min-width:0}
#atp-chat-panel .canal small{display:block;font-weight:400;font-size:var(--t1)}
#atp-chat-panel .canal::after{content:'';width:8px;height:8px;flex:none;margin-right:6px;border:solid #ffffff80;border-width:2px 2px 0 0;transform:rotate(45deg)}
#atp-chat-panel .canal.c-wa{animation-delay:.34s}#atp-chat-panel .canal.c-fb{animation-delay:.44s}#atp-chat-panel .canal.c-ig{animation-delay:.54s}#atp-chat-panel .canal.web{animation-delay:.24s}
#atp-chat-panel .canal-nota{margin:10px 6px 0;font-size:var(--t1);line-height:1.4;text-align:left}
.teclas{display:none;align-items:center;gap:8px;margin:0;padding:10px 16px 12px;border-top:1px solid #ffffff1f;font-size:var(--t1)}
.teclas kbd{padding:2px 7px;border:1px solid #ffffff40;border-radius:6px;font:500 12px var(--texto)}
@media (hover:hover) and (min-width:641px){.teclas{display:flex}}
#atp-chat-panel .volver{background:#ffffff1f;color:#fff}
#atp-chat-panel .atp-msg{transform-origin:0 100%;animation:globo .75s var(--ease) backwards}
#atp-chat-panel .atp-msg.bot,#atp-chat-panel .atp-msg.bot-typing{background:#ffffff24}
#atp-chat-panel .atp-msg.bot-typing i{background:#fff}
#atp-chat-panel .atp-msg.user{background:var(--rojo);transform-origin:100% 100%}
#atp-chat-panel .atp-msg.human{background:#fff;color:var(--ink);border:0}
#atp-chat-panel .atp-msg.atp-system{background:none;transform-origin:50% 100%}
#atp-chat-panel .atp-retry button{background:#fff;border:0;color:var(--ink)}
#atp-chat-panel .atp-retry a{color:#fff}
#atp-chat-panel #atp-chat-input-wrap{padding-top:12px;border-top:1px solid #ffffff1f}
#atp-chat-panel #atp-chat-input{background:#ffffff1f;border-color:#ffffff1f;color:#fff}
#atp-chat-panel #atp-chat-input::placeholder{color:#ffffffa6}
#atp-chat-panel #atp-chat-send{transition:transform .2s var(--ease)}
#atp-chat-panel #atp-chat-send:active{transform:scale(.9)}
@keyframes globo{from{opacity:0;transform:translateY(16px) scale(.86)}}
@keyframes fila{from{opacity:0;transform:translateY(12px)}}
/* las tarjetas muestran su ejemplo dentro de un teléfono que asoma por abajo */
.mos.tri .caja:not(.an){padding-bottom:0}
/* "Pregúntale" en gris claro: en negro se confundía con la sección de Meta, que va justo encima */
#probar{background:var(--fo);color:var(--tx)}#probar .tabs button{background:#fff;color:var(--tx)}#probar .tabs button:hover{background:var(--lu)}#probar .tabs u{background:var(--az)}#probar .tabs button[aria-selected=true],#probar .tabs button[aria-selected=true]:hover{background:none;color:#fff}.quieto #probar .tabs button[aria-selected=true]{background:var(--az)}#probar .mas{color:var(--tx)}
/* respaldo de Meta: lo que Meta aprobó, con los logos de sus kits de marca junto a su nombre; sin sellos de partner */
.sellos{position:relative;z-index:2;background:var(--az);padding:clamp(8px,1vw,16px) 22px clamp(64px,8vw,104px)}.sellos .in{max-width:980px;margin:0 auto}.sellos ul{list-style:none;margin:0;padding:12px clamp(10px,1.6vw,16px);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:rgb(255 255 255/.07);border:1px solid rgb(255 255 255/.12);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-radius:14px}.sellos li{display:flex;align-items:center;justify-content:center;gap:10px;padding:4px clamp(10px,1.6vw,20px)}.sellos li+li{border-left:1px solid rgb(255 255 255/.12)}.sellos .vis{flex:none;display:flex;align-items:center}.sellos .ic{color:rgb(255 255 255/.6)}.sellos .ic svg{width:22px;height:22px}.sellos .gc img{display:block;width:24px;height:24px;padding:3px;box-sizing:content-box}.sellos .sello-meta{color:var(--ro)}.sellos .sello-meta svg{width:26px;height:26px}.sellos .tx{display:flex;flex-direction:column;font-size:13px;line-height:1.3;color:rgb(255 255 255/.72)}.sellos b{font-size:15px;line-height:1.25;font-weight:600;letter-spacing:-.01em;color:#fff}.sellos small{display:block;margin:16px auto 0;max-width:64em;text-align:center;font-size:12px;line-height:1.5;color:rgb(255 255 255/.62)}@media (max-width:860px){.sellos ul{grid-template-columns:1fr;padding:4px 18px}.sellos li{justify-content:flex-start;padding:14px 0}.sellos li+li{border-left:0;border-top:1px solid rgb(255 255 255/.12)}.sellos .vis{min-width:30px}}
.meta{background:var(--az);color:#fff;text-align:center;position:relative;overflow:hidden}.meta::before{content:'';position:absolute;left:50%;top:-30%;width:min(1100px,140vw);aspect-ratio:1;transform:translateX(-50%);background:radial-gradient(closest-side,#ffffff14,transparent);pointer-events:none}.meta .in{position:relative}.meta h2{font-size:var(--h2b,clamp(40px,5.4vw,72px));text-wrap:balance}.meta .sub{margin:18px auto 0;max-width:34em;font-size:var(--tl);line-height:1.4;color:var(--cl)}.apps{list-style:none;margin:clamp(44px,5vw,64px) 0 0;padding:0;display:flex;justify-content:center;gap:clamp(22px,4vw,56px)}.apps li{display:flex;flex-direction:column;align-items:center;gap:14px;font-size:var(--t2);font-weight:600;letter-spacing:-.01em}.apps .logo{display:grid;place-items:center;flex:none;width:clamp(84px,9vw,112px);height:clamp(84px,9vw,112px);padding:0;border-radius:28%;background:#fff;box-shadow:0 18px 40px -12px rgb(0 0 0/.6),inset 0 0 0 1px rgb(255 255 255/.4)}.apps svg{width:56%;height:56%}.meta .marcas{display:block;margin-top:clamp(40px,4.4vw,56px);font-size:12px;line-height:1.5;color:var(--pu)}

.mos .caja .movil{position:relative;align-self:center;width:min(100%,290px);height:380px;margin-top:auto;border:9px solid #111113;border-bottom:0;border-radius:46px 46px 0 0;box-shadow:0 0 0 2px #8a8580,0 24px 50px -20px #00000066;background:#fff;color:var(--tx);overflow:hidden;display:flex;flex-direction:column;text-align:left}
.mos .caja>p+.movil{margin-top:auto}.mos .caja>p{margin-bottom:30px}
.movil .isla{width:84px;height:24px;flex:none;margin:8px auto 0;border-radius:99px;background:#111113}
.movil .cab{display:flex;align-items:center;gap:10px;padding:8px 14px 10px;border-bottom:1px solid var(--li);font-size:var(--t1)}
.movil .cab i{width:32px;height:32px;flex:none;border-radius:50%;background:#111113;color:#fff;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:600}
.movil .cab b{font-weight:600}
.mos .caja .movil .gl{margin:0;padding:14px 12px;gap:8px;font-size:var(--t1)}
.mos .caja .movil .gl p{max-width:88%;padding:9px 13px;border-radius:18px;font-size:var(--t1);line-height:1.35}
.mos .caja .movil .gl .b{background:#ECECF0;color:var(--tx)}
.mos .caja .movil .gl .a,.mos .caja .movil .gl .c{background:var(--ro);color:#fff}
.mos .caja .movil .gl small{color:var(--gr);font-size:12px}
.mos .caja .movil [data-loop="7000"]{padding:14px 12px}
.mos .caja .movil .carta{margin-top:12px;padding:14px;background:#F5F5F6;border-radius:18px}
.mos .caja .movil .dia{margin:0;font-size:var(--t1)}
.mos .caja .movil .dia b,.mos .caja .movil .dia span{font-size:34px;height:auto;line-height:1.2}.mos .caja .movil .dia b[data-t]{background:#fff}
@media(max-width:640px){
  /* Chat abierto en el celular: hoja de pantalla completa, sin la barra ni el botón flotante encima. */
  #atp-chat-panel{left:0;right:0;bottom:0;top:auto;width:auto;max-height:100dvh;height:100dvh;border-radius:0;box-shadow:none}
  #atp-chat-panel #atp-chat-header{padding-top:max(14px,env(safe-area-inset-top))}
  #atp-chat-panel .atp-canales{flex:1}
  #atp-chat-panel #atp-chat-messages{flex:1;max-height:none}
  #atp-chat-panel #atp-chat-input-wrap{padding-bottom:max(16px,env(safe-area-inset-bottom))}
  body.chat-abierto .flotante{display:none}
  body.chat-abierto{overflow:hidden}
  .atp-velo{display:none}
}
${COOKIES_CSS}`;
