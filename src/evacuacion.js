'use strict';
/* Pasajeros y personal ferroviario en el andén de Constitución. Son siluetas detrás de las rejas:
   no reciben balas ni tapan a los enemigos. Aparecen detrás de los pilares, caminan hasta una
   puerta del tren y suben. Cada pasajero que sube llena un poco más los coches.
   Accesos: el oeste alimenta el arco izquierdo, el este el derecho y el central recibe de
   cualquiera de los dos. Un acceso cortado frena el embarque y la gente de ese arco se vuelve. */
const Evacuacion=(()=>{
 const azar=(a=0,b=1)=>a+Math.random()*(b-a),PISO=Ferrocarril.ANDEN_Y;
 let gente=[],ritmo=0,espera=0,subidos=0,guarda=null,avance=0;
 const cortados=[false,false]; // oeste, este
 const abierto=arco=>arco===0?!cortados[0]:arco===2?!cortados[1]:!cortados[0]||!cortados[1];
 const libres=()=>2-cortados[0]-cortados[1];
 const TIPOS=['adulto','adulto','valija','valija','mochila','bulto','familia','familia'];
 function preparar(){gente=[];subidos=0;avance=0;cortados.fill(false);espera=.3;guarda={x:1000,dir:-1,quieto:1.5,fase:0,senal:0};ritmo=0}
 const cortar=(i,si)=>{cortados[i]=!!si};
 // El embarque avanza al ritmo de los accesos libres y nunca retrocede.
 const embarcar=(dt,duracion)=>avance=Math.min(1,avance+dt/duracion*[0,.5,1][libres()]);
 // Pasajeros por segundo y tope en pantalla según la oleada.
 const configurar=n=>{ritmo=[0,.9,1.2,0][n]||0;espera=Math.min(espera,.4);cortados.fill(false)};
 // Unos suben por las puertas que se ven. Otros cruzan el arco hacia los coches de atrás
 // y suben fuera de cuadro, detrás de los pilares.
 function sumar(){
  const arcos=[0,0,1,1,1,2].filter(abierto);if(!arcos.length)return;
  const destinos=Ferrocarril.puertas(),tipo=TIPOS[Math.random()*TIPOS.length|0],arco=arcos[Math.random()*arcos.length|0];
  const [ax,r]=ARCOS_ANDEN[arco],lado=Math.random()<.5?-1:1;
  let desde=ax+lado*(r+azar(8,22)),destino=ax-lado*(r+azar(12,30));
  const cerca=destinos.filter(d=>Math.abs(d.x-ax)<r);
  if(cerca.length&&Math.random()<.65)destino=cerca[0].x+azar(-5,5);
  const v=azar(30,50)*(tipo==='valija'?.85:1),alto=azar(35,40);
  gente.push({x:desde,desde,arco,dir:-lado,v,alto,tipo,fase:azar(0,1),destino,sube:0});
  if(tipo==='familia')gente.push({x:desde+lado*13,desde:desde+lado*13,arco,dir:-lado,v,alto:alto*azar(.56,.64),tipo:'chico',fase:azar(0,1),destino:destino+lado*4,sube:0});
 }
 function paso(dt){
  if(ritmo>0&&gente.length<10&&(espera-=dt)<=0){sumar();espera=azar(.6,1.4)/ritmo/Math.max(.5,libres()/2)}
  for(const p of gente){
   if(p.sube>0){p.sube+=dt/.55;continue}
   // Si cortan su acceso, vuelve por donde vino y se resguarda detrás del pilar.
   if(!p.vuelve&&!abierto(p.arco)){p.vuelve=true;p.destino=p.desde;p.v*=1.35}
   const falta=p.destino-p.x;
   if(Math.abs(falta)<2){if(p.vuelve)p.fuera=true;else p.sube=.001;continue}
   p.dir=Math.sign(falta);p.x+=p.dir*Math.min(Math.abs(falta),p.v*dt);p.fase+=p.v*dt/38;
  }
  for(const p of gente)if(p.sube>=1){subidos++;Ferrocarril.ocupacion+=p.tipo==='chico'?.008:.014}
  gente=gente.filter(p=>p.sube<1&&!p.fuera);
  // El guarda revisa la formación con el farol y le hace señas al maquinista.
  const g=guarda;
  if(g.quieto>0){g.quieto-=dt;g.senal=Math.max(0,g.senal-dt)}
  else{
   g.x+=g.dir*26*dt;g.fase+=26*dt/38;
   if(g.x<930||g.x>1012){g.dir*=-1;g.x=clamp(g.x,930,1012);g.quieto=azar(1.6,3.2);if(g.x>1000)g.senal=1.2}
  }
 }
 function figura(p,x,a,fase,quieto){
  const h=p.alto,anda=quieto||window.reducedMotion?0:Math.sin(fase*TAU),y=PISO-(p.sube>0?p.sube*7:0);
  const cadera=y-h*.47,hombro=y-h*.8,cabeza=y-h*.9,r=h*.085,paso=anda*h*.13,dir=p.dir||1;
  c.save();c.globalAlpha=a;c.lineCap='round';
  const cuerpo=(col,grosor,dy=0)=>{
   c.strokeStyle=col;c.fillStyle=col;
   c.lineWidth=h*.12+grosor;c.beginPath();c.moveTo(x,cadera+dy);c.lineTo(x+paso,y);c.moveTo(x,cadera+dy);c.lineTo(x-paso,y);c.stroke();
   c.lineWidth=h*.25+grosor;c.beginPath();c.moveTo(x+dir*h*.02,hombro+dy);c.lineTo(x,cadera+dy);c.stroke();
   c.lineWidth=h*.07+grosor;c.beginPath();c.moveTo(x,hombro+dy+2);c.lineTo(x-paso*.7+dir*2,cadera+dy+h*.05);c.stroke();
   c.beginPath();c.arc(x+dir*h*.02,cabeza+dy,r+grosor/2,0,TAU);c.fill();
  };
  cuerpo('#ffc27a80',2.6,-1.3); // borde encendido por la luz del coche
  cuerpo('#0a0d14',0);
  c.fillStyle='#0a0d14';
  if(p.tipo==='valija'){c.fillRect(x+paso*.6-dir*h*.2,cadera+h*.02,h*.2,h*.16);c.fillStyle='#ffb46a66';c.fillRect(x+paso*.6-dir*h*.2,cadera+h*.02,h*.2,1)}
  else if(p.tipo==='mochila'){c.beginPath();c.ellipse(x-dir*h*.12,hombro+h*.12,h*.08,h*.14,0,0,TAU);c.fill()}
  else if(p.tipo==='bulto'){c.beginPath();c.ellipse(x+dir*h*.06,hombro-h*.06,h*.15,h*.08,dir*.3,0,TAU);c.fill()}
  c.restore();
 }
 function dibujarGuarda(){
  const g=guarda,h=39,quieto=g.quieto>0,x=g.x+camX*14;
  const p={alto:h,dir:g.dir,tipo:'guarda',sube:0};
  figura(p,x,1,g.fase,quieto);
  c.fillStyle='#0a0d14';c.fillRect(x-h*.1,PISO-h*.99,h*.22,h*.05); // gorra
  c.globalAlpha=.75;c.fillStyle='#ffb233';c.fillRect(x-h*.1,PISO-h*.66,h*.2,2.2);c.globalAlpha=1; // chaleco
  const alza=smooth(Math.min(g.senal,1)),hamaca=window.reducedMotion?0:Math.sin(performance.now()/260)*(quieto?.25:.5);
  const lx=x+g.dir*(h*.18+alza*h*.05),ly=PISO-h*(.38+alza*.6)+hamaca*3;
  c.strokeStyle='#0a0d14';c.lineWidth=h*.07;c.beginPath();c.moveTo(x,PISO-h*.78);c.lineTo(lx,ly-5);c.stroke();
  c.fillStyle='#1b1410';c.fillRect(lx-3,ly-4,6,8);
  add(()=>{spr(GLOW.oro,lx,ly,34,34,.95);spr(GLOW.naranja,lx,ly+20,90,40,.35)});
 }
 function dibujar(){
  const dx=camX*14;
  for(const p of gente)figura(p,p.x+dx,p.sube>0?1-p.sube:1,p.fase,p.sube>0);
  if(guarda)dibujarGuarda();
 }
 const guardar=()=>({subidos,avance});
 const restaurar=d=>{subidos=d?.subidos|0;avance=clamp(+d?.avance||0,0,1)};
 return {preparar,configurar,paso,dibujar,guardar,restaurar,cortar,embarcar,abierto,
  get subidos(){return subidos},get gente(){return gente},get avance(){return avance},get cortados(){return [...cortados]}};
})();
