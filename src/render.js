'use strict';
// ───────── imágenes ─────────
const SRC={nubes:'assets/nubes.webp',constitucion:'assets/constitucion.webp',constitucion_cielo:'assets/constitucion_cielo.webp',obelisco:'assets/obelisco.webp',obelisco_cielo:'assets/obelisco_cielo.webp',avenida:'assets/avenida.webp',avenida_cielo:'assets/avenida_cielo.webp',interior:'assets/interior.webp',plaza:'assets/plaza.webp',plaza_piso:'assets/plaza_piso.webp',mayo:'assets/mayo.webp',mayo_piso:'assets/mayo_piso.webp',mayo_frente:'assets/mayo_frente.webp',alto:'assets/alto.webp',alto_frente:'assets/alto_frente.webp',alto_obj:'assets/alto_obj.webp',props:'assets/props.webp',jets:'assets/jets.webp',plaza_cielo:'assets/plaza_cielo.webp',mayo_cielo:'assets/mayo_cielo.webp',soldado:'assets/soldado.webp',sprites:'assets/sprites.webp',camiones:'assets/camiones.webp',
 // Kilómetro cero y Luces en la avenida (herramientas/empaquetar-nano.mjs)
 enlace:'assets/enlace.webp',
 // Hojas por cuadros (herramientas/empaquetar_hojas.py)
 giro:'assets/giro.webp',escotilla:'assets/escotilla.webp',congreso_roto:'assets/congreso_roto.webp',atacante:'assets/atacante.webp',abanderado_corre:'assets/abanderado_corre.webp',asaltante:'assets/asaltante.webp',cuadrilla:'assets/cuadrilla.webp',taller:'assets/taller.webp',heli:'assets/heli.webp',heli_restos:'assets/heli_restos.webp',baliza:'assets/baliza.webp',refuerzos:'assets/refuerzos.webp',abanderado:'assets/abanderado.webp',mastiles:'assets/mastiles.webp',alto_frente_roto:'assets/alto_frente_roto.webp',amanecer:'assets/amanecer.webp',
 puestos:'assets/puestos.webp',defensa:'assets/defensa.webp',brecha:'assets/brecha.webp',
 chatarra:'assets/restos.webp',columna:'assets/columna.webp',cupula:'assets/cupula.webp',
 tirador:'assets/tirador.webp',vigia:'assets/vigia.webp',
 // Último tren (Nano Banana, procesados con herramientas/procesar_nano.py)
 tren_coche:'assets/tren_coche.webp',tren_locomotora:'assets/tren_locomotora.webp',pasajeros_ventanilla:'assets/pasajeros_ventanilla.webp',guarda_farol:'assets/guarda_farol.webp',
 pasajero_valija:'assets/pasajero_valija.webp',pasajero_madre:'assets/pasajero_madre.webp',pasajero_mochila:'assets/pasajero_mochila.webp',pasajero_anciano:'assets/pasajero_anciano.webp',pasajero_bulto:'assets/pasajero_bulto.webp',
 humo_tren:'assets/humo_tren.webp',chispas_rieles:'assets/chispas_rieles.webp',paves_legion:'assets/paves_legion.webp',vineta_ultimo_tren:'assets/vineta_ultimo_tren.webp',bomba_zapador:'assets/bomba_zapador.webp',
 // Jefes
 organo:'assets/organo.webp',retratos:'assets/retratos.webp',equipo:'assets/equipo.webp',festejo:'assets/festejo.webp'};
const IMG={};for(const k in SRC){IMG[k]=new Image();IMG[k].src=SRC[k]}
const TAU=Math.PI*2;
const mk=(w,h,fn)=>{const e=document.createElement('canvas');e.width=w;e.height=h;fn(e.getContext('2d'),w,h);return e};
const soft=(rgb,core)=>mk(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);if(core)r.addColorStop(0,'#fff');r.addColorStop(core?.16:0,'rgba('+rgb+','+(core?.85:1)+')');r.addColorStop(.45,'rgba('+rgb+',.28)');r.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const GLOW={rojo:soft('255,40,16',1),naranja:soft('255,140,30',1),oro:soft('255,205,90',1),verde:soft('60,255,90',1),violeta:soft('200,70,255',1),azul:soft('120,180,255',1),calor:soft('255,120,40'),negro:soft('0,0,0')};
const EYE={demoledor:GLOW.naranja,capitan:GLOW.violeta,soldado:GLOW.rojo,granadero:GLOW.oro,tirador:GLOW.verde,pesado:GLOW.violeta,jefe:soft('50,220,255',1)};
// nubes: ruido fractal con volumen (luz desde arriba) y borde deshilachado
const puffs=(a,b,hard=1)=>Array.from({length:4},()=>mk(128,128,g=>{
 const G=Array.from({length:4},()=>Float32Array.from({length:1089},()=>Math.random())),
 nz=(o,x,y)=>{const i=x|0,j=y|0,u=smooth(x-i),v=smooth(y-j),A=G[o],w=33,m=(p,q)=>A[(q%32)*w+(p%32)];return lerp(lerp(m(i,j),m(i+1,j),u),lerp(m(i,j+1),m(i+1,j+1),u),v)},
 fb=(x,y)=>nz(0,x*3.2,y*3.2)*.5+nz(1,x*6.7,y*6.7)*.27+nz(2,x*13,y*13)*.15+nz(3,x*25,y*25)*.08;
 const im=g.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const d=Math.hypot(x-64,y-64)/64,n=fb(x/128+1,y/128+1),al=smooth((1-d*1.04+(n-.5)*1.15)*1.7*hard-.28)*(d<1?smooth((1-d)*5):0),up=fb(x/128+1,(y-7)/128+1);
  const l=clamp(.5+(n-up)*4.2+(.5-y/128)*.55,0,1),k=(y*128+x)*4;for(let q=0;q<3;q++)im.data[k+q]=lerp(a[q],b[q],l);im.data[k+3]=al*255;
 }
 g.putImageData(im,0,0)}));
const PUFF={smoke:puffs([17,15,17],[84,78,82]),dust:puffs([92,82,70],[178,165,146]),fire:puffs([225,52,4],[255,196,84],1.15),blood:puffs([92,4,4],[176,16,12]),water:puffs([120,140,170],[200,215,235])};
const FLASH=Array.from({length:4},()=>mk(256,256,g=>{
 g.translate(128,128);const n=7+(Math.random()*4|0);
 for(let i=0;i<n;i++){g.save();g.rotate(i/n*TAU+rand(-.25,.25));const l=rand(55,122),w=rand(8,17),q=g.createLinearGradient(0,0,l,0);q.addColorStop(0,'rgba(255,250,215,1)');q.addColorStop(.35,'rgba(255,196,84,.85)');q.addColorStop(1,'rgba(255,90,10,0)');g.fillStyle=q;g.beginPath();g.moveTo(0,-w);g.quadraticCurveTo(l*.5,-w*.6,l,0);g.quadraticCurveTo(l*.5,w*.6,0,w);g.fill();g.restore()}
 const r=g.createRadialGradient(0,0,0,0,0,60);r.addColorStop(0,'#fff');r.addColorStop(.4,'rgba(255,232,160,.95)');r.addColorStop(1,'rgba(255,140,20,0)');g.fillStyle=r;g.fillRect(-64,-64,128,128)}));
function spr(im,x,y,w,h=w,a=1,rot=0){if(a<=0)return;c.globalAlpha=Math.min(1,a);if(rot){c.save();c.translate(x,y);c.rotate(rot);c.drawImage(im,-w/2,-h/2,w,h);c.restore()}else c.drawImage(im,x-w/2,y-h/2,w,h);c.globalAlpha=1}
const add=fn=>{c.globalCompositeOperation='lighter';fn();c.globalCompositeOperation='source-over'};
function line(x,y,u,v,color,w=2){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
const prop=(n,x,y,w,h)=>{const e=ART.props[n];c.drawImage(IMG.props,e.x,e.y,e.w,e.h,x,y,w,h)};

// ───────── esqueleto ─────────
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const trs=(x,y,r,sx,sy)=>{const a=Math.cos(r),b=Math.sin(r);return[a*sx,b*sx,-b*sy,a*sy,x,y]};
const rotAt=(x,y,r)=>{const a=Math.cos(r),b=Math.sin(r);return[a,b,-b,a,x-a*x+b*y,y-b*x-a*y]};
const app=(m,x,y)=>({x:m[0]*x+m[2]*y+m[4],y:m[1]*x+m[3]*y+m[5]});
function bone(A,B,a,b,k){ // lleva el hueso a-b del sprite a A-B en pantalla, con escorzo
 const l=Math.hypot(B.x-A.x,B.y-A.y),l0=Math.hypot(b[0]-a[0],b[1]-a[1]),r0=Math.atan2(b[1]-a[1],b[0]-a[0]);
 return mul(mul(trs(A.x,A.y,Math.atan2(B.y-A.y,B.x-A.x),Math.max(k*.42,l/l0),k),trs(0,0,-r0,1,1)),[1,0,0,1,-a[0],-a[1]]);
}
const REST=[{hip:[135,282],knee:[106,382],ank:[76,520],n:'L'},{hip:[222,282],knee:[264,404],ank:[284,520],n:'R'}];
const keyf=(t,ks)=>{for(let i=1;i<ks.length;i++)if(t<=ks[i][0])return lerp(ks[i-1][1],ks[i][1],smooth((t-ks[i-1][0])/(ks[i][0]-ks[i-1][0])));return ks.at(-1)[1]};
function poseFoe(f){
 const v=Math.hypot(f.vx,f.vz),z=f.size,s=sOf(f.Z),k=s/PXM*z,run=!f.dead&&v>.6;
 const bob=run?Math.abs(Math.sin(f.ph*TAU))*.045*Math.min(1,v/3):0,sway=f.dead?0:run?Math.sin(f.ph*TAU)*.05:Math.sin(f.age*1.7+f.ph)*.012;
 const alto=f.alto||0,P=proj(f.X,f.h+bob+alto,f.Z),sq=lerp(1,.82,f.yaw*(v>.3?Math.abs(f.vx)/v:0)),hun=f.dead?1:lerp(.88,1,clamp(f.h/.75,0,1));
 const respira=f.dead?1:1+Math.sin(f.age*2.6+f.ph)*.008;
 const T=mul(trs(P.x,P.y,f.lean+sway,k*sq,k*hun*respira),[1,0,0,1,-178,-282]);
 const gesto=gestoImpacto(f),g=f.reaccion;
 const cuello=gesto&&g.zona==='cabeza'?g.lado*gesto*(f.dead?.47:.34):0;
 const th=f.thr,hm=mul(T,mul([1,0,0,1,0,f.gun*7],rotAt(176,94,cuello-f.lean*.45+(f.dead?f.fall*.4*Math.min(1,f.dead*4):Math.sin(f.age*1.1+f.ph)*.03))));
 const rc=1+.05*f.recoil,A=mul(T,mul([rc,0,0,rc,(1-rc)*170,(1-rc)*115-f.recoil*4+f.gun*20],rotAt(175,112,f.gun*.36+(f.dead?f.fall*.5:0)+f.recoil*rand(-.02,.02))));
 const gm=th>=0?mul(A,rotAt(100,98,-.35*keyf(th,[[0,0],[.2,1],[.8,1],[1,0]]))):A;
 let um=A,fm=A;
 if(th>=0){um=mul(T,rotAt(250,96,keyf(th,[[0,0],[.28,-1.75],[.56,-2.05],[.7,-.9],[.8,-.75],[1,0]])));fm=mul(um,rotAt(248,188,keyf(th,[[0,0],[.28,2.75],[.56,3.15],[.7,1.3],[.8,.9],[1,0]])))}
 else if(gesto&&g.zona==='torso'){
  um=mul(A,rotAt(250,96,-.32*gesto));
  fm=mul(um,rotAt(248,188,.55*gesto));
 }
 const face=v>.5?[f.vx/v,f.vz/v]:[0,-1],legs=[],L1=.41*z,L2=.43*z;
 const suelo=smooth(f.asentado||0);
 f.feet.forEach((o,i)=>{
  const r=REST[i],sd=i?1:-1,hS=app(T,...r.hip),H=[worldX(hS.x,f.Z),worldY(hS.y,f.Z),f.Z];
  let an=f.air?[f.X-Math.sin(f.lean)*.7+sd*.16,f.h-Math.cos(f.lean)*.7+Math.sin(f.age*9+i*2)*.08,f.Z]:[o.X,o.Y+alto+(f.down?.09:.2)*z,o.Z];
  if(gesto&&g.zona==='pierna'&&sd===g.lado&&!f.down){
   an[0]+=sd*.15*gesto;an[1]+=.14*gesto;an[2]+=.24*gesto;
  }
  let d=[an[0]-H[0],an[1]-H[1],an[2]-H[2]],D=Math.hypot(...d)||.01;const mx=L1+L2-.012;
  if(D>mx){d=d.map(q=>q*mx/D);D=mx;an=H.map((q,j)=>q+d[j])}
  const n=d.map(q=>q/D),a=clamp((L1*L1-L2*L2+D*D)/(2*D),-L1,L1),h=Math.sqrt(Math.max(0,L1*L1-a*a));
  let p=[lerp(face[0]+sd*(v>.5?.12:.62),0,suelo),.25,lerp(face[1],-1,suelo)];const dt=p[0]*n[0]+p[1]*n[1]+p[2]*n[2];p=p.map((q,j)=>q-n[j]*dt);const pl=Math.hypot(...p)||1;
  const K=H.map((q,j)=>q+n[j]*a+p[j]/pl*h),kS=proj(...K),aS=proj(...an);
  const tilt=f.dead?f.lean*.75:(o.on?0:Math.sin(Math.PI*clamp(o.sw,0,1))*.5*(Math.abs(f.vx)>.5?Math.sign(f.vx):-sd*.4));
  legs.push({z:o.Z,r,thigh:bone(hS,kS,r.hip,r.knee,k),shin:bone(kS,aS,r.knee,r.ank,k),foot:mul(trs(aS.x,aS.y,tilt,k,k),[1,0,0,1,-r.ank[0],-r.ank[1]]),pts:[hS.x,hS.y,kS.x,kS.y,aS.x,aS.y]});
 });
 legs.sort((a,b)=>b.z-a.z);
 const hd=app(hm,176,50),nk=app(T,177,122),pv=app(T,178,268),mz=app(gm,164,116),hand=app(fm,164,136);
 f.pose={k,s,T,hm,um,fm,gm,legsM:legs,legs:legs.map(l=>l.pts),hx:hd.x,hy:hd.y,hr:45*k,nx:nk.x,ny:nk.y,px:pv.x,py:pv.y,r:70*k,muzzle:mz,hand,e1:app(hm,160,58),e2:app(hm,188,57),gy:proj(f.X,0,f.Z).y};
}
function piece(n,m,tipo){
 const b=ART.rig.boxes[n],jefe=tipo===KIND.jefe;
 c.save();c.transform(...m);
 c.drawImage(jefe?grafito():IMG.soldado,b[0],b[1]+(jefe?0:tipo.row*ART.rig.H),b[2],b[3],b[4],b[5],b[2],b[3]);c.restore()
}
function body(f,legs){
 const p=f.pose,w=f.k;
 if(legs)for(const l of p.legsM){piece('thigh'+l.r.n,l.thigh,w);piece('foot'+l.r.n,l.foot,w);piece('shin'+l.r.n,l.shin,w)}
 if(f.kind==='jefe')return cuerpoComandante(f);
 piece('torso',p.T,w);if(f.thr>=0){piece('head',p.hm,w);piece('gun',p.gm,w);piece('upL',p.um,w);piece('foreL',p.fm,w)}
 else{piece('head',p.hm,w);piece('upL',p.um,w);piece('foreL',p.fm,w);piece('gun',p.gm,w)}
}
function drawFoe(f){
 const p=f.pose;if(!p)return;const solo=cine?.m?.solo;
 // En la presentación de un jefe a pie, los que lo rodean se corren del plano.
 const alpha=f.vis*(solo&&solo!==f?clamp(1-cine.t*4,0,1):1)*(f.dead>4.2?clamp((5-f.dead)/.8,0,1):1),low=!f.dead&&f.cv&&f.h<.3,s=p.s;
 if(!low){
  for(const o of f.feet){const g=proj(o.X,0,o.Z),n=1-clamp(o.Y*2.2,0,.75);spr(GLOW.negro,g.x,g.y,s*.52*f.size,s*.14*f.size,alpha*.95*n)}
  spr(GLOW.negro,p.px,p.gy,s*1.5*f.size,s*.34*f.size,alpha*.8);
  c.save();c.globalAlpha=alpha*.15;c.translate(0,p.gy*1.72);c.scale(1,-.72);body(f,true);c.restore();
 }
 if(f.estela?.length)drawEstela(f);
 c.globalAlpha=alpha;body(f,!low);alRojo(f,!low);c.globalAlpha=alpha;if(f.kind==='jefe'){brillosComandante(f);drawEscudo(f)}if(f.kind==='demoledor'&&!f.dead)blindajeDemoledor(f);c.globalAlpha=1;
 if(f.flash>0)add(()=>{c.globalAlpha=alpha*(window.reducedMotion?.16:.32);body(f,!low);c.globalAlpha=1});
 if(f.paves)dibujarPaves(f,alpha);
 if(f.dead||alpha<=0)return;
 f.tarea?.dibujo?.(f,alpha); // carga de un saboteador, temporizadores de misión
 const aiming=(f.st==='peek'&&f.burst>0&&f.up>.05)||(f.st==='avance'&&!f.way.length&&f.tok)||(f.st==='plant'&&!f.mode)||f.lock>0;
 add(()=>{
  if(alpha<.02)return;
  const e=f.phase===4?GLOW.rojo:f.ojos||EYE[f.kind],r=f.phase?s*.29*f.size:Math.min(11,s*.14*f.size);
  const ojos=alpha*(f.phase?.8:.46)*(f.encendido??1);
  spr(e,p.e1.x,p.e1.y,r,r,ojos);spr(e,p.e2.x,p.e2.y,r,r,ojos);
  if(aiming&&f.muzzle<=0){const u=f.kind==='tirador'?f.lock:1-clamp(f.tm/.8,0,1),q=s*(.25+u*.75);spr(GLOW.oro,p.muzzle.x,p.muzzle.y,q,q,.25+u*.6);c.globalAlpha=.3+u*.6;line(p.muzzle.x-q*.8,p.muzzle.y,p.muzzle.x+q*.8,p.muzzle.y,'#fff0c0',1.5);c.globalAlpha=1}
  if(f.lock>0&&!camionFrena(worldX(p.muzzle.x,f.Z),worldY(p.muzzle.y,f.Z),f.Z,f.aimX)){const ex=nearPx(f.aimX),u=f.lock,hot=f.tm<.36;c.globalAlpha=hot?.95:.25+u*.45;line(p.muzzle.x,p.muzzle.y,ex,fpv?720:690,hot?'#d8ffdc':'#37ff62',hot?3.5:1.2+u*1.4);c.globalAlpha=1;spr(GLOW.verde,ex,fpv?720:690,60+u*60,60+u*60,.5)}
  if(f.muzzle>0){const q=s*(f.kind==='tirador'?2.3:1.55)*f.size;spr(pick(FLASH),p.muzzle.x,p.muzzle.y,q,q,1,rand(0,TAU));spr(GLOW.calor,p.muzzle.x,p.muzzle.y,q*2.2,q*2.2,.5)}
 });
 if(f.thr>.05&&f.thr<=.6&&!f.senal){const d=clamp(s*.40,40,70)*f.size;add(()=>spr(GLOW.rojo,p.hand.x,p.hand.y,d*2,d*2,.45+.4*Math.sin(time*28)));const e=ART.props.g0;c.drawImage(IMG.props,e.x,e.y,128,128,p.hand.x-d/2,p.hand.y-d*.62,d,d)}
 const top=p.hy-p.hr*1.5;
 if(!low&&f.st!=='hide'&&f.thr<0&&!aiming&&f.vis>.6&&!cine&&!f.tarea?.sabotaje){c.fillStyle='#ff6749';c.strokeStyle='#140d0b';c.lineWidth=2;c.beginPath();c.moveTo(p.hx-7,top-12);c.lineTo(p.hx+7,top-12);c.lineTo(p.hx,top-5);c.closePath();c.fill();c.stroke()}
 if((f.thr>=0||aiming)&&!cine){const a=f.thr>=0?'#ff5a3c':f.kind==='tirador'?'#4dff79':'#ffca38';c.fillStyle=a;c.strokeStyle='#000b';c.lineWidth=3;c.beginPath();const y=top-12+Math.sin(time*14)*2;c.moveTo(p.hx-9,y-9);c.lineTo(p.hx,y-4);c.lineTo(p.hx+9,y-9);c.lineTo(p.hx,y+6);c.closePath();c.stroke();c.fill()}
 if(f.kind!=='jefe'&&f.hp<f.max&&f.bar>0){const w=f.k.big?74:44;c.globalAlpha=clamp(f.bar*2,0,1);c.fillStyle='#000c';c.fillRect(p.hx-w/2-1,top-25,w+2,6);c.fillStyle=f.k.big?'#c86bff':'#ff5447';c.fillRect(p.hx-w/2,top-24,w*f.hp/f.max,4);c.globalAlpha=1}
}

// ───────── coberturas ─────────
const boxOf=(e,P,m=1)=>{const q=P.s/e.px*m;return{x:P.x-e.ox*q,y:P.y-e.oy*q,w:e.w*q,h:e.h*q}};
const tex=v=>v.img||(v.img=mk(v.e.w,v.e.h,g=>g.drawImage(IMG.props,v.e.x,v.e.y,v.e.w,v.e.h,0,0,v.e.w,v.e.h)));
function drawCover(v){
 const P=proj(v.X,0,v.Z),b=v.box=boxOf(v.e,P),im=tex(v);
 const wr=v.hp<=0;spr(GLOW.negro,b.x+b.w/2,P.y-P.s*.03,b.w*1.25,P.s*.62,wr?.6:1);
 c.save();c.globalAlpha=.13;c.translate(0,P.y*1.6);c.scale(1,-.6);c.drawImage(im,b.x,b.y,b.w,b.h);c.restore();
 if(v.jolt>.02){c.save();c.translate(P.x,P.y);c.rotate(rand(-1,1)*.012*v.jolt);c.drawImage(im,b.x-P.x+rand(-1,1)*v.jolt,b.y-P.y,b.w,b.h);c.restore()}
 else c.drawImage(im,b.x,b.y,b.w,b.h);
 if(Profundidad.activa())Profundidad.iluminarCobertura(v,im,b);
}
function bulletHole(v,px,py){
 const g=tex(v).getContext('2d'),b=v.box,x=(px-b.x)/b.w*v.e.w,y=(py-b.y)/b.h*v.e.h,r=rand(3.5,6.5)*(v.d.mat==='piedra'?1.5:1);
 g.save();g.globalCompositeOperation='source-atop';
 const q=g.createRadialGradient(x,y,0,x,y,r*2.1);q.addColorStop(0,'#050404');q.addColorStop(.4,'#0a0807e0');q.addColorStop(.5,v.d.mat==='metal'?'#b9b2a6a0':v.d.mat==='madera'?'#c79a6290':'#a89f9280');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x-r*2.2,y-r*2.2,r*4.4,r*4.4);
 if(v.d.mat==='piedra'||v.d.mat==='madera'){g.strokeStyle='#0a0706a0';g.lineWidth=1;for(let i=0;i<3;i++){const a=rand(0,TAU),l=r*rand(1.4,3);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l*.7);g.stroke()}}
 g.restore();
}

// ───────── partículas (en metros) ─────────
function puff(k,X,Y,Z,o){if(fx.length<620)fx.push({k,X,Y,Z,vx:0,vy:0,vz:0,r:.2,gr:.5,life:1,a:.6,im:Math.random()*4|0,rot:rand(0,TAU),vr:rand(-.8,.8),...o,max:o.life||1})}
const spark=(X,Y,Z,v,col,life=.35,g=9)=>fx.length<620&&fx.push({k:'spark',X,Y,Z,vx:rand(-v,v),vy:rand(-v*.35,v),vz:rand(-v,v)*.4,col,life:life*rand(.5,1.2),max:life,g});
function hitFx(m,X,Y,Z){
 if(m==='lejos'){for(let i=0;i<4;i++)spark(X,Y,Z,5,'#ffd27a',.25);puff('dust',X,Y,Z,{r:.35,gr:1.6,life:.5,a:.35,vy:.5});return}
 const metal=m==='metal';for(let i=0;i<(metal?9:4);i++)spark(X,Y,Z,metal?4.2:2.6,metal?'#ffe0a0':'#ffc069',.3);
 if(m!=='piso'||Math.random()<.5)puff(metal?'smoke':'dust',X,Y,Z,{vx:rand(-.4,.4),vy:rand(.2,.9),r:.1,gr:metal?.5:1,life:rand(.35,.6),a:metal?.3:.6});
 if(!metal)for(let i=0;i<4;i++)fx.push({k:'chip',X,Y,Z,vx:rand(-2,2),vy:rand(.6,3.4),vz:rand(-1.5,0),r:rand(.012,.035),col:m==='madera'?'#8a5c33':m==='arena'?'#a5885d':'#8d867c',rot:0,vr:rand(-20,20),life:.8,max:.8});
}
function splash(X,Z,n){
 for(let i=0;i<n;i++)if(fx.length<460)fx.push({k:'gota',X,Y:.02,Z,vx:rand(-.9,.9),vy:rand(.5,2.1),vz:rand(-.4,.4),life:rand(.15,.36),max:.36});
 ripples.push({X,Z,t:0,m:n>8?.55:.32});if(n>8)puff('water',X,.05,Z,{r:.15,gr:1,life:.4,a:.28,vy:.3});
}
function boomFx(X,Y,Z,q){
 lights.push({X,Y,Z,r:9*q,life:.28,max:.28});fx.push({k:'ring',X,Y,Z,r:.3,gr:17*q,life:.26,max:.26});
 for(let i=0;i<20;i++){const a=rand(0,TAU),v=rand(.6,4.6)*q;puff('fire',X+Math.cos(a)*.2*q,Y+rand(0,.4)*q,Z,{vx:Math.cos(a)*v,vy:Math.abs(Math.sin(a))*v*.95+.3,r:rand(.25,.62)*q,gr:rand(.7,1.9)*q,life:rand(.22,.6),a:.5,vr:rand(-3,3)})}
 for(let i=0;i<9;i++)puff('smoke',X+rand(-.5,.5)*q,Y+rand(.1,.8)*q,Z,{vx:rand(-1.2,1.2)*q,vy:rand(.5,2.3)*q,r:rand(.4,.85)*q,gr:rand(.7,1.4)*q,life:rand(.6,1.5),a:.55});
 for(let i=0;i<26;i++)spark(X,Y,Z,9*q,pick(['#ffe9b0','#ffb04a','#ff7a24']),.7,8);
 for(let i=0;i<14;i++)fx.push({k:'chip',X,Y,Z,vx:rand(-6,6)*q,vy:rand(2,8.5)*q,vz:rand(-3,3)*q,r:rand(.03,.085)*q,col:pick(['#3a342e','#5b5248','#1c1a1a']),rot:0,vr:rand(-20,20),life:rand(.8,1.6),max:1.6});
 if(Z>5&&Y<1.3)splash(X,Z,18);
}
function nearBoom(px,py){boomFx(worldX(px,NEARZ),worldY(py,NEARZ),NEARZ,.42)}
function sandFx(px){const X=worldX(px,NEARZ),Y=worldY(rand(795,825),NEARZ);puff('dust',X,Y,NEARZ,{r:.05,gr:.5,life:.5,a:.7,vy:.35,vx:rand(-.2,.2)});for(let i=0;i<5;i++)fx.push({k:'chip',X,Y,Z:NEARZ,vx:rand(-.8,.8),vy:rand(.4,1.7),vz:0,r:rand(.004,.011),col:'#a98a5c',rot:0,vr:9,life:.6,max:.6})}
let ripples=[],lights=[];
function stepFx(dt){
 for(const p of fx){
  if(p.espera>0){p.espera-=dt;continue}
  p.life-=dt;p.X+=p.vx*dt;p.Y+=p.vy*dt;p.Z=Math.max(1.6,p.Z+p.vz*dt||p.Z);
  if(p.k==='spark'||p.k==='gota')p.vy-=(p.g||9)*dt;
  else if(p.k==='chip'||p.k==='shard'){p.vy-=11*dt;p.rot+=p.vr*dt;if(p.sangre&&p.Y<.03&&p.vy<0&&p.Z>4){if(Math.random()<.4)charco(p.X,p.Z,p.r*rand(4,8));p.life=0}else if(p.Z>4&&p.Y<.03&&p.vy<0){p.Y=.03;p.vy*=-.3;p.vx*=.5;p.vz*=.5;p.vr*=.4}}
  else if(p.k==='ring')p.r+=p.gr*dt;
  else{p.r+=p.gr*dt;p.gr*=Math.exp(-2.4*dt);p.vx*=Math.exp(-2.2*dt);p.vy=p.vy*Math.exp(-2*dt)+(p.k==='fire'?1.4:p.k==='smoke'?.35:0)*dt;p.rot+=p.vr*dt}
 }
 fx=fx.filter(p=>p.life>0);
 for(const r of ripples)r.t+=dt*2.6;ripples=ripples.filter(r=>r.t<1);
 if(!inside()&&Math.random()<dt*42){const s=lerp(26,120,Math.random()**1.3);ripples.push({X:camX+(rand(-800,800)-yaw)/s,Z:F/s,t:0,m:.13})}
 for(const l of lights)l.life-=dt;lights=lights.filter(l=>l.life>0);
 for(const t of tracers)t.life-=dt;tracers=tracers.filter(t=>t.life>0);
 for(const q of casings)pasoVaina(q,dt);
 casings=casings.filter(q=>q.life>0);
 tickSangre(dt);for(const d of decals)d.t-=dt;decals=decals.filter(d=>d.t>0);
 for(const[fxp,fyp,r]of sc.fires)if(Math.random()<dt*5){const Z=26;fx.push({k:'spark',X:worldX(fxp+rand(-r,r)*.7,Z),Y:worldY(fyp,Z),Z,vx:rand(.1,.9),vy:rand(1,2.6),vz:0,col:'#ff9a3c',life:rand(.7,1.5),max:1.5,g:-.3})}
}
function drawFx(near){
 for(const p of fx){
  if((p.Z<4)!==near)continue;const u=p.life/p.max,q=proj(p.X,p.Y,p.Z),s=q.s;
  if(p.k==='spark'){c.globalCompositeOperation='lighter';c.globalAlpha=clamp(u*1.6,0,1);line(q.x,q.y,q.x-p.vx*s*.03,q.y+p.vy*s*.03,p.col,clamp(s*.022,1,4));c.globalCompositeOperation='source-over';c.globalAlpha=1}
  else if(p.k==='gota'){c.globalAlpha=u*.7;line(q.x,q.y,q.x-p.vx*s*.022,q.y+p.vy*s*.022,'#cfe2ff',clamp(s*.012,.8,3));c.globalAlpha=1}
  else if(p.k==='chip'){const r=Math.max(1.1,p.r*s);c.save();c.globalAlpha=clamp(u*3,0,1);c.translate(q.x,q.y);c.rotate(p.rot);c.fillStyle=p.col;if(p.sangre){c.beginPath();c.ellipse(0,0,r*.8,r*clamp(1+Math.abs(p.vy)*.22,1,2),0,0,TAU);c.fill()}else c.fillRect(-r,-r*.6,r*2,r*1.2);c.restore()}
  else if(p.k==='shard'){const m=s/p.q;c.save();c.globalAlpha=clamp(u*3,0,1);c.translate(q.x,q.y);c.rotate(p.rot);c.drawImage(p.im,p.sx,p.sy,p.sw,p.sh,-p.sw*m/2,-p.sh*m/2,p.sw*m,p.sh*m);c.restore()}
  else if(p.k==='ring'){c.globalAlpha=u*.55;c.strokeStyle='#ffe6bd';c.lineWidth=Math.max(1.5,s*.12*u);c.beginPath();c.ellipse(q.x,q.y,p.r*s,p.r*s*.62,0,0,TAU);c.stroke();c.globalAlpha=1}
  else{const f=p.k==='fire',r=p.r*s*2;if(f)c.globalCompositeOperation='lighter';spr(PUFF[p.k][p.im],q.x,q.y,r,r,p.a*(f?clamp(u*1.5,0,1):clamp(u*1.4,0,1)*clamp((1-u)*9,0,1)),p.rot);if(f)c.globalCompositeOperation='source-over'}
 }
}

// ───────── escenario ─────────
const floorCv=mk(1680,480,()=>{}),floorG=floorCv.getContext('2d');
const BW=1760,BH=990,BX=-80,BY=-45;
function backdrop(){
 const im=IMG[sc.img],w=im.naturalWidth,h=im.naturalHeight,b=sc.base,off=y=>-camX*(y-sc.hor)/sc.camH;
 const strip=(sy,sh,X,Y,H,g=c,src=im)=>{g.drawImage(src,0,sy,w,sh,X,Y,BW,H); // si asoma el borde, se continúa espejado
  if(X>-30){g.save();g.translate(X+1,0);g.scale(-1,1);g.drawImage(src,0,sy,w,sh,0,Y,BW,H);g.restore()}
  if(X+BW<1630){g.save();g.translate(X+BW*2-1,0);g.scale(-1,1);g.drawImage(src,0,sy,w,sh,0,Y,BW,H);g.restore()}};
 if(Profundidad.activa()&&!sc.floor&&!heavy()){
  // La luz reflejada queda alineada con la fachada. Las juntas del piso se proyectan aparte.
  strip(0,h,BX+viewX+off(b),BY+viewY,BH);
 }else if(sc.floor){ // reflejos quietos bajo su luz + baldosas que se desplazan con la perspectiva
  const fl=IMG[sc.floor],q=h/BH;strip(0,h,BX+viewX+off(b),BY+viewY,BH);
  for(let y=b;y<912;y+=6)strip((y-b)*q,Math.min(7*q,fl.naturalHeight-(y-b)*q),BX+viewX+off(y+3)+40,y-b,7.4,floorG,fl);
  c.globalCompositeOperation='overlay';c.drawImage(floorCv,0,0,1680,912-b,-40,b+viewY,1680,912-b);c.globalCompositeOperation='source-over';
 }else{
  strip(0,(b-BY)/BH*h,BX+viewX+off(b),BY+viewY,b-BY);
  for(let y=b;y<912;y+=6)strip((y-BY)/BH*h,7/BH*h,BX+viewX+off(y+3),y+viewY,7.4); // el piso se desplaza con perspectiva
 }
 drawSky(viewX+off(b));
 c.fillStyle='rgba(5,9,20,.3)';c.fillRect(-40,-40,1680,980); // baja el fondo para que resalten los soldados
 if(Profundidad.activa())Profundidad.fondo();
 Misiones.fondo();
 add(()=>{
  for(const[x0,y0,r]of sc.fires){const q=r*(4.6+Math.sin(time*13+x0)*.35+Math.sin(time*23)*.25);spr(GLOW.calor,x0+viewX+off(Math.max(b,y0)),y0+viewY,q,q,.36+Math.sin(time*17+x0)*.07)}
  if(lightning>0){c.globalAlpha=(window.reducedMotion?.22:1)*lightning*(Math.sin(lightning*26)>-.3?.3:.08);c.fillStyle='#9dbcff';c.fillRect(-40,-40,1680,980);c.globalAlpha=1}
 });
 for(const d of decals){const p=proj(d.X,0,d.Z);spr(GLOW.negro,p.x,p.y,d.r*p.s*2,d.r*p.s*(heavy()?1.1:.5),clamp(d.t/3,0,1)*.9)}
 drawCharcos();
 for(const r of ripples){const p=proj(r.X,0,r.Z),q=r.m*p.s*r.t;c.globalAlpha=(1-r.t)*.42;c.strokeStyle='#d6e6ff';c.lineWidth=1;c.beginPath();c.ellipse(p.x,p.y,q,q*(heavy()?.5:.26),0,0,TAU);c.stroke()}c.globalAlpha=1;
}
function drawFixture(v){const k=BW/1672,s=(BY+v[5]*k-sc.hor)/sc.camH;c.drawImage(IMG[sc.objs],v[0],0,v[1],v[2],BX+v[3]*k+viewX-camX*s,BY+v[4]*k+viewY,v[1]*k,v[2]*k)}
function drawDrum(b){const P=proj(b.X,0,b.Z),q=b.box=boxOf(b.e,P);spr(GLOW.negro,P.x,P.y,q.w*1.7,P.s*.4,.95);c.drawImage(IMG.props,b.e.x,b.e.y,b.e.w,b.e.h,q.x,q.y,q.w,q.h);if(b.hp<3)add(()=>spr(GLOW.naranja,P.x,q.y+q.h*.3,q.w*1.2,q.w*1.2,.5+.4*Math.sin(time*40)))}
function drawDrop(d){const e=ART.props[d.type],P=proj(d.X,d.y,d.Z),q=d.box=boxOf(e,P,1.25),col={botiquin:GLOW.rojo,municion:GLOW.oro,granadas:GLOW.verde}[d.type];if(d.t<2.5&&Math.sin(d.t*18)<-.2)return;
 spr(GLOW.negro,P.x,P.y+d.y*P.s,q.w*1.5,P.s*.35,.9);add(()=>{spr(col,P.x,q.y+q.h/2,q.w*2.5,q.w*2.5,.3+.12*Math.sin(time*6));c.globalAlpha=.35;c.fillStyle='#fff3c4';c.fillRect(P.x-1.5,q.y-70,3,70);c.globalAlpha=1});c.drawImage(IMG.props,e.x,e.y,e.w,e.h,q.x,q.y,q.w,q.h)}
const rain=Array.from({length:300},(_,i)=>[rand(0,1800),rand(0,940),i<190?rand(620,900):rand(1150,1700),i<190?0:1]);
function drawRain(l){
 if(inside())return;
 const wind=weatherEvent==='RÁFAGAS DEL SUR'?.45:.16;
 c.globalAlpha=Math.min(1,.53+.065*wave);
 c.beginPath();for(const[a,b,s,k]of rain){if(k!==l)continue;const u=((a-time*s*wind+(yaw-camX*(k?150:75))+lookX*(k?3:1))%1800+1800)%1800-60,v=(b+time*s)%980-30,n=k?34:15;c.moveTo(u,v);c.lineTo(u+n*wind,v-n)}
 c.strokeStyle=lightning>.3?'#e6f0ffa0':l?'#c3dff640':'#c3dff638';c.lineWidth=l?1.7:1;c.stroke();c.globalAlpha=1;
}

// ───────── granadas ─────────
function drawNade(n){
 let px,py,d;
 if(n.st==='fly'){const p=proj(n.X,n.Y,n.Z);px=p.x;py=p.y;d=clamp(p.s*.44,54,150)}
 else{px=nearPx(n.gx);py=748-Math.abs(Math.sin(Math.min(n.t,.52)/.26*Math.PI))*(n.t<.26?44:n.t<.52?15:0);d=150}
 n.sx=px;n.sy=py;n.sr=d*.3;
 const e=ART.props['g'+((n.rot|0)%12+12)%12],land=n.st==='land';
 if(land){
  const u=clamp(n.fuse/1.15,0,1);
  spr(GLOW.negro,px,802,190,44,.9);
  add(()=>{spr(GLOW.rojo,px,792,460,96,.35+.3*Math.sin(time*30));spr(GLOW.rojo,px,py,250,250,.4+.4*Math.sin(n.fuse*(34-u*16)))});
  c.drawImage(IMG.props,e.x,e.y,128,128,px-d/2,py-d/2,d,d);
  c.lineWidth=7;c.strokeStyle='#000a';c.beginPath();c.arc(px,py,66,0,TAU);c.stroke();c.lineWidth=5;c.strokeStyle=u<.35?'#fff':'#ff4a2c';c.beginPath();c.arc(px,py,66,-Math.PI/2,-Math.PI/2+TAU*u);c.stroke();
  return;
 }
 if(n.foe){
  const gx=nearPx(n.gx);c.globalAlpha=.3+.6*n.t;c.strokeStyle='#ff4a2c';c.lineWidth=3;c.beginPath();c.ellipse(gx,792,210-120*n.t,34-16*n.t,0,0,TAU);c.stroke();c.globalAlpha=1;
  add(()=>{spr(GLOW.calor,px,py,d*3.2,d*3.2,.4);spr(GLOW.rojo,px,py,d*2.1,d*2.1,.45+.4*Math.sin(time*30))});
 }else add(()=>spr(GLOW.oro,px,py,d*1.5,d*1.5,.3));
 spr(IMGslice(e),px,py,d,d,1,n.rot*.35);if(n.foe)add(()=>spr(IMGslice(e),px,py,d,d,.45,n.rot*.35));
 if(n.foe){const r=d*.55+16-8*Math.sin(time*18);c.strokeStyle='#ffdf6b';c.lineWidth=2.5;for(let i=0;i<4;i++){c.beginPath();c.arc(px,py,r,i*Math.PI/2+.5+time*3,i*Math.PI/2+1.05+time*3);c.stroke()}}
}
const slices=new Map();
function IMGslice(e){let s=slices.get(e);if(!s){s=mk(e.w,e.h,g=>g.drawImage(IMG.props,e.x,e.y,e.w,e.h,0,0,e.w,e.h));slices.set(e,s)}return s}
function rotulo(x,y,t,col,size,a=1){c.save();c.globalAlpha=a;c.font='italic '+size+"px Impact,'Arial Narrow',sans-serif";c.textAlign='center';c.lineJoin='round';c.lineWidth=size*.22;c.strokeStyle='#05080ed0';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y);c.restore()}

// ───────── jugador ─────────
const tuck=()=>roll>0?Math.sin(Math.PI*roll/ROLL):0;
// Rodada en primera persona: la cámara da la vuelta completa con el cuerpo (el mundo gira al revés).
function tumble(){
 if(window.reducedMotion||!fpv||roll<=0||state!=='play')return 0;
 const p=1-roll/ROLL,e=lerp(p,smooth(p),.55),a=-dir*(window.reducedMotion?Math.PI*.22:TAU)*e,s=Math.abs(Math.sin(a)),k=Math.abs(Math.cos(a)),env=smooth(p/.2)*smooth((1-p)/.2);
 const z=Math.max(k+s*1.79,1+.9*env);c.translate(800,450);c.rotate(a);c.scale(z,z);c.translate(-800,-450);return env;
}
function player(){
 const stride=roll>0?0:zancada,cae=flexionRodada();
 const at=IMG.sprites,r=tuck(),motion=window.reducedMotion?.28:1,bob=Math.sin(walking)*stride*10*motion+Math.sin(time*2)*3*motion;
 const gesto=gestoRecarga(),reloadPose=window.reducedMotion?0:poseCarga,pos=postura(),bajo=agache-pos;
 const entrada=window.reducedMotion||corteFuria?0:smooth(corte/corteMax);
 const down=bajo*112-pos*26+r*115+entrada*122;
 const gx=gunX+sueltaArma()*74+bajo*120+pos*34+Math.cos(walking*.5)*stride*21*motion+reloadPose*83;
 // Al recargar se trae el arma al pecho aun apuntando a las ventanas altas.
 const altura=lerp(gunY+down,604+agache*24,reloadPose)+bajaArma*42+sueltaArma()*46+bob+(fpv&&muerte>0?smooth(muerte/.8)*560:0)+kick*.9*motion+(fpv?r*70+cae*18:0);
 const giro=(muerte>0?ladoMuerte*-1.1*smooth(muerte/.7):0)+(aim.x-800)*.00032+dir*r*.55*motion-bajo*.5-pos*.2+(agacheV-asomoV*.8*agache)*.012*motion+Math.sin(walking*.5)*stride*.055*motion+kick*.0006*Math.sin(time*90)*motion;
 const angulo=lerp(giro,.17,reloadPose),gy=fpv?encuadreArma(altura,angulo):altura;
 const muz=boca=fpv?[gx,gy+15]:[x+58+pos*16,lerp(652,688,pos)],lit=flashT>0&&state==='play';
 add(()=>{for(const t of tracers){c.globalAlpha=t.life/.05;line(lerp(muz[0],t.x,.18),lerp(muz[1],t.y,.18),t.x,t.y,furyT>0?'#ff8a3c':'#ffd98a',furyT>0?4:2.4);c.globalAlpha=1}
  if(lit){
   const escala=[.68,.8,.72,.94,1,1.12][timbre()],q=(fpv?rand(210,290):120)*escala;
   spr(GLOW.calor,muz[0],muz[1],620*escala,620*escala,.34*motion);
   spr(pick(FLASH),muz[0],muz[1]-(fpv?12:0),q,q,window.reducedMotion?.5:1,rand(0,TAU))
  }});
 c.save();
 if(fpv){
  const z=1+clamp(kick,-10,40)*.0012*motion;
  c.translate(gx,gy);c.rotate(angulo);c.scale(z,z);
  armaConRadio(at,Math.max(sueltaArma(),gesto));armaArdiente(at);
  if(lit)add(()=>{c.globalAlpha=.3;armaConRadio(at);c.globalAlpha=1});
  canoAlRojo();
  if(gesto)drawGlove(1-reload/reload0);
 }else{
  // al rodar se hace un ovillo con la misma pose y gira sobre el centro del cuerpo
  const u=Math.max(agache,r,cae*.18),k=323/CB.H*(1-r*.12)*(1+entrada*.32);
  if(muerte>0){ // se le aflojan las rodillas, se desploma de costado y sale por abajo del cuadro
   const l=ladoMuerte,rod=smooth(muerte/.4),q=clamp((muerte-.3)/.62,0,1),cae=q*q*(1.6-.6*q),reb=Math.sin(clamp((muerte-.92)/.26,0,1)*Math.PI)*.06;
   c.translate(x+l*cae*105,761+rod*26+cae*112);c.rotate(l*(cae*1.46-reb));c.scale(k,k);c.translate(-177,-352-rod*(1-cae)*60);dibujarCabral(rod*.62*(1-cae*.8),0,0,0,0);c.restore();return
  }
  c.translate(x,761+agache*10+r*22);c.rotate(roll>0?dir*(window.reducedMotion?0:TAU)*(1-roll/ROLL):(Math.sin(walking)*.02*stride+inclinacion*.07)*motion+dir*cae*.045);
  c.scale(k,k);c.translate(-177,-352-r*70+Math.abs(Math.sin(walking))*13*motion*stride+kick*.37*motion);
  dibujarCabral(u,roll>0?0:agacheV-asomoV*agache*.8,stride*motion*(1-agache*.45),walking*.65,r,roll>0?0:pos,kick*motion);
 }
 c.restore();
 if(!fpv&&roll<=0&&!muerte)canoAlRojoLejos();
 humoDeBoca();
 for(const q of casings){
  if(q.primera!==fpv||window.reducedMotion)continue;
  c.save();c.globalAlpha=smooth(q.life/.25);c.translate(q.x,q.y);c.rotate(q.r);
  if(!fpv)c.scale(.54,.54);
  c.scale(.84+q.tier*.04,[.56,.62,.64,.93,1,1.18][q.tier]);
  c.fillStyle='#7a5217';c.fillRect(-5,-13,10,26);c.fillStyle='#e8b84e';c.fillRect(-3,-13,5,26);
  c.fillStyle='#fff0b8';c.fillRect(-1.5,-12,1.6,24);c.fillStyle='#b07831';c.fillRect(-6,9,12,3);c.restore();
 }
}
function drawShots(){
 add(()=>{for(const s of shots){
  if(!s.cruzo&&camionFrena(s.X,s.Y,s.Z,s.target))continue; // todavía está detrás del camión
  const a=proj(s.X,s.Y,s.Z),ex=nearPx(s.target),ey=fpv?690+s.gy:700+s.gy*.3,w=avanceTiro,u=w(s.t),u2=w(s.t-.11);
  const x1=lerp(a.x,ex,u),y1=lerp(a.y,ey,u),x2=lerp(a.x,ex,u2),y2=lerp(a.y,ey,u2);
  line(x2,y2,x1,y1,s.sn?'#56ff7c':'#ff6a2c',2+u*8);line(x2,y2,x1,y1,'#fff1cf',1+u*3);spr(s.sn?GLOW.verde:GLOW.naranja,x1,y1,22+u*70,22+u*70,.9);
 }});
}
// Un solo aviso. Los riesgos activos tienen prioridad y desaparecen al salir de peligro.
function avisoCentral(live){
 const el=$('aside');
 let t='',tipo='';
 if(live&&!transition&&!muerte&&!cine&&!Misiones.enCine()){
  const jefe=Misiones.aviso()||avisoPeligro();
  if(alarm?.span&&Math.abs(alarm.at-x)<alarm.span){
   t=inside()?'¡SE CAE EL TECHO!':'¡DERRUMBE!';t=alarm.at<800?t+'  ▶▶':'◀◀  '+t;tipo='peligro urgente';
  }else if(jefe){t=jefe;tipo='peligro'}
  else if(foes.some(f=>cargando(f)&&f.sector===tramo(x))){
   t='Pulso  ·  Movete';tipo='peligro';
  }else if(returnable()){
   t=boton('granada')+' · Devolver';
   if(roll<=0&&rollsLeft())t+='   /   '+boton('rodar')+' · Rodar';
   tipo='peligro';
  }else if(nades.some(n=>n.foe&&n.st==='fly'&&!n.dead&&Math.abs(n.gx-x)<230)){
   t='Granada';tipo='peligro';
  }else if(reload<=0&&furyT<=0&&ammo<=0){
   t='SIN BALAS  ·  '+(!clicSeco?boton('recargar')+'  Recargar':entrada==='tactil'?'Tocá para recargar':boton('disparar')+' o '+boton('recargar')+'  Recargar');tipo='seco';
  }else if(recalentada){
   t='ARMA RECALENTADA'+(reload<=0&&ammo<capacity()*.6?'  ·  '+boton('recargar')+'  Recargar':'');tipo='seco';
  }else if(reload>0)t=!intento&&enVerde()?boton('recargar')+' · ¡Ahora!':'Recargando';
  else if(announce)t=announce.t;
  else if(furyT<=0&&ammo<capacity()*.2)t=boton('recargar')+' · Recargar';
 }
 if(el.textContent!==t)el.textContent=t;
 if(el.className!==tipo)el.className=tipo;
}
function reticle(){
 const seco=(ammo<=0||recalentada)&&furyT<=0&&reload<=0;
 const cabeza=hit>0&&marca==='cabeza';
 const hot=furyT>0,g=9+bloom*24+(direction()?5:0),col=cabeza?'#ff2543':seco?'#ff5546':reload>0?'#9aa4ad':hot?'#ff9a4a':'#fff';
 c.save();c.translate(aim.x,aim.y);
 for(let i=0;i<4;i++){c.rotate(Math.PI/2);line(g,0,g+14,0,'#000b',5.5);line(g+1,0,g+13,0,col,2.4)}
 c.beginPath();c.arc(0,0,g+6,0,TAU);c.strokeStyle='#ffffff55';c.lineWidth=1.3;c.stroke();c.fillStyle='#000';c.fillRect(-3,-3,6,6);c.fillStyle='#ffcb36';c.fillRect(-2,-2,4,4);
 if(reload>0)arcoRecarga();
 arcoDeCalor();
 if(hit>0){
  // El pavés responde con un anillo metálico: se distingue de pegarle al soldado.
  const granada=marca==='granada'||marca==='escudo',a=marca==='impacto'?10:14,b=a+(marca==='impacto'?9:13);
  const color=marca==='escudo'?'#c9d6e2':granada?'#7bffe0':cabeza?'#ff2543':marca==='baja'?'#ff7967':'#fff';
  c.globalAlpha=clamp(hit*10,0,1);
  c.rotate(Math.PI/4);
  for(let i=0;i<4;i++){
   c.rotate(Math.PI/2);
   if(granada){
    c.beginPath();c.arc(0,0,26,-.53,.53);
    c.strokeStyle='#000b';c.lineWidth=6;c.stroke();c.strokeStyle=color;c.lineWidth=3;c.stroke();
   }else{
    if(cabeza){
     // La doble X mantiene el centro abierto. El contorno se lee también sobre el fuego.
     const r=window.reducedMotion?0:6*clamp((hit-.14)/.11,0,1);
     line(10,0,23+r,0,'#0c1019',9);line(10,0,23+r,0,color,5);
     line(28+r,0,37+r,0,'#0c1019',8);line(28+r,0,37+r,0,'#fff1cf',4);
    }else{line(a,0,b,0,'#05090ebf',6);line(a,0,b,0,color,3)}
   }
  }
 }
 c.restore();
}
const tint=(inner,rgb,a)=>{const g=c.createRadialGradient(800,450,inner,800,450,930);g.addColorStop(0,'rgba('+rgb+',0)');g.addColorStop(1,'rgba('+rgb+','+clamp(a,0,1)+')');c.fillStyle=g;c.fillRect(0,0,1600,900)};
function draw(enVisor=false){
 if(state==='ready'&&document.body.dataset.state==='ready'){canvas.style.cursor='default';avisoCentral(false);return} // la portada no muestra avisos de combate
 const live=state==='play';canvas.style.cursor=live?'none':'default';
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
 if(fondoPlaca){ // después de la placa: el premio o el final, sin volver a la partida
  const ultimo=state==='win'&&campaign&&!practica&&wave>=total(),im=ultimo?IMG.amanecer:fondoPlaca,z=ultimo&&!window.reducedMotion?1.04+.03*Math.sin(performance.now()/9000):1.04,w=1600*z,h=w*im.height/im.width;
  c.drawImage(im,800-w/2,ultimo?450-h*.42:450-h/2,w,h);c.fillStyle=ultimo?'#0309127a':'#030912b0';c.fillRect(0,0,1600,900);
  avisoCentral(false);return;
 }
 c.save();
 if(shake>.02&&live){const motion=window.reducedMotion?.25:1,q=(shake*shake*22+shake*3)*motion;c.translate(800+rand(-q,q),450+rand(-q,q));c.rotate(rand(-1,1)*shake*shake*.012*motion);c.scale(1+shake*.012*motion,1+shake*.012*motion);c.translate(-800,-450)}
 // El cambio manual solo mueve al jugador. La proyección del mundo sigue coincidiendo con la mira.
 if(live&&corte>0&&corteFuria&&!window.reducedMotion){const u=corte/corteMax,z=1+.3*u*u,px=fpv?800:x;c.translate(px,560);c.scale(z,z);c.translate(-px,-560)}
 if(live&&fpv&&!window.reducedMotion){const q=clamp((agacheV-asomoV*agache*.7)*1.5,-14,14);c.translate(800,450+q);c.rotate(q*.0011);c.translate(-800,-450)} // el cuerpo baja: cabeceo
 const caida=muerte>0?smooth(muerte/1.15):0,tumba=fpv&&caida&&!window.reducedMotion;
 camaraCine();Festejo.camara();
 if(tumba){const a=1.2*caida+.07*Math.sin(clamp((muerte-1)/.35,0,1)*Math.PI),z=Math.cos(a)+Math.sin(a)*1.82;c.translate(800,450);c.rotate(ladoMuerte*a);c.scale(z,z);c.translate(-800,-450-caida*40)}
 const spin=tumble();backdrop();Ambiente.fondo();Ambiente.piso();drawDamage();if(!inside())drawJets();mundoFurioso();drawOndas();
 if(Profundidad.activa())Profundidad.piso();
 Misiones.piso();
 const alFrente=botin>0;const objs=[...(Profundidad.activa()&&Profundidad.objetos()||[]),...(sc.objs?ART[sc.objs]:[]).map(v=>[F/((BY+v[5]*BW/1672-sc.hor)/sc.camH),drawFixture,v]),...covers.map(v=>[v.Z,drawCover,v]),...drums.map(v=>[v.Z,drawDrum,v]),...foes.map(v=>[v.Z,drawFoe,v]),...derrumbesEnEscena(),...drops.map(v=>[alFrente?4:v.Z,drawDrop,v]),...(camion?[[CALLE,drawCamion,camion]]:[]),...(camion?.fase==='riega'?[[camion.az-.5,drawChorro,camion]]:[]),...nades.filter(n=>n.Z>4&&n.st==='fly').map(v=>[v.Z,drawNade,v]),...Instruccion.objetos(),...Misiones.objetos()].sort((a,b)=>b[0]-a[0]);
 for(const o of objs)o[1](o[2]);
 siluetasFuria();drawBombs();
 drawFx(false);
 add(()=>{for(const l of lights){const p=proj(l.X,l.Y,l.Z),u=l.life/l.max,r=l.r*p.s*(l.Z<4?.6:1);spr(GLOW.oro,p.x,p.y,r*.42,r*.42,u*u);spr(GLOW.calor,p.x,p.y,r*1.5,r*1.2,u*.5)}});
 drawRain(0);
 const frenteX=lookX*1.9-(fpv?(x-800)*.085:camX*150);
 if(sc.front)c.drawImage(IMG[sc.front],BX-18+frenteX,BY-10+viewY*1.7,BW+36,BH+20);
 if(Profundidad.activa())Profundidad.frente(frenteX);
 Misiones.iluminacion();
 drawShots();drawBarrido();parapet();Misiones.frente();drawRocas();
 for(const n of nades)if(n.Z<=4||n.st!=='fly')drawNade(n);
 dibujarChispasPaves();drawFx(true);drawRain(1);c.restore();
 if(spin>.02){ // estela de giro
  c.save();c.translate(800,450);for(let i=0;i<2;i++){c.rotate(dir*.022*spin);c.globalAlpha=.33*spin;c.drawImage(canvas,-800,-450)}c.restore();c.globalAlpha=1;tint(420,'0,0,0',.7*spin);
 }
 c.save();if(cine)c.translate(0,620*aceCine());if(Festejo.activo)Festejo.jugador();else player();c.restore();drawLente();
 drawRadio();Misiones.dibujarMarcas();if(live&&!cine&&!muerte)Escuadra.dibujar();
 if(!cine){drawAlarm();drawPeligros();if(live&&!muerte&&!transition)avisoSacos()}
 // estados en pantalla
 if(live){
  velosFuria();
  if(corte>0&&corteFuria){c.globalAlpha=(window.reducedMotion?.2:furyT>0?.5:.32)*(corte/corteMax)**2;c.fillStyle='#ffb45c';c.fillRect(0,0,1600,900);c.globalAlpha=1}
  if(slow>0)tint(420,'10,20,60',.55*smooth(slow/.24));
  if(agache>.05&&fpv&&sacos[tramo(x)])tint(460,'0,0,0',.35*agache*(1-.45*asomo));
  if(muerte>0){tint(fpv?200:420,'120,0,0',.6*caida);c.fillStyle='rgba(3,0,2,'+smooth((muerte-.65)/1.25)+')';c.fillRect(0,0,1600,900)}
  else if(hp<30)tint(480,'190,0,0',(.28+.16*Math.sin(time*7))*(1-hp/45));
 }
 if(hurt>0&&state!=='ready'){
  // El golpe se lee en los bordes: el centro, donde está la mira, queda limpio.
  tint(500,'210,14,0',hurt*1.15);const s=clamp(hurtDir/200,-1,1);
  if(Math.abs(s)>.15&&live){c.save();c.translate(800,450);c.globalAlpha=clamp(hurt*2,0,.9);c.strokeStyle='#ff3a22';c.lineWidth=13;c.beginPath();c.arc(0,0,250,-Math.PI/2+s*1.25-.3,-Math.PI/2+s*1.25+.3);c.stroke();c.restore()}
 }
 if(live&&cine)drawCine();
 else if(live&&Instruccion.activa())Instruccion.dibujar();
 if(live&&capituloT>0&&!cine&&!transition&&!muerte&&!Misiones.enCine())chapter();
 if(live&&!cine&&!Misiones.enCine()&&!muerte)Jefes.dibujar();
 if(!live&&state!=='ready'){if(state==='lost'&&muerte>0){c.fillStyle='#030002';c.fillRect(0,0,1600,900);c.save();c.globalAlpha=.34;c.drawImage(IMG[sc.img],BX,BY,BW,BH);c.restore();c.fillStyle='rgba(3,0,2,'+(1-smooth((performance.now()-finEn)/900))+')';c.fillRect(0,0,1600,900)}c.fillStyle=state==='perk'?'#030912b8':state==='win'?'#03091288':state==='parte'?'#0309125c':'#030912a8';c.fillRect(0,0,1600,900)}
 if(live&&transition>0&&!Misiones.enCine())cartelCierre();
 if(live&&Misiones.enCine())Misiones.dibujarCine();
 if(live&&!muerte&&!cine&&!Misiones.enCine()){
  if(!enVisor&&(!transition||transition>1.7)&&!Instruccion.activa())Rachas.dibujar();
  if(!spin&&(!transition||reload>0||hit>0))reticle();
 }
 avisoCentral(live);
}
let last=0,quieto=0;
// En pausa la escena no se mueve: se repinta cuatro veces por segundo y no a la
// frecuencia del monitor, que dejaba la CPU y la placa trabajando para nada.
function frame(now){const dt=last?Math.min(.1,(now-last)/1000):0;last=now;leerMando(dt);
 const steps=Math.max(1,Math.ceil(dt/.0334));
 for(let i=0;i<steps;i++)tick(dt/steps);
 if(state!=='pause'||now-quieto>=250){quieto=state==='pause'?now:0;draw()}
 requestAnimationFrame(frame)}
// Lo que aparece una sola vez por partida también pasa por el ensayo: si no, la placa de video lo compila en pleno combate y se traba.
function ensayar(i){
 shake=i%2?.5:0;lightning=i%3?0:.5; // la sacudida dibuja todo girado: es otro camino de la placa
 if(i===5){enlist('jefe');enlist('demoledor');sacos[1]=1;sacos[3]=0}
 if(i<5)return;
 const d=foes.find(f=>f.kind==='demoledor');
 boss.age=.2+i*.05;boss.vis=d.vis=1;boss.X=-1;boss.Z=d.Z=12;d.X=2;
 boss.phase=1+i%4;boss.thr=i%3?-1:.5;orden(boss,['retorno','pulso','descanso','aviso'][i%4],.8);cargarPulso(d);d.tm*=.5;
 if(i===5)cine.t=2.6;else cortarCine();
 boss.alto=0;boss.encendido=1;boss.desde=1;boss.haz=700;boss.T=1.5;boss.sector=1;boss.estela=i%2&&boss.pose?[{pose:boss.pose,l:.6}]:[];
 if(i>8)orden(boss,['cargaLaser','barrido','embiste','aturdido','cohetes'][i-9],.6);
 if(i===7||i===12)alzarEscudo(boss);
 recalentada=i%2>0;if(i>8)wave=3+i%4;
 ondas=[{X:0,Z:12,gx:500,t:.6,T:.95,semilla:1,ira:i%2>0}];cohetes=[{gx:900,x0:800,y0:300,t:i%2?.3:1.3,T:1.6,giro:20}];ardor=latido=i%2;onda=i%2?.3:-1;
 radio=i>6?{t:.6,T:2.2,sin:i>10}:null;alarm={wait:0,at:800,span:155,t:.4,max:2,pulso:.5,golpe:1};rocas=[];precipitar({at:800,span:155,max:.3});desprender();cornisas.at(-1).t=.4;restos=[{X:1,Z:9,im:1,esc:.5,rot:0,t:9}];
 if(i===8)morder(covers[1]);
 if(i%4===0)reventarSacos(3,1);fpv=i>9;cover=agache=i>11?1:0;asoma=asomo=i>12?1:0;if(i>12)polvoDeSacos();
}
// La barra del jefe es HTML: se pinta casi transparente en sus tres versiones mientras todavía se ve «cargando».
const unCuadro=()=>new Promise(r=>{requestAnimationFrame(()=>setTimeout(r));setTimeout(r,document.hidden?0:3000)}); // en una pestaña oculta no hay cuadros
async function ensayarBarra(){
 const b=$('#boss');b.style.opacity=.01;b.hidden=false;
 for(const clase of['','commander','commander ira']){b.className=clase;$('#bossName').textContent=clase?'COMANDANTE':'CAPITÁN';await unCuadro();await unCuadro()}
 b.className=b.style.opacity='';b.hidden=true;
}
let listas=0;
// Las imágenes pueden decodificarse antes de que el navegador termine de
// cargar los scripts de los escenarios y de la interfaz. El ensayo usa ambos.
const scriptsListos=document.readyState==='loading'?new Promise(res=>document.addEventListener('DOMContentLoaded',res,{once:true})):Promise.resolve();
Promise.all(Object.values(IMG).map(i=>i.decode().then(()=>{$('#action').textContent='CARGANDO  '+Math.round(++listas/Object.keys(IMG).length*100)+'%'}))).then(async()=>{
 await scriptsListos;
 // Copias en lienzo: una <img> grande se vuelve a decodificar la primera vez que la cámara se sacude o gira, y eso traba.
 for(const k in IMG){const i=IMG[k],w=i.naturalWidth,h=i.naturalHeight;IMG[k]=Object.assign(mk(w,h,g=>g.drawImage(i,0,0)),{naturalWidth:w,naturalHeight:h})}
 for(const i of[...Object.values(IMG),grafito(),...Object.values(GLOW),...Object.values(PUFF).flat(),...FLASH,...Array.from({length:12},(_,j)=>IMGslice(ART.props['g'+j]))])c.drawImage(i,0,0); // sube las texturas a la GPU antes de jugar
 reset();$('aside').style.visibility='hidden'; // ensayo oculto: compila los shaders de disparos, roturas y explosiones durante la carga
 for(let i=0;i<14;i++){state='play';ensayar(i);
  for(const f of foes){f.flash=f.muzzle=f.lock=i%2?.05:0;poseFoe(f)}flashT=heat=1;hurt=furyT=slow=i%3?.5:0;hit=.1;draw();
  for(const v of covers)bulletHole(v,v.box.x+v.box.w/2,v.box.y+v.box.h/2);
  hitFx('metal',0,1,10);hitFx('piedra',0,1,10);bloodFx(0,1,10,true);expulsarVaina();shots.push({X:0,Y:1,Z:10,target:800,t:.5,gy:0});
  if(i===4){boomFx(0,.3,10,1);nearBoom(800,750);wreck(covers[0])}stepFx(1/60);
  state='carga';await unCuadro(); // cada cuadro se presenta: si se encimaran, Chrome descartaría los tapados
 }
 $('aside').style.visibility='';
 await ensayarBarra();
 hurt=heat=shake=lightning=0;reset();show('ready');$('#action').disabled=false;requestAnimationFrame(frame);
}).catch(e=>{console.error(e);$('#action').textContent='NO SE PUDO CARGAR'});
