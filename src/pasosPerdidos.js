'use strict';
OLEADAS_MISION.interior=['El vestíbulo','Apagón','Restablecer la luz'];
const PasosPerdidos=(()=>{
 const duracion=7;
 let t,base,ataque,pausa,vida,reparado,circuitos,espera,rescates,refuerzos;
 // La técnica trabaja de nuestro lado, entre el parapeto y la Legión: los que la atacan nos tienen enfrente.
 const Z=8.2,GABINETE=3.5,PUESTO=2.2;
 let tec,bala,chispa;
 const posicion=()=>{const p=proj(tec.X,0,Z);return {x:p.x,y:p.y,s:p.s}};
 const llego=()=>tec.st==='trabaja';
 function nivel(){
  base={kills:stat.kills,shots:stat.shots,hits:stat.hits};
  t=0;circuitos=0;ataque=bala=null;tec={X:-9,d:1,st:'afuera',paso:0,palanca:0,susto:0,tarea:0};
  // El barril de ese hueco dejaría a la técnica al lado de una explosión.
  drums=drums.filter(b=>Math.abs(b.X-GABINETE)>1.6);
 }
 function oleada(n){
  t=pausa=reparado=circuitos=rescates=refuerzos=0;
  ataque=bala=null;espera=1.2;vida=4;chispa=0;
  tec={X:-9,d:1,st:n===3?'entra':'afuera',paso:0,palanca:0,susto:0,tarea:0};
  queue=queue.slice(0,[0,12,14,7][n]);baseOleada.total=queue.length;
  Misiones.callar();
  if(n===1)Misiones.hablar('Cabral, las luces están fallando. Te mando una técnica para el tablero.','RÍOS');
  if(n===3){
   guardarEncuentro();
   Misiones.hablar('La técnica entra por la izquierda. Cubrila hasta que vuelva la luz.','RÍOS');
  }
 }
 const oscuro=()=>round===2||round===3&&circuitos<3;
 function paso(dt){
  if(muerte||transition||intro>1||!vida)return;
  t+=dt;
  if(round!==3)return;
  moverTecnica(dt);
  if(circuitos===3||!llego())return;
  if(pausa>0){pausa=Math.max(0,pausa-dt);return}
  if(ataque){
   const f=ataque.f;
   if(f.dead||Math.abs(proj(f.X,0,f.Z).x-800)>770){
    if(f.dead)rescates++;
    ataque=null;espera=1.25;
   }else if((ataque.t-=dt)<=0){
    if(f.st==='hide'){ataque=null;espera=.4;return}
    vida--;pausa=1.65;espera=1.2;ataque=null;
    const m=f.pose?.muzzle||proj(f.X,1.3,f.Z);
    f.muzzle=.1;f.recoil=1;SFX.foe(panOf(f.X),f.Z);
    bala={x:m.x,y:m.y,t:0};tec.susto=1;
    hitFx('metal',GABINETE-.35,1.35,Z-.1);SFX.impact('metal',.35);return;
   }
  }else if((espera-=dt)<=0){
   const f=foes.find(f=>!f.dead&&f.st!=='hide'&&f.vis>.5&&Math.abs(proj(f.X,0,f.Z).x-800)<720&&Math.abs(proj(f.X,0,f.Z).x-proj(GABINETE,0,Z).x)>85);
   if(f){const T=3.4*dif().reaccion;ataque={f,t:T,T};SFX.lock(.65)}
  }
  reparado+=dt;
  if(refuerzos<3&&reparado>4+refuerzos*6){
   const grupo=[['soldado','granadero'],['pesado','soldado'],['demoledor','tirador']][refuerzos++];
   queue.push(...grupo);baseOleada.total+=grupo.length;
  }
  if(reparado>=(circuitos+1)*duracion){
   circuitos++;SFX.perk();tec.palanca=.85;
   for(let i=0;i<16;i++)spark(GABINETE-.3,1.3,Z-.1,4.5,'#ffe2a0',.6);
   if(circuitos===3){
    ataque=null;
    Misiones.hablar('¡Volvió la luz! Te escucho, Cabral. Sosa te espera en Plaza de Mayo.','RÍOS',true,true);
   }
  }
 }
 function moverTecnica(dt){
  tec.palanca=Math.max(0,tec.palanca-dt);tec.susto=Math.max(0,tec.susto-dt*1.4);
  if(bala&&(bala.t+=dt/.12)>=1)bala=null;
  if(tec.st==='entra'||tec.st==='sale'){
   const meta=tec.st==='entra'?PUESTO:11,falta=meta-tec.X,v=Math.min(5.4,Math.abs(falta)*6+.5);
   tec.X+=Math.min(Math.abs(falta),v*dt);tec.paso+=v*dt;
   if(Math.abs(falta)<.04)tec.st=tec.st==='entra'?'trabaja':'afuera';
   return;
  }
  if(tec.st!=='trabaja')return;
  if(circuitos===3){if(!tec.palanca)tec.st='sale';return}
  if(pausa)return;
  tec.tarea+=dt;
  if((chispa-=dt)<=0){
   chispa=rand(.12,.5);
   const p=puntoTrabajo();
   for(let i=0;i<4;i++)spark(worldX(p.x,Z),worldY(p.y,Z),Z-.1,2.2,'#ffd98a',.35);
   if(Math.random()<.3)SFX.impact('metal',.35);
  }
 }
 // Correr, atornillar, conectar, cubrirse o bajar la palanca.
 function cuadro(){
  if(tec.st==='entra'||tec.st==='sale')return window.reducedMotion?0:Math.floor(tec.paso/.72)%2;
  if(pausa||ataque&&ataque.t<.45)return 4;
  if(tec.palanca)return 5;
  return tec.tarea%5.2<3?2:3;
 }
 function puntoTrabajo(){
  const p=posicion();return puntoHoja('cuadrilla',cuadro()===3?3:2,p.x,p.y,p.s/165);
 }
 function objetivo(quedan){
  if(round===1)return 'DESPEJÁ EL SALÓN · '+quedan;
  if(round===2)return 'APAGÓN · QUEDAN '+quedan;
  if(circuitos===3)return 'LUZ RESTAURADA · '+quedan;
  if(!llego())return 'CUBRÍ A LA TÉCNICA';
  return (pausa?'TÉCNICA A CUBIERTO':ataque?'PROTEGÉ A LA TÉCNICA':'CIRCUITOS')+' · '+circuitos+'/3';
 }
 function dibujarGabinete(){
  const p=proj(GABINETE,0,Z),q=p.s/263,f=round===1||circuitos===3?2:circuitos?1:0;
  spr(GLOW.negro,p.x,p.y-2,p.s*1.25,p.s*.3,.98);
  c.save();c.globalAlpha=.15;c.translate(0,p.y*1.3);c.scale(1,-.3);cuadroHoja('gabinete',f,p.x,p.y,q);c.restore();
  cuadroHoja('gabinete',f,p.x,p.y,q);
  add(()=>{
   const falla=round===1&&queue.length<4&&!window.reducedMotion&&Math.sin(t*23)+Math.sin(t*37)>.6;
   for(let i=0;i<3;i++){
    const x=p.x+(-7+i*39)*q,y=p.y-455*q;
    if(f===2)spr(GLOW.oro,x,y,p.s*.42,p.s*.42,falla?.2:.9);
    else spr(i<circuitos?GLOW.oro:GLOW.rojo,x,y,p.s*(i<circuitos?.42:.26),p.s*(i<circuitos?.42:.26),i<circuitos?.95:.7);
   }
   if(f===2&&round===3)spr(GLOW.calor,p.x,p.y-p.s,p.s*3.4,p.s*3.2,.5);
  });
 }
 function dibujarTecnica(){
  if(tec.st==='afuera')return;
  const p=posicion(),f=cuadro(),q=p.s/165,quieto=window.reducedMotion;
  const corre=f<2,x=p.x+(f===5?p.s*.22:0)+(quieto?0:Math.sin(t*61)*tec.susto*2);
  const y=p.y+(quieto?0:corre?-Math.abs(Math.sin(tec.paso/.72*Math.PI))*5:f===2||f===3?Math.sin(t*7)*.9:0);
  spr(GLOW.negro,p.x,p.y,p.s*1.35,p.s*.27,.96);
  c.save();c.globalAlpha=.14;c.translate(0,p.y*1.3);c.scale(1,-.3);cuadroHoja('cuadrilla',f,x,p.y,q);c.restore();
  cuadroHoja('cuadrilla',f,x,y,q,1,f===2&&!quieto?Math.sin(t*9)*.012:0);
  if((f===2||f===3)&&!quieto){
   const b=puntoTrabajo(),u=Math.max(0,Math.sin(t*19)+Math.sin(t*31)-.9);
   if(u)add(()=>{spr(GLOW.oro,b.x,b.y,p.s*.7,p.s*.6,u);spr(GLOW.azul,b.x,b.y,p.s*1.6,p.s*1.3,u*.5)});
  }
 }
 const objetos=()=>[[Z,dibujarGabinete],...(round===3?[[Z-.05,dibujarTecnica]]:[])];
 let mascara;
 function iluminacion(){
  if(round===1&&queue.length>1)return;
  const p=posicion();
  c.save();
  if(oscuro()||round===1){
   mascara??=mk(820,470,()=>{});
   const g=mascara.getContext('2d');
   g.globalCompositeOperation='source-over';g.clearRect(0,0,820,470);
   g.fillStyle='#010615';g.fillRect(0,0,820,470);
   g.globalCompositeOperation='destination-out';
   const luz=(x,y,r,f)=>{
    const a=(x+20)/2,b=(y+20)/2;
    const grad=g.createRadialGradient(a,b,0,a,b,r/2);
    grad.addColorStop(0,'rgba(0,0,0,'+f+')');grad.addColorStop(.5,'rgba(0,0,0,'+f*.72+')');grad.addColorStop(1,'transparent');
    g.fillStyle=grad;g.fillRect(a-r/2,b-r/2,r,r);
   };
   luz(aim.x,aim.y,284,.98);
   for(const lado of [-1,1])luz(800+lado*645,540,185,.52);
   for(const f of foes)if(!f.dead&&f.pose){
    const b=f.pose.muzzle;
    if(b&&f.muzzle>0)luz(b.x,b.y,245,1);
    else if(f.st!=='hide')luz(f.pose.hx,f.pose.hy,77,.35);
   }
   if(round===3){
    luz(p.x,p.y-90,300,.9);luz(p.x+p.s*1.2,p.y-120,300,circuitos?.85:.6);
    for(let i=0;i<circuitos;i++)luz(300+i*500,375,585,.96);
   }
   if(flashT>0&&!window.reducedMotion)luz(800,715,660,.69);
   c.globalAlpha=round===1?.32:Math.min(.88,.52+t*.22);
   c.drawImage(mascara,-20,-20,1640,940);c.globalAlpha=1;
  }
  if(round===3&&circuitos<3&&tec.st!=='afuera'){
   const alto=p.y-p.s*(cuadro()<2?1.78:1.52),w=88,i0=p.x-w/2;
   c.fillStyle='#06101ce0';c.fillRect(i0-3,alto,w+6,11);
   c.fillStyle=vida<2?'#ff6743':'#75dfff';for(let i=0;i<vida;i++)c.fillRect(i0+i*22+1,alto+3,20,5);
   const cx=p.x-p.s*.05,cy=p.y-p.s*.85;
   if(ataque&&!ataque.f.dead&&ataque.f.st!=='hide'){
    const f=ataque.f,b=f.pose?.muzzle||proj(f.X,1.3,f.Z),u=1-ataque.t/ataque.T;
    c.globalAlpha=.35+.55*u;line(b.x,b.y,cx,cy,'#ff393a',1.3+1.5*u);c.globalAlpha=1;
    add(()=>{spr(GLOW.rojo,b.x,b.y,35+55*u,35+55*u,.86);spr(GLOW.rojo,cx,cy,26+26*u,26+26*u,.5+.4*u)});
    const h=f.pose;
    if(h){ // el mismo reloj que usan los lanzacohetes de la plaza
     const y=h.hy-h.hr*1.5-34;
     c.strokeStyle='#140b0bcc';c.lineWidth=6;c.beginPath();c.arc(h.hx,y,10,0,TAU);c.stroke();
     c.strokeStyle=u>.72?'#ffd36a':'#ff5a3c';c.lineWidth=3.5;c.beginPath();c.arc(h.hx,y,10,-Math.PI/2,-Math.PI/2+TAU*u);c.stroke();
    }
   }
   if(bala){
    const a=Math.max(0,bala.t-.45);
    line(lerp(bala.x,cx,a),lerp(bala.y,cy,a),lerp(bala.x,cx,bala.t),lerp(bala.y,cy,bala.t),'#ffd889',4);
   }
  }
  c.restore();
 }
 function cierre(n){
  if(n!==3)return;
  const bono=Math.round((vida*400+rescates*150)*dif().puntos);points+=bono;
  const precision=Math.min(100,Math.round(100*(stat.hits-base.hits)/Math.max(1,stat.shots-base.shots)));
  const filas=[['CIRCUITOS ACTIVOS','3 / 3'],['ATAQUES FRENADOS',rescates],['BAJAS',stat.kills-base.kills],['PRECISIÓN',precision+' %'],['BONIFICACIÓN','+'+bono]];
  SFX.cruceLibre();
  Misiones.cine({T:6,dibujar:t=>Misiones.placa(t,filas,'PASOS PERDIDOS','CAPÍTULO V  /  SALÓN DEL CONGRESO','SEÑAL RECUPERADA',
   ['«Te recibo fuerte y claro, Cabral. Salí por el','lateral. Nos vemos en Plaza de Mayo.»  — Ríos'],(t,quieto)=>{
    const w=800+(quieto?0:t*5);c.drawImage(IMG.enlace,385-w/2,-5,w,w*.75);
   }),fin(){transition=.4}});
 }
 Misiones.registrar('interior',{nivel,oleada,paso,objetivo,objetos,iluminacion,cierre,
  progreso:()=>round===3?reparado/(3*duracion):1-(queue.length+foes.filter(f=>!f.dead).length)/baseOleada.total,
  cumplida:()=>round!==3||circuitos===3,
  perdida:()=>round===3&&!vida?'La técnica cayó antes de restablecer la energía.':null,
  guardar:()=>({id:'interior',base:{...base}}),
  restaurar(d){for(const k in base)if(Number.isSafeInteger(d.base?.[k]))base[k]=clamp(d.base[k],0,stat[k])}
 });
 return {get tecnica(){return tec},get circuitos(){return circuitos},get vida(){return vida}};
})();
