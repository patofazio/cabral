'use strict';
/* Las maniobras del comandante que cruzan la calle: la onda del pisotón, los cohetes, el barrido del visor, la embestida y el escudo.
   gx: posición sobre la barricada, igual que los pulsos. */
let ondas=[],cohetes=[];
const ONDA_ANCHO=150,COHETE_RADIO=112;
function limpiarCombate(){ondas=[];cohetes=[];chispasEnAire=[];pedazosPaves=[];avisosPaves=[];radio=null;cortarCine();limpiarDerrumbes();limpiarTactica()}
function ondaVisual(f,col){
 fx.push({k:'ring',X:f.X,Y:1.1,Z:f.Z,r:.4,gr:12,life:.55,max:.55});
 for(let i=0;i<18;i++)spark(f.X,1.3,f.Z-.1,6,col,.7,4);shake=Math.max(shake,.4);
}
function dejarEstela(f){if(f.pose&&!window.reducedMotion&&(!f.estela.length||f.estela.at(-1).l<.82))f.estela.push({pose:f.pose,l:1})}
function drawEstela(f){
 const p=f.pose;add(()=>{for(const e of f.estela){f.pose=e.pose;c.globalAlpha=.34*e.l;body(f,false)}});f.pose=p;c.globalAlpha=1;
}
function aterrizar(f,k=1){
 SFX.aterriza(panOf(f.X),Math.min(1.1,k));shake=Math.max(shake,.85*k);decals.push({X:f.X,Z:f.Z,r:1.5*k+.6,t:13});splash(f.X,f.Z,24);
 for(let i=0;i<16*k+4;i++){const a=rand(0,TAU);puff('dust',f.X+Math.cos(a)*.4,rand(.05,.3),f.Z-.1,{vx:Math.cos(a)*rand(1.6,3.6),vy:rand(.1,.8),vz:Math.sin(a),r:rand(.25,.5),gr:rand(.9,1.6),life:rand(.6,1.4),a:.6})}
 for(let i=0;i<14*k;i++)fx.push({k:'chip',X:f.X,Y:.1,Z:f.Z-.2,vx:rand(-4,4),vy:rand(1.6,5.6),vz:rand(-1.6,.6),r:rand(.025,.07),col:pick(['#5b5248','#38322c','#7b7164']),rot:0,vr:rand(-15,15),life:1.2,max:1.2});
 fx.push({k:'ring',X:f.X,Y:.1,Z:f.Z,r:.3,gr:13,life:.34,max:.34});
}

// ───────── onda del pisotón ─────────
function golpeDeSuelo(f){
 aterrizar(f);const ira=f.phase===4;
 for(let i=0;i<(ira?2:1);i++)ondas.push({X:f.X,Z:f.Z,gx:i?null:anticipar(.8,.35),t:-i*.5,T:.95,semilla:rand(0,99),ira}); // la segunda elige lugar al salir
}
const puntoOnda=(o,u)=>{ // avanza parejo en pantalla
 const Z=1/lerp(1/o.Z,1/3.6,clamp(u,0,1)),X1=worldX(nearPx(o.gx),3.6);return[lerp(o.X,X1,(o.Z-Z)/(o.Z-3.6)),Z];
};
function pasoManiobras(dt){
 for(const o of ondas){
  if((o.t+=dt)<0)continue;o.gx??=anticipar(.8,.4);
  const u=o.t/o.T,[X,Z]=puntoOnda(o,u);
  if(Math.random()<dt*70){
   puff('dust',X+rand(-.4,.4),.1,Z,{vx:rand(-.7,.7),vy:rand(.4,1.3),r:rand(.12,.26),gr:.9,life:rand(.4,.9),a:.6});
   if(fx.length<440)fx.push({k:'chip',X,Y:.1,Z,vx:rand(-1.4,1.4),vy:rand(1.4,3.8),vz:0,r:rand(.02,.06),col:pick(['#5b5248','#8d8472']),rot:0,vr:9,life:.8,max:.8});
  }
  if(u<1)continue;
  o.fin=true;const off=o.gx-x;nearBoom(nearPx(o.gx),760);SFX.derrumbe(clamp(off/500,-1,1),.7);shake=Math.max(shake,.7);temblor=1;
  if(Math.abs(off)<ONDA_ANCHO&&roll<=0)wound(26*(protegido()?.5:1),off);else points+=50;
 }
 ondas=ondas.filter(o=>!o.fin);
 for(const k of cohetes){
  if((k.t+=dt)<k.T)continue;
  k.fin=true;const off=k.gx-x;nearBoom(nearPx(k.gx),752);SFX.boom(clamp(off/500,-1,1),.8);shake=Math.max(shake,.6);
  if(Math.abs(off)<COHETE_RADIO&&roll<=0)wound(20*(protegido()?.5:1),off);
 }
 cohetes=cohetes.filter(k=>!k.fin);
}
function drawOndas(){ // grieta encendida que corre hacia vos
 for(const o of ondas){
  if(o.t<0||o.gx==null)continue;
  const u=o.t/o.T,n=22,p=[];
  for(let i=0;i<=n;i++){const [X,Z]=puntoOnda(o,u*i/n),q=proj(X+(i>0&&i<n?Math.sin(i*2.3+o.semilla)*.16:0),0,Z);p.push([q.x,q.y,q.s])}
  c.lineCap='round';
  for(const[w,col,luz]of[[.34,'#0b0605'],[.16,o.ira?'#ff4a1c':'#37c8ff',1],[.05,'#fff',1]]){
   if(luz)c.globalCompositeOperation='lighter';
   for(let i=1;i<=n;i++){c.globalAlpha=luz?.25+.75*(i/n)**2:.85;line(p[i-1][0],p[i-1][1],p[i][0],p[i][1],col,Math.max(1.5,p[i][2]*w*(.4+.6*i/n)))}
   c.globalCompositeOperation='source-over';
  }
  c.globalAlpha=1;c.lineCap='butt';const[hx,hy,s]=p[n];
  add(()=>{spr(o.ira?GLOW.rojo:GLOW.azul,hx,hy,s*2.4,s*1.3,.85);spr(GLOW.oro,hx,hy-s*.1,s*.9,s*.7,.9)});
 }
}

// ───────── cohetes ─────────
function lanzarCohete(f,i){ // el primero va a donde estás y el segundo a donde vas; los demás cierran los costados y siempre queda un hueco
 const s=Math.sign(velX)||pick([-1,1]),salto=Math.abs(velX)<60?s*235:clamp(velX*.7,-260,260);
 const gx=clamp(i===0?x:i===1?x+salto:x+(i%2?-1:1)*s*(470+(i>>2)*235),70,1530);
 const h=f.pose?app(f.pose.T,i%2?285:71,60):proj(f.X,2,f.Z);
 cohetes.push({gx,x0:h.x,y0:h.y,t:0,T:1.6+i*.2,giro:rand(-60,60)});f.recoil=1.2;SFX.cohete(panOf(f.X));shake=Math.max(shake,.2);
}
function puntoCohete(k){ // [x, y, ángulo, largo]: sube, se pierde arriba y cae
 const u=k.t/k.T;
 if(u<.36){const v=u/.36;return[k.x0+k.giro*v+Math.sin(v*9)*6,lerp(k.y0,-140,v*v),-Math.PI/2,28]}
 if(u<.52)return null;
 const v=(u-.52)/.48;return[nearPx(k.gx)+(1-v)*k.giro*2.4,lerp(-160,748,v*(.55+.45*v)),Math.atan2(800,-k.giro*2.2),lerp(40,96,v)];
}
function derribarCohete(px,py){
 for(const k of cohetes){
  const p=puntoCohete(k);if(!p||Math.hypot(px-p[0],py-p[1])>Math.max(30,p[3]*.6))continue;
  cohetes=cohetes.filter(q=>q!==k);stat.hits++;points+=150*mult();charge(8);
  const X=worldX(p[0],5),Y=worldY(p[1],5);boomFx(X,Y,5,.45);SFX.boom(panOf(X),.6);confirmarGranada();return true;
 }
 return false;
}
const COHETE=mk(120,40,g=>{
 const q=g.createLinearGradient(0,8,0,32);q.addColorStop(0,'#aab6bf');q.addColorStop(.45,'#4b5660');q.addColorStop(1,'#12171c');
 g.fillStyle='#20262c';for(const s of[-1,1]){g.beginPath();g.moveTo(30,20);g.lineTo(4,20+s*18);g.lineTo(14,20);g.fill()}
 g.fillStyle=q;g.beginPath();g.moveTo(12,11);g.lineTo(84,11);g.quadraticCurveTo(112,14,117,20);g.quadraticCurveTo(112,26,84,29);g.lineTo(12,29);g.fill();
 g.fillStyle='#e0452a';g.fillRect(80,11,7,18);g.fillStyle='#e8d9a0';g.fillRect(34,11,4,18);
});
function drawCohete(k){
 const p=puntoCohete(k),px=nearPx(k.gx),u=k.t/k.T;
 spr(GLOW.negro,px,790,210*u,40*u,.7*u);
 c.globalAlpha=.35+.5*u;c.strokeStyle=Math.abs(k.gx-x)<COHETE_RADIO?'#ff5a30':'#8bf4cc';c.lineWidth=3;c.beginPath();c.ellipse(px,786,lerp(190,COHETE_RADIO,u),lerp(34,19,u),0,0,TAU);c.stroke();c.globalAlpha=1;
 if(!p)return;
 const[a,b,r,l]=p,cx=Math.cos(r),sy=Math.sin(r);
 add(()=>{
  for(let i=0;i<7;i++){const d=l*(.45+i*.3),q=l*(.75-i*.06);spr(PUFF.fire[i%4],a-cx*d+rand(-3,3),b-sy*d,q,q,.8-i*.11,i)}
  spr(GLOW.naranja,a-cx*l*.5,b-sy*l*.5,l*2.4,l*2.4,.7);
 });
 spr(COHETE,a,b,l*1.3,l*.43,1,r);
}

// ───────── barrido ─────────
function barrer(f,u){ // desde: 1 arranca a la izquierda, -1 a la derecha
 const g=f.desde>0?lerp(-70,1670,u):lerp(1670,-70,u),antes=f.haz??g;f.haz=g;
 if(!f.toco&&x>Math.min(g,antes)-40&&x<Math.max(g,antes)+40&&roll<=0&&!(protegido()&&!asomado())){f.toco=true;wound(28,g-x)}
 const X=nearX(g);temblor=Math.max(temblor,.4);
 for(let i=0;i<2;i++)spark(X,worldY(740,NEARZ),NEARZ,1.6,pick(['#fff','#ffb04a','#9ff4ff']),.3,5);
 if(Math.random()<.6)puff('smoke',X,worldY(750,NEARZ),NEARZ,{vy:.5,vx:rand(-.2,.2),r:.05,gr:.5,life:rand(.5,1.2),a:.5});
}
function drawBarrido(){
 const f=boss;if(!f?.pose||f.dead||cine)return;
 const ira=f.phase===4,halo=ira?GLOW.rojo:GLOW.azul,col=ira?'#ff4a22':'#3fd4ff',d=f.desde;
 const ox=(f.pose.e1.x+f.pose.e2.x)/2,oy=(f.pose.e1.y+f.pose.e2.y)/2;
 if(f.accion==='cargaLaser'){
  const u=clamp(1-f.tm/.95,0,1);
  add(()=>{
   spr(halo,ox,oy,50+220*u,50+220*u,.5+.5*u);c.globalAlpha=.25+.5*u;line(ox,oy,nearPx(d>0?0:1600),742,col,1.5+2*Math.random());c.globalAlpha=1;
   for(let i=0;i<9;i++){const v=(time*2.2+i/9)%1,a=i*2.4;spr(halo,ox+Math.cos(a)*90*(1-v),oy+Math.sin(a)*90*(1-v),9,9,v)}
   c.fillStyle=col; // flechas: hacia dónde va
   for(let i=0;i<4;i++){const q=(time*1.5+i*.25)%1,px=800+d*(q*520-260);c.globalAlpha=.6*Math.sin(Math.PI*q);c.beginPath();c.moveTo(px,686);c.lineTo(px+d*34,704);c.lineTo(px,722);c.lineTo(px+d*10,704);c.fill()}c.globalAlpha=1;
  });
  return;
 }
 if(f.accion!=='barrido'||f.haz==null)return;
 const ex=nearPx(f.haz),ey=744;
 add(()=>{
  c.lineCap='round';
  for(const[w,k,a]of[[54,col,.16],[26,col,.42],[11,ira?'#ffb07a':'#b8f4ff',.8],[4,'#fff',1]]){c.globalAlpha=a;line(ox,oy,ex+rand(-2,2),ey,k,w*rand(.85,1.15))}
  c.globalAlpha=1;c.lineCap='butt';
  spr(halo,ox,oy,190,190,1);spr(halo,ex,ey,330,230,.95);spr(GLOW.oro,ex,ey,130,100,1);spr(halo,ex-d*130,ey+18,420,70,.5);
 });
}

// ───────── embestida ─────────
function arrasar(f){ // se lleva puesto lo que encuentra; un barril en el camino lo frena
 for(const v of covers)if(v.hp>0&&Math.abs(v.Z-f.Z)<.6&&Math.abs(v.X-f.X)<v.d.w/2+.35){v.golpe=null;hurtCover(v,9999);shake=Math.max(shake,.6)}
 for(const b of drums)if(b.hp>0&&Math.hypot(b.X-f.X,b.Z-f.Z)<1.1){b.hp=0;b.boom=.01;aturdir(f,2.6);return}
 if(Math.random()<.5)splash(f.X,f.Z,10);
}
function chocar(f){
 const i=f.sector,antes=sacos[i],off=i*320+160-x;
 sacos[i]=Math.max(0,antes-1);reventarSacos(i,antes);f.aguante=0;
 SFX.aterriza(clamp(off/600,-1,1),1);shake=1.1;temblor=1;
 for(let j=0;j<9;j++)puff('dust',nearX(i*320+rand(20,300)),worldY(750,NEARZ),NEARZ,{vx:rand(-.6,.6),vy:rand(.1,.6),r:.12,gr:.8,life:rand(.6,1.3),a:.6});
 if(tramo(x)===i&&roll<=0)wound(36*(antes&&cover>.55?.6:1),off);else points+=100;
}

// ───────── escudo ─────────
const PANAL=mk(260,320,g=>{
 g.beginPath();g.ellipse(130,160,126,156,0,0,TAU);g.clip();
 const q=g.createRadialGradient(130,160,40,130,160,150);q.addColorStop(0,'rgba(80,215,255,.05)');q.addColorStop(.72,'rgba(80,215,255,.2)');q.addColorStop(1,'rgba(190,246,255,.95)');g.fillStyle=q;g.fillRect(0,0,260,320);
 g.strokeStyle='rgba(170,240,255,.5)';g.lineWidth=1.6;const r=19;
 for(let j=-1;j<13;j++)for(let i=-1;i<9;i++){
  const X=i*r*1.74+(j%2?r*.87:0),Y=j*r*1.5;g.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;g.lineTo(X+Math.cos(a)*r,Y+Math.sin(a)*r)}g.closePath();g.stroke();
 }
});
function alzarEscudo(f){f.escudo=f.escudoMax=f.max*.11;f.golpes=[];orden(f,'escudo',3);SFX.escudo(panOf(f.X))}
function golpeEscudo(f,n,X=f.X,Y=1.3){
 f.escudo-=n;f.golpes=[...(f.golpes||[]).slice(-5),{X,Y,en:time}];hit=.14;marca='impacto';SFX.escudoGolpe(panOf(f.X));
 for(let i=0;i<4;i++)spark(X,Y,f.Z-.6,4,'#9ff4ff',.3);
 if(f.escudo<=0){SFX.escudoRoto(panOf(f.X));ondaVisual(f,'#9ff4ff');points+=300;aturdir(f)}
}
function drawEscudo(f){
 if(!(f.escudo>0)||!f.pose)return;
 const p=f.pose,k=f.escudo/f.escudoMax,w=p.s*2.1*f.size,h=p.s*2.5*f.size,y=(p.hy+p.gy)/2-p.s*.1,u=clamp((3-f.tm)*5,.1,1);
 add(()=>{
  spr(PANAL,p.px,y,w*u,h*u,(.45+.4*k)*(k<.35&&Math.sin(time*40)<0?.4:1));spr(GLOW.azul,p.px,y,w*1.5,h*1.3,.28);
  for(const g of f.golpes||[]){
   const v=(time-g.en)/.35;if(v>=1||v<0)continue;
   const q=proj(g.X,g.Y,f.Z),r=v*p.s*.7;spr(GLOW.azul,q.x,q.y,r*3,r*3,.7*(1-v));c.globalAlpha=1-v;c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.ellipse(q.x,q.y,r,r,0,0,TAU);c.stroke();
  }
  c.globalAlpha=1;
 });
}

// ───────── avisos ─────────
function drawPeligros(){
 if(state!=='play'||muerte>0)return;
 for(const o of ondas)if(o.t>=0&&o.gx!=null)zonaPeligro(o.gx,ONDA_ANCHO,o.t/o.T);
 if(boss?.accion==='embiste'||boss?.accion==='embestida')zonaPeligro(boss.sector*320+160,160,boss.accion==='embestida'?1:1-boss.tm/.95,'#ff3c22');
 for(const k of cohetes)drawCohete(k);
}
function avisoPeligro(){
 const a=boss?.accion;
 if((a==='cargaLaser'||a==='barrido')&&!boss.toco&&!(protegido()&&!asomado()))return sacos[tramo(x)]?'Barrido  ·  Cubrite':'Barrido  ·  Rodá';
 if((a==='embiste'||a==='embestida')&&tramo(x)===boss.sector)return'Embestida  ·  Movete';
 if(ondas.some(o=>o.t>=0&&Math.abs(o.gx-x)<ONDA_ANCHO+15))return'Onda  ·  Movete';
 if(cohetes.some(k=>Math.abs(k.gx-x)<COHETE_RADIO+10))return'Cohetes  ·  Movete';
 return'';
}
