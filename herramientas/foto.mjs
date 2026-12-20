// Saca fotos del juego en un estado dado. Uso: node herramientas/foto.mjs salida.jpg "codigo JS" [más pares]
import {open} from './cdp.mjs';
import {pathToFileURL} from 'node:url';
const args=process.argv.slice(2);
const b=await open(pathToFileURL(process.cwd()+'/index.html').href);
await b.listo();
for(let i=0;i<args.length;i+=2){
 await b.ev(`(async()=>{${args[i+1]}})()`);
 await b.ev('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
 await b.shot(args[i]);console.log(args[i]);
}
console.log(b.logs?.join?.('\n')||'');
await b.close?.();process.exit(0);
