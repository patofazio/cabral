'use strict';
// Los instrumentos comparten el reloj de Web Audio, pero tienen su propia sala y mezcla.
function orquesta(ac,bus,ir){
 const banco={};
 for(const [id,[raiz,raw]] of Object.entries(Muestras)){
  const data=atob(raw),buf=ac.createBuffer(1,data.length/2,22050),v=buf.getChannelData(0);
  for(let i=0;i<v.length;i++)v[i]=((data.charCodeAt(2*i)|data.charCodeAt(2*i+1)<<8)<<16)/2147483648;
  banco[id]={buf,raiz};
 }
 const sala=ac.createConvolver(),wet=ac.createGain();sala.buffer=ir;wet.gain.value=.27;
 sala.connect(wet).connect(bus);
 const canales={};
 for(const [id,pan] of Object.entries({trompeta:.13,corno:-.28,cello:.32,timbal:0,caja:-.16,cuerdas:-.36})){
  const p=ac.createStereoPanner();p.pan.value=pan;p.connect(bus);p.connect(sala);canales[id]=p;
 }
 // Punto de ataque medido en la grabación original, antes de transponer.
 const ataque={trompeta:.045,corno:.042,cello:.098};
 return (id,nota,t,l,v)=>{
  const {buf,raiz}=banco[id],n=ac.createBufferSource(),g=ac.createGain();
  n.buffer=buf;n.playbackRate.value=2**((nota-raiz)/12);
  // Conservamos 8 ms de entrada a cualquier altura, con fundido para evitar clics.
  const rate=n.playbackRate.value,offset=Math.max(0,(ataque[id]||0)-.008*rate);
  const d=Math.min(l,(buf.duration-offset)/rate),a=id==='cuerdas'?.16:.006;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(a,d*.45));
  g.gain.setValueAtTime(v*.87,t+d*.84);g.gain.linearRampToValueAtTime(0,t+d+.045);
  n.connect(g).connect(canales[id]);n.start(t,offset);n.stop(t+d+.05);
 };
}
function climaSonoro(ac,noise,bus){
 const g=ac.createGain();g.gain.value=0;g.connect(bus);
 for(const [hz,vol,pan,hzLento] of [[255,.09,-.34,.12],[490,.043,.47,.19],[4900,.011,.22,.08]]){
  const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain(),p=ac.createStereoPanner();
  s.buffer=noise;s.loop=true;s.playbackRate.value=1+pan*.23;b.type='bandpass';b.frequency.value=hz;b.Q.value=.85;
  const mod=ac.createOscillator(),m=ac.createGain();mod.frequency.value=hzLento;m.gain.value=hz*.45;
  mod.connect(m).connect(b.frequency);mod.start();a.gain.value=vol;p.pan.value=pan;
  s.connect(b).connect(a).connect(p).connect(g);s.start(0,Math.random());
 }
 return (activo,interior)=>g.gain.setTargetAtTime(activo?(interior?.14:1):0,ac.currentTime,activo?.45:.05);
}
