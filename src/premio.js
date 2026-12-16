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
 $('#prizeInfo').textContent='CARGADOR   '+capacity()+'   →   '+Math.round(item.mag*(1+.4*pk.cargador));
 show('prize');SFX.reward();
}
