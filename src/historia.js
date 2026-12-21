'use strict';
/* El relato de la campaña. Cada nivel abre con un parte: título, situación y lo nuevo que hay que saber. */
const PARTES=[
 ['Último tren','La Legión tomó los accesos de Constitución en una sola noche. En el andén quedó detenido el último tren de evacuación y la gente todavía intenta subir. Cabral y su unidad tienen que mantener abierta la estación hasta que la formación consiga salir.',
  'Cubrite con {cubrir}, rodá con {rodar}. Agachado también podés tirar, pero te asomás. Si te cae una granada cerca, devolvela con {granada}.',
  'Despejá los accesos, cubrí la evacuación y protegé la partida del tren.'],
 ['Kilómetro cero','Ríos confirma que el Congreso resiste. El convoy de Sosa espera junto al Obelisco. Desde los edificios, un tirador de élite de la Legión controla la 9 de Julio. Acosta te va a marcar las ventanas.',
  'Recargá con {recargar} entre oleadas. Si ves una línea verde, cubrite con {cubrir} antes de que se vuelva blanca.',
  'Cruzá la avenida, cazá a los tiradores y abatí a «El Vigía».'],
 ['Luces en la avenida','Los cafés de Avenida de Mayo quedaron con las mesas puestas. Al fondo asoma la cúpula. El Capitán de la Legión trae una columna blindada. Sosa viene detrás. Buscá las franjas rojas enemigas.',
  'Concentrá el fuego en una rueda o la rejilla naranja. Cubrite cuando late la lente roja de la torreta. El último tiro del Capitán rompe los sacos.',
  'Cortá los desembarcos, frená cuatro blindados y vencé al Capitán.'],
 ['Bajo la cúpula','La Legión descarga todo contra el Congreso. Adentro hay gente que no llegó a salir. Cabral carga la carabina y encara la plaza bajo la lluvia.',
  'Los que te dan la espalda le tiran al Congreso: bajalos primero. Una bomba en la puerta es lo que más daño hace. Si cae un mortero, rodá.',
  'Defendé el Congreso, eliminá a los observadores y no dejes que vuelen la puerta.'],
 ['Pasos perdidos','La Legión cortó la alimentación del Salón. Una técnica va a reparar la caja de emergencia al reparo de tu parapeto. Cubrila. La radio apenas se escucha.',
  'Sin apoyo aéreo. En el apagón, la linterna sigue tu mira. Los fogonazos delatan a los enemigos.',
  'Despejá el salón, sobreviví al apagón y protegé a la técnica hasta recuperar la luz.'],
 ['La plaza de todos','El Congreso está a salvo. La Legión te cerró la Plaza de Mayo, frente a una Casa Rosada con todas las luces prendidas. Sosa viene con refuerzos, pero no sabe dónde estás.',
  'Prendé las balizas de un tiro en el botón rojo. Si te sigue el faro del helicóptero, rodá. Los motores al rojo reciben más daño.',
  'Resistí el cerco, guiá a Sosa con las tres balizas y derribá el helicóptero del Capitán.'],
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
 Personajes.parte($('#parteTexto'),wave>=2&&wave<=4);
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
