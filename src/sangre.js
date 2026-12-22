'use strict';
/* Sangre: chorros, charcos en el piso, salpicaduras en las coberturas y en la cámara. Se apaga en Opciones. */
let charcos=[],lente=[];
const MANCHA=Array.from({length:5},()=>mk(160,160,g=>{ // mancha irregular: centro espeso, gotas sueltas y brillo mojado
 const gota=(x,y,r)=>{g.beginPath();g.ellipse(x,y,r,r*rand(.75,1.1),rand(0,3),0,TAU);g.fill()};
 g.fillStyle='#8a0b08';for(let i=0;i<16;i++){const a=rand(0,TAU),d=rand(0,30);gota(80+Math.cos(a)*d,80+Math.sin(a)*d,rand(11,24))}
 for(let i=0;i<26;i++){const a=rand(0,TAU),d=rand(40,76);gota(80+Math.cos(a)*d,80+Math.sin(a)*d,rand(1,6)*(1.4-d/90))}
 g.globalCompositeOperation='source-atop';const q=g.createRadialGradient(80,80,4,80,80,60);q.addColorStop(0,'#4a0302');q.addColorStop(.7,'#6c060400');g.fillStyle=q;g.fillRect(0,0,160,160);
 g.fillStyle='#ff9a8a30';for(let i=0;i<5;i++){g.beginPath();g.ellipse(rand(50,105),rand(50,90),rand(6,15),rand(1.5,4),-.2,0,TAU);g.fill()}
}));
function charco(X,Z,max,crece=1){
 if(!opciones.sangre)return;if(charcos.length>70)charcos.shift();
 charcos.push({X,Z,r:max*.18,max,crece,im:Math.random()*5|0,rot:rand(0,TAU),t:26});
}
function gotas(X,Y,Z,n,v,dx=0){
 for(let i=0;i<n&&fx.length<460;i++)fx.push({k:'chip',sangre:true,X,Y,Z,vx:rand(-v,v)+dx,vy:rand(.2,v*1.5),vz:rand(-.8,.8),r:rand(.01,.034),col:pick(['#8e0d0a','#6d0706','#b3150f']),rot:0,vr:0,life:rand(.7,1.3),max:1.3});
}
function bloodFx(X,Y,Z,head,big){
 if(big)for(let i=0;i<7;i++)spark(X,Y,Z,3.6,'#ffd9a0',.28);
 if(!opciones.sangre){if(!big)hitFx('arena',X,Y,Z);return}
 SFX.blood(panOf(X),head||big);
 puff('blood',X,Y,Z,{r:head?.2:.13,gr:head?1.7:1.1,life:head?.6:.42,a:.9,vy:.35});
 puff('blood',X,Y,Z+.2,{r:.1,gr:1.3,life:.5,a:.65,vx:rand(-.9,.9),vy:.5});
 gotas(X,Y,Z,head?26:big?8:13,head?3.1:2.2);
}
// golpe final: estalla, mancha lo que tiene delante y deja marca en el piso
function desangrar(f,head){
 if(!opciones.sangre||f.agua)return;const Y=f.h+(head?.75:.45)*f.size,s=f.size;
 for(let i=0;i<(head?5:3);i++)puff('blood',f.X+rand(-.1,.1),Y,f.Z-.1,{vx:rand(-1.5,1.5),vy:rand(.1,1.3),r:.14*s,gr:rand(1,1.9),life:rand(.4,.8),a:.85});
 gotas(f.X,Y,f.Z-.1,head?30:20,head?3.8:3);
 for(let i=0;i<4;i++)charco(f.X+rand(-.8,.8),f.Z+rand(-.5,.4),rand(.18,.42));
 for(const v of covers)if(v.hp>0&&v.box&&v.Z<f.Z+.2&&f.Z-v.Z<1.4&&Math.abs(v.X-f.X)<v.d.w/2+.5)manchar(v,f.X,Y);
}
function manchar(v,X,Y){
 const g=tex(v).getContext('2d'),e=v.e,x=e.ox+(X-v.X)*e.px,y=clamp(e.oy-Y*e.px,e.h*.06,e.h*.6);
 g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=.85;
 for(let i=0;i<3;i++){const r=rand(40,95);g.drawImage(pick(MANCHA),x-r/2+rand(-40,40),y-r/2+rand(-14,22),r,r*rand(.7,1.1))}
 g.globalAlpha=.75;g.fillStyle='#5e0504';for(let i=0;i<6;i++)g.fillRect(x+rand(-48,48),y,rand(1.5,3.5),rand(14,62)); // chorreadas
 g.restore();
}
function salpicarLente(n){
 if(!opciones.sangre)return;
 for(let i=0;i<n&&lente.length<7;i++){const a=rand(0,TAU);lente.push({x:800+Math.cos(a)*rand(640,820),y:450+Math.sin(a)*rand(350,460),r:rand(80,190),rot:rand(0,TAU),im:Math.random()*5|0,t:rand(1.3,2.2),v:rand(4,16)})}
}
function tickSangre(dt){
 for(const q of charcos){q.t-=dt;q.r=damp(q.r,q.max,q.crece*1.6,dt)}charcos=charcos.filter(q=>q.t>0);
 for(const q of lente){q.t-=dt;q.y+=q.v*dt}lente=lente.filter(q=>q.t>0);
}
function drawCharcos(){
 const k=heavy()?.55:.27;
 for(const q of charcos){const p=proj(q.X,0,q.Z),r=q.r*p.s*2;if(p.x<-r||p.x>1600+r)continue;c.save();c.globalAlpha=clamp(q.t/4,0,1)*.92;c.translate(p.x,p.y);c.scale(1,k);c.rotate(q.rot);c.drawImage(MANCHA[q.im],-r/2,-r/2,r,r);c.restore()}
}
function drawLente(){for(const q of lente)spr(MANCHA[q.im],q.x,q.y,q.r,q.r*1.15,clamp(q.t,0,1)*.62,q.rot)}
