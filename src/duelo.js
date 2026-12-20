'use strict';

// Una sola copia de la fila del atlas. El resto del pelotón conserva su color.
let atlasGrafito;
function grafito(){
 const img=IMG.soldado,h=ART.rig.H;
 return atlasGrafito??=mk(img.width,h,g=>{
  g.filter='grayscale(1) brightness(1.14) contrast(1.18)';
  g.drawImage(img,0,h*KIND.jefe.row,img.width,h,0,0,img.width,h);
  g.filter='none';g.globalCompositeOperation='source-atop';
  g.fillStyle='#10233545';g.fillRect(0,0,img.width,h);
 });
}
function visor(ira){
 c.save();c.fillStyle='#050a10';c.strokeStyle='#728795';c.lineWidth=2;
 c.beginPath();c.moveTo(139,44);c.lineTo(175,49);c.lineTo(212,43);c.lineTo(205,65);c.lineTo(175,69);c.lineTo(145,65);c.closePath();c.fill();c.stroke();
 c.strokeStyle=ira?'#ff461e':'#51eaff';c.lineWidth=9;
 c.beginPath();c.moveTo(145,53);c.lineTo(175,60);c.lineTo(206,52);c.stroke();
 c.strokeStyle='#fff';c.lineWidth=3;c.stroke();c.restore();
}
function hombreras(ira,lados=[-1,1]){
 const luz=ira?'#ff5520':'#59eaff';
 for(const lado of lados){
  c.save();c.translate(178,0);c.scale(lado,1);
  const acero=c.createLinearGradient(76,60,100,140);
  acero.addColorStop(0,'#a7bed1');acero.addColorStop(.26,'#3d505f');acero.addColorStop(.3,'#1f2a36');acero.addColorStop(1,'#050910');
  c.lineWidth=5;c.strokeStyle='#050911';c.fillStyle=acero;
  c.beginPath();c.moveTo(43,72);c.lineTo(89,56);c.lineTo(131,80);c.lineTo(140,124);c.lineTo(89,146);c.lineTo(73,103);c.closePath();c.fill();c.stroke();
  c.beginPath();c.moveTo(52,74);c.lineTo(88,63);c.lineTo(125,84);c.strokeStyle='#c9d9e6';c.lineWidth=4;c.stroke();
  c.strokeStyle=luz;c.lineWidth=10;
  c.beginPath();c.moveTo(87,99);c.lineTo(106,108);c.lineTo(129,97);c.stroke();
  c.lineWidth=3;c.strokeStyle='#fff';c.stroke();
  c.restore();
 }
}
// La armadura va intercalada con el cuerpo: coraza sobre el torso, brazos y arma por delante, hombreras sobre cada brazo.
const respiracion=f=>f.dead?0:f.exhausted?Math.sin((f.age||0)*8)*2.4:Math.sin((f.age||0)*2.1)*.7;
function cuerpoComandante(f){
 const p=f.pose,w=f.k,ira=f.phase===4,lanza=f.thr>=0;
 piece('torso',p.T,w);coraza(f);
 piece('head',p.hm,w);c.save();c.transform(...p.hm);visor(ira);c.restore();
 // Las hombreras siguen al brazo a medias: pesan, y así no dejan el hombro al descubierto.
 const media=m=>p.T.map((v,i)=>(v+m[i])/2);
 const izq=lanza?mul(p.T,rotAt(250,96,keyf(f.thr,[[0,0],[.28,-.5],[.56,-.6],[.8,-.2],[1,0]]))):media(p.um);
 const arma=()=>{piece('gun',p.gm,w);c.save();c.transform(...media(p.gm));hombreras(ira,[-1]);c.restore()};
 const brazo=()=>{piece('upL',p.um,w);piece('foreL',p.fm,w);c.save();c.transform(...izq);hombreras(ira,[1]);c.restore()};
 if(lanza){arma();brazo()}else{brazo();arma()}
}
function coraza(f) {
  const phase = Math.max(1, Math.min(3, f.phase || 1)), breath = respiracion(f);
  const damage = phase - 1, ira=f.phase===4;
  c.save();
  c.transform(...f.pose.T);

  // Hombreras angulosas y gola alta: rompen la silueta común sin cubrir la cara.
  c.lineJoin = 'round';
  c.lineWidth = 5;
  c.strokeStyle = '#090b12';
  c.fillStyle = '#101822';
  c.beginPath();
  c.moveTo(111, 145 + breath);
  c.lineTo(126, 126 + breath);
  c.lineTo(157, 136 + breath);
  c.lineTo(178, 129 + breath);
  c.lineTo(201, 136 + breath);
  c.lineTo(231, 126 + breath);
  c.lineTo(248, 146 + breath);
  c.lineTo(232, 177 + breath);
  c.lineTo(207, 164 + breath);
  c.lineTo(178, 173 + breath);
  c.lineTo(149, 164 + breath);
  c.lineTo(126, 178 + breath);
  c.closePath();
  c.fill(); c.stroke();

  // Placa pectoral negra, ribetes claros y núcleo rojo apagado.
  c.fillStyle = '#27313a';
  c.beginPath();
  c.moveTo(145, 157 + breath); c.lineTo(178, 168 + breath);
  c.lineTo(211, 157 + breath); c.lineTo(220, 227 + breath);
  c.lineTo(178, 250 + breath); c.lineTo(136, 227 + breath); c.closePath();
  c.fill();
  c.strokeStyle = '#95aabb'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(148, 169 + breath); c.lineTo(178, 180 + breath); c.lineTo(208, 169 + breath); c.stroke();
  c.fillStyle = ira?'#ff481b':'#30dcff';
  c.beginPath(); c.moveTo(178, 185 + breath); c.lineTo(193, 203 + breath); c.lineTo(178, 226 + breath); c.lineTo(163, 203 + breath); c.closePath(); c.fill();
  c.fillStyle = '#fff'; c.fillRect(174, 193 + breath, 8, 22);

  // Las heridas de fase se acumulan como grietas, hollín y placas abiertas.
  if (damage > 0) {
    c.strokeStyle = '#0b0809'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(151, 176); c.lineTo(164, 192); c.lineTo(154, 207 + damage * 3); c.stroke();
    c.strokeStyle = '#c04431'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(151, 176); c.lineTo(164, 192); c.lineTo(154, 207 + damage * 3); c.stroke();
  }
  if (phase >= 3) {
    c.fillStyle = '#120f12'; c.beginPath(); c.moveTo(201, 178); c.lineTo(221, 189); c.lineTo(210, 216); c.lineTo(196, 204); c.closePath(); c.fill();
    c.strokeStyle = '#ef603d'; c.lineWidth = 3; c.beginPath(); c.moveTo(201, 183); c.lineTo(213, 191); c.lineTo(205, 204); c.stroke();
  }
  c.restore();
}
// Solo luces: van encima de todo y no tapan nada.
function brillosComandante(f){
  if(!f.pose||f.dead)return;
  const breath=respiracion(f),ira=f.phase===4,energia=f.accion==='retorno'?cargaNucleo(f):1;
  c.save();c.transform(...f.pose.T);
  const halo=ira?GLOW.rojo:EYE.jefe;
  c.globalCompositeOperation='lighter';
  const prende=f.encendido??1,late_=f.exhausted?.5+.5*Math.sin(time*11):0;if(prende<=0){c.restore();return}
  c.globalAlpha=f.vis*prende*(f.exhausted?.23:.55+.25*energia);
  c.drawImage(halo,118,145+breath,120,120);
  for(const x of [71,285])c.drawImage(halo,x-43,62,86,86);
  if(f.accion==='cohetes'){c.globalAlpha=.9;for(const x of [71,285])c.drawImage(GLOW.naranja,x-70,20,140,140)}
  if(f.accion==='retorno'){
   c.globalAlpha=.72;
   c.strokeStyle='#ff6631';c.lineWidth=6;
   c.beginPath();c.arc(178,205,48+135*(1-energia),-Math.PI/2,TAU*energia-Math.PI/2);c.stroke();
   c.globalAlpha=.18+energia*.42;c.drawImage(halo,-67,-40,490,490);
  }
  // Núcleo expuesto: late al rojo blanco para marcar dónde y cuándo tirar.
  if (f.exhausted) {
    c.globalAlpha=f.vis*(.5+.5*late_);c.drawImage(GLOW.oro,178-70-30*late_,205-70-30*late_,140+60*late_,140+60*late_);
    c.globalAlpha=.9;c.strokeStyle='#fff3c0';c.lineWidth=5;c.beginPath();c.arc(178,205,34+26*(1-late_),0,TAU);c.stroke();
    c.globalAlpha = .35 + .2 * Math.sin((f.age || 0) * 8);
    c.strokeStyle = '#b84838'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(151, 216 + breath); c.quadraticCurveTo(178, 231 + breath, 205, 216 + breath); c.stroke();
  }
  c.restore();
}
