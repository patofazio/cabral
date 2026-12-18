'use strict';
// Texturas de daño reutilizables. El azar del decorado es independiente del combate.
function crearRoturas(){
 const azar=azarSimple(9122);
 const grieta=mk(192,192,g=>{
  g.translate(96,96);
  const n=15;
  const anillos=Array.from({length:4},(_,k)=>Array.from({length:n},(_,i)=>{
   const a=TAU*(i+azar(-.18,.18))/n,r=[12,27,48,79][k]*azar(.78,1.18);
   return [r*Math.cos(a),r*Math.sin(a)];
  }));
  for(let i=0;i<n;i++){
   const j=(i+1)%n;
   g.beginPath();g.moveTo(0,0);
   for(const a of anillos)g.lineTo(...a[i]);
   g.strokeStyle='#08121ed9';g.lineWidth=2.6;g.stroke();
   g.strokeStyle='#d6efffbe';g.lineWidth=1;g.stroke();
   for(let k=0;k<3;k++){
    const a=anillos[k],b=anillos[k+1];
    if(k>0&&azar()<.45)continue;
    g.beginPath();g.moveTo(...a[i]);g.lineTo(...a[j]);g.lineTo(...b[j]);g.lineTo(...b[i]);g.closePath();
    g.fillStyle=k===0&&azar()<.65?'#040b16ed':azar()<.5?'#a4d7ff2b':'#02071446';g.fill();
    g.strokeStyle='#bae8ff86';g.lineWidth=.89;g.stroke();
   }
  }
  g.beginPath();for(const p of anillos[0])g.lineTo(...p);g.closePath();
  g.fillStyle='#040709';g.fill();g.strokeStyle='#ecffff';g.stroke();
 });
 const carbon=mk(320,294,g=>{
  g.translate(160,161);
  for(let i=0;i<220;i++){
   const a=azar(0,TAU),r=azar(0,102),s=azar(8,77);
   g.globalAlpha=azar(.2,.81);g.drawImage(GLOW.negro,Math.cos(a)*r-s*.5,Math.sin(a)*r-s*.6,s,s*1.2);
  }
  g.globalAlpha=.91;
  for(let i=0;i<35;i++){
   const x=azar(-65,65),y=azar(-42,40);
   g.fillStyle=i%3?'#080b10':'#211b1b';g.fillRect(x,y,azar(7,31),azar(6,24));
   g.fillStyle=i%4?'#483733':'#c04e23';g.fillRect(x,y,azar(3,19),1.5);
  }
 });
 const esquirlas=mk(96,32,g=>{
  for(let i=0;i<3;i++){
   g.save();g.translate(i*32,0);g.beginPath();g.moveTo(2,2);g.lineTo(29,8+i*4);g.lineTo(10+i*5,30);g.closePath();
   g.fillStyle=['#8dd4ff9c','#ebf7ffb3','#ffce7da0'][i];g.fill();
   g.strokeStyle='#fff8dd';g.lineWidth=2;g.stroke();g.restore();
  }
 });
 function romper(X,Y,Z,grande,electrico=false){
  const pan=panOf(X);
  SFX.vidrio(pan,grande?1:.55);
  if(electrico)SFX.corto(pan);
  if(window.reducedMotion)return;
  if(electrico){
   lights.push({X,Y,Z,r:2.2,life:.12,max:.12});
   for(let i=0;i<16;i++)spark(X,Y,Z,4,i%2?'#a4dcff':'#ffd690',.49);
  }
  for(let i=0;i<(grande?30:10)&&fx.length<460;i++){
   const s=azar(2,6)*Z/F,life=azar(1.1,1.85);
   fx.push({k:'shard',X,Y,Z,im:esquirlas,sx:i%3*32,sy:0,sw:32,sh:32,q:16/s,
    vx:azar(-1,1)*Z*.24,vy:azar(-2,2),vz:azar(-1.5,.4),rot:azar(0,TAU),vr:azar(-17,17),life,max:life});
  }
 }
 return {grieta,carbon,romper};
}
