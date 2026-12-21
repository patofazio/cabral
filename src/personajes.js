'use strict';
const Personajes=(()=>{
 const equipo=[
  {voz:/central|r[ií]os/i,nombre:'Tte. Vera Ríos',rol:'Central',color:'#95dbef',piel:'#f0b687',sombra:'#b56147',
   pelo:'M8 46L9 25Q7 3 31 4Q56 3 54 32L50 49L45 34L44 22L36 16Q27 24 16 25L15 41Z',
   detalle:'<path d="M10 32C6 1 51 -5 53 30M10 36Q9 48 29 46" fill="none" stroke="#192332" stroke-width="4"/><path d="M7 26h8v13H7zM49 26h7v13h-7zM25 44h8v5h-8z" fill="#374b60"/>'},
  {voz:/acosta|observador/i,nombre:'Cabo Bruno Acosta',rol:'Observador',color:'#eeba5c',piel:'#cd8654',sombra:'#88452f',
   pelo:'M11 35L9 16L19 8L48 11L53 29L48 36L45 21L18 23L16 34ZM15 34L25 44L34 41L42 42L48 32L46 47L34 56L21 51Z',
   detalle:'<path d="M7 22L11 11L24 5L43 6L49 16L62 21L39 24L25 21Z" fill="#40544c" stroke="#111d29" stroke-width="2"/><path d="M12 14L22 8H40L26 11L20 17Z" fill="#879273"/><path d="M32 10h7v5h-7Z" fill="#eeba5c"/>'},
  {voz:/sosa|convoy/i,nombre:'Sgto. Inés Sosa',rol:'Jefa del convoy',color:'#ea8562',piel:'#ac6746',sombra:'#733829',
   pelo:'M4 38Q-2 26 11 22Q10 6 32 6L50 15L51 34L46 31L44 20L21 17L16 34Z',
   detalle:'<path d="M6 24Q6 0 34 3Q56 4 55 24L47 27L41 20L20 21L15 29Z" fill="#475865" stroke="#111d29" stroke-width="3"/><path d="M10 19L17 9L30 6L23 12L21 18Z" fill="#8fa7a7"/><path d="M31 10l6 3 6-3v4l-6 3-6-3Z" fill="#ffcb75"/><path d="M15 32L23 50L34 55L47 39" fill="none" stroke="#202f39" stroke-width="3"/>'}
 ];
 // Tintas planas compartidas entre las fichas del parte y la radio.
 function retrato(p){
  return `<svg aria-hidden="true" viewBox="0 0 64 64">
   <path fill="${p.color}" d="M0 0h64v64H0z"/>
   <path fill="#fff" opacity=".25" d="M0 51L51 0H28L0 28ZM0 62L62 0H56L0 56Z"/>
   <path fill="#121c2b" d="M0 64L6 55L24 48H43L59 55L64 64Z"/>
   <path fill="#4d6168" d="M5 64L11 56L21 52L28 64ZM42 64L48 53L56 57Z"/>
   <path fill="${p.piel}" stroke="#141d2c" stroke-width="2" d="M14 22L22 12L42 13L49 23L47 41L37 53L29 52L17 42Z"/>
   <path fill="${p.sombra}" d="M15 23L46 17L47 23L26 24L24 36L31 49L41 46L36 52L30 51L18 41ZM36 30L40 38L34 39Z"/>
   <path fill="#161d2a" d="${p.pelo}"/>
   <path fill="#251b24" d="M21 25L32 28V30L21 28ZM38 28L46 25V28L38 30ZM25 30h5v2h-5ZM39 30h4v2h-4ZM30 42L41 41L38 43H31Z"/>
   ${p.detalle}</svg>`;
 }
 function parte(texto,visible){
  document.getElementById('equipoRadio')?.remove();
  if(visible)texto.insertAdjacentHTML('afterend','<div id="equipoRadio">'+equipo.map(p=>
   `<div>${retrato(p)}<div>${p.nombre}<small>${p.rol}</small></div></div>`).join('')+'</div>');
 }
 function radio(el,quien){
  el.querySelector('svg')?.remove();
  const p=equipo.find(p=>p.voz.test(quien));
  if(p)el.insertAdjacentHTML('afterbegin',retrato(p));
 }
 return {parte,radio};
})();

