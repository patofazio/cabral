'use strict';
// Siluetas arcade compuestas con el guante del atlas y metal texturado.
const equipoCache=[];
function buildEquipment(level){
 return mk(760,440,g=>{
  g.translate(380,18);
  const compact=level<3,scale=[0,.91,1,1.06,1.15,1.3][level];
  g.scale(scale,scale);
  const poly=(coords,fill,edge='#08090d',width=2)=>{
   g.beginPath();for(let i=0;i<coords.length;i+=2)g.lineTo(coords[i],coords[i+1]);
   g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=edge;g.lineWidth=width;g.stroke()
  };
  const steel=(w,colors)=>{const grad=g.createLinearGradient(-w,0,w,0);colors.forEach(([n,k])=>grad.addColorStop(n,k));return grad};
  const metal=steel(54,[[0,'#06080a'],[.07,'#7a523c'],[.14,'#332e2b'],[.26,'#161a21'],[.68,'#111622'],[.92,'#464e55'],[1,'#09121a']]);
  const top=steel(41,[[0,'#9c735a'],[.05,'#342e2e'],[.44,'#4b4c50'],[.92,'#232932'],[1,'#a3afba']]);
  const rear=level===2?'#303c4c':'#16181d';
  for(const side of [-1,1]){
   g.save();g.scale(side,1);g.translate(compact?-23:0,compact?-25:-62);
   g.beginPath();g.moveTo(13,93);g.lineTo(210,117);g.lineTo(338,403);g.lineTo(338,450);g.lineTo(18,450);g.lineTo(54,201);g.closePath();g.clip();
   g.scale(-1,1);g.drawImage(IMG.sprites,0,609,327,415,-340,0,327,415);g.restore();
  }
  const w=[0,43,51,54,60,67][level],b=[0,122,140,126,166,150][level];
  poly([-w,102,w,102,w+12,288,81,430,-81,430,-w-12,288],metal);
  poly([-22,18,22,18,w-4,b,w,b+62,-w,b+62,-w+4,b],metal);
  poly([-17,12,17,12,w-7,b,-w+7,b],top,'#756e63',1.4);
  if(!compact)for(let j=0;j<(level===3?7:10);j++){
   const y=30+j*10,a=17+j*1.5;
   poly([-a,y,a,y,a+1,y+5,-a-1,y+5],metal,'#080b10',1);
  }
  poly([-w,b,-w+7,b-6,w-7,b-6,w,b,w-2,b+59,w-12,b+69,-w+12,b+69,-w+2,b+59],rear,'#726e65',2);
  g.fillStyle='#080b10';g.fillRect(-w+8,b+7,w*2-16,47);
  g.fillStyle='#242831';g.fillRect(-w+12,b+11,w*2-24,35);
  for(let i=0;i<7;i++){g.fillStyle=i%2?'#181c21':'#33363b';g.fillRect(-w+13,b+12+i*5,2*w-26,4)}
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   poly([10,b-8,12,b-28,w-14,b-28,w-6,b-7],'#0e1115','#70675e');
   g.fillStyle='#fae5ae';g.fillRect(16,b-22,6,6);g.restore();
  }
  g.fillStyle='#111319';g.fillRect(-5,1,10,15);g.fillStyle='#ff9161';g.fillRect(-2,4,4,6);
  if(level===2){ // corredera pavonada con dos filetes de latón
   for(const s of [-1,1]){
    poly([s*13,22,s*17,22,s*40,b-9,s*33,b-9],'#d89947','#714925',1);
    for(let j=0;j<5;j++)poly([s*(30+j),76+j*9,s*(32+j),76+j*9,s*(38+j),82+j*9,s*(35+j),82+j*9],metal);
   }
  }
  if(level===3){ // alza de aro y orejas protectoras del subfusil
   for(const s of [-1,1])poly([s*25,b,s*32,b-41,s*42,b-38,s*50,b+8],metal);
   for(const [r,col] of [[9,'#070c13'],[2,'#748188']]){
    g.strokeStyle=col;g.lineWidth=r;g.beginPath();g.arc(0,b-24,21,0,TAU);g.stroke();
   }
  }
  if(level===4){ // guardamanos de madera y óptica tubular
   for(const s of [-1,1]){
    poly([s*25,34,s*39,34,s*72,b+10,s*52,b+8],'#84462a','#2d1d18',3);
    for(let j=0;j<8;j++){const y=56+j*12,a=30+j*2.8;poly([s*a,y,s*(a+13),y,s*(a+14),y+5,s*(a+1),y+5],'#47261d','#a56039',1)}
   }
   const lens=g.createRadialGradient(-13,b-64,2,0,b-50,46);
   lens.addColorStop(0,'#96bdc5');lens.addColorStop(.35,'#365360');lens.addColorStop(1,'#0a1720');
   for(const [r,col] of [[55,'#070910'],[51,top],[46,metal],[39,lens]]){
    g.fillStyle=col;g.beginPath();g.arc(0,b-50,r,0,TAU);g.fill();
   }
   g.fillStyle='#080e11';g.fillRect(-38,b-51,76,2);g.fillRect(-1,b-88,2,76);
  }
  if(level===5){
   for(const s of [-1,1]){
    poly([s*29,39,s*41,39,s*80,b-9,s*68,b+65,s*52,b+65],metal);
    for(let j=0;j<6;j++){g.fillStyle='#070b12';g.fillRect(s*(40+j*4)-5,62+j*13,11,7)}
   }
   g.fillStyle='#35839c33';g.strokeStyle='#121519';g.lineWidth=10;g.beginPath();g.roundRect(-36,b-83,72,67,19);g.fill();g.stroke();
   g.strokeStyle='#81858b';g.lineWidth=1.5;g.stroke();g.fillStyle='#ff5030';g.beginPath();g.arc(0,b-51,3,0,TAU);g.fill();
  }
  g.fillStyle='#080c0f';g.fillRect(-32,b+80,64,116);
  for(let i=0;i<12;i++){g.fillStyle='#22252b';g.fillRect(-30,b+82+i*8,60,3)}
  if(level>1){for(let i=0;i<3;i++){g.fillStyle=i===1?'#e6e5d7':'#75aaca';g.fillRect(-14,b+20+i*5,28,5)}}
  g.setTransform(1,0,0,1,0,0);
  const grain=mk(128,128,h=>{
   const pic=h.createImageData(128,128);
   for(let i=0;i<pic.data.length;i+=4){
    const v=Math.random()<.5?0:255;pic.data.set([v,v,v,Math.random()*16],i)
   }
   h.putImageData(pic,0,0)
  });
  g.globalCompositeOperation='source-atop';g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,760,440)
 })
}
function drawEquipment(at){
 if(wave>=6){c.drawImage(at,0,609,765,415,-322,0,644,350);return}
 const art=equipoCache[wave]??=buildEquipment(wave);
 c.drawImage(art,-380,-18);
}
