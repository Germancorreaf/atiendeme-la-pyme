// src/lib/landingCss.js
// Estilos de la portada "viva" (22-dic-2026): negro y naranja, un teléfono 3D que
// acompaña el scroll (public/landing/viva.js) y el chat de Dominga. Lo común
// con las demás páginas viene de sitioCss.js.
// La clase del <html> manda: "js" = con movimiento; "quieto" = página estática, para quien
// pidió menos movimiento, no tiene WebGL o no tiene JavaScript.

import { BASE_CSS, BLOQUES_CSS, PIE_CSS, MOVIMIENTO_CSS, COOKIES_CSS } from './sitioCss.js';

export const LANDING_CSS = `${BASE_CSS}
/* el viaje: un solo teléfono en vivo, de la portada al aviso */
.viaje{position:relative;height:1100vh;background:var(--az);color:#fff}.viaje>i{position:absolute}.esc{position:sticky;top:0;height:100vh;height:100lvh;overflow:hidden}.esc canvas,.fin3 canvas{position:absolute;inset:0;z-index:2;width:100%;height:100%;pointer-events:none}
.tit{position:relative;z-index:3;text-align:center;padding-top:calc(52px + clamp(34px,7.5vh,84px));will-change:transform}.tit h1{font-size:clamp(38px,min(7vw,11vh),88px)}.tit h1 span{display:block}.tit .sub{margin:18px auto 0;max-width:33em;font-size:var(--tl);line-height:1.38;color:var(--cl)}.tit .acc{margin-top:24px}.tit .mas{color:#fff}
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
#atp-chat-panel{position:fixed;right:16px;bottom:86px;z-index:60;width:min(370px,calc(100vw - 32px));background:var(--blanco);border:1px solid var(--borde);border-radius:26px;box-shadow:0 24px 70px -12px color-mix(in srgb,var(--az) 40%,transparent);display:none;flex-direction:column;overflow:hidden;overscroll-behavior:contain}
#atp-chat-panel.open{display:flex;animation:panelSube 240ms var(--ease)}
@keyframes panelSube{from{opacity:0;transform:translateY(10px)}}
/* 4. desenfoque: con el chat abierto, la página de atrás se desenfoca y el ojo va al chat */
.atp-velo{position:fixed;inset:0;z-index:55;background:color-mix(in srgb,var(--ink) 18%,transparent);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity 240ms var(--ease),visibility 0s linear 240ms}
body.chat-abierto .atp-velo{opacity:1;visibility:visible;transition:opacity 240ms var(--ease)}
#atp-chat-header{display:flex;align-items:center;justify-content:space-between;background:var(--ink);color:var(--blanco);padding:10px 10px 10px 18px}
#atp-chat-title{font-family:var(--cartel);font-size:var(--t4);letter-spacing:-.025em;color:var(--am);font-weight:600}
#atp-chat-subtitle{display:block;font-size:var(--t1);color:var(--suave-osc)}
#atp-chat-close{width:44px;height:44px;border:0;background:transparent;color:var(--blanco);display:grid;place-items:center;cursor:pointer}
#atp-chat-close .ico{font-size:22px}
.atp-canales{padding:16px;display:flex;flex-direction:column;gap:10px}
.atp-canales .hola{max-width:94%;padding:11px 15px;border-radius:18px;background:var(--gris);font-size:var(--t2);line-height:1.4}
.canal-opciones{display:grid;gap:10px}
.canal{display:flex;align-items:center;gap:14px;min-height:60px;padding:10px 16px;border:1px solid var(--borde);border-radius:12px;text-decoration:none;font:600 var(--t2)/1.15 var(--texto);background:var(--blanco);color:var(--ink);transition:background-color 120ms ease}
.canal:hover{background:var(--gris)}
.canal.web:hover{background:color-mix(in srgb,var(--ink) 88%,var(--blanco))}
.canal .ico{font-size:26px;flex:none}
.canal small{display:block;font-weight:600;font-size:var(--t1);color:var(--suave)}
.canal.c-wa .ico{color:#128C4A}.canal.c-fb .ico{color:#1565D8}.canal.c-ig .ico{color:#C1357B}
button.canal{width:100%;text-align:left;cursor:pointer}
.canal.web{background:var(--ink);color:var(--blanco)}.canal.web small{color:var(--suave-osc)}.canal.web .ico{color:var(--am)}
.canal-nota{font-size:var(--t1);color:var(--suave);font-weight:600}

/* chat real (mismo script de siempre): primero se elige el canal */
#atp-chat-title{display:block;line-height:1.2;font-weight:600}
#atp-chat-close{margin-left:auto;width:44px;height:44px;}
#atp-chat-panel.elige #atp-chat-messages,#atp-chat-panel.elige #atp-chat-input-wrap,#atp-chat-panel.elige .volver{display:none}
#atp-chat-panel:not(.elige) .atp-canales{display:none}
#atp-chat-panel .volver{margin:10px 16px 0;align-self:flex-start;display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 8px;border:0;background:none;font:600 var(--t2) var(--texto);color:var(--ink);cursor:pointer;text-decoration:underline;text-underline-offset:3px}
#atp-chat-panel .volver .ico{transform:rotate(90deg)}
#atp-chat-messages{display:flex;flex-direction:column;gap:8px;padding:14px 16px;max-height:min(46vh,380px);min-height:180px;overflow-y:auto;overscroll-behavior:contain}
.atp-msg{max-width:88%;padding:10px 13px;border-radius:14px;font-size:var(--t2);line-height:1.4;font-weight:400;white-space:pre-wrap;overflow-wrap:anywhere}
.atp-msg.bot,.atp-msg.bot-typing{align-self:flex-start;background:var(--gris);border-bottom-left-radius:4px}
.atp-msg.bot-typing{display:flex;align-items:center;gap:5px;padding:14px 16px}
.atp-msg.bot-typing i{width:8px;height:8px;border-radius:50%;background:var(--suave);animation:atp-punto 1.2s ease-in-out infinite}
.atp-msg.bot-typing i:nth-child(2){animation-delay:.16s}
.atp-msg.bot-typing i:nth-child(3){animation-delay:.32s}
@keyframes atp-punto{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-5px);opacity:1}}
@media (prefers-reduced-motion:reduce){.atp-msg.bot-typing i{animation:none;opacity:.7}}
.atp-msg.user{align-self:flex-end;background:var(--ink);color:var(--blanco);border-bottom-right-radius:4px}
.atp-msg.human{align-self:flex-start;background:var(--am);border:1px solid var(--borde);border-bottom-left-radius:4px}
.atp-msg.atp-system{align-self:center;max-width:100%;background:none;padding:2px;font-size:var(--t1);color:var(--suave);text-align:center}
.atp-retry{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:8px}
.atp-retry button{min-height:44px;padding:0 14px;border:1px solid var(--borde);border-radius:12px;background:var(--am);font:600 var(--t2) var(--texto);cursor:pointer;color:var(--ink)}
.atp-retry a{font-weight:600;text-decoration:underline;text-underline-offset:3px}
#atp-chat-input-wrap{padding:0 16px 16px}
#atp-chat-input-row{display:flex;gap:8px;align-items:center}
#atp-chat-input{flex:1;min-height:52px;padding:12px 14px;border:1px solid var(--borde);border-radius:12px;background:#fff;color:var(--ink);font:600 var(--t2)/1.4 var(--texto)}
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
${COOKIES_CSS}`;
