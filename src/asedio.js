'use strict';
// Coordenadas del balcón, independientes de la cámara y del desplazamiento de la mira.
const sacos=[2,2,2,2,2],tramo=gx=>clamp(Math.floor(gx/320),0,4);
const protegido=()=>cover>.55&&sacos[tramo(x)]>0;
const cargando=f=>!f.dead&&f.accion==='pulso';
function cargarPulso(f){
 f.sector=tramo(x);
 f.carga=f.kind==='jefe'?(f.phase===4?.86:1.14):Math.max(1.25,2-wave*.1);
 orden(f,'pulso',f.carga);
 SFX.pulso(panOf(f.X));
}
function resolverPulso(f){
 const i=f.sector,antes=sacos[i],jefe=f.kind==='jefe',px=nearPx(i*320+160);
 sacos[i]=Math.max(0,antes-(jefe?2:1));
 f.muzzle=.12;f.recoil=1.4;
 reventarSacos(i,antes);
 nearBoom(px,757);shake=Math.max(shake,.46);
 SFX.boom(clamp((px-800)/650,-1,1),.68);
 if(tramo(x)===i&&roll<=0)wound((jefe?34:24)*(antes&&cover>.55?.5:1),i*320+160-x);
}
function pensarDemoledor(f,dt){
 f.tm-=dt;
 if(f.accion==='pulso'){
  go(f,f.X,f.Z,0,dt);
  if(f.tm<=0){resolverPulso(f);orden(f,'pausa',2.1)}
  return {H:.79,L:0,gun:0};
 }
 if(f.accion==='pausa'){
  if(f.tm<=0){f.accion=null;f.way=[[f.X>0?-2.8:2.8,13]];f.tm=2}
  return {H:.62,L:0,gun:.65};
 }
 const [tx,tz]=f.way[0];
 const d=go(f,tx,tz,f.k.speed,dt);
 const p=proj(f.X,1,f.Z);
 if(!waiting()&&p.x>80&&p.x<1520&&(d<.3||f.tm<=0))cargarPulso(f);
 return {H:.86,L:f.vx*.045,gun:.24};
}
function blindajeDemoledor(f){
 c.save();c.transform(...f.pose.T);
 for(const lado of [-1,1]){
  c.save();c.translate(178,0);c.scale(lado,1);c.lineWidth=6;c.strokeStyle='#100e09';
  c.fillStyle='#eca324';c.beginPath();c.moveTo(49,76);c.lineTo(96,46);c.lineTo(133,73);c.lineTo(143,137);c.lineTo(83,128);c.closePath();c.fill();c.stroke();
  for(const y of [78,100])line(87,y,130,y+16,'#241c14',12);
  c.restore();
 }
 c.fillStyle='#211812';c.fillRect(136,151,84,82);
 for(let i=0;i<3;i++){
  c.fillStyle=cargando(f)&&1-f.tm/f.carga>i/3?'#fff5ac':'#f79717';
  c.fillRect(145,162+i*22,66,13);
 }
 c.restore();
}
function avisoSacos(){
 const activos=foes.filter(cargando);
 if(!activos.length&&!sacos.some(v=>v<2)&&!boss?.phase&&!foes.some(f=>!f.dead&&f.kind==='demoledor'))return;
 c.save();
 for(const f of activos){
  const centro=nearPx(f.sector*320+160),u=clamp(1-f.tm/f.carga,0,1),y=fpv?738-bajoSacos()*275:715;
  const g=c.createLinearGradient(0,y-90,0,y+10);
  g.addColorStop(0,'#ff672000');g.addColorStop(1,'#ff571684');c.fillStyle=g;c.fillRect(centro-160,y-90,320,100);
  line(centro-160,y,centro+160,y,'#371205',9);line(centro-160,y,centro-160+320*u,y,'#ffb447',5);
  if(f.pose){
   const p=f.pose.muzzle;
   c.setLineDash([8,10]);line(p.x,p.y,centro,y,'#ffb254be',2);c.setLineDash([]);
   const r=55+u*92;spr(GLOW.naranja,p.x,p.y,r,r,.56+u*.4);
  }
 }
 // La posición propia y los huecos quedan visibles incluso en primera persona.
 for(let i=0;i<sacos.length;i++){
  const l=652+i*60,propio=i===tramo(x),peligro=activos.some(f=>f.sector===i);
  c.fillStyle='#080d13ea';c.fillRect(l-2,787,60,16);
  c.fillStyle=peligro?'#ff541b':sacos[i]===2?'#c2d8e3':sacos[i]?'#efa947':'#542629';
  c.fillRect(l,790,56,10);
  if(!sacos[i])line(l+23,800,l+33,790,'#ffac91',3);
  if(propio){c.fillStyle='#fff';c.beginPath();c.moveTo(l+20,772);c.lineTo(l+36,772);c.lineTo(l+28,784);c.fill()}
 }
 c.restore();
}
