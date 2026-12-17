'use strict';
const Foley=(()=>{
 const R=(a,b)=>a+Math.random()*(b-a);
 function bind({ac,out,nz,tn}){
  let lastBlood=-1,bloodN=0;
  const voice=(p,w=.12)=>out(p,w);
  function blood(p=0,big=false){const now=ac.currentTime;if(now-lastBlood<.035&&bloodN>4)return;bloodN=now-lastBlood<.16?bloodN+1:0;lastBlood=now;const o=voice(p,.08),s=big?1:.72;
   nz(o,{f:R(1450,1950),f2:240,type:'lowpass',v:.17*s,d:.105,a:.003});nz(o,{f:R(650,1050),f2:160,type:'bandpass',q:1.1,v:.14*s,d:.13,at:.008});
   tn(o,{f:R(105,155),f2:42,type:'sine',v:.18*s,d:.15,at:.004});nz(o,{f:3000,f2:1100,type:'highpass',v:.055*s,d:.035});
  }
  function hurt(){const o=voice(R(-.1,.1),.1);nz(o,{f:460,f2:115,type:'lowpass',v:.22,d:.2,a:.008});tn(o,{f:105,f2:39,type:'sine',v:.2,d:.2,at:.015});nz(o,{f:950,f2:340,type:'bandpass',q:1.2,v:.09,d:.095,at:.025})}
  return {blood,hurt};
 }
 return {bind};
})();
