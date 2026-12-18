'use strict';
// Coordenadas de composición en el encuadre central de 1600 × 900. Z en metros.
// Cada decorado entrega su fondo, primer plano, luces y, si hace falta, un pase de piso.
function crearEscenarios({azar,ambar,azul}){
 const rosa=soft('244,87,121'),turquesa=soft('45,210,196'),violeta=soft('155,123,243');
 const plano=(x,y,z)=>proj((x-800)*z/F,sc.camH-(y-sc.hor)*z/F,z);
 function trazo(g,d,color,grosor,relleno){
  const p=new Path2D(d);
  if(relleno){g.fillStyle=relleno;g.fill(p)}
  g.strokeStyle=color;g.lineWidth=grosor;g.stroke(p);
 }
 function metal(g,y,h,colores){
  const grad=g.createLinearGradient(0,y,0,y+h);
  colores.forEach((col,i)=>grad.addColorStop(i/(colores.length-1),col));return grad;
 }
 function placa(g,x,y,w,h,r,color,borde,grosor){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill();
  if(borde){g.strokeStyle=borde;g.lineWidth=grosor;g.stroke()}
 }
 function curva(x,y,u,v,a,b,color,w){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,a,b);c.strokeStyle=color;c.lineWidth=w;c.stroke();
 }
 const motas=Array.from({length:72},()=>[azar(0,1),azar(0,1),azar(0,1),azar(0,1)]);
 function luces(dx,lista){
  add(()=>{for(const [x,y,w,h,a,color=ambar] of lista)spr(color,x+dx,y+viewY,w,h,a)});
 }

 // 9 de Julio. Mensajero de acero, cabezal de chapa y cartel esmaltado.
 const semaforo=mk(130,294,g=>{
  g.scale(2,2);
  placa(g,17,3,31,13,3,'#343841','#050810',3);
  placa(g,4,10,57,133,8,'#111521','#02050a',4);
  placa(g,6,11,50,128,5,metal(g,10,130,['#e1ae53','#724724','#442c1d','#aa6a24']),'#231914',2);
  for(let j=0;j<3;j++){
   const y=35+j*40;
   g.fillStyle='#100e14';g.beginPath();g.arc(31,y,18,0,TAU);g.fill();
   const d=g.createRadialGradient(29,y+4,0,31,y,16);
   d.addColorStop(0,['#68282a','#fff3b0','#20413b'][j]);d.addColorStop(.68,['#3a151c','#ffb325','#102626'][j]);d.addColorStop(1,'#05060c');
   g.fillStyle=d;g.beginPath();g.arc(31,y,15,0,TAU);g.fill();
   for(let k=-10;k<=10;k+=3)for(let l=-10;l<=10;l+=3){
    if(k*k+l*l<150){g.fillStyle='#ffffff30';g.fillRect(31+k,y+l,1,1)}
   }
   trazo(g,'M12 '+y+'q19 -28 38 0l5 -14q-21 -21 -40 0Z','#090d18',1.5,metal(g,y-21,17,['#846234','#25201c','#0a0f16']));
  }
  for(const x of [11,51])for(const y of [17,132])placa(g,x,y,2,2,1,'#ffe196');
 });
 const calle=mk(440,132,g=>{
  g.scale(2,2);
  placa(g,2,2,216,62,6,'#07121b','#040612',3);
  placa(g,5,4,209,56,4,metal(g,0,60,['#204759','#102c41','#091725']),'#ced8c9',2);
  g.fillStyle='#f1ebd6';g.font='bold 24px Arial,sans-serif';g.fillText('9 de Julio',18,48);
  g.font='bold 10px Consolas,monospace';g.fillStyle='#9fcee1';g.fillText('A V E N I D A',19,21);
  trazo(g,'M148 36H197M185 25L197 36L185 47','#efe9d5',4);
  for(const x of [10,207])for(const y of [9,53])placa(g,x,y,3,3,1,'#77756d');
 });
 const obelisco={
  luz:[-4,30,7],tono:'#21153433',brillos:[310,463,608,970,1140,1290],
  fondo(t,dx){
   luces(dx,[[800,429,280,265,.38],[398,349,120,405,.29,rosa],[1301,341,204,325,.33,rosa],
    [301,259,212,89,.26,rosa],[793,368,690,146,.15,violeta]]);
   // Una línea de faros lejanos cruza detrás del monumento.
   for(const lado of [-1,1]){
    const u=(t*.16+(lado>0?.14:.55))%1,x=800+dx+lado*(65+u*590);
    add(()=>{for(const d of [-13,13])spr(azul,x+d,486+viewY,120,33,.64*Math.sin(u*Math.PI))});
   }
  },
  piso(t,dx,y){
   add(()=>{for(const x of [395,1290])spr(rosa,x+dx,y+127,105,380,.21+.035*Math.sin(t*2))});
  },
  frente(t){
   for(const lado of [-1,1]){
    const izq=lado<0,p=plano(izq?134:1446,128,izq?6.1:7.2);
    c.save();c.translate(p.x,p.y);
    for(const n of [0,11])curva(-650,-180+n,0,180+n,650,-180+n,'#080e16',n?2:4);
    if(izq){
     c.rotate(.018*Math.sin(t*1.5));c.drawImage(semaforo,-32,-2,65,147);
     add(()=>{spr(ambar,0,72,194,190,.43+.04*Math.cos(t*2));spr(GLOW.oro,0,72,54,50,.52)});
    }else{
     for(const d of [-78,78])line(d,0,d,24,'#11131a',6);
     c.rotate(-.03);c.drawImage(calle,-110,18,220,66);
    }
    c.restore();
   }
  }
 };

 // Avenida de Mayo. Cartel de filete porteño suspendido de una ménsula.
 const cafe=mk(500,282,g=>{
  g.scale(2,2);g.lineJoin='round';
  const laton=metal(g,0,140,['#765034','#f8d297','#996131','#e7b165','#51311f']);
  const borde='M9 39Q31 40 34 21H74Q92 4 125 4Q158 4 176 21H216Q219 40 241 39V108Q219 107 216 126H34Q31 107 9 108Z';
  trazo(g,borde,'#090e14',13,'#112a2e');trazo(g,borde,laton,6);
  trazo(g,'M20 47Q36 46 42 30H83M167 30H208Q214 46 230 47M20 100Q36 101 42 117H208Q214 101 230 100',laton,2);
  g.textAlign='center';g.font='bold 57px Georgia,serif';
  g.shadowBlur=16;g.shadowColor='#ff793b';g.fillStyle='#ffe3a2';g.fillText('CAFÉ',125,98);
  g.shadowBlur=0;trazo(g,'M108 28H139Q138 45 124 45Q110 45 108 28ZM139 30Q154 30 138 40M105 46H144M121 25C115 20 127 19 122 13M130 25C124 20 136 19 131 14','#eab76e',2.5);
  for(const x of [29,221])trazo(g,'M'+x+' 59l5 13 -5 12 -5 -12Z','#9b5a27',1,'#ffce71');
 });
 const avenida={
  luz:[6,23,6],tono:'#18153038',brillos:[288,326,527,670,1114,1390],
  fondo(t,dx){
   luces(dx,[[287,431,260,360,.43],[1380,445,260,320,.43],[860,463,225,154,.23,turquesa],[1205,250,200,445,.3]]);
   // Hojas de plátano en distintas calles de profundidad.
   for(const [a,b,k] of motas.slice(0,30)){
    const u=(t*(.072+k*.06)+a)%1,p=plano((b*1850+u*355)%1850-130,122+u*465,9+k*10);
    c.save();c.translate(p.x+28*Math.sin(u*13),p.y);c.rotate(k*9+u*11);
    c.scale(.52+k,.48+.45*Math.cos(27*u));c.globalAlpha=.84*Math.sin(Math.PI*u);
    c.fillStyle=k>.55?'#da9147':'#845837';c.beginPath();c.moveTo(-7,0);c.lineTo(0,-4);c.lineTo(6,0);c.lineTo(0,4);c.fill();c.restore();
   }
  },
  frente(t){
   const p=plano(136,143,6.3);
   c.save();c.translate(p.x,p.y);
   line(-700,-13,124,-13,'#090f15',10);line(-700,-18,124,-18,'#74634a',2);
   curva(-105,-13,-42,-110,96,-13,'#0c131c',7);
   c.rotate(.022*Math.sin(t*1.65)-.035);
   for(const x of [-79,79])line(x,-11,x,46,'#241c16',4);
   c.drawImage(cafe,-120,21,240,135);c.restore();
   const q=plano(1337,170,7.5);
   c.save();c.translate(q.x,q.y);
   curva(-440,-275,0,225,700,-195,'#080c15',4);
   for(let i=0;i<14;i++){
    const u=.15+i*.054,v=1-u,x=-440*v*v+700*u*u,y=-275*v*v+450*u*v-195*u*u;
    line(x,y,x,y+12,'#160f12',5);
    if(i===7)continue;
    add(()=>spr(ambar,x,y+15,92,94,.57+.09*Math.sin(t*3+i)));
    c.fillStyle='#ffe2a1';c.beginPath();c.ellipse(x,y+16,4.5,6,0,0,TAU);c.fill();
   }
   c.restore();
  }
 };

 // Plaza del Congreso. Ramas en escorzo y racimos de jacarandá.
 const rama=mk(770,670,g=>{
  g.translate(90,70);
  g.lineCap='round';
  function ramita(x,y,ang,l,r){
   const dx=Math.cos(ang)*l,dy=Math.sin(ang)*l;
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*.43,y+dy*.57+11,x+dx,y+dy);
   g.lineWidth=r;g.strokeStyle='#090912';g.stroke();
   g.lineWidth=r*.24;g.strokeStyle='#614458';g.stroke();
   if(r>2){
    for(const a of [-.62,.03,.56])ramita(x+dx,y+dy,ang+a+azar(-.21,.21),l*azar(.56,.72),r*.52);
    return;
   }
   for(let j=0;j<26;j++){
    const u=azar(-1,1),v=azar(-1,1);
    g.fillStyle=['#09161b','#202233','#182527','#37304b'][j%4];
    g.beginPath();g.ellipse(x+dx+u*31,y+dy+v*19,azar(5,14),azar(1,4),ang+u+v,0,TAU);g.fill();
   }
   if(azar(0,1)<.38)return;
   for(let j=0;j<64;j++){
    const u=azar(-1,1),v=azar(-1,1),a=x+dx+u*(23-v*8),b=y+dy+v*24+14;
    g.fillStyle=['#241734','#433064','#573780','#7955a4','#b682df'][Math.floor(azar(0,4.99))];
    g.beginPath();g.ellipse(a,b,azar(2,6),azar(1,3),1.5-u,0,TAU);g.fill();
   }
  }
  ramita(650,10,2.84,210,25);ramita(617,12,2.14,145,15);
 });
 const plaza={
  luz:[-1,26,8],tono:'#15132b30',brillos:[260,440,646,960,1190,1300],
  fondo(t,dx){
   luces(dx,[[800,120,470,265,.29,turquesa],[800,385,610,260,.17],[1420,284,376,282,.24,violeta],
    [646,416,130,130,.39],[960,416,130,130,.39]]);
   for(const [a,b,k,d] of motas){
    const u=(a+t*(.063+.09*d))%1,p=plano(1640-b*640-u*680,105+u*475,7+15*k);
    c.save();c.translate(p.x+51*Math.sin(11*u+a),p.y+19*Math.sin(u*15+b));c.rotate(u*16+k*9);
    c.globalAlpha=.9*Math.sin(u*Math.PI);c.fillStyle=d>.45?'#c097ea':'#8057b9';
    c.beginPath();c.ellipse(0,0,2+6*(1-k),.7+2*Math.abs(Math.sin(u*21)),0,0,TAU);c.fill();c.restore();
   }
  },
  frente(t){
   const p=plano(1735,-50,8.6);
   c.save();c.translate(p.x,p.y);c.rotate(.013*Math.sin(t*1.4)+.008*Math.sin(t*2.2));
   c.scale(.94,.78);c.drawImage(rama,-740,-80);c.restore();
  }
 };

 // Salón. Arañas de bronce con caireles y haces de luz filtrada por los vitrales.
 const arana=mk(460,540,g=>{
  g.scale(2,2);g.translate(115,0);
  const oro=metal(g,70,175,['#a56829','#442211','#ffda80','#583118','#ffdd96','#44291d']);
  trazo(g,'M0 14V231M-15 60H15M-12 67H12','#130e12',10);
  trazo(g,'M0 14V231M-15 60H15M-12 67H12',oro,6);
  for(const lado of [-1,1]){
   g.save();g.scale(lado,1);
   for(const r of [92,57,25]){
    const h=138+(92-r)*.51;
    const brazo='M0 194C'+r+' 219 '+(r+9)+' '+(h+50)+' '+r+' '+(h+9);
    trazo(g,brazo,'#1b1010',9);trazo(g,brazo,oro,5);
    for(let k=0;k<16;k++){
     const u=k/15,x=r*u,y=75+u*(h-65)+Math.sin(u*Math.PI)*27;
     placa(g,x-1.5,y-2,3,4,1,k%3?'#f3ca86':'#a8c6e8');
    }
    g.save();g.translate(r,h);
    trazo(g,'M-14 0H14L5 11H-5Z','#2d1910',2,oro);
    placa(g,-4,-20,8,20,1,'#eec68b');
    trazo(g,'M0 -19Q-9 -23 1 -39Q9 -23 0 -19Z','#ffac4d',1,'#fff5cd');
    g.restore();
   }
   for(let i=1;i<7;i++){
    const x=i*12,y=202-i*i*.38;
    trazo(g,'M'+x+' '+y+'v10l-4 8 4 12 4 -12 -4 -8','#7d5f42',1,i%2?'#ffe2a1':'#b7c3ca');
   }
   g.restore();
  }
  trazo(g,'M-28 192H28L15 215H6L0 253L-6 215H-15Z','#281514',3,oro);
 });
 function cono(color){
  return mk(340,460,g=>{
   const grad=g.createLinearGradient(0,0,0,460);
   grad.addColorStop(0,color+'df');grad.addColorStop(.67,color+'48');grad.addColorStop(1,color+'00');
   g.filter='blur(11px)';g.fillStyle=grad;g.beginPath();g.moveTo(148,0);g.lineTo(192,0);g.lineTo(328,460);g.lineTo(12,460);g.fill();
  });
 }
 const cristal=cono('#71aeff'),sol=cono('#ffcf70');
 const interior={
  luz:[0,26,10],tono:'#29142220',brillos:[413,521,694,908,1080,1185],
  fondo(t,dx){
   luces(dx,[[800,244,521,296,.46,azul],[800,245,193,174,.55],[515,432,145,133,.49],[1085,432,145,133,.49]]);
   c.save();c.translate(800+dx,viewY+236);
   add(()=>{
    for(const x of [-161,-61,0,61,161]){
     c.save();c.translate(x,0);c.rotate(.42+x*.0006);
     spr(x?cristal:sol,0,206,x?172:120,432,x?.39:.34);c.restore();
    }
   });c.restore();
   for(const [a,b,k,d] of motas){
    const u=(t*.05*d+b)%1,p=plano(371+704*a+30*Math.sin(t*.7+d*7),535-345*u,8+15*k);
    c.globalAlpha=.72*Math.sin(Math.PI*u);c.fillStyle='#ffebc0';c.fillRect(p.x,p.y,3-k*2,3-k*2);
   }
   c.globalAlpha=1;
  },
  frente(t){
   for(const lado of [-1,1]){
    const p=plano(800+lado*650,73,7);
    c.save();c.translate(p.x,p.y);c.rotate(.011*Math.sin(t*1.32+lado));
    line(0,-115,0,28,'#281e17',7);line(-2,-115,-2,28,'#c08f59',2);
    c.drawImage(arana,-101,0,202,237);
    add(()=>{
     spr(ambar,0,126,410,310,.48);
     for(const x of [-81,-50,-22,22,50,81])spr(ambar,x,139-.51*Math.abs(x),88,100,.69+.08*Math.cos(t*8+x));
    });
    c.restore();
   }
  }
 };

 // Plaza de Mayo. Hojas pinnadas a dos distancias y volantes arrastrados por el viento.
 const palma=mk(760,410,g=>{
  g.translate(160,48);
  trazo(g,'M-160 -46Q-92 30 8 49','#0b191e',22);
  trazo(g,'M-160 -53Q-92 23 8 42','#35403c',3);
  const eje=u=>[12+548*u,48-155*u+278*u*u];
  for(const lado of [1,-1])for(let i=0;i<47;i++){
   const u=(i+azar(0,.61))/48,[x,y]=eje(u),l=(1-u**2)*azar(145,219),a=.2+.38*u+lado*.18;
   const dx=l*a,dy=l*(lado>0?1:.45),w=azar(5,13)*(1-u*.67);
   g.fillStyle=lado>0?['#08151a','#112325','#091b21'][i%3]:['#182830','#122027','#1e3031'][i%3];
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*.7+w,y+dy*.18,x+dx,y+dy);
   g.quadraticCurveTo(x+dx*.66-w,y+dy*.23,x,y);g.fill();
   g.lineWidth=.85;g.strokeStyle=i%4?'#36716e55':'#d4986066';g.stroke();
  }
  trazo(g,'M0 58Q290 -42 560 171Q300 -33 0 40Z','#28352f',2,'#0a1216');
 });
 const mayo={
  luz:[4,21,7],tono:'#32132c28',brillos:[179,431,655,919,1210,1440],
  fondo(t,dx){
   luces(dx,[[800,200,170,155,.39],[800,327,1110,252,.34,rosa],[452,304,352,300,.24,rosa],
    [1131,304,352,300,.24,rosa],[180,335,150,190,.41],[1440,309,166,187,.41]]);
  },
  piso(t,dx,y){
   add(()=>{for(const x of [534,800,1067])spr(rosa,x+dx,y+75,190,391,.23)});
   for(const [a,b,k] of motas.slice(0,12)){
    const u=(a+t*(.071+k*.04))%1,p=proj(u*28-14,0,6+10*b),v=Math.sin(23*u+4*k);
    if(p.x<0||p.x>1600)continue;
    spr(GLOW.negro,p.x,p.y,p.s*.48,p.s*.11,.36);
    c.save();c.translate(p.x,p.y-v*v*p.s*.28);c.scale(p.s/100,p.s/100);c.rotate(v*.8);
    c.scale(1,Math.cos(41*u));c.globalAlpha=.69;c.fillStyle='#cebca2';c.fillRect(-11,-7,22,14);
    c.fillStyle='#563536';c.fillRect(-9,-5,17,3);c.fillRect(-9,0,11,1);c.restore();
   }
  },
  frente(t){
   for(const lado of [-1,1]){
    for(const i of [0,1]){
     const p=plano(800+lado*(920+56*i),i?-43:-8,8.4+2*i);
     c.save();c.translate(p.x,p.y);c.scale(-lado*(i?.95:.71),i?.76:.91);
     c.rotate(.03*Math.sin(1.3*t+lado+i)+(i?-.17:.11));c.drawImage(palma,-160,-48);c.restore();
    }
   }
  }
 };

 // Balcón del Cabildo. Banderolas de gala sobre las columnas y reflectores en la plaza.
 const pano=mk(430,260,g=>{
  for(const [y,colores] of [[90,['#0c1c35','#3d739d','#102a44']],[45,['#53667a','#e4d9c4','#596576']],[0,['#113051','#5288aa','#122943']]]){
   g.save();g.translate(0,y-65);
   const tela=g.createLinearGradient(0,0,398,80);
   for(let i=0;i<=12;i++)tela.addColorStop(i/12,colores[i%3]);
   trazo(g,'M0 25Q225 224 425 -145L426 -48Q247 308 0 90Z','#101726',2,tela);
   trazo(g,'M0 75Q220 287 425 -72','#fbd8ab40',4);
   if(y===90)trazo(g,'M0 90Q247 308 426 -48','#c48b42',5);
   g.restore();
  }
 });
 const alto={
  luz:[-9,27,11],tono:'#11173126',brillos:[280,626,900,1340],
  fondo(t,dx){
   luces(dx,[[800,203,250,245,.32],[800,106,1130,268,.22,rosa]]);
  },
  piso(t,dx,y){
   add(()=>{
    for(const lado of [-1,1]){
     const x0=800+dx+lado*660,z=10+2*Math.cos(t*.52+lado);
     const p=proj(lado*(4.7+4.3*Math.sin(.47*t+lado)),0,z);
     const largo=Math.hypot(x0-p.x,p.y-y);
     c.save();c.translate(x0,y);c.rotate(Math.atan2(x0-p.x,p.y-y));
     spr(cristal,0,largo*.64,226,largo*1.32,.43);c.restore();
     spr(azul,p.x,p.y,4*p.s,2*p.s,.56);
    }
   });
  },
  frente(t,ox){
   for(const lado of [-1,1]){
    c.save();c.translate(800+lado*882+ox,-49+viewY*1.7);c.scale(-lado,1+.024*Math.sin(1.7*t+lado));
    c.drawImage(pano,0,0);c.restore();
   }
  }
 };
 return {obelisco,avenida,plaza,interior,mayo,alto};
}
