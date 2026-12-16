'use strict';
// Todo el sonido es sintetizado: no hay archivos de audio.
const SFX=(()=>{
 let ac,master,rev,musicBus,sfxBus,noise,muted=false,vol=[.8,1,1],mt=null,nextNote=0,step=380,level=0,fury=false;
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
  musicBus=ac.createGain();musicBus.gain.value=0;musicBus.connect(master);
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
 const freq=n=>440*2**((n-69)/12);
 let brass,enabled=true,wanted=false;
 const beat=60/116/4;
 function horn(note,t,length,volume,drift){
  const osc=ac.createOscillator(),gain=ac.createGain();
  brass??=ac.createPeriodicWave(new Float32Array(9),Float32Array.from([0,1,.56,.36,.28,.13,.095,.065,.032]));
  osc.setPeriodicWave(brass);
  osc.frequency.value=freq(note);osc.detune.value=drift;
  const end=t+length*beat-.018,v=gain.gain;
  v.setValueAtTime(.0001,t);v.linearRampToValueAtTime(volume,t+.016);
  v.exponentialRampToValueAtTime(volume*.64,t+.07);v.linearRampToValueAtTime(volume*.52,end);
  v.exponentialRampToValueAtTime(.0001,end+.06);
  osc.connect(gain).connect(musicBus);osc.start(t);osc.stop(end+.07)
 }
 function tick(){
  if(ac.currentTime>nextNote+.5)nextNote=ac.currentTime+.04;
  while(nextNote<ac.currentTime+.15){
   const at=Math.max(0,nextNote-ac.currentTime),bar=Math.floor(step/8)%melody.length,k=step%8;
   const note=midi[melody[bar][k]],chord=chords[harmony[bar]];
   if(!muted){
    if(note){
     let length=1;
     while(length<16&&melody[Math.floor((step+length)/8)%melody.length][(step+length)%8]==='-')length++;
     horn(note+12,nextNote,length,.25,-3);
     horn(note,nextNote+.009,length,.17,4);
     if(fury||bar>=40)horn(note+19,nextNote,length,.065,1);
    }
    if(k%4===0){
     const bass=freq(chord[0]+(k===4?7:0));
     tn(musicBus,{f:bass,type:'triangle',v:.46,d:.31,at});
     tn(musicBus,{f:108,f2:38,v:.53,d:.16,at});
    }else if(k%4===2){
     for(const n of chord.slice(1))tn(musicBus,{f:freq(n),v:.115,d:.16,type:'triangle',at})
    }
    if(k===4||k===7||((bar%8===7||fury)&&k>3)){
     nz(musicBus,{f:2850,f2:1150,type:'bandpass',v:(k===4?.29:.12)+level*.05,d:.105,at});
    }
    if(!k&&bar%8===0)nz(musicBus,{f:6400,type:'highpass',v:.19,d:.38,at});
   }
   nextNote+=beat;step++;
  }
 }
 function transport(){
  if(!ac)return;
  const active=wanted&&enabled;
  if(active&&!mt){nextNote=ac.currentTime+.04;mt=setInterval(tick,32);tick()}
  if(!active&&mt){clearInterval(mt);mt=null}
  musicBus.gain.setTargetAtTime(active?.36*vol[2]:0,ac.currentTime,.045);
 }
 return{
  resume(){init();ac?.resume();transport()},
  soundtrack(on){enabled=on;transport()},
  mute(m){muted=m;if(master)master.gain.value=m?0:vol[0]},
  volumen(general,efectos,musica){vol=[general,efectos,musica];if(!ac)return;master.gain.value=muted?0:general;sfxBus.gain.value=efectos;transport()},
  gun:on((heavy,compact)=>{const o=out(R(-.06,.06),compact?.26:.3),p=R(.94,1.06);
   if(!compact){
    nz(o,{f:6500*p,f2:700,v:.42,d:.07});nz(o,{f:1500*p,f2:180,v:.62,d:heavy?.15:.11});
    tn(o,{f:(heavy?150:185)*p,f2:42,v:.75,d:heavy?.13:.09});tn(o,{f:1900*p,f2:900,type:'square',v:.045,d:.018,at:.028});return
   }
   // Disparo corto con ataque brillante, grave y dos reflejos desfasados.
   nz(o,{f:6300*p,f2:1300,type:'highpass',v:.32,d:.026,a:.0006});
   nz(o,{f:1950*p,f2:290,type:'bandpass',q:.85,v:.64,d:.12});
   tn(o,{f:235*p,f2:53,type:'triangle',v:.51,d:.093});
   tn(o,{f:108*p,f2:45,v:.35,d:.14,at:.006});
   nz(o,{f:3200*p,f2:1100,type:'bandpass',q:1.8,v:.15,d:.042,at:.045});
   nz(o,{f:970,f2:310,v:.22,d:.19,at:.092});
  }),
  foe:on((pan,dist)=>{const o=out(pan,.5),v=.30/(1+dist*.045),p=R(.9,1.1);nz(o,{f:3600*p,f2:400,v,d:.09});tn(o,{f:230*p,f2:60,v:v*.8,d:.08})}),
  sniper:on(pan=>{const o=out(pan,.9);nz(o,{f:8000,f2:300,v:.6,d:.28});tn(o,{f:300,f2:40,v:.6,d:.2})}),
  boom:on((pan,size=1)=>{const o=out(pan*.7,.8);nz(o,{f:5000,f2:120,v:.8*size,d:.35});nz(o,{f:620,f2:50,v:1.1*size,d:1.1});tn(o,{f:105,f2:24,v:1.2*size,d:.85});
   for(let i=0;i<6;i++)nz(o,{f:R(1500,4500),type:'bandpass',q:4,v:.06,d:.05,at:.3+Math.random()*.7})}),
  hit:on(()=>{const o=out(0);tn(o,{f:950,f2:620,type:'triangle',v:.17,d:.035});nz(o,{f:900,v:.2,d:.04})}),
  head:on(()=>{const o=out(0,.25);tn(o,{f:2350,f2:2250,v:.17,d:.22});tn(o,{f:3530,f2:3480,v:.09,d:.16});nz(o,{f:3200,type:'bandpass',q:2,v:.25,d:.05})}),
  kill:on(n=>{const o=out(0,.15),b=440*Math.pow(2,Math.min(12,n||0)/12);tn(o,{f:b,v:.13,d:.08,type:'triangle'});tn(o,{f:b*1.5,v:.14,d:.15,at:.055,type:'triangle'});nz(o,{f:260,v:.35,d:.12})}),
  armor:on(()=>{const o=out(0,.1);tn(o,{f:R(1500,2100),f2:1200,type:'square',v:.05,d:.05});nz(o,{f:4000,type:'bandpass',q:5,v:.2,d:.05})}),
  impact:on((kind,pan)=>{const o=out(pan,.08);
   if(kind==='metal'){tn(o,{f:R(1200,2600),f2:800,v:.06,d:.11});nz(o,{f:4200,type:'bandpass',q:3,v:.13,d:.05})}
   else if(kind==='madera')nz(o,{f:900,type:'bandpass',q:1.5,v:.3,d:.06});else nz(o,{f:1700,f2:500,v:.14,d:.07})}),
  ricochet:on(pan=>{const o=out(pan,.3);tn(o,{f:R(1800,3200),f2:R(500,900),v:.07,d:.3})}),
  whiz:on(pan=>{const o=out(pan);nz(o,{f:R(2800,4200),f2:900,type:'bandpass',q:3.5,v:.35,d:.14})}),
  hurt:on(()=>{const o=out(0);nz(o,{f:420,v:.75,d:.16});tn(o,{f:120,f2:45,v:.6,d:.2})}),
  pin:on(pan=>{const o=out(pan,.3);tn(o,{f:3100,v:.12,d:.07});tn(o,{f:4200,v:.09,d:.12,at:.05})}),
  clink:on(pan=>{const o=out(pan,.15);tn(o,{f:R(1700,2100),v:.2,d:.09});tn(o,{f:R(2900,3300),v:.12,d:.06});nz(o,{f:700,v:.25,d:.05})}),
  beep:on(u=>{tn(out(0),{f:900+700*u,type:'square',v:.05,d:.045})}),
  toss:on(()=>{nz(out(0),{f:500,f2:1800,type:'bandpass',q:1.2,v:.3,d:.2})}),
  lock:on(u=>{tn(out(0),{f:1200+u*900,v:.06,d:.05})}),
  reload:on(i=>{const o=out(.15,.05);
   if(i===0){nz(o,{f:2600,type:'bandpass',q:2,v:.4,d:.05});tn(o,{f:420,f2:250,v:.15,d:.05,type:'square'})}
   else if(i===1){nz(o,{f:1500,type:'bandpass',q:2,v:.5,d:.07});tn(o,{f:200,f2:120,v:.3,d:.07})}
   else{nz(o,{f:3400,type:'bandpass',q:2,v:.5,d:.04});nz(o,{f:2200,type:'bandpass',q:2,v:.5,d:.06,at:.09})}}),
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
  radio:on(()=>{const o=out(.2,.1);tn(o,{f:1250,type:'square',v:.05,d:.06});tn(o,{f:1650,type:'square',v:.05,d:.09,at:.1});nz(o,{f:1800,type:'bandpass',q:2.5,v:.16,d:.16,at:.22});tn(o,{f:1250,type:'square',v:.04,d:.05,at:.46})}),
  fall:on(pan=>{const o=out(pan,.3);tn(o,{f:1700,f2:420,v:.09,d:.55,a:.05})}),
  empty:on(()=>{nz(out(0),{f:3000,type:'bandpass',q:3,v:.3,d:.03})}),
  roll:on(()=>{const o=out(0);nz(o,{f:700,f2:250,v:.4,d:.35,a:.05});nz(o,{f:300,v:.5,d:.12,at:.3})}),
  cover:on(()=>{nz(out(0),{f:500,f2:200,v:.25,d:.14,a:.02})}),
  step:on((pan,heavy)=>{const o=out(pan,.1);nz(o,{f:heavy?260:900,v:heavy?.5:.05,d:heavy?.16:.05});if(heavy)tn(o,{f:70,f2:30,v:.5,d:.14})}),
  pickup:on(()=>{const o=out(0,.2);[523,659,784,1047].forEach((f,i)=>tn(o,{f,type:'triangle',v:.15,d:.14,at:i*.055}))}),
  reward:on(()=>{const o=out(0,.32);[[523.25,0],[659.25,.09],[783.99,.18],[1046.5,.29],[1318.5,.40]].forEach(([f,at],i)=>tn(o,{f,type:'triangle',v:i===4?.11:.095,d:.28,at}));
   tn(o,{f:261.6,f2:392,type:'sine',v:.13,d:.32});
  }),
  perk:on(()=>{const o=out(0,.4);[392,523,784].forEach((f,i)=>tn(o,{f,type:'triangle',v:.16,d:.3,at:i*.07}))}),
  fury:on(()=>{const o=out(0,.5);tn(o,{f:70,f2:420,type:'sawtooth',v:.25,d:.6});nz(o,{f:300,f2:5000,v:.4,d:.6,a:.2});tn(o,{f:60,f2:30,v:.9,d:.7,at:.5})}),
  wave:on(()=>{const o=out(0,.6);tn(o,{f:110,v:.3,d:1.1,type:'sawtooth'});tn(o,{f:164.8,v:.18,d:1.1,type:'sawtooth'});tn(o,{f:55,f2:40,v:.8,d:1.2})}),
  win:on(()=>{const o=out(0,.5);[[262,0],[330,.14],[392,.28],[523,.42],[659,.42],[784,.42]].forEach(([f,at])=>tn(o,{f,at,type:'triangle',v:.17,d:.7}))}),
  lose:on(()=>{const o=out(0,.6);[220,185,147,110].forEach((f,i)=>tn(o,{f,f2:f*.97,type:'sawtooth',v:.14,d:.5,at:i*.22}))}),
  heart:on(()=>{const o=out(0);tn(o,{f:62,f2:38,v:.7,d:.12});tn(o,{f:55,f2:34,v:.5,d:.14,at:.17})}),
  thunder:on(()=>{const o=out(R(-.6,.6),.8);nz(o,{f:900,f2:60,v:.35,d:1.6,a:.02});nz(o,{f:160,f2:40,v:.6,d:2.6,a:.25})}),
  music(play,lv,fu){
   level=lv||0;fury=!!fu;
   if(wanted===play)return;
   wanted=play;transport();
  }
 };
})();


