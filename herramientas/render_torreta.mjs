// Guías 3D de giro exacto, de 0° (de frente) a 90° (perfil). Uso: node herramientas/render_torreta.mjs <carpeta> [helicoptero]
// torreta: 16 vistas cada 6°. helicoptero: 9 vistas cada 11,25°, desde abajo.
import {open} from './cdp.mjs';import {writeFileSync,mkdirSync} from 'node:fs';import {pathToFileURL,fileURLToPath} from 'node:url';
const out=process.argv[2];mkdirSync(out,{recursive:true});
const b=await open(pathToFileURL(fileURLToPath(new URL('./props.html',import.meta.url))).href,{w:800,h:600});
await b.sleep(300);
const heli=process.argv[3]==='helicoptero',n=heli?9:16;
try{for(let i=0;i<n;i++){
 const o=heli?{obj:12,w:917,h:512,px:212,pitch:-.17,spin:i*Math.PI/16,ox:585,oy:236}:{obj:11,w:688,h:384,px:158,pitch:.05,spin:i*Math.PI/30,ox:180,oy:96};
 const u=await b.ev(`render(${JSON.stringify(o)})`);
 writeFileSync(`${out}/t${String(i).padStart(2,'0')}.png`,Buffer.from(u.split(',')[1],'base64'))}
}catch(e){console.log(e.message)}finally{console.log(b.logs.join('\n'));await b.close()}
