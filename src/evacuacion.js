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
 // Sprites de Nano Banana mirando a la derecha. Sus cuatro cuadros no forman un ciclo de caminata,
 // así que se usa el torso del primero y las piernas se animan aparte: paso continuo, sin patinar.
 // Medidas en fracciones del cuadro: zonas de piernas a borrar del arte y cadera de cada par de piernas.
 const TIPOS={
  valija:{v:.85,alto:44,borrar:[[.36,.76,1,1],[.29,.86,.36,1]],piernas:[{x:.6,y:.62,amp:.42}]},
  madre:{v:.8,alto:44,borrar:[[0,.72,.56,1],[.56,.84,1,1]],piernas:[{x:.38,y:.6,amp:.42},{x:.74,y:.79,amp:.5}]},
  mochila:{v:1.1,alto:43,borrar:[[0,.65,1,1]],piernas:[{x:.5,y:.58,amp:.44}]},
  anciano:{v:.6,alto:42,borrar:[[0,.74,.78,1],[.78,.86,.89,1]],piernas:[{x:.52,y:.62,amp:.3}]},
  bulto:{v:.9,alto:44,borrar:[[0,.82,1,1]],piernas:[{x:.52,y:.64,amp:.42}]},
  guarda:{alto:46,borrar:[[.36,.68,1,1],[0,.79,.36,1]],piernas:[{x:.5,y:.58,amp:.36}]}
 };
 const SORTEO=['valija','valija','madre','madre','mochila','mochila','anciano','bulto','bulto'];
 let tonos=null;
 // Están delante de las ventanillas encendidas: casi a contraluz, con el borde iluminado del arte.
 const tono=im=>mk(im.width,im.height,g=>{g.filter='brightness(.62) saturate(.8)';g.drawImage(im,0,0)});
 function torso(hoja,cuadros,borrar){
  const cw=hoja.width/cuadros,h=hoja.height;
  return mk(cw,h,g=>{g.drawImage(hoja,0,0,cw,h,0,0,cw,h);g.globalCompositeOperation='destination-out';for(const [a,b,c2,d] of borrar)g.fillRect(a*cw,b*h,(c2-a)*cw,(d-b)*h)});
 }
 const hojas=()=>tonos??=Object.fromEntries(Object.entries(TIPOS).map(([k,T])=>{
  const guarda=k==='guarda',hoja=tono(IMG[guarda?'guarda_farol':'pasajero_'+k]);
  return [k,{hoja,torso:torso(hoja,guarda?5:4,T.borrar),cuadros:guarda?5:4}];
 }));
 // Distancia que avanza un par de piernas en un ciclo completo (dos pasos), para que el pie no patine.
 const ciclo=T=>{const p=T.piernas[0];return 4*(1-p.y)*T.alto*Math.sin(p.amp)};
 function preparar(){gente=[];subidos=0;avance=0;cortados.fill(false);espera=.3;guarda={x:1000,dir:-1,quieto:1.5,fase:0,senal:0};ritmo=0}
 const cortar=(i,si)=>{cortados[i]=!!si};
 // Con todos arriba, el guarda le hace la seña al maquinista y se queda mirando la partida.
 const despedir=()=>{gente=[];ritmo=0;Object.assign(guarda,{x:1000,dir:1,quieto:9999,senal:3})};
 // El embarque avanza al ritmo de los accesos libres y nunca retrocede.
 const embarcar=(dt,duracion)=>avance=Math.min(1,avance+dt/duracion*[0,.5,1][libres()]);
 // Pasajeros por segundo y tope en pantalla según la oleada.
 const configurar=n=>{ritmo=[0,.9,1.2,0][n]||0;espera=Math.min(espera,.4);cortados.fill(false)};
 // Cada uno entra por el pilar de su acceso. Los del este cruzan los tres arcos hasta la puerta
 // del primer coche; algunos siguen de largo hacia los coches de atrás y suben fuera de cuadro.
 const ORIGEN=[()=>569-azar(10,24),()=>885+azar(8,30),()=>1045+azar(8,26)];
 function sumar(){
  const arcos=[0,0,1,1,2,2].filter(abierto);if(!arcos.length)return;
  const arco=arcos[Math.random()*arcos.length|0],tipo=SORTEO[Math.random()*SORTEO.length|0],T=TIPOS[tipo];
  const puerta=Ferrocarril.puertas()[0],desde=ORIGEN[arco]();
  const destino=puerta&&Math.random()<.65?puerta.x+azar(-4,4):540;
  gente.push({x:desde,desde,arco,dir:Math.sign(destino-desde)||1,v:azar(38,54)*T.v,alto:T.alto*azar(.94,1.04),tipo,fase:azar(0,1),destino,sube:0});
 }
 function paso(dt){
  if(ritmo>0&&gente.length<10&&(espera-=dt)<=0){sumar();espera=azar(.6,1.4)/ritmo/Math.max(.5,libres()/2)}
  for(const p of gente){
   if(p.sube>0){p.sube+=dt/.55;continue}
   // Si cortan su acceso, vuelve por donde vino y se resguarda detrás del pilar.
   if(!p.vuelve&&!abierto(p.arco)){p.vuelve=true;p.destino=p.desde;p.v*=1.35}
   const falta=p.destino-p.x;
   if(Math.abs(falta)<2){if(p.vuelve)p.fuera=true;else if(p.destino<550){p.fuera=true;subidos++;Ferrocarril.ocupacion+=.012}else p.sube=.001;continue}
   p.dir=Math.sign(falta);p.x+=p.dir*Math.min(Math.abs(falta),p.v*dt);p.fase+=p.v*dt/ciclo(TIPOS[p.tipo])/(p.alto/TIPOS[p.tipo].alto);
  }
  for(const p of gente)if(p.sube>=1){subidos++;Ferrocarril.ocupacion+=p.tipo==='madre'?.024:.012}
  gente=gente.filter(p=>p.sube<1&&!p.fuera);
  // El guarda revisa la formación con el farol y le hace señas al maquinista.
  const g=guarda;
  if(g.quieto>0){g.quieto-=dt;g.senal=Math.max(0,g.senal-dt)}
  else{
   g.x+=g.dir*24*dt;g.fase+=24*dt/ciclo(TIPOS.guarda);
   if(g.x<940||g.x>1030){g.dir*=-1;g.x=clamp(g.x,940,1030);g.quieto=azar(1.6,3.2);if(g.x>1020)g.senal=2}
  }
 }
 // Piernas de una figura en coordenadas locales: x hacia adelante, y=0 en el andén.
 // Muslo y canilla con rodilla que se dobla en el vuelo; el cuerpo baja para que el pie de apoyo pise.
 function piernas(T,w,H,fase,amp){
  const pares=T.piernas.map(p=>{
   const L=(1-p.y)*H,a=p.amp*amp,ritmo=T.piernas[0].y<1?(1-T.piernas[0].y)/(1-p.y):1,ph=fase*ritmo;
   const pies=[0,.5].map(o=>{
    const u=TAU*(ph+o),th=a*Math.sin(u),k=a>0?1.15*a*Math.max(0,Math.cos(u)):0,m=L*.5;
    const kx=Math.sin(th)*m,ky=Math.cos(th)*m,fx=kx+Math.sin(th-k)*m,fy=ky+Math.cos(th-k)*m;
    return {kx,ky,fx,fy,apoyo:Math.cos(u)<=0};
   });
   return {hx:(p.x-.5)*w,hy:-L,L,pies};
  });
  const baja=Math.max(0,...pares.map(p=>p.L-Math.max(...p.pies.map(q=>q.fy))));
  return {baja,dibujar(){
   c.lineCap='round';c.lineJoin='round';
   for(const p of pares){
    const g=p.L/(.38*H); // los chicos tienen piernas más finas
    for(const q of [...p.pies].sort((a,b)=>a.apoyo-b.apoyo)){
     const hx=p.hx,hy=p.hy+baja,kx=hx+q.kx,ky=hy+q.ky,fx=hx+q.fx,fy=hy+q.fy;
     c.strokeStyle=q.apoyo?'#1b1e24':'#14161b';c.lineWidth=H*.1*g;c.beginPath();c.moveTo(hx,hy);c.lineTo(kx,ky);c.lineTo(fx,fy);c.stroke();
     c.fillStyle='#0b0c0f';c.beginPath();c.ellipse(fx+H*.035*g,Math.min(fy,0)-H*.02*g,H*.065*g,H*.028*g,0,0,TAU);c.fill();
    }
   }
  }};
 }
 // Torso del arte y piernas animadas, con los pies en el andén. Hacia la izquierda se espeja.
 function figura(tipo,x,y,alto,dir,fase,a=1,amp=1){
  const T=TIPOS[tipo],s=hojas()[tipo],cw=s.hoja.width/s.cuadros,w=cw*alto/s.hoja.height;
  const pp=piernas(T,w,alto,fase,window.reducedMotion?amp*.6:amp);
  c.save();c.globalAlpha=a;c.translate(x,y);if(dir<0)c.scale(-1,1);
  pp.dibujar();c.drawImage(s.torso,-w/2,-alto+pp.baja,w,alto);c.restore();
  return w;
 }
 function dibujarGuarda(){
  const g=guarda,T=TIPOS.guarda,h=T.alto,x=g.x+camX*14,senal=g.senal>0,s=hojas().guarda;
  const w=s.hoja.width/5*h/s.hoja.height;
  if(senal){c.save();c.translate(x,PISO);if(g.dir<0)c.scale(-1,1);c.drawImage(s.hoja,4*s.hoja.width/5,0,s.hoja.width/5,s.hoja.height,-w/2,-h,w,h);c.restore()}
  else figura('guarda',x,PISO,h,g.dir,g.fase,1,g.quieto>0?0:1);
  // El farol: colgando del lado de atrás al caminar, en alto cuando hace la seña.
  const hamaca=window.reducedMotion?0:Math.sin(performance.now()/260)*(senal?.4:1.2);
  const [u,v]=senal?[.87,.21]:[.25,.69],lx=x+(u-.5)*w*g.dir+hamaca,ly=PISO-h*(1-v);
  add(()=>{spr(GLOW.oro,lx,ly,26,26,.95);spr(GLOW.naranja,lx,ly+14,80,34,.32)});
 }
 function dibujar(){
  const dx=camX*14;
  for(const p of gente)figura(p.tipo,p.x+dx,PISO-(p.sube>0?p.sube*5:0),p.alto,p.dir,p.fase,p.sube>0?1-p.sube:1,p.sube>0?0:1);
  if(guarda)dibujarGuarda();
 }
 const guardar=()=>({subidos,avance});
 const restaurar=d=>{subidos=d?.subidos|0;avance=clamp(+d?.avance||0,0,1)};
 return {preparar,configurar,paso,dibujar,guardar,restaurar,cortar,embarcar,abierto,despedir,
  get subidos(){return subidos},get gente(){return gente},get avance(){return avance},get cortados(){return [...cortados]}};
})();
