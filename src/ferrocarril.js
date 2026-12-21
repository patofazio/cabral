'use strict';
/* El último tren de Constitución: locomotora y cuatro coches detenidos detrás de los arcos del andén.
   Arte de Nano Banana (tren_coche y tren_locomotora, al doble del tamaño en pantalla).
   Coordenadas de la fachada (1600 × 900). El tren está un poco más lejos que la fachada,
   así que se corre algo más con la cámara. Las puertas, la ocupación y la posición son estado
   de la misión: la evacuación llena los coches y la partida mueve la formación. */
const Ferrocarril=(()=>{
 const azar=azarSimple(1874),ambar=soft('255,153,60'),blanco=soft('225,240,255',1);
 // Medidas en pantalla. El andén tapa los bogies: el piso de los coches queda a la altura del borde.
 const ANDEN_Y=566,COCHE=[331.5,75],LOCO=[324,86],ENGANCHE=4,COCHES=4;
 const COCHE_Y=ANDEN_Y-51,LOCO_Y=ANDEN_Y-55;
 // Con la formación detenida, la cabina queda en el arco derecho, el capot en el central y la
 // puerta trasera del primer coche en el izquierdo. La salida es hacia la derecha.
 const ANDEN=1064;
 // Fracciones del coche medidas sobre el arte.
 const PUERTAS=[[.2097,.273],[.7255,.7903]],PUERTA_Y=[.21,.68];
 const VENTANAS=[[27,41],[65,108],[211,254],[277,320],[343,386],[409,452],[554,597],[618,633]].map(([a,b])=>[a/663,b/663]),VENTANA_Y=[.26,.48];
 const FARO=[.937,.44],ESCAPE=[.36,.04];
 // El arte viene con luz neutra: se apaga y se enfría para que entre en la pintura nocturna.
 // Lo que emite luz (ventanillas, faro) se suma después con brillos.
 let tonos=null;
 function entonar(im,luz=.8){
  return mk(im.width,im.height,g=>{
   g.filter='brightness('+luz+') saturate(.95) contrast(1.08)';g.drawImage(im,0,0);g.filter='none';
   g.globalCompositeOperation='source-atop';
   const d=g.createLinearGradient(0,0,0,im.height);
   d.addColorStop(0,'rgba(24,36,60,.18)');d.addColorStop(.6,'rgba(60,40,30,.1)');d.addColorStop(1,'rgba(6,7,12,.35)');
   g.fillStyle=d;g.fillRect(0,0,im.width,im.height);
  });
 }
 const sprites=()=>tonos??=({coche:entonar(IMG.tren_coche,1.05),loco:entonar(IMG.tren_locomotora,1),bustos:entonar(IMG.pasajeros_ventanilla,.62)});
 // Formación de derecha a izquierda: la trompa en x=0 y los coches hacia atrás.
 const formacion=[{x0:-LOCO[0],x1:0,loco:true}];
 for(let i=0;i<COCHES;i++){const x1=-LOCO[0]-ENGANCHE-i*(COCHE[0]+ENGANCHE);formacion.push({x0:x1-COCHE[0],x1,i})}
 const BUSTOS=8;
 const asientos=formacion.filter(p=>!p.loco).flatMap(p=>VENTANAS.flatMap(([a,b])=>{
  const ancha=b-a>.04,lugares=ancha&&azar()<.55?[.3,.72]:[.5];
  return lugares.map(u=>({p,x:(a+(b-a)*u)*COCHE[0],orden:azar(),cara:azar()*BUSTOS|0,ancha}));
 })).sort((a,b)=>a.orden-b.orden);
 // Recorrido hasta que la cola pasa el pilar derecho: ese es el 100 % de la partida.
 const LARGO=LOCO[0]+COCHES*(COCHE[0]+ENGANCHE),RECORRIDO=1062-(ANDEN-LARGO);
 // Velocidad en px/s según cuánto salió: arranca despacio y acelera. Un sabotaje la frena de golpe.
 const V_MIN=18,V_MAX=66;
 const tren={x:ANDEN,puertas:0,objetivo:0,ocupacion:.3,luces:1,t:0,integridad:1,v:0,marcha:false,frena:0,riel:0,impactos:[],chispas:[]};
 function preparar(){Object.assign(tren,{x:ANDEN,puertas:1,objetivo:1,ocupacion:.3,luces:1,t:0,integridad:1,v:0,marcha:false,frena:0,riel:0,impactos:[],chispas:[]})}
 const abrir=si=>{if(!si&&tren.objetivo===1&&tren.puertas>.5)SFX.puertas(pan());tren.objetivo=si?1:0};
 const progreso=()=>clamp((tren.x-ANDEN)/RECORRIDO,0,1);
 const pan=()=>clamp((tren.x-LARGO/2-800)/800,-1,1);
 function bocina(){SFX.tren(pan(),true)}
 function partir(){if(!tren.marcha){tren.marcha=true;tren.objetivo=0;bocina();SFX.frenos(pan(),.7)}}
 function paso(dt){
  tren.t+=dt;
  tren.puertas=damp(tren.puertas,tren.objetivo,window.reducedMotion?20:3.2,dt);
  for(const i of tren.impactos)i.t+=dt;
  for(const ch of tren.chispas)ch.t-=dt;tren.chispas=tren.chispas.filter(ch=>ch.t>0);
  if(!tren.marcha||progreso()>=1)return;
  tren.frena=Math.max(0,tren.frena-dt);
  const objetivo=tren.frena>0?0:V_MIN+(V_MAX-V_MIN)*progreso()**1.6;
  tren.v=damp(tren.v,objetivo,tren.v<objetivo?.9:3,dt);
  tren.x+=tren.v*dt;
  // Golpe de las ruedas en cada junta de riel y chispas bajo el andén cuando toma velocidad o frena.
  if((tren.riel+=tren.v*dt)>58){tren.riel=0;SFX.tren(pan(),false)}
  if((tren.v>28||tren.frena>0&&tren.v>6)&&Math.random()<dt*(tren.frena>0?9:2.4)&&tren.chispas.length<5){
   const arco=ARCOS_ANDEN[Math.random()*3|0];
   tren.chispas.push({x:arco[0]+rand(-arco[1]*.7,arco[1]*.7),t:.22,rot:rand(-.15,.15)});
  }
 }
 // Cuánto de un arco tapa la formación (0..1): un sabotaje solo pega si el tren está detrás.
 function cubre(i){
  const [cx,r]=ARCOS_ANDEN[i],x=tren.x;let o=0;
  for(const p of formacion){const a=Math.max(cx-r,x+p.x0),b=Math.min(cx+r,x+p.x1);if(b>a)o+=(b-a)/(2*r)}
  return clamp(o,0,1);
 }
 // Una carga detonó junto a la vía: baja la integridad, la formación frena y queda humeando.
 function golpe(dano,enX){
  tren.integridad=Math.max(0,tren.integridad-dano);tren.frena=1.4;tren.v*=.3;SFX.frenos(pan(),1.2);
  tren.impactos.push({off:enX-tren.x,t:0});
  for(let i=0;i<4;i++)tren.chispas.push({x:enX+rand(-40,40),t:.3,rot:rand(-.3,.3)});
 }
 const corrimiento=()=>tren.x+camX*14;
 // Puertas a la vista, en coordenadas de la fachada. Sirven de destino a los pasajeros.
 function puertas(){
  const o=[];
  for(const p of formacion)if(!p.loco)for(const [a,b] of PUERTAS){
   const cx=tren.x+p.x0+(a+b)/2*COCHE[0],arco=ARCOS_ANDEN.findIndex(([ax,r])=>Math.abs(cx-ax)<r-14);
   if(arco>=0)o.push({x:cx,arco});
  }
  return o;
 }
 const visible=(x0,x1)=>x1>540&&x0<1080;
 function dibujar(){
  const s=sprites(),x=corrimiento(),t=window.reducedMotion?0:tren.t,abre=smooth(tren.puertas),[W,H]=COCHE;
  for(const p of formacion){
   const X=x+p.x0;if(!visible(X,X+(p.loco?LOCO[0]:W)))continue;
   if(p.loco)c.drawImage(s.loco,X,LOCO_Y,LOCO[0],LOCO[1]);
   else c.drawImage(s.coche,X,COCHE_Y,W,H);
  }
  // Los pasajeros que ya subieron ocupan las ventanillas, detrás del vidrio.
  const llenos=Math.round(asientos.length*clamp(tren.ocupacion,0,1)),bw=14,bh=16,cw=s.bustos.width/BUSTOS;
  const vy0=COCHE_Y+VENTANA_Y[0]*H,vy1=COCHE_Y+VENTANA_Y[1]*H;
  for(let i=0;i<llenos;i++){
   const a=asientos[i],X=x+a.p.x0+a.x;if(!visible(X-8,X+8))continue;
   const k=a.ancha?1:.8;
   c.drawImage(s.bustos,a.cara*cw,0,cw,s.bustos.height,X-bw*k/2,vy1-bh*k+1,bw*k,bh*k);
  }
  c.fillStyle='rgba(255,214,150,.13)';
  for(const p of formacion)if(!p.loco){const X=x+p.x0;if(visible(X,X+W))for(const [a,b] of VENTANAS)c.fillRect(X+a*W,vy0,(b-a)*W,vy1-vy0)}
  // Hojas corredizas: abiertas se apilan contra la chapa; cerradas tapan la luz del vestíbulo.
  for(const p of formacion)if(!p.loco){
   const X=x+p.x0;if(!visible(X,X+W))continue;
   for(const [a,b] of PUERTAS){
    const hoja=(b-a)*W/2,y=COCHE_Y+PUERTA_Y[0]*H,alto=(PUERTA_Y[1]-PUERTA_Y[0])*H,corre=abre*(hoja-1.5);
    for(const sd of[-1,1]){
     const hx=X+(a+b)/2*W+(sd<0?-hoja:0)+sd*corre;
     c.fillStyle='#1f2b36';c.fillRect(hx,y,hoja,alto);
     c.fillStyle='#8b6a44';c.fillRect(hx+2,y+4,hoja-4,alto*.38);
     c.fillStyle='#05090e';c.fillRect(sd<0?hx+hoja-1:hx,y,1,alto);
    }
   }
  }
  // Humo del escape: bocanadas que suben y se abren.
  const loco=x-LOCO[0];
  for(let i=0;i<4;i++){
   const u=(t*.2+i/4)%1,r=22+u*64;
   spr(IMG.humo_tren,loco+ESCAPE[0]*LOCO[0]+u*18,LOCO_Y+ESCAPE[1]*LOCO[1]-u*52,r,r,(window.reducedMotion?.14:.42)*Math.sin(u*Math.PI),u*1.3);
  }
  for(let i=0;i<3;i++){
   const u=(t*.12+i/3)%1;
   spr(PUFF.water[i],loco-160+i*140+u*30,ANDEN_Y+4,130+u*90,28,.14*Math.sin(u*Math.PI));
  }
  // Daños: columnas de humo negro y fuego en el techo donde pegó cada carga.
  for(const i of tren.impactos.slice(-3)){
   const px=x+i.off;if(px<500||px>1110)continue;
   for(let j=0;j<4;j++){const u=(t*.35+j/4+i.off*.01)%1;spr(PUFF.smoke[j],px+u*30,COCHE_Y-u*70,28+u*80,26+u*70,.55*Math.sin(u*Math.PI),u)}
   add(()=>spr(GLOW.calor,px,COCHE_Y+8,60,40,.5+.2*Math.sin(t*17+i.off)));
  }
  add(()=>{for(const ch of tren.chispas){const u=ch.t/.22;spr(IMG.chispas_rieles,ch.x,ANDEN_Y+1,90*(1.2-u*.2),26,Math.min(1,u*1.4),ch.rot)}});
  // Con la integridad baja, las luces titilan.
  const titila=tren.integridad<.35&&!window.reducedMotion&&Math.sin(t*23)*Math.sin(t*7.3)>.55?.35:1;
  add(()=>{
   const l=tren.luces*titila,fx=loco+FARO[0]*LOCO[0],fy=LOCO_Y+FARO[1]*LOCO[1];
   spr(blanco,fx,fy,40,30,.95*l);spr(blanco,fx+40,fy+4,220,80,.3*l);
   for(const p of formacion)if(!p.loco){
    const X=x+p.x0;if(!visible(X,X+W))continue;
    c.globalAlpha=l;c.drawImage(brilloCoche(),X-20,COCHE_Y+H*.37-30);c.globalAlpha=1;
    for(const [a,b] of PUERTAS)spr(ambar,X+(a+b)/2*W,COCHE_Y+H*.45,34,58,.45*l*(.4+.6*abre));
   }
   const cola=x+formacion.at(-1).x0;spr(GLOW.rojo,cola+6,COCHE_Y+H*.55,30,30,.9*l);
  });
 }
 // Brillo de las ventanillas de un coche, sumado una sola vez: un dibujo por coche en vez de nueve.
 let brillo=null;
 const brilloCoche=()=>brillo??=mk(COCHE[0]+40,60,g=>{
  const sp=(x,y,w,h,a)=>{g.globalAlpha=a;g.drawImage(ambar,x-w/2,y-h/2,w,h)};
  g.globalCompositeOperation='lighter';
  sp(20+COCHE[0]/2,30,COCHE[0]*1.05,52,.22);
  for(const [a,b] of VENTANAS)sp(20+(a+b)/2*COCHE[0],30,(b-a)*COCHE[0]*2.2,30,.55);
 });
 // Andén elevado delante de la formación, con la línea amarilla y el brillo de la lluvia.
 const plataforma=mk(700,24,g=>{
  const d=g.createLinearGradient(0,0,0,24);d.addColorStop(0,'#3b3a3f');d.addColorStop(.12,'#17161b');d.addColorStop(1,'#0b0a0e');
  g.fillStyle=d;g.fillRect(0,0,700,24);g.fillStyle='#b8922e';g.fillRect(0,1.5,700,2);
  for(let i=0;i<220;i++){g.fillStyle='rgba(255,196,120,'+azar(.04,.22)+')';g.fillRect(azar(0,700),azar(4,22),azar(2,16),.8)}
 });
 const anden=()=>{c.drawImage(plataforma,540,ANDEN_Y-1);add(()=>spr(ambar,800,ANDEN_Y+4,620,26,.22*tren.luces))};
 // Reflejos en el piso mojado de la plaza, alineados con los arcos.
 function reflejos(dx,y){
  const x=corrimiento();
  add(()=>{
   for(const [cx,r] of ARCOS_ANDEN){
    let cubre=0;for(const p of formacion){const a=Math.max(cx-r,x+p.x0),b=Math.min(cx+r,x+p.x1);if(b>a)cubre+=(b-a)/(2*r)}
    if(cubre>0)spr(ambar,cx+dx,y+57,r*1.9,207,clamp(cubre,0,1)*(.2+.06*smooth(tren.puertas))*tren.luces);
   }
   const fx=x-LOCO[0]+FARO[0]*LOCO[0];
   if(Math.abs(fx-986)<120)spr(blanco,fx+dx,y+62,120,230,.22*tren.luces);
  });
 }
 const guardar=()=>({x:tren.x,ocupacion:tren.ocupacion,puertas:tren.objetivo,integridad:tren.integridad});
 function restaurar(d){
  if(!d)return;
  tren.x=Number.isFinite(d.x)?clamp(d.x,ANDEN,ANDEN+RECORRIDO):ANDEN;tren.ocupacion=clamp(+d.ocupacion||0,0,1);tren.objetivo=tren.puertas=d.puertas?1:0;
  tren.integridad=Number.isFinite(d.integridad)?clamp(d.integridad,0,1):1;
 }
 return {preparar,paso,abrir,partir,bocina,progreso,cubre,golpe,puertas,dibujar,anden,reflejos,guardar,restaurar,
  get integridad(){return tren.integridad},
  get ocupacion(){return tren.ocupacion},set ocupacion(v){tren.ocupacion=clamp(v,0,1)},get estado(){return tren},ANDEN,ANDEN_Y};
})();
