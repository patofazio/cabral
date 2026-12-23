// Compara las tres dificultades con un bot que juega siempre igual, con el mismo azar.
// No dice si el juego es divertido: dice si Recluta, Soldado y Heroico se separan de verdad.
// Uso: node herramientas/dificultad.mjs [niveles] [segundos] · por ejemplo 1,3,5 45
import {open} from './cdp.mjs';
const niveles=(process.argv[2]||'1,2,3,4,5,6,7').split(',').map(Number),segundos=Number(process.argv[3]||45);
const b=await open(new URL('../index.html',import.meta.url).href,{w:1280,h:720});
const suma={};
try{
 await b.listo();
 await b.ev(`(()=>{
  SFX.mute(true);window.requestAnimationFrame=()=>0;for(const k in FICHAS)vistos.add(k);
  let s=1;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  window.sembrar=n=>{s=n};
  const herir=wound;window.cuenta={dano:0,caidas:0};
  wound=(n,d)=>{const antes=hp;herir(n,d);cuenta.dano+=antes-hp;if(hp<=0){cuenta.caidas++;hp=maxHp}};
  window.jugar=(nivel,oleada,dificultad,semilla,segundos)=>{
   opciones.dificultad=dificultad;sembrar(semilla);jugarNivel(nivel,oleada);cuenta.dano=cuenta.caidas=0;
   let t=0,perdidas=0,blanco=null,foco=0,bajas0=stat.kills;const dt=1/60;
   while(t<segundos){
    if(cine){cine.t=99;pasoCine(.02);continue}
    if(Misiones.enCine()){Misiones.saltarCine(true);continue}
    if(state!=='play'){if(state==='lost')perdidas++;break}
    if(transition>0)break; // oleada despejada
    // Dispara 2,6 s y se cubre 1,2 s; recarga cubierto. Tarda un cuarto de segundo en cambiar de blanco.
    const fase=t%3.8,cubrir=fase>2.6||reload>0;
    const vivos=foes.filter(f=>!f.dead&&f.pose&&f.h>.4&&f.pose.px>20&&f.pose.px<1580).map(f=>({f,x:f.pose.px,y:f.pose.py}));
    if(!vivos.length)for(const m of Misiones.marcasVisibles?.()||[])vivos.push({f:m,x:m.x,y:m.y});
    let v=vivos.find(o=>o.f===blanco);
    if(!v){v=vivos.sort((a,b)=>Math.abs(a.x-aim.x)-Math.abs(b.x-aim.x))[0];blanco=v?.f;foco=0}
    foco+=dt;
    if(v){aim.x+=(v.x+Math.sin(t*5)*9-aim.x)*Math.min(1,dt*9);aim.y+=(v.y-22+Math.cos(t*4)*12-aim.y)*Math.min(1,dt*9)}
    keys.delete('KeyS');if(cubrir)keys.add('KeyS');
    if(v&&foco>.25&&!cubrir&&ammo>0)keys.add('fire');else keys.delete('fire');
    if(automatica()&&heat>.85)keys.delete('fire');
    if(ammo<=0&&reload<=0)startReload();
    if(nades.some(n=>n.foe&&n.st==='land'&&Math.abs(n.gx-x)<230)&&rollsLeft()&&roll<=0){press('Space');keys.delete('Space')}
    tick(dt);if(Math.round(t*60)%12===0)draw();
    t+=dt;
   }
   keys.clear();const r=[t,cuenta.dano,cuenta.caidas,stat.kills-bajas0,perdidas];inicio();return r;
  };
 })()`);
 for(const nivel of niveles)for(const d of ['recluta','soldado','heroico']){
  const q=[0,0,0,0,0];
  for(const oleada of [1,2,3])for(const semilla of [7,71]){
   const r=await b.ev(`jugar(${nivel},${oleada},'${d}',${semilla*100+nivel*10+oleada},${segundos})`);r.forEach((v,i)=>q[i]+=v);
  }
  suma[nivel+d]=q;const m=q[0]/60;
  console.log('nivel',nivel,d.padEnd(8),'vida perdida/min',(q[1]/m).toFixed(0).padStart(4),' caídas/min',(q[2]/m).toFixed(2),' bajas/min',(q[3]/m).toFixed(1).padStart(5),' misiones perdidas',q[4],'/6');
 }
 const malos=b.logs.filter(l=>/^(EXC|error)/.test(l));if(malos.length)throw Error(malos.join('\n'));
}finally{await b.close()}
