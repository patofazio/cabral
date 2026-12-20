'use strict';
/* Cabral en tercera persona: un esqueleto armado con el sprite entero.
   Al agacharse nada se achica: bajan las caderas, se abren las rodillas, se encorva la espalda y se mete la cabeza.
   Las coordenadas están en píxeles del recorte (950,0) del atlas. */
const CB={X:950,W:353,H:596};
// [contorno, anclaje]; se recortan con borde suave y se solapan para que no se vean las uniones
const CORTES={
 cabeza:[[176,-6],[290,-6],[290,56],[262,70],[256,92],[232,92],[204,78],[176,70]],
 torso:[[10,60],[180,60],[206,66],[234,84],[256,88],[264,66],[353,66],[353,250],[258,252],[258,285],[240,325],[205,346],[150,358],[110,352],[62,340],[10,340]],
 musloI:[[40,270],[160,270],[168,345],[128,398],[112,425],[20,425],[26,350]],
 musloD:[[170,262],[262,256],[330,345],[353,400],[353,440],[250,440],[214,392],[150,350]],
 canillaI:[[14,372],[128,372],[112,440],[100,482],[8,482],[14,420]],
 canillaD:[[236,380],[353,380],[353,440],[330,506],[232,506],[236,440]],
 botaI:[[0,446],[100,446],[100,575],[0,575]],
 botaD:[[220,482],[353,482],[353,600],[220,600]]
};
const piezas={};
function cortarCabral(){
 for(const k in CORTES)piezas[k]=mk(CB.W+40,CB.H+40,g=>{
  g.filter='blur(1.5px)';g.beginPath();for(const[a,b]of CORTES[k])g.lineTo(a+20,b+20);g.closePath();g.fill();
  g.filter='none';g.globalCompositeOperation='source-in';g.drawImage(IMG.sprites,CB.X,0,CB.W,CB.H,20,20,CB.W,CB.H);
 });
}
const PIERNAS=[
 {l:'I',lado:-1,cad:[105,300],rod:[80,398],tob:[52,462],rodA:[2,474],tobA:[26,506],rodO:[58,412],tobO:[104,470]},
 {l:'D',lado:1,cad:[225,300],rod:[294,405],tob:[284,494],rodA:[338,482],tobA:[306,530],rodO:[286,418],tobO:[222,476]}
];
const mezcla=(p,q,u)=>({x:lerp(p[0],q[0],u),y:lerp(p[1],q[1],u)});
function piezaEn(n,m){c.save();c.transform(...m);c.drawImage(piezas[n],-20,-20);c.restore()}
// a: 0 de pie, 1 agachado · ovillo: 1 con las piernas recogidas, para rodar · v: velocidad del movimiento · paso/zancada: caminata
// tira: 1 agachado con el arma sobre los sacos · golpe: retroceso
function dibujarCabral(a,v,zancada,paso,ovillo=0,tira=0,golpe=0){
 if(!piezas.torso)cortarCabral();
 const u=clamp(a,-.06,1.08),enc=u*(1-tira),cad=u*186-tira*88,pierna=clamp(u*1.12,0,1),resp=Math.sin(time*2.4)*u*2.2;
 const vaiven=zancada?Math.abs(Math.sin(paso))*-7*zancada:0;
 for(const p of PIERNAS){
  const f=Math.sin(paso+(p.lado>0?0:Math.PI)),alza=Math.max(0,Math.cos(paso+(p.lado>0?0:Math.PI)))*zancada;
  const H={x:p.cad[0],y:p.cad[1]+cad+vaiven},T=mezcla(p.tob,p.tobA,pierna),K=mezcla(p.rod,p.rodA,pierna);
  K.x=lerp(K.x,p.rodO[0],ovillo);K.y=lerp(K.y,p.rodO[1],ovillo);T.x=lerp(T.x,p.tobO[0],ovillo);T.y=lerp(T.y,p.tobO[1],ovillo);
  T.x+=f*34*zancada;T.y-=alza*30;K.x+=f*20*zancada;K.y-=alza*24;
  piezaEn('canilla'+p.l,bone(K,T,p.rod,p.tob,1));
  piezaEn('bota'+p.l,[1,0,0,1,T.x-p.tob[0],T.y-p.tob[1]]);
  piezaEn('muslo'+p.l,bone(H,K,p.cad,p.rod,1));
 }
 // la espalda se encorva hacia adelante (se acorta) y acompaña el envión con un pequeño balanceo
 // Los pies siguen clavados. Al asomarse el hombro carga sobre la fila de sacos que quede.
 const apoyo=clamp(tira,0,1)*apoyoSacos;
 const retroceso=clamp(golpe,-4,14)*lerp(.46,1,tira)*(1-.48*apoyo);
 const recarga=window.reducedMotion?0:poseCarga*(1-ovillo);
 const T=mul(trs(155+apoyo*9,330+cad+vaiven+18*(tira-apoyo),.055*enc-.03*tira+.085*apoyo-retroceso*.011+clamp(v*.011,-.07,.07)+recarga*.065,1+.03*u,lerp(1,.87,enc)+clamp(-v*.006,-.03,.03)-recarga*.04),[1,0,0,1,-155,-330+resp]);
 const C=mul(T,mul([1,0,0,1,-4*enc+3*tira,23*enc+6*tira+clamp(v*1.1,-6,6)],rotAt(215,72,.1*enc+.05*tira-.07*alzaRadio()+recarga*.16)));
 brazoRadio(T,C);piezaEn('cabeza',C);piezaEn('torso',T);
}
