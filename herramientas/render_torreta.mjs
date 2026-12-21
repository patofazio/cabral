// Guía 3D de la torreta: 16 giros exactos de 0° (de frente) a 90° (perfil). Uso: node herramientas/render_torreta.mjs <carpeta>
import {open} from './cdp.mjs';import {writeFileSync,mkdirSync} from 'node:fs';import {pathToFileURL,fileURLToPath} from 'node:url';
const out=process.argv[2];mkdirSync(out,{recursive:true});
const b=await open(pathToFileURL(fileURLToPath(new URL('./props.html',import.meta.url))).href,{w:800,h:600});
await b.sleep(300);
try{for(let i=0;i<16;i++){
 const u=await b.ev(`render({obj:11,w:688,h:384,px:158,pitch:.05,spin:${i*Math.PI/30},ox:180,oy:96})`);
 writeFileSync(`${out}/t${String(i).padStart(2,'0')}.png`,Buffer.from(u.split(',')[1],'base64'))}
}catch(e){console.log(e.message)}finally{console.log(b.logs.join('\n'));await b.close()}
