'use strict';
/* Todo lo que sobrevive al cerrar el juego: opciones, récords, partida guardada y medallas. */
const VERSION='2.0.0';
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
/* dano: lo que te sacan · puntos: lo que valen las bajas · fichas: cuántos más te tiran a la vez · vivos: cuántos más hay en pie
   reaccion: cuánto tardan en apuntar · punteria: cuánto se les abren los tiros · descanso: cuánto esperan entre ráfagas
   pegada: lo que hacen tus balas · cura: vida que recuperás · defensa: lo que sufre lo que protegés.
   Soldado es la medida del juego: todo en 1. Se compara con herramientas/dificultad.mjs. */
const DIFICULTAD={
 recluta:{name:'RECLUTA',texto:'Enemigos más flojos y con menos puntería.',dano:.5,puntos:.75,fichas:-2,vivos:-1,reaccion:1.45,punteria:1.7,descanso:1.4,pegada:1.35,cura:1.5,defensa:.6},
 soldado:{name:'SOLDADO',texto:'La batalla como fue pensada.',dano:1,puntos:1,fichas:0,vivos:0,reaccion:1,punteria:1,descanso:1,pegada:1,cura:1,defensa:1},
 heroico:{name:'HEROICO',texto:'Pegan más, apuntan antes y aguantan más.',dano:1.4,puntos:1.5,fichas:1,vivos:1,reaccion:.8,punteria:.85,descanso:.85,pegada:.9,cura:1,defensa:1.2}
};
if(!DIFICULTAD[opciones.dificultad])opciones.dificultad='soldado';
const dif=()=>challenge?DIFICULTAD.soldado:DIFICULTAD[opciones.dificultad]; // el desafío 32 es igual para todos
const recordKey=()=>'cabral-record-'+(campaign?'campana':challenge?'desafio32':'balcon')+(challenge||opciones.dificultad==='soldado'?'':'-'+opciones.dificultad);

// El mismo espacio de guardado admite los inicios de nivel de 1.9.2 y 1.9.3.
// Se convierte a v2 recién cuando se continúa una campaña válida.
const PARTIDA='cabral-partida';
const jefeDeNivel=n=>n===7?'jefe':n===3||n===6?'capitan':null;
const cantidadValida=n=>Number.isFinite(n)&&n>=0;
// Dos clases de control: antes de un jefe, o al comienzo de una oleada de misión (la partida del tren).
const NIVELES_CON_MISION=[1,2,3,4,5,6];
function controlValido(c,n){
 const sc=SCENES[routeIds[n-1]],jefe=jefeDeNivel(n),comunes=k=>['soldado','tirador','pesado','granadero','demoledor'].includes(k);
 if(!Array.isArray(c.pendientes)||c.pendientes.length>64)return false;
 const cola=c.pendientes;
 // Los controles anteriores a Beta 2 empiezan directamente con el Capitán.
 const duelo=jefe&&cola[0]===jefe&&cola.slice(1).every(comunes);
 const mision=!!c.mision&&typeof c.mision==='object'&&NIVELES_CON_MISION.includes(n)&&(
  n===1&&cola.every(comunes)||
  n===2&&c.mision.id==='obelisco'&&Array.isArray(c.mision.rotas)&&cola.length>=3&&cola.every(comunes)||
  n===3&&c.mision.id==='avenida'&&cola[3]==='capitan'&&cola.every((k,i)=>i===3||comunes(k))||
  n===4&&c.mision.id==='plaza'&&cola.length>=3&&cola.every(comunes)&&
   (Number.isInteger(c.mision.integridad)&&c.mision.integridad>0&&c.mision.integridad<=100||
    // Controles de la primera Beta 4, con tres puestos.
    Array.isArray(c.mision.linea)&&c.mision.linea.length===3&&c.mision.linea.some(h=>h>0)&&
    c.mision.linea.every(h=>Number.isInteger(h)&&h>=0&&h<=4))||
  n===5&&c.mision.id==='interior'&&cola.length>=3&&cola.every(comunes)||
  n===6&&c.mision.id==='mayo'&&cola[3]==='capitan'&&cola.every((k,i)=>i===3||comunes(k)));
 return (duelo||mision)&&(c.mejorRacha===undefined||Number.isSafeInteger(c.mejorRacha)&&c.mejorRacha>=0)&&
  c.round===roundsPerStage&&
  Array.isArray(c.sacos)&&c.sacos.length===sacos.length&&c.sacos.every(h=>[0,1,2].includes(h))&&
  Array.isArray(c.coberturas)&&c.coberturas.length===sc.covers.length&&c.coberturas.every(cantidadValida)&&
  Array.isArray(c.barriles)&&c.barriles.length===sc.drums.length&&c.barriles.every(cantidadValida)&&
  [c.bombs,c.reserva,c.x,c.golpes,c.base?.puntos,c.base?.bajas,c.total].every(cantidadValida);
}
function partida(){
 const p=store.get(PARTIDA);
 if(!p||![1,2].includes(p.v)||!Number.isInteger(p.wave)||p.wave<1||p.wave>routeIds.length||
    !Object.hasOwn(DIFICULTAD,p.dificultad)||!p.pk||!p.stat||!p.maxHp||
    ![p.points,p.hp,p.maxHp,p.fury,p.air,p.bestCombo].every(cantidadValida))return null;
 if(!PERKS.every(([k])=>p.pk[k]===undefined||Number.isInteger(p.pk[k])&&p.pk[k]>=0&&p.pk[k]<=topeMejora(k)))return null;
 if(!['kills','shots','hits','heads','shot','reintentos'].every(k=>p.stat[k]===undefined||cantidadValida(p.stat[k])))return null;
 if(p.v===1)return {...p,control:null};
 return !p.control||controlValido(p.control,p.wave)?p:null;
}
// Derrotas seguidas en el mismo nivel. Se guardan con la campaña y se olvidan al pasar de nivel.
const DERROTAS_PARA_BAJAR=3;
let derrotas={nivel:0,n:0};
const contarDerrotas=d=>Number.isInteger(d?.nivel)&&Number.isInteger(d?.n)&&d.n>0?{nivel:d.nivel,n:d.n}:{nivel:0,n:0};
function anotarDerrota(){
 if(!campaign||practica||!partida())return;
 derrotas={nivel:wave,n:(derrotas.nivel===wave?derrotas.n:0)+1};
 store.set(PARTIDA,{...store.get(PARTIDA),derrotas});
}
const trabado=p=>{const d=contarDerrotas(p.derrotas);return d.nivel===p.wave&&d.n>DERROTAS_PARA_BAJAR};
function guardarPartida(control=null){
 if(!campaign||practica)return;
 const carga=furyT>0?Math.min(100,fury+100*furyT/furyDuration()):fury;
 store.set(PARTIDA,{v:2,wave,points,hp,maxHp,fury:carga,air,bestCombo,pk,stat,dificultad:opciones.dificultad,control,derrotas});
}
function cargarPartida(reintento){
 const p=partida();if(!p)return null;
 campaign=true;challenge=false;opciones.dificultad=p.dificultad;reset();
 ({wave,points,maxHp,bestCombo,fury,air}=p);
 for(const k in pk)pk[k]=p.pk[k]||0;
 for(const k in stat)stat[k]=p.stat[k]||0;
 if(reintento)stat.reintentos++;
 derrotas=contarDerrotas(p.derrotas);
 hp=Math.max(p.hp,Math.round(maxHp*.6));
 nextWave(p.control);guardarPartida(p.control);return p;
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
 ['desafio','Contra todo','Superá una oleada del modo Desafío.']
];
const ganadas=new Set(store.get('cabral-medallas')||[]);
const avisos=[];
function medalla(id){
 if(practica||ganadas.has(id)||Instruccion.activa())return;
 ganadas.add(id);store.set('cabral-medallas',[...ganadas]);
 avisos.push(MEDALLAS.find(m=>m[0]===id));
}
let mostrandoMedalla=false;
function mostrarAviso(){
 if(state==='play'||mostrandoMedalla||!avisos.length)return;
 const m=avisos.shift(),t=document.querySelector('#toast');mostrandoMedalla=true;
 t.querySelector('b').textContent=m[1];t.classList.add('on');SFX.reward();
 setTimeout(()=>{t.classList.remove('on');setTimeout(()=>{mostrandoMedalla=false;mostrarAviso()},350)},2800);
}
