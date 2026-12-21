'use strict';
function crearAvenidas({azar,entonar,ambar,azul,rosa,turquesa,violeta,plano,trazo,metal,placa,curva,motas,luces,tiempo,roturas,cerca,local}){
 // 9 de Julio. Cabezal de fundición con viseras, chapa esmaltada y gotas de lluvia.
 // Como en los faroles de Constitución, el cuerpo es oscuro y sólo la lente emite luz.
 const horizontal=(g,a,b,colores)=>{
  const d=g.createLinearGradient(a,0,b,0);colores.forEach((k,i)=>d.addColorStop(i/(colores.length-1),k));return d;
 };
 const semaforo=entonar(mk(130,294,g=>{
  g.scale(2,2);
  const fundicion=horizontal(g,4,61,['#6f8494','#28333d','#141b22','#0b1016','#0a0e13','#3b2a22','#9a5a32']);
  const visera=horizontal(g,10,54,['#5d7180','#1c242c','#0b1015','#080b10','#6b4129']);
  // Abrazadera y ménsula al tensor.
  trazo(g,'M24 1H41V9H24Z M28 9H37V15H28Z','#05080d',2,horizontal(g,24,41,['#56656f','#151b21','#5a3a26']));
  // Placa de contraste, más ancha que el cabezal.
  trazo(g,'M2 14Q2 10 6 10H59Q63 10 63 14V139Q63 143 59 143H6Q2 143 2 139Z','#03060a',2,'#0a0d12');
  trazo(g,'M8 14H57V139H8Z','#05080c',3,fundicion);
  // Herrumbre que baja desde los bulones.
  for(const [x,l] of [[13,30],[52,44],[14,96],[50,82]]){
   const d=g.createLinearGradient(0,18,0,18+l);d.addColorStop(0,'#7a3d1d90');d.addColorStop(1,'#7a3d1d00');
   g.fillStyle=d;g.fillRect(x-1.2,18,2.4,l);
  }
  for(const x of [13,52])for(const y of [18,135]){
   g.fillStyle='#05080c';g.beginPath();g.arc(x,y,2.4,0,TAU);g.fill();
   g.fillStyle='#7f8d94';g.fillRect(x-1.2,y-1.4,1.4,1);
  }
  for(let j=0;j<3;j++){
   const y=35+j*40;
   // Lente apagada: vidrio tintado con el reflejo del cielo.
   g.fillStyle='#020407';g.beginPath();g.arc(32.5,y,16.5,0,TAU);g.fill();
   const d=g.createRadialGradient(28,y-5,1,32.5,y,15);
   d.addColorStop(0,['#5b2322','#4a3318','#183a35'][j]);d.addColorStop(.55,['#2a0f12','#24170c','#0a1c1b'][j]);d.addColorStop(1,'#030507');
   g.fillStyle=d;g.beginPath();g.arc(32.5,y,14,0,TAU);g.fill();
   g.strokeStyle='#9fb6c455';g.lineWidth=1.1;g.beginPath();g.arc(32.5,y,11,3.6,4.6);g.stroke();
   // Visera: cilindro abierto, con el canto iluminado arriba.
   trazo(g,'M13 '+(y+2)+'Q13 '+(y-19)+' 32.5 '+(y-19)+'Q52 '+(y-19)+' 52 '+(y+2)+'L56 '+(y-9)+'Q55 '+(y-25)+' 32.5 '+(y-25)+'Q10 '+(y-25)+' 9 '+(y-9)+'Z','#020406',1.2,visera);
   g.strokeStyle='#8ea3b088';g.lineWidth=.8;g.beginPath();g.moveTo(12,y-12);g.quadraticCurveTo(14,y-24,32.5,y-24);g.stroke();
  }
 }),{luz:.92,color:.7,frio:.32,calido:.3,suave:.8,grano:60});
 // Sólo la lente ámbar está encendida. Se dibuja sin entonar, con su retícula de Fresnel.
 const lente=mk(64,64,g=>{
  g.translate(32,32);
  const d=g.createRadialGradient(-5,-6,1,0,0,29);
  ['#fffbe8','#ffe7a0','#ffb84a','#d9731f','#6e2a0c'].forEach((k,i)=>d.addColorStop(i/4,k));
  g.fillStyle=d;g.beginPath();g.arc(0,0,28,0,TAU);g.fill();
  g.globalCompositeOperation='multiply';g.strokeStyle='#c47c3a';g.lineWidth=1;
  for(const r of [7,13,19,25]){g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}
  g.globalCompositeOperation='source-over';
  g.fillStyle='#ffffffa0';g.beginPath();g.ellipse(-9,-12,8,4,-.6,0,TAU);g.fill();
 });
 // Nomenclador porteño: chapa negra esmaltada, letra condensada y bordes saltados.
 const calle=entonar(mk(440,132,g=>{
  g.scale(2,2);
  trazo(g,'M4 2H216Q219 2 219 5V61Q219 64 216 64H4Q1 64 1 61V5Q1 2 4 2Z','#020407',2.5,horizontal(g,1,219,['#59646b','#1d2328','#25292c','#151a1f','#6b4630']));
  trazo(g,'M6 7H214V59H6Z','#030507',1,metal(g,7,52,['#1c2328','#0d1216','#080b0e','#0f1215']));
  g.strokeStyle='#cfc8b2';g.lineWidth=1.6;g.strokeRect(9,10,202,46);
  g.fillStyle='#e8e0c8';g.textBaseline='alphabetic';
  g.save();g.translate(18,48);g.scale(.78,1);
  g.font='bold 34px "Arial Narrow","Helvetica Neue",Arial,sans-serif';g.fillText('AV. 9 DE JULIO',0,0);
  g.restore();
  // Esmalte saltado: chapa oscura con óxido en el centro.
  for(const [x,y,r] of [[23,14,5],[186,52,7],[205,13,4],[96,55,3.5],[150,12,3],[60,30,2.5],[171,36,2.2]]){
   g.fillStyle='#2a2520';g.beginPath();
   for(let i=0;i<9;i++){const a=i*TAU/9,k=r*azar(.55,1.15);g.lineTo(x+k*Math.cos(a),y+k*.8*Math.sin(a))}
   g.fill();g.fillStyle='#6e3517';g.beginPath();g.arc(x+.5,y+.5,r*.42,0,TAU);g.fill();
  }
  for(const x of [5,215])for(const y of [5,61]){g.fillStyle='#55534b';g.beginPath();g.arc(x,y,1.8,0,TAU);g.fill()}
  // Mugre que escurre desde el borde superior.
  for(let i=0;i<26;i++){
   const x=azar(8,212),l=azar(4,18),d=g.createLinearGradient(0,7,0,7+l);
   d.addColorStop(0,'#000000a0');d.addColorStop(1,'#00000000');g.fillStyle=d;g.fillRect(x,7,azar(.8,2),l);
  }
 }),{luz:.86,color:.6,frio:.36,calido:.34,suave:.7,grano:80});
 // Taxi porteño: sedán negro con el techo amarillo, cartel de techo y la luz de LIBRE.
 // Se dibuja a cuatro veces su tamaño en pantalla para que las curvas no se escalonen.
 const taxi=mk(372,152,g=>{
  g.scale(4,4);g.lineJoin='round';
  const cuerpo=new Path2D();
  cuerpo.moveTo(5,32);cuerpo.lineTo(3.5,25);cuerpo.quadraticCurveTo(3.5,20.5,8,20);cuerpo.lineTo(18,19);
  cuerpo.quadraticCurveTo(23,10.5,30,9);cuerpo.quadraticCurveTo(41,7.4,52,9);cuerpo.quadraticCurveTo(58,10,64,18);
  cuerpo.lineTo(82,19.8);cuerpo.quadraticCurveTo(90,21,91,24.5);cuerpo.lineTo(91.5,30);cuerpo.quadraticCurveTo(91,32,88,32);
  cuerpo.lineTo(81.5,32);cuerpo.arc(74,31.5,7.5,0,Math.PI,true);cuerpo.lineTo(26.5,32);cuerpo.arc(19,31.5,7.5,0,Math.PI,true);
  cuerpo.closePath();
  g.fillStyle=metal(g,9,24,['#4b525a','#1a1e23','#2c3238','#0d1013','#050608']);g.fill(cuerpo);
  g.save();g.clip(cuerpo);
  g.fillStyle=metal(g,7,4,['#f2c75a','#c48a22','#8a5a16']);g.fillRect(0,0,93,10.8);
  // Reflejo de la avenida mojada en el costado.
  const reflejo=g.createLinearGradient(0,0,93,0);
  reflejo.addColorStop(0,'#00000000');reflejo.addColorStop(.35,'#8fb0c826');reflejo.addColorStop(.5,'#00000000');reflejo.addColorStop(.8,'#ffb46a1c');
  g.fillStyle=reflejo;g.fillRect(0,21,93,8);
  g.restore();
  g.strokeStyle='#020304';g.lineWidth=.7;g.stroke(cuerpo);
  // Ventanillas con el cielo reflejado.
  const vidrio=metal(g,10,8,['#5d7486','#1d2a35','#0a1016']);
  for(const v of ['M20.6 18.4Q24.6 12 30.6 10.8L39.2 10.4V18.4Z','M41 10.3L51.4 10.6Q56.4 11.4 61.3 18.4H41Z']){
   const p=new Path2D(v);g.fillStyle=vidrio;g.fill(p);g.strokeStyle='#050607';g.lineWidth=.6;g.stroke(p);
  }
  // Cromados, juntas de las puertas y manijas.
  g.strokeStyle='#a9b3b8';g.lineWidth=.45;
  g.beginPath();g.moveTo(8,21.2);g.lineTo(84,21.6);g.stroke();
  g.strokeStyle='#020304';g.lineWidth=.4;
  g.beginPath();g.moveTo(40.1,18.4);g.lineTo(40.1,30.5);g.moveTo(61.4,18.6);g.lineTo(62,29.5);g.stroke();
  g.fillStyle='#9aa3a8';g.fillRect(34,22.6,2.6,.7);g.fillRect(55,22.8,2.6,.7);
  g.fillStyle='#3d4247';g.fillRect(2.6,28.5,4,1.6);g.fillRect(88.5,28.3,3.4,1.6);
  for(const x of [19,74]){
   g.fillStyle='#050607';g.beginPath();g.arc(x,31.5,6.2,0,TAU);g.fill();
   const llanta=g.createRadialGradient(x-1,30.5,.3,x,31.5,3.7);
   llanta.addColorStop(0,'#a3abb1');llanta.addColorStop(.6,'#4a5056');llanta.addColorStop(1,'#15181b');
   g.fillStyle=llanta;g.beginPath();g.arc(x,31.5,3.7,0,TAU);g.fill();
   g.fillStyle='#0b0d0f';g.beginPath();g.arc(x,31.5,1,0,TAU);g.fill();
  }
  // Cartel de techo.
  g.fillStyle='#14171a';g.fillRect(43.4,7.6,7.4,1.2);
  trazo(g,'M44 7.6L44.6 4.6H49.6L50.2 7.6Z','#1a1408',.35,'#e6a63e');
 });
 entonar(taxi,{luz:.9,color:.78,frio:.3,calido:.26,suave:1.2});
 // Las luces van encima del entonado, con su propio brillo.
 {const g=taxi.getContext('2d');g.scale(4,4);
  g.fillStyle='#fff6dc';g.beginPath();g.ellipse(89.6,23.4,1.5,1.1,0,0,TAU);g.fill();
  g.fillStyle='#ff3b25';g.fillRect(3.4,22,1.6,2.6);
  g.fillStyle='#ff4a2e';g.fillRect(57.6,15.6,2.4,1.3);
  g.fillStyle='#ffd88a';g.fillRect(45,5.2,4.2,1.8);}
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
  guardar:()=>({apagado,marca:abolladura&&[abolladura.x,abolladura.y]}),
  restaurar(d){
   apagado=d?.apagado===true;
   if(Array.isArray(d?.marca)&&d.marca.length===2&&d.marca.every(Number.isFinite))
    abolladura={x:clamp(d.marca[0],-108,108),y:clamp(d.marca[1],19,82),t:stageTime-5};
  },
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
     spr(GLOW.oro,1,-32,16,10,.8);spr(GLOW.rojo,13,-22,10,8,.7);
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
      c.fillStyle='#050608';c.beginPath();c.arc(.5,73,14,0,TAU);c.fill();spr(roturas.grieta,.5,73,34,34);
     }else{
      c.drawImage(lente,-14,58.5,29,29);
      add(()=>{spr(ambar,0,73,194,190,.43+.04*Math.cos(t*2));spr(GLOW.oro,0,73,54,50,.52)});
     }
    }else{
     const a=giroSenal();
     for(const d of [-78,78])line(d,0,d*Math.cos(a)-24*Math.sin(a),24*Math.cos(a)+d*Math.sin(a),'#11131a',6);
     c.rotate(a);c.drawImage(calle,-110,18,220,66);
     if(abolladura){
      const {x,y}=abolladura;
      c.beginPath();c.rect(-108,19,216,63);c.clip();
      spr(GLOW.negro,x,y,62,44,.9);
      c.translate(x,y);
      // Hundimiento con el esmalte saltado: sombra abajo, canto iluminado arriba y el agujero.
      c.fillStyle='#00000070';c.beginPath();c.ellipse(1,2,15,10,.3,0,TAU);c.fill();
      c.strokeStyle='#8d9aa266';c.lineWidth=1.2;c.beginPath();c.ellipse(0,0,14,9,.3,3.4,5.6);c.stroke();
      c.fillStyle='#3a2a20';c.beginPath();c.ellipse(0,0,6,4.5,.3,0,TAU);c.fill();
      c.fillStyle='#020304';c.beginPath();c.arc(0,0,2.2,0,TAU);c.fill();
     }
    }
    c.restore();
   }
  }
 };

 // Avenida de Mayo. Cartel de filete porteño suspendido de una ménsula.
 // Tabla laqueada en bordó, marco de pan de oro gastado y letras fileteadas con sombra.
 const cafe=entonar(mk(500,282,g=>{
  g.scale(2,2);g.lineJoin='round';g.lineCap='round';
  const oro=metal(g,0,140,['#6b4422','#e9c27a','#8a5a26','#d9a85a','#4a2c14']);
  const oroFino=metal(g,0,140,['#8a6332','#f0d08c','#a06c30','#e6b868','#5a3618']);
  const borde='M9 39Q31 40 34 21H74Q92 4 125 4Q158 4 176 21H216Q219 40 241 39V108Q219 107 216 126H34Q31 107 9 108Z';
  const tabla=g.createLinearGradient(0,4,0,126);
  ['#3a1416','#5a1d1b','#3b1112','#250a0d','#160609'].forEach((k,i)=>tabla.addColorStop(i/4,k));
  trazo(g,borde,'#07040a',12,tabla);
  // Veta de la madera bajo la laca.
  g.save();g.clip(new Path2D(borde));
  for(let i=0;i<40;i++){
   const y=azar(6,126);g.strokeStyle=azar()<.5?'#00000038':'#8a3a2a22';g.lineWidth=azar(.4,1.4);
   g.beginPath();g.moveTo(0,y);g.bezierCurveTo(80,y+azar(-3,3),170,y+azar(-3,3),250,y+azar(-2,2));g.stroke();
  }
  // Laca cuarteada y saltada en los bordes.
  for(let i=0;i<18;i++){
   const x=azar(14,236),y=azar()<.5?azar(8,30):azar(104,124);
   g.fillStyle='#120a08b0';g.beginPath();g.ellipse(x,y,azar(2,6),azar(1,3),azar(0,3),0,TAU);g.fill();
  }
  g.restore();
  trazo(g,borde,'#140a06',7);trazo(g,borde,oro,4.2);
  // Filete interior: línea doble y volutas en las cuatro esquinas.
  const filete='M22 46Q37 45 42 30H84M166 30H208Q213 45 228 46V101Q213 102 208 117H42Q37 102 22 101Z';
  trazo(g,filete,'#140a06',3.2);trazo(g,filete,oroFino,1.5);
  function voluta(x,y,s,r){
   g.save();g.translate(x,y);g.scale(s,1);g.rotate(r);
   const p='M0 0C10 -2 18 4 16 12C14 19 5 18 6 12C7 8 12 9 11 12';
   trazo(g,p,'#140a06',3);trazo(g,p,oroFino,1.4);
   trazo(g,'M-2 1C-10 -6 -6 -14 2 -12','#140a06',2.6);trazo(g,'M-2 1C-10 -6 -6 -14 2 -12','#c99a52',1.1);
   g.restore();
  }
  voluta(48,40,1,0);voluta(202,40,-1,0);voluta(48,107,1,-1.2);voluta(202,107,-1,-1.2);
  // Hojitas del filete arriba, alrededor del medallón.
  for(const s of [-1,1]){
   g.save();g.translate(125,22);g.scale(s,1);
   trazo(g,'M8 0C16 -8 30 -6 38 2C28 0 18 4 8 0Z','#140a06',1.2,'#9f6a2e');
   trazo(g,'M8 0C16 -5 28 -4 36 1','#f2d08a',.7);
   g.restore();
  }
  g.fillStyle='#d8a85a';g.beginPath();g.arc(125,21,3.2,0,TAU);g.fill();
  // Letras con sombra proyectada, cuerpo dorado y canto claro, como en el filete porteño.
  g.textAlign='center';g.font='italic bold 56px Georgia,"Times New Roman",serif';
  g.fillStyle='#0c0405';g.fillText('Café',128,96);
  const letra=g.createLinearGradient(0,52,0,96);
  ['#fff0c4','#f0c46a','#b87a2c','#e8b660','#7a4a1a'].forEach((k,i)=>letra.addColorStop(i/4,k));
  g.lineWidth=3;g.strokeStyle='#2a1208';g.strokeText('Café',125,93);
  g.fillStyle=letra;g.fillText('Café',125,93);
  g.save();g.beginPath();g.rect(0,52,250,16);g.clip();g.fillStyle='#fff6d8a0';g.fillText('Café',124.4,92.4);g.restore();
  g.font='bold 9px Georgia,serif';g.fillStyle='#d4aa62';
  g.save();g.translate(125,113);g.scale(1.25,1);g.fillText('·  BAR  Y  BILLARES  ·',0,0);g.restore();
 }),{luz:.94,color:.9,frio:.3,calido:.36,suave:.9,grano:70});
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
  guardar:()=>({golpes,bombitas:bombitas.map(b=>b.rota)}),
  restaurar(datos){
   if(![0,1,2].includes(datos?.golpes)||!Array.isArray(datos.bombitas))return;
   golpes=datos.golpes;ultimo=stageTime-5;
   bombitas.forEach((b,i)=>b.rota=!!datos.bombitas[i]);
  },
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
