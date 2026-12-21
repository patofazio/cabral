// Mini driver de Chrome headless (DevTools Protocol) sin dependencias.
import {spawn} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync,existsSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const CHROME=process.env.CHROME||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].find(existsSync);
if(!CHROME)throw Error('No encontré Chrome. Indicá la ruta en la variable CHROME.');
export async function open(url,{w=1600,h=900}={}){
 const perfil=mkdtempSync(join(tmpdir(),'cabral-'));
 const p=spawn(CHROME,['--headless=new','--remote-debugging-port=0','--user-data-dir='+perfil,
  '--no-first-run','--mute-audio','--autoplay-policy=no-user-gesture-required','--enable-gpu','--use-angle='+(process.env.ANGLE||'d3d11'),'--allow-file-access-from-files',`--window-size=${w},${h}`,'about:blank'],{stdio:'ignore'});
 // Chrome elige un puerto libre para este perfil, incluso con varias pruebas simultáneas.
 let t;for(let i=0;i<120&&!t&&p.exitCode===null;i++){
  await new Promise(r=>setTimeout(r,150));
  try{
   const port=Number(readFileSync(join(perfil,'DevToolsActivePort'),'utf8').split('\n')[0]);
   t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page');
  }catch{}
 }
 if(!t){p.kill();throw Error('Chrome no respondió')}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const wait=new Map(),logs=[];
 ws.onmessage=m=>{const d=JSON.parse(m.data);
  if(d.id){const q=wait.get(d.id);wait.delete(d.id);d.error?q[1](Error(JSON.stringify(d.error))):q[0](d.result)}
  else if(d.method==='Runtime.exceptionThrown')logs.push('EXC '+(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text));
  else if(d.method==='Runtime.consoleAPICalled')logs.push(d.params.type+' '+d.params.args.map(a=>a.value??a.description).join(' '))};
 const send=(method,params={})=>new Promise((a,b)=>{wait.set(++id,[a,b]);ws.send(JSON.stringify({id,method,params}))});
 await send('Runtime.enable');await send('Page.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url});
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
 const shot=async f=>{const r=await send('Page.captureScreenshot',{format:f.endsWith('.jpg')?'jpeg':'png',...(f.endsWith('.jpg')?{quality:88}:{})});writeFileSync(f,Buffer.from(r.data,'base64'))};
  const tecla=async code=>{const key=code.startsWith('Key')?code.slice(3).toLowerCase():code==='Space'?' ':code,vk={Enter:13,Escape:27,Space:32,Tab:9}[code]||key.toUpperCase().charCodeAt(0);
  await send('Input.dispatchKeyEvent',{type:'keyDown',code,key,windowsVirtualKeyCode:vk,...(code==='Enter'?{text:'\r'}:{})});await send('Input.dispatchKeyEvent',{type:'keyUp',code,key,windowsVirtualKeyCode:vk})};
 const clic=async sel=>{const q=await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}),r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return{x,y,ok:e===t||e.contains(t)}})()`);
  if(!q.ok)throw Error('No se puede hacer clic en '+sel+': está tapado o fuera de pantalla');
  for(const type of['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x:q.x,y:q.y,button:'left',clickCount:1})};
 const listo=async()=>{for(let i=0;i<80;i++){if(await ev(`document.body?.dataset.state==='ready'&&!document.querySelector('#action').disabled`))return;await sleep(150)}throw Error('El juego no terminó de cargar: '+logs.join(' | '))};
 const close=async()=>{const fin=new Promise(r=>p.once('exit',r));try{await Promise.race([send('Browser.close'),sleep(1500)])}catch{}ws.close();await Promise.race([fin,sleep(2500)]);p.kill();try{rmSync(perfil,{recursive:true,force:true,maxRetries:5,retryDelay:200})}catch{}};
 return{send,ev,shot,sleep,logs,tecla,clic,listo,close};
}
