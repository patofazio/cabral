'use strict';
// La recarga comparte las coordenadas del arma y el reloj de los tres sonidos.
// Se usa el mismo recorte del atlas que para la radio, ya convertido a Canvas.
function gestoRecarga(){
 if(reload<=0||roll>0||radio||window.reducedMotion)return 0;
 const p=1-reload/reload0;
 return smooth(p/.12)*smooth((1-p)/.15);
}

function fasesRecarga(p){
 // Sale el cargador vacío, entra el nuevo y la mano sube a accionar el cierre.
 const sale=p<.29,retira=sale?smooth((p-.08)/.21):smooth((.50-p)/.21);
 const cierre=smooth((p-.56)/.15),tiron=smooth((p-.71)/.09)*smooth((.86-p)/.06);
 return {sale,retira,cierre,tiron};
}
function drawGlove(p){
 const pesada=wave>=6,corta=wave<3;
 const ancho=pesada?116:corta?44:64,largo=pesada?94:corta?108:150;
 const {sale,retira,cierre,tiron}=fasesRecarga(p);
 const fuera=1-gestoRecarga(),altura=pesada?114:corta?157:136;
 const dx=-(pesada?103:corta?53:83)-retira*122-fuera*95;
 const dy=altura+retira*284+fuera*255;
 c.save();
 if(p<.61){
  c.save();c.translate(dx,dy);c.rotate(-.18*retira);
  c.globalAlpha=smooth((.61-p)/.11);
  const metal=c.createLinearGradient(-ancho/2,0,ancho/2,0);
  for(const [s,col] of [[0,'#090e18'],[.1,'#697074'],[.19,'#363d42'],[.71,'#161c22'],[.88,'#394047'],[1,'#0b0f19']])metal.addColorStop(s,col);
  c.fillStyle=metal;c.strokeStyle='#060910';c.lineWidth=3;
  c.beginPath();c.roundRect(-ancho/2,0,ancho,largo,5);c.fill();c.stroke();
  c.fillStyle='#0b1118';c.fillRect(-ancho/2-3,largo-9,ancho+6,12);
  for(let y=14;y<largo-12;y+=15){
   c.fillStyle='#111720';c.fillRect(-ancho*.34,y,ancho*.68,4);
   c.fillStyle='#586067';c.fillRect(-ancho*.34,y+4,ancho*.68,1);
  }
  if(!sale){
   // El cartucho asoma hasta que entra en el alojamiento.
   c.fillStyle='#b97932';c.fillRect(-ancho*.38,-9,ancho*.76,11);
   c.fillStyle='#ffdc83';c.fillRect(-ancho*.36,-7,ancho*.69,3);
  }
  c.restore();
 }
 // El cierre de los fusiles queda al costado de la óptica.
 const lateral=corta?12:pesada?63:wave===3?16:-9;
 c.translate(dx+lateral*cierre,dy+36-cierre*(corta?102:81)+tiron*45);
 c.rotate(-.18*retira-.33*cierre);
 c.scale(1+.16*cierre,1+.16*cierre);
 c.drawImage(mano(),-300,-55,345,320);
 c.restore();
}
window.drawGlove=drawGlove;
