'use strict';
// Descomprimir una sola vez al desbloquear Web Audio. No hay peticiones de red ni decodificación durante el combate.
function grabaciones(ac,out){
 const clips={},series=Array.from({length:8},()=>[]);
 for(const [id,raw] of Object.entries(BancoFx)){
  const data=atob(raw),buf=ac.createBuffer(1,data.length/2,32000),v=buf.getChannelData(0);
  for(let i=0;i<v.length;i++)v[i]=((data.charCodeAt(i*2)|data.charCodeAt(i*2+1)<<8)<<16)/2147483648;
  clips[id]=buf;
  if(id[0]==='s')series[Number(id[1])].push(buf);
 }
 const anterior=series.map(()=>-1);
 function elegir(i){
  const grupo=series[i],prev=anterior[i];
  let j=Math.floor(Math.random()*(grupo.length-(prev<0?0:1)));
  if(prev>=0&&j>=prev)j++;
  anterior[i]=j;return grupo[j];
 }
 function voz(buf,t,vel,nivel,pan,eco,corte=0,limite=Infinity){
  const src=ac.createBufferSource(),g=ac.createGain();
  src.buffer=buf;src.playbackRate.value=vel*(.982+Math.random()*.036);
  const d=Math.min(limite,buf.duration/src.playbackRate.value);
  g.gain.setValueAtTime(nivel,t);g.gain.setValueAtTime(nivel,t+d*.82);g.gain.linearRampToValueAtTime(0,t+d);
  if(corte){
   const filtro=ac.createBiquadFilter();filtro.frequency.value=corte;filtro.Q.value=.45;
   src.connect(filtro).connect(g);
  }else src.connect(g);
  g.connect(out(pan,eco));src.start(t);src.stop(t+d);
 }
 let ultimo=-1,secuencia=0;
 const tono=[1.06,.96,1.1,1,.92,.81],nivel=[.94,1,.75,.86,.81,.96];
 function gun(i,t=ac.currentTime,h=0){ // con el caño caliente el tiro sale más grave y apagado
  secuencia=t-ultimo<.155?Math.min(4,secuencia+1):0;ultimo=t;
  voz(elegir(i),t,tono[i]*(1-.13*h),nivel[i]*(1-.048*secuencia)*(1-.16*h),Math.random()*.07-.035,.17,h>.3?11000-7800*h:0);
 }
 function foe(pan,dist,especial=false,t=ac.currentTime){
  const distancia=Math.max(0,dist);
  voz(elegir(especial?7:6),t,especial?.84:1.05,(especial?.83:.52)/(1+distancia*.043),pan,.45,
   Math.max(2500,10000-distancia*230),especial?.78:.42);
 }
 function reload(paso,i,duracion=1.45,t=ac.currentTime){
  const grupo=[0,0,1,2,1,2][i],buf=clips['r'+grupo+'_'+paso];
  const espacio=duracion*[.42,.32,.18][paso];
  voz(buf,t,Math.max([1.07,.98,1.08,1,.92,.86][i],buf.duration/espacio),.66,[.12,-.07,.06][paso],.08);
 }
 function dry(i,t=ac.currentTime){
  voz(clips.r3_0,t,1.37-i*.09,.65,.08,.05);
 }
 function finCarga(t=ac.currentTime){
  voz(clips.r2_0,t+.092,1.32,.43,.16,.08,0,.17);
 }
 function casquillo(pan,i,t=ac.currentTime){
  voz(clips.r3_0,t,2.15-i*.08,.14,pan,.21,0,.085);
 }
 return {gun,foe,reload,dry,finCarga,casquillo};
}
