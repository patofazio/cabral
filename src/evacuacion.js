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
 // Sprites de Nano Banana: cuatro cuadros de caminata hacia la derecha; el guarda suma uno de seña.
 const TIPOS={valija:{v:.85,alto:44},madre:{v:.8,alto:44},mochila:{v:1.1,alto:43},anciano:{v:.6,alto:42},bulto:{v:.9,alto:44}};
 const SORTEO=['valija','valija','madre','madre','mochila','mochila','anciano','bulto','bulto'];
 let tonos=null;
 // Están delante de las ventanillas encendidas: casi a contraluz, con el borde iluminado del arte.
 const tono=im=>mk(im.width,im.height,g=>{g.filter='brightness(.62) saturate(.8)';g.drawImage(im,0,0)});
 const hojas=()=>tonos??=Object.fromEntries([...Object.keys(TIPOS),'guarda'].map(k=>[k,tono(IMG[k==='guarda'?'guarda_farol':'pasajero_'+k])]));
 function preparar(){gente=[];subidos=0;avance=0;cortados.fill(false);espera=.3;guarda={x:1000,dir:-1,quieto:1.5,fase:0,senal:0};ritmo=0}
 const cortar=(i,si)=>{cortados[i]=!!si};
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
   p.dir=Math.sign(falta);p.x+=p.dir*Math.min(Math.abs(falta),p.v*dt);p.fase+=p.v*dt/(p.alto*1.5);
  }
  for(const p of gente)if(p.sube>=1){subidos++;Ferrocarril.ocupacion+=p.tipo==='madre'?.024:.012}
  gente=gente.filter(p=>p.sube<1&&!p.fuera);
  // El guarda revisa la formación con el farol y le hace señas al maquinista.
  const g=guarda;
  if(g.quieto>0){g.quieto-=dt;g.senal=Math.max(0,g.senal-dt)}
  else{
   g.x+=g.dir*24*dt;g.fase+=24*dt/70;
   if(g.x<940||g.x>1030){g.dir*=-1;g.x=clamp(g.x,940,1030);g.quieto=azar(1.6,3.2);if(g.x>1020)g.senal=2}
  }
 }
 // Dibuja el cuadro de la hoja con los pies en el andén; hacia la izquierda se espeja.
 function cuadro(hoja,n,cuadros,x,y,alto,dir,a=1){
  const cw=hoja.width/cuadros,w=cw*alto/hoja.height;
  c.save();c.globalAlpha=a;c.translate(x,y);if(dir<0)c.scale(-1,1);
  c.drawImage(hoja,n*cw,0,cw,hoja.height,-w/2,-alto,w,alto);c.restore();
  return w;
 }
 const paso4=(p,quieto)=>quieto||window.reducedMotion?1:Math.floor(((p.fase%1)+1)%1*4)%4;
 function dibujarGuarda(){
  const g=guarda,h=46,x=g.x+camX*14,senal=g.senal>0,n=senal?4:paso4(g,g.quieto>0);
  const w=cuadro(hojas().guarda,n,5,x,PISO,h,g.dir);
  // El farol: colgando del lado de atrás al caminar, en alto cuando hace la seña.
  const hamaca=window.reducedMotion?0:Math.sin(performance.now()/260)*(senal?.4:1.2);
  const [u,v]=senal?[.87,.21]:[.25,.69],lx=x+(u-.5)*w*g.dir+hamaca,ly=PISO-h*(1-v);
  add(()=>{spr(GLOW.oro,lx,ly,26,26,.95);spr(GLOW.naranja,lx,ly+14,80,34,.32)});
 }
 function dibujar(){
  const dx=camX*14,s=hojas();
  for(const p of gente)cuadro(s[p.tipo],paso4(p,p.sube>0),4,p.x+dx,PISO-(p.sube>0?p.sube*5:0),p.alto,p.dir,p.sube>0?1-p.sube:1);
  if(guarda)dibujarGuarda();
 }
 const guardar=()=>({subidos,avance});
 const restaurar=d=>{subidos=d?.subidos|0;avance=clamp(+d?.avance||0,0,1)};
 return {preparar,configurar,paso,dibujar,guardar,restaurar,cortar,embarcar,abierto,
  get subidos(){return subidos},get gente(){return gente},get avance(){return avance},get cortados(){return [...cortados]}};
})();
