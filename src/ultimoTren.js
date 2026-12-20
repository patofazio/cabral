'use strict';
/* Misión especial de Constitución: «Último tren».
   Oleada 1 · Recuperar los accesos. Oleada 2 · Cubrir la evacuación. Oleada 3 · Proteger la partida.
   2.0 Alpha 1: motor, escenario con el tren detenido y la primera oleada completa.
   Las oleadas 2 y 3 mantienen el despeje clásico hasta las próximas alphas. */
Misiones.registrar('constitucion',{
 nivel(){Ferrocarril.preparar();Evacuacion.preparar()},
 oleada(n){
  Evacuacion.configurar(n);Ferrocarril.abrir(n<3);
  if(n===1)Misiones.hablar('Cabral, el último tren sigue en el andén. Nos toca mantener abierta la estación.');
  else if(n===2)Misiones.hablar('¡Están entrando por el acceso oeste! ¡Cubran la evacuación!');
  else Misiones.hablar('¡Todos a bordo! ¡Protejan la formación hasta que salga!');
 },
 paso(dt){Ferrocarril.paso(dt);Evacuacion.paso(dt)},
 objetivo(quedan){
  if(round!==1)return null;
  const total=baseOleada.total,hechos=Math.max(0,total-quedan);
  if(boss)return null;
  return quedan?'DESPEJÁ LOS ACCESOS · '+hechos+'/'+total:'ACCESOS DESPEJADOS';
 },
 progreso(){
  if(round!==1||!baseOleada.total)return null;
  const quedan=queue.length+foes.filter(f=>!f.dead).length;
  return 1-quedan/baseOleada.total;
 },
 cierre(n){if(n===1)Misiones.hablar('Accesos despejados. Que siga subiendo la gente.')},
 fondo(){
  // Mismo desplazamiento que la fachada: el tren y la gente quedan detrás de las rejas.
  c.save();c.translate(viewX-camX*(sc.base-sc.hor)/sc.camH,viewY);c.clip(VANO_ANDEN);
  Ferrocarril.dibujar();Ferrocarril.anden();Evacuacion.dibujar();rejasAnden();
  c.restore();
 },
 piso(){Ferrocarril.reflejos(viewX-camX*(sc.base-sc.hor)/sc.camH,sc.base+viewY)},
 guardar(){return {tren:Ferrocarril.guardar(),evacuacion:Evacuacion.guardar()}},
 restaurar(d){Ferrocarril.restaurar(d.tren);Evacuacion.restaurar(d.evacuacion)}
});
