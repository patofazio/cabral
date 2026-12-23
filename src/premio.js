'use strict';
// Ilustraciones laterales exclusivas de la pantalla de premio.
function prizeArt(level){
 const pistol=level===2,short=level===3,mg=level===6;
 const metal='url(#steel)',gold='url(#brass)',black='#17202a';
 const shape=(d,fill=metal)=>'<path d="'+d+'" fill="'+fill+'"/>';
 const plate=(x,y,w,h,fill=metal,r=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>';
 const ridges=(x,y,count,spacing,w,h,fill=black)=>Array.from({length:count},(_,i)=>plate(x+i*spacing,y,w,h,fill,1)).join('');
 let art='';
 if(pistol){
  art=shape('M199 80H387L393 103L379 116H299L278 179H216L214 166L235 117H200Z')
   +shape('M202 71H391L400 78V100H199V78Z')
   +plate(210,64,22,7)+plate(376,64,12,7)+plate(240,76,143,5,gold)
   +ridges(207,78,5,6,3,17)+shape('M241 114H284L267 169H220Z',black)
   +shape('M288 116H326L317 136H282Z','#0b1019')+plate(209,171,70,10,gold)
   +plate(322,103,65,9,black);
 }else{
  const left=short?100:38,right=short?496:568;
  art=shape('M'+left+' 74H174L203 89V107H149L'+(left+21)+' 143H'+left+'Z',level===4?'#82472c':metal)
   +plate(left-5,73,13,72,black)+plate(left+15,82,165-left,8,black)
   +plate(354,85,right-356,14)+plate(right-16,80,29,23,black)
   +shape('M173 106H231L215 130L200 179H160L174 131Z',black)
   +shape('M243 109H296L314 177L270 181Z')
   +plate(181,66,147,57)+plate(190,78,130,19,black)
   +plate(212,82,79,7,gold)+plate(321,74,short?94:139,36,level===4?'#82472c':metal)
   +ridges(331,80,short?6:9,14,7,19)+plate(199,56,108,10,black)
   +plate(185,111,133,6,gold)+plate(165,173,38,6,gold);
  if(level>=4)art+=plate(216,36,76,22,black)+plate(210,33,17,28)+plate(282,32,17,29,gold);
  if(level===5)art+=plate(362,106,25,47,black)+plate(330,67,122,7,gold);
  if(mg)art+=plate(265,106,89,72,'#414f44')+plate(269,116,81,8,black)+ridges(286,94,5,12,9,38,gold)+plate(353,63,114,11,black)+ridges(461,81,8,10,5,21);
 }
 const cx=pistol?252:211,cy=pistol?138:103;
 return '<svg viewBox="0 0 600 230" aria-hidden="true"><defs>'+
 '<linearGradient id="steel" x2="0" y2="1"><stop stop-color="#b7cfda"/><stop offset=".14" stop-color="#637481"/><stop offset=".43" stop-color="#374554"/><stop offset=".5" stop-color="#202a35"/><stop offset=".94" stop-color="#12161a"/><stop offset="1" stop-color="#a77c40"/></linearGradient>'+
 '<linearGradient id="brass" x2="0" y2="1"><stop stop-color="#fff4a4"/><stop offset=".5" stop-color="#ffbf42"/><stop offset="1" stop-color="#9e5310"/></linearGradient></defs>'+
 '<g transform="rotate(-9 300 115)" stroke="#070b11" stroke-width="2">'+art+
 '<g stroke="none">'+plate(cx-11,cy-7,22,14,'#77caff')+plate(cx-11,cy-2,22,5,'white')+'<circle cx="'+cx+'" cy="'+cy+'" r="2" fill="#ffb021"/></g></g></svg>';
}
function presentPrize(){
 const next=wave+1,item=weapon(next);
 $('#prizeArt').innerHTML=prizeArt(next);
 $('#prizeTitle').textContent=item.name;
 const dato=(nombre,a,b)=>'<span>'+nombre+'<strong>'+a+' <i>→</i> '+b+'</strong></span>';
 $('#prizeInfo').innerHTML=dato('CARGADOR',capacity(),Math.round(item.mag*(1+.4*pk.cargador)))
  +dato('TIROS / MIN',...[weapon(),item].map(w=>Math.round(60*(1+.18*pk.cadencia)/w.interval)));
 show('prize');SFX.reward();
}

// Estampas a dos tintas. Cada objeto se dibuja en una plancha de 160 × 100.
const estampas={
 perfora:['Munición','<g transform="rotate(-31 80 50)"><path d="M18 38H91L99 42V58L91 62H18Z"/><path class="sombra" d="M24 54H96L91 62H24Z"/><path d="M99 42Q128 42 143 50Q128 58 99 58ZM26 38V62M33 38V62M86 38V62M39 45H78"/></g><path d="M110 30L113 9M123 37L146 31M37 54L15 52"/>'],
 cargador:['Munición','<g transform="rotate(-19 80 50)"><path d="M57 19V9H70L80 17H95V27H57Z"/><path d="M48 22H104Q105 58 121 80L72 96Q49 69 48 22Z"/><path class="sombra" d="M90 23H104Q105 58 121 80L106 85Q90 55 90 23Z"/><path d="M48 30H104M68 89L117 74M63 40L74 70M76 40L87 70"/></g>'],
 manos:['Maniobra','<path d="M53 33A35 35 0 1 1 52 68L65 61A21 21 0 1 0 66 39L78 45L41 52L43 24Z"/><path class="sombra" d="M89 30L70 56H83L76 73L100 45H87Z"/><path d="M12 61H43M23 71H40M9 41H31"/>'],
 chaleco:['Defensa','<path d="M42 18L63 9Q80 35 97 9L118 18L111 43L123 54L116 88H44L37 54L49 43Z"/><path class="sombra" d="M55 17L68 35H92L106 17L110 44L102 53H58L50 44Z"/><path d="M48 57H112V78H48ZM64 57V78M80 57V78M96 57V78M72 42H88"/>'],
 granadas:['Explosivos','<g transform="rotate(24 80 50)"><circle cx="48" cy="23" r="13"/><path d="M64 30V13H91L113 32V74H105L100 38L89 30Z"/><rect x="51" y="27" width="51" height="63" rx="21"/><path d="M55 40H98M51 57H102M55 74H98M68 30Q58 58 68 87M85 30Q95 58 85 87"/></g>'],
 vida:['Sanidad','<path d="M59 33V11H101V33H92V19H68V33Z"/><rect x="32" y="27" width="96" height="60" rx="7"/><path class="sombra" d="M73 38H87V50H100V64H87V77H73V64H60V50H73Z"/><path d="M45 27V87M115 27V87"/>'],
 sangre:['Sanidad','<path d="M80 5C71 27 48 43 48 61A32 32 0 0 0 112 61C112 43 89 27 80 5Z"/><path class="sombra" d="M57 56H71L77 41L86 72L91 58H104V62H94L85 81L76 52L73 60H57Z"/>'],
 cadencia:['Mecanismo','<g transform="rotate(-26 80 50)"><path d="M15 38H134V63H15ZM28 38V63M105 38V63M113 38V63M124 38V63M37 46H97V55H37Z"/><path d="M40 46L48 55M54 46L62 55M68 46L76 55M82 46L90 55"/><path class="sombra" d="M113 43H139V55H113Z"/></g><path d="M15 44H43M9 34H65M30 24H80"/>'],
 furia:['Combate','<path d="M82 5C112 24 87 45 109 51Q118 44 116 33C142 76 98 97 79 92C40 93 31 54 53 32Q54 47 63 50C77 45 62 20 82 5Z"/><path class="sombra" d="M79 40L62 69H79L74 87L98 56H80L88 40Z"/>'],
 combo:['Puntaje','<g transform="rotate(-32 80 50)"><rect x="14" y="31" width="72" height="38" rx="19"/><rect class="sombra" x="25" y="43" width="48" height="14" rx="7"/><rect x="74" y="31" width="72" height="38" rx="19"/><rect class="sombra" x="87" y="43" width="48" height="14" rx="7"/><rect x="53" y="44" width="54" height="12" rx="6"/></g><path d="M50 26L42 12M59 22L57 8M112 78L120 89M104 81L106 95"/>'],
 enlace:['Apoyo','<g transform="rotate(-21 80 50)"><path d="M146 50L127 44L99 43L55 9H44L63 41L35 43L19 27H10L18 50L10 73H19L35 57L63 59L44 91H55L99 57L127 56Z"/><path class="sombra" d="M94 50Q108 41 121 50Q108 59 94 50Z"/><path d="M40 50H82M64 22L72 17M64 78L72 83"/></g>'],
 pulso:['Precisión','<circle cx="80" cy="50" r="37"/><circle class="sombra" cx="80" cy="50" r="28"/><path d="M80 3V37M80 63V97M33 50H67M93 50H127"/><circle cx="80" cy="50" r="5"/>'],
 // Bota de granadero, tres casillas con una más, cargador girando, trinchera y corazón con pulso.
 piernas:['Movilidad','<path d="M62 8H98V52Q99 60 112 63L130 68Q138 71 138 82H62Z"/><path class="sombra" d="M62 82H138V92H86V87H80V92H62Z"/><path d="M62 21H98M98 45H86M99 54H88M107 61L101 69"/><path d="M12 30H48M22 48H50M8 66H48"/>'],
 rodada:['Movilidad','<path d="M20 66H42L36 88H14ZM50 66H72L66 88H44ZM80 66H102L96 88H74Z"/><path class="sombra" d="M112 66H146L140 88H106Z"/><path d="M126 70V84M118 77H134"/><path d="M34 52A43 43 0 0 1 108 32L117 23L121 53L91 50L99 41A30 30 0 0 0 47 52Z"/>'],
 recarga:['Movilidad','<path d="M30 62A51 51 0 0 1 119 24L128 15L132 45L102 42L110 33A38 38 0 0 0 43 62Z"/><g transform="rotate(-14 82 66)"><path d="M62 44H98Q99 70 110 88L78 97Q63 72 62 44Z"/><path class="sombra" d="M87 45H98Q99 70 110 88L98 91Q87 68 87 45Z"/><path d="M62 52H98M69 61L74 78"/></g>'],
 trinchera:['Movilidad','<path d="M55 42Q55 15 82 15Q109 15 110 42L118 47H48Z"/><path class="sombra" d="M58 47H107V58H58Z"/><rect x="12" y="58" width="44" height="17" rx="8"/><rect x="59" y="58" width="44" height="17" rx="8"/><rect x="106" y="58" width="44" height="17" rx="8"/><rect x="34" y="77" width="44" height="17" rx="8"/><rect x="82" y="77" width="44" height="17" rx="8"/><path d="M124 22L143 34L124 46M17 34H40M25 22H42"/>'],
 aliento:['Defensa','<path d="M80 92C38 65 27 47 32 29C38 8 68 6 80 28C92 6 122 8 128 29C133 47 122 65 80 92Z"/><path class="sombra" d="M34 47H61L70 29L83 67L92 47H126L122 56H98L84 84L69 47L66 56H38Z"/><path d="M80 4V14M52 3L57 10M108 3L103 10"/>']
};
/* Todas las mejoras a la vista, en tres columnas por tema. Cada renglón dice qué suma el nivel que sigue y cuánto tenés;
   abajo, la señalada se explica completa. Un clic la elige. Con el dedo, el primer toque la muestra y el segundo la confirma. */
const GRUPOS_MEJORA=[
 ['FUEGO',['perfora','cadencia','cargador','pulso','granadas','enlace']],
 ['DEFENSA Y FURIA',['chaleco','vida','aliento','sangre','furia','combo']],
 ['MOVIMIENTO Y RECARGA',['piernas','rodada','trinchera','recarga','manos']]
];
// Lo que suma el próximo nivel, en pocas palabras.
const EFECTO={
 perfora:()=>'+20% de daño y atraviesa',cadencia:()=>'+18% de cadencia',cargador:()=>'+40% de balas',pulso:()=>'Menos dispersión',
 granadas:()=>'+2 granadas por nivel',enlace:()=>'Aviones 30% más rápido',
 chaleco:()=>'−20% de daño recibido',vida:()=>'+25 de vida máxima',aliento:n=>'Te levanta una vez, con '+VALOR.aliento[n],sangre:()=>'Vida por baja a la cabeza',
 furia:()=>'+3 s de furia',combo:()=>'+1,5 s de racha',
 piernas:n=>'+'+VALOR.piernas[n]+'% de velocidad'+enTotal(n),rodada:n=>RODADAS+n+' rodadas',trinchera:()=>'Más rápido a cubierto',
 recarga:n=>'Rodar repone '+VALOR.recarga[n]+'% de balas',manos:()=>'Recargás 35% más rápido'
};
const textoMejora=([,,texto],nivel)=>typeof texto==='function'?texto(nivel):texto;
// Las marcas llenas son los niveles ya ganados. El que suma esta mejora va vacío, con borde rojo.
function tarjetaMejora(p){
 const [id,nombre]=p,nivel=pk[id]+1,tope=topeMejora(id),lleno=nivel>tope;
 const marcas=Array.from({length:tope},(_,n)=>'<i class="'+(n+1<nivel?'previo':n+1===nivel?'nuevo':'')+'"></i>').join('');
 const estado=lleno?'Completa':'Tenés '+(nivel-1)+' de '+tope;
 return '<button type="button" data-id="'+id+'"'+(lleno?' disabled':'')+' aria-label="'+nombre+'. '+(lleno?'':textoMejora(p,nivel)+' ')+estado+'">'+
  '<svg viewBox="0 0 160 100" aria-hidden="true">'+estampas[id][1]+'</svg>'+
  '<span class="dato"><b>'+nombre+'</b><small>'+(lleno?'Completa':EFECTO[id](nivel))+'</small></span>'+
  '<span class="grado"><em>'+(nivel-1)+'/'+tope+'</em><span aria-hidden="true">'+marcas+'</span></span></button>';
}
let mejoraVista=null,mejorasDesde=0;
function mostrarMejoras(){
 $('#cards').innerHTML='<div class="grupos">'+GRUPOS_MEJORA.map(([titulo,ids])=>'<div class="grupo"><h3>'+titulo+'</h3>'+ids.map(id=>tarjetaMejora(PERKS.find(p=>p[0]===id))).join('')+'</div>').join('')+
  '</div><p id="detalleMejora" aria-live="polite"></p>';
 mejorasDesde=performance.now();mejoraVista=null;
 for(const b of $('#cards').querySelectorAll('button')){
  let repetida=true; // con mouse, teclado o mando alcanza con un clic
  b.onpointerdown=e=>{repetida=e.pointerType!=='touch'||mejoraVista===b.dataset.id};
  b.onpointermove=e=>{if(e.pointerType==='mouse'&&(e.movementX||e.movementY)&&mejoraVista!==b.dataset.id)verMejora(b)}; // un mouse quieto no le gana a las flechas
  b.onfocus=()=>verMejora(b);
  b.onclick=()=>{
   if(performance.now()-mejorasDesde<350)return; // el clic que cerró la pantalla anterior no elige
   const va=repetida;repetida=true;if(va)choose(b.dataset.id);else verMejora(b);
  };
 }
}
function verMejora(b){
 const p=PERKS.find(p=>p[0]===b.dataset.id),nivel=pk[p[0]]+1;mejoraVista=p[0];
 for(const o of $('#cards').querySelectorAll('button'))o.classList.toggle('vista',o===b);
 $('#detalleMejora').innerHTML='<b>'+p[1]+'</b><span>'+textoMejora(p,nivel)+'</span><em>'+(entrada==='tactil'?'TOCÁ DE NUEVO PARA ELEGIRLA':'TENÉS '+(nivel-1)+' DE '+topeMejora(p[0]))+'</em>';
}
// Flechas, cruceta o stick: arriba y abajo dentro de la columna; a los costados, a la más cercana de la otra.
function moverMejora(dx,dy){
 const todas=[...$('#cards').querySelectorAll('button:not(:disabled)')];if(!todas.length)return;
 const ir=b=>{b.focus({preventScroll:true});verMejora(b)},act=$('#cards .vista');if(!act)return ir(todas[0]);
 const centro=b=>{const r=b.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},[x0,y0]=centro(act),medio=act.getBoundingClientRect().width/2;
 const hacia=todas.filter(b=>b!==act).map(b=>{const [x,y]=centro(b);return{b,u:dx?(x-x0)*dx:(y-y0)*dy,v:Math.abs(dx?y-y0:x-x0)}}).filter(o=>dx?o.u>medio:o.u>2&&o.v<medio);
 const b=hacia.sort((a,b)=>a.u*(dx?2:1)+a.v-b.u*(dx?2:1)-b.v)[0]?.b;if(b)ir(b);
}
