'use strict';
// La campaña y la supervivencia comparten los premios: un arma nueva por etapa hasta la MG.
const arsenal=[
 {name:'PISTOLA',mag:12,interval:.248,power:1.7},
 {name:'PISTOLA +',mag:18,interval:.19,power:2},
 {name:'SUBFUSIL',mag:32,interval:.107,power:1.22},
 {name:'CARABINA',mag:45,interval:.099,power:1.45},
 {name:'AUTOMÁTICA',mag:65,interval:.09,power:1.55},
 {name:'MG · PESADA',mag:150,interval:.082,power:1.65}
];
const weapon=(n=wave)=>arsenal[Math.min(n,6)-1];
const routeIds=['constitucion','obelisco','avenida','plaza','interior','mayo','alto'];
const placesAR=[
 ['ESTACIÓN CONSTITUCIÓN',535,600,[[130,507,60]],['cajas','bolsas','barrera','columna','tambores','barrera','bolsas']],
 ['9 DE JULIO · OBELISCO',474,506,[[66,406,60],[1540,421,75]],['auto','bolsas','cajas','barrera','columna','bolsas','tambores']],
 ['AVENIDA DE MAYO',520,587,[[1420,501,75],[1000,395,30]],['tambores','cajas','auto','bolsas','barrera','columna','cajas']],
 ['SALÓN DEL CONGRESO',527,605,[[235,550,32],[1377,544,40]],['columna','bolsas','columna','cajas','barrera','bolsas','cajas']]
];
for(const [i,[name,hor,base,fires,types]] of placesAR.entries()){
 const id=routeIds[i===3?4:i];
 SCENES[id]={id,name,hor,base,fires,img:id,sky:i===3?null:id+'_cielo',camH:1.72,v:'l',edge:true,far:[-10,10,24],
 covers:SCENES.plaza.covers.map(([x,s],j)=>[x+(i%2?0:j%2?70:-45),s,types[j]]),
 drums:[[717,83],[1135,102],[430,109]]};
}
const inside=()=>sc.id==='interior';
const pressure=()=>campaign?0:Math.max(0,Math.log2(Math.max(1,wave/4)));
const sustain=()=>1/(1+.58*pressure());
const furyDuration=()=>(7+3*pk.furia)/(1+.28*pressure());
const recovery=()=>Math.round(25*sustain());
const sector=()=>campaign?routeIds[wave-1]:'alto';
let healDelay=0,weatherEvent,alarm,stageTime,damageSites=[];
function setupStage(){
 stageTime=0;healDelay=0;damageSites=[];alarm=null;
 weatherEvent=wave>1&&!inside()?pick(['RÁFAGAS DEL SUR','TORMENTA ELÉCTRICA','NIEBLA DEL RÍO']):'';
 bolts=[];flashPow=lightning=0;nextLight=rand(2,5);ripples=[];lights=[];
}
function advanceStage(dt){
 stageTime+=dt;healDelay-=dt;
 if(transition||(!queue.length&&!foes.some(f=>!f.dead))){alarm=null;return}
 // El derrumbe se anuncia, respeta la rodada y deja un corredor libre.
 if(!alarm&&stageTime>Math.max(1,6-1.7*pressure())&&wave>=4){
  alarm={wait:Math.max(1.4,rand(2,5)-pressure()),at:0,span:0};
 }
 if(!alarm)return;
 const a=alarm;
 if(a.wait>0){
  if((a.wait-=dt)>0)return;
  a.at=x;a.span=Math.min(265,155+pressure()*30);a.t=a.max=Math.max(1.12,2.1-pressure()*.3);
  SFX.radio();
 }
 if((a.t-=dt)<=0){
  const off=a.at-x;
  if(Math.abs(off)<a.span&&roll<=0)wound(26+pressure()*16,off);
  else {points+=125;pop(800,590,'¡ESQUIVASTE! +125','#99defc',25)}
  nearBoom(nearPx(a.at),735);SFX.boom(clamp(off/500,-1,1),.7);shake=.7;
  alarm={wait:Math.max(2.75,rand(7,10)-pressure()*1.9),span:0};
 }
}
function drawAlarm(){
 if(!alarm?.span||state!=='play')return;
 const a=alarm,u=1-a.t/a.max,px=nearPx(a.at),safe=Math.abs(a.at-x)>=a.span;
 const color=safe?'#8bf4cc':'#ff6643';
 c.save();c.globalAlpha=.25+.1*Math.sin(time*13);
 const g=c.createLinearGradient(0,632,0,782);g.addColorStop(0,'#ff402000');g.addColorStop(1,'#ff4020');c.fillStyle=g;c.fillRect(px-a.span,632,a.span*2,150);
 c.globalAlpha=1;line(px-a.span,777,px+a.span,777,'#250c0b',8);line(px-a.span,777,px-a.span+2*a.span*u,777,color,5);
 rotulo(clamp(px,255,1345),705,safe?'FUERA DE PELIGRO':(a.at<800?'DERRUMBE  ·  MOVETE  ►':'◄  MOVETE  ·  DERRUMBE'),color,27,1);
 c.restore();
}
function scar(X,Z){
 const p=proj(X,0,Z);if(damageSites.length>=12)return;
 const sx=p.x-viewX+camX*(sc.base-sc.hor)/sc.camH;
 damageSites.push([sx,Math.min(sc.base-16,p.y-60),rand(44,80),time]);
}
function drawDamage(){
 if(weatherEvent==='NIEBLA DEL RÍO'){
  for(let i=0;i<5;i++)spr(PUFF.water[i%4],(time*27+i*475)%2250-310,sc.base+40*Math.sin(i*7),900,195,.165);
 }
 const shift=viewX-camX*(sc.base-sc.hor)/sc.camH;
 for(const [x,y,r,born] of damageSites){
  const px=x+shift,py=y+viewY;
  spr(GLOW.negro,px,py,r*2.7,r*2,.87);
  spr(GLOW.calor,px,py,r*1.55,r,.42+.14*Math.sin(time*8+x));
  for(let i=0;i<5;i++){
   const u=((time-born)*.22+i/5)%1;
   spr(PUFF.smoke[i%4],px+u*48,py-u*153,r*(.6+u*2),r*(.6+u*2),.46*(1-u),u*2);
   spr(PUFF.fire[i%4],px+Math.sin(i*8)*r*.35,py-8,r*.57,r*(.73+.19*Math.sin(time*13+i)),.72,0);
  }
 }
}
