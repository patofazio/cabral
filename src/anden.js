'use strict';
// El tren queda detrás de las tres entradas. El recorte y las rejas se mueven
// con la fachada, los coches pasan por una vía más lejana.
// Arcos del andén en coordenadas de la fachada: [centro, radio].
const ARCOS_ANDEN=[[627,58],[808,73],[986,59]];
const VANO_ANDEN=new Path2D();
for(const [x,r] of ARCOS_ANDEN){
 VANO_ANDEN.moveTo(x-r,585);VANO_ANDEN.lineTo(x-r,518);
 VANO_ANDEN.ellipse(x,518,r,43,0,Math.PI,TAU);
 VANO_ANDEN.lineTo(x+r,585);VANO_ANDEN.closePath();
}
// Rejas de las tres entradas, por delante de lo que pase en el andén.
function rejasAnden(){
 for(const [cx,r] of ARCOS_ANDEN){
  for(let j=-r;j<r;j+=9)line(cx+j,520,cx+j,590,'#0c0e15dd',2.6);
  for(const y of [517,526,569])line(cx-r,y,cx+r,y,'#151318cc',4);
  line(cx,466,cx,589,'#19141ae0',5);
 }
}
function crearAnden(ambar,azul){
 const puertas=ARCOS_ANDEN,vano=VANO_ANDEN;
 const largo=296,coches=4;
 const tren=mk(largo*coches,85,g=>{
  const acero=g.createLinearGradient(0,0,0,85);
  ['#0a1019','#88919a','#223744','#17354c','#0c1b2b','#46759a','#102739','#0b1015'].forEach((k,i)=>acero.addColorStop(i/7,k));
  const ventana=g.createLinearGradient(0,16,0,44);
  ventana.addColorStop(0,'#fef5c9');ventana.addColorStop(.45,'#ffc269');ventana.addColorStop(1,'#985034');
  for(let i=0;i<coches;i++){
   g.save();g.translate(i*largo,0);
   g.fillStyle='#090f1a';g.fillRect(0,17,largo,54);
   g.fillStyle=acero;g.beginPath();g.roundRect(3,3,largo-6,72,8);g.fill();
   g.fillStyle='#e5dec8';g.fillRect(4,46,largo-8,6);
   g.fillStyle='#3f9fc7';g.fillRect(4,52,largo-8,4);
   for(const x of [34,229]){
    g.fillStyle='#121c24';g.fillRect(x,13,32,56);
    g.fillStyle='#829299';g.fillRect(x+1,14,14,52);g.fillRect(x+17,14,14,52);
    g.fillStyle='#152638';g.fillRect(x+3,18,10,24);g.fillRect(x+19,18,10,24);
   }
   for(let j=0;j<5;j++){
    const x=72+j*31;
    g.fillStyle='#050e16';g.fillRect(x-2,15,30,30);
    g.fillStyle=(j+i)%7?ventana:'#415967';g.fillRect(x,17,26,26);
    g.fillStyle='#794825';g.fillRect(x,23,26,1);
    if((j+i)%3){
     g.fillStyle='#352e2a';g.beginPath();g.arc(x+11,33,4.2,0,TAU);g.fill();
     g.beginPath();g.ellipse(x+10,43,8,7,0,Math.PI,TAU);g.fill();
    }
   }
   for(const x of [26,49,247,270]){
    g.fillStyle='#121821';g.beginPath();g.arc(x,75,9,0,TAU);g.fill();
   }
   g.fillStyle='#ffbd48';g.fillRect(6,57,20,5);g.fillRect(268,57,20,5);
   g.fillStyle='#b1dbeb';g.fillRect(9,18,18,24);g.fillRect(268,18,18,24);
   g.restore();
  }
 });
 const cabeza=()=>510+(stageTime-1.85)*216;
 function paso(dt){
  const t=stageTime-1.15,k=Math.floor(t/.43);
  if(k>=0&&k<19&&Math.floor((t-dt)/.43)<k)SFX.tren((k-9)*.061,k===0);
 }
 function fondo(){
  const x=cabeza()+camX*14;
  if(window.reducedMotion||x<480||x>1140+tren.width)return;
  c.save();c.clip(vano);
  c.drawImage(tren,x-tren.width,499);
  add(()=>{
   spr(azul,x+13,545,243,165,.86);spr(GLOW.oro,x-11,548,41,42,.99);
   spr(GLOW.rojo,x-tren.width+12,550,77,76,.95);
  });
  rejasAnden();
  c.restore();
 }
 function piso(dx,y){
  if(window.reducedMotion)return;
  const x=cabeza()+camX*14;
  add(()=>{
   for(const [cx,r] of puertas){
    const intensidad=smooth((x-cx+r)/100)*smooth((cx+r-x+tren.width)/100);
    if(intensidad)spr(ambar,cx+dx,y+57,r*1.9,207,intensidad*(.22+.08*Math.cos((cx-x)*TAU/31)));
    if(Math.abs(cx-x)<125)spr(azul,x+dx,y+57,110,196,.5*(1-Math.abs(cx-x)/125));
   }
  });
 }
 return {paso,fondo,piso};
}
