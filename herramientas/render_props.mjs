// Renderiza las coberturas/granadas 3D a PNG con alfa. Uso: node render_props.mjs <carpeta salida> [filtro]
import {open} from './cdp.mjs';import {writeFileSync,mkdirSync} from 'node:fs';import {pathToFileURL} from 'node:url';
const out=process.argv[2],filter=process.argv[3];mkdirSync(out,{recursive:true});
const L=.16,H=.50,J=[]; // pitch calle / balcon
const add=(name,obj,wm,hm,px,yaw)=>{for(const[s,p]of[['l',L],['h',H]])J.push([`${name}_${s}`,{obj,w:Math.round(wm*px),h:Math.round((hm+(s==='h'?.75:.3))*px),px,pitch:p,yaw,ox:wm*px/2,oy:Math.round((s==='h'?.55:.2)*px)}])};
add('barrera',0,2.5,1.1,200,.10);add('cajas',1,2.5,1.3,200,.12);add('tambores',2,2.3,1.5,200,0);add('explosivo',3,.8,.95,240,.3);
add('columna',4,3.5,1.1,200,.06);add('auto',5,4.7,1.45,190,.16);
for(const[i,n]of[[7,'botiquin'],[8,'municion'],[9,'granadas']])J.push([n,{obj:i,w:200,h:170,px:230,pitch:.3,yaw:.35,ox:100,oy:34}]);
for(let i=0;i<12;i++)J.push(['granada_'+i,{obj:6,w:128,h:128,px:70,pitch:.1,spin:i*Math.PI/6,ox:64,oy:60}]);
// F-16: pasada lateral (calle), lateral desde arriba (balcon) y secuencia rasante alejandose
const jet=(n,px,pitch,yaw,spin,w=3.4,h=2.4)=>J.push([n,{obj:10,w:Math.round(w*px),h:Math.round(h*px),px,pitch,yaw,spin,ox:w*px/2,oy:h*px/2}]);
jet('f16_lat',120,-.30,.22,.18,3.4,1.5);jet('f16_lat2',120,-.42,.35,.55,3.4,1.9);jet('f16_alto',150,.62,.20,-.15,3.4,2.2);
for(let i=0;i<8;i++){const u=i/7;jet('f16_r'+i,[330,300,260,220,190,160,140,120][i],-1.30+u*1.02,Math.PI/2,0,2.2,3.0-u*1.3)}
const b=await open(pathToFileURL(new URL('./props.html',import.meta.url).pathname.slice(1)).href,{w:800,h:600});
await b.sleep(400);
try{for(const[n,o]of J){if(filter&&!n.match(filter))continue;const t=Date.now();const u=await b.ev(`render(${JSON.stringify(o)})`);writeFileSync(`${out}/${n}.png`,Buffer.from(u.split(',')[1],'base64'));console.log(n,o.w,o.h,Date.now()-t+'ms')}}
catch(e){console.log(e.message)}finally{console.log(b.logs.join('\n'));await b.close()}
