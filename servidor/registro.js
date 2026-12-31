/* CABRAL · Registro de jugadores y ranking. Es un Worker de Cloudflare: se pega entero en su editor.
   Necesita tres cosas en la configuración del Worker:
   - DB: la base D1 (las tablas se crean solas la primera vez).
   - ORIGENES: la dirección de la web del juego, sin barra final. Si son varias, separadas por comas.
   - CLAVE: una clave larga, guardada como secreto. Abre la página privada con los jugadores.
   Los pasos están en servidor/PASOS.md. Se prueba con: node herramientas/probar-registro.mjs */
const MODOS=['campana','infinito','desafio'],DIFICULTADES=['recluta','soldado','heroico'],FINALES=['gano','perdio','dejo'];
// Un bot invencible que acierta siempre a la cabeza llega a 1,1 millones en la campaña y a 3,3 en la oleada 25 del infinito.
const topePuntos=oleada=>150000+oleada*150000;
const TABLAS=[
 `CREATE TABLE IF NOT EXISTS jugadores(n INTEGER PRIMARY KEY,id TEXT NOT NULL UNIQUE,nombre TEXT NOT NULL,primera INTEGER NOT NULL,ultima INTEGER NOT NULL,visitas INTEGER NOT NULL DEFAULT 0,partidas INTEGER NOT NULL DEFAULT 0)`,
 `CREATE TABLE IF NOT EXISTS partidas(n INTEGER PRIMARY KEY,clave TEXT NOT NULL UNIQUE,jugador INTEGER NOT NULL,modo TEXT NOT NULL,dificultad TEXT NOT NULL,puntos INTEGER NOT NULL,oleada INTEGER NOT NULL,bajas INTEGER NOT NULL,cabezas INTEGER NOT NULL,punteria INTEGER NOT NULL,racha INTEGER NOT NULL,fin TEXT NOT NULL,version TEXT NOT NULL,fecha INTEGER NOT NULL)`,
 `CREATE TABLE IF NOT EXISTS records(jugador INTEGER NOT NULL,modo TEXT NOT NULL,dificultad TEXT NOT NULL,puntos INTEGER NOT NULL,oleada INTEGER NOT NULL,fecha INTEGER NOT NULL,PRIMARY KEY(jugador,modo,dificultad)) WITHOUT ROWID`,
 `CREATE INDEX IF NOT EXISTS records_tabla ON records(modo,dificultad,puntos DESC)`
];

class Rechazo extends Error{constructor(estado,texto){super(texto);this.estado=estado}}
const exigir=(ok,texto,estado=400)=>{if(!ok)throw new Rechazo(estado,texto)};
const entero=(v,min,max)=>{exigir(Number.isSafeInteger(v)&&v>=min&&v<=max,'Dato fuera de rango');return v};
const uno=(v,lista)=>{exigir(lista.includes(v),'Dato desconocido');return v};
const uuid=v=>{exigir(typeof v==='string'&&/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(v),'Identificador inválido');return v};

// ───────── nombres ─────────
// Los cortos se comparan con la palabra entera, para no rechazar a un Ignazio o a un diputado.
const PALABRAS=/^(putas?|putos?|pijas?|vergas?|forr[oa]s?|trol[oa]s?|nazis?|culos?|tetas?)$/,PEDAZOS=/pelotud|mierda|hitler|nigger|fuck|hijodeput|conchadetu|chupapija/;
export function limpiarNombre(v){
 exigir(typeof v==='string','Falta el nombre');
 const nombre=v.normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu,'').replace(/\s+/g,' ').trim();
 exigir([...nombre].length>=2&&[...nombre].length<=16&&/[\p{L}\p{N}]/u.test(nombre),'El nombre tiene que tener entre 2 y 16 letras o números');
 const palabras=nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[013457]/g,d=>({0:'o',1:'i',3:'e',4:'a',5:'s',7:'t'})[d]).split(/[^a-z]+/);
 exigir(!palabras.some(p=>PALABRAS.test(p))&&!PEDAZOS.test(palabras.join('')),'Elegí otro nombre');
 return nombre;
}

// ───────── freno a los envíos en ráfaga ─────────
// Vive en la memoria del Worker: las direcciones IP no se guardan en ningún lado.
const cuentas=new Map();
function frenar(req,tipo,maximo){
 const ahora=Date.now(),k=tipo+(req.headers.get('CF-Connecting-IP')||'');
 if(cuentas.size>5000)cuentas.clear();
 const c=cuentas.get(k);
 if(!c||ahora-c.desde>60000){cuentas.set(k,{desde:ahora,n:1});return}
 exigir(++c.n<=maximo,'Demasiados pedidos. Probá en un minuto.',429);
}

// ───────── base ─────────
let listas=null;
const preparar=db=>listas??=db.batch(TABLAS.map(t=>db.prepare(t))).catch(e=>{listas=null;throw e});
async function anotarJugador(db,id,nombre,visita){
 const ahora=Date.now();
 return (await db.prepare(`INSERT INTO jugadores(id,nombre,primera,ultima,visitas) VALUES(?1,?2,?3,?3,?4)
  ON CONFLICT(id) DO UPDATE SET nombre=excluded.nombre,ultima=excluded.ultima,visitas=visitas+excluded.visitas RETURNING n`)
  .bind(id,nombre,ahora,visita).first()).n;
}
async function puestoDe(db,n,modo,dificultad){
 const mio=await db.prepare('SELECT puntos,oleada FROM records WHERE jugador=? AND modo=? AND dificultad=?').bind(n,modo,dificultad).first();
 if(!mio)return null;
 const {arriba}=await db.prepare('SELECT count(*) AS arriba FROM (SELECT 1 FROM records WHERE modo=? AND dificultad=? AND puntos>? LIMIT 1000)').bind(modo,dificultad,mio.puntos).first();
 return {...mio,puesto:arriba<1000?arriba+1:null}; // más allá del puesto 1000 no se cuenta
}

const acciones={
 // Alguien con nombre abrió el juego, o se cambió el nombre.
 async entrada(db,d){await anotarJugador(db,uuid(d.id),limpiarNombre(d.nombre),d.cambio===true?0:1);return {ok:true}},
 // Terminó una partida. La clave evita que un reintento la anote dos veces.
 async partida(db,d){
  const modo=uno(d.modo,MODOS),dificultad=modo==='desafio'?'soldado':uno(d.dificultad,DIFICULTADES),fin=uno(d.fin,FINALES);
  const oleada=entero(d.oleada,1,modo==='campana'?21:999),puntos=entero(d.puntos,0,topePuntos(oleada)),clave=uuid(d.partida);
  const bajas=entero(d.bajas,0,99999),cabezas=entero(d.cabezas,0,99999),punteria=entero(d.punteria,0,100),racha=entero(d.racha,0,99999);
  const version=typeof d.version==='string'?d.version.replace(/[^\w.-]/g,'').slice(0,16):'';
  const n=await anotarJugador(db,uuid(d.id),limpiarNombre(d.nombre),0),ahora=Date.now();
  await db.batch([
   db.prepare(`INSERT INTO partidas(clave,jugador,modo,dificultad,puntos,oleada,bajas,cabezas,punteria,racha,fin,version,fecha)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(clave) DO NOTHING`).bind(clave,n,modo,dificultad,puntos,oleada,bajas,cabezas,punteria,racha,fin,version,ahora),
   db.prepare('UPDATE jugadores SET partidas=partidas+1 WHERE n=? AND changes()>0').bind(n),
   db.prepare(`INSERT INTO records(jugador,modo,dificultad,puntos,oleada,fecha) SELECT ?1,?2,?3,?4,?5,?6 WHERE ?4>0
    ON CONFLICT(jugador,modo,dificultad) DO UPDATE SET puntos=excluded.puntos,oleada=excluded.oleada,fecha=excluded.fecha WHERE excluded.puntos>records.puntos`).bind(n,modo,dificultad,puntos,oleada,ahora)
  ]);
  return {ok:true,yo:await puestoDe(db,n,modo,dificultad)};
 },
 async ranking(db,d){
  const modo=uno(d.modo,MODOS),dificultad=modo==='desafio'?'soldado':uno(d.dificultad,DIFICULTADES);
  const n=d.id?(await db.prepare('SELECT n FROM jugadores WHERE id=?').bind(uuid(d.id)).first())?.n:undefined;
  const {results}=await db.prepare(`SELECT r.jugador,j.nombre,r.puntos,r.oleada FROM records r JOIN jugadores j ON j.n=r.jugador
   WHERE r.modo=? AND r.dificultad=? ORDER BY r.puntos DESC LIMIT 10`).bind(modo,dificultad).all();
  return {ok:true,mejores:results.map(({jugador,...r})=>({...r,yo:jugador===n})),yo:n?await puestoDe(db,n,modo,dificultad):null};
 },
 // El jugador pide que se borre todo lo suyo.
 async olvidar(db,d){
  const j=await db.prepare('SELECT n FROM jugadores WHERE id=?').bind(uuid(d.id)).first();
  if(j)await borrar(db,j.n);return {ok:true};
 }
};
const borrar=(db,n)=>db.batch(['DELETE FROM records WHERE jugador=?','DELETE FROM partidas WHERE jugador=?','DELETE FROM jugadores WHERE n=?'].map(q=>db.prepare(q).bind(n)));

// ───────── página privada ─────────
async function claveCorrecta(req,env){
 exigir(typeof env.CLAVE==='string'&&env.CLAVE.length>=12,'Falta el secreto CLAVE, de 12 caracteres o más',500);
 const huella=async t=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)));
 const [a,b]=await Promise.all([huella(env.CLAVE),huella((req.headers.get('Authorization')||'').replace(/^Bearer /,''))]);
 let distinto=0;for(let i=0;i<a.length;i++)distinto|=a[i]^b[i];
 exigir(!distinto,'Clave incorrecta',401);
}
async function privado(db,d){
 if(d.accion==='borrar'){await borrar(db,entero(d.jugador,1,Number.MAX_SAFE_INTEGER));return {ok:true}}
 const [totales,jugadores,partidas,records]=await db.batch([
  db.prepare('SELECT count(*) AS jugadores,coalesce(sum(partidas),0) AS partidas,coalesce(sum(visitas),0) AS visitas FROM jugadores'),
  db.prepare('SELECT n,nombre,primera,ultima,visitas,partidas FROM jugadores ORDER BY ultima DESC LIMIT 300'),
  db.prepare('SELECT j.nombre,p.modo,p.dificultad,p.puntos,p.oleada,p.bajas,p.punteria,p.racha,p.fin,p.fecha FROM partidas p JOIN jugadores j ON j.n=p.jugador ORDER BY p.n DESC LIMIT 200'),
  db.prepare('SELECT j.nombre,r.modo,r.dificultad,r.puntos,r.oleada,r.fecha FROM records r JOIN jugadores j ON j.n=r.jugador ORDER BY r.puntos DESC LIMIT 200')
 ]);
 return {ok:true,totales:totales.results[0],jugadores:jugadores.results,partidas:partidas.results,records:records.results};
}

const json=(d,estado=200,extra={})=>new Response(JSON.stringify(d),{status:estado,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}});
async function cuerpo(req){
 const t=await req.text();exigir(t.length<=2000,'Pedido demasiado largo',413);
 let d;try{d=JSON.parse(t)}catch{}
 exigir(d&&typeof d==='object'&&!Array.isArray(d),'Pedido inválido');return d;
}

export default {
 async fetch(req,env){
  const ruta=new URL(req.url).pathname.slice(1),origen=req.headers.get('Origin');
  if(req.method==='GET'&&!ruta)return pagina();
  let cors={};
  try{
   if(ruta==='privado'&&req.method==='POST'){
    frenar(req,'privado',20);await claveCorrecta(req,env);
    const d=await cuerpo(req);await preparar(env.DB);return json(await privado(env.DB,d));
   }
   exigir(Object.hasOwn(acciones,ruta),'No existe',404);
   const permitidos=(env.ORIGENES||'').split(',').map(o=>o.trim().replace(/\/+$/,'')).filter(Boolean);
   exigir(permitidos.includes(origen),'Esta página no está en ORIGENES',403);
   cors={'Access-Control-Allow-Origin':origen,Vary:'Origin'};
   if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...cors,'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Content-Type'}});
   exigir(req.method==='POST','Método no permitido',405);
   frenar(req,'juego',40);
   const d=await cuerpo(req);await preparar(env.DB);
   return json(await acciones[ruta](env.DB,d),200,cors);
  }catch(e){
   if(e instanceof Rechazo)return json({ok:false,error:e.message},e.estado,cors);
   console.error(e);return json({ok:false,error:'El registro no está disponible'},503,cors);
  }
 }
};

function pagina(){
 const nonce=crypto.randomUUID();
 return new Response(`<!doctype html><html lang="es-AR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>CABRAL · Registro</title>
<style nonce="${nonce}">
body{margin:0;background:#081320;color:#f3ead4;font:16px/1.45 system-ui,sans-serif}main{max-width:1100px;margin:auto;padding:24px 16px 60px}
h1{font:italic 34px Impact,'Arial Narrow',sans-serif;margin:0 0 16px}h2{font-size:19px;margin:34px 0 8px;color:#ffc360}[hidden]{display:none!important}
input,button{font:inherit;padding:10px 14px;border:1px solid #79c5d6a1;background:#0b2233;color:inherit;border-radius:4px}button{cursor:pointer}button:hover{color:#ffc360}
form{display:flex;gap:8px;flex-wrap:wrap}.caja{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:15px}td,th{text-align:left;padding:7px 12px 7px 0;border-bottom:1px solid #ffffff1c;white-space:nowrap}th{color:#a9c4d1;font-weight:600}
.num{text-align:right}td button{padding:3px 9px;font-size:14px}#aviso{color:#ff9d7d;min-height:1.5em}
</style><main><h1>CABRAL · Registro</h1>
<form id="entrar"><input id="clave" type="password" placeholder="Clave" aria-label="Clave" autocomplete="current-password" required><button>Entrar</button></form><p id="aviso" role="status"></p>
<div id="datos" hidden><p id="totales"></p><button id="actualizar" type="button">Actualizar</button>
<h2>Quiénes entraron</h2><div class="caja"><table id="jugadores"></table></div>
<h2>Récords</h2><div class="caja"><table id="records"></table></div>
<h2>Últimas partidas</h2><div class="caja"><table id="partidas"></table></div></div></main>
<script nonce="${nonce}">
const $=s=>document.querySelector(s),fecha=t=>new Date(t).toLocaleString('es-AR',{dateStyle:'short',timeStyle:'short'}),num=n=>n.toLocaleString('es-AR');
const MODO={campana:'Campaña',infinito:'Infinito',desafio:'Desafío'},DIF={recluta:'Recluta',soldado:'Soldado',heroico:'Heroico'},FIN={gano:'Ganó',perdio:'Perdió',dejo:'La dejó'};
let clave='';
async function pedir(d){const r=await fetch('privado',{method:'POST',headers:{Authorization:'Bearer '+clave},body:JSON.stringify(d)}),j=await r.json();if(!j.ok)throw Error(j.error);return j}
function tabla(id,columnas,filas){
 const t=$(id),f=(etiqueta,celdas)=>{const tr=document.createElement('tr');celdas.forEach((v,i)=>{const c=document.createElement(etiqueta);if(columnas[i][2])c.className='num';c.append(v);tr.append(c)});return tr};
 t.replaceChildren(f('th',columnas.map(c=>c[0])),...filas.map(x=>f('td',columnas.map(c=>c[1](x)))));
 if(!filas.length)t.append('Todavía no hay nadie.');
}
function boton(j){const b=document.createElement('button');b.type='button';b.textContent='Borrar';
 b.onclick=async()=>{if(!confirm('¿Borrar a '+j.nombre+' con todas sus partidas y récords? No se puede deshacer.'))return;try{await pedir({accion:'borrar',jugador:j.n});await ver()}catch(e){$('#aviso').textContent=e.message}};return b}
async function ver(){
 const d=await pedir({accion:'ver'});$('#entrar').hidden=true;$('#datos').hidden=false;$('#aviso').textContent='';
 $('#totales').textContent=num(d.totales.jugadores)+' jugadores con nombre · '+num(d.totales.visitas)+' visitas · '+num(d.totales.partidas)+' partidas';
 tabla('#jugadores',[['Nombre',j=>j.nombre],['Última vez',j=>fecha(j.ultima)],['Primera vez',j=>fecha(j.primera)],['Visitas',j=>num(j.visitas),1],['Partidas',j=>num(j.partidas),1],['',boton]],d.jugadores);
 tabla('#records',[['Nombre',r=>r.nombre],['Modo',r=>MODO[r.modo]],['Dificultad',r=>DIF[r.dificultad]],['Puntos',r=>num(r.puntos),1],['Oleada',r=>num(r.oleada),1],['Fecha',r=>fecha(r.fecha)]],d.records);
 tabla('#partidas',[['Fecha',p=>fecha(p.fecha)],['Nombre',p=>p.nombre],['Modo',p=>MODO[p.modo]],['Dificultad',p=>DIF[p.dificultad]],['Final',p=>FIN[p.fin]],['Puntos',p=>num(p.puntos),1],['Oleada',p=>num(p.oleada),1],['Bajas',p=>num(p.bajas),1],['Puntería',p=>p.punteria+' %',1]],d.partidas);
}
$('#entrar').onsubmit=async e=>{e.preventDefault();clave=$('#clave').value;try{await ver()}catch(x){$('#aviso').textContent=x.message}};
$('#actualizar').onclick=()=>ver().catch(e=>$('#aviso').textContent=e.message);
</script></html>`,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',
  'Content-Security-Policy':`default-src 'none';style-src 'nonce-${nonce}';script-src 'nonce-${nonce}';connect-src 'self';form-action 'none';frame-ancestors 'none';base-uri 'none'`}});
}
