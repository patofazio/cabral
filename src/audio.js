'use strict';
// Efectos grabados, síntesis y partitura con muestras locales.
const SFX=(()=>{
 let murmullo=null;
 let ac,master,rev,musicBus,cede,sfxBus,noise,muted=false,vol=[.8,1,1],mt=null,nextNote=0,step=380,tema="ready",fase=0,foley,banco,tocar,clima;
 const R=(a,b)=>a+Math.random()*(b-a);
 function init(){
  if(ac||!window.AudioContext)return;
  ac=new AudioContext();
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-15;comp.ratio.value=5;comp.attack.value=.002;comp.release.value=.16;
  master=ac.createGain();master.gain.value=muted?0:vol[0];master.connect(comp).connect(ac.destination);
  sfxBus=ac.createGain();sfxBus.gain.value=vol[1];sfxBus.connect(master);
  noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  // reverberación de plaza abierta
  const len=ac.sampleRate*2.1|0,ir=ac.createBuffer(2,len,ac.sampleRate);
  for(let ch=0;ch<2;ch++){
   const d=ir.getChannelData(ch);let lp=0;
   for(let i=0;i<len;i++){
    const t=i/ac.sampleRate;lp+=((Math.random()*2-1)-lp)*(.55-.2*t);d[i]=lp*Math.exp(-t*3.1)*(i<900?i/900:1);
    for(const e of [.083,.137,.211])if(Math.abs(t-e-ch*.011)<.0012)d[i]+=.5*(Math.random()*2-1);
   }
  }
  rev=ac.createConvolver();rev.buffer=ir;const rg=ac.createGain();rg.gain.value=.55;rev.connect(rg).connect(sfxBus);
  musicBus=ac.createGain();musicBus.gain.value=0;cede=ac.createGain();musicBus.connect(cede).connect(master);
  banco=grabaciones(ac,out);
  foley=Foley.bind({ac,out,nz,tn});tocar=orquesta(ac,musicBus,ir);clima=climaSonoro(ac,noise,sfxBus);
 }
 const ready=()=>ac&&!muted&&ac.state==='running';
 function out(pan,wet){
  const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan||0));p.connect(sfxBus);
  if(wet){const g=ac.createGain();g.gain.value=wet;p.connect(g).connect(rev)}return p;
 }
 function nz(o,{f=1000,f2=f,q=.7,type='lowpass',v=.3,d=.2,at=0,a=.001,rate=1}){
  const t=ac.currentTime+at,n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noise;n.playbackRate.value=rate;b.type=type;b.Q.value=q;
  b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);
  n.connect(b).connect(g).connect(o);n.start(t,Math.random());n.stop(t+a+d+.02);
 }
 function tn(o,{f=200,f2=f,type='sine',v=.3,d=.2,at=0,a=.001}){
  const t=ac.currentTime+at,s=ac.createOscillator(),g=ac.createGain();s.type=type;s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(Math.max(18,f2),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);s.connect(g).connect(o);s.start(t);s.stop(t+a+d+.02);
 }
 // Canal de radio: banda angosta y saturada, con estática, clic del botón y voces que no se llegan a entender.
 function canalRadio(pan,vol){
  const salida=out(pan,.05),hp=ac.createBiquadFilter(),lp=ac.createBiquadFilter(),ws=ac.createWaveShaper(),g=ac.createGain();
  hp.type='highpass';hp.frequency.value=430;lp.type='lowpass';lp.frequency.value=2900;g.gain.value=vol;
  ws.curve=Float32Array.from({length:257},(_,i)=>Math.tanh((i/128-1)*3.2));hp.connect(lp).connect(ws).connect(g).connect(salida);
  const t0=ac.currentTime;
  const estatica=(at,d,v)=>{ // ruido que sube y baja a los saltos, como una señal que se pierde
   const n=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();n.buffer=noise;n.loop=true;b.type='bandpass';b.frequency.value=1900;b.Q.value=.5;
   a.gain.setValueAtTime(0,t0+at);for(let t=0;t<d;t+=.022)a.gain.linearRampToValueAtTime(v*(Math.random()<.14?R(1.2,1.9):R(.35,1)),t0+at+t+.011);a.gain.linearRampToValueAtTime(0,t0+at+d);
   b.frequency.setValueAtTime(1500,t0+at);for(let t=.1;t<d;t+=.13)b.frequency.linearRampToValueAtTime(R(1100,2600),t0+at+t);
   n.connect(b).connect(a).connect(hp);n.start(t0+at,Math.random());n.stop(t0+at+d+.02);
   for(let i=0;i<d*16;i++)nz(hp,{f:R(1500,4200),type:'bandpass',q:3,v:R(.2,.6)*v*2,d:.012,at:at+Math.random()*d});
  };
  const clic=(at,f)=>{nz(hp,{f:2600,type:'bandpass',q:1.5,v:.5,d:.03,at});tn(hp,{f,v:.14,d:.06,at:at+.03})};
  const VOCAL=[[740,1250],[480,1900],[310,2200],[490,920],[350,800]];
  const habla=(at,n,f0,v)=>{ // sílabas: cuerda vocal en sierra por dos formantes
   const s=ac.createOscillator(),e=ac.createGain(),paso=.118;s.type='sawtooth';e.gain.setValueAtTime(0,t0+at);
   const fs=[0,1].map(()=>{const b=ac.createBiquadFilter();b.type='bandpass';b.Q.value=7;s.connect(b).connect(e);return b});
   for(let i=0;i<n;i++){
    const t=t0+at+i*paso,vo=VOCAL[Math.random()*5|0],pausa=i>1&&i<n-1&&Math.random()<.16;
    s.frequency.setValueAtTime(f0*R(.9,1.14)*(1-.12*i/n),t);fs.forEach((b,k)=>b.frequency.linearRampToValueAtTime(vo[k],t+.03));
    e.gain.linearRampToValueAtTime(pausa?0:v,t+.028);e.gain.linearRampToValueAtTime(pausa?0:v*.75,t+paso*.6);e.gain.linearRampToValueAtTime(v*.08,t+paso*.96);
    if(!pausa&&Math.random()<.55)nz(hp,{f:R(2200,3600),type:'bandpass',q:1.2,v:.16,d:.035,at:at+i*paso-.012});
   }
   e.gain.linearRampToValueAtTime(0,t0+at+n*paso+.03);e.connect(hp);s.start(t0+at);s.stop(t0+at+n*paso+.05);
  };
  return {hp,estatica,clic,habla};
 }
 const on=fn=>(...a)=>{if(ready())fn(...a)};
 // Marcha de San Lorenzo, C. A. Silva. Trío y respuesta en sol mayor.
 // Referencia melódica: transcripción escolar de C. B. Greppi, pp. 8–10.
 // Cada carácter dura una semicorchea. El guion liga y el punto es silencio.
 const trio=[
  'd-------','--b-c-e-','d-------','b---g---','g-------','--f-g-e-','d-------','c---d---',
  'd-------','--e-d-e-','d---d---','--e-f-g-','a---a---','--e-f-g-','f-e-d---','--..d---',
  'd-------','--b-c-e-','d-------','b---g---','g-------','--f-a-g-','f-------','e---a---',
  'a-------','--x-a-y-','h---h---','--f-g-e-','d-z-e---','--..f---','g-..a-ah','g-ggg-..'
 ];
 const bridge=['a-aaa-f-','d-----b-','d-b-d-f-','a-aaa-..','a-aaa-f-','d-----b-','d-f-a-b-','d-..d---'];
 const melody=[...trio,...bridge,...bridge];
 const harmony='GGGGGGGG GGGGDDDG GGGGGGDD DDGGDDGG'.replaceAll(' ','')+'DDDDDDGG'.repeat(2);
 const midi={b:59,c:60,d:62,e:64,f:66,g:67,a:69,x:68,y:70,h:71,z:61};
 const chords={G:[43,59,62,67],D:[38,57,62,66],E:[40,56,59,64]};
 let enabled=true,wanted=false;
 function marcha(bar,k,t,b){
  const nota=midi[melody[bar][k]],acorde=chords[harmony[bar]],suave=tema==='parte'||tema==='perk';
  if(nota){
   let l=1;
   while(l<16&&melody[Math.floor((step+l)/8)%melody.length][(step+l)%8]==='-')l++;
   if(!suave)tocar('trompeta',nota+12,t,l*b*.97,.46);
   tocar('corno',nota,t,l*b,suave?.68:.42);
  }
  if(!k)tocar('cuerdas',acorde[2]+12,t,8*b,.15);
  if(k%4===0)tocar('cello',acorde[0]+(k?7:0),t,b*3.7,.58);
  if(k%4===2)tocar('cello',acorde[1],t,b*1.7,.27);
  if(!suave){
   if(!k&&bar%2===0)tocar('timbal',43,t,1,.55);
   if(k===4||k===7||bar%8===7&&k>3)tocar('caja',k===4?60:59,t,.26,k===4?.32:.16);
   if(tema==='win'&&!k)tocar('corno',acorde[1],t,b*7,.42);
  }
 }
 function sombra(bar,k,t,b){
  const duelo=tema==='duelo',raiz=[38,38,34,34,36,36,33,33][bar%8];
  if(!k){
   tocar('cuerdas',raiz+24,t,b*8,.26);
   tocar('corno',raiz+12,t,b*6,.37);
   if(duelo)tocar('timbal',raiz,t,1.1,.65);
   else tocar('cello',raiz,t,1.5,.45);
  }
  if(!duelo){
   if(k===4)tocar('corno',[65,64,62,57,60,58,57,52][bar%8],t,b*7,.45);
   return;
  }
  if(k%2===0||fase>=3&&k===7)tocar('cello',raiz+(k===6?7:12),t,b*1.8,k===0?.55:.4);
  if(fase>=2&&(k===4||k===7))tocar('caja',56,t,.23,.23);
  if(fase>=3&&k===3)tocar('trompeta',raiz+31,t,b*3,.24);
 }
 // La marcha al amanecer: lenta, con corno y cuerdas. La trompeta y el timbal entran recién en la segunda vuelta.
 function aurora(bar,k,t,b){
  const nota=midi[melody[bar][k]],acorde=chords[harmony[bar]],plena=step>=64;
  if(nota){
   let l=1;while(l<16&&melody[Math.floor((step+l)/8)%melody.length][(step+l)%8]==='-')l++;
   tocar('corno',nota,t,l*b,.62);if(plena)tocar('trompeta',nota+12,t,l*b*.97,.2);
  }
  if(!k){tocar('cuerdas',acorde[2]+12,t,8*b,.2);tocar('cuerdas',acorde[1]+12,t,8*b,.15);if(plena&&bar%4===0)tocar('timbal',43,t,1.2,.3)}
  if(k%4===0)tocar('cello',acorde[k?1:0],t,b*3.8,.5);
 }
 /* Música de batalla: una sola pieza en re menor que suma y resta instrumentos según la presión.
    0 respiro · 1 tanteo · 2 combate abierto · 3 jefe u objetivo a punto de cerrarse. El cambio entra con el compás.
    Los bronces citan la marcha en menor, para que se la reconozca. */
 let tension=0,pide=0;
 const BAJO=[38,38,34,36,38,41,43,33],TERCERA=[3,3,4,4,3,4,3,4];
 const CITA=['a-------','--f-g-b-','a-------','f---d---','D-------','--h-D-b-','a-------','x---e---'],MENOR={d:62,e:64,f:65,g:67,x:61,a:69,b:70,h:72,D:74};
 function batalla(bar,k,t,b){
  if(!k)tension=pide;
  const n=tension,c=bar%8,raiz=BAJO[c],alto=raiz+TERCERA[c]+24;
  if(!k){
   tocar('cuerdas',alto,t,b*8,n?.17:.22);tocar('cuerdas',raiz+19,t,b*8,.13);
   if(!n)tocar('cello',raiz,t,b*7.5,.36);
   if(n===1&&c%2===0||n>1)tocar('timbal',raiz<36?raiz+12:raiz,t,1,n>2?.6:.42);
  }
  if(n&&(k%2===0||n===3))tocar('cello',raiz+(k===6?7:k===3||k===7?12:0),t,b*(n===3?.95:1.6),k?.34:.5);
  if(n>1){
   if(k===2||k===6)tocar('caja',58,t,.24,.2);
   if(n>2&&(k===3||k===7)||c===7&&k>3)tocar('caja',60,t,.18,.12);
   if(n>2&&k===4)tocar('timbal',raiz<36?raiz+12:raiz,t,.8,.4);
   const nota=MENOR[CITA[c][k]];
   if(nota){let l=1;while(k+l<8&&CITA[c][k+l]==='-')l++;tocar('corno',nota-12,t,l*b*.96,.34);if(n>2)tocar('trompeta',nota,t,l*b*.9,.2)}
  }
 }
 function tick(){
  if(ac.currentTime>nextNote+.15)nextNote=ac.currentTime+.04;
  const bpm=tema==='duelo'?94+fase*13:tema==='lost'?69:tema==='parte'?92:tema==='win'?123:tema==='epilogo'?80:tema==='batalla'?98+tension*7:116,b=15/bpm;
  while(nextNote<ac.currentTime+.15){
   if(!muted)(tema==='batalla'?batalla:tema==='epilogo'?aurora:tema==='duelo'||tema==='lost'?sombra:marcha)(Math.floor(step/8)%melody.length,step%8,nextNote,b);
   nextNote+=b;step++;
  }
 }
 function transport(){
  if(!ac)return;
  const active=wanted&&enabled;
  if(active&&!mt){nextNote=ac.currentTime+.04;mt=setInterval(tick,32);tick()}
  if(!active&&mt){clearInterval(mt);mt=null}
  musicBus.gain.setTargetAtTime(active?(tema==='duelo'?.31:tema==='batalla'?.34:.52)*vol[2]:0,ac.currentTime,.045);
 }
 return{
  resume(){init();ac?.resume();transport()},
  soundtrack(on){enabled=on;transport()},
  mute(m){muted=m;if(master)master.gain.value=m?0:vol[0]},
  volumen(general,efectos,musica){vol=[general,efectos,musica];if(!ac)return;master.gain.value=muted?0:general;sfxBus.gain.value=efectos;transport()},
  gun:on((i,h)=>banco.gun(i,undefined,h)),
  // ── arma caliente ──
  calorAviso:on(()=>{const o=out(.05,.1);for(const at of [0,.11])tn(o,{f:1720,f2:1650,type:'triangle',v:.28,d:.06,at})}),
  siseo:on((h,traba)=>{const o=out(R(-.12,.12),.08);nz(o,{f:R(5200,7600),type:'highpass',v:(traba?.1:.05)*h,d:R(.08,.2),a:.015});if(traba&&Math.random()<.4)tn(o,{f:R(2300,4300),v:.05,d:R(.04,.12)})}),
  recalentar:on(()=>{const o=out(0,.28);tn(o,{f:330,f2:120,type:'square',v:.13,d:.11});tn(o,{f:1480,f2:1380,type:'triangle',v:.2,d:.3});tn(o,{f:2210,f2:2120,v:.1,d:.24});nz(o,{f:900,type:'bandpass',q:1.2,v:.5,d:.07});
   nz(o,{f:3400,f2:6200,type:'highpass',v:.5,d:1.25,a:.07,at:.04});nz(o,{f:2600,f2:900,type:'bandpass',q:.7,v:.32,d:.95,a:.05,at:.05})}),
  trabada:on(i=>{banco.dry(i);const o=out(.05,.1);nz(o,{f:4600,type:'highpass',v:.16,d:.22,a:.02})}),
  armaLista:on(i=>{banco.reload(2,i,1.45);const o=out(.05,.12);tn(o,{f:880,type:'triangle',v:.1,d:.07,at:.16});tn(o,{f:1320,type:'triangle',v:.1,d:.12,at:.23})}),
  foe:on((pan,dist)=>banco.foe(pan,dist)),
  sniper:on(pan=>banco.foe(pan,2,true)),
  vidrio:on((pan,fuerza)=>{const o=out(pan,.33);
   nz(o,{f:6800,f2:2500,type:'bandpass',v:.54*fuerza,d:.21});
   for(let i=0;i<14;i++)tn(o,{f:R(1750,6700),at:.03+R(0,.36),v:R(.022,.066)*fuerza,d:R(.08,.29)});
  }),
  fuga:on(pan=>{
   const o=out(pan,.14);
   nz(o,{f:5700,f2:1950,type:'bandpass',v:.48,a:.025,d:1.7});
   nz(o,{f:960,f2:430,v:.37,a:.16,d:1.85});
   for(let i=0;i<9;i++)nz(o,{f:2600,type:'bandpass',v:.09,d:.19,at:.31+.12*i});
  }),
  corto:on(pan=>{const o=out(pan,.22);
   for(const at of [0,.07,.24]){
    nz(o,{f:6500,f2:900,type:'bandpass',v:.39,d:.14,at});
    tn(o,{f:104,f2:49,type:'sawtooth',v:.08,d:.13,at});
   }
  }),
  tren:on((pan,bocina)=>{const o=out(pan,.48);
   if(bocina)for(const f of [196,247,294,392])tn(o,{f,f2:f*.965,type:'triangle',a:.13,d:1.85,v:.078});
   for(const at of [0,.095]){
    nz(o,{f:1050,f2:126,type:'bandpass',v:.24,d:.3,at});
    tn(o,{f:91,f2:50,v:.079,d:.18,at});
   }
   nz(o,{f:360,f2:156,v:.22,a:.06,d:.77});
  }),
  boom:on((pan,size=1)=>{const o=out(pan*.7,.8);nz(o,{f:5000,f2:120,v:.8*size,d:.35});nz(o,{f:620,f2:50,v:1.1*size,d:1.1});tn(o,{f:105,f2:24,v:1.2*size,d:.85});
   for(let i=0;i<6;i++)nz(o,{f:R(1500,4500),type:'bandpass',q:4,v:.06,d:.05,at:.3+Math.random()*.7})}),
  hit:on(()=>{const o=out(0);tn(o,{f:950,f2:620,type:'triangle',v:.17,d:.035});nz(o,{f:900,v:.2,d:.04})}),
  head:on(()=>{
   const o=out(0,.055);
   // Golpe corto y seco, seguido por el chasquido del metal.
   tn(o,{f:365,f2:98,v:.38,d:.085});
   nz(o,{f:3900,f2:1750,type:'bandpass',q:1.3,v:.62,d:.075});
   tn(o,{f:2270,f2:2110,v:.16,d:.13,at:.015});
   tn(o,{f:3460,f2:3220,v:.07,d:.095,at:.016});
  }),
  kill:on((n,hito)=>{
   const o=out(0,.12),b=392*Math.pow(2,Math.min(19,n-1)/12);
   tn(o,{f:b,v:.14,d:.12,at:.035,type:'triangle'});
   tn(o,{f:b*1.5,v:hito?.19:.1,d:hito?.25:.12,at:.086,type:'triangle'});
   if(!hito||n<5)return;
   // Redoble de caja. Pasa por el bus de efectos aunque la música esté apagada.
   const golpes=n>=15?4:n>=8?3:2;
   for(let i=0;i<golpes;i++){
    const at=.105+.065*i,v=i===golpes-1?1:.55;
    tn(o,{f:235,f2:152,v:.31*v,d:.12,at});
    nz(o,{f:3400,f2:1500,type:'bandpass',q:.8,v:.38*v,d:.15,at});
   }
  }),
  armor:on(()=>{const o=out(0,.1);tn(o,{f:R(1500,2100),f2:1200,type:'square',v:.05,d:.05});nz(o,{f:4000,type:'bandpass',q:5,v:.2,d:.05})}),
  impact:on((kind,pan)=>{const o=out(pan,.08);
   if(kind==='metal'){tn(o,{f:R(1200,2600),f2:800,v:.06,d:.11});nz(o,{f:4200,type:'bandpass',q:3,v:.13,d:.05})}
   else if(kind==='madera')nz(o,{f:900,type:'bandpass',q:1.5,v:.3,d:.06});else nz(o,{f:1700,f2:500,v:.14,d:.07})}),
  ricochet:on(pan=>{const o=out(pan,.3);tn(o,{f:R(1800,3200),f2:R(500,900),v:.07,d:.3})}),
  whiz:on(pan=>{const o=out(pan);nz(o,{f:R(2800,4200),f2:900,type:'bandpass',q:3.5,v:.35,d:.14})}),
  hurt:on(()=>{foley.hurt();const o=out(0);nz(o,{f:420,v:.75,d:.16});tn(o,{f:120,f2:45,v:.6,d:.2})}),
  pin:on(pan=>{const o=out(pan,.3);tn(o,{f:3100,v:.12,d:.07});tn(o,{f:4200,v:.09,d:.12,at:.05})}),
  clink:on(pan=>{const o=out(pan,.15);tn(o,{f:R(1700,2100),v:.2,d:.09});tn(o,{f:R(2900,3300),v:.12,d:.06});nz(o,{f:700,v:.25,d:.05})}),
  beep:on(u=>{tn(out(0),{f:900+700*u,type:'square',v:.05,d:.045})}),
  despeje:on(()=>{const o=out(0,.12);for(const [at,f] of [[0,880],[.085,1320]])tn(o,{f,v:.14,d:.19,at,type:'triangle'})}),
  toss:on(()=>{nz(out(0),{f:500,f2:1800,type:'bandpass',q:1.2,v:.3,d:.2})}),
  lock:on(u=>{tn(out(0),{f:1200+u*900,v:.06,d:.05})}),
  caseDrop:on((p,tier)=>banco.casquillo(p,tier)),
  blood:on((p,big)=>foley.blood(p,big)),
  respiro:on(p=>{const o=out(p,.22);for(const at of [0,.48])nz(o,{f:760,f2:230,type:'bandpass',q:1.7,v:.27,d:.46,a:.09,at})}),
  finCarga:on(()=>banco.finCarga()),
  reload:on((paso,i,d)=>banco.reload(paso,i,d)),
  ready:on(()=>{const o=out(-.2);tn(o,{f:660,type:'triangle',v:.06,d:.07});tn(o,{f:990,type:'triangle',v:.06,d:.1,at:.06})}),
  // turbina: crece, pasa y se aleja (grave, con corrimiento doppler)
  jet:on((type,dir,n)=>{
   const [pk,len,vol]={cruce:[2.5,5.6,.20],rasante:[.55,3.6,.75],alto:[.95,3.2,.5]}[type],t=ac.currentTime,k=n>1?1.2:1;
   const p=ac.createStereoPanner(),g=ac.createGain(),w=ac.createGain();w.gain.value=.5;g.connect(p);p.connect(sfxBus);p.connect(w).connect(rev);
   p.pan.setValueAtTime(type==='rasante'?0:-dir*.9,t);p.pan.linearRampToValueAtTime(dir*(type==='rasante'?.35:.9),t+len);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol*k,t+pk);g.gain.exponentialRampToValueAtTime(vol*.28,t+pk+(len-pk)*.4);g.gain.exponentialRampToValueAtTime(.0001,t+len);
   const layer=(f1,f2,f3,v,q,ty)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;s.loop=true;b.type=ty;b.Q.value=q;a.gain.value=v;
    b.frequency.setValueAtTime(f1,t);b.frequency.exponentialRampToValueAtTime(f2,t+pk);b.frequency.exponentialRampToValueAtTime(f3,t+len);s.playbackRate.setValueAtTime(1.15,t+pk*.8);s.playbackRate.linearRampToValueAtTime(.6,t+pk*1.4+.2);s.connect(b).connect(a).connect(g);s.start(t,Math.random());s.stop(t+len)};
   layer(140,520,70,1.5,.6,'lowpass');layer(260,1150,160,.75,1.1,'bandpass');
   const o=ac.createOscillator(),og=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(95,t);o.frequency.setValueAtTime(95,t+pk*.8);o.frequency.exponentialRampToValueAtTime(48,t+pk*1.5+.3);og.gain.value=.10;o.connect(og).connect(g);o.start(t);o.stop(t+len)}),
  // Dos bocinazos del convoy que cruza la 9 de Julio.
  cruceLibre:on(()=>{
   const o=out(-.16,.38);
   for(const at of [0,.32])for(const f of [311,392]){
    tn(o,{f,f2:f*.985,v:.19,a:.022,d:at?.72:.32,at,type:'triangle'});
    tn(o,{f:f*2,v:.055,d:.36,at,type:'sawtooth'});
   }
   nz(o,{f:205,f2:90,v:.65,d:2.8,a:.24});
  }),
  // ── Último tren: andén, frenos, puertas, altavoces y percusión de la partida ──
  // Bocina a lo lejos, para la viñeta: el mismo acorde, más grave, apagado y con eco.
  bocinaLejana:on(()=>{const o=out(.35,.9),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.connect(o);
   for(const at of [0,.9])for(const f of [196,247,294])tn(lp,{f:f*.98,f2:f*.94,type:'triangle',a:.18,d:1.1,v:.06,at})}),
  // Frenos neumáticos: el resoplido del aire y un chirrido metálico corto.
  frenos:on((pan,fuerza=1)=>{const o=out(pan,.35);nz(o,{f:5200,f2:2600,type:'highpass',v:.28*fuerza,a:.02,d:1.1});nz(o,{f:900,f2:300,v:.18*fuerza,d:.5});
   tn(o,{f:R(1900,2300),f2:R(1500,1700),type:'triangle',v:.05*fuerza,a:.05,d:.6})}),
  // Puertas corredizas que se cierran: aire y golpe de la hoja.
  puertas:on(pan=>{const o=out(pan,.3);nz(o,{f:3200,f2:1600,type:'bandpass',q:.7,v:.2,a:.05,d:.45});nz(o,{f:420,f2:140,v:.45,d:.16,at:.48});tn(o,{f:95,f2:52,v:.32,d:.15,at:.48})}),
  // Altavoces de la estación: tres notas y una voz que no se entiende, rebotando en el hall.
  altavoz:on(()=>{const o=out(-.1,.95),bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1300;bp.Q.value=.9;bp.connect(o);
   [[659,0],[523,.32],[392,.64]].forEach(([f,at])=>tn(bp,{f,type:'triangle',v:.09,d:.6,at}));
   for(let i=0;i<14;i++){const at=1.15+i*.13+R(0,.04);tn(bp,{f:R(160,240),f2:R(140,200),type:'sawtooth',v:R(.025,.045),d:.1,at});nz(bp,{f:R(800,2400),type:'bandpass',q:3,v:.03,d:.08,at})}}),
  // Percusión de la partida: bombo de guerra y caja. El acento marca el compás.
  tambor:on(acento=>{const o=out(0,.25);tn(o,{f:acento?96:84,f2:42,v:acento?.42:.28,d:.32});nz(o,{f:240,f2:90,v:acento?.3:.18,d:.18});if(acento)nz(o,{f:2200,type:'bandpass',q:.8,v:.12,d:.1,at:.01})}),
  // Murmullo de la gente en el andén: un lazo de ruido filtrado que sube y baja con el embarque.
  murmullo(nivel){if(!ready()&&nivel>0)return;if(!ac)return;
   if(!murmullo){const n=ac.createBufferSource(),b=ac.createBiquadFilter(),b2=ac.createBiquadFilter(),g=ac.createGain(),lfo=ac.createOscillator(),lg=ac.createGain();
    n.buffer=noise;n.loop=true;b.type='bandpass';b.frequency.value=650;b.Q.value=.8;b2.type='lowpass';b2.frequency.value=1800;g.gain.value=0;
    lfo.frequency.value=.37;lg.gain.value=180;lfo.connect(lg).connect(b.frequency);n.connect(b).connect(b2).connect(g).connect(out(-.15,.6));n.start();lfo.start();murmullo=g}
   murmullo.gain.setTargetAtTime(Math.max(0,nivel)*.09,ac.currentTime,.4)},
  // Bomba del zapador: dos tonos agudos, distintos del pitido de las granadas.
  bomba:on(u=>{const o=out(0,.15),f=1500+900*u;tn(o,{f,type:'square',v:.07+.05*u,d:.05});tn(o,{f:f*1.26,type:'square',v:.06+.05*u,d:.05,at:.07})}),
  apaga:on(pan=>{const o=out(pan,.2);nz(o,{f:3800,f2:300,type:'bandpass',q:.8,v:.3,d:.6,a:.02});tn(o,{f:900,f2:120,type:'triangle',v:.08,d:.35})}),
  radio:on(()=>{const o=out(.2,.1);tn(o,{f:1250,type:'square',v:.05,d:.06});tn(o,{f:1650,type:'square',v:.05,d:.09,at:.1});nz(o,{f:1800,type:'bandpass',q:2.5,v:.16,d:.16,at:.22});tn(o,{f:1250,type:'square',v:.04,d:.05,at:.46})}),
  fall:on(pan=>{const o=out(pan,.3);tn(o,{f:1700,f2:420,v:.09,d:.55,a:.05})}),
  empty:on(()=>{nz(out(0),{f:3000,type:'bandpass',q:3,v:.3,d:.03})}),
  gatillo:on(i=>banco.dry(i)),
  motor:on((pan,len)=>{const t=ac.currentTime,p=ac.createStereoPanner(),g=ac.createGain(),b=ac.createBiquadFilter();p.pan.setValueAtTime(pan*.9,t);p.pan.linearRampToValueAtTime(-pan*.9,t+len);
   b.type='lowpass';b.frequency.value=420;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.42,t+1.3);g.gain.setValueAtTime(.42,t+len*.7);g.gain.exponentialRampToValueAtTime(.0001,t+len);b.connect(g).connect(p);p.connect(sfxBus);
   for(const[f,v]of[[46,.5],[69.5,.3],[93,.2]]){const s=ac.createOscillator(),a=ac.createGain();s.type='sawtooth';s.frequency.setValueAtTime(f,t);s.frequency.linearRampToValueAtTime(f*1.35,t+1);s.frequency.linearRampToValueAtTime(f*.9,t+len*.35);s.frequency.linearRampToValueAtTime(f*1.4,t+len);a.gain.value=v;s.connect(a).connect(b);s.start(t);s.stop(t+len)}
   const n=ac.createBufferSource(),a=ac.createGain();n.buffer=noise;n.loop=true;n.playbackRate.value=.4;a.gain.value=.5;n.connect(a).connect(b);n.start(t);n.stop(t+len)}),
  agua:on(len=>{const t=ac.currentTime,g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.25);g.gain.setValueAtTime(.3,t+len-.5);g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(sfxBus);
   for(const[f,q,v]of[[2600,.6,.5],[700,.8,.6]]){const n=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();n.buffer=noise;n.loop=true;b.type='bandpass';b.frequency.value=f;b.Q.value=q;a.gain.value=v;n.connect(b).connect(a).connect(g);n.start(t,Math.random());n.stop(t+len)}}),
  roll:on(()=>{const o=out(0);nz(o,{f:700,f2:250,v:.4,d:.35,a:.05});nz(o,{f:300,v:.5,d:.12,at:.3})}),
  cover:on(()=>{nz(out(0),{f:500,f2:200,v:.25,d:.14,a:.02})}),
  step:on((pan,heavy)=>{const o=out(pan,.1);nz(o,{f:heavy?260:900,v:heavy?.5:.05,d:heavy?.16:.05});if(heavy)tn(o,{f:70,f2:30,v:.5,d:.14})}),
  pickup:on(()=>{const o=out(0,.2);[523,659,784,1047].forEach((f,i)=>tn(o,{f,type:'triangle',v:.15,d:.14,at:i*.055}))}),
  reward:on(()=>{const o=out(0,.32);[[523.25,0],[659.25,.09],[783.99,.18],[1046.5,.29],[1318.5,.40]].forEach(([f,at],i)=>tn(o,{f,type:'triangle',v:i===4?.11:.095,d:.28,at}));
   tn(o,{f:261.6,f2:392,type:'sine',v:.13,d:.32});
  }),
  perk:on(()=>{const o=out(0,.4);[392,523,784].forEach((f,i)=>tn(o,{f,type:'triangle',v:.16,d:.3,at:i*.07}))}),
  // ── furia ──
  fury:on(()=>{const o=out(0,.5);tn(o,{f:60,f2:30,v:.95,d:.8});nz(o,{f:240,f2:5200,v:.42,d:.5,a:.16});nz(o,{f:1400,f2:140,v:.6,d:.9,at:.2});
   for(const [f,v] of [[82,.2],[123.5,.15],[164.8,.1]])tn(o,{f:f*.6,f2:f*1.9,type:'sawtooth',v,d:.75,a:.06});
   for(let i=0;i<9;i++)nz(o,{f:R(2500,6500),type:'bandpass',q:5,v:R(.04,.1),d:.03,at:.25+Math.random()*.9})}),
  latido:on(u=>{const o=out(0,.08);tn(o,{f:68,f2:34,v:.5,d:.15});tn(o,{f:58,f2:31,v:.4,d:.17,at:.15});nz(o,{f:R(380,520),f2:170,v:.1+.06*u,d:.42,a:.12});
   for(let i=0;i<4;i++)nz(o,{f:R(2600,6000),type:'bandpass',q:6,v:R(.02,.05),d:.02,at:Math.random()*.45})}),
  furiaFin:on(()=>{const o=out(0,.3);nz(o,{f:5200,f2:380,type:'bandpass',q:.9,v:.34,d:.95,a:.04});tn(o,{f:210,f2:48,type:'triangle',v:.2,d:.75})}),
  incendio:on(p=>{const o=out(p,.2);nz(o,{f:420,f2:1500,type:'bandpass',q:.8,v:.6,d:.5,a:.05})}),
  // ── radio ──
  // Entra un mensaje: chasquido, golpe de estática y una voz lejana. Suena a la izquierda, donde está la tarjeta.
  // La Legión se cuela en la frecuencia: más grave y con un silbido que barre el dial.
  radioVoz:on((tono=130,legion=false)=>{
   const {hp,estatica,clic,habla}=canalRadio(-.5,.38),t=ac.currentTime;
   cede.gain.cancelScheduledValues(t);cede.gain.setTargetAtTime(.45,t,.04);cede.gain.setTargetAtTime(1,t+1.25,.3); // la música le hace lugar
   clic(0,legion?520:1250);estatica(.03,.4,.6);
   if(legion){tn(hp,{f:2300,f2:380,v:.09,d:.42,at:.04,a:.03});estatica(.43,1.15,.24)}else estatica(.43,1,.12);
   habla(.46,legion?6:5+(Math.random()*3|0),tono,legion?.85:.95);
  }),
  // Suelta el botón: cola corta de estática.
  radioFin:on(()=>{const {estatica,clic}=canalRadio(-.5,.24);estatica(0,.15,.5);clic(.16,820)}),
  radioApoyo:on(sin=>{
   const {hp,estatica,clic,habla}=canalRadio(-.18,.37);
   clic(0,1250);
   if(sin){estatica(.04,1.5,.5);tn(hp,{f:700,f2:1900,v:.05,d:.5,at:.3,a:.1});tn(hp,{f:2100,f2:600,v:.04,d:.5,at:.85,a:.1});clic(1.56,620);return}
   estatica(.04,.3,.42);estatica(.34,.72,.09);habla(.34,6,112,1.5);clic(1.07,1650);estatica(1.12,.18,.45);estatica(1.28,.72,.17);habla(1.3,5,139,1.25);clic(1.97,1100);nz(hp,{f:2400,f2:900,type:'bandpass',q:.7,v:.5,d:.14,at:2});
  }),
  // ── derrumbes ──
  crujido:on(pan=>{const o=out(pan,.45);nz(o,{f:150,f2:60,v:1,d:1.3,a:.35});for(let i=0;i<7;i++){const at=i*.15+Math.random()*.1;nz(o,{f:R(500,1500),f2:R(200,420),type:'bandpass',q:4,v:R(.3,.65),d:R(.03,.1),at});tn(o,{f:R(90,170),f2:R(50,80),type:'triangle',v:.12,d:.09,at})}}),
  // dos notas roncas de alarma, distintas de todo lo demás
  // Golpe de pala del helicóptero. Se llama unas diez veces por segundo.
  helice:on((pan,k=1)=>{const o=out(pan*.8,.12);tn(o,{f:74*k,f2:38,v:.34,d:.07});nz(o,{f:520*k,f2:130,v:.2,d:.075})}),
  alertaDerrumbe:on(()=>{const o=out(0,.2);for(const [at,f] of [[0,740],[.17,520],[.36,740],[.53,520]]){tn(o,{f,f2:f*.97,type:'square',v:.26,d:.13,at,a:.008});tn(o,{f:f/2,type:'sawtooth',v:.28,d:.14,at,a:.008})}}),
  techo:on((pan,u,dentro)=>{const o=out(pan*.6,.35),v=dentro?1:.45;tn(o,{f:115+45*u,f2:42,v:(.5+.3*u)*v,d:.14});nz(o,{f:900+900*u,f2:200,v:(.3+.25*u)*v,d:.09});if(dentro)tn(o,{f:900+500*u,type:'triangle',v:.1,d:.05})}),
  derrumbe:on((pan,k=1)=>{const o=out(pan*.7,.7);tn(o,{f:82,f2:22,v:1.1*k,d:.95});nz(o,{f:1500,f2:70,v:1*k,d:.8});nz(o,{f:300,f2:45,v:.8*k,d:1.9,at:.05,a:.05});
   for(let i=0;i<15;i++){const at=.06+Math.random()*1.25;nz(o,{f:R(350,1900),f2:R(120,400),type:'bandpass',q:2.2,v:R(.08,.34)*k*(1-at*.55),d:R(.03,.1),at})}}),
  roca:on((pan,k=1)=>{const o=out(pan,.25);tn(o,{f:R(95,140),f2:38,v:.42*k,d:.15});nz(o,{f:R(700,1300),f2:170,v:.4*k,d:.13})}),
  // ── capitán y comandante ──
  grito:on(pan=>{const o=out(pan,.3);for(const [at,f,d] of [[0,205,.1],[.13,250,.2]])for(const q of [720,1250])nz(o,{f:q,f2:q*.85,type:'bandpass',q:5,v:.16,d,at,a:.012}),tn(o,{f,f2:f*.86,type:'sawtooth',v:.05,d,at,a:.012})}),
  silbato:on(pan=>{const o=out(pan,.5);for(const [at,d] of [[0,.13],[.19,.42]])for(const f of [2350,2480])tn(o,{f,f2:f*1.03,type:'triangle',v:.17,d,at,a:.012});nz(o,{f:2600,type:'bandpass',q:4,v:.12,d:.5})}),
  propulsor:on(pan=>{const o=out(pan,.45);nz(o,{f:300,f2:3400,type:'bandpass',q:.8,v:.5,d:.5,a:.05});tn(o,{f:70,f2:240,type:'sawtooth',v:.12,d:.42})}),
  aterriza:on((pan,k=1)=>{const o=out(pan*.6,.7);tn(o,{f:120,f2:21,v:1.2*k,d:1});nz(o,{f:2600,f2:90,v:.8*k,d:.5});tn(o,{f:410,f2:150,type:'triangle',v:.16,d:.7})}),
  cohete:on(pan=>{const o=out(pan,.4);nz(o,{f:900,f2:3800,type:'bandpass',q:1.1,v:.36,d:.42,a:.02});tn(o,{f:160,f2:60,v:.3,d:.16})}),
  cargaLaser:on((pan,d)=>{const o=out(pan,.3);for(const f of [220,331])tn(o,{f,f2:f*5,type:'sawtooth',v:.07,d:.06,a:d});nz(o,{f:800,f2:5200,type:'bandpass',q:3,v:.16,d:.06,a:d})}),
  laser:on((desde,d)=>{const t=ac.currentTime,p=ac.createStereoPanner(),g=ac.createGain(),b=ac.createBiquadFilter();p.pan.setValueAtTime(-desde*.8,t);p.pan.linearRampToValueAtTime(desde*.8,t+d);
   b.type='lowpass';b.frequency.value=2600;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.34,t+.05);g.gain.setValueAtTime(.34,t+d-.12);g.gain.exponentialRampToValueAtTime(.0001,t+d);b.connect(g).connect(p);p.connect(sfxBus);
   for(const [f,v] of [[92,.4],[138.6,.28],[371,.12],[744,.07]]){const s=ac.createOscillator(),a=ac.createGain(),m=ac.createOscillator(),mg=ac.createGain();s.type='sawtooth';s.frequency.value=f;m.frequency.value=27;mg.gain.value=f*.035;m.connect(mg).connect(s.frequency);a.gain.value=v;s.connect(a).connect(b);for(const n of [s,m]){n.start(t);n.stop(t+d)}}
   const n=ac.createBufferSource(),a=ac.createGain();n.buffer=noise;n.loop=true;a.gain.value=.22;n.connect(a).connect(b);n.start(t);n.stop(t+d)}),
  escudo:on(pan=>{const o=out(pan,.45);for(const f of [180,271,362])tn(o,{f,f2:f*2,type:'triangle',v:.14,d:.5,a:.1});nz(o,{f:600,f2:4200,type:'bandpass',q:2,v:.2,d:.4,a:.08})}),
  escudoGolpe:on(pan=>{const o=out(pan,.2);tn(o,{f:R(820,1100),f2:420,type:'triangle',v:.11,d:.12});nz(o,{f:5200,type:'bandpass',q:4,v:.1,d:.04})}),
  escudoRoto:on(pan=>{const o=out(pan,.6);tn(o,{f:900,f2:60,type:'sawtooth',v:.22,d:.6});nz(o,{f:6500,f2:700,type:'highpass',v:.4,d:.35});for(let i=0;i<10;i++)tn(o,{f:R(1800,4600),v:.05,d:R(.08,.3),at:Math.random()*.35})}),
  pulso:on(p=>{const o=out(p,.38);for(const at of [0,.24,.48]){
   tn(o,{f:195+at*500,f2:430+at*500,v:.22,d:.23,type:'triangle',at});
   nz(o,{f:1100,f2:3200,type:'bandpass',v:.12,d:.11,at});
  }}),
  reactor:on(p=>{
   const o=out(p,.56);
   tn(o,{f:165,f2:32,d:.52,v:.6});nz(o,{f:2400,f2:160,v:.46,d:.42});
   for(const f of [62,93])tn(o,{type:'triangle',f,f2:f*3.5,v:.19,at:.4,a:1.09,d:.12});
   nz(o,{type:'bandpass',f:310,f2:3600,at:.4,a:1.12,d:.14,v:.29});
  }),
  entrada:on(()=>{const o=out(0,.67);tn(o,{f:144,f2:38,v:.6,d:1.36});nz(o,{f:1850,f2:90,v:.47,d:1.6});for(const at of [.12,.35,.6])tn(o,{f:375,f2:145,v:.15,d:.3,type:'triangle',at})}),
  wave:on(()=>{const o=out(0,.6);tn(o,{f:110,v:.3,d:1.1,type:'sawtooth'});tn(o,{f:164.8,v:.18,d:1.1,type:'sawtooth'});tn(o,{f:55,f2:40,v:.8,d:1.2})}),
  // ── jefes y objetivos ──
  fase:on(()=>{const o=out(0,.5);tn(o,{f:98,f2:49,type:'sawtooth',v:.3,d:.55});tn(o,{f:147,f2:73,type:'sawtooth',v:.18,d:.5,at:.05});nz(o,{f:500,f2:2600,type:'bandpass',q:1,v:.3,d:.35,a:.05})}),
  remate:on(()=>{const o=out(0,.8);tn(o,{f:92,f2:19,v:1.3,d:1.6});nz(o,{f:3800,f2:70,v:.8,d:1.1});nz(o,{f:240,f2:40,v:.8,d:2.2,at:.05,a:.04});for(const f of [196,293.7,392])tn(o,{f,f2:f*.99,type:'triangle',v:.11,d:1.3,at:.3,a:.05})}),
  sello:on(()=>{const o=out(0,.35);tn(o,{f:130,f2:38,v:1,d:.22});nz(o,{f:1700,f2:200,v:.6,d:.12});nz(o,{f:4200,type:'bandpass',q:2,v:.16,d:.05,at:.01})}),
  hito:on(()=>{const o=out(0,.3);[[587,0],[880,.09]].forEach(([f,at])=>tn(o,{f,type:'triangle',v:.13,d:.2,at}))}),
  win:on(()=>{const o=out(0,.5);[[262,0],[330,.14],[392,.28],[523,.42],[659,.42],[784,.42]].forEach(([f,at])=>tn(o,{f,at,type:'triangle',v:.17,d:.7}))}),
  lose:on(()=>{const o=out(0,.6);[220,185,147,110].forEach((f,i)=>tn(o,{f,f2:f*.97,type:'sawtooth',v:.14,d:.5,at:i*.22}))}),
  heart:on(()=>{const o=out(0);tn(o,{f:62,f2:38,v:.7,d:.12});tn(o,{f:55,f2:34,v:.5,d:.14,at:.17})}),
  thunder:on(()=>{const o=out(R(-.6,.6),.8);nz(o,{f:900,f2:60,v:.35,d:1.6,a:.02});nz(o,{f:160,f2:40,v:.6,d:2.6,a:.25})}),
  tension(n){pide=n},get compas(){return tension},
  scene(activo,interior){clima?.(activo,interior)},
  music(play,id,phase){
   if(tema!==id){
    tema=id;step=id==='ready'?380:id==='prize'?32*8:id==='win'?24*8:0;
    if(ac)nextNote=ac.currentTime+.04;
   }
   fase=phase;
   wanted=play;transport()
  }
 };
})();


