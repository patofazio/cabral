// Pasada local con Chrome headless. No mide el hardware de un teléfono ni del visor.
// Se mide el intervalo entre cuadros reales del navegador, con el bucle normal del juego.
import {open} from './cdp.mjs';
const archivo=process.argv.includes('--portatil')?'dist/CABRAL.html':'index.html';
const b=await open(new URL('../'+archivo,import.meta.url).href,{w:1366,h:768});
try{
 await b.listo();
 console.log(archivo,await b.ev("navigator.userAgent+' · Canvas '+canvas.width+'×'+canvas.height"));
 for(const nivel of [3,4,7])for(const primera of [false,true]){
  const m=await b.ev(`(async()=>{
   SFX.mute(true);jugarNivel(${nivel},3);intro=0;fpv=${primera};weatherEvent='TORMENTA ELÉCTRICA';
   queue=[];for(const k in FICHAS)vistos.add(k);let rival={};
   if(wave===4)Organo.entrar(()=>{});else{enlist(wave===7?'jefe':'capitan');terminarCine();rival=boss}spawn=99;
   aim.x=760;aim.y=215;keys.add('fire');
   const muestras=[],siguiente=()=>new Promise(resolve=>requestAnimationFrame(resolve));
   let t0=await siguiente(),prev=t0,proxima=0,explosiones=0;
   while(prev-t0<4100){
    const ahora=await siguiente(),t=ahora-t0;
    if(prev-t0>=600)muestras.push(ahora-prev);
    prev=ahora;
    if(state!=='play'||rival.dead||cine)throw Error('Se interrumpió la escena de prueba');
    hp=maxHp;aim.x=800+Math.sin(t/420)*450;
    if(!ammo)startReload();
    if(t>=proxima){
     boomFx(explosiones%2?2:-2,.5,9,1.1);shake=.45;explosiones++;proxima+=700;
    }
   }
   const disparos=stat.shots;keys.delete('fire');inicio();
   const ms=muestras.sort((a,b)=>a-b),prom=ms.reduce((a,b)=>a+b,0)/ms.length;
   return {fps:Math.round(1000/prom),p95:Math.round(ms[Math.ceil(ms.length*.95)-1]),cuadros:ms.length,disparos,explosiones};
  })()`);
  console.log({3:'Capitán',4:'El Órgano',7:'Comandante'}[nivel],primera?'1ª':'3ª',m);
 }
 const errores=b.logs.filter(l=>/^(EXC|error)/.test(l));
 if(errores.length)throw Error(errores.join('\n'));
}finally{await b.close()}
