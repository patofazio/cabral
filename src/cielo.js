'use strict';
/* Cielo vivo: nubes que corren, rayos generados al azar (nunca dos iguales) y relámpagos dentro de las nubes. */
let bolts=[],flashX=800,flashPow=0,cloudT=0;
const cloudTex=(a,b,lo,seed)=>mk(1024,320,g=>{ // ruido periódico en X: se desplaza sin costuras
 const G=Array.from({length:5},()=>Float32Array.from({length:4096},()=>Math.random())),
 nz=(o,x,y,px)=>{const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j),m=(p,q)=>G[o][((q&63)*64+(((p%px)+px)%px))&4095];return lerp(lerp(m(i,j),m(i+1,j),u),lerp(m(i,j+1),m(i+1,j+1),u),v)},
 fb=(x,y)=>nz(0,x*4,y*3,4)*.46+nz(1,x*8,y*6,8)*.27+nz(2,x*16,y*13,16)*.15+nz(3,x*32,y*27,32)*.08+nz(4,x*64,y*54,64)*.04;
 const im=g.createImageData(1024,320);
 for(let y=0;y<320;y++)for(let x=0;x<1024;x++){
  const u=x/1024,v=y/320,n=fb(u,v+seed),up=fb(u,v+seed-.035),al=smooth((n-lo)*4.2),l=clamp(.42+(n-up)*6,0,1),k=(y*1024+x)*4;
  for(let q=0;q<3;q++)im.data[k+q]=lerp(a[q],b[q],l);im.data[k+3]=al*255;
 }
 g.putImageData(im,0,0)});
const CLOUD={fondo:cloudTex([6,9,18],[66,84,116],.40,0),cerca:cloudTex([3,5,11],[44,56,82],.49,5.3)};
const HALO=mk(256,256,g=>{const q=g.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba(170,192,255,.75)');q.addColorStop(.3,'rgba(96,124,220,.38)');q.addColorStop(1,'rgba(40,60,150,0)');g.fillStyle=q;g.fillRect(0,0,256,256)});
const nubeCv=mk(1760,600,()=>{}),nubeG=nubeCv.getContext('2d');
function fractal(x0,y0,x1,y1,dev){ // trazo quebrado por desplazamiento del punto medio
 let p=[[x0,y0],[x1,y1]];
 while(dev>2.2){const q=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],nx=b[1]-a[1],ny=a[0]-b[0],l=Math.hypot(nx,ny)||1,d=rand(-dev,dev);q.push([(a[0]+b[0])/2+nx/l*d,(a[1]+b[1])/2+ny/l*d],b)}p=q;dev*=.52}
 return p;
}
function thunderbolt(){ // lo llama el reloj de la tormenta en game.js
 flashX=sc===SCENES.mayo?pick([rand(540,740),rand(930,1180)]):pick([rand(330,680),rand(970,1330)]);flashPow=1;
 if(!sc.sky||Math.random()<.28)return; // a veces solo se enciende la nube por dentro
 const x1=flashX+rand(-130,130),main=fractal(flashX,-70,x1,rand(260,345),78),parts=[{p:main,w:1}];
 for(let i=0,n=rand(4,8)|0;i<n;i++){const k=(main.length*rand(.15,.8))|0,[a,b]=main[k],s=pick([-1,1]),l=rand(50,170);parts.push({p:fractal(a,b,a+s*l*rand(.5,1),b+l*rand(.5,1),l*.24),w:rand(.3,.55)});
  if(Math.random()<.5){const q=parts.at(-1).p,[c1,d1]=q[(q.length*.6)|0];parts.push({p:fractal(c1,d1,c1+s*l*.4,d1+l*.4,l*.14),w:.22})}}
 bolts.push({parts,life:.62,max:.62,ph:rand(0,9)});
}
function tickSky(dt){cloudT+=dt*(weatherEvent==='RÁFAGAS DEL SUR'?1.8:1);flashPow=Math.max(0,flashPow-dt*1.9);for(const b of bolts)b.life-=dt;bolts=bolts.filter(b=>b.life>0)}
function drawSky(dx){
 if(!sc.sky)return;const g=nubeG;
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,1760,600);
 const layer=(im,v,y,w,h,a,desplazamiento=0)=>{const o=-((cloudT*v-desplazamiento)%w);g.globalAlpha=a;for(let x=o>0?o-w:o;x<1760;x+=w)g.drawImage(im,x,y,w+1,h);g.globalAlpha=1};
 const fl=(window.reducedMotion?.4:1)*flashPow*(.55+.45*Math.sin(flashPow*31));
 const glow=.5+.22*Math.sin(cloudT*1.5)+.15*Math.sin(cloudT*3.17);
 const sky=g.createLinearGradient(0,0,0,565);
 sky.addColorStop(0,'#050a1b');sky.addColorStop(.66,sc.img==='obelisco'?'#583d77':sc.img==='avenida'?'#225063':'#25436a');sky.addColorStop(1,'#997663');
 g.fillStyle=sky;g.fillRect(0,0,1760,600);
 g.globalCompositeOperation='screen';
 g.globalAlpha=.32*glow;g.drawImage(HALO,200+Math.sin(cloudT*.36)*440,-250,1200,840);g.globalAlpha=1;
 g.globalCompositeOperation='source-over';const offset=(cloudT*19)%3900;
 g.globalAlpha=.83;
 for(let j=0;j<4;j++){
  g.save();g.translate(1950*j-offset+(j%2?1950:0),-90+Math.sin(cloudT*.25)*14);
  if(j%2)g.scale(-1,1);g.drawImage(IMG.nubes,0,0,1951,745);g.restore()
 }
 g.globalAlpha=1;
 // El recorte sigue al edificio, las nubes están mucho más lejos.
 const fondoX=Profundidad.activa()&&!window.reducedMotion?camX*(sc.base-sc.hor)/sc.camH*.82:0;
 layer(CLOUD.fondo,15,-30,2100,650,.47,fondoX);
 layer(CLOUD.cerca,30,15,1550,590,.32,fondoX*.8);
 if(fl>.02){ // la nube se enciende desde adentro, alrededor del rayo
  g.globalCompositeOperation='source-atop';const q=g.createRadialGradient(flashX-BX,90,10,flashX-BX,90,620);q.addColorStop(0,'rgba(214,226,255,'+fl*.95+')');q.addColorStop(.35,'rgba(140,168,255,'+fl*.55+')');q.addColorStop(1,'rgba(90,120,220,0)');g.fillStyle=q;g.fillRect(0,0,1760,600);g.globalCompositeOperation='source-over';
 }
 if(fl>.02){g.globalCompositeOperation='lighter';g.globalAlpha=clamp(fl*.8,0,1);g.drawImage(HALO,flashX-BX-620,-330,1240,820);g.globalAlpha=1}
 g.globalCompositeOperation='lighter';g.lineJoin='round';g.lineCap='round';
 for(const b of bolts){
  const u=b.life/b.max,a=clamp(u*1.6,0,1)*(Math.sin(b.life*58+b.ph)>-.45?1:.25);
  for(const s of b.parts){g.beginPath();s.p.forEach(([x,y],i)=>i?g.lineTo(x-BX,y-BY):g.moveTo(x-BX,y-BY));
   for(const[w,col,k]of[[42,'#3550ff',.09],[18,'#5f80ff',.20],[7,'#a9c0ff',.55],[2.8,'#ffffff',1]]){g.globalAlpha=a*k*(.35+.65*s.w);g.lineWidth=Math.max(.7,w*s.w);g.strokeStyle=col;g.stroke()}}
 }
 g.globalAlpha=1;g.globalCompositeOperation='source-over';
 layer(CLOUD.cerca,44,-50,1720,470,.54*(1-.45*clamp(fl,0,1)),fondoX*.67);
 g.globalCompositeOperation='destination-in';g.drawImage(IMG[sc.sky],0,0,BW,560*BH/941);g.globalCompositeOperation='source-over';
 c.drawImage(nubeCv,BX+dx,BY+viewY);
}
