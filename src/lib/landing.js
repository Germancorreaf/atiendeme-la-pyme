// src/lib/landing.js
// La página principal (/) con el diseño "almacén" (lib/almacenTheme.js). Los
// precios van como marcadores {{plan.campo}} que llena fillPrices (lib/pricing.js)
// al armar LANDING_HTML en index.js. El chat de Dominga es el mismo de siempre
// (/api/chat, chat en vivo con el equipo, agenda): solo se le agregó elegir el
// canal antes de escribir (aquí, WhatsApp, Facebook o Instagram).

import { THEME_CSS, THEME_COLOR, FONT_LINKS, siteHeader, siteFooter, MENU_JS } from './almacenTheme.js';
import { CONSENT_SNIPPET } from './consent.js';

export const LANDING_TEMPLATE = `<!DOCTYPE html>
<html lang="es"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Chatbot con IA para Pymes en Chile | Atiéndeme la Pyme</title>
<meta name="description" content="Chatbot con IA para tu pyme: responde WhatsApp, Instagram y tu web, y agenda horas también de noche y fines de semana. Desde {{basico.unico}} + IVA.">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="${THEME_COLOR}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Atiéndeme la Pyme">
<meta property="og:title" content="Chatbot con IA para Pymes en Chile | Atiéndeme la Pyme">
<meta property="og:description" content="Un asistente de IA atiende, resuelve y agenda cada consulta de tus clientes al instante. Revisas cada conversación desde tu panel.">
<meta property="og:locale" content="es_CL">
<meta property="og:image" content="https://atiendemelapyme.cl/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Atiéndeme la Pyme — chatbots con IA para pymes en Chile">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Chatbot con IA para Pymes en Chile | Atiéndeme la Pyme">
<meta name="twitter:description" content="Un asistente de IA atiende, resuelve y agenda cada consulta de tus clientes al instante.">
<meta name="twitter:image" content="https://atiendemelapyme.cl/og-image.png">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-192.png">
<link rel="canonical" href="https://atiendemelapyme.cl/">
<meta property="og:url" content="https://atiendemelapyme.cl/">
${FONT_LINKS}
<script>document.documentElement.classList.add('js')</script>
<style>
${THEME_CSS}
/* portada */
.hero{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.5fr);gap:36px;align-items:center;padding:36px 0 64px}
.hero h1{margin:18px 0 0;font-family:var(--cartel);font-size:clamp(56px,6.2vw,88px);line-height:.9;text-transform:uppercase}
.hero h1 span{display:block}
.hero h1 .red{color:var(--rojo)}
.hero h1 .box{display:inline-block;background:var(--ink);color:var(--am);padding:0 .12em;transform:rotate(-1.5deg)}
.hero .sub{margin-top:20px;max-width:560px;font-size:19px;line-height:1.5}
.hero .sub b{background:var(--blanco);padding:0 4px}
.lado{position:relative;container-type:inline-size;margin-right:-56px}
.nota{position:relative;background:var(--blanco);border:3px solid var(--ink);border-radius:6px;padding:28px 22px 18px;box-shadow:10px 10px 0 var(--ink)}

.nota h3{font-family:var(--cartel);font-size:24px;text-transform:uppercase;margin:4px 0 12px;line-height:1.1}
.tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.tabs button{min-height:44px;padding:6px 14px;border-radius:999px;border:3px solid var(--ink);background:var(--blanco);font:800 15px var(--texto);cursor:pointer;display:inline-flex;align-items:center;gap:6px;color:var(--ink)}
.tabs button[aria-pressed="true"]{background:var(--ink);color:var(--am)}
/* 3 iPhones en HTML/CSS: todo en em, 1em = ancho del contenedor / 67 → nítido a cualquier tamaño */
.hp-stage{font-size:calc(100cqw / 67);width:100%;display:flex;align-items:center;justify-content:center;gap:2em;padding-bottom:.6em;}
.hp-stage svg{display:block;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;}
.hp-stage svg.fill,.hp-stage .hp-sys{fill:currentColor;stroke:none;}
.hp-phone{width:20em;flex-shrink:0;position:relative;padding:.7em;border-radius:3.3em !important;background:linear-gradient(155deg,#5c5c5f,#1d1d1f 42%,#060606);box-shadow:.6em .6em 0 var(--ink),inset 0 0 0 .14em rgba(255,255,255,.1);}
.hp-phone.hp-main{width:22em;}
.hp-screen{position:relative;height:41em;border-radius:2.65em !important;overflow:hidden;display:flex;flex-direction:column;background:#fff;color:#111;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;}
.hp-main .hp-screen{height:46em;}
.hp-island{position:absolute;top:.8em;left:50%;transform:translateX(-50%);width:5.4em;height:1.7em;background:#000;border-radius:1em !important;z-index:2;}
.hp-status{display:flex;justify-content:space-between;align-items:center;height:3.5em;padding:0 1.5em 0 2.1em;font-size:1em;font-weight:600;flex-shrink:0;}
.hp-status span{font-size:1.15em;}
.hp-sys{width:3.7em;height:.8em;}
.hp-head{display:flex;align-items:center;gap:.7em;padding:.5em 1em .8em;border-bottom:.08em solid #ececec;flex-shrink:0;}
.hp-av{width:2.7em;height:2.7em;border-radius:50% !important;background:#4a4f55;color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.1em;flex-shrink:0;}
.hp-av-ig{background:linear-gradient(45deg,#F58529,#DD2A7B 55%,#8134AF);}
.hp-who{display:flex;flex-direction:column;min-width:0;flex:1;line-height:1.25;}
.hp-who b{font-size:1.15em;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.hp-who small{font-size:.9em;color:#6b6b6b;white-space:nowrap;}
.hp-ico{width:1.8em;height:1.8em;color:#0a84ff;flex-shrink:0;}
.hp-body{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:flex-end;gap:.55em;padding:.8em .8em 1em;overflow:hidden;}
.hp-msg{max-width:84%;font-size:1.12em;line-height:1.32;padding:.6em .85em;border-radius:1.25em !important;}
.hp-ig-body .hp-msg.in{align-self:flex-start;background:#efefef;}
.hp-ig-body .hp-msg.out{align-self:flex-end;background:#3797f0;color:#fff;}
.hp-wa-head{background:#f7f7f7;}
.hp-wa .hp-status{background:#f7f7f7;}
.hp-wa-body{background:#efeae2;}
.hp-wa-body .hp-msg{max-width:88%;border-radius:.7em !important;padding:.5em .7em .35em;}
.hp-wa-body .hp-msg.in{align-self:flex-start;background:#fff;border-top-left-radius:.15em !important;}
.hp-wa-body .hp-msg.out{align-self:flex-end;background:#d9fdd3;border-top-right-radius:.15em !important;}
.hp-msg i{display:flex;justify-content:flex-end;align-items:center;gap:.25em;font-style:normal;font-size:.68em;color:#4f5d65;margin-top:.15em;}
.hp-msg i svg{width:1.45em;height:.9em;color:#53bdeb;}
.hp-input{display:flex;align-items:center;gap:.6em;height:4.6em;padding:0 1em 1.2em;flex-shrink:0;border-top:.08em solid #ececec;}
.hp-wa .hp-input{background:#f7f7f7;}
.hp-circle{width:1.9em;height:1.9em;border-radius:50% !important;border:.12em solid #111;display:flex;align-items:center;justify-content:center;font-size:.95em;line-height:1;flex-shrink:0;}
.hp-field{flex:1;height:2.5em;display:flex;align-items:center;padding:0 .9em;border:.08em solid #dcdcdc;border-radius:1.25em !important;background:#fff;color:#6b6b6b;font-size:.95em;}
.hp-mic{width:2.5em;height:2.5em;border-radius:50% !important;background:#00a884;color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.hp-mic svg{width:1.3em;height:1.3em;}
.hp-call{align-items:center;background:#f5f5f7;}
.hp-call .hp-status{align-self:stretch;}
.hp-call-top{display:flex;flex-direction:column;align-items:center;gap:.35em;margin-top:2.2em;}
.hp-av-lg{width:5.4em;height:5.4em;font-size:1.4em;margin-bottom:.4em;}
.hp-call-top b{font-size:1.5em;font-weight:600;letter-spacing:-.01em;}
.hp-call-top small{font-size:.95em;color:#636366;}
.hp-call-grid{display:grid;grid-template-columns:repeat(3,4.4em);gap:1.3em 1.5em;margin-top:2.8em;}
.hp-call-grid span{width:4.4em;height:4.4em;border-radius:50% !important;background:#e3e3e8;color:#1c1c1e;display:flex;align-items:center;justify-content:center;}
.hp-call-grid span.on{background:#1c1c1e;color:#fff;}
.hp-call-grid svg{width:1.8em;height:1.8em;}
.hp-end{width:4.4em;height:4.4em;border-radius:50% !important;background:#ff3b30;color:#fff;display:flex;align-items:center;justify-content:center;margin-top:2.4em;}
.hp-end svg{width:2em;height:2em;}
.hp-home{position:absolute;bottom:.55em;left:50%;transform:translateX(-50%);width:8.5em;height:.32em;background:#111;border-radius:.2em !important;}
.lado .tabs{display:none}
.hp-cap{margin-top:22px;text-align:center;font-size:14px;color:var(--ink);font-weight:600}
.hp-cap a{color:var(--ink);font-weight:800}
.msg{margin:0 0 9px;padding:10px 13px;border-radius:14px;font-size:15px;line-height:1.4;max-width:88%;font-weight:600}
.msg.in{background:var(--gris);border-bottom-left-radius:4px}
.msg.out{background:var(--ink);color:var(--blanco);margin-left:auto;border-bottom-right-radius:4px}
.llamada{text-align:center;padding:6px 0 4px}
.llamada .av{width:72px;height:72px;margin:0 auto 8px;border-radius:50%;background:var(--ink);color:var(--am);display:grid;place-items:center;font-family:var(--cartel);font-size:28px}
.llamada small{display:block;color:var(--suave)}
.llamada .dice{margin:12px auto 0;max-width:32ch;background:var(--gris);border-radius:14px;padding:10px 14px;font-size:15px}
.llamada .colgar{width:56px;height:56px;margin:14px auto 0;border-radius:50%;background:var(--rojo);color:var(--blanco);display:grid;place-items:center;font-size:24px}
.llamada .colgar .ico{transform:rotate(135deg)}
.horario-nota{border-top:2px solid var(--ink);padding-top:12px}
.nota small{display:block;margin-top:10px;font-size:13px;color:var(--suave);font-weight:600}
.nota small a{color:var(--ink);font-weight:800}

/* cinta que corre */
.cinta{background:var(--ink);color:var(--am);font-family:var(--cartel);font-size:clamp(22px,3vw,34px);text-transform:uppercase;white-space:nowrap;overflow:hidden;padding:12px 0;transform:rotate(-1.5deg);margin:0 -20px}
.cinta span{display:inline-block;padding-left:100%;animation:correr 26s linear infinite}
@keyframes correr{to{transform:translateX(-100%)}}
.cinta-wrap{position:relative}
.cinta:hover span,.cinta-wrap.quieta .cinta span{animation-play-state:paused}
.pausa{position:absolute;right:14px;top:50%;z-index:2;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;border:3px solid var(--ink);background:var(--am);color:var(--ink);display:grid;place-items:center;cursor:pointer;font-size:18px}
.pausa .ico{stroke-width:2.6}

/* rubros */
.rubros{margin-top:34px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.rubro{display:flex;align-items:center;gap:12px;min-height:76px;background:var(--blanco);border:3px solid var(--ink);border-radius:10px;padding:14px 16px;text-decoration:none;font:800 18px/1.15 var(--texto);transition:transform 120ms ease,background 120ms ease}
.rubro:nth-child(odd){transform:rotate(-.8deg)}.rubro:nth-child(even){transform:rotate(.7deg)}
.rubro:hover{background:var(--ink);color:var(--am);transform:rotate(-2deg) scale(1.03)}
.rubro .ico{font-size:28px;color:var(--rojo)}
.rubro:hover .ico{color:var(--am)}
.wa{margin-top:28px;font-size:17px}

/* pasos/papeles con borde rasgado */
.papeles{list-style:none;margin:40px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px}
.papel{position:relative;background:var(--blanco);border:3px solid var(--ink);padding:30px 22px 24px;border-radius:4px}
.papel:nth-child(1){transform:rotate(-1.2deg)}.papel:nth-child(2){transform:rotate(.8deg)}.papel:nth-child(3){transform:rotate(-.6deg)}
.papel::after{content:"";position:absolute;left:0;right:0;bottom:-10px;height:10px;background:radial-gradient(circle at 6px 0,transparent 6px,var(--blanco) 6.5px) 0 0/12px 10px repeat-x}
.papel .n{position:absolute;top:-24px;right:16px;width:54px;height:54px;border-radius:50%;background:var(--rojo);color:var(--blanco);display:grid;place-items:center;border:3px solid var(--ink);font-size:24px}
.papel h3{font-family:var(--cartel);font-size:28px;text-transform:uppercase;line-height:1;margin:0 0 10px}
.papel p{font-size:16px}

/* banda negra: canales y horario */
.negra{background:var(--ink);color:var(--blanco)}
.negra h2{color:var(--blanco)}
.negra h2 .red-am{color:var(--am)}
.negra .lead{color:var(--suave-osc)}
.dos{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(28px,5vw,64px);align-items:center}
.canales{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
.canales span{display:inline-flex;align-items:center;gap:8px;background:var(--am);color:var(--ink);border-radius:999px;padding:9px 16px;font-weight:800;font-size:16px}
.negra .nota{color:var(--ink);box-shadow:10px 10px 0 var(--rojo)}
.nota.horario{padding:26px 26px 22px}
.nota.horario h3{margin:0 0 8px}
.horario dl{margin:0}.horario dt,.horario dd{margin:0}
.horario .h{display:grid;grid-template-columns:minmax(0,1fr) 132px;gap:16px;align-items:center;min-height:52px;padding:8px 0;border-top:2px dashed var(--linea);font-size:17px}
.horario .h:first-of-type{border-top:0}
.pill{font-weight:800;font-size:14px;padding:5px 12px;border-radius:999px;border:2px solid var(--ink);text-align:center}
.pill.eq{background:var(--blanco)}.pill.ia{background:var(--am)}
.negra .btns .btn{border-color:var(--am)}

/* precios */
.planes{margin-top:44px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px;align-items:start}
.plan{position:relative;background:var(--blanco);border:3px solid var(--ink);border-radius:6px;padding:28px 24px 24px;display:flex;flex-direction:column}
.plan:nth-child(1){transform:rotate(-1deg)}.plan:nth-child(3){transform:rotate(.9deg)}
.plan.dest{background:var(--ink);color:var(--blanco);box-shadow:10px 10px 0 var(--rojo);transform:rotate(-.4deg)}
.plan h3{font-family:var(--cartel);font-size:40px;text-transform:uppercase;line-height:1}
.plan .desc{margin-top:6px;font-size:14px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--suave)}
.plan.dest .desc{color:var(--suave-osc)}
.plan .precio{margin-top:18px;font-family:var(--cartel);font-size:clamp(50px,5vw,64px);line-height:1;font-variant-numeric:tabular-nums}
.plan.dest .precio{color:var(--am)}
.plan .iva{font-size:15px;font-weight:800}
.plan .mes{margin-top:8px;display:inline-block;align-self:flex-start;background:var(--am);color:var(--ink);padding:3px 10px;font-weight:800;font-size:16px;transform:rotate(-1.5deg)}
.plan details{margin-top:16px;border-top:3px solid currentColor}
.plan summary{list-style:none;cursor:pointer;min-height:50px;display:flex;align-items:center;justify-content:space-between;font-weight:800}
.plan summary::-webkit-details-marker{display:none}
.plan summary .ico,.faq summary .ico,.comparar summary .ico{transition:transform .2s;font-size:22px}
details[open]>summary .ico{transform:rotate(180deg)}
.plan ul{list-style:none;padding:0;margin:0 0 6px;display:grid;gap:8px;font-size:15.5px;line-height:1.4}
.plan li{display:grid;grid-template-columns:22px minmax(0,1fr);gap:6px}
.plan li .ico{color:var(--rojo);margin-top:2px;font-size:18px;stroke-width:3}
.plan.dest li .ico{color:var(--am)}
.plan .btn{margin-top:16px;width:100%}
.plan.dest .btn{border-color:var(--am)}
.plan .tip{position:absolute;top:-34px;right:10px;transform:rotate(5deg)}
.pie-precios{margin-top:34px;text-align:center;font-size:17px}
.comparar{margin-top:36px;background:var(--blanco);border:3px solid var(--ink);border-radius:6px}
.comparar summary{list-style:none;cursor:pointer;min-height:60px;display:flex;align-items:center;justify-content:space-between;padding:6px 20px;font-family:var(--cartel);font-size:26px;text-transform:uppercase}
.comparar summary::-webkit-details-marker{display:none}
.scroll{overflow-x:auto;padding:0 12px 16px}
table{width:100%;border-collapse:collapse;font-size:15px;min-width:600px}
th,td{padding:12px 10px;border-top:2px solid var(--ink);text-align:center}
th[scope=row]{text-align:left}
thead th{font-family:var(--cartel);font-size:22px;font-weight:400;text-transform:uppercase;border-top:0}
td.v{font-family:var(--cartel);font-size:20px;font-variant-numeric:tabular-nums}
.col-dest{background:var(--am)}
.extra{margin-top:56px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:20px 40px;align-items:center;background:var(--rojo);color:var(--blanco);border:3px solid var(--ink);border-radius:6px;padding:30px clamp(22px,4vw,44px);box-shadow:10px 10px 0 var(--ink);transform:rotate(-.6deg)}
.extra h3{font-family:var(--cartel);font-size:clamp(30px,3.4vw,44px);text-transform:uppercase;line-height:1}
.extra ul{display:flex;flex-wrap:wrap;gap:6px 18px;list-style:none;padding:0;margin:14px 0 0;font-weight:800;font-size:15px}
.extra .precio{font-family:var(--cartel);font-size:58px;line-height:1}
.extra .iva{font-size:14px;font-weight:800;margin:4px 0 12px}
.extra-nota{margin-top:22px;text-align:center;font-size:16px}

/* preguntas */
.faq{margin-top:36px}
.faq details{border-top:2px dashed var(--linea)}
.faq details:first-of-type{border-top:0}
.faq summary{list-style:none;cursor:pointer;min-height:58px;display:flex;align-items:center;justify-content:space-between;gap:16px;font:800 19px/1.3 var(--texto);padding:8px 0}
.faq summary::-webkit-details-marker{display:none}
.faq summary .ico{color:var(--rojo)}
.faq details p{padding:0 0 18px;max-width:66ch;font-size:17px}

/* contacto */
.contacto{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:40px;align-items:center}
.contacto .tarjetas{display:grid;gap:22px}
.tarjeta{display:flex;gap:16px;align-items:flex-start;background:var(--blanco);border:3px solid var(--ink);border-radius:6px;padding:22px;text-decoration:none;transition:transform 120ms ease}
.tarjeta:nth-child(1){transform:rotate(1deg)}.tarjeta:nth-child(2){transform:rotate(-1deg)}
.tarjeta:hover{transform:rotate(0) scale(1.02)}
.tarjeta .circ{width:52px;height:52px;border-radius:50%;background:var(--rojo);color:var(--blanco);border:3px solid var(--ink);display:grid;place-items:center;font-size:24px;flex:none}
.tarjeta strong{display:block;font-family:var(--cartel);font-size:26px;text-transform:uppercase;line-height:1.05}
.tarjeta span{font-size:16px}

/* chat flotante */
.flotante{position:fixed;right:16px;bottom:16px;z-index:50;display:flex;gap:10px;align-items:center}
.flotante .m-cta{display:none!important;min-height:56px;padding:0 18px;font-size:15px}
#atp-chat-btn{width:56px;height:56px;border-radius:50%;border:3px solid var(--ink);background:var(--rojo);color:var(--blanco);display:grid;place-items:center;cursor:pointer;box-shadow:4px 4px 0 var(--ink)}
#atp-chat-btn .ico{font-size:26px}
#atp-chat-panel{position:fixed;right:16px;bottom:86px;z-index:60;width:min(370px,calc(100vw - 32px));background:var(--blanco);border:3px solid var(--ink);border-radius:6px;box-shadow:10px 10px 0 var(--ink);display:none;flex-direction:column;overflow:hidden;overscroll-behavior:contain}
#atp-chat-panel.open{display:flex}
#atp-chat-header{display:flex;align-items:center;justify-content:space-between;background:var(--ink);color:var(--blanco);padding:10px 10px 10px 18px}
#atp-chat-title{font-family:var(--cartel);font-size:24px;text-transform:uppercase;color:var(--am);font-weight:400}
#atp-chat-subtitle{display:block;font-size:13px;color:var(--suave-osc)}
#atp-chat-close{width:44px;height:44px;border:0;background:transparent;color:var(--blanco);display:grid;place-items:center;cursor:pointer}
#atp-chat-close .ico{font-size:22px}
.atp-canales{padding:16px;display:flex;flex-direction:column;gap:10px}
.atp-canales .msg{max-width:94%}
.canal-opciones{display:grid;gap:10px}
.canal{display:flex;align-items:center;gap:14px;min-height:60px;padding:10px 16px;border:3px solid var(--ink);border-radius:12px;text-decoration:none;font:800 17px/1.15 var(--texto);background:var(--blanco);color:var(--ink);transition:transform 120ms ease}
.canal:hover{transform:rotate(-1deg) scale(1.02)}
.canal .ico{font-size:26px;flex:none}
.canal small{display:block;font-weight:600;font-size:13px;color:var(--suave)}
.canal.c-wa .ico{color:#128C4A}.canal.c-fb .ico{color:#1565D8}.canal.c-ig .ico{color:#C1357B}
button.canal{width:100%;text-align:left;cursor:pointer}
.canal.web{background:var(--ink);color:var(--blanco)}.canal.web small{color:var(--suave-osc)}.canal.web .ico{color:var(--am)}
.canal-nota{font-size:13px;color:var(--suave);font-weight:600}

/* chat real (mismo script de siempre): primero se elige el canal */
#atp-chat-title{display:block;line-height:1}
#atp-chat-close{margin-left:auto;width:44px;height:44px;}
#atp-chat-panel.elige #atp-chat-messages,#atp-chat-panel.elige #atp-chat-input-wrap,#atp-chat-panel.elige .volver{display:none}
#atp-chat-panel:not(.elige) .atp-canales{display:none}
#atp-chat-panel .volver{margin:10px 16px 0;align-self:flex-start;display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 8px;border:0;background:none;font:800 15px var(--texto);color:var(--ink);cursor:pointer;text-decoration:underline;text-underline-offset:3px}
#atp-chat-panel .volver .ico{transform:rotate(90deg)}
#atp-chat-messages{display:flex;flex-direction:column;gap:8px;padding:14px 16px;max-height:min(46vh,380px);min-height:180px;overflow-y:auto;overscroll-behavior:contain}
.atp-msg{max-width:88%;padding:10px 13px;border-radius:14px;font-size:15px;line-height:1.4;font-weight:600;white-space:pre-wrap;overflow-wrap:anywhere}
.atp-msg.bot,.atp-msg.bot-typing{align-self:flex-start;background:var(--gris);border-bottom-left-radius:4px}
.atp-msg.bot-typing{color:var(--suave);font-style:italic}
.atp-msg.user{align-self:flex-end;background:var(--ink);color:var(--blanco);border-bottom-right-radius:4px}
.atp-msg.human{align-self:flex-start;background:var(--am);border:2px solid var(--ink);border-bottom-left-radius:4px}
.atp-msg.atp-system{align-self:center;max-width:100%;background:none;padding:2px;font-size:13px;color:var(--suave);text-align:center}
.atp-retry{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:8px}
.atp-retry button{min-height:44px;padding:0 14px;border:2px solid var(--ink);border-radius:999px;background:var(--am);font:800 15px var(--texto);cursor:pointer;color:var(--ink)}
.atp-retry a{font-weight:800;text-decoration:underline;text-underline-offset:3px}
#atp-chat-input-wrap{padding:0 16px 16px}
#atp-chat-input-row{display:flex;gap:8px;align-items:center}
#atp-chat-input{flex:1;min-height:52px;padding:12px 14px;border:3px solid var(--ink);border-radius:12px;background:#fff;color:var(--ink);font:600 16px/1.4 var(--texto)}
#atp-chat-input:focus-visible{outline:3px solid var(--rojo);outline-offset:2px}
#atp-chat-send{width:52px;height:52px;flex:none;border-radius:12px;border:3px solid var(--ink);background:var(--rojo);color:var(--blanco);display:grid;place-items:center;cursor:pointer;font-size:22px}
#atp-chat-send[disabled]{opacity:.55;cursor:progress}
@keyframes attnPulse{0%{box-shadow:4px 4px 0 var(--ink),0 0 0 0 color-mix(in srgb,var(--rojo) 55%,transparent)}70%{box-shadow:4px 4px 0 var(--ink),0 0 0 14px transparent}100%{box-shadow:4px 4px 0 var(--ink),0 0 0 0 transparent}}
#atp-chat-btn.attn{animation:attnPulse 1.6s ease 2}
h2{font-size:clamp(40px,6vw,76px)}
@media (max-width:900px){
  .hero{grid-template-columns:1fr;padding-bottom:48px}
  .lado{margin-top:40px;margin-right:0}
  .rubros{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
  .papeles{grid-template-columns:1fr;gap:34px}
  .dos,.contacto{grid-template-columns:1fr}
  .planes{grid-template-columns:1fr;max-width:480px;margin-left:auto;margin-right:auto;gap:30px}
  .extra{grid-template-columns:1fr}
}
@media (max-width:640px){
  .hero h1{font-size:clamp(50px,15vw,72px)}
  .lado .tabs{display:flex;justify-content:center;flex-wrap:nowrap;gap:6px;margin-bottom:22px}
  .lado .tabs button{padding:6px 10px;font-size:14px;white-space:nowrap}
  .hp-stage{font-size:calc(100cqw / 32)}
  .hp-phone,.hp-phone.hp-main{width:22em}
  .hp-phone .hp-screen{height:46em}
  .hp-phone:not(.is-active){display:none}
  .hero .btns .btn:not(.solid){display:none}
  .rubro{font-size:16px;min-height:66px;padding:12px}
  .rubro .ico{font-size:24px}
  body.m-cta-on .flotante .m-cta{display:inline-flex!important;flex:none}
}
@media (prefers-reduced-motion:reduce){.cinta span{animation:none;padding-left:20px}}
.mano-contacto{margin-top:14px}
</style>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"Atiéndeme la Pyme","alternateName":["Atiendeme la Pyme","atiendemelapyme.cl"],"url":"https://atiendemelapyme.cl/"}</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Atiéndeme la Pyme","legalName":"HIGH LIFE SpA","url":"https://atiendemelapyme.cl/","sameAs":["https://instagram.com/atiendemelapyme"],"email":"hola@atiendemelapyme.cl","description":"Agentes de inteligencia artificial que automatizan ventas, atención al cliente y agendamiento de citas para pequeñas y medianas empresas en Chile, vía WhatsApp, Instagram y Facebook.","areaServed":"CL","address":{"@type":"PostalAddress","addressLocality":"Santiago","addressCountry":"CL"}}</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Service","serviceType":"Chatbot de inteligencia artificial para atención al cliente y ventas","provider":{"@type":"Organization","name":"Atiéndeme la Pyme","url":"https://atiendemelapyme.cl/"},"areaServed":"CL","description":"Agentes de IA que responden WhatsApp, Instagram y sitio web, califican leads y agendan citas para pymes en Chile.","offers":[{"@type":"Offer","name":"Plan Básico","price":"{{basico.unico_n}}","priceCurrency":"CLP","priceSpecification":[{"@type":"UnitPriceSpecification","name":"Pago único de implementación","price":"{{basico.unico_n}}","priceCurrency":"CLP","valueAddedTaxIncluded":false},{"@type":"UnitPriceSpecification","name":"Mensualidad","price":"{{basico.mes_n}}","priceCurrency":"CLP","unitCode":"MON","valueAddedTaxIncluded":false}],"description":"Chatbot IA en tu sitio web, 30 días de soporte. Pago único de implementación {{basico.unico}} CLP + {{basico.mes}} CLP/mes, + IVA.","url":"https://atiendemelapyme.cl/#precios"},{"@type":"Offer","name":"Plan Recomendado","price":"{{recomendado.unico_n}}","priceCurrency":"CLP","priceSpecification":[{"@type":"UnitPriceSpecification","name":"Pago único de implementación","price":"{{recomendado.unico_n}}","priceCurrency":"CLP","valueAddedTaxIncluded":false},{"@type":"UnitPriceSpecification","name":"Mensualidad","price":"{{recomendado.mes_n}}","priceCurrency":"CLP","unitCode":"MON","valueAddedTaxIncluded":false}],"description":"Chatbot en sitio web, WhatsApp e Instagram, con agenda automática. Pago único de implementación {{recomendado.unico}} CLP + {{recomendado.mes}} CLP/mes, + IVA.","url":"https://atiendemelapyme.cl/#precios"},{"@type":"Offer","name":"Plan Experto","price":"{{experto.unico_n}}","priceCurrency":"CLP","priceSpecification":[{"@type":"UnitPriceSpecification","name":"Pago único de implementación","price":"{{experto.unico_n}}","priceCurrency":"CLP","valueAddedTaxIncluded":false},{"@type":"UnitPriceSpecification","name":"Mensualidad","price":"{{experto.mes_n}}","priceCurrency":"CLP","unitCode":"MON","valueAddedTaxIncluded":false}],"description":"Sitio web, WhatsApp, Instagram y Facebook, con agenda automática; voicebot para llamadas a pedido. Pago único de implementación {{experto.unico}} CLP + {{experto.mes}} CLP/mes, + IVA.","url":"https://atiendemelapyme.cl/#precios"}]}</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"¿Necesito conocimientos técnicos?","acceptedAnswer":{"@type":"Answer","text":"No. Nosotros hacemos toda la configuración técnica. Tú solo nos das información sobre tu negocio."}},{"@type":"Question","name":"¿Cuánto tarda la implementación?","acceptedAnswer":{"@type":"Answer","text":"Entre 1 y 3 semanas según el plan, desde que contratas hasta que está 100% operativo."}},{"@type":"Question","name":"¿Funciona con mi calendario actual?","acceptedAnswer":{"@type":"Answer","text":"Sí, si usas Google Calendar: el asistente agenda directo ahí. AgendaPro lo integramos a pedido, y si usas otro sistema lo revisamos en la llamada."}},{"@type":"Question","name":"¿Puedo cancelar cuando quiera?","acceptedAnswer":{"@type":"Answer","text":"Sí. Sin penalizaciones, sin contratos largos. Cancela cuando quieras."}},{"@type":"Question","name":"¿Hay costos adicionales?","acceptedAnswer":{"@type":"Answer","text":"Los precios que ves aquí (+ IVA) son los que pagas a Atiéndeme la Pyme. Si usas WhatsApp, Meta cobra aparte los mensajes que envía el asistente cuando superas los 1.000 mensajes de servicio gratuitos al mes por número; ese cobro lo hace Meta directamente a tu cuenta de WhatsApp Business. Te lo explicamos antes de contratar."}},{"@type":"Question","name":"¿Qué pasa con los datos de mis clientes?","acceptedAnswer":{"@type":"Answer","text":"Tratamos tus datos según nuestra Política de Privacidad, que explica qué guardamos, para qué y cómo pedir su eliminación."}}]}</script>
<!-- Google tag (gtag.js): cola de eventos; el script se carga con consentimiento -->
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-V709QK49JE');
// gtag.js y Clarity se cargan solo con consentimiento: ver CONSENT_SNIPPET.
</script>
</head>
<body>
${siteHeader({ home: true })}
<main id="contenido" tabindex="-1">
<div class="in" id="inicio">
  <div class="hero">
    <div>
      <span class="kicker">Chatbot con IA para pymes en Chile</span>
      <h1><span>Tu equipo </span><span>se fue a casa. </span><span class="red">Tu IA, <span class="box">no.</span></span></h1>
      <p class="sub">Las consultas que llegan de noche o el fin de semana ya no quedan esperando: tu asistente de IA las responde y agenda la hora en tu calendario. <b>Tú ves cada conversación en tu panel</b> y puedes tomarla cuando quieras.</p>
      <div class="btns">
        <a class="btn solid" href="/demo" data-cta="hero_probar_demo">Probar demo gratis</a>
        <a class="btn" href="https://wa.me/56922053594?text=Hola%20Dominga%2C%20quiero%20probar%20c%C3%B3mo%20atiendes" data-cta="hero_probar_whatsapp" target="_blank" rel="noopener">Pruébala en WhatsApp</a>
      </div>
      <p class="alt">¿Prefieres verlo con tu caso? <a href="#contacto" data-cta="hero_agendar_demo">Agenda una llamada de 20 minutos</a>, sin costo.</p>
    </div>
    <div class="lado">
      <div class="hp-wrap">
        <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
          <symbol id="hp-sys" viewBox="0 0 64 14"><rect x="0" y="9" width="3" height="4" rx=".8"/><rect x="5" y="6.5" width="3" height="6.5" rx=".8"/><rect x="10" y="4" width="3" height="9" rx=".8"/><rect x="15" y="1.5" width="3" height="11.5" rx=".8"/><path d="M31 13.2l2.6-2.9a3.6 3.6 0 00-5.2 0zM25.3 7.3l1.7 1.8a5.8 5.8 0 018 0l1.7-1.8a8.3 8.3 0 00-11.4 0zM22.4 4.3l1.7 1.8a9.9 9.9 0 0113.8 0l1.7-1.8a12.4 12.4 0 00-17.2 0z"/><rect x="43.5" y="2" width="17" height="10" rx="3" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".45"/><rect x="45.3" y="3.8" width="13.4" height="6.4" rx="1.6"/><path d="M62 5.5v3a1.6 1.6 0 000-3z" opacity=".45"/></symbol>
          <symbol id="hp-ticks" viewBox="0 0 18 11"><path d="M1 6l3.2 3.2L11 2.4M8 8.6l.6.6L15.4 2.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
        </svg>
        <div class="tabs" role="group" aria-label="Elegir canal del ejemplo">
          <button type="button" data-hp="0" aria-pressed="false"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /> <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /> <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg> Instagram</button>
          <button type="button" data-hp="1" aria-pressed="true"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg> WhatsApp</button>
          <button type="button" data-hp="2" aria-pressed="false"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg> Llamada</button>
        </div>
        <div class="hp-stage" role="img" aria-label="Ejemplo de un centro médico atendido por su asistente de IA en tres canales: responde y agenda por Instagram, por WhatsApp y en una llamada telefónica (voicebot del Plan Experto).">

          <div class="hp-phone" data-hp="0" aria-hidden="true"><div class="hp-screen">
            <div class="hp-island"></div>
            <div class="hp-status"><span>9:41</span><svg class="hp-sys"><use href="#hp-sys"/></svg></div>
            <div class="hp-head hp-ig-head"><span class="hp-av hp-av-ig">+</span><span class="hp-who"><b>centromedico.andes</b><small>Activo hace 5 min</small></span></div>
            <div class="hp-body hp-ig-body">
              <div class="hp-msg in">Vi el post de chequeos 👀 ¿hacen control general?</div>
              <div class="hp-msg out">Hola, soy la asistente de IA del centro 😊 Sí: presión, glicemia y médico general, desde $25.000. ¿Te agendo?</div>
              <div class="hp-msg in">Sí, el sábado si se puede 🙏</div>
              <div class="hp-msg out">Perfecto ✓ Sábado 10:00 confirmado</div>
            </div>
            <div class="hp-input"><span class="hp-circle">+</span><span class="hp-field">Mensaje...</span></div>
            <div class="hp-home"></div>
          </div></div>

          <div class="hp-phone hp-main is-active" data-hp="1" aria-hidden="true"><div class="hp-screen hp-wa">
            <div class="hp-island"></div>
            <div class="hp-status"><span>9:41</span><svg class="hp-sys"><use href="#hp-sys"/></svg></div>
            <div class="hp-head hp-wa-head"><svg class="hp-ico" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span class="hp-av">+</span><span class="hp-who"><b>Centro Médico</b><small>en línea</small></span><svg class="hp-ico" viewBox="0 0 24 24"><path d="M5 3.5h3.5l1.8 4.6-2.3 1.5a11 11 0 006.4 6.4l1.5-2.3 4.6 1.8V19a2 2 0 01-2 2A17.5 17.5 0 013 5.5a2 2 0 012-2z"/></svg></div>
            <div class="hp-body hp-wa-body">
              <div class="hp-msg in">Hola, ¿tienen hora con médico general esta semana?<i>10:19</i></div>
              <div class="hp-msg out">Hola, soy la asistente de IA del centro 😊 Hay hora jueves 11:00 o viernes 16:30. ¿Cuál prefieres?<i>10:20 <svg><use href="#hp-ticks"/></svg></i></div>
              <div class="hp-msg in">El jueves a las 11 porfa 👍<i>10:20</i></div>
              <div class="hp-msg out">Listo ✓ Quedó agendado el jueves 11:00 con el Dr. Rojas 📅<i>10:21 <svg><use href="#hp-ticks"/></svg></i></div>
            </div>
            <div class="hp-input"><span class="hp-circle">+</span><span class="hp-field">Mensaje</span><span class="hp-mic"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/></svg></span></div>
            <div class="hp-home"></div>
          </div></div>

          <div class="hp-phone" data-hp="2" aria-hidden="true"><div class="hp-screen hp-call">
            <div class="hp-island"></div>
            <div class="hp-status"><span>9:41</span><svg class="hp-sys"><use href="#hp-sys"/></svg></div>
            <div class="hp-call-top"><span class="hp-av hp-av-lg">+</span><b>Centro Médico</b><small>llamada · 03:45</small></div>
            <div class="hp-call-grid">
              <span><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21M4 4l16 16"/></svg></span>
              <span class="on"><svg viewBox="0 0 24 24" class="fill"><circle cx="6" cy="5" r="1.7"/><circle cx="12" cy="5" r="1.7"/><circle cx="18" cy="5" r="1.7"/><circle cx="6" cy="11" r="1.7"/><circle cx="12" cy="11" r="1.7"/><circle cx="18" cy="11" r="1.7"/><circle cx="6" cy="17" r="1.7"/><circle cx="12" cy="17" r="1.7"/><circle cx="18" cy="17" r="1.7"/><circle cx="12" cy="22" r="1.7"/></svg></span>
              <span><svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9a4.5 4.5 0 010 6M18.5 6.5a8 8 0 010 11"/></svg></span>
              <span><svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="3.5"/><path d="M3.5 20a6.5 6.5 0 0113 0M19 8v6M16 11h6"/></svg></span>
              <span><svg viewBox="0 0 24 24"><rect x="2" y="6.5" width="13" height="11" rx="2.5"/><path d="M15 10.5l6-3.5v10l-6-3.5"/></svg></span>
              <span><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0115 0"/></svg></span>
            </div>
            <span class="hp-end"><svg viewBox="0 0 24 24"><path d="M3 13.5c5-4.5 13-4.5 18 0l-2.2 2.6-3.3-1.4v-2.5a11 11 0 00-7 0v2.5l-3.3 1.4z" class="fill"/></svg></span>
            <div class="hp-home"></div>
          </div></div>

        </div>
        <p class="hp-cap">Simulación de ejemplo, no son clientes reales. <a href="/demo?rubro=medico" data-cta="hero_visual_demo">Chatea tú con un negocio de ejemplo</a></p>
      </div>
    </div>
  </div>
</div>

<div class="cinta-wrap"><button type="button" class="pausa" aria-pressed="false" aria-label="Pausar la cinta en movimiento"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="14" y="4" width="4" height="16" rx="1" /> <rect x="6" y="4" width="4" height="16" rx="1" /></svg></button><div class="cinta" aria-hidden="true"><span>Responde · Agenda · Te avisa · WhatsApp · Instagram · Facebook · Tu web · Responde · Agenda · Te avisa · WhatsApp · Instagram · Facebook · Tu web ·</span></div></div>

<section id="probar" aria-labelledby="t-probar">
  <div class="in">
    <h2 id="t-probar">Prueba un negocio <span class="red">como el tuyo</span></h2>
    <p class="lead">Elige tu rubro y escríbele como si fueras su cliente: pregunta precios, horarios o pide una hora. Es un negocio de ejemplo, sin registro y gratis.</p>
    <div class="rubros"><a class="rubro" href="/demo?rubro=peluqueria" data-cta="home_demo_peluqueria"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="3" /> <path d="M8.12 8.12 12 12" /> <path d="M20 4 8.12 15.88" /> <circle cx="6" cy="18" r="3" /> <path d="M14.8 14.8 20 20" /></svg>Peluquería</a><a class="rubro" href="/demo?rubro=dental" data-cta="home_demo_dental"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /> <path d="M8 14s1.5 2 4 2 4-2 4-2" /> <line x1="9" x2="9.01" y1="9" y2="9" /> <line x1="15" x2="15.01" y1="9" y2="9" /></svg>Clínica dental</a><a class="rubro" href="/demo?rubro=medico" data-cta="home_demo_medico"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 2v2" /> <path d="M5 2v2" /> <path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1" /> <path d="M8 15a6 6 0 0 0 12 0v-3" /> <circle cx="20" cy="10" r="2" /></svg>Centro médico</a><a class="rubro" href="/demo?rubro=estetica" data-cta="home_demo_estetica"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" /> <path d="M20 3v4" /> <path d="M22 5h-4" /> <path d="M4 17v2" /> <path d="M5 18H3" /></svg>Centro estético</a><a class="rubro" href="/demo?rubro=veterinaria" data-cta="home_demo_veterinaria"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="4" r="2" /> <circle cx="18" cy="8" r="2" /> <circle cx="20" cy="16" r="2" /> <path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z" /></svg>Veterinaria</a><a class="rubro" href="/demo?rubro=kine" data-cta="home_demo_kine"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1" /> <path d="m9 20 3-6 3 6" /> <path d="m6 8 6 2 6-2" /> <path d="M12 10v4" /></svg>Kinesiología</a><a class="rubro" href="/demo?rubro=psicologo" data-cta="home_demo_psicologo"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" /> <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" /> <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" /> <path d="M17.599 6.5a3 3 0 0 0 .399-1.375" /> <path d="M6.003 5.125A3 3 0 0 0 6.401 6.5" /> <path d="M3.477 10.896a4 4 0 0 1 .585-.396" /> <path d="M19.938 10.5a4 4 0 0 1 .585.396" /> <path d="M6 18a4 4 0 0 1-1.967-.516" /> <path d="M19.967 17.484A4 4 0 0 1 18 18" /></svg>Psicología</a><a class="rubro" href="/demo?rubro=spa" data-cta="home_demo_spa"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1" /> <circle cx="12" cy="8" r="2" /> <path d="M12 10v12" /> <path d="M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z" /> <path d="M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z" /></svg>Spa y masajes</a></div>
    <p class="wa">¿Lo prefieres en WhatsApp? Escribe <b>demo</b> y tu rubro a <a class="link" href="https://wa.me/56922053594?text=Quiero%20probar%20una%20demo" data-cta="home_demo_whatsapp" target="_blank" rel="noopener">nuestro WhatsApp</a>, por ejemplo “demo peluquería”.</p>
  </div>
</section>

<section id="solucion" aria-labelledby="t-sol">
  <div class="in">
    <h2 id="t-sol">Responde, agenda<br>y te avisa <span class="red">cuando te necesitan</span></h2>
    <ul class="papeles">
      <li class="papel"><span class="n"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg></span><h3>Respuestas con tu información</h3><p>Contesta precios, horarios y servicios con los datos reales de tu negocio, y anota el contacto de quien escribe.</p></li>
      <li class="papel"><span class="n"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /> <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /> <path d="M4 2C2.8 3.7 2 5.7 2 8" /> <path d="M22 8c0-2.3-.8-4.3-2-6" /></svg></span><h3>Te avisa cuando piden a una persona</h3><p>Si alguien pide hablar con una persona, te llega un aviso con la conversación completa para que la retomes sin perder el hilo.</p></li>
      <li class="papel"><span class="n"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2v4" /> <path d="M16 2v4" /> <rect width="18" height="18" x="3" y="4" rx="2" /> <path d="M3 10h18" /> <path d="m9 16 2 2 4-4" /></svg></span><h3>Calendario integrado</h3><p>Agenda directo en tu Google Calendar, solo en horas que tu calendario confirma libres.</p></li>
    </ul>
  </div>
</section>

<section id="canales" class="negra" aria-labelledby="t-can">
  <div class="in dos">
    <div>
      <h2 id="t-can">De la consulta a la cita, <span class="red-am">sin mover un dedo.</span></h2>
      <p class="lead">Un mismo asistente atiende tu sitio web, WhatsApp, Instagram y Facebook. Responde en segundos y con el tono de tu marca, esté donde esté tu cliente.</p>
      <div class="canales"><span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /> <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /> <path d="M2 12h20" /></svg> Sitio web</span><span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg> WhatsApp</span><span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /> <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /> <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg> Instagram</span><span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg> Facebook</span></div>
    </div>
    <div class="nota horario">
      <h3>En horario, junto a tu equipo. Fuera de horario, por su cuenta.</h3>
      <dl>
        <div class="h"><dt>Lunes a viernes, 09:00 a 18:00</dt><dd class="pill eq">Tu equipo + IA</dd></div>
        <div class="h"><dt>Lunes a viernes, 18:00 a 09:00</dt><dd class="pill ia">IA</dd></div>
        <div class="h"><dt>Sábado, domingo y feriados</dt><dd class="pill ia">IA</dd></div>
      </dl>
      <small class="horario-nota">En horario de oficina, tu equipo puede tomar cualquier conversación desde el panel. De noche y el fin de semana, tu asistente sigue respondiendo y agendando.</small>
    </div>
  </div>
</section>

<section id="precios" aria-labelledby="t-pre">
  <div class="in">
    <h2 id="t-pre">Precios <span class="red">a la vista</span></h2>
    <p class="lead">El <b>pago único</b> se paga al contratar, en 1 o 2 cuotas, y después solo la mensualidad mientras uses el servicio. Precios en pesos chilenos, <b>+ IVA</b>. Sin contratos largos. Si usas WhatsApp, Meta cobra aparte los mensajes sobre 1.000 al mes por número (lo explicamos en las preguntas).</p>
    <div class="planes"><article class="plan"><h3 class="plan-tag"><b class="plan-name">Básico</b></h3><p class="desc">Chatbot web IA básico</p><p class="precio">{{basico.unico}}</p><p class="iva">pago único + IVA</p><p class="mes">+ {{basico.mes}}/mes + IVA</p><details><summary>Ver qué incluye <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><ul><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Chatbot IA entrenado con la información de tu negocio</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Instalado en tu sitio web</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Transferencia a un humano cuando no puede resolver</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Panel de control: conversaciones, leads y citas en un solo lugar</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Capacitación de tu equipo</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Primeros 30 días de soporte</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Listo en 1 semana</span></li></ul></details><a class="btn solid plan-btn" href="#contacto" data-plan="Básico"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg> Contratar Básico</a></article><article class="plan dest"><h3 class="plan-tag"><b class="plan-name">Recomendado</b></h3><p class="desc">Chatbot IA + agenda + redes sociales</p><p class="precio">{{recomendado.unico}}</p><p class="iva">pago único + IVA</p><p class="mes">+ {{recomendado.mes}}/mes + IVA</p><details><summary>Ver qué incluye <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><ul><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Chatbot IA entrenado con la información de tu negocio</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Instalado en tu sitio web, WhatsApp, Instagram y Facebook</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Agenda automática (Google Calendar o Agenda Pro)</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Transferencia a un humano cuando no puede resolver</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Panel de control: conversaciones, leads y citas en un solo lugar</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Capacitación de tu equipo</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Atención personalizada directa con nuestro equipo</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Listo en 2 semanas</span></li></ul></details><a class="btn rojo plan-btn" href="#contacto" data-plan="Recomendado (IA + Agenda + RRSS)"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg> Contratar Recomendado</a></article><article class="plan"><h3 class="plan-tag"><b class="plan-name">Experto</b></h3><p class="desc">Chatbot IA experto + redes sociales + voicebot</p><p class="precio">{{experto.unico}}</p><p class="iva">pago único + IVA</p><p class="mes">+ {{experto.mes}}/mes + IVA</p><details><summary>Ver qué incluye <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><ul><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Chatbot IA entrenado con la información de tu negocio</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Instalado en sitio web, WhatsApp, Instagram y Facebook</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Voicebot para llamadas a pedido: se arma y activa al contratar</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Agenda automática (Google Calendar o Agenda Pro)</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Transferencia a un humano cuando no puede resolver</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Panel de control: conversaciones, leads y citas en un solo lugar</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Capacitación de tu equipo</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Atención personalizada directa con nuestro equipo</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Listo en 3 semanas</span></li></ul></details><a class="btn solid plan-btn" href="#contacto" data-plan="Experto (con voicebot)"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg> Contratar Experto</a></article></div>
    <p class="pie-precios">¿Quieres verla funcionando antes de decidir? <a class="link" href="/demo" data-cta="precios_probar_demo">Prueba la demo de tu rubro</a> o <a class="link" href="https://wa.me/56922053594?text=Hola%20Dominga%2C%20quiero%20probar%20c%C3%B3mo%20atiendes" data-cta="precios_probar_whatsapp" target="_blank" rel="noopener">escríbele a Dominga por WhatsApp</a>.</p>
    <details class="comparar">
      <summary>Comparar los 3 planes <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
      <div class="scroll"><table>
        <thead><tr><th scope="col"><span class="sr-only">Característica</span></th><th scope="col">Básico</th><th scope="col" class="col-dest">Recomendado</th><th scope="col">Experto</th></tr></thead>
        <tbody><tr><th scope="row">Canales</th><td>Sitio web</td><td class="col-dest">Sitio web, WhatsApp, Instagram y Facebook</td><td>Lo mismo + llamadas (a pedido)</td></tr><tr><th scope="row">Agenda automática</th><td><span class="sello-no" aria-label="No">—</span></td><td class="col-dest"><span aria-label="Sí">✓</span></td><td><span aria-label="Sí">✓</span></td></tr><tr><th scope="row">Voicebot por voz (a pedido)</th><td><span class="sello-no" aria-label="No">—</span></td><td class="col-dest"><span class="sello-no" aria-label="No">—</span></td><td><span aria-label="Sí">✓</span></td></tr><tr><th scope="row">Atención personalizada de nuestro equipo</th><td><span class="sello-no" aria-label="No">—</span></td><td class="col-dest"><span aria-label="Sí">✓</span></td><td><span aria-label="Sí">✓</span></td></tr><tr><th scope="row">Transferencia a humano</th><td><span aria-label="Sí">✓</span></td><td class="col-dest"><span aria-label="Sí">✓</span></td><td><span aria-label="Sí">✓</span></td></tr><tr><th scope="row">Panel de control</th><td><span aria-label="Sí">✓</span></td><td class="col-dest"><span aria-label="Sí">✓</span></td><td><span aria-label="Sí">✓</span></td></tr><tr><th scope="row">Implementación</th><td class="v">1 semana</td><td class="v col-dest">2 semanas</td><td class="v">3 semanas</td></tr><tr><th scope="row">Pago único (+ IVA)</th><td class="v">{{basico.unico}}</td><td class="v col-dest">{{recomendado.unico}}</td><td class="v">{{experto.unico}}</td></tr><tr><th scope="row">Mensualidad (+ IVA)</th><td class="v">{{basico.mes}}</td><td class="v col-dest">{{recomendado.mes}}</td><td class="v">{{experto.mes}}</td></tr></tbody>
      </table></div>
    </details>
    <div class="extra">
      <div>
        <h3>¿Necesitas también una página web?</h3>
        <ul><li>Diseño mobile-first con tu marca</li><li>SEO básico configurado</li><li>Conectada con tu asistente de IA</li><li>Google Analytics configurado</li><li>Entrega en 1 semana</li></ul>
      </div>
      <div>
        <p class="precio">{{landing.unico}}</p>
        <p class="iva">pago único + IVA · aplica a cualquier plan</p>
        <a class="btn solid plan-btn" href="#contacto" data-plan="Landing page profesional"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg> Pedir mi página web</a>
      </div>
    </div>
    <p class="extra-nota">¿Contratas landing + cualquier plan de chatbot juntos? Escríbenos y te armamos un precio combinado.</p>
  </div>
</section>

<section id="faq" aria-labelledby="t-faq">
  <div class="in">
    <h2 id="t-faq">Preguntas <span class="red">frecuentes</span></h2>
    <div class="nota faq"><details><summary>¿Necesito conocimientos técnicos?<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><p>No. Nosotros hacemos toda la configuración técnica. Tú solo nos das información sobre tu negocio.</p></details><details><summary>¿Cuánto tarda la implementación?<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><p>Entre 1 y 3 semanas según el plan, desde que contratas hasta que está 100% operativo.</p></details><details><summary>¿Funciona con mi calendario actual?<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><p>Sí, si usas Google Calendar: el asistente agenda directo ahí. AgendaPro lo integramos a pedido, y si usas otro sistema lo revisamos en la llamada.</p></details><details><summary>¿Puedo cancelar cuando quiera?<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><p>Sí. Sin penalizaciones, sin contratos largos. Cancela cuando quieras.</p></details><details><summary>¿Hay costos adicionales?<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><p>Los precios que ves aquí (+ IVA) son los que pagas a Atiéndeme la Pyme. Si usas WhatsApp, Meta cobra aparte los mensajes que envía el asistente cuando superas los 1.000 mensajes de servicio gratuitos al mes por número; ese cobro lo hace Meta directamente a tu cuenta de WhatsApp Business. Te lo explicamos antes de contratar.</p></details><details><summary>¿Qué pasa con los datos de mis clientes?<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><p>Tratamos tus datos según nuestra <a class="link" href="/privacidad">Política de Privacidad</a>, que explica qué guardamos, para qué y cómo pedir su eliminación.</p></details></div>
  </div>
</section>

<section id="contacto" aria-labelledby="t-con">
  <div class="in contacto">
    <div>
      <h2 id="t-con">Veámoslo <span class="red">en tu negocio</span></h2>
      <p class="lead">En una llamada de 20 minutos revisamos las consultas que más recibes y te mostramos cómo las respondería tu asistente.</p>
      <p class="mano mano-contacto">sin costo, sin compromiso</p>
      <div class="btns"><a class="btn solid" href="#contacto" id="cta-final-agendar"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg> Agendar llamada gratis</a></div>
    </div>
    <div class="tarjetas">
      <a class="tarjeta" href="https://wa.me/56922053594?text=Hola%20Dominga%2C%20quiero%20probar%20c%C3%B3mo%20atiendes" data-cta="contacto_probar_whatsapp" target="_blank" rel="noopener"><span class="circ"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg></span><div><strong>Pruébala en WhatsApp</strong><span>Escríbele a Dominga y mira cómo responde, a cualquier hora.</span></div></a>
      <a class="tarjeta" href="mailto:hola@atiendemelapyme.cl"><span class="circ"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2" /> <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg></span><div><strong>Escríbenos</strong><span>hola@atiendemelapyme.cl. Respondemos el mismo día.</span></div></a>
    </div>
  </div>
</section>
</main>

${siteFooter({ extra: '\n      <a href="#" class="cookie-settings">Cookies</a>' })}
<div class="flotante">
  <a class="btn solid m-cta" href="/demo" data-cta="movil_barra_probar_demo">Probar demo gratis</a>
  <button type="button" id="atp-chat-btn" aria-label="Hablar con Dominga: aquí, por WhatsApp, Facebook o Instagram" aria-expanded="false" aria-controls="atp-chat-panel"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg></button>
</div>
<div id="atp-chat-panel" class="elige" data-clarity-mask="true" role="dialog" aria-modal="true" aria-label="Chat con Dominga">
  <div id="atp-chat-header"><div><b id="atp-chat-title">Dominga</b><small id="atp-chat-subtitle">Asistente de IA · el equipo también puede ayudar</small></div><button type="button" id="atp-chat-close" aria-label="Cerrar chat"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18" /> <path d="m6 6 12 12" /></svg></button></div>
  <div class="atp-canales">
    <p class="msg in">Hola, soy Dominga, la asistente de IA de Atiéndeme la Pyme. ¿Por dónde prefieres hablar?</p>
    <div class="canal-opciones">
      <button type="button" class="canal web" id="atp-chat-aqui"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /> <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /> <path d="M2 12h20" /></svg><span>Chatear aquí<small>En esta página, sin salir</small></span></button>
      <a class="canal c-wa" href="https://wa.me/56922053594?text=Hola%20Dominga%2C%20quiero%20probar%20c%C3%B3mo%20atiendes" data-cta="chat_canal_whatsapp" target="_blank" rel="noopener"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg><span>WhatsApp<small>+56 9 2205 3594</small></span></a>
      <a class="canal c-fb" href="https://m.me/atiendemelapyme" data-cta="chat_canal_facebook" target="_blank" rel="noopener"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg><span>Facebook<small>Messenger</small></span></a>
      <a class="canal c-ig" href="https://ig.me/m/atiendemelapyme" data-cta="chat_canal_instagram" target="_blank" rel="noopener"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /> <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /> <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg><span>Instagram<small>@atiendemelapyme</small></span></a>
    </div>
    <small class="canal-nota">WhatsApp, Facebook e Instagram se abren en otra pestaña. En todos te responde Dominga y, si lo pides, una persona del equipo.</small>
  </div>
  <button type="button" class="volver" id="atp-chat-volver"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg> Otros canales</button>
  <div id="atp-chat-messages" aria-live="polite"></div>
  <div id="atp-chat-input-wrap">
    <div id="atp-chat-input-row">
      <input id="atp-chat-input" type="text" placeholder="Escribe tu mensaje…" aria-label="Escribe tu mensaje" autocomplete="off" enterkeyhint="send">
      <button type="button" id="atp-chat-send" aria-label="Enviar mensaje"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" /> <path d="m21.854 2.147-10.94 10.939" /></svg></button>
    </div>
  </div>
</div>
<script>
/* ---------- portada: canal del ejemplo (en móvil se ve un teléfono a la vez) ---------- */
document.querySelectorAll('.lado .tabs button').forEach((b, _, all) => b.addEventListener('click', () => {
  all.forEach((t) => t.setAttribute('aria-pressed', String(t === b)));
  document.querySelectorAll('.hp-phone').forEach((p) => p.classList.toggle('is-active', p.dataset.hp === b.dataset.hp));
}));
/* ---------- cinta: se puede pausar (WCAG 2.2.2) ---------- */
(function(){
  const pausa = document.querySelector('.pausa'), wrap = document.querySelector('.cinta-wrap');
  if (!pausa || !wrap) return;
  const icoPausa = pausa.innerHTML, icoPlay = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3" /></svg>';
  pausa.addEventListener('click', () => {
    const q = wrap.classList.toggle('quieta');
    pausa.setAttribute('aria-pressed', String(q));
    pausa.setAttribute('aria-label', q ? 'Reanudar la cinta' : 'Pausar la cinta en movimiento');
    pausa.innerHTML = q ? icoPlay : icoPausa;
  });
})();
/* ---------- planes: la lista va abierta en escritorio y plegada en el celular ---------- */
(function(){
  const ancho = matchMedia('(min-width:901px)');
  const sync = () => document.querySelectorAll('.plan details').forEach((d) => { d.open = ancho.matches; });
  sync(); ancho.addEventListener('change', sync);
})();
/* ---------- móvil: botón "Probar demo gratis" fijo después de la portada, hasta el contacto ---------- */
(function(){
  const heroCta = document.querySelector('.hero .btns');
  const contacto = document.getElementById('contacto');
  if (!heroCta || !contacto || !('IntersectionObserver' in window)) return;
  let pastHero = false, atContact = false;
  const sync = () => document.body.classList.toggle('m-cta-on', pastHero && !atContact);
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; sync(); }).observe(heroCta);
  new IntersectionObserver(([e]) => { atContact = e.isIntersecting || e.boundingClientRect.top < 0; sync(); }).observe(contacto);
})();
/* ---------- GA4 event tracking ---------- */
function gaTrack(name, params){ if (typeof gtag === 'function') { gtag('event', name, params || {}); } }
document.addEventListener('click', function(e){
  var el = e.target.closest('a, button');
  if (!el) return;
  var href = el.getAttribute('href') || '';
  // "Agendar llamada gratis" abre el chat con Dominga, que agenda la llamada ahí mismo.
  if (el.id === 'cta-final-agendar') {
    e.preventDefault();
    gaTrack('cta_click', {cta_id: 'final_agendar_consulta', action: 'opened_chat'});
    var chatBtn = document.getElementById('atp-chat-btn');
    if (chatBtn) { chatBtn.click(); }
  }
  else if (href.indexOf('https://wa.me/') === 0) { gaTrack('whatsapp_click', {cta_id: el.getAttribute('data-cta') || 'otro'}); }
  else if (href.indexOf('https://m.me/') === 0 || href.indexOf('https://ig.me/') === 0) { gaTrack('social_click', {channel: href.indexOf('https://m.me/') === 0 ? 'facebook' : 'instagram', cta_id: el.getAttribute('data-cta') || 'otro'}); }
  else if (href.indexOf('mailto:') === 0) { gaTrack('email_click', {}); }
  else if (href.indexOf('/demo') === 0) { gaTrack('cta_click', {cta_id: el.getAttribute('data-cta') || 'demo'}); }
  else if (el.getAttribute('data-cta') === 'hero_agendar_demo') { gaTrack('cta_click', {cta_id: 'hero_agendar_demo'}); }
  else if (el.classList.contains('plan-btn')) { gaTrack('cta_click', {cta_id: 'plan_comenzar_ahora', plan: el.dataset.plan || 'otro'}); }
  else if (el.id === 'atp-chat-btn') { gaTrack('chat_opened', {}); }
  else if (el.id === 'atp-chat-aqui') { gaTrack('chat_canal', {canal: 'web'}); }
});
</script>
<script>
(function () {
  const atpBtn = document.getElementById('atp-chat-btn');
  const atpPanel = document.getElementById('atp-chat-panel');
  const atpClose = document.getElementById('atp-chat-close');
  const atpMessages = document.getElementById('atp-chat-messages');
  const atpInput = document.getElementById('atp-chat-input');
  const atpSend = document.getElementById('atp-chat-send');

  let history = [];
  let opened = false;
  let isSending = false;
  let liveSocket = null;
  let humanConnected = false;

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  let sessionId = localStorage.getItem('atp_session_id');
  if (!sessionId) {
    sessionId = generateId();
    localStorage.setItem('atp_session_id', sessionId);
  }

  atpBtn.addEventListener('click', () => {
    atpPanel.classList.add('open');
    setTimeout(()=>atpInput.focus(), 250);
    if (!opened) {
      opened = true;
      const greetings = [
        {
          first: '¡Hola! Soy Dominga, la asistente de IA de Atiéndeme la Pyme 👋',
          second: 'Cuéntame qué tipo de negocio tienes y te muestro cómo respondería y agendaría a tus clientes cuando tú no alcanzas a contestar.'
        },
        {
          first: 'Hola, ¿cómo estás? Soy Dominga, asistente de IA de Atiéndeme la Pyme.',
          second: '¿A qué se dedica tu negocio? Con eso te doy un par de ejemplos concretos de cómo podría ayudarte.'
        },
        {
          first: '¡Hola! Soy Dominga, asistente de IA de Atiéndeme la Pyme 😊',
          second: '¿Por dónde te escriben más tus clientes: WhatsApp, Instagram o tu sitio web? Te cuento cómo funcionaría en tu caso.'
        },
        {
          first: 'Hola, soy Dominga, la asistente de IA de Atiéndeme la Pyme.',
          second: 'Si me cuentas tu rubro, te muestro cómo se responderían las consultas que hoy llegan de noche o el fin de semana.'
        },
        {
          first: '¡Hola! Soy Dominga, asistente de IA de Atiéndeme la Pyme.',
          second: '¿Qué te gustaría saber? Te puedo contar cómo funciona, qué incluye cada plan o agendarte una llamada de 20 minutos.'
        }
      ];
      const rg = greetings[Math.floor(Math.random() * greetings.length)];
      addBubble(rg.first, 'bot');
      setTimeout(() => {
        addBubble('✏️ escribiendo...', 'bot-typing');
      }, 800);
      setTimeout(() => {
        document.querySelectorAll('.bot-typing').forEach(el => el.remove());
        addBubble(rg.second, 'bot');
      }, 1800);
    }
  });

  function closeAtpChat(){ atpPanel.classList.remove('open'); atpBtn.focus(); }
  atpClose.addEventListener('click', closeAtpChat);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && atpPanel.classList.contains('open')) { closeAtpChat(); } });
  /* Es un diálogo modal: Tab y Shift+Tab dan la vuelta dentro del panel. */
  atpPanel.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const items = [...atpPanel.querySelectorAll('button:not([disabled]),input,a[href]')].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  function connectLiveSocket() {
    if (liveSocket) return;
    try {
      const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
      liveSocket = new WebSocket(proto + '//' + location.host + '/ws/chat/' + encodeURIComponent(sessionId));
      liveSocket.addEventListener('message', (evt) => {
        let data;
        try { data = JSON.parse(evt.data); } catch (e) { return; }
        if (data.type === 'human_joined') {
          humanConnected = true;
          addBubble('🟢 Alguien del equipo se unió al chat', 'atp-system');
        } else if (data.type === 'human_left') {
          humanConnected = false;
          addBubble('El equipo salió del chat — Dominga sigue ayudando', 'atp-system');
        } else if (data.type === 'human_message') {
          addBubble(data.text, 'human');
          history.push({ role: 'assistant', content: data.text });
        }
      });
      liveSocket.addEventListener('close', () => { liveSocket = null; humanConnected = false; });
      liveSocket.addEventListener('error', () => { liveSocket = null; humanConnected = false; });
    } catch (e) {
      console.error('No se pudo conectar el chat en vivo:', e);
    }
  }

  function addBubble(text, role) {
    const div = document.createElement('div');
    div.className = 'atp-msg ' + role;
    div.textContent = text;
    atpMessages.appendChild(div);
    atpMessages.scrollTop = atpMessages.scrollHeight;
    return div;
  }

  /* Si la respuesta falla: el mensaje no se pierde. "Reintentar" lo vuelve a
     enviar tal cual, y queda WhatsApp como otra vía. */
  function showRetry(msg, text, userBubble) {
    if (history.length && history[history.length - 1].role === 'user') history.pop();
    const box = addBubble(msg, 'bot');
    const row = document.createElement('div');
    row.className = 'atp-retry';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Reintentar';
    btn.addEventListener('click', () => {
      box.remove(); userBubble.remove();
      atpInput.value = text;
      sendMessage();
    });
    const wa = document.createElement('a');
    wa.href = 'https://wa.me/56922053594?text=' + encodeURIComponent(text);
    wa.target = '_blank'; wa.rel = 'noopener';
    wa.textContent = 'o escríbenos por WhatsApp';
    row.append(btn, wa);
    box.appendChild(row);
    atpMessages.scrollTop = atpMessages.scrollHeight;
  }

  async function sendMessage() {
    if (isSending) return;
    const text = atpInput.value.trim();
    if (!text) return;

    isSending = true;
    atpSend.disabled = true;
    atpInput.value = '';
    const userBubble = addBubble(text, 'user');
    if (typeof gaTrack === 'function') { gaTrack('chat_message_sent', {}); }

    if (humanConnected && liveSocket && liveSocket.readyState === WebSocket.OPEN) {
      liveSocket.send(JSON.stringify({ type: 'visitor_message', text: text }));
      history.push({ role: 'user', content: text });
      isSending = false;
      atpSend.disabled = false;
      return;
    }

    history.push({ role: 'user', content: text });
    const loadingDiv = addBubble('...', 'bot');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, sessionId: sessionId })
      });

      let data;
      try {
        data = await res.json();
      } catch (parseErr) {
        loadingDiv.remove();
        showRetry('No pude leer la respuesta.', text, userBubble);
        return;
      }

      loadingDiv.remove();

      if (data.liveHandoffAvailable) {
        connectLiveSocket();
      }

      if (!res.ok || data.error) {
        showRetry('Tuve un problema técnico y no alcancé a responder.', text, userBubble);
        console.error('Error del servidor /api/chat:', data);
        return;
      }

      const botReply = data.reply ?? data.message ?? data.response ?? data.text ?? data.answer;

      if (botReply) {
        let scheduleData = null;
        let displayText = botReply;

        try {
          scheduleData = JSON.parse(botReply);
        } catch (e) {
          const jsonMatch = botReply.match(/\\{[\\s\\S]*"action"\\s*:\\s*"schedule"[\\s\\S]*\\}/);
          if (jsonMatch) {
            try {
              scheduleData = JSON.parse(jsonMatch[0]);
              displayText = botReply.replace(jsonMatch[0], '').trim();
            } catch (parseErr) {}
          }
        }

        if (scheduleData && scheduleData.action === 'schedule') {
          addBubble('Procesando tu cita...', 'bot');

          try {
            const scheduleRes = await fetch('/api/schedule', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                date: scheduleData.date,
                time: scheduleData.time,
                name: scheduleData.name,
                email: scheduleData.email,
                sessionId: sessionId
              })
            });

            const scheduleResult = await scheduleRes.json();

            if (scheduleRes.ok && scheduleResult.success) {
              addBubble(\`✅ \${scheduleResult.message}\\n\\nTe enviaremos un correo de confirmación a \${scheduleData.email}\`, 'bot');
              history.push({ role: 'assistant', content: \`Cita agendada exitosamente para \${scheduleData.date} a las \${scheduleData.time}\` });
              if (typeof gaTrack === 'function') { gaTrack('appointment_scheduled', {via: 'chat_widget'}); }
            } else {
              addBubble(\`❌ No pude agendar la cita: \${scheduleResult.error || 'Error desconocido'}\`, 'bot');
            }
          } catch (scheduleErr) {
            addBubble('❌ Error al procesar tu cita. Intenta de nuevo.', 'bot');
            console.error('Scheduling error:', scheduleErr);
          }
        } else {
          if (displayText) {
            addBubble(displayText, 'bot');
            history.push({ role: 'assistant', content: displayText });
          }
        }
      } else {
        showRetry('No me llegó una respuesta.', text, userBubble);
        console.warn('Respuesta de /api/chat sin campo reconocido:', data);
      }

      if (data.debugInfo) {
        addBubble('🔧 DEBUG: ' + data.debugInfo, 'bot');
      }
    } catch (e) {
      loadingDiv.remove();
      showRetry('No pude conectarme. Revisa tu conexión.', text, userBubble);
      console.error('Error de red al llamar /api/chat:', e);
    } finally {
      isSending = false;
      atpSend.disabled = false;
    }
  }

  atpSend.addEventListener('click', sendMessage);
  atpInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  /* Botones de los planes: abren el chat con el plan escrito (sin enviarlo),
     para que la conversación parta sabiendo qué le interesa. */
  document.querySelectorAll('.plan-btn[data-plan]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (!atpPanel.classList.contains('open')) atpBtn.click();
      atpInput.value = 'Hola, me interesa el plan ' + btn.dataset.plan + '. ¿Cómo partimos?';
    });
  });

  /* Enlace del mockup del hero: abre el mismo widget real, no uno falso. */
  const heroTryChat = document.getElementById('heroTryChat');
  if (heroTryChat) {
    heroTryChat.addEventListener('click', (e) => {
      e.preventDefault();
      atpBtn.click();
    });
  }

  /* Pulso de atención una sola vez, para que el botón de chat no pase
     desapercibido en la primera visita. No se repite si ya lo abrió. */
  window.addEventListener('load', () => {
    setTimeout(() => {
      if (!opened) atpBtn.classList.add('attn');
    }, 3200);
  });
})();
</script>
<script>
/* ---------- chat: primero se elige el canal (aquí, WhatsApp, Facebook o Instagram) ---------- */
(function(){
  const panel = document.getElementById('atp-chat-panel');
  const btn = document.getElementById('atp-chat-btn');
  const input = document.getElementById('atp-chat-input');
  const aqui = document.getElementById('atp-chat-aqui');
  if (!panel || !btn || !aqui) return;
  function web(on){
    panel.classList.toggle('elige', !on);
    setTimeout(() => { (on ? input : aqui).focus(); }, 60);
  }
  aqui.addEventListener('click', () => web(true));
  document.getElementById('atp-chat-volver').addEventListener('click', () => web(false));
  btn.addEventListener('click', () => { setTimeout(() => { if (panel.classList.contains('elige')) aqui.focus(); }, 260); });
  /* Los planes y "Agendar llamada" van directo al chat de esta página. */
  document.querySelectorAll('.plan-btn[data-plan], #cta-final-agendar').forEach((el) => el.addEventListener('click', () => web(true)));
  new MutationObserver(() => btn.setAttribute('aria-expanded', String(panel.classList.contains('open')))).observe(panel, { attributes: true, attributeFilter: ['class'] });
})();
${MENU_JS}
</script>
${CONSENT_SNIPPET}
</body></html>
`;
