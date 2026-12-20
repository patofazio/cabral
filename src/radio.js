'use strict';
/* La radio de Cabral. Para pedir el apoyo aéreo suelta la mano izquierda del arma, la saca del correaje y habla.
   Se puede seguir moviéndose y tirando. Adentro del Congreso solo hay estática. */
const DEMORA_RADIO=.75; // lo que tarda el pedido antes de que despegue el apoyo
let radio=null; // {t,T,sin}
const RADIO_IMG=mk(190,400,g=>{
 const r=(x,y,w,h,q,f,b,l=2)=>{g.beginPath();g.roundRect(x,y,w,h,q);g.fillStyle=f;g.fill();if(b){g.strokeStyle=b;g.lineWidth=l;g.stroke()}};
 const lado=g.createLinearGradient(38,0,152,0);for(const[k,v]of[[0,'#12160e'],[.1,'#59613f'],[.22,'#3d452d'],[.75,'#2b3120'],[.93,'#171b10'],[1,'#07090a']])lado.addColorStop(k,v);
 const goma=g.createLinearGradient(58,0,78,0);goma.addColorStop(0,'#0a0b0c');goma.addColorStop(.35,'#4a4e50');goma.addColorStop(1,'#08090a');
 r(62,4,11,128,5,goma,'#000');r(57,104,21,34,4,goma,'#000');// antena
 for(const[x,w]of[[96,20],[124,16]]){r(x,118,w,22,4,'#15181a','#000');for(let i=0;i<4;i++){g.fillStyle='#4d5356';g.fillRect(x+2+i*w/4,120,1.5,17)}}
 r(40,134,110,258,12,lado,'#040504',4);g.strokeStyle='#8a9468';g.lineWidth=1.5;g.beginPath();g.moveTo(50,138);g.lineTo(140,138);g.stroke();
 r(56,152,78,36,4,'#0b1410','#000',3);const lcd=g.createLinearGradient(0,154,0,186);lcd.addColorStop(0,'#9fc47a');lcd.addColorStop(1,'#5f8a4e');r(60,156,70,28,2,lcd);
 g.fillStyle='#16240f';g.font='bold 17px Consolas,monospace';g.fillText('118.50',64,176);
 r(54,200,82,92,8,'#0c0f0b','#000',3);for(let y=0;y<9;y++)for(let x=0;x<8;x++){g.fillStyle=(x+y)%2?'#31372a':'#1c2118';g.beginPath();g.arc(62+x*9.6,208+y*9.6,2.7,0,TAU);g.fill()}
 r(60,304,70,14,3,'#75c3f8');r(60,308.7,70,4.7,0,'#fff');g.fillStyle='#f5b82e';g.beginPath();g.arc(95,311,2.4,0,TAU);g.fill();
 for(const[x,y]of[[47,142],[143,142],[47,384],[143,384]]){g.fillStyle='#1a1d16';g.beginPath();g.arc(x,y,3.4,0,TAU);g.fill();g.strokeStyle='#7c8560';g.lineWidth=1;g.stroke()}
 g.globalCompositeOperation='source-atop';for(let i=0;i<900;i++){g.globalAlpha=Math.random()*.2;g.fillStyle=Math.random()<.5?'#000':'#cbd09c';g.fillRect(Math.random()*190,Math.random()*400,rand(.6,1.8),rand(.6,1.8))}
 g.globalAlpha=.5;g.strokeStyle='#a9ad86';g.lineWidth=1;for(let i=0;i<9;i++){const x=rand(42,148),y=rand(140,388);g.beginPath();g.moveTo(x,y);g.lineTo(x+rand(-9,9),y+rand(-5,5));g.stroke()}
});
let manoRadio;
// Antebrazo y puño izquierdos del dibujo en primera persona, sin el arma.
const mano=()=>manoRadio??=mk(345,320,g=>{
 g.filter='blur(1px)';g.beginPath();for(const[a,b]of[[300,718],[338,732],[334,758],[306,772],[279,800],[262,838],[252,900],[243,960],[236,1024],[0,1024],[0,975],[56,930],[132,890],[146,845],[205,772],[240,734]])g.lineTo(a,b-704);g.closePath();g.fill();
 g.filter='none';g.globalCompositeOperation='source-in';g.drawImage(IMG.sprites,0,704,345,320,0,0,345,320);
});
function usarRadio(sin=false){
 if(radio)return false;radio={t:0,T:sin?1.75:2.2,sin};SFX.radioApoyo(sin);return true;
}
function pasoRadio(dt){if(radio&&((radio.t+=dt)>=radio.T||muerte>0))radio=null}
const sueltaArma=()=>radio?smooth(Math.min(radio.t/.2,(radio.T-radio.t)/.2)):0; // la mano izquierda deja el arma…
const alzaRadio=()=>radio?smooth(Math.min((radio.t-.13)/.26,(radio.T-.12-radio.t)/.22)):0; // …y vuelve a subir con la radio
const transmite=()=>!!radio&&!radio.sin&&(radio.t<1.07||radio.t>1.28&&radio.t<1.97);
const ruidoRadio=()=>Math.sin(time*61)*.6+Math.sin(time*97)*.4;
// El arma se dibuja en dos partes: la mano que la suelta cae hacia afuera y el resto queda en la derecha.
function armaConRadio(at,u=sueltaArma()){
 if(!u)return drawEquipment(at);
 const corte=wave>=6?-44:-74;
 c.save();c.beginPath();c.rect(corte,-60,900,700);c.clip();drawEquipment(at);c.restore();
 if(u<.98){c.save();c.translate(-130*u,330*u);c.rotate(-.35*u);c.beginPath();c.rect(corte-700,-60,700,700);c.clip();drawEquipment(at);c.restore()}
}
function ondasDeRadio(px,py,k){
 if(!radio)return;add(()=>{for(let i=0;i<3;i++){const u=(time*1.9+i/3)%1;c.globalAlpha=(1-u)*(radio.sin?.22:.6);c.strokeStyle=radio.sin?'#ff9b7a':'#9fe3ff';c.lineWidth=2.4*k;for(const s of[0,Math.PI]){c.beginPath();c.arc(px,py,(10+u*46)*k,s-.62,s+.62);c.stroke()}}c.globalAlpha=1});
}
function drawRadio(){ // primera persona
 const u=alzaRadio();if(u<=0||!fpv)return;
 const q=window.reducedMotion?0:1,t=radio.t,px=520+(gunX-800)*.45,py=705+(gunY-612)*.5+(1-u)*470+Math.sin(time*2.1)*4*q+agache*26,tiembla=transmite()?ruidoRadio()*1.3*q:0;
 c.save();c.translate(px,py);c.rotate(.13-.5*(1-u)+Math.sin(time*1.7)*.012*q);
 c.save();c.translate(tiembla,0);c.scale(.82,.82);c.drawImage(RADIO_IMG,-95,-262);
 add(()=>{const habla=transmite(),prende=radio.sin?Math.sin(time*23)>.2:habla||Math.sin(time*40)>0;
  if(prende)spr(radio.sin||t<1.07?GLOW.rojo:GLOW.verde,47,-101,50,50,1);spr(GLOW.verde,0,-92,150,70,.28);
  if(habla)for(let i=0;i<5;i++){const h=5+15*Math.abs(Math.sin(time*(19+i*5)+i));c.fillStyle='#c8ff9a';c.globalAlpha=.75;c.fillRect(-30+i*12,-78-h/2,6,h)}c.globalAlpha=1});
 if(u>.95)ondasDeRadio(-28,-262,1.15);c.restore();
 c.drawImage(mano(),-318,-58,345*1.06,320*1.06);c.restore();
}
// Tercera persona: con el codo abajo, la mano sube por detrás de la mochila y apoya la radio contra la oreja.
// El antebrazo nace del torso (T) y la mano sigue a la cabeza (C): así no se despega al agacharse. Coordenadas del recorte de Cabral.
function brazoRadio(T,C){
 const u=alzaRadio();if(u<=0)return;
 const baja=(1-u)*150,codo=app(T,112,168+baja),puno=app(C,163,44+baja);
 c.save();c.transform(...C);c.translate(163,30+baja);c.rotate(-.12);c.drawImage(RADIO_IMG,-31,-97,62,130);
 if(radio.sin||transmite())add(()=>spr(radio.sin||radio.t<1.07?GLOW.rojo:GLOW.verde,16,-38,18,18,.95));
 if(u>.95)ondasDeRadio(-9,-95,.7);c.restore();
 c.save();c.transform(...bone(codo,puno,[112,262],[292,52],.4));c.drawImage(mano(),0,0);c.restore();
}
