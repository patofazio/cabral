'use strict';
/* El relato de la campaña. Cada nivel abre con un parte: título, situación y lo nuevo que hay que saber. */
const PARTES=[
 ['Último tren','La Legión tomó los accesos de Constitución en una sola noche. En el andén quedó detenido el último tren de evacuación y la gente todavía intenta subir. Cabral y su unidad tienen que mantener abierta la estación hasta que la formación consiga salir.',
  'Cubrite con {cubrir}, rodá con {rodar}. Agachado también podés tirar, pero te asomás. Si te cae una granada cerca, devolvela con {granada}.',
  'Despejá los accesos, cubrí la evacuación y protegé la partida del tren.'],
 ['Kilómetro cero','En la radio vuelve una voz: el Congreso todavía resiste. Para llegar hay que cruzar la avenida más ancha del mundo, y los tiradores de la Legión ya la tienen medida.',
  'Entre oleadas el arma no se carga sola: recargá con {recargar}. La línea verde es un tirador; cuando se pone blanca, dispara.'],
 ['Luces en la avenida','Los cafés de Avenida de Mayo quedaron con las mesas puestas. Al fondo asoma la cúpula. En el medio espera un capitán que no piensa dejar pasar a nadie.',
  'Las automáticas se recalientan: tirá en ráfagas o se traban. A los pesados, en la cabeza.'],
 ['Bajo la cúpula','Cien metros hasta las escalinatas. Adentro hay gente que no llegó a salir. Cabral carga la carabina y encara la plaza bajo la lluvia.',
  'La ciudad se cae a pedazos: cuando veas la zona roja, salí de ahí.'],
 ['El salón de los pasos perdidos','Se pelea columna por columna, entre los candelabros encendidos. Las paredes tapan la radio y los aviones no llegan hasta acá. Por primera vez en la noche, Cabral está solo.',
  'Sin apoyo aéreo en este nivel. Guardá la furia para la última oleada.'],
 ['La plaza de todos','El Congreso está a salvo. La Legión retrocede hacia el río y se hace fuerte en Plaza de Mayo, frente a una Casa Rosada con todas las luces prendidas.',
  'Hay otro capitán entre ellos. Ya tenés la pesada: hacela valer.'],
 ['El último balcón','Desde el Cabildo se ve todo: la plaza, las fogatas y al Comandante juntando lo que le queda. Es la última noche de la Legión. O la tuya.',
  'El Comandante aprende de vos: no te quedes quieto. Cuando se agote, marcale los F-16 con {apoyo}.']
];
const EPILOGO='Amanece sobre el río. La plaza quedó en silencio y la bandera sigue arriba. Cuando le preguntaron el nombre, dio uno solo, que ya estaba en la historia: Cabral.';
// Cada acción se nombra con el control que tenés en la mano.
const BOTONES={
 teclado:{cubrir:'S',rodar:'ESPACIO',granada:'G',apoyo:'E',recargar:'R',disparar:'CLIC',apuntar:'MOUSE',mover:'A D',correr:'SHIFT',camara:'V',furia:'Q',saltear:'ENTER'},
 mando:{cubrir:'LT',rodar:'A',granada:'RB',apoyo:'LB',recargar:'X',disparar:'RT',apuntar:'STICK DER.',mover:'STICK IZQ.',correr:'STICK A FONDO',camara:'B',furia:'Y',saltear:'BACK'},
 tactil:{cubrir:'CUBRIR',rodar:'RODAR',granada:'GRANADA',apoyo:'AVIONES',recargar:'RECARGA',disparar:'TOCÁ',apuntar:'DEDO',mover:'◀ ▶',correr:'◀ ▶',camara:'VISTA',furia:'FURIA',saltear:'SALTEAR'}
};
const boton=a=>BOTONES[entrada][a];
const ROMANOS=['I','II','III','IV','V','VI','VII'];
function presentarParte(){
 const [titulo,texto,dato,objetivo]=PARTES[wave-1];
 $('#parteObjetivo').hidden=!objetivo;$('#parteObjetivo').textContent=objetivo||'';
 $('#parteCap').textContent='CAPÍTULO '+ROMANOS[wave-1]+'  ·  '+sc.name;
 $('#parteTitulo').textContent=titulo;$('#parteTexto').textContent=texto;$('#parteDato').textContent=dato.replace(/\{(\w+)\}/g,(_,a)=>boton(a));
 show('parte');
}
// Grado con el que termina la partida: pesa hasta dónde llegaste y cómo tiraste.
const GRADOS=['RECLUTA','SOLDADO','CABO','SARGENTO','GRANADERO','SOLDADO HEROICO'];
function grado(gano){
 let n=gano?3:campaign?Math.floor(waveNumber()/(total()*roundsPerStage)*3):challenge?1:Math.min(3,Math.floor(wave/4));
 if(stat.shots>30&&stat.hits/stat.shots>=.5)n++;
 if(stat.kills>15&&stat.heads/stat.kills>=.3)n++;
 if(gano&&!stat.reintentos)n++;
 return GRADOS[Math.min(gano?5:4,n)];
}
