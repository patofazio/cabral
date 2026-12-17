'use strict';
/* F-16 de la Fuerza Aérea.
   cruce   = cada tanto, lejos, de lado a lado por detrás de edificios y banderas (solo clima)
   rasante = apoyo aéreo en la calle: pasa por encima tuyo y bombardea el blanco que marcaste
   alto    = visto desde el balcón: cruza sobre la Casa Rosada y su sombra barre la plaza (clima y apoyo) */
let flights=[],nextJet=9,bombas=[];
const HUMO={celeste:soft('96,186,255'),blanco:soft('240,246,255'),gris:soft('150,160,180')};
const skyCv=mk(1760,600,()=>{}),skyG=skyCv.getContext('2d');
function launch(type,n=1,smoke=false,d=pick([-1,1])){
 const f={type,d,n,smoke,t:0,trail:[],drop:0,ph:rand(0,9)};
 if(type==='cruce')Object.assign(f,{T:smoke?5:rand(4.4,5.6),y:rand(95,165),climb:rand(-38,10),size:n>1?rand(.44,.54):rand(.55,.72),name:n>1?'lat':pick(['lat','lat2'])});
 else if(type==='alto')Object.assign(f,{T:smoke?2.6:rand(1.7,2.1),y:n>1?rand(105,125):rand(95,150),climb:rand(-26,12),size:n>1?.5:.72,name:'alto'});
 else Object.assign(f,{T:2.8,x0:800+d*rand(300,430),vx:820+d*rand(230,300),vy:rand(85,115)});
 flights.push(f);SFX.jet(type,d,n);return f;
}
function tickJets(dt){
 if(inside())return;
 if((nextJet-=dt)<=0&&!flights.length){
  if(state==='win'){launch(heavy()?'alto':'cruce',3,true);nextJet=4}
  else{
   launch(heavy()?'alto':'cruce',pick([1,2,3,3]));nextJet=rand(34,62);
  }
 }
 tickStrike(dt);
 for(const f of flights){
  f.t+=dt;const u=f.t/f.T;
  if(f.type==='rasante'&&u<.5&&state==='play')shake=Math.max(shake,.24*Math.sin(Math.PI*u/.5));
  if(f.type==='alto'&&!f.smoke&&state==='play')shake=Math.max(shake,.13*Math.sin(Math.PI*clamp(u,0,1)));
  for(const p of f.trail){p.life-=dt;p.r+=dt*p.g}f.trail=f.trail.filter(p=>p.life>0);
  if(f.type!=='rasante'&&u<1){ // estela continua: un punto cada pocos píxeles, sin importar la velocidad
   const e=ART.jets[f.name],end=f.t,v=(f.type==='alto'?2500:2300)/f.T,gap=(f.smoke?9:13)/v;
   for(f.drop=Math.max(f.drop,end-dt);f.drop<end;f.drop+=gap){
    f.t=f.drop;const age=end-f.drop;
    places(f).forEach((q,i)=>{const z=q.p/e.px,at=k=>({x:q.x+e.p[k][0]*z*f.d,y:q.y+e.p[k][1]*z});
     if(f.smoke)f.trail.push({...at(0),r:8+age*17,g:15,life:2.4-age,max:2.4,a:.3,c:i===0?'blanco':'celeste'});
     else for(const k of[1,2])f.trail.push({...at(k),r:3.4,g:4,life:.6-age,max:.6,a:.2,c:'gris'})});
   }
   f.t=end;
  }
 }
 flights=flights.filter(f=>f.t<f.T||f.trail.length);
}
// posición de cada avión: el líder adelante, los otros escalonados a los costados
function places(f){
 const u=f.t/f.T;
 if(f.type==='rasante'){const p=235*Math.pow(.036,u),k=p/235;return[{x:f.vx+(f.x0-f.vx)*k,y:f.vy+(215-f.vy)*k-760*(1-smooth(u/.17)),p}]}
 const w=f.type==='alto'?2500:2300,e=ART.jets[f.name],bob=i=>Math.sin(f.t*1.7+f.ph+i*2)*3;
 return Array.from({length:f.n},(_,i)=>{const back=i?300*f.size:0,side=i===1?-1:i===2?1:0;
  return{x:800+f.d*((u-.5)*w-back+(f.n>1?160*f.size:0)),y:f.y+f.climb*u+side*(f.type==='alto'?120:58)*f.size+bob(i),p:e.px*f.size}});
}
function jetSprite(g,n,x,y,p,d,a=1,rot=0){const e=ART.jets[n],z=p/e.px;g.save();g.globalAlpha=a;g.translate(x,y);g.rotate(rot);g.scale(d*z,z);g.drawImage(IMG.jets,e.x,e.y,e.w,e.h,-e.ox,-e.oy,e.w,e.h);g.restore()}
function glowOn(g,im,x,y,w,h,a){g.globalAlpha=clamp(a,0,1);g.drawImage(im,x-w/2,y-h/2,w,h);g.globalAlpha=1}
function trailOn(g,f){for(const p of f.trail){const u=p.life/p.max;glowOn(g,HUMO[p.c],p.x,p.y,p.r*2.4,p.r*2.4,p.a*Math.min(1,u*1.5))}}
function paint(g,f,haze){
 if(f.t>=f.T){trailOn(g,f);return}const ps=places(f),u=f.t/f.T;
 if(f.type==='rasante'){
  const {x,y,p}=ps[0],k=clamp(u*1.25,0,1)*7,i=Math.min(6,k|0),r=k-i,bank=f.d*.16*Math.sin(u*3);
  jetSprite(g,'r'+i,x,y,p,1,1,bank);if(r>.02)jetSprite(g,'r'+(i+1),x,y,p,1,r,bank);
 }else for(const q of ps)jetSprite(g,f.name,q.x,q.y,q.p,f.d,1,f.d*Math.atan2(f.climb,2300));
 {g.globalCompositeOperation='source-atop';g.fillStyle=haze;g.fillRect(-200,-100,2200,800);if(lightning>.05){g.fillStyle='rgba(190,212,255,'+lightning*.4+')';g.fillRect(-200,-100,2200,800)}g.globalCompositeOperation='source-over'}
 if(f.trail.length){g.globalCompositeOperation='destination-over';trailOn(g,f)}
 g.globalCompositeOperation='lighter';
 if(f.type==='rasante'){
  const {x,y,p}=ps[0],k=clamp(u*1.25,0,1)*7,i=Math.round(k),e=ART.jets['r'+i],z=p/e.px,nx=x+e.p[0][0]*z,ny=y+e.p[0][1]*z,q=p*(.34+.05*Math.sin(time*70));
  glowOn(g,GLOW.naranja,nx,ny,q+10,q+10,1);glowOn(g,GLOW.calor,nx,ny-p*.1,q*2.6+26,q*3.2+26,.6);glowOn(g,GLOW.azul,nx,ny,q*.5+4,q*.5+4,.8);
 }else ps.forEach((q,i)=>{
  const e=ART.jets[f.name],z=q.p/e.px,at=k=>[q.x+e.p[k][0]*z*f.d,q.y+e.p[k][1]*z],[nx,ny]=at(0),L=q.p*(.62+.1*Math.sin(time*60+i));
  glowOn(g,GLOW.naranja,nx-f.d*L*.28,ny,L,L*.24,1);glowOn(g,GLOW.calor,nx-f.d*L*.2,ny,L*1.7,L*.9,.55);
  if((time*1.6+i*.3)%1<.5){const[a,b]=at(1),[c1,d1]=at(2),r=q.p*.13+4;glowOn(g,GLOW.rojo,a,b,r,r,.95);glowOn(g,GLOW.verde,c1,d1,r,r,.95)}
 });
 g.globalCompositeOperation='source-over';
}
function drawJets(){
 drawMark();const dx=viewX-camX*(sc.base-sc.hor)/sc.camH,g=skyG;
 for(const f of flights){
  const fly=f.t<f.T,near=f.type==='rasante';
  if(f.type==='alto'&&fly)for(const q of places(f)){ // sombra que barre la plaza
   const x=q.x*.92+40-f.d*60+dx,y=q.y*.55+410+viewY;c.globalAlpha=.6;c.drawImage(GLOW.negro,x-170*f.size,y-18*f.size,340*f.size,36*f.size);c.drawImage(GLOW.negro,x-44*f.size-f.d*20,y-70*f.size,88*f.size,140*f.size);c.globalAlpha=1;
  }
  // se pinta aparte: bruma de tormenta encima y recorte con la silueta de edificios, banderas y palmeras
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,1760,600);g.translate(-BX,-BY);
  paint(g,f,f.type==='alto'?'rgba(14,10,22,.42)':f.type==='cruce'?'rgba(30,44,74,.34)':'rgba(26,36,60,.16)');
  g.setTransform(1,0,0,1,0,0);
  if(sc.sky&&!near){g.globalCompositeOperation='destination-in';g.drawImage(IMG[sc.sky],0,0,BW,560*BH/941);g.globalCompositeOperation='source-over'}
  c.globalAlpha=near&&fly?clamp((1-f.t/f.T)*3.2,0,1):1;c.drawImage(skyCv,BX+dx,BY+viewY);c.globalAlpha=1;
 }
}

// ───────── apoyo aéreo ─────────
function callStrike(){
 if(inside()){if(!transition&&!muerte&&usarRadio(true))say('Solo estática  ·  Las paredes tapan la radio');return}
 if(air<100||strike||radio||transition||muerte>0){if(air<100)SFX.empty();return}
 const p=aimWorld();air=bajasAire=0;strike={X:clamp(p.X,-8,8),Z:clamp(p.Z,7.2,15),t:0,k:0,n:7+2*pk.enlace,jet:null};
 announce={t:'«Halcón, acá Cabral. Fuego sobre mi marca»',life:1.2};usarRadio();
}
function tickStrike(dt){
 if(strike){
  const s=strike,up=heavy(),first=DEMORA_RADIO+(up?1.15:1.05);s.t+=dt;
  if(!s.jet&&s.t>.45+DEMORA_RADIO){announce={t:'«Recibido, Cabral. Cuerpo a tierra»',life:1.3};
   const px=proj(s.X,0,s.Z).x-viewX,d=px<800?-1:1;
   s.jet=launch(up?'alto':'rasante',1,false,up?pick([-1,1]):d);
   if(up)Object.assign(s.jet,{size:1.05,y:rand(100,130),T:1.7});else Object.assign(s.jet,{strike:true,x0:lerp(800,px,1.15),vx:lerp(820+d*210,px,.45)});
  }
  while(s.k<s.n&&s.t>first+s.k*.085){ // el racimo camina: de cerca a lejos en la calle, de lado a lado desde el balcón
   const i=s.k++,v=i/(s.n-1)-.5,X=up?s.X+s.jet.d*v*8.5:s.X+(i%2?1:-1)*rand(.5,2.1),Z=up?s.Z+rand(-1.2,1.2):s.Z+v*6;
   const j=places(s.jet)[0],Z0=up?Z+1:4.2;
   bombas.push({X0:worldX(clamp(j.x,-100,1700)+viewX,Z0),Y0:worldY(Math.max(30,j.y)+viewY,Z0),Z0,X1:X,Z1:Math.max(6.2,Z),t:0});if(i%2===0)SFX.fall(panOf(X));
  }
  if(s.k>=s.n&&!bombas.length)strike=null;
 }
 for(const b of bombas){b.t+=dt/.55;if(b.t>=1){b.dead=true;bombardeando=true;explode(b.X1,.2,b.Z1,1.3);bombardeando=false;shake=1}}
 bombas=bombas.filter(b=>!b.dead);
}
function drawMark(){ // humo y retículo en el punto marcado
 if(!strike)return;const s=strike,p=proj(s.X,0,s.Z),k=heavy()?.5:.26,u=clamp(s.t/.5,0,1),r=p.s*lerp(5,2.6,u),a=.55+.35*Math.sin(time*16);
 c.save();c.translate(p.x,p.y);c.scale(1,k);c.globalAlpha=a;c.strokeStyle='#8fd6ff';c.lineWidth=5;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();c.lineWidth=3;c.strokeStyle='#fff';
 for(let i=0;i<4;i++){const q=i*Math.PI/2+time*1.5;c.beginPath();c.moveTo(Math.cos(q)*r*.55,Math.sin(q)*r*.55);c.lineTo(Math.cos(q)*r*1.25,Math.sin(q)*r*1.25);c.stroke()}
 c.restore();c.globalAlpha=1;add(()=>spr(GLOW.azul,p.x,p.y,r*2.6,r*2.6*k,.4));
 if(Math.random()<.5)puff('water',s.X+rand(-.1,.1),.1,s.Z,{vy:1.5,r:.14,gr:.6,life:1.1,a:.5});
}
const BOMBA=mk(96,34,g=>{const q=g.createLinearGradient(0,4,0,30);q.addColorStop(0,'#8a9488');q.addColorStop(.45,'#4c5648');q.addColorStop(1,'#14180f');g.fillStyle='#2c3328';g.beginPath();g.moveTo(26,17);g.lineTo(2,2);g.lineTo(10,17);g.lineTo(2,32);g.fill();g.fillStyle=q;g.beginPath();g.ellipse(54,17,38,9.5,0,0,TAU);g.fill();g.fillStyle='#d9b02c';g.fillRect(74,9.5,3.5,15)});
function drawBombs(){
 for(const b of bombas){
  const at=t=>proj(lerp(b.X0,b.X1,t),lerp(b.Y0,.1,t*t*.55+t*.45),lerp(b.Z0,b.Z1,t)),p=at(b.t),q=at(Math.max(0,b.t-.06)),l=clamp(p.s*.8,40,120);
  spr(GLOW.negro,proj(b.X1,0,b.Z1).x,proj(b.X1,0,b.Z1).y,p.s*b.t*1.6,p.s*b.t*.4,.8*b.t);
  spr(BOMBA,p.x,p.y,l,l*.35,1,Math.atan2(p.y-q.y,p.x-q.x));
 }
}
