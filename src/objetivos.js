'use strict';
// La cola conserva el orden de los refuerzos del capitán. El Comandante
// cierra solo. Ningún enemigo posterior puede adelantarse al encuentro.
const esJefe=k=>k==='capitan'||k==='jefe';
const antesDelJefe=()=>campaign&&round===roundsPerStage&&esJefe(queue[0]);
function entradaSegura(){
 return hp>0&&!muerte&&!shots.length&&!nades.length&&!late.length&&!strike&&
  !bombas.length&&!ondas.length&&!cohetes.length&&!cornisas.length&&
  !drums.some(b=>b.boom!==undefined)&&!alarm?.span&&!Jefes.festeja;
}
function guardarEncuentro(){
 if(practica)return;
 guardarPartida({
  round,mejorRacha:Rachas.mejor,pendientes:[...queue],total:baseOleada.total,base:{...baseOleada},golpes,aliento:!!alientoUsado,
  bombs,reserva,x,fpv:vistaPrevia??fpv,clima:weatherEvent,
  sacos:[...sacos],coberturas:covers.map(v=>Math.max(0,v.hp)),
  barriles:sc.drums.map((_,i)=>drums.find(b=>b.indice===i)?.hp??0),
  decorado:Profundidad.guardar(),mision:Misiones.guardar()
 });
}
function restaurarEncuentro(c){
 // El nivel acaba de reconstruirse. No hay ataques, botín ni proyectiles
 // del intento descartado y no se vuelve a conceder el premio de oleada.
 round=c.round;queue=c.pendientes.slice();golpes=c.golpes;alientoUsado=c.aliento?wave:0;
 baseOleada={bajas:c.base.bajas,puntos:c.base.puntos,total:c.total};
 fpv=!!c.fpv;x=clamp(c.x,minX(),maxX());camera(1);
 bombs=Math.max(1+pk.granadas,c.bombs);reserva=c.reserva;
 weatherEvent=typeof c.clima==='string'?c.clima:'';
 sacos.splice(0,sacos.length,...c.sacos);
 covers.forEach((v,i)=>v.hp=Math.min(v.max,c.coberturas[i]));
 drums=drums.filter(b=>(b.hp=Math.min(3,c.barriles[b.indice]))>0);
 Profundidad.restaurar(c.decorado);Misiones.restaurar(c.mision);
 pedido=null;intro=0;announce=null;botin=-1;
}
function entrarJefe(){
 enlist(queue.shift());
 spawn=Math.max(.29,1.1-(round-1)*.115-wave*.075);
}
function objetivoOleada(quedan){
 if(!campaign)return quedan+(quedan===1?' ENEMIGO':' ENEMIGOS');
 if(Instruccion.activa())return 'INSTRUCCIÓN';
 if(botin>0&&drops.length&&!quedan)return 'TIRALE AL BOTÍN · '+Math.ceil(botin)+' s · '+boton('saltear')+' PARA SEGUIR';
 const mision=Misiones.objetivo(quedan);if(mision)return mision;
 if(boss)return boss.kind==='jefe'?'VENCÉ AL COMANDANTE':'VENCÉ AL CAPITÁN';
 if(!quedan)return transition||botin>=0?'SECTOR DESPEJADO':'RESISTÍ';
 const total=baseOleada.total;
 return 'DESPEJÁ · '+Math.max(0,total-quedan)+'/'+total;
}
