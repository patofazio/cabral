'use strict';
/* Los que hablan por la radio. Retratos de Nano Banana (arte/nano-banana/EQUIPO.md), en 3 × 2.
   tono: altura de la voz que se adivina detrás de la estática. */
const Personajes=(()=>{
 const equipo=[
  {voz:/central|r[ií]os/i,nombre:'Tte. Vera Ríos',rol:'Central',color:'#7fd8f2',tono:188},
  {voz:/acosta|observador/i,nombre:'Cabo Bruno Acosta',rol:'Observador',color:'#eeba5c',tono:124},
  {voz:/sosa|convoy/i,nombre:'Sgto. Inés Sosa',rol:'Jefa del convoy',color:'#f0906a',tono:166},
  {voz:/t[eé]cnica/i,nombre:'Técnica',rol:'Salón del Congreso',color:'#ffd35c',tono:204},
  {voz:/guarda/i,nombre:'Guarda',rol:'Constitución',color:'#ffbf57',tono:104},
  {voz:/maquinista/i,nombre:'Maquinista',rol:'El último tren',color:'#ff9d4d',tono:96}
 ];
 const LEGION={legion:true,nombre:'Legión',rol:'Señal interceptada',color:'#ff5546',tono:72};
 const quien=voz=>/^legi[oó]n/i.test(voz)?LEGION:equipo.find(p=>p.voz.test(voz));
 function cara(p){
  // La Legión muestra al jefe que está peleando. Si no tiene cara, habla el Capitán.
  const im=p.legion?IMG.retratos:IMG.equipo,i=p.legion?FICHAS[Jefes.actual()?.clave]?.cara??2:equipo.indexOf(p);
  const lado=im.width/3,el=document.createElement('div');
  el.className='cara';el.style.setProperty('--voz',p.color);el.setAttribute('aria-hidden','true');
  el.append(mk(192,192,g=>{g.imageSmoothingQuality='high';g.drawImage(im,i%3*lado,(i/3|0)*lado,lado,lado,0,0,192,192)}));
  return el;
 }
 // Nieve de televisor para el instante en que entra la señal.
 let nieve;
 function interferencia(el){
  nieve??='url('+mk(96,96,g=>{const d=g.createImageData(96,96);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=255}g.putImageData(d,0,0)}).toDataURL()+')';
  const n=document.createElement('i');n.style.backgroundImage=nieve;el.append(n);
 }
 function parte(texto,visible){
  document.getElementById('equipoRadio')?.remove();
  if(!visible)return;
  const fila=document.createElement('div');fila.id='equipoRadio';
  for(const p of equipo.slice(0,3)){
   const d=document.createElement('div');d.append(cara(p));
   d.insertAdjacentHTML('beforeend',`<div>${p.nombre}<small>${p.rol}</small></div>`);fila.append(d);
  }
  texto.after(fila);
 }
 function radio(el,voz){
  el.querySelector('.cara')?.remove();
  const p=quien(voz);if(!p)return;
  el.style.setProperty('--voz',p.color);el.querySelector('small').textContent=p.nombre+' · '+p.rol;
  const c=cara(p);interferencia(c);el.prepend(c);
 }
 return {parte,radio,quien};
})();
