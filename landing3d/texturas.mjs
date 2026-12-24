// Pantallas y piezas sueltas (globos, cita, aviso) que el teléfono 3D mueve en vivo. Salida: public/landing/tex/*.webp y su
// índice public/landing/texturas.js (posiciones y rutas). Van como archivos y no en base64 dentro del JS: el navegador
// los baja en paralelo y los decodifica fuera del hilo principal.
import {createRequire} from 'module'; import {writeFileSync,mkdirSync} from 'fs';
import {A,B,agenda,aviso,estado,css} from './pantallas.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');const b=await chromium.launch();
const p=await b.newPage({viewport:{width:393,height:852},deviceScaleFactor:2}),q=await b.newPage({viewport:{width:393,height:852},deviceScaleFactor:3});
const web=async(buf,c=.9)=>p.evaluate(async([s,c])=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const k=document.createElement('canvas');k.width=i.width;k.height=i.height;k.getContext('2d').drawImage(i,0,0);return k.toDataURL('image/webp',c)},[buf.toString('base64'),c]);
const doc=(h,x='')=>`<style>body{margin:0;background:none}${css}${x}</style>${h}`;
const fondo=async(h,x)=>{await p.setContent(doc(h,x));await p.waitForTimeout(200);return web(await p.screenshot())};
const pieza=async(h,sel,n=0,x='')=>{await q.setContent(doc(h,`.s,.s-in{background:none!important}.s *{visibility:hidden}.VER,.VER *{visibility:visible!important}${x}`));const r=await q.evaluate(([s,n])=>{const e=document.querySelectorAll(s)[n];e.classList.add('VER');const r=e.getBoundingClientRect();return{x:Math.floor(r.x)-1,y:Math.floor(r.y)-1,w:Math.ceil(r.width)+2,h:Math.ceil(r.height)+2}},[sel,n]);await q.waitForTimeout(120);return{...r,s:await web(await q.screenshot({omitBackground:true,clip:{x:r.x,y:r.y,width:r.w,height:r.h}}),.92)}};
const T={f:{chat:await fondo(A,'.s-m,.s-bar>span:first-child{visibility:hidden}'),agenda:await fondo(agenda(),'.ev.n{visibility:hidden}'),aviso:await fondo(aviso(),'.lk-n{visibility:hidden}'),A:await fondo(A),B:await fondo(B),lleno:await fondo(agenda())},m:[],h:[]};
for(let k=0;k<7;k++)T.m.push(await pieza(A,'.s-m',k));
for(const h of['23:47','23:48','23:49'])T.h.push(await pieza(estado(1,0,h),'.s-bar>span:first-child'));
T.t=await pieza(estado(1,1,'23:47'),'.s-m.t',0,'.s-m.t i{opacity:0}');T.cita=await pieza(agenda(),'.ev.n');T.nota=await pieza(aviso(),'.lk-n');
const dir=new URL('../public/landing/tex/',import.meta.url);mkdirSync(dir,{recursive:true});
const archivo=(d,n)=>{writeFileSync(new URL(n+'.webp',dir),Buffer.from(d.split(',')[1],'base64'));return'/landing/tex/'+n+'.webp'};
for(const k in T.f)T.f[k]=archivo(T.f[k],k);T.m.forEach((p,i)=>{p.s=archivo(p.s,'m'+i)});T.h.forEach((p,i)=>{p.s=archivo(p.s,'h'+i)});for(const k of['t','cita','nota'])T[k].s=archivo(T[k].s,k);
const s='window.TEX='+JSON.stringify(T);writeFileSync(new URL('../public/landing/texturas.js',import.meta.url),s);console.log((s.length/1024|0)+' KB',T.m.map(m=>[m.x,m.y,m.w,m.h].join()).join(' | '));await b.close();
