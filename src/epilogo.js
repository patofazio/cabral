'use strict';
/* El final de la campaña: una página de historieta con lo que pasó con cada uno y los créditos sobre el amanecer.
   Son dos escenas; cada una se saltea por separado. La marcha suena en su versión lenta. */
const Epilogo=(()=>{
 const T_PAGINA=17,T_CREDITOS=34;
 // [imagen, x, y, ancho, alto, recorte vertical 0..1, texto]
 const CUADROS=[
  ['vineta_ultimo_tren',58,50,470,250,.62,['El último tren llegó','con todos a bordo.']],
  ['enlace',58,326,470,250,.8,['En el Congreso no se','volvió a cortar la luz.']],
  ['refuerzos',58,602,470,250,.06,['Sosa entró en la plaza','con los faros prendidos.']],
  ['amanecer',560,50,982,802,.35,['Amaneció sobre el río. La plaza quedó en silencio','y la bandera siguió arriba.']]
 ];
 const LETRA='#fff1d3';
 function seguir(t){
  if(t<1.5)return;
  c.save();c.globalAlpha=smooth((t-1.5)/.5)*.9;c.font='bold 16px Consolas,monospace';c.textAlign='right';c.lineWidth=4;c.strokeStyle='#07101c';
  const s='▶ '+boton('saltear')+' · CONTINUAR';c.strokeText(s,1540,880);c.fillStyle='#e6eef4';c.fillText(s,1540,880);c.restore();
 }
 function pagina(t){
  const quieto=window.reducedMotion;
  c.save();c.fillStyle='#07101c';c.fillRect(0,0,1600,900);
  CUADROS.forEach(([id,x,y,w,h,v,texto],i)=>{
   const t0=.3+i*3.1,u=smooth((t-t0)/.45);if(u<=0)return;
   const im=IMG[id],z=Math.max(w/im.width,h/im.height)*(quieto?1.03:1.03+Math.min(.05,(t-t0)*.006)),iw=im.width*z,ih=im.height*z;
   c.save();c.globalAlpha=u;c.translate(x+w/2,y+h/2+(quieto?0:(1-u)*46));c.rotate([-.008,.006,-.005,.002][i]);
   c.fillStyle='#b42f18';c.fillRect(-w/2+8,-h/2+9,w,h);c.fillStyle='#fff0ce';c.fillRect(-w/2-6,-h/2-6,w+12,h+12);
   c.save();c.beginPath();c.rect(-w/2,-h/2,w,h);c.clip();c.drawImage(im,-iw/2,-h/2-(ih-h)*v,iw,ih);c.restore();
   const a=smooth((t-t0-.5)/.4);
   if(a>0){
    c.globalAlpha=u*a;c.font='italic bold '+(i===3?25:20)+'px Georgia,serif';c.textAlign='left';
    const an=Math.max(...texto.map(s=>c.measureText(s).width))+36,px=i===3?w/2-an-16:-w/2+12,py=h/2-84;
    c.fillStyle='#0c1825';c.fillRect(px+4,py+5,an,72);c.fillStyle='#ffdf9f';c.fillRect(px,py,an,72);
    c.fillStyle='#0c1825';texto.forEach((s,k)=>c.fillText(s,px+18,py+30+k*28));
   }
   c.restore();
  });
  c.restore();seguir(t);
 }
 // t: título de bloque · n: nombre con su rol · r: renglón · e: espacio · cara: retrato del equipo
 const LISTA=[
  {logo:1,alto:150},{r:'SOLDADO HEROICO',alto:120},
  {t:'LA UNIDAD'},{caras:1,alto:250},
  {t:'LA LEGIÓN'},{r:'El Dinamitero  ·  El Vigía  ·  El Yunque  ·  El Órgano'},{r:'La Sombra  ·  El Carancho  ·  El Capitán  ·  El Comandante',alto:96},
  {t:'MÚSICA'},{n:'Marcha de San Lorenzo',r:'Cayetano Alberto Silva'},{n:'Referencia melódica',r:'Transcripción escolar de C. B. Greppi'},
  {n:'Instrumentos',r:'Versilian Studios · VSCO 2 Community Edition'},{n:'Grabación y edición',r:'Sam Gossner, Simon Dalzell y Elan Hickler',alto:92},
  {t:'SONIDO'},{n:'The Free Firearm Sound Library',r:'B. Jaszczak, B. Nelson, K. Heras y M. Nanney'},{n:'Efectos mecánicos',r:'zer0_sol, LFA, SpringySpringo y rubberduck',alto:92},
  {t:'ILUSTRACIONES'},{r:'Generadas con Nano Banana',alto:150},
  {r:'A la memoria de Juan Bautista Cabral,'},{r:'soldado granadero. San Lorenzo, 3 de febrero de 1813.',alto:170},
  {t:'GRACIAS POR JUGAR',alto:60}
 ];
 const alto=l=>l.alto??(l.t?52:l.n?44:44),LARGO=LISTA.reduce((s,l)=>s+alto(l),0);
 const NOMBRES=[['Tte. Vera Ríos','Central'],['Cabo Bruno Acosta','Observador'],['Sgto. Inés Sosa','Convoy'],['Técnica','Salón del Congreso'],['Guarda','Constitución'],['Maquinista','El último tren']];
 function creditos(t){
  const quieto=window.reducedMotion,im=IMG.amanecer,z=1600*(1.04+(quieto?0:t*.0016)),h=z*im.height/im.width;
  c.save();c.drawImage(im,800-z/2,450-h*.42,z,h);c.fillStyle='rgba(4,10,20,'+.72*smooth(t/1.2)+')';c.fillRect(0,0,1600,900);
  // Suben parejo y el último renglón queda en el centro. Con movimiento reducido, pasan por páginas.
  const recorrido=LARGO+470,avance=Math.min(recorrido,recorrido*t/(T_CREDITOS-4)),pagina=700;
  let y=quieto?150-Math.floor(Math.min(.999,t/(T_CREDITOS-1))*Math.ceil(LARGO/pagina))*pagina:930-avance;
  c.textAlign='center';c.shadowColor='#000';c.shadowBlur=8;
  for(const l of LISTA){
   const q=alto(l);
   if(y>-260&&y<960){
    c.globalAlpha=quieto?(y>90&&y<830?1:0):smooth((y+20)/110)*smooth((915-y)/90);
    if(l.logo){c.font="italic 128px Impact,'Arial Narrow',sans-serif";c.fillStyle='#b42f18';c.fillText('CABRAL',804,y+58);c.fillStyle='#ffe7b6';c.fillText('CABRAL',800,y+52)}
    else if(l.caras)NOMBRES.forEach(([n,rol],i)=>{
     const lado=IMG.equipo.width/3,x=275+i*210;c.drawImage(IMG.equipo,i%3*lado,(i/3|0)*lado,lado,lado,x-68,y-10,136,136);c.strokeStyle='#ffcc56';c.lineWidth=3;c.strokeRect(x-68,y-10,136,136);
     c.fillStyle=LETRA;c.font='bold 18px system-ui,sans-serif';c.fillText(n,x,y+156);c.fillStyle='#a3dbf8';c.font='15px system-ui,sans-serif';c.fillText(rol,x,y+178);
    });
    else if(l.t){c.fillStyle='#ffcc56';c.font="italic 34px Impact,'Arial Narrow',sans-serif";c.fillText(l.t,800,y)}
    else if(l.n){c.font='600 23px system-ui,sans-serif';c.textAlign='right';c.fillStyle='#a3dbf8';c.fillText(l.n,780,y);c.textAlign='left';c.fillStyle=LETRA;c.fillText(l.r,820,y);c.textAlign='center'}
    else{c.font='italic 26px Georgia,serif';c.fillStyle=LETRA;c.fillText(l.r,800,y)}
   }
   y+=q;
  }
  c.restore();seguir(t);
 }
 function empezar(fin){
  if(typeof VR!=='undefined'&&VR.estado?.().activo)return fin();
  SFX.scene(false);SFX.murmullo(0);SFX.music(true,'epilogo',0);keys.clear();fondoPlaca=null;document.body.dataset.epilogo='1';
  Misiones.cine({T:T_PAGINA,minimo:1,sigue:true,dibujar:pagina,fin(){
   Misiones.cine({T:T_CREDITOS,minimo:1,dibujar:creditos,fin(){delete document.body.dataset.epilogo;fin()}});
  }});
 }
 return {empezar};
})();
