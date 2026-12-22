// Teléfono 3D en vivo. Unidades: la pantalla mide 393x852 puntos; el teléfono 7.15x15.
import {Shape,WebGLRenderer,ACESFilmicToneMapping,Scene,Color,Mesh,Group,PlaneGeometry,CircleGeometry,ShapeGeometry,ExtrudeGeometry,CapsuleGeometry,CylinderGeometry,MeshBasicMaterial,MeshStandardMaterial,PMREMGenerator,PerspectiveCamera,Texture,CanvasTexture,SRGBColorSpace,DoubleSide} from 'three';
const W=7.15,H=15,D=.8,SW=W-.44,U=SW/393,SH=852*U,Z=D/2+.012;
const rr=(w,h,r)=>{const s=new Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s};
/* Se arma por partes, cediendo el hilo entre una y otra, para que la página siga respondiendo mientras carga */
const cede=()=>new Promise((r)=>setTimeout(r));
export const crea=async(T)=>{
  /* Las 19 imágenes se piden todas juntas desde el principio; cada pieza espera solo la suya */
  const imgs=new Map(),carga=(s)=>{if(!imgs.has(s)){const i=new Image();i.src=s;imgs.set(s,i.decode().then(()=>i))}return imgs.get(s)};
  [...Object.values(T.f),...[...T.m,...T.h,T.t,T.cita,T.nota].map((p)=>p.s)].forEach(carga);
  const R=new WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});R.toneMapping=ACESFilmicToneMapping;
  const env=new Scene();env.background=new Color(0x020203);
  const luz=(x,y,z,w,h,i,c=0xffffff)=>{const m=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({color:new Color(c).multiplyScalar(i),side:DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
  luz(-9,3,1,3,14,9);luz(9,3,-1,2.4,14,11);luz(0,10,2,14,3,5);luz(-6,1,-9,2,12,7);luz(6,0,-9,2,12,7);luz(0,-9,3,12,2,1.2,0xffd9c8);
  await cede();const envMap=new PMREMGenerator(R).fromScene(env,.02).texture;await cede();
  const tex=async(s)=>{const i=await carga(s);const t=new Texture(i);t.colorSpace=SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;await cede();R.initTexture(t);return t};
  const f=Object.fromEntries(await Promise.all(Object.entries(T.f).map(async([k,s])=>[k,await tex(s)])));
  const uv=(g,w,h)=>{const a=g.attributes.position,u=g.attributes.uv;for(let i=0;i<a.count;i++)u.setXY(i,a.getX(i)/w+.5,a.getY(i)/h+.5);return g};
  const std=(color,metalness,roughness,envMapIntensity=1)=>new MeshStandardMaterial({color,metalness,roughness,envMap,envMapIntensity});
  const marco=new ExtrudeGeometry(rr(W-.28,H-.28,1),{depth:D-.28,bevelEnabled:true,bevelThickness:.14,bevelSize:.14,bevelSegments:8,curveSegments:32});marco.translate(0,0,-(D-.28)/2);
  const cara=new ShapeGeometry(rr(W-.16,H-.16,1.06),32),pant=uv(new ShapeGeometry(rr(SW,SH,.93),32),SW,SH);
  const metal=std(0x77736f,1,.27,1.25),vidrio=std(0,0,.08,.5),boton=std(0x6d6965,1,.3),atras=std(0xbd3d04,.25,.38,2.1),lente=std(0x05070f,.4,.08,1.4);
  atras.toneMapped=false;atras.color.set(0xcc4306);atras.emissive.set(0xcc4306);atras.emissiveIntensity=.82;atras.envMapIntensity=.4;atras.roughness=.55;atras.metalness=0;
  const lc=document.createElement('canvas');lc.width=1024;lc.height=160;const lx=lc.getContext('2d');lx.font='600 104px -apple-system,Inter,sans-serif';lx.textAlign='center';lx.textBaseline='middle';lx.fillStyle='#fff';lx.letterSpacing='-3px';lx.fillText('Atiéndeme la Pyme',512,84);const logo=new CanvasTexture(lc);logo.colorSpace=SRGBColorSpace;
  const fono=(n)=>{const g=new Group();g.add(new Mesh(marco,metal));const v=new Mesh(cara,vidrio);v.position.z=D/2+.004;g.add(v);
    const s=new Mesh(pant,new MeshBasicMaterial({map:f[n],toneMapped:false}));s.position.z=Z;g.add(s);g.pantalla=s.material;
    const b=new Mesh(cara,atras);b.rotation.y=Math.PI;b.position.z=-D/2-.004;g.add(b);
    const l=new Mesh(new PlaneGeometry(4.6,.72),new MeshBasicMaterial({map:logo,transparent:true,toneMapped:false}));l.rotation.y=Math.PI;l.position.z=-D/2-.02;g.add(l);
    const isla=new Mesh(new CapsuleGeometry(.72,3.6,8,28),atras);isla.rotation.z=Math.PI/2;isla.scale.z=.3;isla.position.set(0,5.7,-D/2-.03);g.add(isla);
    for(const x of[-1.75,0,1.75]){const c=new Mesh(new CylinderGeometry(.5,.54,.22,36),x?lente:metal);c.rotation.x=Math.PI/2;c.position.set(x,5.7,-D/2-.27);if(!x)c.scale.setScalar(.45);g.add(c)}
    for(const[x,y,h]of[[-W/2,4.6,.45],[-W/2,3.1,.95],[-W/2,1.6,.95],[W/2,2.7,1.5]]){const m=new Mesh(new CapsuleGeometry(.13,h,6,14),boton);m.scale.x=.55;m.position.set(x,y,0);g.add(m)}return g};
  /* Pieza que sale de la pantalla y se asienta: v va de 0 a 1 con resorte */
  let orden=1;const pieza=async(p,g)=>{const m=new Mesh(new PlaneGeometry(p.w*U,p.h*U),new MeshBasicMaterial({map:await tex(p.s),transparent:true,toneMapped:false,depthWrite:false}));m.position.set((p.x+p.w/2-196.5)*U,(426-p.y-p.h/2)*U,Z+.02);m.renderOrder=orden++;g.add(m);return{m,v:0,d:0,on:false,sale:2.6}};
  const uno=fono('chat'),pz={m:[],h:[]};
  for(const p of T.m)pz.m.push(await pieza(p,uno));for(const p of T.h)pz.h.push(await pieza(p,uno));
  pz.t=await pieza(T.t,uno);pz.cita=await pieza(T.cita,uno);pz.nota=await pieza(T.nota,uno);pz.cita.sale=5;pz.nota.sale=5;
  const puntos=[0,1,2].map((k)=>{const d=new Mesh(new CircleGeometry(4*U,20),new MeshBasicMaterial({color:0x8e8e93,toneMapped:false,transparent:true}));d.position.set((k-1)*13*U,0,.01);d.renderOrder=90;pz.t.m.add(d);return d});
  const yT=(k)=>(426-T.m[k].y-T.t.h/2)*U;
  const resorte=(p,dt,k=70,c=16)=>{const a=((p.on?1:0)-p.v)*k-p.d*c;p.d+=a*dt;p.v+=p.d*dt;const v=p.v,m=p.m;m.visible=v>.02;if(!m.visible)return;m.scale.setScalar(Math.max(.01,.45+.55*v));m.position.z=Z+.02+Math.max(0,1-v)*p.sale;m.material.opacity=Math.max(0,Math.min(1,v*2.2))};
  const lc2=document.createElement('canvas');lc2.width=lc2.height=128;const sx=lc2.getContext('2d'),gr=sx.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(5,10,35,.55)');gr.addColorStop(.55,'rgba(5,10,35,.2)');gr.addColorStop(1,'rgba(5,10,35,0)');sx.fillStyle=gr;sx.fillRect(0,0,128,128);const somT=new CanvasTexture(lc2);
  const sombra=()=>{const m=new Mesh(new PlaneGeometry(1,1),new MeshBasicMaterial({map:somT,transparent:true,depthWrite:false,toneMapped:false}));m.renderOrder=-1;return m};
  const viaje=new Scene();viaje.add(uno);const so=sombra();viaje.add(so);
  let fin=null;const final=()=>{if(fin)return fin;const s=new Scene(),l=['B','A','lleno'].map(fono);l.forEach((x)=>s.add(x));return fin={s,l}};
  const cam=new PerspectiveCamera(18,1,1,200);cam.position.z=52.5;const MUNDO=2*52.5*Math.tan(Math.PI/20);
  let ancho=0,alto=0,pr=0;
  const talla=(w,h,r)=>{if(w===ancho&&h===alto&&r===pr)return;ancho=w;alto=h;pr=r;R.setPixelRatio(r);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
  /* px, py: centro en pixeles; al: alto del teléfono en pixeles */
  const pon=(g,px,py,al,rx,ry,rz)=>{const e=alto/MUNDO;g.position.set((px-ancho/2)/e,(alto/2-py)/e,0);g.scale.setScalar(al/H/e);g.rotation.set(rx,ry,rz,'YXZ')};
  await cede();await R.compileAsync(viaje,cam);
  return{lienzo:R.domElement,R,talla,final,pz,
    cuadroViaje(e,dt,t){pon(uno,e.x,e.y,e.al,e.rx,e.ry,e.rz);const s=uno.scale.x;so.position.copy(uno.position);so.position.y-=1.1*s;so.position.z=-3;so.scale.set((4+8*Math.abs(Math.cos(e.ry)))*s,18*s,1);
      const c=Math.max(0,Math.min(2,Math.floor((e.ry+Math.PI)/(2*Math.PI))));uno.pantalla.map=[f.chat,f.agenda,f.aviso][c];
      pz.m.forEach((p,k)=>{p.on=e.msg[k];resorte(p,dt)});pz.h.forEach((p,k)=>{p.v=1;p.on=true;resorte(p,dt);p.m.visible=c===0&&k===e.hora});
      pz.t.on=e.escribe>=0;if(pz.t.on)pz.t.m.position.y=yT(e.escribe);resorte(pz.t,dt,110,20);puntos.forEach((d,k)=>{const o=Math.max(0,Math.sin(t*4.5-k*.9));d.position.y=o*4*U;d.material.opacity=(.45+.55*o)*Math.min(1,pz.t.v)});
      pz.cita.on=e.cita;resorte(pz.cita,dt,50,13);pz.nota.on=e.nota;resorte(pz.nota,dt,60,14);
      if(c!==0){pz.m.forEach((p)=>{p.m.visible=false});pz.t.m.visible=false}if(c!==1)pz.cita.m.visible=false;if(c!==2)pz.nota.m.visible=false;
      R.render(viaje,cam)},
    cuadroFinal(ps){const F=final();F.l.forEach((g,k)=>pon(g,...ps[k]));F.l[1].position.z=2;R.render(F.s,cam)}};
};
