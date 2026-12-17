'use strict';
/* Todo lo que se viene abajo:
   - los derrumbes que caen sobre la barricada (se anuncian con crujidos, cascotes y la sombra que crece),
   - las cornisas que se desprenden en medio de la calle y aplastan a los enemigos,
   - las coberturas, que pierden pedazos antes de desplomarse.
   Las rocas cercanas usan coordenadas del balcón (gx); las lejanas, metros. */
const azarRoca=azarSimple(1812);
function azarSimple(n){return(a=0,b=1)=>a+(n=n*16807%2147483647)/2147483647*(b-a)}
// Nueve bloques de mampostería: cara iluminada, cara en sombra, ladrillo o hierros a la vista. Tres llevan moldura de cornisa.
const ROCAS=Array.from({length:9},(_,n)=>mk(240,200,g=>{
 const r=azarRoca,cornisa=n%3===0,k=11,ps=[];
 for(let i=0;i<k;i++){const a=i/k*TAU+r(-.16,.16),d=r(.74,1);ps.push([120+Math.cos(a)*104*d*(cornisa?1.06:1),104+Math.sin(a)*(cornisa?62:78)*d])}
 const forma=(dx=0,dy=0)=>{g.beginPath();for(const[x,y]of ps)g.lineTo(x+dx,y+dy);g.closePath()};
 if(n%3===1)for(let i=0;i<4;i++){ // hierros retorcidos
  const a=r(-.5,.5)+(i%2?Math.PI:0),x=120+Math.cos(a)*80,y=104+Math.sin(a)*40,l=r(24,42);g.lineCap='round';
  for(const[w,col]of[[6,'#120a07'],[3.2,'#7b4a30']]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.6,y+Math.sin(a)*l,x+Math.cos(a)*l+(i-1.5)*5,y-12+i*9);g.stroke()}
 }
 const luz=g.createLinearGradient(50,20,170,190);luz.addColorStop(0,'#c9bda6');luz.addColorStop(.4,'#8b8272');luz.addColorStop(1,'#34302c');
 g.fillStyle='#0c0a0a';forma(0,4);g.fill();g.fillStyle=luz;forma();g.fill();g.save();forma();g.clip();
 g.fillStyle='#1a1715a8';g.beginPath();g.moveTo(0,124+r(-9,9));for(let x=0;x<=240;x+=24)g.lineTo(x,120+r(-13,13));g.lineTo(240,200);g.lineTo(0,200);g.fill(); // cara rota, en sombra
 if(n%3===2){for(let y=0;y<5;y++)for(let x=-1;x<8;x++){g.fillStyle=['#8a4a35','#74402f','#9b5b41'][r(0,3)|0];g.fillRect(x*36+(y%2?18:0)+2,118+y*15,33,12)}g.fillStyle='#140d0a66';g.fillRect(0,116,240,90)}
 if(cornisa)for(const[y,h,col]of[[54,9,'#e3d8bf'],[63,5,'#3b352e'],[70,13,'#b3a78f'],[83,4,'#2d2823'],[90,6,'#cfc3aa']]){g.fillStyle=col;g.globalAlpha=.82;g.fillRect(0,y,240,h)}
 if(cornisa){g.globalAlpha=.7;for(let x=14;x<240;x+=24){g.fillStyle='#3b352e';g.fillRect(x,96,11,12);g.fillStyle='#ded2b8';g.fillRect(x,96,9,3)}}
 for(let i=0;i<950;i++){g.globalAlpha=r(.05,.34);g.fillStyle=r()<.55?'#191614':'#efe4ca';const t=r(.7,3);g.fillRect(r(0,240),r(0,200),t,t)}
 g.globalAlpha=.85;g.strokeStyle='#17120f';for(let i=0;i<5;i++){let x=r(30,210),y=r(30,120);g.lineWidth=r(.8,2.2);g.beginPath();g.moveTo(x,y);for(let j=0;j<5;j++)g.lineTo(x+=r(-17,17),y+=r(3,17));g.stroke()}
 g.globalAlpha=.46;g.fillStyle='#0c1222';g.fillRect(0,0,240,200); // es de noche
 g.restore();g.globalAlpha=.4;g.strokeStyle='#e0bd8c';g.lineWidth=2.2;g.beginPath();ps.slice(5,10).forEach(([x,y])=>g.lineTo(x,y+1.5));g.stroke();
}));
let rocas=[],cornisas=[],restos=[];
function limpiarDerrumbes(){rocas=[];cornisas=[];restos=[]}

// ───────── sobre la barricada ─────────
const CAIDA=.62;
function pasoAlarma(dt){
 // Se anuncia, respeta la rodada y deja un corredor libre.
 if(!alarm&&stageTime>Math.max(1,6-1.7*pressure())&&wave>=4)alarm={wait:Math.max(1.4,rand(2,5)-pressure()),at:0,span:0};
 if(!alarm)return;
 const a=alarm;
 if(a.wait>0){
  if((a.wait-=dt)>0)return;
  a.at=x;a.span=Math.min(265,155+pressure()*30);a.t=a.max=Math.max(1.5,2.7-pressure()*.35);a.golpe=0;
  SFX.crujido(0);SFX.alertaDerrumbe();vibrar(.5,220);precipitar(a);
  for(let i=0,n=1+(Math.random()<.5);i<n;i++)desprender(i*.35);
 }
 a.t-=dt;shake=Math.max(shake,.14+.2*(1-a.t/a.max));
 if((a.golpe-=dt)<=0){ // el techo golpea cada vez más seguido
  const u=1-a.t/a.max;a.golpe=lerp(.42,.13,u);a.pulso=1;SFX.techo(clamp((a.at-x)/500,-1,1),u,Math.abs(a.at-x)<a.span);if(Math.abs(a.at-x)<a.span)vibrar(.25+.35*u,70);
 }
 a.pulso=Math.max(0,a.pulso-dt*6);
 if(Math.random()<dt*(14+30*(1-a.t/a.max))){ // cascotes y polvo que se adelantan
  const gx=a.at+rand(-1,1)*a.span,X=nearX(gx),Y=worldY(-30,NEARZ);
  if(fx.length<440)fx.push({k:'chip',X,Y,Z:NEARZ,vx:rand(-.1,.1),vy:-1,vz:0,r:rand(.005,.02),col:pick(['#8d8472','#b5aa93','#5c554b']),rot:0,vr:rand(-12,12),life:1,max:1});
  puff('dust',X,Y,NEARZ,{vy:-1.5,r:.06,gr:.3,life:.9,a:.4});
 }
 if(a.t<=0){
  const off=a.at-x;
  if(Math.abs(off)<a.span&&roll<=0)wound(26+pressure()*16,off);
  else points+=125;
  SFX.derrumbe(clamp(off/500,-1,1));shake=1;
  for(let i=0;i<18;i++)puff('dust',nearX(a.at+rand(-1.2,1.2)*a.span),worldY(rand(690,800),NEARZ),NEARZ,{vx:rand(-.5,.5),vy:rand(.05,.5),r:rand(.1,.26),gr:rand(.6,1.1),life:rand(1.2,2.9),a:.5});
  for(let i=0;i<30&&fx.length<440;i++)fx.push({k:'chip',X:nearX(a.at+rand(-.8,.8)*a.span),Y:worldY(740,NEARZ),Z:NEARZ,vx:rand(-1.8,1.8),vy:rand(.8,3.6),vz:0,r:rand(.006,.03),col:pick(['#8d8472','#b5aa93','#3f3a34']),rot:0,vr:rand(-14,14),life:rand(.6,1.2),max:1.2});
  alarm={wait:Math.max(2.75,rand(7,10)-pressure()*1.9),span:0};
 }
}
function precipitar(a){ // los bloques ya saben dónde y cuándo van a caer: el más grande marca el golpe
 for(let i=0;i<9;i++){
  const mayor=i<2;
  rocas.push({gx:a.at+(mayor?(i?.38:-.34):rand(-.92,.92))*a.span,t:a.max+(mayor?i*.07:rand(-.12,.5)),im:i%9,ancho:mayor?rand(215,255):rand(60,135),y:rand(740,772),rot:rand(0,TAU),vr:rand(-4,4),fase:'cae'});
 }
}
const bajoVista=()=>fpv?66-bajoSacos()*300:0;
function pasoRocas(dt){
 const nuevas=[];
 for(const r of rocas){
  if(r.fase==='cae'){
   r.t-=dt;if(r.t<CAIDA)r.rot+=r.vr*dt;if(r.t>0)continue;
   const X=nearX(r.gx),Y=worldY(r.y+bajoVista(),NEARZ),grande=r.ancho>150;
   SFX.roca(clamp((r.gx-x)/600,-1,1),grande?1.2:.7);shake=Math.max(shake,grande?.85:.3);temblor=1;
   for(let i=0;i<(grande?7:3);i++)puff('dust',X,Y,NEARZ,{vx:rand(-.9,.9),vy:rand(.05,.45),r:rand(.06,.14),gr:rand(.5,.9),life:rand(.6,1.4),a:.6});
   if(grande){for(let i=0;i<4;i++)nuevas.push({...r,im:(r.im+i+2)%9,ancho:r.ancho*rand(.34,.52),gx:r.gx+(i-1.5)*34,dy:-20,vx:(i-1.5)*rand(70,150),vy:rand(-420,-190),vr:rand(-7,7),fase:'rueda',piso:r.y+rand(16,58)});r.fin=true}
   else Object.assign(r,{fase:'rueda',dy:0,vx:rand(-120,120),vy:rand(-260,-90),vr:rand(-6,6),piso:r.y+rand(16,62)});
  }else if(r.fase==='rueda'){
   r.vy+=1750*dt;r.dy+=r.vy*dt;r.gx+=r.vx*dt;r.rot+=r.vr*dt;
   if(r.y+r.dy>r.piso&&r.vy>0){r.dy=r.piso-r.y;r.vy*=-.28;r.vx*=.5;r.vr*=.35;if(Math.abs(r.vy)<60){r.fase='quieta';r.t=rand(5,8)}}
  }else if((r.t-=dt)<=0)r.fin=true;
 }
 rocas=rocas.filter(r=>!r.fin).concat(nuevas).slice(-46);
}
function drawRocas(){
 const b=bajoVista();
 for(const r of rocas){
  const px=nearPx(r.gx),h=r.ancho/1.2;
  if(r.fase==='cae'){
   const u=clamp(1-r.t/CAIDA,0,1);
   if(alarm?.span)spr(GLOW.negro,px,r.y+b+20,r.ancho*(.7+u),r.ancho*.3*(.7+u),.2+.75*u*u);
   if(r.t>=CAIDA)continue;
   const py=r.y+b-980*(1-u*u)-h*.25;
   for(let i=3;i>0;i--)spr(ROCAS[r.im],px,py-i*26*u,r.ancho,h,.13*u,r.rot); // barrido de la velocidad
   spr(ROCAS[r.im],px,py,r.ancho,h,1,r.rot);
  }else{
   const a=r.fase==='quieta'?clamp(r.t,0,1):1,py=r.y+b+(r.dy||0);
   spr(GLOW.negro,px,r.piso+b+h*.24,r.ancho*1.25,h*.5,.7*a);spr(ROCAS[r.im],px,py+(1-a)*20,r.ancho,h,a,r.rot);
  }
 }
}
// Franja roja común a todos los peligros que marcan un lugar. Verde: ya saliste.
function zonaPeligro(gx,span,u,rojo='#ff6643'){
 const px=nearPx(gx),color=Math.abs(gx-x)>=span?'#8bf4cc':rojo;
 c.save();c.globalAlpha=.25+.1*Math.sin(time*13);
 const g=c.createLinearGradient(0,632,0,782);g.addColorStop(0,'#ff402000');g.addColorStop(1,'#ff4020');c.fillStyle=g;c.fillRect(px-span,632,span*2,150);
 c.globalAlpha=1;line(px-span,777,px+span,777,'#250c0b',8);line(px-span,777,px-span+2*span*clamp(u,0,1),777,color,5);c.restore();
}
// El derrumbe tiene su propio color: franjas amarillas y negras. El rojo ya lo usan las heridas, la furia y los ataques.
const FRANJA=mk(720,32,g=>{g.fillStyle='#ffd21f';g.fillRect(0,0,720,32);g.fillStyle='#14110a';for(let i=-1;i<19;i++){g.beginPath();g.moveTo(i*40,32);g.lineTo(i*40+20,32);g.lineTo(i*40+52,0);g.lineTo(i*40+32,0);g.fill()}});
const COLUMNA=mk(32,256,g=>{const q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,'#ffd21f');q.addColorStop(.35,'#ffb41f70');q.addColorStop(.75,'#ffb41f38');q.addColorStop(1,'#ffd21fa0');g.fillStyle=q;g.fillRect(0,0,32,256)});
function franja(px,y,w,h,a){const s=(time*70)%40;c.globalAlpha=a;c.drawImage(FRANJA,40-s,0,w*32/h>640?640:w*32/h,32,px,y,w,h);c.globalAlpha=1}
function drawAlarm(){
 if(!alarm?.span||state!=='play'||muerte>0)return;
 const a=alarm,u=1-a.t/a.max,px=nearPx(a.at),w=a.span*2,x0=px-a.span,dentro=Math.abs(a.at-x)<a.span,late=window.reducedMotion?.5:a.pulso||0,fuerte=dentro?1:.45;
 c.save();
 c.globalAlpha=(.2+.16*late+.1*u)*fuerte;c.drawImage(COLUMNA,x0,0,w,777); // toda la columna que se viene abajo
 franja(x0,118,w,22,(.75+.25*late)*fuerte);franja(x0,762,w,24,(.85+.15*late)*fuerte);
 c.globalAlpha=1;line(x0,754,x0+w,754,'#14110a',9);line(x0,754,x0+w*(1-u),754,dentro?'#ffd21f':'#8bf4cc',5); // lo que falta
 for(let i=0;i<3;i++){ // triángulos que bajan
  const q=(time*(1.1+u)+i/3)%1,y=170+q*330,t=34+16*late;c.globalAlpha=Math.sin(Math.PI*q)*fuerte;
  c.beginPath();c.moveTo(px-t,y);c.lineTo(px+t,y);c.lineTo(px,y+t*1.05);c.closePath();c.lineJoin='round';c.lineWidth=9;c.strokeStyle='#14110a';c.stroke();c.fillStyle='#ffd21f';c.fill();
 }
 if(dentro){ // flechas grandes hacia la salida que tiene lugar, a los dos lados de la mira
  tint(470,'255,196,20',.16+.22*late);
  const d=a.at<800?1:-1;
  for(let i=0;i<4;i++){
   const q=(time*1.9-i*.16)%1,X=800+d*(305+i*62),t=38;c.globalAlpha=.35+.65*Math.max(0,Math.sin(Math.PI*q));
   c.beginPath();c.moveTo(X,560-t);c.lineTo(X+d*t,560);c.lineTo(X,560+t);c.lineWidth=21;c.lineCap=c.lineJoin='round';c.strokeStyle='#14110a';c.stroke();c.lineWidth=12;c.strokeStyle='#ffd21f';c.stroke();
  }
 }
 c.restore();
}

// ───────── en la calle ─────────
function desprender(espera=0,destino){
 const vivos=foes.filter(f=>!f.dead&&f.Z<19),f=destino||(vivos.length&&Math.random()<.75?pick(vivos):{X:rand(-5,5),Z:rand(8,15)});
 const X=clamp(f.X+rand(-.9,.9),-6.5,6.5),Z=clamp(f.Z+rand(-.4,.6),7.2,18),l=X>0?1:-1;
 cornisas.push({X,Z,X0:X+l*rand(2.2,3.4),Y0:rand(7,8.5),t:-.75-espera,T:.95,im:rand(0,9)|0,esc:rand(1.25,1.75),rot:rand(0,TAU),vr:-l*rand(2,4),aviso:false});
}
function pasoCornisas(dt){
 for(const k of cornisas){
  k.t+=dt;
  if(k.t>-.75&&!k.aviso){k.aviso=true;SFX.crujido(panOf(k.X));for(let i=0;i<8;i++)puff('dust',k.X0+rand(-.6,.6),k.Y0+rand(-.5,.5),k.Z,{vx:rand(-.6,.6),vy:rand(-.6,.4),r:.35,gr:1.1,life:1.1,a:.55})}
  if(k.t>-.75&&Math.random()<dt*26){fx.length<440&&fx.push({k:'chip',X:k.X+rand(-.7,.7),Y:rand(4,6),Z:k.Z,vx:0,vy:-2,vz:0,r:rand(.02,.06),col:'#9d937f',rot:0,vr:9,life:1.3,max:1.3})}
  if(k.t>0)k.rot+=k.vr*dt;
  if(k.t<k.T)continue;
  k.fin=true;const p=ROCAS[k.im];SFX.derrumbe(panOf(k.X),.62);shake=Math.max(shake,clamp(6/k.Z,.3,.65));
  decals.push({X:k.X,Z:k.Z,r:1.3*k.esc,t:14});splash(k.X,k.Z,16);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)fx.push({k:'shard',im:p,sx:i*48,sy:j*66,sw:48,sh:66,q:240/k.esc,X:k.X+(i-2)*.2,Y:.3+(2-j)*.25,Z:k.Z-.1,vx:(i-2)*rand(.5,1.5),vy:rand(1,5)*(1-j*.22),vz:rand(-1.4,.6),rot:rand(0,3),vr:rand(-9,9),life:rand(1.6,3.4),max:3});
  for(let i=0;i<13;i++)puff('dust',k.X+rand(-.8,.8),rand(.1,.9),k.Z-.2,{vx:rand(-2.2,2.2),vy:rand(.1,1.3),r:rand(.4,.8),gr:rand(1,1.8),life:rand(1,2.4),a:.6});
  for(let i=0;i<3;i++)restos.push({X:k.X+(i-1)*k.esc*.42,Z:k.Z+rand(-.2,.2),im:(k.im+i)%9,esc:k.esc*rand(.36,.6),rot:rand(-.5,.5),t:16});
  for(const f of foes)if(!f.dead&&!f.alto&&Math.hypot(f.X-k.X,(f.Z-k.Z)*.8)<1.1*k.esc)damage(f,f.k.big?12:30,false,{X:k.X,Z:k.Z+.4});
  for(const v of covers)if(v.hp>0&&Math.hypot(Math.max(0,Math.abs(v.X-k.X)-v.d.w/2),v.Z-k.Z)<1.1)hurtCover(v,95);
  for(const b of drums)if(b.hp>0&&Math.hypot(b.X-k.X,b.Z-k.Z)<1.3){b.hp=0;b.boom=.1}
 }
 cornisas=cornisas.filter(k=>!k.fin);for(const r of restos)r.t-=dt;restos=restos.filter(r=>r.t>0).slice(-18);
}
function drawCornisa(k){
 const g=proj(k.X,0,k.Z),u=clamp(k.t/k.T,0,1),w=k.esc*g.s;
 if(k.t<-.75)return;
 spr(GLOW.negro,g.x,g.y,w*(1.1+u*.7),w*(heavy()?.8:.34)*(1+u*.5),.25+.65*u);
 const a=.5+.4*Math.sin(time*18);c.globalAlpha=a*(1-u*.6);c.strokeStyle='#ff8a4a';c.lineWidth=2.5;c.beginPath();c.ellipse(g.x,g.y,w*.8,w*(heavy()?.42:.2),0,0,TAU);c.stroke();c.globalAlpha=1;
 if(k.t<=0)return;
 const p=proj(lerp(k.X0,k.X,u),lerp(k.Y0,.25,u*u),k.Z);spr(ROCAS[k.im],p.x,p.y,w,w/1.2,1,k.rot);
}
function drawResto(r){
 const p=proj(r.X,0,r.Z),w=r.esc*p.s,a=clamp(r.t/2,0,1);spr(GLOW.negro,p.x,p.y,w*1.6,w*.4,.8*a);spr(ROCAS[r.im],p.x,p.y-w*.22,w,w/1.2,a,r.rot);
}
const derrumbesEnEscena=()=>[...cornisas.map(k=>[k.Z-.05,drawCornisa,k]),...restos.map(r=>[r.Z,drawResto,r])];

// ───────── coberturas ─────────
const techo=(v,u)=>{const col=clamp(u*48|0,0,47);for(let w=0;w<24;w++)if(parseInt(v.e.mask[w][col>>2],16)>>(3-(col&3))&1)return w/24;return 1};
const enHueco=(v,u,w)=>!!v.huecos&&v.huecos.some(h=>Math.hypot(u*v.e.w-h.x,w*v.e.h-h.y)<h.r);
// Pierde un pedazo del borde de arriba. Por el hueco se ve y se tira.
function morder(v){
 const u=clamp(v.golpe??rand(.2,.8),.1,.9),w=techo(v,u);if(w>.7)return;
 const e=v.e,r=Math.min(e.w*rand(.085,.125),e.h*.3),cx=u*e.w,cy=w*e.h+r*.35,im=tex(v),g=im.getContext('2d'),copia=mk(Math.ceil(r*2.6),Math.ceil(r*2.6),q=>q.drawImage(im,-cx+r*1.3,-cy+r*1.3)),lado=copia.width;
 const borde=k=>{g.beginPath();for(const[a,d]of ps)g.lineTo(cx+Math.cos(a)*r*d*k,cy+Math.sin(a)*r*d*k);g.closePath()},ps=Array.from({length:13},(_,i)=>[i/13*TAU,rand(.82,1.2)]);
 g.save();g.globalCompositeOperation='source-atop';g.lineJoin='round';g.lineWidth=13;g.strokeStyle=v.d.mat==='madera'?'#c79a62':v.d.mat==='metal'?'#1a1512':'#9a9080';borde(1.03);g.stroke();g.lineWidth=5;g.strokeStyle='#120d0a';borde(1.02);g.stroke();
 for(let i=0;i<5;i++){const a=rand(0,Math.PI);let X=cx+Math.cos(a)*r,Y=cy+Math.sin(a)*r;g.lineWidth=rand(1,2.4);g.beginPath();g.moveTo(X,Y);for(let j=0;j<4;j++)g.lineTo(X+=Math.cos(a)*r*.25+rand(-7,7),Y+=Math.abs(Math.sin(a))*r*.25+rand(-3,9));g.stroke()}
 g.globalCompositeOperation='destination-out';borde(1);g.fill();g.restore();
 (v.huecos??=[]).push({x:cx,y:cy,r:r*.86});
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)fx.push({k:'shard',im:copia,sx:i*lado/3,sy:j*lado/3,sw:lado/3,sh:lado/3,q:e.px,X:v.X+(cx-e.ox+(i-1)*r*.7)/e.px,Y:(e.oy-cy-(j-1)*r*.7)/e.px,Z:v.Z-.15,vx:(i-1)*rand(.5,1.8),vy:rand(.8,3.6),vz:rand(-1.4,-.2),rot:rand(-.4,.4),vr:rand(-8,8),life:rand(1.2,2.6),max:2.2});
 for(let i=0;i<6;i++)puff('dust',v.X+(cx-e.ox)/e.px,(e.oy-cy)/e.px,v.Z-.2,{vx:rand(-.9,.9),vy:rand(0,.8),r:.2,gr:1,life:rand(.5,1.1),a:.6});
 SFX.roca(panOf(v.X),.7);v.jolt=1;
}
// Se desploma: la textura se quiebra en pedazos desparejos; los de arriba saltan y los de abajo ceden un instante después.
function wreck(v){
 const im=tex(v),e=v.e,nx=8,ny=5,W=im.width,H=im.height,cw=W/nx,ch=H/ny,M=1.9,
  nudo=Array.from({length:nx+1},(_,i)=>Array.from({length:ny+1},(_,j)=>[(i+(i%nx?rand(-.36,.36):0))*cw,(j+(j%ny?rand(-.36,.36):0))*ch]));
 const hoja=mk(Math.ceil(nx*cw*M),Math.ceil(ny*ch*M),g=>{
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
   const q=[nudo[i][j],nudo[i+1][j],nudo[i+1][j+1],nudo[i][j+1]],ox=(i+.5)*cw*M-(i+.5)*cw,oy=(j+.5)*ch*M-(j+.5)*ch;
   g.save();g.translate(ox,oy);g.beginPath();for(const[a,b]of q)g.lineTo(a,b);g.closePath();g.clip();g.drawImage(im,0,0);
   g.globalCompositeOperation='source-atop';g.strokeStyle='#0a0706c0';g.lineWidth=7;g.stroke();g.strokeStyle='#e9dcc055';g.lineWidth=2;g.beginPath();g.moveTo(...q[0]);g.lineTo(...q[1]);g.stroke();g.restore();
  }});
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
  const alto=1-j/(ny-1),lado=(i+.5)/nx-.5;
  fx.push({k:'shard',im:hoja,sx:i*cw*M,sy:j*ch*M,sw:cw*M,sh:ch*M,q:e.px,X:v.X+((i+.5)*cw-e.ox)/e.px,Y:(e.oy-(j+.5)*ch)/e.px,Z:v.Z-rand(0,.2),espera:(1-alto)*rand(.05,.22),
   vx:lado*rand(1.2,3.6)*(.5+alto),vy:rand(.4,2.2)+alto*rand(.6,3.6),vz:rand(-1.5,.6),rot:0,vr:rand(-7,7)*(.4+alto),life:rand(2,5.5),max:2.6});
 }
 const polvo=(n,a)=>{for(let i=0;i<n;i++)puff('dust',v.X+rand(-1,1)*v.d.w*.45,rand(.05,.9),v.Z-.2,{vx:rand(-1.8,1.8),vy:rand(.1,1.1),r:rand(.35,.75),gr:rand(1,1.7),life:rand(.9,2.2),a})};
 polvo(12,.6);late.push({t:.2,fn:()=>{polvo(8,.5);SFX.roca(panOf(v.X),1);shake=Math.max(shake,.25)}});
 if(v.d.mat==='piedra')for(let i=0;i<3;i++)restos.push({X:v.X+rand(-.8,.8),Z:v.Z-rand(.1,.5),im:rand(0,9)|0,esc:rand(.3,.5),rot:rand(-.6,.6),t:22});
 const g=im.getContext('2d');g.save();g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(0,0);let q=.78;for(let i=0;i<=46;i++){const u=i/46;q=clamp(q+rand(-.045,.045)+(.80-q)*.18,.66,.93);g.lineTo(W*u,H*Math.min(.99,q+Math.abs(u-.5)**3*1.1))}g.lineTo(W,0);g.fill();g.restore();
 g.save();g.globalCompositeOperation='source-atop';g.fillStyle='#0008';g.fillRect(0,0,W,H);g.restore();
}
