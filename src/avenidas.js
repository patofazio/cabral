'use strict';
function crearAvenidas({ambar,azul,rosa,turquesa,violeta,plano,trazo,metal,placa,curva,motas,luces,tiempo,roturas,cerca,local}){
 // 9 de Julio. Mensajero de acero, cabezal de chapa y cartel esmaltado.
 const semaforo=mk(130,294,g=>{
  g.scale(2,2);
  placa(g,17,3,31,13,3,'#343841','#050810',3);
  placa(g,4,10,57,133,8,'#111521','#02050a',4);
  placa(g,6,11,50,128,5,metal(g,10,130,['#e1ae53','#724724','#442c1d','#aa6a24']),'#231914',2);
  for(let j=0;j<3;j++){
   const y=35+j*40;
   g.fillStyle='#100e14';g.beginPath();g.arc(31,y,18,0,TAU);g.fill();
   const d=g.createRadialGradient(29,y+4,0,31,y,16);
   d.addColorStop(0,['#68282a','#fff3b0','#20413b'][j]);d.addColorStop(.68,['#3a151c','#ffb325','#102626'][j]);d.addColorStop(1,'#05060c');
   g.fillStyle=d;g.beginPath();g.arc(31,y,15,0,TAU);g.fill();
   for(let k=-10;k<=10;k+=3)for(let l=-10;l<=10;l+=3){
    if(k*k+l*l<150){g.fillStyle='#ffffff30';g.fillRect(31+k,y+l,1,1)}
   }
   trazo(g,'M12 '+y+'q19 -28 38 0l5 -14q-21 -21 -40 0Z','#090d18',1.5,metal(g,y-21,17,['#846234','#25201c','#0a0f16']));
  }
  for(const x of [11,51])for(const y of [17,132])placa(g,x,y,2,2,1,'#ffe196');
 });
 const calle=mk(440,132,g=>{
  g.scale(2,2);
  placa(g,2,2,216,62,6,'#07121b','#040612',3);
  placa(g,5,4,209,56,4,metal(g,0,60,['#204759','#102c41','#091725']),'#ced8c9',2);
  g.fillStyle='#f1ebd6';g.font='bold 24px Arial,sans-serif';g.fillText('9 de Julio',18,48);
  g.font='bold 10px Consolas,monospace';g.fillStyle='#9fcee1';g.fillText('A V E N I D A',19,21);
  trazo(g,'M148 36H197M185 25L197 36L185 47','#efe9d5',4);
  for(const x of [10,207])for(const y of [9,53])placa(g,x,y,3,3,1,'#77756d');
 });
 // Taxi porteño en el cruce, a escala del plano más lejano.
 const taxi=mk(186,76,g=>{
  g.scale(2,2);
  trazo(g,'M3 24L9 17L22 15L33 4H59L72 16L87 19L91 28L85 32H3Z','#060d18',2,'#121a27');
  trazo(g,'M21 16L32 4H59L73 16Z','#634414',1,'#de9f26');
  trazo(g,'M27 15L35 6H44V15ZM48 6H58L68 15H48Z','#14171e',1,metal(g,6,10,['#7697ae','#162435']));
  placa(g,40,0,12,4,1,'#fff1c1');
  placa(g,7,19,75,1,0,'#827153');
  placa(g,82,21,7,4,1,'#fff1c6');placa(g,4,20,5,5,1,'#e74838');
  for(const x of [20,71])for(const r of [8,4,2]){
   g.fillStyle=r===4?'#70737b':'#080b12';g.beginPath();g.arc(x,30,r,0,TAU);g.fill();
  }
 });
 const senal=()=>plano(1446,128,7.2),foco=()=>plano(134,128,6.1);
 let apagado=false,abolladura=null;
 const giroSenal=()=>{
  if(!abolladura)return -.03;
  const u=stageTime-abolladura.t;
  return -.03+(window.reducedMotion?0:.14*Math.sin(13*u)*Math.exp(-2.5*u));
 };
 function romperVidrio(px,py,z,electrico=false){
  roturas.romper(worldX(px,z),worldY(py,z),z,false,electrico);
 }
 function apagar(){
  apagado=true;
  const p=foco();romperVidrio(p.x,p.y+73,6.1,true);
 }
 function abollar(x,y){
  abolladura={x,y,t:stageTime};
  const p=senal(),X=worldX(p.x+x,7.2);
  SFX.impact('metal',panOf(X));
  if(!window.reducedMotion)hitFx('metal',X,worldY(p.y+y,7.2),7.2);
 }
 const obelisco={
  iniciar(n){if(n===1){apagado=false;abolladura=null}},
  impacto(px,py){
   const a=local(foco(),px,py,.018*Math.sin(tiempo()*1.5));
   if(!apagado&&Math.abs(a.x)<28&&a.y>8&&a.y<140){apagar();return true}
   const b=local(senal(),px,py,giroSenal());
   if(Math.abs(b.x)>108||b.y<19||b.y>82||abolladura)return false;
   abollar(b.x,b.y);return true;
  },
  onda(X,Y,Z,r){
   if(!apagado&&cerca(plano(134,201,6.1),X,Y,Z,r))apagar();
   if(!abolladura&&cerca(plano(1446,179,7.2),X,Y,Z,r))abollar(56,48);
  },
  luz:[-4,30,7],tono:'#21153433',brillos:[310,463,608,970,1140,1290],
  fondo(t,dx){
   luces(dx,[[800,429,280,265,.38],[398,349,120,405,.29,rosa],[1301,341,204,325,.33,rosa],
    [301,259,212,89,.26,rosa],[793,368,690,146,.15,violeta]]);
   if(!window.reducedMotion)for(const lado of [-1,1]){
    const u=(t*.083+(lado>0?.02:.52))%1;
    if(u>.48)continue;
    const x=800+dx+lado*(u*3820-918),y=501+viewY+(lado===1?4:0);
    c.save();c.translate(x,y);c.scale(lado,1);
    spr(GLOW.negro,0,0,109,18,.88);
    c.drawImage(taxi,-46,-38,93,38);
    add(()=>{
     spr(azul,47,-15,116,42,.75);spr(GLOW.rojo,-43,-16,30,20,.74);
     spr(azul,45,28,41,89,.27);spr(rosa,-41,24,27,79,.31);
    });
    c.restore();
   }
  },
  piso(t,dx,y){
   add(()=>{for(const x of [395,1290])spr(rosa,x+dx,y+127,105,380,.21+.035*Math.sin(t*2))});
  },
  frente(t){
   for(const lado of [-1,1]){
    const izq=lado<0,p=plano(izq?134:1446,128,izq?6.1:7.2);
    c.save();c.translate(p.x,p.y);
    for(const n of [0,11])curva(-650,-180+n,0,180+n,650,-180+n,'#080e16',n?2:4);
    if(izq){
     c.rotate(.018*Math.sin(t*1.5));c.drawImage(semaforo,-32,-2,65,147);
     if(apagado){
      c.fillStyle='#0b0e15';c.beginPath();c.arc(-1,73,16,0,TAU);c.fill();spr(roturas.grieta,-1,73,38,38);
     }else add(()=>{spr(ambar,0,72,194,190,.43+.04*Math.cos(t*2));spr(GLOW.oro,0,72,54,50,.52)});
    }else{
     const a=giroSenal();
     for(const d of [-78,78])line(d,0,d*Math.cos(a)-24*Math.sin(a),24*Math.cos(a)+d*Math.sin(a),'#11131a',6);
     c.rotate(a);c.drawImage(calle,-110,18,220,66);
     if(abolladura){
      const {x,y}=abolladura;
      c.beginPath();c.rect(-108,19,216,63);c.clip();
      spr(GLOW.negro,x,y,62,44,.9);
      c.translate(x,y);
      trazo(c,'M-14 4L-6 -2L-12 -11L-2 -6L7 -9L6 -2L17 4L6 3L-1 8Z','#b3ab94',1.5,'#050915');
     }
    }
    c.restore();
   }
  }
 };

 // Avenida de Mayo. Cartel de filete porteño suspendido de una ménsula.
 const cafe=mk(500,282,g=>{
  g.scale(2,2);g.lineJoin='round';
  const laton=metal(g,0,140,['#765034','#f8d297','#996131','#e7b165','#51311f']);
  const borde='M9 39Q31 40 34 21H74Q92 4 125 4Q158 4 176 21H216Q219 40 241 39V108Q219 107 216 126H34Q31 107 9 108Z';
  trazo(g,borde,'#090e14',13,'#112a2e');trazo(g,borde,laton,6);
  trazo(g,'M20 47Q36 46 42 30H83M167 30H208Q214 46 230 47M20 100Q36 101 42 117H208Q214 101 230 100',laton,2);
  g.textAlign='center';g.font='bold 57px Georgia,serif';
  g.shadowBlur=16;g.shadowColor='#ff793b';g.fillStyle='#ffe3a2';g.fillText('CAFÉ',125,98);
  g.shadowBlur=0;trazo(g,'M108 28H139Q138 45 124 45Q110 45 108 28ZM139 30Q154 30 138 40M105 46H144M121 25C115 20 127 19 122 13M130 25C124 20 136 19 131 14','#eab76e',2.5);
  for(const x of [29,221])trazo(g,'M'+x+' 59l5 13 -5 12 -5 -12Z','#9b5a27',1,'#ffce71');
 });
 const bombitas=Array.from({length:14},(_,i)=>{
  const u=.15+i*.054,v=1-u;
  return {x:-440*v*v+700*u*u,y:-275*v*v+450*u*v-195*u*u,rota:i===7};
 });
 const soporte=()=>plano(57,179,6.3);
 let golpes=0,ultimo=0,anguloCaida=0,rafaga=null;
 function anguloCafe(){
  if(!golpes)return .022*Math.sin(tiempo()*1.65)-.035;
  if(window.reducedMotion)return .43;
  const u=stageTime-ultimo;
  return golpes===1?.43-.46*Math.cos(8*u)*Math.exp(-3*u):anguloCaida+u*2.9;
 }
 function moverHojas(x,y,z){rafaga={X:worldX(x,z),Y:worldY(y,z),z,t:stageTime}}
 function soltar(){
  const p=soporte();
  anguloCaida=anguloCafe();golpes++;ultimo=stageTime;
  SFX.impact('metal',panOf(worldX(p.x,6.3)));
  moverHojas(p.x+70,p.y+60,6.3);
  if(!window.reducedMotion)hitFx('metal',worldX(p.x+(golpes===1?158:0),6.3),worldY(p.y,6.3),6.3);
 }
 function apagarBombita(b){
  b.rota=true;
  const p=plano(1337+b.x,186+b.y,7.5);
  romperVidrio(p.x,p.y,7.5);moverHojas(p.x,p.y,7.5);
 }
 const avenida={
  iniciar(n){
   if(n!==1)return;
   golpes=0;rafaga=null;
   bombitas.forEach((b,i)=>b.rota=i===7);
  },
  impacto(px,py){
   const a=local(soporte(),px,py,anguloCafe());
   if(golpes<2&&a.x>-32&&a.x<190&&a.y>4&&a.y<105){soltar();return true}
   const q=plano(1337,170,7.5);
   const b=bombitas.find(b=>!b.rota&&Math.hypot(px-q.x-b.x,py-q.y-b.y-16)<13);
   if(!b)return false;
   apagarBombita(b);return true;
  },
  onda(X,Y,Z,r){
   if(golpes<2&&cerca(plano(136,230,6.3),X,Y,Z,r))soltar();
   for(const b of bombitas)if(!b.rota&&cerca(plano(1337+b.x,186+b.y,7.5),X,Y,Z,r))apagarBombita(b);
  },
  luz:[6,23,6],tono:'#18153038',brillos:[288,326,527,670,1114,1390],
  fondo(t,dx){
   luces(dx,[[287,431,260,360,.43],[1380,445,260,320,.43],[860,463,225,154,.23,turquesa],[1205,250,200,445,.3]]);
   if(rafaga&&!window.reducedMotion&&stageTime-rafaga.t<1.45){
    const p=proj(rafaga.X,rafaga.Y,rafaga.z),u=(stageTime-rafaga.t)/1.45;
    for(let j=0;j<16;j++){
     const [a,b,k]=motas[32+j];
     c.save();c.translate(p.x+(a*450-120)*u+15*Math.sin(u*12+k*7),p.y+310*u*u-150*b*u);
     c.rotate(a*8+u*14);c.globalAlpha=.95*(1-u);c.fillStyle=k>.6?'#df963f':'#935532';
     c.beginPath();c.ellipse(0,0,6,3,0,0,TAU);c.fill();c.restore();
    }
   }
   // Hojas de plátano en distintas calles de profundidad.
   for(const [a,b,k] of motas.slice(0,30)){
    const u=(t*(.072+k*.06)+a)%1,p=plano((b*1850+u*355)%1850-130,122+u*465,9+k*10);
    c.save();c.translate(p.x+28*Math.sin(u*13),p.y);c.rotate(k*9+u*11);
    c.scale(.52+k,.48+.45*Math.cos(27*u));c.globalAlpha=.84*Math.sin(Math.PI*u);
    c.fillStyle=k>.55?'#da9147':'#845837';c.beginPath();c.moveTo(-7,0);c.lineTo(0,-4);c.lineTo(6,0);c.lineTo(0,4);c.fill();c.restore();
   }
  },
  frente(t){
   const p=plano(136,143,6.3);
   c.save();c.translate(p.x,p.y);
   line(-700,-13,124,-13,'#090f15',10);line(-700,-18,124,-18,'#74634a',2);
   curva(-105,-13,-42,-110,96,-13,'#0c131c',7);
   const u=stageTime-ultimo,a=anguloCafe();
   if(golpes<2||(!window.reducedMotion&&u<.62)){
    if(golpes<2)line(-79,-11,-79,37,'#241c16',4);
    if(!golpes)line(79,-11,79,37+158*Math.sin(a),'#241c16',4);
    c.translate(-79,36);
    if(golpes===2){
     c.translate(-55*u,840*u*u);
     c.globalAlpha=1-smooth((u-.28)/.34);
    }
    c.rotate(a);c.drawImage(cafe,-41,-15,240,135);
   }
   c.restore();
   const q=plano(1337,170,7.5);
   c.save();c.translate(q.x,q.y);
   curva(-440,-275,0,225,700,-195,'#080c15',4);
   for(const [i,{x,y,rota}] of bombitas.entries()){
    line(x,y,x,y+12,'#160f12',5);
    if(rota)continue;
    add(()=>spr(ambar,x,y+15,92,94,.57+.09*Math.sin(t*3+i)));
    c.fillStyle='#ffe2a1';c.beginPath();c.ellipse(x,y+16,4.5,6,0,0,TAU);c.fill();
   }
   c.restore();
  }
 };

 return {obelisco,avenida};
}
