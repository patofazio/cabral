'use strict';
/* Todo lo que sobrevive al cerrar el juego: opciones, récords, partida guardada y medallas. */
const VERSION='1.9.2';
let practica=false; // nivel elegido a mano: no toca partida guardada, récords ni medallas
const store={
 get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},
 del(k){try{localStorage.removeItem(k)}catch{}}
};
// Antes de llamarse CABRAL el juego guardaba con otras claves: se traen una sola vez para no perder récords.
for(const [vieja,nueva] of [['ug4-camp','cabral-record-campana'],['ug3-balcon','cabral-record-balcon'],['ug3-desafio32','cabral-record-desafio32']]){
 const v=store.get(vieja);if(v&&!store.get(nueva))store.set(nueva,v);
}

// ───────── opciones ─────────
const opciones=Object.assign({
 general:80,efectos:100,musica:100,mudo:false,
 marcha:store.get('cabral-music')!==false,   // la música en los menús
 combate:false,                              // y también durante el combate
 musicaJefe:false,                           // tema exclusivo del comandante
 movimiento:store.get('ug-reduced-motion')===1||!!window.matchMedia?.('(prefers-reduced-motion:reduce)').matches,
 controles:true,asistencia:true,sangre:true,dificultad:'soldado'
},store.get('cabral-opciones'));
// Respetar la elección hecha durante la prueba de Constitución.
opciones.escenarios25??=opciones.constitucion25??true;
delete opciones.constitucion25;
function aplicarOpciones(){
 store.set('cabral-opciones',opciones);
 window.reducedMotion=opciones.movimiento;
 document.documentElement.classList.toggle('reduced-motion',opciones.movimiento);
 document.body.classList.toggle('sin-controles',!opciones.controles);
 SFX.volumen(opciones.general/100,opciones.efectos/100,opciones.musica/100);
 SFX.mute(opciones.mudo);
}

// ───────── dificultad ─────────
// dano: lo que te sacan · puntos: lo que valen las bajas · fichas: cuántos más te tiran a la vez · reaccion: cuánto tardan en apuntar
const DIFICULTAD={
 recluta:{name:'RECLUTA',dano:.6,puntos:.75,fichas:-1,reaccion:1.35},
 soldado:{name:'SOLDADO',dano:1,puntos:1,fichas:0,reaccion:1},
 heroico:{name:'HEROICO',dano:1.4,puntos:1.5,fichas:1,reaccion:.8}
};
if(!DIFICULTAD[opciones.dificultad])opciones.dificultad='soldado';
const dif=()=>challenge?DIFICULTAD.soldado:DIFICULTAD[opciones.dificultad]; // el desafío 32 es igual para todos
const recordKey=()=>'cabral-record-'+(campaign?'campana':challenge?'desafio32':'balcon')+(challenge||opciones.dificultad==='soldado'?'':'-'+opciones.dificultad);

// ───────── partida guardada: el comienzo de cada nivel de la campaña ─────────
const PARTIDA='cabral-partida';
function partida(){
 const p=store.get(PARTIDA);
 return p&&p.v===1&&p.wave>=1&&p.wave<=routeIds.length&&DIFICULTAD[p.dificultad]&&p.pk&&p.stat?p:null;
}
function guardarPartida(){
 if(campaign&&!practica)store.set(PARTIDA,{v:1,wave,points,hp,maxHp,fury,air,bestCombo,pk,stat,dificultad:opciones.dificultad});
}
function cargarPartida(reintento){
 const p=partida();if(!p)return false;
 campaign=true;challenge=false;opciones.dificultad=p.dificultad;reset();
 ({wave,points,maxHp,bestCombo,fury,air}=p);
 for(const k in pk)pk[k]=p.pk[k]||0;
 Object.assign(stat,p.stat);if(reintento)stat.reintentos++;
 hp=Math.max(p.hp,Math.round(maxHp*.6)); // volver a empezar un nivel casi muerto no es un desafío, es un castigo
 nextWave();guardarPartida();return true;
}
const borrarPartida=()=>{if(!practica)store.del(PARTIDA)};

// ───────── medallas ─────────
const MEDALLAS=[
 ['bautismo','Bautismo de fuego','Asegurá la Estación Constitución.'],
 ['racha','Imparable','Encadená una racha de 15 bajas.'],
 ['masacre','Cuatro de un saque','Cuatro bajas en un segundo.'],
 ['ojo','Ojo de halcón','25 tiros a la cabeza en una partida.'],
 ['intacto','Ni un rasguño','Superá una oleada sin recibir daño.'],
 ['devuelta','Devolución','Devolvé una granada enemiga.'],
 ['aire','Tiro al pichón','Derribá 3 granadas en el aire en una partida.'],
 ['bombardeo','Cielo celeste y blanco','5 bajas con un solo apoyo aéreo.'],
 ['capitan','Sin capitán','Eliminá a un capitán de la Legión.'],
 ['comandante','Jaque mate','Eliminá al Comandante.'],
 ['republica','República defendida','Completá la campaña.'],
 ['desaque','Sin mirar atrás','Completá la campaña sin reintentar.'],
 ['heroico','Soldado heroico','Completá la campaña en dificultad Heroico.'],
 ['balcon','Dueño del balcón','Superá la oleada 10 en modo infinito.'],
 ['desafio','Contra todo','Superá una oleada del Desafío 32.']
];
const ganadas=new Set(store.get('cabral-medallas')||[]);
const avisos=[];
function medalla(id){
 if(practica||ganadas.has(id)||Instruccion.activa())return;
 ganadas.add(id);store.set('cabral-medallas',[...ganadas]);
 avisos.push(MEDALLAS.find(m=>m[0]===id));if(avisos.length===1)mostrarAviso();
}
function mostrarAviso(){
 const m=avisos[0],t=document.querySelector('#toast');if(!m)return;
 t.querySelector('b').textContent=m[1];t.classList.add('on');SFX.reward();
 setTimeout(()=>{t.classList.remove('on');setTimeout(()=>{avisos.shift();mostrarAviso()},350)},2800);
}
