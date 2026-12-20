'use strict';
/* El último tren de Constitución: locomotora y cuatro coches detenidos detrás de los arcos del andén.
   Coordenadas de la fachada (1600 × 900). El tren está un poco más lejos que la fachada,
   así que se corre algo más con la cámara. Las puertas, la ocupación y la posición son estado
   de la misión: la evacuación llena los coches y la partida mueve la formación. */
const Ferrocarril=(()=>{
 const azar=azarSimple(1874),ambar=soft('255,153,60'),blanco=soft('225,240,255',1);
 const ALTO=86,ARRIBA=499,LOCO=232,COCHE=296,ENGANCHE=6,COCHES=4;
 const ANDEN=1036; // la trompa de la locomotora queda dentro del arco derecho
 const ANDEN_Y=566; // borde del andén elevado: tapa los bogies y es el piso de los pasajeros
 // Con la formación detenida, las dos puertas del primer coche caen dentro de los arcos izquierdo y central.
 const PUERTAS=[100,252],ANCHO_PUERTA=34,VENTANAS=[[8,26],[38,26],[66,26],[140,28],[173,28],[206,28]];
 const acero=(g,y,h)=>{
  const d=g.createLinearGradient(0,y,0,y+h);
  ['#0a1019','#88919a','#223744','#17354c','#0c1b2b','#46759a','#102739','#0b1015'].forEach((k,i)=>d.addColorStop(i/7,k));return d;
 };
 const luzInterior=(g,y,h)=>{
  const d=g.createLinearGradient(0,y,0,y+h);
  d.addColorStop(0,'#fef5c9');d.addColorStop(.45,'#ffc269');d.addColorStop(1,'#985034');return d;
 };
 function bogies(g,ejes){
  for(const x of ejes){
   g.fillStyle='#0b1017';g.fillRect(x-17,64,34,12);
   for(const s of[-9,9]){g.fillStyle='#121821';g.beginPath();g.arc(x+s,77,8.5,0,TAU);g.fill();g.strokeStyle='#3a4450';g.lineWidth=1.2;g.stroke()}
  }
 }
 // Apaga la chapa para que entre en la pintura: luz fría arriba y sombra en los bajos.
 // Lo que emite luz se dibuja después, sin entonar.
 function entonar(g,w){
  g.save();g.globalCompositeOperation='source-atop';
  const d=g.createLinearGradient(0,0,0,ALTO);
  d.addColorStop(0,'rgba(20,30,52,.42)');d.addColorStop(.55,'rgba(34,26,30,.34)');d.addColorStop(1,'rgba(6,7,12,.62)');
  g.fillStyle=d;g.fillRect(0,0,w,ALTO);g.restore();
 }
 // Coche de pasajeros: las hojas de las puertas y la gente se dibujan aparte.
 const coche=mk(COCHE,ALTO,g=>{
  g.fillStyle='#090f1a';g.fillRect(0,17,COCHE,54);
  g.fillStyle=acero(g,0,ALTO);g.beginPath();g.roundRect(3,3,COCHE-6,72,8);g.fill();
  g.fillStyle='#1b2a36';g.fillRect(6,5,COCHE-12,3);
  g.fillStyle='#e5dec8';g.fillRect(4,46,COCHE-8,6);g.fillStyle='#3f9fc7';g.fillRect(4,52,COCHE-8,4);
  bogies(g,[37,259]);
  for(let i=0;i<60;i++){g.fillStyle='rgba(212,234,255,'+azar(.08,.4)+')';g.fillRect(azar(4,COCHE-4),azar(4,44),azar(.6,2),1)}
  entonar(g,COCHE);
  const luz=luzInterior(g,13,58);
  for(const x of PUERTAS){g.fillStyle='#121c24';g.fillRect(x-2,11,ANCHO_PUERTA+4,60);g.fillStyle=luz;g.fillRect(x,13,ANCHO_PUERTA,56)}
  const vidrio=luzInterior(g,17,26);
  for(const [x,w] of VENTANAS){
   g.fillStyle='#050e16';g.fillRect(x-2,15,w+4,30);g.fillStyle=vidrio;g.fillRect(x,17,w,26);
   g.fillStyle='#794825';g.fillRect(x,23,w,1);
  }
  g.fillStyle='#ffbd48';g.fillRect(6,57,16,4);g.fillRect(COCHE-22,57,16,4);
 });
 // Locomotora diésel de capot largo, cabina adelante y trompa con franjas de advertencia.
 const locomotora=mk(LOCO,ALTO,g=>{
  g.fillStyle='#090f1a';g.fillRect(0,62,LOCO,10);
  g.fillStyle=acero(g,8,60);g.beginPath();g.roundRect(4,12,166,54,5);g.fill();
  g.fillStyle='#1d2b37';for(let x=26;x<150;x+=7)g.fillRect(x,18,3,24);
  g.fillStyle='#0d151e';g.fillRect(22,16,132,2);g.fillRect(22,42,132,2);
  g.fillStyle='#232c33';g.fillRect(56,4,14,9);g.fillRect(104,6,10,7);
  g.fillStyle=acero(g,2,66);g.beginPath();g.moveTo(166,4);g.lineTo(214,4);g.quadraticCurveTo(226,6,229,22);g.lineTo(231,66);g.lineTo(166,66);g.closePath();g.fill();
  g.strokeStyle='#0a1019';g.lineWidth=2;g.stroke();
  g.fillStyle='#e5dec8';g.fillRect(4,46,227,6);g.fillStyle='#c0362a';g.fillRect(4,52,227,5);
  for(let i=0;i<5;i++){g.fillStyle=i%2?'#14161a':'#f2c230';g.beginPath();g.moveTo(205+i*6,66);g.lineTo(212+i*6,57);g.lineTo(218+i*6,57);g.lineTo(211+i*6,66);g.fill()}
  g.fillStyle='#d9d1bb';g.font='bold 9px Consolas,monospace';g.fillText('7104',112,40);
  bogies(g,[42,190]);
  for(let i=0;i<50;i++){g.fillStyle='rgba(212,234,255,'+azar(.08,.4)+')';g.fillRect(azar(4,LOCO-4),azar(4,44),azar(.6,2),1)}
  entonar(g,LOCO);
  const cab=g.createLinearGradient(0,10,0,32);cab.addColorStop(0,'#cfe6ef');cab.addColorStop(1,'#4b6a7b');
  g.fillStyle='#07111a';g.fillRect(174,9,24,24);g.fillRect(203,9,21,24);
  g.fillStyle=cab;g.fillRect(176,11,20,20);g.fillStyle='#ffd99a';g.fillRect(205,11,17,20);
  g.fillStyle='#21160f';g.beginPath();g.arc(212,23,4,0,TAU);g.fill();g.beginPath();g.ellipse(212,31,7,5,0,Math.PI,TAU);g.fill(); // maquinista
 });
 // Formación de derecha a izquierda: la trompa en x=0 y los coches hacia atrás.
 const formacion=[{x0:-LOCO,x1:0,loco:true}];
 for(let i=0;i<COCHES;i++){const x1=-LOCO-ENGANCHE-i*(COCHE+ENGANCHE);formacion.push({x0:x1-COCHE,x1,i})}
 const asientos=formacion.filter(p=>!p.loco).flatMap(p=>VENTANAS.map(([v,w])=>({p,v,w,orden:azar(),dos:azar()<.45,lado:azar(-4,4)}))).sort((a,b)=>a.orden-b.orden);
 const tren={x:ANDEN,puertas:0,objetivo:0,ocupacion:.3,luces:1,t:0};
 function preparar(){Object.assign(tren,{x:ANDEN,puertas:1,objetivo:1,ocupacion:.3,luces:1,t:0})}
 const abrir=si=>{tren.objetivo=si?1:0};
 function paso(dt){
  tren.t+=dt;
  tren.puertas=damp(tren.puertas,tren.objetivo,window.reducedMotion?20:3.2,dt);
 }
 const corrimiento=()=>tren.x+camX*14;
 // Puertas a la vista, en coordenadas de la fachada. Sirven de destino a los pasajeros.
 function puertas(){
  const x=tren.x,o=[];
  for(const p of formacion)if(!p.loco)for(const d of PUERTAS){
   const cx=x+p.x0+d+ANCHO_PUERTA/2,arco=ARCOS_ANDEN.find(([ax,r])=>Math.abs(cx-ax)<r-16);
   if(arco)o.push({x:cx,arco:ARCOS_ANDEN.indexOf(arco)});
  }
  return o;
 }
 const visible=(x0,x1)=>x1>540&&x0<1080;
 function dibujar(){
  const x=corrimiento(),t=window.reducedMotion?0:tren.t,abre=smooth(tren.puertas);
  for(const p of formacion){
   const X=x+p.x0;if(!visible(X,X+(p.loco?LOCO:COCHE)))continue;
   if(p.loco){c.drawImage(locomotora,X,ARRIBA);continue}
   c.drawImage(coche,X,ARRIBA);
   // Las hojas se corren hacia afuera. Abiertas dejan ver la luz del coche.
   for(const d of PUERTAS){
    const corre=abre*15;
    for(const s of[-1,1]){
     const hx=X+d+ANCHO_PUERTA/2+(s<0?-17:0)+s*corre;
     c.fillStyle='#2c3a44';c.fillRect(hx,ARRIBA+14,17,54);
     c.fillStyle='#c98a4a';c.fillRect(hx+3,ARRIBA+18,11,22);
     c.fillStyle='#070d13';c.fillRect(s<0?hx+16:hx,ARRIBA+14,1,54);
    }
   }
  }
  // Los pasajeros que ya subieron ocupan las ventanillas.
  const llenos=Math.round(asientos.length*clamp(tren.ocupacion,0,1));
  c.fillStyle='#2b241f';
  for(let i=0;i<llenos;i++){
   const a=asientos[i],X=x+a.p.x0+a.v;if(!visible(X,X+a.w))continue;
   const cabezas=a.dos?[a.w*.3,a.w*.72]:[a.w*.5+a.lado];
   for(const h of cabezas){c.beginPath();c.arc(X+h,ARRIBA+33,4.2,0,TAU);c.fill();c.beginPath();c.ellipse(X+h-1,ARRIBA+43,8,7,0,Math.PI,TAU);c.fill()}
  }
  // Vapor del escape y de los frenos.
  const loco=x-LOCO;
  for(let i=0;i<4;i++){
   const u=(t*.22+i/4)%1;
   spr(PUFF.smoke[i],loco+63+u*16,ARRIBA+2-u*58,26+u*60,24+u*52,(window.reducedMotion?.12:.34)*Math.sin(u*Math.PI),u);
  }
  for(let i=0;i<3;i++){
   const u=(t*.12+i/3)%1;
   spr(PUFF.water[i],loco-150+i*120+u*30,ARRIBA+80,120+u*90,30,.16*Math.sin(u*Math.PI));
  }
  add(()=>{
   const l=tren.luces;
   spr(blanco,x-2,ARRIBA+46,58,40,.95*l);spr(blanco,x+30,ARRIBA+48,260,90,.33*l);
   spr(GLOW.oro,x-6,ARRIBA+60,18,14,.8*l);
   for(const p of formacion)if(!p.loco){const X=x+p.x0;if(visible(X,X+COCHE))spr(ambar,X+COCHE/2,ARRIBA+30,COCHE*1.05,70,.26*l)}
   const cola=x+formacion.at(-1).x0;spr(GLOW.rojo,cola+8,ARRIBA+58,36,36,.9*l);
  });
 }
 // Andén elevado delante de la formación, con la línea amarilla y el brillo de la lluvia.
 const plataforma=mk(700,24,g=>{
  const d=g.createLinearGradient(0,0,0,24);d.addColorStop(0,'#3b3a3f');d.addColorStop(.12,'#17161b');d.addColorStop(1,'#0b0a0e');
  g.fillStyle=d;g.fillRect(0,0,700,24);g.fillStyle='#b8922e';g.fillRect(0,1.5,700,2);
  for(let i=0;i<220;i++){g.fillStyle='rgba(255,196,120,'+azar(.04,.22)+')';g.fillRect(azar(0,700),azar(4,22),azar(2,16),.8)}
 });
 const andén=()=>{c.drawImage(plataforma,540,ANDEN_Y-1);add(()=>spr(ambar,800,ANDEN_Y+4,620,26,.22*tren.luces))};
 // Reflejos en el piso mojado de la plaza, alineados con los arcos.
 function reflejos(dx,y){
  const x=corrimiento();
  add(()=>{
   for(const [cx,r] of ARCOS_ANDEN){
    let cubre=0;for(const p of formacion){const a=Math.max(cx-r,x+p.x0),b=Math.min(cx+r,x+p.x1);if(b>a)cubre+=(b-a)/(2*r)}
    if(cubre>0)spr(ambar,cx+dx,y+57,r*1.9,207,clamp(cubre,0,1)*(.2+.06*smooth(tren.puertas))*tren.luces);
   }
   if(Math.abs(x-986)<120)spr(blanco,x-12+dx,y+62,120,230,.22*tren.luces);
  });
 }
 const guardar=()=>({x:tren.x,ocupacion:tren.ocupacion,puertas:tren.objetivo});
 function restaurar(d){
  if(!d)return;
  tren.x=Number.isFinite(d.x)?d.x:ANDEN;tren.ocupacion=clamp(+d.ocupacion||0,0,1);tren.objetivo=tren.puertas=d.puertas?1:0;
 }
 return {preparar,paso,abrir,puertas,dibujar,anden:andén,reflejos,guardar,restaurar,ANDEN_Y,
  get ocupacion(){return tren.ocupacion},set ocupacion(v){tren.ocupacion=clamp(v,0,1)},get estado(){return tren},ANDEN};
})();
