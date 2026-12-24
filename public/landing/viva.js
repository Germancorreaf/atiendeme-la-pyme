// Movimiento de la portada (lib/landing.js). La escena 3D está en landing3d/.
{
const $=(s)=>document.querySelector(s),$$=(s)=>[...document.querySelectorAll(s)],raiz=document.documentElement;
const lim=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),tramo=(p,a,b)=>lim((p-a)/(b-a)),suave=(t)=>t*t*(3-2*t),mez=(a,b,t)=>a+(b-a)*t;
/* Sin GPU (WebGL por software: SwiftShader, llvmpipe) la escena 3D ocupa el procesador entero y el celular no responde: queda la página estática */
const gl=(()=>{try{const c=document.createElement('canvas').getContext('webgl2');if(!c)return false;const d=c.getExtension('WEBGL_debug_renderer_info'),r=d?c.getParameter(d.UNMASKED_RENDERER_WEBGL):'';c.getExtension('WEBGL_lose_context')?.loseContext();return!/swiftshader|llvmpipe|softpipe|software|basic render/i.test(r)}catch{return false}})();
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches||!gl;
raiz.classList.remove('js','quieto');raiz.classList.add(quieto?'quieto':'js');
let pausa=false;const vistos=new Set(),ojo=new IntersectionObserver((es)=>es.forEach((e)=>{vistos[e.isIntersecting?'add':'delete'](e.target);e.target.alVer?.(e.isIntersecting)}));

/* Los títulos están quietos desde el principio; solo suben suave los bloques de apoyo */
if(!quieto){
  $$('.faq details,.pre .lead,.tabs,.fin .lead,.fin .acc').forEach((e)=>{e.classList.add('ap');e.style.setProperty('--d',(e.matches('details')?[...e.parentNode.children].indexOf(e)*.06:.15)+'s')});
  const oa=new IntersectionObserver((es)=>es.forEach((e)=>{if(e.isIntersecting){e.target.classList.add('si');oa.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px',threshold:.05});
  $$('.ap').forEach((e)=>oa.observe(e));
}

/* El viaje: una sola escena fija con siete paradas. El scroll solo elige la parada; el paso de una a otra
   corre con el reloj, siempre a la misma calma, y al llegar todo se queda quieto hasta seguir bajando. */
const viaje=$('.viaje'),esc=$('.esc'),tit=$('.tit'),discos=$$('.disco'),txs=$$('.tx3'),num=$('.num'),out=$('.num output'),hs=$$('.hrs i'),orden=[...hs.keys()].filter((h)=>!hs[h].classList.contains('on'));
const fin3=$('.fin3'),PI=Math.PI;
/* u (avance del viaje), x, y, alto (fracción de la ventana), rx, ry, rz */
const LARGO=[[0,0,'A',.86,.16,-.62,-.14],[1.05,0,.535,.84,.02,.1,0],[1.4,.09,.535,.84,0,.3,0],[1.75,-.09,.535,.84,0,-.42,0],[2.6,-.09,.535,.84,0,-.1,0],[3,.09,.535,.84,0,.36,0],[3.5,.1,.535,.86,0,.14,0],[4.15,.34,.56,.98,.12,-.62,.16],[5.35,.33,.53,.94,.06,-.3,.1],[6.3,.2,.535,.84,0,2*PI-.24,0],[7.4,.2,.535,.84,0,2*PI+.12,0],[8.35,-.2,.535,.84,0,4*PI+.26,0],[9.6,-.2,.535,.84,0,4*PI-.1,0],[10.6,-.2,.5,.84,0,4*PI-.2,0]];
const CORTO=[[0,0,'A',.78,.16,-.6,-.12],[1.05,0,.61,.72,.02,.08,0],[1.55,0,.61,.72,0,.26,0],[2.5,0,.61,.72,0,-.26,0],[3.35,0,.61,.72,0,.12,0],[4.05,.1,1.24,.86,.1,-.6,.16],[5.35,.04,1.2,.86,.06,-.28,.1],[6.3,0,.79,.84,0,2*PI-.18,0],[7.4,0,.79,.84,0,2*PI+.1,0],[8.35,0,.79,.84,0,4*PI+.2,0],[9.6,0,.79,.84,0,4*PI-.08,0],[10.6,0,.77,.84,0,4*PI-.15,0]];
/* PARADAS: dónde descansa u. CAMBIOS: a cuántas pantallas de scroll se pasa a la siguiente (alto total: .viaje, 475vh) */
const PARADAS=[0,1.32,2.25,3.15,5.2,7,9.4],CAMBIOS=[.15,.75,1.35,1.95,2.55,3.15],CALMA=2;
const parada=()=>{const s=-viaje.getBoundingClientRect().top/H;return CAMBIOS.filter((c)=>s>c).length};
const avance=(g)=>{const k=Math.min(PARADAS.length-2,Math.floor(g));return mez(PARADAS[k],PARADAS[k+1],g-k)};
let g=0,vg=0;const salta=()=>{g=parada();vg=0;u=avance(g);vel=0};
let W,H,E,y0=0,y1=0,corto,u=0,vel=0,mx=0,my=0,px=0,py=0,entra=0,tNota=9,habia=false,escena=null,donde=null;
const mide=()=>{W=raiz.clientWidth;corto=W<835;E=esc.clientHeight;const m=Math.min(innerHeight,E);H=H&&Math.abs(H-m)<160?H:m;y0=tit.offsetTop+tit.offsetHeight+(corto?20:26)};
const pose=(u)=>{const K=corto?CORTO:LARGO;let k=0;while(k<K.length-2&&u>K[k+1][0])k++;const a=K[k],b=K[k+1],t=suave(tramo(u,a[0],b[0])),v=(j)=>{const f=(r)=>r[j]==='A'?(y0+r[3]*H/2)/H:r[j];return mez(f(a),f(b),t)};return{x:W/2+v(1)*Math.min(W,1500),y:v(2)*H,al:v(3)*H,rx:v(4),ry:v(5),rz:v(6)}};
const TEXTOS=[[.85,1.62],[1.6,2.56],[2.62,3.5],[6.05,7.5],[8.1,99]];
/* Desde qué avance puede salir cada mensaje; salen de a uno, con tiempo para leerlos */
const UM=[-1,1.5,1.68,1.95,2.32,2.56,2.92],BOT=[1,2,4,6];let salidos=1,espera=0,cuentaHoras=0;
let calidad=0,suma=0,cuenta=0,hondo=0;
const pr=()=>{const tope=corto?2:Math.min(2,Math.sqrt(3.4e6/(W*E)));calidad||=Math.min(devicePixelRatio||1,tope);return calidad};
const monta=(d)=>{if(donde!==d){donde=d;d.prepend(escena.lienzo)}};
const dibujaViaje=(dt,t)=>{
  const meta=parada(),antes=u;vg+=(CALMA*CALMA*(meta-g)-2*CALMA*vg)*dt;g=lim(g+vg*dt,0,PARADAS.length-1);if(Math.abs(meta-g)<.0005&&Math.abs(vg)<.002){g=meta;vg=0}u=avance(g);
  vel+=((u-antes)/dt-vel)*(1-Math.exp(-dt*8));
  const s=suave(tramo(u,0,.75));tit.style.transform=`translate3d(0,${-s*H*.5}px,0)`;tit.style.opacity=1-tramo(u,.1,.55);tit.style.visibility=u>.6?'hidden':'visible';
  const e=pose(u),lleno=Math.hypot(W,E)*1.1;
  /* Cada color nace detrás del teléfono y llena la pantalla */
  [[.35,1.15],[5.55,6.25],[7.6,8.3]].forEach(([a,b],k)=>{const c=suave(tramo(u,a,b)),r0=k?0:e.al*1.02*(.55+.45*entra),r=mez(r0,lleno*2,c);discos[k].style.transform=`translate3d(${e.x}px,${e.y}px,0) scale(${r/1200})`;discos[k].style.visibility=r<2?'hidden':'visible'});
  TEXTOS.forEach(([a,b],k)=>{const en=suave(tramo(u,a,a+.32)),sa=suave(tramo(u,b-.28,b)),o=en*(1-sa);txs[k].style.opacity=o;txs[k].style.visibility=o<.01?'hidden':'visible';});
  const ne=suave(tramo(u,3.5,3.85)),ns=suave(tramo(u,5.45,5.75)),q=suave(cuentaHoras=lim(cuentaHoras+(hondo>4.2?dt/2.6:0))),n=Math.round(45+123*q);num.style.opacity=ne*(1-ns);num.style.visibility=ne*(1-ns)<.01?'hidden':'visible';
  if(out.textContent!==String(n)){out.textContent=n;orden.forEach((h,k)=>hs[h].classList.toggle('on',k<n-45))}num.classList.toggle('ya',q>=.98);
  hondo=Math.max(hondo,u);const nuevo=u>=hondo-.01,listos=UM.filter((a)=>hondo>a).length;
  if(!escena)return;monta(esc);escena.talla(W,E,pr());
  /* Entrada, respiración, inercia del scroll y cursor */
  entra+=(1-entra)*(1-Math.exp(-dt*2.2));const vivo=pausa?0:1,j=1-Math.exp(-dt*2.5);px+=(mx-px)*j;py+=(my-py)*j;
  if(entra>.55&&salidos<listos&&(espera-=dt)<=0){salidos++;espera=BOT.includes(salidos)?1.15:.8}
  const nota=u>8.42;if(nota&&!habia)tNota=0;habia=nota;tNota+=dt;const vib=nota&&tNota<.75?Math.sin(tNota*75)*.022*(1-tNota/.75):0;
  const i=lim(vel,-3,3),en=1-Math.pow(entra,1);
  escena.cuadroViaje({x:e.x+vib*90,y:e.y+Math.sin(t*.6)*2*vivo+en*H*.7,al:e.al,rx:e.rx+Math.sin(t*.45)*.008*vivo-i*.012+py*.03,ry:e.ry+Math.sin(t*.35)*.012*vivo+i*.015+px*.07-en*1.1,rz:e.rz+Math.sin(t*.4+1)*.004*vivo+vib,
    msg:UM.map((_,k)=>k<salidos&&entra>.55),hora:u<1.42?0:u<2.76?1:2,escribe:salidos<listos?(BOT.includes(salidos)?salidos:-1):!nuevo?-1:u>1.12&&u<1.5?1:u>2.08&&u<2.32?4:-1,cita:hondo>6.42,nota:hondo>8.42},dt,t);
};
const dibujaFin=(dt,t)=>{const r=fin3.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;monta(fin3);const w=W,h=fin3.clientHeight;escena.talla(w,h,pr());
  const a=suave(lim((innerHeight-r.top)/(h*.95))),j=1-Math.exp(-dt*5);px+=(mx-px)*j;py+=(my-py)*j;const al=corto?h*1.06:h*1.16,v=pausa?0:1,ab=corto?Math.min(w*.47,al*.4):al*.52;
  const f=(k,s)=>[w/2+s*ab*a,al/2+h*(.05+Math.abs(s)*.09)+(1-a)*h*.35+Math.sin(t*1.1+k*1.7)*7*v,al*(1-Math.abs(s)*.13),.03+py*.05+Math.sin(t*.8+k)*.015*v,-s*mez(1.5,.42,a)+px*.14+Math.sin(t*.7+k*1.3)*.05*v,-s*.05*a];escena.cuadroFinal([f(0,-1),f(1,0),f(2,1)])};

/* Secciones que crecen y línea de pasos siguen el scroll; las tarjetas, al asomarse, terminan de llegar solas */
const crece=$$('.crece'),alza=$$('.caja,.plan'),linea=$('.linea'),pasos=$$('.tres>div'),filas=$$('.fila');
const secciones=(dt)=>{const h=innerHeight;
  crece.forEach((e)=>{if(!vistos.has(e))return;const t=e._c=Math.max(e._c||0,suave(lim((h-e.getBoundingClientRect().top)/(h*.75))));const m=(1-t)*(corto?16:70);e.style.clipPath=t>=1?'none':`inset(0 ${m}px 0 ${m}px round ${(1-t)*44+.01}px ${(1-t)*44+.01}px 0 0)`});
  alza.forEach((e)=>{if(e._t===1||!vistos.has(e.parentNode))return;const y=e.parentNode.getBoundingClientRect().top+e.offsetTop-(e.offsetParent===e.parentNode?0:e.parentNode.offsetTop);e._ya||=y<h*.86;if(e._ya)e._p=lim((e._p||0)+dt/1.1);const t=e._t=suave(e._p||0);e.style.transform=t>=1?'':`translate3d(0,${(1-t)*28}px,0)`;e.style.opacity=lim(t*1.6)});
  if(vistos.has(linea.parentNode)){const r=linea.parentNode.getBoundingClientRect(),t=linea._t=Math.max(linea._t||0,lim((h*.82-r.top)/(corto?r.height:h*.42)));linea.style.setProperty('--l',t);pasos.forEach((p,k)=>p.classList.toggle('on',t>(corto?k/3+.04:k/3+.02)))}
  filas.forEach((f,k)=>{if(!vistos.has(f))return;const s=k?1:-1,a=f.scrollWidth/2;f._x=(f._x??0)+(pausa?0:16*dt);if(f._x>a)f._x-=a;f.style.transform=`translate3d(${s<0?-f._x:f._x-a}px,0,0)`})};
if(quieto){out.textContent='168';num.classList.add('ya');hs.forEach((h)=>h.classList.add('on'))}
else{
  [viaje,fin3,...crece,...filas,...new Set(alza.map((e)=>e.parentNode)),linea.parentNode].forEach((e)=>ojo.observe(e));
  mide();salta();addEventListener('resize',mide);document.fonts?.ready.then(mide);
  if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',(e)=>{mx=e.clientX/W*2-1;my=e.clientY/innerHeight*2-1},{passive:true});
  let ant=0,sigue=true;const tic=(ms)=>{if(!sigue)return;requestAnimationFrame(tic);const real=(ms-ant)/1000||.016,dt=Math.min(.05,Math.max(.004,real));ant=ms;
    H+=(Math.min(innerHeight,E)-H)*(1-Math.exp(-dt*6));
    /* Con el chat abierto la página espera quieta detrás */
    if(document.body.classList.contains('chat-abierto'))return;
    if(vistos.has(viaje))dibujaViaje(dt,ms/1000);else{salta();if(escena&&vistos.has(fin3))dibujaFin(dt,ms/1000)}
    secciones(dt);
    /* Si el equipo no alcanza, baja la nitidez antes que la fluidez */
    if(escena&&real<.2){suma+=real;if(++cuenta===50){if(suma/50>.024&&calidad>1.1)calidad=Math.max(1.1,calidad*.82);suma=cuenta=0}}};
  requestAnimationFrame(tic);
  const guion=(src)=>new Promise((ok,mal)=>{const g=document.createElement('script');g.src=src;g.onload=ok;g.onerror=mal;document.head.append(g)});
  Promise.all([guion('/landing/escena.js'),guion('/landing/texturas.js'),Promise.resolve(document.fonts?.load('600 104px Inter')).catch(()=>{})]).then(()=>ESCENA.crea(TEX)).then((x)=>{escena=x;suma=cuenta=0;raiz.classList.add('lista')}).catch(()=>{
    /* Sin escena 3D: queda la página estática, sin rastros del movimiento */
    sigue=false;raiz.classList.replace('js','quieto');[tit,num,...txs,...discos,...crece,...alza].forEach((e)=>e.removeAttribute('style'));out.textContent='168';num.classList.add('ya')});
}

/* Escenas cortas de las tarjetas: corren una vez, con calma, y quedan quietas */
const LENTO=2.1;
$$('[data-loop]').forEach((c)=>{const ps=[...c.querySelectorAll('[data-t]')];if(quieto){ps.forEach((p)=>!p.dataset.h&&p.classList.add('v'));return}let ts=[],listo=false;
  const va=()=>{ts.forEach(clearTimeout);ts=[];ps.forEach((p)=>p.classList.remove('v'));ps.forEach((p)=>{ts.push(setTimeout(()=>p.classList.add('v'),p.dataset.t*LENTO));if(p.dataset.h)ts.push(setTimeout(()=>p.classList.remove('v'),p.dataset.h*LENTO))});
    ts.push(setTimeout(()=>{listo=true},Math.max(...ps.map((p)=>p.dataset.t*LENTO))))};
  c.alVer=(v)=>{if(listo)return;if(v)va();else{ts.forEach(clearTimeout);ps.forEach((p)=>p.classList.remove('v'))}};ojo.observe(c)});
const bp=$('.pausa');bp.addEventListener('click',()=>{pausa=!pausa;raiz.classList.toggle('detenido',pausa);bp.setAttribute('aria-pressed',pausa);bp.setAttribute('aria-label',pausa?'Reanudar animaciones':'Pausar animaciones')});

/* Rubros: la conversación se escribe sola; para ver otro rubro, la persona lo elige */
const bs=$$('.tabs button'),R=bs.map((b)=>[b.id.slice(2),,,b.dataset.q,b.dataset.a]),marca=$('.tabs u'),c=$('#conv');let tms=[],act=1,visto=false;const luego=(f,t)=>tms.push(setTimeout(f,t));
const mueve=()=>{const b=$('.tabs [aria-selected=true]');marca.style.setProperty('--x',b.offsetLeft+'px');marca.style.setProperty('--y',b.offsetTop+'px');marca.style.setProperty('--w',b.offsetWidth+'px')};
const globo=(q,t)=>{const p=document.createElement('p');p.className=q;if(t)p.textContent=t;else p.append(...[1,2,3].map(()=>document.createElement('i')));return p};
const el=(k)=>{act=k;const r=R[k];tms.forEach(clearTimeout);tms=[];bs.forEach((b,n)=>{b.setAttribute('aria-selected',n===k);b.tabIndex=n===k?0:-1});mueve();const caja=bs[k].parentNode;if(caja.scrollWidth>caja.clientWidth)caja.scrollTo({left:bs[k].offsetLeft-60,behavior:quieto?'auto':'smooth'});
  c.setAttribute('aria-labelledby','t-'+r[0]);$('#ir').href='/demo?rubro='+r[0];if(quieto)return c.replaceChildren(globo('a',r[3]),globo('b',r[4]));
  const a=globo('a',r[3]),t=globo('b t');a.setAttribute('aria-label',r[3]);const ls=[...r[3]].map((x)=>{const s=document.createElement('span');s.textContent=x;return s});a.replaceChildren(...ls);c.replaceChildren(a);
  ls.forEach((s,n)=>luego(()=>s.classList.add('v'),300+n*48));const f=420+ls.length*48;luego(()=>c.append(t),f+450);luego(()=>t.replaceWith(globo('b',r[4])),f+2100)};
const elige=(k)=>el(k);
bs.forEach((b,k)=>{b.addEventListener('click',()=>elige(k));b.addEventListener('keydown',(e)=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();const n=(k+d+bs.length)%bs.length;elige(n);bs[n].focus()}})});
/* Se escribe una vez, al llegar; después queda quieta para leerla */
if(!quieto){c.alVer=(v)=>{if(v&&!visto){visto=true;el(act)}};ojo.observe(c)}
mueve();addEventListener('resize',mueve);document.fonts?.ready.then(mueve);
const m=$('.menu');m.querySelectorAll('a').forEach((a)=>a.addEventListener('click',()=>{m.open=false}));addEventListener('keydown',(e)=>{if(e.key==='Escape')m.open=false});
}
