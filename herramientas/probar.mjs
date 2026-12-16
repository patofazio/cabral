// Juega el juego de verdad en Chrome y comprueba que nada se rompió. Uso: npm test
// Corre dos veces: sobre el código (index.html) y sobre el archivo final (dist/CABRAL.html).
import assert from 'node:assert/strict';
import {open} from './cdp.mjs';
const NIVELES=['constitucion','obelisco','avenida','plaza','interior','mayo','alto'];
const igual=assert.deepEqual;

const pruebas={
 'portada limpia en la primera partida':async b=>{
  igual(await b.ev(`[$('#action').textContent,$('#nueva').hidden,$('#dificultad').hidden,document.title.startsWith('CABRAL')]`),['▶  INICIAR MISIÓN',true,false,true]);
 },
 'los récords viejos se conservan':async b=>{
  await b.ev(`localStorage.setItem('ug4-camp','{"p":4321,"w":9}')`);await b.send('Page.reload');await b.sleep(400);await b.listo();
  igual(await b.ev(`store.get('cabral-record-campana')`),{p:4321,w:9});
 },
 'el parte de misión abre el nivel y Enter lo arranca':async b=>{
  await b.clic('#action');igual(await b.ev(`[state,$('#parteTitulo').textContent]`),['parte','Último tren']);
  await b.tecla('Enter');igual(await b.ev(`[state,fpv]`),['play',false]);
 },
 'cámara, pausa y opciones':async b=>{
  await b.tecla('KeyV');await b.tecla('Escape');igual(await b.ev(`[state,fpv]`),['pause',true]);
  await b.clic('#opcionesPausa');await b.clic('[data-k=movimiento]');
  igual(await b.ev(`[panelAbierto(),reducedMotion,store.get('cabral-opciones').movimiento]`),[true,true,true]);
  await b.tecla('Escape');igual(await b.ev(`[panelAbierto(),state]`),[false,'pause']);
  await b.clic('#action');igual(await b.ev('state'),'play');
 },
 'la cadencia no depende de los cuadros por segundo':async b=>{
  const r=await b.ev(`(()=>{SFX.mute(true);const r=[];for(const fps of[30,50,60,75,90,120,144]){const fila=[];for(const nivel of[0,1]){reset();wave=6;nextWave();show('play');pk.cadencia=nivel;aim.x=700;aim.y=80;keys.add('fire');
   for(let i=0;i<fps*3;i++){hp=100;tick(1/fps)}fila.push(stat.shots)}r.push(fila)}return r})()`);
  for(const par of r)igual(par,[37,44]);
 },
 'campaña completa: 7 niveles, 21 oleadas, premios y final':async b=>{
  const r=await b.ev(`(()=>{
   borrarPartida();inicio();start();const ruta=[],premios=[];
   for(let n=1;n<=7;n++){
    if(state!=='parte'||$('#parteTitulo').textContent!==PARTES[n-1][0])throw Error('Falta el parte del nivel '+n);
    if(n>1&&partida().wave!==n)throw Error('No guardó el nivel '+n);
    start();const tipos=new Set(),vistas=new Set();
    for(let i=0;i<9000&&state==='play';i++){
     if(!vistas.has(round)){vistas.add(round);if(round===1)covers[0].hp=11;else if(covers[0].hp>11)throw Error('Se restauró una cobertura entre oleadas')}
     hp=maxHp;tick(1/30);for(const f of foes)if(!f.dead){tipos.add(f.kind);if(f.age>.65)damage(f,1000,true)}if(i%90===0)draw();
    }
    ruta.push([sc.img,weapon().name,state,[...tipos],[...vistas]]);
    if(state==='prize'){premios.push($('#prizeTitle').textContent);start()}
    if(state==='perk'){choose(0);if(combo||comboT||round!==1)throw Error('Estado heredado')}
   }
   return{ruta,premios,guardada:partida(),medallas:[...ganadas],grado:$('#stats em').textContent,epilogo:$('#epilogo').hidden}})()`);
  igual(r.ruta.map(x=>x[0]),NIVELES);for(const x of r.ruta)igual(x[4],[1,2,3]);
  igual(r.premios,r.ruta.slice(1,6).map(x=>x[1]));
  assert.ok(r.ruta[2][3].includes('capitan')&&r.ruta[5][3].includes('capitan'));assert.ok(r.ruta[6][3].includes('jefe'));
  igual([r.ruta[6][2],r.guardada,r.epilogo],['win',null,false]);
  for(const m of['bautismo','intacto','capitan','comandante','republica','desaque'])assert.ok(r.medallas.includes(m),'falta la medalla '+m);
 },
 'morir vuelve al comienzo del nivel, no de la campaña':async b=>{
  const r=await b.ev(`(()=>{reset();wave=4;points=9000;pk.manos=2;nextWave();guardarPartida();show('play');points=15000;stat.kills=40;wound(9999,0);tick(1/60);
   const perdio=[state,$('#action').textContent];start();return[perdio,state,wave,points,pk.manos,stat.kills,stat.reintentos]})()`);
  igual(r,[['lost','▶  REINTENTAR NIVEL 4'],'parte',4,9000,2,0,1]);
 },
 'la partida sobrevive a cerrar el juego':async b=>{
  await b.send('Page.reload');await b.sleep(400);await b.listo();
  igual(await b.ev(`$('#action').textContent`),'▶  CONTINUAR · NIVEL 4');
  await b.clic('#action');igual(await b.ev(`[state,wave,points,pk.manos,sc.img]`),['parte',4,9000,2,'plaza']);
  await b.ev('inicio()');await b.clic('#nueva');assert.ok(await b.ev('!!partida()'),'borró sin confirmar');
  await b.clic('#nueva');igual(await b.ev(`[partida(),$('#action').textContent]`),[null,'▶  INICIAR MISIÓN']);
 },
 'una partida guardada rota no traba el juego':async b=>{
  for(const mala of['{"v":1,"wave":99}','{{{','{"v":1,"wave":3,"dificultad":"x"}'])igual(await b.ev(`localStorage.setItem('cabral-partida',${JSON.stringify(mala)});partida()`),null);
  await b.ev('borrarPartida();inicio()');
 },
 'la dificultad cambia el daño y separa los récords':async b=>{
  const r=await b.ev(`(()=>{const o=[];for(const d of['recluta','soldado','heroico']){opciones.dificultad=d;reset();show('play');wound(20,0);o.push([100-hp,recordKey()])}opciones.dificultad='soldado';reset();show('ready');return o})()`);
  igual(r,[[12,'cabral-record-campana-recluta'],[20,'cabral-record-campana'],[28,'cabral-record-campana-heroico']]);
 },
 'con mouse la bala va a la mira; con táctil ayuda':async b=>{
  const r=await b.ev(`(()=>{reset();show('play');for(let i=0;i<60;i++)tick(1/30);const f=foes[0];f.st='peek';aim.x=f.pose.hx+30;aim.y=f.pose.hy;
   entrada='teclado';const m=asistir()[0]===aim.x;entrada='tactil';const t=Math.abs(asistir()[0]-aim.x)>3;entrada='teclado';show('ready');return[m,t]})()`);
  igual(r,[true,true]);
 },
 'las medallas de combate se ganan cuando corresponde':async b=>{
  const r=await b.ev(`(()=>{ganadas.clear();reset();show('play');for(let i=0;i<30;i++)tick(1/30);const o=[];
   combo=13;kill(foes[0],false);o.push(ganadas.has('racha'));kill(foes[0],false);o.push(ganadas.has('racha'));
   bajasAire=0;bombardeando=true;for(let i=0;i<4;i++)kill(foes[0],false,{});o.push(ganadas.has('bombardeo'));kill(foes[0],false,{});bombardeando=false;o.push(ganadas.has('bombardeo'));
   inicio();return o})()`);
  igual(r,[false,true,false,true]);
 },
 'los consejos nombran el control que se está usando':async b=>{
  const r=await b.ev(`(()=>{const o=[];for(const e of['teclado','mando','tactil']){entrada=e;reset();presentarParte();o.push($('#parteDato').textContent.split(',')[0])}entrada='teclado';inicio();return o})()`);
  igual(r,['Cubrite con S','Cubrite con LT','Cubrite con CUBRIR']);
 },
 'se juega con mando':async b=>{
  const r=await b.ev(`(()=>{const p={connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   navigator.getGamepads=()=>[p];const pulso=i=>{p.buttons[i].pressed=true;leerMando(.016);p.buttons[i].pressed=false;leerMando(.016)},o=[];
   inicio();pulso(0);o.push(state);pulso(0);o.push(state);
   const x0=x,a0=aim.x;p.axes=[1,0,1,0];for(let i=0;i<20;i++){leerMando(.016);tick(.016)}o.push(x>x0,aim.x>a0);
   p.axes=[0,0,0,0];p.buttons[7]={pressed:true,value:1};leerMando(.016);o.push(keys.has('fire'));p.buttons[7]={pressed:false,value:0};leerMando(.016);o.push(keys.has('fire'),direction());
   pulso(9);o.push(state);pulso(1);o.push(state);navigator.getGamepads=()=>[];entrada='teclado';inicio();return o})()`);
  igual(r,['parte','play',true,true,true,false,0,'pause','play']);
 },
 'desafío 32: arranca armado, se pierde y se reinicia':async b=>{
  await b.ev(`show('ready')`);await b.clic('#mode');await b.ev(`$('#mode').click()`);
  if(!await b.ev('challenge'))await b.ev(`while(!challenge)$('#mode').click()`);
  await b.clic('#action');
  const r=await b.ev(`(()=>{const i=[state,wave,hp,Object.values(pk).reduce((a,b)=>a+b),recordKey()];keys.add('KeyS');for(let n=0;n<3600&&state==='play';n++)tick(1/30);return[i,state]})()`);
  igual(r,[['play',32,175,31,'cabral-record-desafio32'],'lost']);
  await b.clic('#action');igual(await b.ev(`[state,wave,hp]`),['play',32,175]);await b.ev(`while(!campaign)$('#mode').click()`);
 },
 'ningún menú se sale de la pantalla':async b=>{
  for(const [w,h] of[[1366,768],[1920,1080],[2560,1080],[1024,768],[844,390]]){
   await b.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
   const mal=await b.ev(`(()=>{const mal=[],ver=n=>{const m=$('main').getBoundingClientRect();for(const e of document.querySelectorAll((panelAbierto()?'#panelCerrar':'section button,#parte,#stats,#epilogo'))){if(!e.offsetParent)continue;const r=e.getBoundingClientRect();if(r.left<m.left-1||r.right>m.right+1||r.top<m.top-1||r.bottom>m.bottom+1)mal.push(n+' '+(e.id||e.textContent))}};
    inicio();ver('inicio');reset();wave=3;nextWave();guardarPartida();inicio();ver('inicio con partida');
    for(let n=1;n<=7;n++){reset();wave=n;nextWave();presentarParte();ver('parte '+n)}
    reset();show('play');show('pause');ver('pausa');presentPrize();ver('premio');offer();ver('mejoras');show('lost');ver('derrota');show('win');ver('final');
    for(const p of['opciones','medallas']){abrirPanel(p);ver(p);cerrarPanel()}borrarPartida();inicio();return mal})()`);
   igual(mal,[],w+'×'+h);
  }
  await b.send('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});
 }
};

let fallas=0;
for(const archivo of['index.html','dist/CABRAL.html']){
 console.log('\n'+archivo);const b=await open(new URL('../'+archivo,import.meta.url).href,{w:1366,h:768});
 try{
  await b.listo();
  for(const[nombre,fn]of Object.entries(pruebas)){
   try{await fn(b);console.log('  ✓ '+nombre)}catch(e){fallas++;console.log('  ✗ '+nombre+'\n    '+e.message.split('\n').slice(0,12).join('\n    '))}
  }
  const errores=b.logs.filter(l=>/^(EXC|error)/.test(l));
  if(errores.length){fallas++;console.log('  ✗ errores en consola:\n    '+[...new Set(errores)].join('\n    '))}else console.log('  ✓ sin errores en consola');
 }catch(e){fallas++;console.log('  ✗ '+e.message)}finally{await b.close()}
}
console.log(fallas?`\n${fallas} falla(s)`:'\nTodo bien.');process.exitCode=fallas?1:0;
