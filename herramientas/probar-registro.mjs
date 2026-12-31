// Prueba el registro de jugadores de punta a punta, sin Cloudflare: el mismo Worker con una base SQLite en memoria,
// y el juego en Chrome hablándole. Uso: node herramientas/probar-registro.mjs [carpeta para las fotos]
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {open} from './cdp.mjs';
import trabajador,{limpiarNombre} from '../servidor/registro.js';
import puerta from '../_worker.js';
const fotos=process.argv[2],igual=assert.deepEqual;

// D1 es SQLite: alcanza con imitar la parte de su interfaz que usa el Worker.
const sql=new DatabaseSync(':memory:');
const preparada=(q,args=[])=>({
 bind:(...a)=>preparada(q,a),
 todo(){const s=sql.prepare(q);return s.columns().length?{results:s.all(...args)}:(s.run(...args),{results:[]})},
 async all(){return this.todo()},async first(){return this.todo().results[0]??null}
});
const DB={prepare:q=>preparada(q),async batch(l){sql.exec('BEGIN');try{const r=l.map(s=>s.todo());sql.exec('COMMIT');return r}catch(e){sql.exec('ROLLBACK');throw e}}};
const env={DB,CLAVE:'clave-solo-de-prueba'};
let caido=false,ip=1;
// La web completa: los archivos del juego y la puerta /registro, como en Cloudflare.
const web={REGISTRO:{fetch:r=>trabajador.fetch(r,env)},ASSETS:{fetch(r){
 const f=new URL(r.url).pathname.slice(1)||'index.html';
 const tipo={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png'}[f.split('.').pop()]||'application/octet-stream';
 try{return new Response(readFileSync(new URL('../'+f,import.meta.url)),{headers:{'Content-Type':tipo+'; charset=utf-8'}})}catch{return new Response('',{status:404})}
}}};
const servidor=createServer(async(q,s)=>{
 if(caido){s.destroy();return}
 let t='';for await(const c of q)t+=c;
 const r=await puerta.fetch(new Request('http://'+q.headers.host+q.url,{method:q.method,headers:q.headers,...(t?{body:t}:{})}),web);
 s.writeHead(r.status,Object.fromEntries(r.headers));s.end(Buffer.from(await r.arrayBuffer()));
});
await new Promise(r=>servidor.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+servidor.address().port;env.ORIGENES='https://otra.example, '+base+'/';
const pedir=async(ruta,d,h={})=>{const r=await trabajador.fetch(new Request(base+'/'+ruta,{method:'POST',headers:{Origin:base,'CF-Connecting-IP':'ip'+(ip++),...h},body:typeof d==='string'?d:JSON.stringify(d)}),env);return{estado:r.status,...await r.json()}};
const id=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const jugada=(n,puntos,mas={})=>({id:id(n),nombre:'Jugador '+n,partida:crypto.randomUUID(),modo:'campana',dificultad:'soldado',puntos,oleada:3,bajas:9,cabezas:2,punteria:40,racha:5,fin:'perdio',version:'2.1.0',...mas});

let fallas=0;const probar=async(n,f)=>{try{await f();console.log('  ✓ '+n)}catch(e){fallas++;console.log('  ✗ '+n+'\n    '+(e.stack||e).split('\n').slice(0,14).join('\n    '))}};
console.log('\nServidor');
await probar('los nombres se limpian y los insultos no pasan, sin rechazar a Ignazio ni a un diputado',()=>{
 igual(limpiarNombre('  Ñandú   <b>7</b> '),'Ñandú b7b');
 for(const n of['Ignazio','Diputado','Concha','José-Luis','Fisho 77'])igual(limpiarNombre(n),n);
 for(const n of['a','..','12345678901234567','un puto','m13rda'.replace('13','i3'),'',5])assert.throws(()=>limpiarNombre(n),undefined,'pasó '+n);
});
await probar('guarda la partida, conserva el mejor puntaje y dice el puesto',async()=>{
 igual((await pedir('partida',jugada(1,5000))).yo,{puntos:5000,oleada:3,puesto:1});
 igual((await pedir('partida',jugada(2,9000))).yo.puesto,1);
 igual((await pedir('partida',jugada(1,100))).yo,{puntos:5000,oleada:3,puesto:2});
 const r=await pedir('ranking',{id:id(1),modo:'campana',dificultad:'soldado'});
 igual(r.mejores,[{nombre:'Jugador 2',puntos:9000,oleada:3,yo:false},{nombre:'Jugador 1',puntos:5000,oleada:3,yo:true}]);
 assert.ok(!JSON.stringify(r).includes(id(2)),'el ranking muestra identificadores');
});
await probar('un reintento no cuenta dos veces',async()=>{
 const p=jugada(3,700);await pedir('partida',p);await pedir('partida',p);
 igual({...sql.prepare('SELECT partidas FROM jugadores WHERE id=?').get(id(3))},{partidas:1});
});
await probar('rechaza puntajes imposibles, datos rotos y páginas ajenas',async()=>{
 for(const mas of[{puntos:9e6},{puntos:-1},{puntos:1.5},{puntos:'9'},{modo:'otro'},{oleada:22},{fin:'x'},{id:'1'},{partida:"' OR 1"}])igual((await pedir('partida',jugada(4,10,mas))).estado,400,JSON.stringify(mas));
 igual((await pedir('partida','no es json')).estado,400);igual((await pedir('partida','x'.repeat(3000))).estado,413);
 igual((await pedir('partida',jugada(4,10),{Origin:'https://ajena.example'})).estado,403);igual((await pedir('constructor',{})).estado,404);
 igual(sql.prepare('SELECT count(*) AS n FROM jugadores WHERE id=?').get(id(4)).n,0);
});
await probar('frena una ráfaga desde la misma conexión',async()=>{
 let r;for(let i=0;i<41;i++)r=await pedir('ranking',{modo:'campana',dificultad:'soldado'},{'CF-Connecting-IP':'rafaga'});igual(r.estado,429);
});
await probar('la página privada pide la clave, lista y borra',async()=>{
 igual((await pedir('privado',{accion:'ver'})).estado,401);igual((await pedir('privado',{accion:'ver'},{Authorization:'Bearer mala'})).estado,401);
 const con={Authorization:'Bearer '+env.CLAVE},r=await pedir('privado',{accion:'ver'},con);
 igual([r.totales.jugadores,r.totales.partidas,r.partidas.length],[3,4,4]);
 await pedir('privado',{accion:'borrar',jugador:r.jugadores.find(j=>j.nombre==='Jugador 3').n},con);
 igual((await pedir('privado',{accion:'ver'},con)).totales.jugadores,2);
 const sin={...env,CLAVE:'corta'};igual((await trabajador.fetch(new Request(base+'/privado',{method:'POST',headers:{Authorization:'Bearer corta'},body:'{}'}),sin)).status,500);
});

console.log('\nJuego');
const b=await open(base+'/',{w:1366,h:768});
const espera=async(e,que)=>{for(let i=0;i<60;i++){if(await b.ev(e))return;await b.sleep(100)}throw Error('No llegó: '+que+' · '+await b.ev(`JSON.stringify([state,$('#puesto').textContent,$('#panelCuerpo').textContent])`))};
const escribir=async t=>{await b.ev(`$('#nombre').value=''`);await b.send('Input.insertText',{text:t})};
const foto=async n=>{if(fotos){await b.sleep(250);await b.shot(fotos+'/'+n+'.png')}};
const perderCon=n=>b.ev(`points=${n};stat.shots=10;stat.hits=4;stat.kills=7;perder()`);
try{
 await b.listo();
 await probar('sin servicio configurado no hay ranking ni preguntas',async()=>{
  igual(await b.ev(`[$('#ranking').hidden,$('#avisoVisitas').hidden]`),[true,true]);
  await b.clic('#action');igual(await b.ev(`[state,panelAbierto()]`),['parte',false]);await b.ev('inicio();borrarPartida();show("ready")');
 });
 await b.ev(`SFX.mute(true);Registro.conectar('/registro')`);
 await probar('pide el nombre antes de la primera partida y empieza al confirmarlo',async()=>{
  await foto('portada');await b.clic('#action');igual(await b.ev(`[state,panelAbierto(),document.activeElement.id]`),['ready',true,'nombre']);
  await escribir('un puto');await b.tecla('Enter');await espera(`$('#nombreAviso').textContent.startsWith('Elegí otro')`,'el rechazo');
  await foto('nombre');
  await escribir('Mónica NM');igual(await b.ev(`$('#nombre').value`),'Mónica NM');await b.tecla('Enter');await espera(`state==='parte'`,'el comienzo');
  igual(await b.ev(`[panelAbierto(),Registro.jugador.nombre,opciones.mudo]`),[false,'Mónica NM',false]);
 });
 await probar('al perder guarda el puntaje y muestra el puesto',async()=>{
  await b.ev('start()');await perderCon(7000);await espera(`$('#puesto').textContent.startsWith('PUESTO 2')`,'el puesto');await foto('derrota');
  await b.clic('#puesto');await espera(`document.querySelectorAll('#tabla tbody tr').length===3`,'la tabla');
  igual(await b.ev(`$('#tabla .yo th').textContent`),'Mónica NM');await foto('ranking');await b.clic('[data-modo=desafio]');
  await espera(`$('#tabla').textContent.includes('primer puesto')`,'la tabla vacía');igual(await b.ev(`document.querySelectorAll('[data-dificultad]').length`),0);
  await b.tecla('Escape');
 });
 await probar('sin conexión se puede seguir jugando y el puntaje sale después',async()=>{
  caido=true;await b.ev('start()');await perderCon(12000);await espera(`$('#puesto').textContent.startsWith('SIN CONEXIÓN')`,'el aviso');
  igual(await b.ev('Registro.pendientes'),1);await b.ev('start()');igual(await b.ev('state'),'parte');
  caido=false;await b.ev(`inicio();Registro.conectar('/registro')`);await espera('Registro.pendientes===0','el envío');
  igual(sql.prepare('SELECT puntos FROM records r JOIN jugadores j ON j.n=r.jugador WHERE nombre=?').get('Mónica NM').puntos,12000);
 });
 await probar('irse en medio de una partida también queda anotado, y el entrenamiento no',async()=>{
  const n=()=>sql.prepare("SELECT count(*) AS n FROM partidas WHERE fin='dejo'").get().n,todas=()=>sql.prepare('SELECT count(*) AS n FROM partidas').get().n;
  await b.ev(`start();if(state==='parte')start();points=333;pause();inicio()`);for(let i=0;i<40&&!n();i++)await b.sleep(50);igual(n(),1);
  const antes=todas();await b.ev(`jugarNivel(2);points=5000;perder()`);await b.sleep(300);igual(todas(),antes);igual(await b.ev(`$('#puesto').hidden`),true);
  await b.ev(`inicio();start();if(state==='parte')start();points=444`);await b.send('Page.reload');await b.sleep(500);await b.listo();for(let i=0;i<40&&n()<2;i++)await b.sleep(50);igual(n(),2);
 });
 await probar('otra persona en la misma computadora no pisa al anterior, y cada uno puede borrar lo suyo',async()=>{
  await b.ev(`Registro.conectar('/registro')`);await b.clic('#ranking');await b.clic('#cambiarNombre');await b.clic('#otraPersona');await escribir('Beto');await b.tecla('Enter');
  await espera(`$('#cambiarNombre')?.textContent.includes('BETO')`,'el cambio');
  igual(sql.prepare("SELECT count(*) AS n FROM jugadores WHERE nombre IN('Beto','Mónica NM')").get().n,2);
  await b.clic('#olvidar');await b.clic('#olvidar');await espera(`$('#cambiarNombre')?.textContent==='PONER MI NOMBRE'`,'el borrado');
  igual(sql.prepare("SELECT count(*) AS n FROM jugadores WHERE nombre='Beto'").get().n,0);await b.tecla('Escape');
 });
 await probar('Analytics carga solo con permiso y nunca recibe el nombre',async()=>{
  await b.ev(`document.head.append=()=>{};Visitas.empezar('G-PRUEBA')`);await b.sleep(80);await foto('aviso');
  igual(await b.ev(`[$('#avisoVisitas').hidden,typeof gtag]`),[false,'undefined']);await b.clic('#visitasSi');
  await b.ev('start()');const d=await b.ev(`JSON.stringify(dataLayer.map(a=>[...a]))`);
  assert.ok(/partida_(empezada|retomada)/.test(d));assert.ok(!/Mónica|Beto|nombre/.test(d));
 });
 await probar('la página privada muestra quién jugó',async()=>{
  await b.send('Page.navigate',{url:base+'/registro'});await b.sleep(400);await b.ev(`$('#clave').focus()`);await b.send('Input.insertText',{text:env.CLAVE});await b.tecla('Enter');
  await espera0(`document.querySelectorAll('#jugadores tr').length>2`);assert.ok((await b.ev(`$('#jugadores').textContent`)).includes('Mónica NM'));await foto('privada');
 });
 const errores=b.logs.filter(l=>/^(EXC|error)/.test(l));await probar('sin errores en consola',()=>igual(errores,[]));
}catch(e){fallas++;console.log('  ✗ '+e.message)}finally{await b.close();servidor.close()}
async function espera0(e){for(let i=0;i<40;i++){if(await b.ev(e))return;await b.sleep(100)}throw Error('La página privada no cargó: '+await b.ev('document.body.innerText'))}
console.log(fallas?`\n${fallas} falla(s)`:'\nTodo bien.');process.exit(fallas?1:0);
