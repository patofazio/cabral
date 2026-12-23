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
const poderBala=()=>weapon().power*(1+.2*pk.perfora)*(furyT>0?2:1)*dif().pegada; // daño de una bala al cuerpo
const routeIds=['constitucion','obelisco','avenida','plaza','interior','mayo','alto'];
const placesAR=[
 ['ESTACIÓN CONSTITUCIÓN',535,600,[[130,507,60]],['cajas','bolsas','barrera','columna','tambores','barrera','bolsas']],
 ['9 DE JULIO · OBELISCO',474,506,[[66,406,60],[1540,421,75]],['auto','bolsas','cajas','barrera','columna','bolsas','tambores']],
 ['AVENIDA DE MAYO',520,587,[[1420,501,75],[1000,395,30]],['tambores','cajas','auto','bolsas','barrera','columna','cajas']],
 ['SALÓN DEL CONGRESO',527,605,[[235,550,32],[1377,544,40]],['columna','bolsas','columna','cajas','barrera','bolsas','cajas']]
];
for(const [i,[name,hor,base,fires,types]] of placesAR.entries()){
 const id=routeIds[i===3?4:i];
 SCENES[id]={id,name,hor,base,fires,suelo:[609,540,616,616][i],lados:[.65,.55,1,1][i], // sin una calle al fondo, entran por los costados
  img:id,sky:i===3?null:id+'_cielo',camH:1.72,v:'l',edge:true,far:[-10,10,24],
 covers:SCENES.plaza.covers.map(([x,s],j)=>[x+(i%2?0:j%2?70:-45),s,types[j]]),
 drums:[[717,83],[1135,102],[430,109]]};
}
const inside=()=>sc.id==='interior';
const pressure=()=>campaign?0:Math.max(0,Math.log2(Math.max(1,wave/4)));
const sustain=()=>1/(1+.58*pressure());
const furyDuration=()=>(7+3*pk.furia)/(1+.28*pressure());
const recovery=()=>Math.round(25*sustain()*dif().cura);
const sector=()=>campaign?routeIds[wave-1]:'alto';
let healDelay=0,weatherEvent,alarm,stageTime,damageSites=[];
function setupStage(){
 stageTime=0;healDelay=0;damageSites=[];alarm=null;
 weatherEvent=wave>1&&!inside()?pick(['RÁFAGAS DEL SUR','TORMENTA ELÉCTRICA','NIEBLA DEL RÍO']):'';
 bolts=[];flashPow=lightning=0;nextLight=rand(2,5);ripples=[];lights=[];
}
function advanceStage(dt){
 stageTime+=dt;healDelay-=dt;
 Profundidad.paso(dt);
 if(transition||((!queue.length||antesDelJefe()&&!alarm?.span)&&!foes.some(f=>!f.dead))){alarm=null;return}
 // En la plaza los morteros y el derrumbe final tienen su propio aviso.
 if(Misiones.id!=='plaza'&&!(Misiones.id==='mayo'&&round>1))pasoAlarma(dt);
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
