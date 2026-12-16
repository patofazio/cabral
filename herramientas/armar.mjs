// Junta todo en dist/CABRAL.html: un solo archivo que se abre con doble clic. Uso: npm run build
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
const R=new URL('../',import.meta.url),lee=f=>readFileSync(new URL(f,R),'utf8');
const usados=new Set(),TIPO={webp:'image/webp',png:'image/png'};
const dato=f=>{usados.add(f.slice(7));return 'data:'+TIPO[f.split('.').pop()]+';base64,'+readFileSync(new URL(f,R)).toString('base64')};
const incrustar=t=>t.replace(/(['"])(assets\/[\w.]+)\1/g,(_,q,f)=>q+dato(f)+q);
const version=JSON.parse(lee('package.json')).version;
if(!lee('src/progreso.js').includes(`VERSION='${version}'`))throw Error('La versión de package.json y la de src/progreso.js no coinciden');
let h=lee('index.html');
h=h.replace(/<link rel="stylesheet" href="([\w./]+)">/g,(_,f)=>'<style>\n'+lee(f)+'</style>');
h=h.replace(/<script src="([\w./]+)"><\/script>/g,(_,f)=>'<script>'+incrustar(lee(f)).replaceAll('</script','<\\/script')+'</script>');
h=incrustar(h);
if(/(src|href)="(?!data:|#)/.test(h)||h.includes('assets/'))throw Error('Quedó una referencia a un archivo externo');
const sobran=readdirSync(new URL('assets/',R)).filter(f=>!usados.has(f));
if(sobran.length)console.warn('Aviso: assets sin usar → '+sobran.join(', '));
mkdirSync(new URL('dist/',R),{recursive:true});writeFileSync(new URL('dist/CABRAL.html',R),h);
console.log('dist/CABRAL.html  '+(Buffer.byteLength(h)/1048576).toFixed(1)+' MB  ·  v'+version);
