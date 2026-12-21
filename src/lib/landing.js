// src/lib/landing.js
// La página principal (/) con el diseño "almacén" (lib/almacenTheme.js). Los
// precios van como marcadores {{plan.campo}} que llena fillPrices (lib/pricing.js)
// al armar LANDING_HTML en index.js. El chat de Dominga es el mismo de siempre
// (/api/chat, chat en vivo con el equipo, agenda): solo se le agregó elegir el
// canal antes de escribir (aquí, WhatsApp, Facebook o Instagram).

import { THEME_CSS, THEME_COLOR, FONT_LINKS, siteHeader, siteFooter, MENU_JS, FUNDIR_JS } from './almacenTheme.js';
import { CONSENT_SNIPPET } from './consent.js';

// Semana de 7 días × 24 horas para "¿Cuántas horas nadie te contesta?". Es solo una
// cuenta con el horario que elige la persona (por defecto lunes a viernes, 9 a 18):
// no es un dato de clientes. El script de la página la vuelve a pintar al cambiar el horario.
const DIAS_SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
export function semanaHtml(dias = 5, abre = 9, cierra = 18) {
  return DIAS_SEMANA.map((d, i) => '<span class="dia">' + d + '</span>' +
    Array.from({ length: 24 }, (_, h) => '<i' + (i < dias && h >= abre && h < cierra ? ' class="ab"' : '') + '></i>').join('')).join('');
}
const horas = (desde, hasta, sel) => Array.from({ length: hasta - desde + 1 }, (_, k) => desde + k)
  .map((h) => '<option value="' + h + '"' + (h === sel ? ' selected' : '') + '>' + String(h).padStart(2, '0') + ':00</option>').join('');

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
@media (min-width:901px){.hero h1{height:3.6em}}
.hero h1 .red{color:var(--rojo)}
.hero h1 .box{display:inline-block;background:var(--ink);color:var(--am);padding:0 .12em;transform:rotate(-1.5deg)}
.hero .sub{margin-top:20px;max-width:560px;font-size:19px;line-height:1.5}
.hero .sub b{background:var(--blanco);padding:0 4px}
.lado{position:relative;align-self:start;container-type:inline-size;margin-right:-56px}
.nota{position:relative;background:var(--blanco);border:3px solid var(--ink);border-radius:6px;padding:28px 22px 18px;box-shadow:10px 10px 0 var(--ink)}

.nota h3{font-family:var(--cartel);font-size:24px;text-transform:uppercase;margin:4px 0 12px;line-height:1.1}
.tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.tabs button{min-height:44px;padding:6px 14px;border-radius:999px;border:3px solid var(--ink);background:var(--blanco);font:800 15px var(--texto);cursor:pointer;display:inline-flex;align-items:center;gap:6px;color:var(--ink)}
.tabs button[aria-pressed="true"]{background:var(--ink);color:var(--am)}
/* 3 iPhones en HTML/CSS: todo en em, 1em = ancho del contenedor / 67 → nítido a cualquier tamaño */
.hp-stage{font-size:calc(100cqw / 67);width:100%;display:flex;align-items:center;justify-content:center;gap:2em;padding-bottom:3em;}
.hp-stage svg{display:block;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;}
.hp-stage svg.fill,.hp-stage .hp-sys{fill:currentColor;stroke:none;}
.hp-phone{width:20em;flex-shrink:0;position:relative;padding:.55em;border-radius:3.3em !important;background:var(--ink);border:.2em solid var(--ink);box-shadow:.75em .75em 0 var(--rojo);}
.hp-phone.hp-main{box-shadow:.75em .75em 0 var(--ink);}
/* rótulo del canal al pie de cada teléfono */
.hp-phone::after{position:absolute;left:50%;bottom:-2.6em;transform:translateX(-50%) rotate(-2deg);background:var(--ink);color:var(--blanco);font:800 1.05em/1 var(--texto);text-transform:uppercase;letter-spacing:.04em;padding:.45em .8em;white-space:nowrap}
.hp-phone[data-hp="0"]::after{content:"Instagram"}.hp-phone[data-hp="1"]::after{content:"WhatsApp"}.hp-phone[data-hp="2"]::after{content:"Llamada"}
.hp-phone.hp-main{width:22em;}
.hp-screen{position:relative;height:41em;border-radius:2.65em !important;overflow:hidden;display:flex;flex-direction:column;background:var(--blanco);color:var(--ink);font-family:var(--texto);}
.hp-main .hp-screen{height:46em;}
.hp-island{position:absolute;top:.8em;left:50%;transform:translateX(-50%);width:5.4em;height:1.7em;background:#000;border-radius:1em !important;z-index:2;}
.hp-status{display:flex;justify-content:space-between;align-items:center;height:3.5em;padding:0 1.5em 0 2.1em;font-size:1em;font-weight:600;flex-shrink:0;}
.hp-status span{font-size:1.15em;}
.hp-sys{width:3.7em;height:.8em;}
.hp-head{display:flex;align-items:center;gap:.7em;padding:.5em 1em .8em;border-bottom:.08em solid var(--linea);flex-shrink:0;}
.hp-av{width:2.7em;height:2.7em;border-radius:50% !important;background:var(--ink);color:var(--am);display:flex;align-items:center;justify-content:center;font-size:1.1em;flex-shrink:0;}
.hp-who{display:flex;flex-direction:column;min-width:0;flex:1;line-height:1.25;}
.hp-who b{font-size:1.15em;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.hp-who small{font-size:.9em;color:var(--suave);white-space:nowrap;}
.hp-ico{width:1.8em;height:1.8em;color:var(--rojo);flex-shrink:0;}
.hp-body{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:flex-end;gap:.55em;padding:.8em .8em 1em;overflow:hidden;}
.hp-msg{max-width:84%;font-size:1.12em;line-height:1.32;font-weight:600;padding:.6em .85em;border-radius:1.25em !important;}
.hp-ig-body{background:var(--gris);}
.hp-ig-body .hp-msg.in{align-self:flex-start;background:var(--blanco);border:.1em solid var(--ink);}
.hp-ig-body .hp-msg.out{align-self:flex-end;background:var(--ink);color:var(--blanco);}
.hp-wa-body{background:var(--gris);}
.hp-wa-body .hp-msg{max-width:88%;border-radius:.7em !important;padding:.5em .7em .35em;}
.hp-wa-body .hp-msg.in{align-self:flex-start;background:var(--blanco);border:.1em solid var(--ink);border-top-left-radius:.15em !important;}
.hp-wa-body .hp-msg.out{align-self:flex-end;background:var(--ink);color:var(--blanco);border-top-right-radius:.15em !important;}
.hp-msg i{display:flex;justify-content:flex-end;align-items:center;gap:.25em;font-style:normal;font-size:.68em;color:inherit;opacity:.75;margin-top:.15em;}
.hp-msg i svg{width:1.45em;height:.9em;color:var(--am);}
.hp-input{display:flex;align-items:center;gap:.6em;height:4.6em;padding:0 1em 1.2em;flex-shrink:0;border-top:.08em solid var(--linea);}
.hp-circle{width:1.9em;height:1.9em;border-radius:50% !important;border:.12em solid var(--ink);display:flex;align-items:center;justify-content:center;font-size:.95em;line-height:1;flex-shrink:0;}
.hp-field{flex:1;height:2.5em;display:flex;align-items:center;padding:0 .9em;border:.08em solid var(--linea);border-radius:1.25em !important;background:var(--blanco);color:var(--suave);font-size:.95em;}
.hp-mic{width:2.5em;height:2.5em;border-radius:50% !important;background:var(--rojo);color:var(--blanco);display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.hp-mic svg{width:1.3em;height:1.3em;}
.hp-call{align-items:center;background:var(--gris);}
.hp-call .hp-status{align-self:stretch;}
.hp-call-top{display:flex;flex-direction:column;align-items:center;gap:.35em;margin-top:2.2em;}
.hp-av-lg{width:5.4em;height:5.4em;font-size:1.4em;margin-bottom:.4em;}
.hp-call-top b{font-size:1.5em;font-weight:600;letter-spacing:-.01em;}
.hp-call-top small{font-size:.95em;color:var(--suave);}
.hp-call-grid{display:grid;grid-template-columns:repeat(3,4.4em);gap:1.3em 1.5em;margin-top:2.8em;}
.hp-call-grid span{width:4.4em;height:4.4em;border-radius:50% !important;background:var(--blanco);border:.1em solid var(--ink);color:var(--ink);display:flex;align-items:center;justify-content:center;}
.hp-call-grid span.on{background:var(--ink);color:var(--am);}
.hp-call-grid svg{width:1.8em;height:1.8em;}
.hp-end{width:4.4em;height:4.4em;border-radius:50% !important;background:var(--rojo);color:var(--blanco);display:flex;align-items:center;justify-content:center;margin-top:2.4em;}
.hp-end svg{width:2em;height:2em;}
.hp-home{position:absolute;bottom:.55em;left:50%;transform:translateX(-50%);width:8.5em;height:.32em;background:var(--ink);border-radius:.2em !important;}
.lado .tabs{display:none}
/* 1. crossfade: al cambiar de pestaña en el celular, un teléfono se funde en el otro */
.hp-stage{view-transition-name:hp-ejemplo}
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
.nota small{display:block;margin-top:10px;font-size:14px;color:var(--suave);font-weight:600}
.nota small a{color:var(--ink);font-weight:800}

/* cinta que corre */
.cinta{background:var(--ink);color:var(--am);font-family:var(--cartel);font-weight:400;font-size:clamp(22px,3vw,34px);text-transform:uppercase;white-space:nowrap;overflow:hidden;padding:12px 0;margin:0 -20px}
.cinta span{display:inline-block;padding-left:100%;animation:correr 26s linear infinite}
@keyframes correr{to{transform:translateX(-100%)}}
.cinta-wrap{position:relative;transform:rotate(-1.5deg)}
.cinta-wrap::after{content:"";position:absolute;top:0;bottom:0;right:-20px;width:110px;background:linear-gradient(to right,transparent,var(--ink) 55%);pointer-events:none}
.cinta:hover span,.cinta-wrap.quieta .cinta span{animation-play-state:paused}
.pausa{position:absolute;right:10px;top:50%;z-index:2;transform:translateY(-50%);width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:color-mix(in srgb,var(--am) 60%,transparent);display:grid;place-items:center;cursor:pointer;font-size:14px;transition:color 150ms ease}
.pausa:hover,.pausa:focus-visible{color:var(--am)}
.pausa .ico{stroke-width:2}

/* rubros */
.rubros{margin-top:40px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.rubro{display:flex;align-items:center;gap:12px;min-height:76px;background:var(--blanco);border:3px solid var(--ink);border-radius:6px;padding:16px;text-decoration:none;font:800 18px/1.15 var(--texto);transition:transform 120ms ease,background 120ms ease}
.rubro:hover{background:var(--ink);color:var(--am)}
.rubro .ico{font-size:28px;color:var(--ink)}
.rubro:hover .ico{color:var(--am)}
.wa{margin-top:28px;font-size:17px}

/* pasos/papeles con borde rasgado */
.papeles{list-style:none;margin:40px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px}
.papel{position:relative;background:var(--blanco);border:3px solid var(--ink);padding:28px 24px 24px;border-radius:6px}
.papel::after{content:"";position:absolute;left:0;right:0;bottom:-10px;height:10px;background:radial-gradient(circle at 6px 0,transparent 6px,var(--blanco) 6.5px) 0 0/12px 10px repeat-x}
.papel h3{font-family:var(--cartel);font-size:28px;text-transform:uppercase;line-height:1;margin:0 0 10px}
.papel p{font-size:16px}

/* banda negra: canales y horario */
.negra{background:var(--ink);color:var(--blanco)}
.negra h2{color:var(--blanco)}
.negra .lead{color:var(--suave-osc)}
.dos{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(28px,5vw,64px);align-items:center}
.canales{display:flex;flex-wrap:wrap;gap:12px;margin-top:40px}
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
/* 3. magnificación: la fila de canales se agranda bajo el mouse o el dedo, como un dock */
.canales[data-dock]{position:relative;touch-action:pan-y}
.canales[data-dock] span{transform-origin:50% 100%;transition:transform 200ms var(--ease)}
.canales[data-dock].activo span{transition-duration:90ms}

/* ¿cuántas horas nadie te contesta? (una cuenta con el horario de la persona) */
.fuera{align-items:start}
.fuera-ctrl{display:flex;flex-wrap:wrap;gap:14px;margin-top:32px}
.fuera-ctrl label{display:flex;flex-direction:column;gap:6px;font-weight:800;font-size:15px}
.fuera-ctrl select{min-height:48px;padding:8px 12px;border:3px solid var(--ink);border-radius:12px;background:var(--blanco);color:var(--ink);font:800 16px var(--texto);cursor:pointer}
.fuera-res{padding:26px 24px 22px}
.fuera-num{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin:0}
.fuera-num b{font-family:var(--cartel);font-weight:400;font-size:clamp(64px,8vw,96px);line-height:.9;font-variant-numeric:tabular-nums}
.fuera-num span{font-family:var(--cartel);font-size:28px;text-transform:uppercase}
.fuera-res > p{margin:10px 0 0;font-size:18px}
.semana{display:grid;grid-template-columns:34px repeat(24,minmax(0,1fr));gap:2px;margin-top:20px}
.semana .dia{font-size:12px;font-weight:800;line-height:14px}
.semana i{display:block;height:14px;border-radius:2px;background:var(--ink)}
.semana i.ab{background:var(--gris);box-shadow:inset 0 0 0 1px var(--linea)}
.semana-ley{display:flex;gap:18px;flex-wrap:wrap;margin-top:10px;font-size:13px;font-weight:700}
.semana-ley span{display:inline-flex;align-items:center;gap:6px}
.semana-ley span::before{content:"";width:12px;height:12px;border-radius:2px;background:var(--ink)}
.semana-ley span.ab::before{background:var(--gris);box-shadow:inset 0 0 0 1px var(--linea)}

/* qué hace, numerado: una idea por tarjeta, con un ejemplo corto */
.funciones{list-style:none;margin:40px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
.funcion{display:flex;flex-direction:column;background:var(--blanco);border:3px solid var(--ink);border-radius:6px;padding:24px 22px 22px}
.funcion .fn-num{font:800 14px/1 var(--texto);letter-spacing:.08em;color:var(--suave)}
.funcion h3{font-family:var(--cartel);font-weight:400;font-size:26px;text-transform:uppercase;line-height:1;margin:10px 0 10px}
.funcion p{font-size:16px;margin:0}
.fn-ej{margin-top:auto;padding-top:18px;display:flex;flex-direction:column;gap:6px}
.fn-ej .b{max-width:92%;padding:8px 11px;border-radius:12px;font-size:14px;line-height:1.35;font-weight:600;background:var(--gris);border-bottom-left-radius:4px}
.fn-ej .b.out{align-self:flex-end;background:var(--ink);color:var(--blanco);border-radius:12px;border-bottom-right-radius:4px}
.fn-ej .fila{display:flex;justify-content:space-between;gap:10px;padding:7px 10px;border:2px solid var(--ink);border-radius:8px;font-size:14px;font-weight:700}
.fn-ej .fila.no{opacity:.55;text-decoration:line-through}
.fn-ej .fila>span{display:inline-flex;align-items:center;gap:8px}
.fn-ej .fila .ico{font-size:16px;flex:none}
.fn-ej small{font-size:13px;color:var(--suave);font-weight:700}

/* cómo funciona: 3 pasos, lo hacemos nosotros */
.pasos{list-style:none;margin:40px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;counter-reset:paso}
.paso{position:relative;border-top:3px solid var(--ink);padding-top:22px}
.paso b.n{display:inline-grid;place-items:center;width:48px;height:48px;border-radius:50%;background:var(--ink);color:var(--am);font-family:var(--cartel);font-weight:400;font-size:26px}
.paso h3{font-family:var(--cartel);font-weight:400;font-size:28px;text-transform:uppercase;line-height:1;margin:16px 0 10px}
.paso p{font-size:16px;margin:0;max-width:36ch}
.paso small{display:block;margin-top:10px;font-size:14px;font-weight:700;color:var(--suave)}
.pasos-pie{margin-top:32px;font-size:17px}

/* confianza */
.confianza{list-style:none;margin:40px 0 0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px}
.confianza li{border-top:3px solid var(--ink);padding-top:18px}
.confianza .ico{font-size:28px}
.confianza h3{font:800 19px/1.25 var(--texto);margin:12px 0 8px}
.confianza p{font-size:15px;margin:0}
.confianza a{color:var(--ink);font-weight:800}

/* precios */
.planes{margin-top:40px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px;align-items:start}
.plan{position:relative;background:var(--blanco);border:3px solid var(--ink);border-radius:6px;padding:28px 24px 24px;display:flex;flex-direction:column}
.plan.dest{background:var(--ink);color:var(--blanco);box-shadow:10px 10px 0 var(--rojo)}
.plan h3{font-family:var(--cartel);font-size:40px;text-transform:uppercase;line-height:1}
.plan .plan-name{font-weight:400}
.plan .desc{margin-top:6px;min-height:2.8em;font-size:15px;line-height:1.4;font-weight:600;color:var(--suave)}
.plan.dest .desc{color:var(--suave-osc)}
.plan .precio{margin-top:18px;font-family:var(--cartel);font-weight:400;font-size:clamp(50px,5vw,64px);line-height:1;font-variant-numeric:tabular-nums}
.plan.dest .precio{color:var(--am)}
.plan .iva{font-size:14px;font-weight:800}
.plan .mes{margin-top:8px;display:inline-block;align-self:flex-start;background:var(--am);color:var(--ink);padding:3px 10px;font-weight:800;font-size:16px}
.plan details{margin-top:16px;border-top:3px solid currentColor}
.plan summary{list-style:none;cursor:pointer;min-height:50px;display:flex;align-items:center;justify-content:space-between;font-weight:800}
.plan summary::-webkit-details-marker{display:none}
.plan summary .ico,.faq summary .ico,.comparar summary .ico{transition:transform .2s;font-size:22px}
details[open]>summary .ico{transform:rotate(180deg)}
.plan ul{list-style:none;padding:0;margin:0 0 6px;display:grid;gap:8px;font-size:16px;line-height:1.4}
.plan li{display:grid;grid-template-columns:22px minmax(0,1fr);gap:6px}
.plan li .ico{color:var(--ink);margin-top:2px;font-size:18px;stroke-width:3}
.plan.dest li .ico{color:var(--am)}
.plan .btn{margin-top:16px;width:100%}
.plan.dest .btn{border-color:var(--am)}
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
.extra{margin-top:56px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:20px 40px;align-items:center;background:var(--rojo);color:var(--blanco);border:3px solid var(--ink);border-radius:6px;padding:30px clamp(22px,4vw,44px);box-shadow:10px 10px 0 var(--ink)}
.extra h3{font-family:var(--cartel);font-size:clamp(30px,3.4vw,44px);text-transform:uppercase;line-height:1}
.extra ul{display:flex;flex-wrap:wrap;gap:6px 18px;list-style:none;padding:0;margin:14px 0 0;font-weight:800;font-size:15px}
.extra .precio{font-family:var(--cartel);font-weight:400;font-size:58px;line-height:1}
.extra .iva{font-size:14px;font-weight:800;margin:4px 0 12px}
.extra-linea{margin-top:40px;font-size:17px;text-align:center}
.extra-linea .link{white-space:nowrap}
#canales .lead{max-width:52ch}
@media (min-width:901px){#canales .lead{margin-top:0}#canales .canales{margin-top:28px}}
@media (min-width:901px){section{padding:88px 0}}
/* dos secciones seguidas sobre el mismo fondo comparten un solo espacio */
section:not(.negra)+section:not(.negra){padding-top:0}
.contacto.solo{grid-template-columns:minmax(0,1fr)}

/* preguntas */
.faq{margin-top:40px}
.faq details{border-top:2px dashed var(--linea)}
.faq details:first-of-type{border-top:0}
.faq summary{list-style:none;cursor:pointer;min-height:58px;display:flex;align-items:center;justify-content:space-between;gap:16px;font:800 19px/1.3 var(--texto);padding:8px 0}
.faq summary::-webkit-details-marker{display:none}
.faq summary .ico{color:var(--ink)}
.faq details p{padding:0 0 18px;max-width:66ch;font-size:17px}

/* contacto */
.contacto{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:40px;align-items:center}

/* chat flotante */
.flotante{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:50;display:flex;gap:10px;align-items:center}
.flotante .m-cta{display:none!important;min-height:56px;padding:0 18px;font-size:15px}
#atp-chat-btn{width:56px;height:56px;border-radius:50%;border:3px solid var(--ink);background:var(--rojo);color:var(--blanco);display:grid;place-items:center;cursor:pointer;box-shadow:4px 4px 0 var(--ink)}
#atp-chat-btn .ico{font-size:26px}
#atp-chat-panel{position:fixed;right:16px;bottom:86px;z-index:60;width:min(370px,calc(100vw - 32px));background:var(--blanco);border:3px solid var(--ink);border-radius:6px;box-shadow:10px 10px 0 var(--ink);display:none;flex-direction:column;overflow:hidden;overscroll-behavior:contain}
#atp-chat-panel.open{display:flex;animation:panelSube 240ms var(--ease)}
@keyframes panelSube{from{opacity:0;transform:translateY(10px)}}
/* 4. desenfoque: con el chat abierto, la página de atrás se desenfoca y el ojo va al chat */
.atp-velo{position:fixed;inset:0;z-index:55;background:color-mix(in srgb,var(--ink) 18%,transparent);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity 240ms var(--ease),visibility 0s linear 240ms}
body.chat-abierto .atp-velo{opacity:1;visibility:visible;transition:opacity 240ms var(--ease)}
#atp-chat-header{display:flex;align-items:center;justify-content:space-between;background:var(--ink);color:var(--blanco);padding:10px 10px 10px 18px}
#atp-chat-title{font-family:var(--cartel);font-size:24px;text-transform:uppercase;color:var(--am);font-weight:400}
#atp-chat-subtitle{display:block;font-size:14px;color:var(--suave-osc)}
#atp-chat-close{width:44px;height:44px;border:0;background:transparent;color:var(--blanco);display:grid;place-items:center;cursor:pointer}
#atp-chat-close .ico{font-size:22px}
.atp-canales{padding:16px;display:flex;flex-direction:column;gap:10px}
.atp-canales .msg{max-width:94%}
.canal-opciones{display:grid;gap:10px}
.canal{display:flex;align-items:center;gap:14px;min-height:60px;padding:10px 16px;border:3px solid var(--ink);border-radius:12px;text-decoration:none;font:800 17px/1.15 var(--texto);background:var(--blanco);color:var(--ink);transition:background-color 120ms ease}
.canal:hover{background:var(--gris)}
.canal.web:hover{background:color-mix(in srgb,var(--ink) 88%,var(--blanco))}
.canal .ico{font-size:26px;flex:none}
.canal small{display:block;font-weight:600;font-size:14px;color:var(--suave)}
.canal.c-wa .ico{color:#128C4A}.canal.c-fb .ico{color:#1565D8}.canal.c-ig .ico{color:#C1357B}
button.canal{width:100%;text-align:left;cursor:pointer}
.canal.web{background:var(--ink);color:var(--blanco)}.canal.web small{color:var(--suave-osc)}.canal.web .ico{color:var(--am)}
.canal-nota{font-size:14px;color:var(--suave);font-weight:600}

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
.atp-msg.bot-typing{display:flex;align-items:center;gap:5px;padding:14px 16px}
.atp-msg.bot-typing i{width:8px;height:8px;border-radius:50%;background:var(--suave);animation:atp-punto 1.2s ease-in-out infinite}
.atp-msg.bot-typing i:nth-child(2){animation-delay:.16s}
.atp-msg.bot-typing i:nth-child(3){animation-delay:.32s}
@keyframes atp-punto{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-5px);opacity:1}}
@media (prefers-reduced-motion:reduce){.atp-msg.bot-typing i{animation:none;opacity:.7}}
.atp-msg.user{align-self:flex-end;background:var(--ink);color:var(--blanco);border-bottom-right-radius:4px}
.atp-msg.human{align-self:flex-start;background:var(--am);border:2px solid var(--ink);border-bottom-left-radius:4px}
.atp-msg.atp-system{align-self:center;max-width:100%;background:none;padding:2px;font-size:13px;color:var(--suave);text-align:center}
.atp-retry{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:8px}
.atp-retry button{min-height:44px;padding:0 14px;border:2px solid var(--ink);border-radius:12px;background:var(--am);font:800 15px var(--texto);cursor:pointer;color:var(--ink)}
.atp-retry a{font-weight:800;text-decoration:underline;text-underline-offset:3px}
#atp-chat-input-wrap{padding:0 16px 16px}
#atp-chat-input-row{display:flex;gap:8px;align-items:center}
#atp-chat-input{flex:1;min-height:52px;padding:12px 14px;border:3px solid var(--ink);border-radius:12px;background:#fff;color:var(--ink);font:600 16px/1.4 var(--texto)}
#atp-chat-input:focus-visible{outline:3px solid var(--rojo);outline-offset:2px}
#atp-chat-send{width:52px;height:52px;flex:none;border-radius:12px;border:3px solid var(--ink);background:var(--rojo);color:var(--blanco);display:grid;place-items:center;cursor:pointer;font-size:22px}
#atp-chat-send[disabled]{opacity:.55;cursor:progress}
@keyframes attnHop{50%{transform:translateY(-6px)}}
#atp-chat-btn.attn{animation:attnHop .5s var(--ease) 1}
h2{font-size:clamp(40px,6vw,76px)}
@media (max-width:900px){
  .hero{grid-template-columns:1fr;padding-bottom:48px}
  .lado{margin-top:40px;margin-right:0}
  .rubros{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
  .papeles{grid-template-columns:1fr;gap:34px}
  .funciones{grid-template-columns:repeat(2,minmax(0,1fr))}
  .pasos{grid-template-columns:1fr;gap:30px}
  .confianza{grid-template-columns:repeat(2,minmax(0,1fr))}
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
  .funciones,.confianza{grid-template-columns:1fr}
  /* en el celular cada función queda en su texto: los ejemplos alargaban demasiado la página */
  .fn-ej{display:none}
  .funcion{padding:20px 18px}
  .fuera-ctrl{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:10px}
  .fuera-ctrl select{padding:8px 6px;font-size:16px}
  .semana{grid-template-columns:30px repeat(24,minmax(0,1fr));gap:1px}
  .semana i{height:12px}
  body.m-cta-on .flotante .m-cta{display:inline-flex!important;flex:none}
  /* Chat abierto en el celular: hoja de pantalla completa, sin la barra ni el botón flotante encima. */
  #atp-chat-panel{left:0;right:0;bottom:0;top:auto;width:auto;max-height:100dvh;height:100dvh;border-width:0;border-radius:0;box-shadow:none}
  #atp-chat-panel #atp-chat-messages{flex:1;max-height:none}
  #atp-chat-panel #atp-chat-input-wrap{padding-bottom:max(16px,env(safe-area-inset-bottom))}
  body.chat-abierto .flotante{display:none}
  body.chat-abierto{overflow:hidden}
  .atp-velo{display:none}
}
@media (prefers-reduced-motion:reduce){.cinta span{animation:none;padding-left:20px}}
.mano-contacto{margin-top:14px}
</style>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"Atiéndeme la Pyme","alternateName":["Atiendeme la Pyme","atiendemelapyme.cl"],"url":"https://atiendemelapyme.cl/"}</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","@id":"https://atiendemelapyme.cl/#organizacion","name":"Atiéndeme la Pyme","alternateName":"Atiendeme la Pyme","legalName":"HIGH LIFE SpA","url":"https://atiendemelapyme.cl/","logo":"https://atiendemelapyme.cl/icon-192.png","sameAs":["https://instagram.com/atiendemelapyme","https://www.facebook.com/atiendemelapyme"],"email":"hola@atiendemelapyme.cl","telephone":"+56922053594","contactPoint":{"@type":"ContactPoint","contactType":"ventas","telephone":"+56922053594","email":"hola@atiendemelapyme.cl","areaServed":"CL","availableLanguage":"es"},"description":"Agentes de inteligencia artificial que automatizan ventas, atención al cliente y agendamiento de citas para pequeñas y medianas empresas en Chile, vía WhatsApp, Instagram y Facebook.","areaServed":"CL","address":{"@type":"PostalAddress","addressLocality":"Santiago","addressCountry":"CL"}}</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Service","serviceType":"Chatbot de inteligencia artificial para atención al cliente y ventas","provider":{"@type":"Organization","@id":"https://atiendemelapyme.cl/#organizacion","name":"Atiéndeme la Pyme","url":"https://atiendemelapyme.cl/"},"areaServed":"CL","description":"Agentes de IA que responden WhatsApp, Instagram y sitio web, califican leads y agendan citas para pymes en Chile.","offers":[{"@type":"Offer","name":"Plan Básico","price":"{{basico.unico_n}}","priceCurrency":"CLP","priceSpecification":[{"@type":"UnitPriceSpecification","name":"Pago único de implementación","price":"{{basico.unico_n}}","priceCurrency":"CLP","valueAddedTaxIncluded":false},{"@type":"UnitPriceSpecification","name":"Mensualidad","price":"{{basico.mes_n}}","priceCurrency":"CLP","unitCode":"MON","valueAddedTaxIncluded":false}],"description":"Chatbot IA en tu sitio web, 30 días de soporte. Pago único de implementación {{basico.unico}} CLP + {{basico.mes}} CLP/mes, + IVA.","url":"https://atiendemelapyme.cl/#precios"},{"@type":"Offer","name":"Plan Recomendado","price":"{{recomendado.unico_n}}","priceCurrency":"CLP","priceSpecification":[{"@type":"UnitPriceSpecification","name":"Pago único de implementación","price":"{{recomendado.unico_n}}","priceCurrency":"CLP","valueAddedTaxIncluded":false},{"@type":"UnitPriceSpecification","name":"Mensualidad","price":"{{recomendado.mes_n}}","priceCurrency":"CLP","unitCode":"MON","valueAddedTaxIncluded":false}],"description":"Chatbot en sitio web, WhatsApp e Instagram, con agenda automática. Pago único de implementación {{recomendado.unico}} CLP + {{recomendado.mes}} CLP/mes, + IVA.","url":"https://atiendemelapyme.cl/#precios"},{"@type":"Offer","name":"Plan Experto","price":"{{experto.unico_n}}","priceCurrency":"CLP","priceSpecification":[{"@type":"UnitPriceSpecification","name":"Pago único de implementación","price":"{{experto.unico_n}}","priceCurrency":"CLP","valueAddedTaxIncluded":false},{"@type":"UnitPriceSpecification","name":"Mensualidad","price":"{{experto.mes_n}}","priceCurrency":"CLP","unitCode":"MON","valueAddedTaxIncluded":false}],"description":"Sitio web, WhatsApp, Instagram y Facebook, con agenda automática; voicebot para llamadas a pedido. Pago único de implementación {{experto.unico}} CLP + {{experto.mes}} CLP/mes, + IVA.","url":"https://atiendemelapyme.cl/#precios"}]}</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"¿Necesito conocimientos técnicos?","acceptedAnswer":{"@type":"Answer","text":"No. Nosotros hacemos toda la configuración técnica. Tú solo nos das información sobre tu negocio."}},{"@type":"Question","name":"¿Cuánto tarda la implementación?","acceptedAnswer":{"@type":"Answer","text":"Entre 1 y 3 semanas según el plan, desde que contratas hasta que está 100% operativo."}},{"@type":"Question","name":"¿Hay costos adicionales?","acceptedAnswer":{"@type":"Answer","text":"Los precios que ves aquí (+ IVA) son los que pagas a Atiéndeme la Pyme. Si usas WhatsApp, Meta cobra aparte los mensajes que envía el asistente cuando superas los 1.000 mensajes de servicio gratuitos al mes por número; ese cobro lo hace Meta directamente a tu cuenta de WhatsApp Business. Te lo explicamos antes de contratar."}},{"@type":"Question","name":"¿Qué pasa con los datos de mis clientes?","acceptedAnswer":{"@type":"Answer","text":"Tratamos tus datos según nuestra Política de Privacidad, que explica qué guardamos, para qué y cómo pedir su eliminación."}},{"@type":"Question","name":"¿Se nota que es una IA?","acceptedAnswer":{"@type":"Answer","text":"Sí, y es a propósito. Tu asistente se presenta como la asistente de IA de tu negocio en todos los canales. Responde con tu información y tu tono, y si alguien prefiere hablar con una persona, te avisa."}},{"@type":"Question","name":"¿Qué pasa si no sabe una respuesta?","acceptedAnswer":{"@type":"Answer","text":"No inventa. Si la pregunta no está en la información de tu negocio, lo dice con naturalidad, anota el contacto y te llega un aviso con la conversación para que respondas tú."}},{"@type":"Question","name":"¿Puedo responder yo cuando quiera?","acceptedAnswer":{"@type":"Answer","text":"Sí. Desde tu panel ves cada conversación y puedes escribir tú. Mientras atiendes, la asistente se hace a un lado en esa conversación."}}]}</script>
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
      <p class="sub">Tu asistente de IA responde y agenda las consultas de noche y el fin de semana. <b>Tú ves cada conversación en tu panel.</b></p>
      <div class="btns">
        <a class="btn solid" href="/demo" data-cta="hero_probar_demo">Probar demo gratis</a>
        <a class="btn" href="https://wa.me/56922053594?text=Hola%20Dominga%2C%20quiero%20probar%20c%C3%B3mo%20atiendes" data-cta="hero_probar_whatsapp" target="_blank" rel="noopener">Pruébala en WhatsApp</a>
      </div>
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
            <div class="hp-head hp-ig-head"><span class="hp-av hp-av-ig">CM</span><span class="hp-who"><b>centromedico.andes</b><small>Activo hace 5 min</small></span></div>
            <div class="hp-body hp-ig-body">
              <div class="hp-msg in">Vi el post de chequeos 👀 ¿hacen control general?</div>
              <div class="hp-msg out">Hola, soy la asistente de IA del centro 😊 Sí: presión, glicemia y médico general, desde $25.000. ¿Te agendo?</div>
              <div class="hp-msg in">Sí, el sábado si se puede 🙏</div>
              <div class="hp-msg out">Perfecto ✓ Sábado 10:00 confirmado</div>
            </div>
            <div class="hp-input"><span class="hp-circle">+</span><span class="hp-field">Mensaje…</span></div>
            <div class="hp-home"></div>
          </div></div>

          <div class="hp-phone hp-main is-active" data-hp="1" aria-hidden="true"><div class="hp-screen hp-wa">
            <div class="hp-island"></div>
            <div class="hp-status"><span>9:41</span><svg class="hp-sys"><use href="#hp-sys"/></svg></div>
            <div class="hp-head hp-wa-head"><svg class="hp-ico" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span class="hp-av">CM</span><span class="hp-who"><b>Centro Médico</b><small>en línea</small></span><svg class="hp-ico" viewBox="0 0 24 24"><path d="M5 3.5h3.5l1.8 4.6-2.3 1.5a11 11 0 006.4 6.4l1.5-2.3 4.6 1.8V19a2 2 0 01-2 2A17.5 17.5 0 013 5.5a2 2 0 012-2z"/></svg></div>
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
            <div class="hp-call-top"><span class="hp-av hp-av-lg">CM</span><b>Centro Médico</b><small>llamada · 03:45</small></div>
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
    <h2 id="t-probar">Prueba un negocio como el tuyo</h2>
    <p class="lead">Elige tu rubro y escríbele como si fueras su cliente. Gratis y sin registro.</p>
    <div class="rubros"><a class="rubro" href="/demo?rubro=peluqueria" data-cta="home_demo_peluqueria"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="3" /> <path d="M8.12 8.12 12 12" /> <path d="M20 4 8.12 15.88" /> <circle cx="6" cy="18" r="3" /> <path d="M14.8 14.8 20 20" /></svg>Peluquería</a><a class="rubro" href="/demo?rubro=dental" data-cta="home_demo_dental"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /> <path d="M8 14s1.5 2 4 2 4-2 4-2" /> <line x1="9" x2="9.01" y1="9" y2="9" /> <line x1="15" x2="15.01" y1="9" y2="9" /></svg>Clínica dental</a><a class="rubro" href="/demo?rubro=medico" data-cta="home_demo_medico"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 2v2" /> <path d="M5 2v2" /> <path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1" /> <path d="M8 15a6 6 0 0 0 12 0v-3" /> <circle cx="20" cy="10" r="2" /></svg>Centro médico</a><a class="rubro" href="/demo?rubro=estetica" data-cta="home_demo_estetica"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m11 10 3 3" /> <path d="M6.5 21A3.5 3.5 0 1 0 3 17.5a2.62 2.62 0 0 1-.708 1.792A1 1 0 0 0 3 21z" /> <path d="M9.969 17.031 21.378 5.624a1 1 0 0 0-3.002-3.002L6.967 14.031" /></svg>Centro estético</a><a class="rubro" href="/demo?rubro=veterinaria" data-cta="home_demo_veterinaria"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="4" r="2" /> <circle cx="18" cy="8" r="2" /> <circle cx="20" cy="16" r="2" /> <path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z" /></svg>Veterinaria</a><a class="rubro" href="/demo?rubro=kine" data-cta="home_demo_kine"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1" /> <path d="m9 20 3-6 3 6" /> <path d="m6 8 6 2 6-2" /> <path d="M12 10v4" /></svg>Kinesiología</a><a class="rubro" href="/demo?rubro=psicologo" data-cta="home_demo_psicologo"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" /> <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" /> <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" /> <path d="M17.599 6.5a3 3 0 0 0 .399-1.375" /> <path d="M6.003 5.125A3 3 0 0 0 6.401 6.5" /> <path d="M3.477 10.896a4 4 0 0 1 .585-.396" /> <path d="M19.938 10.5a4 4 0 0 1 .585.396" /> <path d="M6 18a4 4 0 0 1-1.967-.516" /> <path d="M19.967 17.484A4 4 0 0 1 18 18" /></svg>Psicología</a><a class="rubro" href="/demo?rubro=spa" data-cta="home_demo_spa"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1" /> <circle cx="12" cy="8" r="2" /> <path d="M12 10v12" /> <path d="M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z" /> <path d="M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z" /></svg>Spa y masajes</a></div>
  </div>
</section>

<section id="fuera" aria-labelledby="t-fuera">
  <div class="in dos fuera">
    <div>
      <h2 id="t-fuera">¿Cuántas horas nadie te contesta?</h2>
      <p class="lead">Una semana tiene 168 horas. Elige tu horario de atención y mira cuántas quedan sin nadie respondiendo mensajes.</p>
      <div class="fuera-ctrl" role="group" aria-label="Tu horario de atención">
        <label for="fh-dias">Días que atiendes<select id="fh-dias" name="dias"><option value="5" selected>Lunes a viernes</option><option value="6">Lunes a sábado</option><option value="7">Todos los días</option></select></label>
        <label for="fh-abre">Abres<select id="fh-abre" name="abre">${horas(6, 12, 9)}</select></label>
        <label for="fh-cierra">Cierras<select id="fh-cierra" name="cierra">${horas(13, 23, 18)}</select></label>
      </div>
    </div>
    <div class="nota fuera-res">
      <p class="fuera-num" aria-live="polite"><b id="fh-horas">123</b><span>de 168 horas</span></p>
      <p>a la semana nadie responde en tu negocio: <b id="fh-pct">el 73 %</b> del tiempo. En esas horas tu asistente responde y agenda.</p>
      <div class="semana" id="fh-semana" aria-hidden="true">${semanaHtml()}</div>
      <div class="semana-ley" aria-hidden="true"><span class="ab">Tu equipo atiende</span><span>Nadie responde</span></div>
      <small>Es una cuenta con el horario que elegiste, no un dato de clientes.</small>
    </div>
  </div>
</section>

<section id="solucion" aria-labelledby="t-sol">
  <div class="in">
    <h2 id="t-sol">Responde, agenda<br>y te avisa cuando te necesitan</h2>
    <p class="lead">Seis cosas que hace tu asistente desde el primer día. Los ejemplos son de un negocio ficticio.</p>
    <ol class="funciones">
      <li class="funcion"><span class="fn-num">01</span><h3>Responde con tu información</h3><p>Contesta precios, horarios y servicios con los datos reales de tu negocio. Si algo no está en tu información, no lo inventa: lo dice y te avisa.</p>
        <div class="fn-ej"><span class="b">¿Cuánto sale la limpieza dental?</span><span class="b out">Hola, soy la asistente de IA de la clínica. La limpieza cuesta $35.000. ¿Quieres que te busque hora?</span></div></li>
      <li class="funcion"><span class="fn-num">02</span><h3>Agenda en tu calendario</h3><p>Reserva directo en tu Google Calendar, solo en horas que tu calendario confirma libres. Dos personas no pueden quedarse con la misma hora.</p>
        <div class="fn-ej"><span class="fila"><span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg> Jue 11:00</span><span>libre</span></span><span class="fila no"><span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg> Jue 11:30</span><span>ocupada</span></span></div></li>
      <li class="funcion"><span class="fn-num">03</span><h3>Recuerda la cita el día antes</h3><p>Si la persona deja su correo, le llega un recordatorio el día anterior. Si mueves la cita en tu calendario, el recordatorio sale con la hora nueva.</p>
        <div class="fn-ej"><span class="fila"><span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg> Mañana jueves, 11:00</span><span>enviado</span></span></div></li>
      <li class="funcion"><span class="fn-num">04</span><h3>Te avisa cuando te necesitan</h3><p>Si alguien pide hablar con una persona, te llega un correo con la conversación completa para que la retomes sin preguntar de nuevo.</p>
        <div class="fn-ej"><span class="fila"><span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg> Camila pidió hablar contigo</span></span><small>Llega a tu correo con todo lo que conversaron.</small></div></li>
      <li class="funcion"><span class="fn-num">05</span><h3>Tú tomas la conversación</h3><p>Respondes desde tu panel cuando quieras. Mientras atiendes tú, la IA se hace a un lado en esa conversación.</p>
        <div class="fn-ej"><span class="b out">Hola Camila, soy Andrea, de la clínica. Te ayudo yo.</span><small>La asistente queda en pausa en este chat.</small></div></li>
      <li class="funcion"><span class="fn-num">06</span><h3>Siempre dice que es IA</h3><p>Se presenta como la asistente de IA de tu negocio, en todos los canales. Tus clientes saben con quién hablan y pueden pedir a una persona.</p>
        <div class="fn-ej"><span class="b out">Hola, soy la asistente de IA de Clínica Sonrisa. ¿En qué te ayudo?</span></div></li>
    </ol>
  </div>
</section>

<section id="canales" class="negra" aria-labelledby="t-can">
  <div class="in dos">
    <h2 id="t-can">De la consulta a la cita, sin mover un dedo.</h2>
    <div>
      <p class="lead">Un mismo asistente atiende tu web, WhatsApp, Instagram y Facebook, en segundos y con el tono de tu marca.</p>
      <div class="canales" data-dock><span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /> <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /> <path d="M2 12h20" /></svg> Sitio web</span><span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg> WhatsApp</span><span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /> <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /> <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg> Instagram</span><span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg> Facebook</span></div>
    </div>
  </div>
</section>

<section id="como" aria-labelledby="t-como">
  <div class="in">
    <h2 id="t-como">Cómo empezamos</h2>
    <p class="lead">No instalas nada ni configuras flujos. Lo armamos nosotros con la información de tu negocio.</p>
    <ol class="pasos">
      <li class="paso"><b class="n">1</b><h3>Conversamos</h3><p>En una llamada de 20 minutos vemos qué te preguntan más, tus horarios y cómo agendas hoy.</p></li>
      <li class="paso"><b class="n">2</b><h3>Lo armamos</h3><p>Cargamos tus servicios, precios y horarios, conectamos tu Google Calendar y revisamos contigo cómo responde.</p></li>
      <li class="paso"><b class="n">3</b><h3>Conectas tus canales</h3><p>Autorizas tu Instagram, Facebook y WhatsApp desde un enlace, sin claves ni técnicos, y tu asistente empieza a atender.</p><small>Listo en 1 a 3 semanas, según el plan.</small></li>
    </ol>
  </div>
</section>

<section id="precios" aria-labelledby="t-pre">
  <div class="in">
    <h2 id="t-pre">Precios <span class="red">a la vista</span></h2>
    <p class="lead">El pago único se paga al contratar, en 1 o 2 cuotas; después, solo la mensualidad. Precios <b>+ IVA</b>, sin contratos largos.</p>
    <div class="planes"><article class="plan"><h3 class="plan-tag"><b class="plan-name">Básico</b></h3><p class="desc">Chatbot web IA básico</p><p class="precio">{{basico.unico}}</p><p class="iva">pago único + IVA</p><p class="mes">+ {{basico.mes}}/mes + IVA</p><details><summary>Ver qué incluye <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><ul><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Chatbot IA entrenado con la información de tu negocio</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Instalado en tu sitio web</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Transferencia a un humano cuando no puede resolver</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Panel de control: conversaciones y leads en un solo lugar</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Capacitación de tu equipo</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Primeros 30 días de soporte</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Listo en 1 semana</span></li></ul></details><a class="btn solid plan-btn" href="#contacto" data-plan="Básico"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg> Contratar Básico</a></article><article class="plan dest"><h3 class="plan-tag"><b class="plan-name">Recomendado</b></h3><p class="desc">Chatbot IA + agenda + redes sociales</p><p class="precio">{{recomendado.unico}}</p><p class="iva">pago único + IVA</p><p class="mes">+ {{recomendado.mes}}/mes + IVA</p><details><summary>Ver qué incluye <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><ul><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Chatbot IA entrenado con la información de tu negocio</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Instalado en tu sitio web, WhatsApp, Instagram y Facebook</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Agenda automática en Google Calendar (AgendaPro a pedido)</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Transferencia a un humano cuando no puede resolver</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Panel de control: conversaciones, leads y citas en un solo lugar</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Capacitación de tu equipo</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Atención personalizada directa con nuestro equipo</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Listo en 2 semanas</span></li></ul></details><a class="btn rojo plan-btn" href="#contacto" data-plan="Recomendado (IA + Agenda + RRSS)"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg> Contratar Recomendado</a></article><article class="plan"><h3 class="plan-tag"><b class="plan-name">Experto</b></h3><p class="desc">Chatbot IA experto + redes sociales + voicebot</p><p class="precio">{{experto.unico}}</p><p class="iva">pago único + IVA</p><p class="mes">+ {{experto.mes}}/mes + IVA</p><details><summary>Ver qué incluye <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><ul><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Chatbot IA entrenado con la información de tu negocio</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Instalado en sitio web, WhatsApp, Instagram y Facebook</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Voicebot para llamadas a pedido: se arma y activa al contratar</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Agenda automática en Google Calendar (AgendaPro a pedido)</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Transferencia a un humano cuando no puede resolver</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Panel de control: conversaciones, leads y citas en un solo lugar</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Capacitación de tu equipo</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Atención personalizada directa con nuestro equipo</span></li><li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Listo en 3 semanas</span></li></ul></details><a class="btn solid plan-btn" href="#contacto" data-plan="Experto (con voicebot)"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg> Contratar Experto</a></article></div>
    <p class="extra-linea">¿También necesitas una página web? La armamos con tu marca en 1 semana por <b>{{landing.unico}}</b> + IVA. <a class="link plan-btn" href="#contacto" data-plan="Landing page profesional">Pedir mi página web</a></p>
  </div>
</section>

<section id="confianza" aria-labelledby="t-conf">
  <div class="in">
    <h2 id="t-conf">Sin letra chica</h2>
    <ul class="confianza">
      <li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></svg><h3>Revisado por Meta</h3><p>Nuestra app pasó la revisión de Meta para atender mensajes de Instagram, Facebook y WhatsApp.</p></li>
      <li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8V4H8" /><rect width="16" height="12" x="4" y="8" rx="2" /><path d="M2 14h2M20 14h2M15 13v2M9 13v2" /></svg><h3>Nunca se hace pasar por persona</h3><p>Tu asistente siempre se presenta como IA. Es lo honesto con tus clientes y lo que piden las reglas de Meta.</p></li>
      <li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg><h3>Tus datos, con reglas claras</h3><p>La <a href="/privacidad">política de privacidad</a> dice qué guardamos, para qué y cómo pedir que lo borremos.</p></li>
      <li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg><h3>Hablas con nosotros</h3><p>Te atiende el mismo equipo que arma tu asistente, en Chile y en español, por correo o en una llamada.</p></li>
    </ul>
  </div>
</section>

<section id="faq" aria-labelledby="t-faq">
  <div class="in">
    <h2 id="t-faq">Preguntas frecuentes</h2>
    <div class="nota faq"><details><summary>¿Necesito conocimientos técnicos?<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><p>No. Nosotros hacemos toda la configuración técnica. Tú solo nos das información sobre tu negocio.</p></details><details><summary>¿Cuánto tarda la implementación?<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><p>Entre 1 y 3 semanas según el plan, desde que contratas hasta que está 100% operativo.</p></details><details><summary>¿Hay costos adicionales?<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><p>Los precios que ves aquí (+ IVA) son los que pagas a Atiéndeme la Pyme. Si usas WhatsApp, Meta cobra aparte los mensajes que envía el asistente cuando superas los 1.000 mensajes de servicio gratuitos al mes por número; ese cobro lo hace Meta directamente a tu cuenta de WhatsApp Business. Te lo explicamos antes de contratar.</p></details><details><summary>¿Qué pasa con los datos de mis clientes?<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><p>Tratamos tus datos según nuestra <a class="link" href="/privacidad">Política de Privacidad</a>, que explica qué guardamos, para qué y cómo pedir su eliminación.</p></details><details><summary>¿Se nota que es una IA?<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><p>Sí, y es a propósito. Tu asistente se presenta como la asistente de IA de tu negocio en todos los canales. Responde con tu información y tu tono, y si alguien prefiere hablar con una persona, te avisa.</p></details><details><summary>¿Qué pasa si no sabe una respuesta?<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><p>No inventa. Si la pregunta no está en la información de tu negocio, lo dice con naturalidad, anota el contacto y te llega un aviso con la conversación para que respondas tú.</p></details><details><summary>¿Puedo responder yo cuando quiera?<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary><p>Sí. Desde tu panel ves cada conversación y puedes escribir tú. Mientras atiendes, la asistente se hace a un lado en esa conversación.</p></details></div>
  </div>
</section>

<section id="contacto" aria-labelledby="t-con">
  <div class="in contacto solo">
    <div>
      <h2 id="t-con">Veámoslo en tu negocio</h2>
      <p class="lead">En una llamada de 20 minutos revisamos las consultas que más recibes y te mostramos cómo las respondería tu asistente.</p>
      <div class="btns"><a class="btn solid" href="#contacto" id="cta-final-agendar"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg> Agendar llamada gratis</a></div>
    </div>
  </div>
</section>
</main>

${siteFooter({ extra: '\n      <a href="#" class="cookie-settings">Cookies</a>' })}
<div class="flotante">
  <a class="btn solid m-cta" href="/demo" data-cta="movil_barra_probar_demo">Probar demo gratis</a>
  <button type="button" id="atp-chat-btn" aria-label="Hablar con Dominga: aquí, por WhatsApp, Facebook o Instagram" aria-expanded="false" aria-controls="atp-chat-panel"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg></button>
</div>
<div class="atp-velo" aria-hidden="true"></div>
<div id="atp-chat-panel" class="elige" data-clarity-mask="true" role="dialog" aria-modal="true" aria-label="Chat con Dominga">
  <div id="atp-chat-header"><div><b id="atp-chat-title">Dominga</b><small id="atp-chat-subtitle">Asistente de IA · el equipo también puede ayudar</small></div><button type="button" id="atp-chat-close" aria-label="Cerrar chat"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18" /> <path d="m6 6 12 12" /></svg></button></div>
  <div class="atp-canales">
    <p class="msg in">Hola, soy Dominga, la asistente de IA de Atiéndeme la Pyme. ¿Por dónde prefieres hablar?</p>
    <div class="canal-opciones">
      <button type="button" class="canal web" id="atp-chat-aqui"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /> <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /> <path d="M2 12h20" /></svg><span>Chatear aquí<small>En esta página, sin salir</small></span></button>
      <a class="canal c-wa" href="https://wa.me/56922053594?text=Hola%20Dominga%2C%20quiero%20probar%20c%C3%B3mo%20atiendes" data-cta="chat_canal_whatsapp" target="_blank" rel="noopener"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg><span>WhatsApp<small>+56 9 2205 3594</small></span></a>
      <a class="canal c-fb" href="https://www.facebook.com/atiendemelapyme" data-cta="chat_canal_facebook" target="_blank" rel="noopener"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg><span>Facebook<small>Messenger</small></span></a>
      <a class="canal c-ig" href="https://ig.me/m/atiendemelapyme" data-cta="chat_canal_instagram" target="_blank" rel="noopener"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /> <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /> <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg><span>Instagram<small>@atiendemelapyme</small></span></a>
    </div>
    <small class="canal-nota">WhatsApp, Facebook e Instagram se abren en otra pestaña. En todos te responde Dominga y, si lo pides, una persona del equipo.</small>
  </div>
  <button type="button" class="volver" id="atp-chat-volver"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg> Otros canales</button>
  <div id="atp-chat-messages" aria-live="polite"></div>
  <div id="atp-chat-input-wrap">
    <div id="atp-chat-input-row">
      <input id="atp-chat-input" name="mensaje" type="text" placeholder="Escribe tu mensaje…" aria-label="Escribe tu mensaje" autocomplete="off" enterkeyhint="send">
      <button type="button" id="atp-chat-send" aria-label="Enviar mensaje"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" /> <path d="m21.854 2.147-10.94 10.939" /></svg></button>
    </div>
  </div>
</div>
<script>
/* ---------- portada: canal del ejemplo (en móvil se ve un teléfono a la vez) ---------- */
${FUNDIR_JS}
document.querySelectorAll('.lado .tabs button').forEach((b, _, all) => b.addEventListener('click', () => fundir(() => {
  all.forEach((t) => t.setAttribute('aria-pressed', String(t === b)));
  document.querySelectorAll('.hp-phone').forEach((p) => p.classList.toggle('is-active', p.dataset.hp === b.dataset.hp));
})));
/* ---------- ¿cuántas horas nadie te contesta?: una cuenta con el horario elegido ---------- */
(function(){
  const dias = document.getElementById('fh-dias'), abre = document.getElementById('fh-abre'), cierra = document.getElementById('fh-cierra');
  const semana = document.getElementById('fh-semana');
  if (!dias || !abre || !cierra || !semana) return;
  const celdas = [...semana.querySelectorAll('i')];
  function calcular() {
    const d = +dias.value, a = +abre.value, c = +cierra.value;
    const atiende = d * Math.max(0, c - a), nadie = 168 - atiende;
    document.getElementById('fh-horas').textContent = nadie;
    document.getElementById('fh-pct').textContent = 'el ' + Math.round(nadie / 168 * 100) + ' %';
    celdas.forEach((el, k) => { const dia = Math.floor(k / 24), h = k % 24; el.classList.toggle('ab', dia < d && h >= a && h < c); });
  }
  [dias, abre, cierra].forEach((el) => el.addEventListener('change', calcular));
})();
/* ---------- 2. elemento compartido: el rubro que tocas viaja hasta el chat de /demo ---------- */
document.querySelectorAll('a.rubro').forEach((a) => a.addEventListener('click', () => {
  document.querySelectorAll('a.rubro').forEach((x) => { x.style.viewTransitionName = ''; });
  a.style.viewTransitionName = 'rubro-elegido';
}));
/* al volver con "atrás" la página puede venir de la caché: se suelta el nombre */
window.addEventListener('pageshow', () => document.querySelectorAll('a.rubro').forEach((x) => { x.style.viewTransitionName = ''; }));
/* ---------- 3. dock: la fila de canales se agranda alrededor del puntero ---------- */
(function(){
  const dock = document.querySelector('.canales[data-dock]');
  if (!dock || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const items = [...dock.children];
  const MAX = 0.2, ALCANCE = 150, SUBE = 6;
  let px = 0, py = 0, raf = 0, centros = null;
  function medir() {
    /* posiciones sin transformar (offsetLeft/offsetTop no cambian con scale), relativas a la fila */
    centros = items.map((el) => ({ el, x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2, w: el.offsetWidth, fila: el.offsetTop }));
  }
  function pintar() {
    raf = 0;
    const caja = dock.getBoundingClientRect();
    const x = px - caja.left, y = py - caja.top;
    const filas = {};
    centros.forEach((c) => {
      const d = Math.hypot(x - c.x, (y - c.y) * 1.6);
      const k = d >= ALCANCE ? 0 : (Math.cos(Math.PI * d / ALCANCE) + 1) / 2;
      c.s = 1 + MAX * k; c.k = k; c.extra = c.w * (c.s - 1);
      (filas[c.fila] = filas[c.fila] || []).push(c);
    });
    /* como en un dock: los vecinos se corren para dejar espacio al que crece */
    Object.values(filas).forEach((fila) => {
      const total = fila.reduce((a, c) => a + c.extra, 0);
      let antes = 0;
      fila.forEach((c) => {
        const dx = antes + c.extra / 2 - total / 2;
        antes += c.extra;
        c.el.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + (-SUBE * c.k).toFixed(1) + 'px) scale(' + c.s.toFixed(3) + ')';
      });
    });
  }
  function mover(e) {
    px = e.clientX; py = e.clientY;
    if (!centros) medir();
    dock.classList.add('activo');
    if (!raf) raf = requestAnimationFrame(pintar);
  }
  function soltar() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    dock.classList.remove('activo');
    items.forEach((el) => { el.style.transform = ''; });
    centros = null;
  }
  dock.addEventListener('pointerenter', medir);
  dock.addEventListener('pointermove', mover);
  dock.addEventListener('pointerleave', soltar);
  dock.addEventListener('pointercancel', soltar);
  dock.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') soltar(); });
  window.addEventListener('resize', () => { centros = null; });
})();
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
      (async () => {
        showTyping();
        await wait(700);
        hideTyping();
        addBubble(rg.first, 'bot');
        await wait(500);
        showTyping();
        await wait(Math.min(typingTime(rg.second), 2500));
        hideTyping();
        addBubble(rg.second, 'bot');
      })();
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

  /* Ritmo de conversación: globo con tres puntos mientras Dominga "escribe", una
     pausa según el largo del mensaje y las respuestas largas en varios globos.
     Sigue siendo una asistente de IA (se presenta como tal); esto solo evita que
     la respuesta aparezca de golpe. Con movimiento reducido, las pausas son cortas. */
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reduceMotion ? Math.min(ms, 1500) : ms));
  function showTyping() {
    hideTyping();
    const div = document.createElement('div');
    div.className = 'atp-msg bot bot-typing';
    div.setAttribute('role', 'status');
    div.setAttribute('aria-label', 'Dominga está escribiendo');
    div.innerHTML = '<i></i><i></i><i></i>';
    atpMessages.appendChild(div);
    atpMessages.scrollTop = atpMessages.scrollHeight;
  }
  function hideTyping() {
    atpMessages.querySelectorAll('.bot-typing').forEach((el) => el.remove());
  }
  /* Lo que tardaría una persona en escribirlo, un poco más rápido (~240 palabras por minuto). */
  function typingTime(text) {
    return Math.min(8000, 500 + text.length * 50) + Math.random() * 300;
  }
  /* Los bloques largos salen en mensajes de ~140 caracteres, cortados donde termina una oración. */
  function splitParts(text) {
    const out = [];
    text.split(/\\n{2,}/).map((x) => x.trim()).filter(Boolean).forEach((part) => {
      let cur = '';
      part.split(' ').forEach((word) => {
        const next = cur ? cur + ' ' + word : word;
        if (cur && next.length > 140 && /[.!?:]$/.test(cur)) { out.push(cur); cur = word; } else { cur = next; }
      });
      if (cur) out.push(cur);
    });
    return out.length > 6 ? out.slice(0, 5).concat([out.slice(5).join('\\n\\n')]) : out;
  }
  async function deliver(text, elapsedMs) {
    const parts = splitParts(text);
    const delays = parts.map((p, i) => { const t = typingTime(p); return i === 0 ? t - Math.min(elapsedMs * 0.3, t * 0.4) : t * 0.9; });
    const total = delays.reduce((x, y) => x + y, 0);
    const scale = total > 18000 ? 18000 / total : 1;
    for (let i = 0; i < parts.length; i++) {
      showTyping();
      await wait(delays[i] * scale);
      hideTyping();
      addBubble(parts[i], 'bot');
    }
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
    const startedAt = Date.now();
    const typingTimer = setTimeout(showTyping, 700);
    const loadingDiv = { remove() { clearTimeout(typingTimer); hideTyping(); } };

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
          addBubble('Procesando tu cita…', 'bot');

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
            history.push({ role: 'assistant', content: displayText });
            await deliver(displayText, Date.now() - startedAt);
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
  /* tocar fuera del chat (en la página desenfocada) lo cierra */
  const velo = document.querySelector('.atp-velo');
  if (velo) velo.addEventListener('click', () => document.getElementById('atp-chat-close').click());
  document.getElementById('atp-chat-volver').addEventListener('click', () => web(false));
  btn.addEventListener('click', () => { setTimeout(() => { if (panel.classList.contains('elige')) aqui.focus(); }, 260); });
  /* Los planes y "Agendar llamada" van directo al chat de esta página. */
  document.querySelectorAll('.plan-btn[data-plan], #cta-final-agendar').forEach((el) => el.addEventListener('click', () => web(true)));
  /* "Agendar llamada" del menú y del pie, y quien llega desde otra página a /#contacto:
     abren el mismo chat que el botón final, sin tener que tocar un segundo botón. */
  const agendar = document.getElementById('cta-final-agendar');
  if (agendar) {
    document.querySelectorAll('a[href="#contacto"]:not(.plan-btn):not(#cta-final-agendar), a[href="/#contacto"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); agendar.click(); }));
    if (location.hash === '#contacto') window.addEventListener('load', () => agendar.click());
  }
  new MutationObserver(() => {
    const abierto = panel.classList.contains('open');
    btn.setAttribute('aria-expanded', String(abierto));
    document.body.classList.toggle('chat-abierto', abierto);
  }).observe(panel, { attributes: true, attributeFilter: ['class'] });
})();
${MENU_JS}
</script>
${CONSENT_SNIPPET}
</body></html>
`;
