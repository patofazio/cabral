'use strict';
/* Plano del centro de Buenos Aires para el parte de cada nivel: lo que ya se recuperó, por dónde avanza Cabral
   y lo que sigue en manos de la Legión. Las posiciones y las calles salen de la ciudad real, con el norte arriba. */
const Mapa=(()=>{
 // [x, y, nombre, dónde va el cartel: dx, dy, alineación]
 const LUGARES={
  constitucion:[257,612,'CONSTITUCIÓN',30,6,'start'],
  obelisco:[257,116,'OBELISCO',30,-16,'start'],
  avenida:[322,222,'AV. DE MAYO',0,46,'middle'],
  plaza:[146,234,'PLAZA DEL CONGRESO',4,50,'middle'],
  interior:[72,240,'CONGRESO',-4,-34,'middle'],
  mayo:[452,204,'PLAZA DE MAYO',20,-36,'middle'],
  alto:[396,228,'CABILDO',18,44,'start']
 };
 // Tramos de la marcha, uno por nivel desde el segundo. La vuelta del Congreso a la plaza va por la otra mano.
 const TRAMOS=['M257 612V116','M257 116V221L322 222','M322 222L146 234','M146 234L72 240','M72 240L90 214L250 203L452 204','M452 204L396 228'];
 const CALLES='M40 116H560M40 300L520 292M40 402L508 396M40 491L492 487M72 40V680M146 40V680M340 40V680M415 40V190M415 228V680M480 300L455 680M40 60H600M40 170H575M40 350H512M40 446H500M40 545H484M40 650H470M200 40V680M300 40V680';
 function dibujar(n){
  let el=document.querySelector('#mapa');
  if(!el){el=document.createElement('div');el.id='mapa';el.setAttribute('role','img');document.querySelector('section').before(el)}
  el.setAttribute('aria-label','Plano de Buenos Aires. Nivel '+n+' de '+routeIds.length+': '+SCENES[routeIds[n-1]].name+'. '+(n>1?'Sectores recuperados: '+(n-1)+'.':'Ningún sector recuperado todavía.'));
  const zonas=routeIds.map((id,i)=>{
   const [x,y]=LUGARES[id],r=[62,50,42,44,38,46,30][i];
   return '<path class="zona '+(i+1<n?'libre':i+1===n?'actual':'tomada')+'" d="M'+[0,1,2,3,4,5,6,7].map(k=>{const a=k*Math.PI/4+i,q=r*(k%2?.86:1.06);return (x+Math.cos(a)*q).toFixed(0)+' '+(y+Math.sin(a)*q).toFixed(0)}).join('L')+'Z"/>';
  }).join('');
  const marcas=routeIds.map((id,i)=>{
   const [x,y,nombre,dx,dy,lado]=LUGARES[id],c=i+1<n?'libre':i+1===n?'actual':'tomada';
   return '<g class="lugar '+c+'" transform="translate('+x+' '+y+')">'+(c==='actual'?'<circle class="pulso" r="19"/>':'')+'<circle r="'+(c==='actual'?19:14)+'"/><text class="numero" y="'+(c==='actual'?7:5.5)+'">'+(i+1)+'</text>'+
    (c==='libre'?'<g class="bandera"><path d="M0-13V-40"/><path class="a" d="M0-40H24V-25H0Z"/><path class="b" d="M0-35H24V-30H0Z"/></g>':'')+
    '<text class="nombre" x="'+dx+'" y="'+dy+'" text-anchor="'+lado+'">'+nombre+'</text></g>';
  });
  marcas.push(marcas.splice(n-1,1)[0]); // la actual queda arriba de las demás
  el.innerHTML='<svg viewBox="0 0 640 720"><defs><pattern id="mapaRojo" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H9" stroke="#b42f18" stroke-width="5"/></pattern><pattern id="mapaAgua" width="46" height="18" patternUnits="userSpaceOnUse"><path d="M0 9Q11 3 23 9T46 9" fill="none" stroke="#2c5a78" stroke-width="1.6" opacity=".55"/></pattern></defs>'+
   '<path class="rio" d="M640 0H596Q604 90 588 170Q570 300 556 390Q540 520 520 610L510 720H640Z"/><path fill="url(#mapaAgua)" d="M640 0H596Q604 90 588 170Q570 300 556 390Q540 520 520 610L510 720H640Z"/>'+
   '<path class="dique" d="M541 70L536 150M534 172L526 250M524 272L514 350M511 372L500 450"/>'+
   '<path class="calle" d="'+CALLES+'"/><path class="avenida" d="M257 30V690M40 116H575M452 204L257 116M452 212L340 330"/><path class="mayo" d="M72 240L146 234L257 221L452 208"/>'+
   '<text class="agua" transform="translate(604 330) rotate(-82)">RÍO DE LA PLATA</text><text class="barrio" transform="translate(246 452) rotate(-90)">9 DE JULIO</text><text class="barrio" x="372" y="372">SAN TELMO</text><text class="barrio" x="92" y="372">MONSERRAT</text><text class="barrio" x="60" y="104">AV. CORRIENTES</text>'+
   zonas+(n>2?'<path class="ruta" d="'+TRAMOS.slice(0,n-2).join('')+'"/>':'')+(n>1?'<path class="ruta marcha" pathLength="1" d="'+TRAMOS[n-2]+'"/>':'')+marcas.join('')+
   '<g transform="translate(46 668)"><path d="M0-22L8 6L0 0L-8 6Z" fill="#101b2a"/><text class="numero" y="24" style="fill:#101b2a">N</text></g>'+
   '</svg><p><b>'+(n-1)+'/'+routeIds.length+'</b> SECTORES RECUPERADOS</p>';
 }
 return {dibujar};
})();
