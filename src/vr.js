'use strict';
/* CABRAL en realidad virtual · prototipo para Meta Quest 2 (Estación Constitución).
   El juego ya proyecta todo con una sola cámara en metros. En VR se dibuja dos veces por cuadro, una por
   ojo, con la cámara puesta donde está cada ojo. Esa imagen es el fondo del combate: los soldados quedan a
   su profundidad real porque cada ojo los ve desde donde está. Alrededor hay una escena 3D propia: los sacos
   a medio metro, el piso mojado, utilería, edificios en la niebla y lluvia. Las granadas que te tiran caen
   entre vos y los sacos, y se agarran con la mano. El disparo sale del control: la prueba de impacto usa la
   recta del cañón. */
const VR=(()=>{
 const D=NEARZ,K=.0046,ZREF=9,ANCHO=1600*D/F,ALTO=900*D/F;
 const AGACHE=.24,PARAR=.17; // metros por debajo de la altura de pie para cubrirse y para volver
 const SACOS_Z=-.55,SACOS_BAJO=.32,BAJADA=.5,AGARRE=.4;
 const NIEBLA=[.03,.05,.08];
 const alturas=new Map(Object.values(SCENES).map(s=>[s,s.camH]));
 const altura=()=>alturas.get(sc)??sc.camH;
 const aleatorio=Math.random;
 const azar=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 let activo=false,sesion=null,prueba=null,gl=null,R=null,capa=null,base=null,espacio=null,tipoEspacio='local-floor',calibrar=true,detenido=false;
 let parado=1.62,piso=0,cabeza=[0,1.62,0],fisica=[0,1.62,0],xPalanca=800,ventanaX=0,mira=null,blanco=null,espera=true,agachado=false,oleadaVR=1,desde=0;
 let agacheBoton=false,bajada=0;
 let cadencia=1,cuenta=0,acumulado=0,costo=0,ultimo=0,cambioCadencia=0,hz=72;
 const manos={left:null,right:null},antes={},sostiene=new Set(),huella={left:[],right:[]};

 // ───────── enganches con el juego ─────────
 // Las funciones declaradas en los otros archivos son globales: se envuelven sin tocar su código.
 const juego={camera,shoot,throwNade,callStrike,pause,nextWave,wound,frame,player,tumble,parapet,drawNade,show};
 camera=function(dt){
  if(!activo)return juego.camera(dt);
  walk3=K;yaw=lookX=0;ponerCamara(cabeza);
  if(blanco){const p=proj(blanco.X,blanco.Y,blanco.Z);aim.x=p.x;aim.y=p.y}else{aim.x=-999;aim.y=-999}
 };
 shoot=function(){
  if(!activo)return juego.shoot();
  if(!conArma(mira,juego.shoot))return;
  ubicarVaina(casings.at(-1),manos.right.rayo);
  pulso(manos.right,.5,30);
 };
 throwNade=function(){if(!activo)return juego.throwNade();conArma(mira,juego.throwNade)};
 callStrike=function(){if(!activo)return juego.callStrike();conArma(mira,juego.callStrike)};
 pause=function(){if(!activo)juego.pause()}; // en VR no hay pausa: salir del casco termina la sesión
 nextWave=function(control){juego.nextWave(control);if(activo){xPalanca=800;x=800+cabeza[0]/K}};
 wound=function(n,from){const antes=hp;juego.wound(n,from);if(activo&&hp<antes){pulso(manos.left,.8,90);pulso(manos.right,.8,90)}};
 frame=function(t){if(activo){detenido=true;return}juego.frame(t)};
 player=function(){if(!activo)juego.player()}; // el arma está en la mano
 tumble=function(){return activo?0:juego.tumble()};
 parapet=function(){if(!activo)juego.parapet()}; // los sacos son 3D y están al alcance
 drawNade=function(n){if(activo&&n.foe&&(n.st!=='fly'||n.Z<6))return;juego.drawNade(n)}; // las que llegan hasta vos son 3D
 show=function(s){juego.show(s);desde=performance.now();botonVR.hidden=s!=='ready'||!modo};

 // ───────── cámaras ─────────
 // Ojo en el espacio calibrado (metros, la cabeza de pie en x=0, z=0, mirando a -z) → cámara del juego.
 // Horizontal es exacto. Vertical se aproxima con una profundidad de referencia: así el piso pintado
 // no se despega de los pies. El tiro usa la misma aproximación, para pegar donde se ve.
 function ponerCamara(e){camX=ventanaX+e[0];viewX=e[0]*F/D;viewY=(parado-e[1])*F*(1/D-1/ZREF);sc.camH=altura()}
 function cajas(){ // lo que el juego calcula al dibujar y usa para saber qué tocó la bala
  for(const f of foes)poseFoe(f);
  for(const v of covers)v.box=boxOf(v.e,proj(v.X,0,v.Z));
  for(const b of drums)b.box=boxOf(b.e,proj(b.X,0,b.Z));
  for(const d of drops)d.box=boxOf(ART.props[d.type],proj(d.X,d.y,d.Z),1.25);
  for(const n of nades)if(n.st==='fly'&&n.Z>.5){const p=proj(n.X,n.Y,n.Z);n.sx=p.x;n.sy=p.y;n.sr=clamp(p.s*.44,54,150)*.3}
 }
 const guardar=()=>[camX,viewX,viewY,sc.camH,aim.x,aim.y];
 const reponer=g=>{[camX,viewX,viewY,sc.camH,aim.x,aim.y]=g};
 // Una recta del espacio de la sala, llevada al plano Z=0: desde ahí el juego la trata como una cámara más.
 function recta(r){
  if(!r)return null;
  const h0=altura(),O=[ventanaX+r[12],r[13]-parado+h0,-r[14]],dx=-r[8],dy=-r[9],dz=r[10];
  if(dz<.1)return null; // apunta para atrás o al piso de la sala
  const bx=dx/dz,b=dy/dz,baja=parado-cabeza[1],m=b-baja/ZREF,camH=O[1]-b*O[2]+baja,ax=O[0]-bx*O[2];
  return{camX:ax,camH,bx,m,x:800+bx*F,y:sc.hor-m*F};
 }
 function conArma(q,fn){
  if(!q)return false;
  const g=guardar();camX=q.camX;viewX=viewY=0;sc.camH=q.camH;aim.x=q.x;aim.y=q.y;cajas();
  try{fn()}finally{reponer(g)}
  return true;
 }
 function apuntar(){
  mira=recta(manos.right?.rayo);blanco=null;if(!mira)return;
  let Z=20;
  conArma(mira,()=>{
   const o=[...foes.filter(f=>!f.dead&&f.pose&&Math.abs(aim.x-f.pose.px)<f.pose.r*1.5&&aim.y>f.pose.hy-f.pose.hr&&aim.y<f.pose.gy),
    ...covers.filter(v=>v.hp>0&&inCover(v,aim.x,aim.y))].sort((a,b)=>a.Z-b.Z)[0];
   Z=o?o.Z:F/clamp((aim.y-sc.hor)/sc.camH,40,160);
  });
  blanco={X:mira.camX+mira.bx*Z,Y:mira.camH+mira.m*Z,Z};
 }

 // ───────── granadas en la mano ─────────
 // Las del enemigo caen arriba de los sacos, frente al tramo donde estás: se ven y se agarran estirando la mano.
 const sala=gx=>(gx-xPalanca)*K;
 const altoSacos=i=>{const est=sacos[clamp(i,0,4)];return est?Math.max(.4,parado-piso-SACOS_BAJO-(est===1?.25:0)):.35};
 function lugarGranada(n){
  if(n.mano){const m=manos[n.mano]?.agarre;if(m)return[m[12],m[13],m[14]]}
  const t=n.t||0,salto=n.st==='land'?Math.abs(Math.sin(Math.min(t,.52)/.26*Math.PI))*(t<.26?.13:t<.52?.05:0):0;
  const suelo=[sala(n.gx),piso+altoSacos(tramo(n.gx))-.1+salto,SACOS_Z+.06];
  if(n.st==='land')return suelo;
  const s=clamp((n.Z-NEARZ)/(6-NEARZ),0,1),lejos=[n.X-ventanaX,n.Y-altura()+parado,-n.Z];
  return suelo.map((v,i)=>lerp(v,lejos[i],s*s));
 }
 const enMano=()=>nades.filter(n=>n.foe&&n.mano);
 function agarrar(lado,si,cerca){
  const sost=nades.find(n=>n.foe&&n.mano===lado);
  if(sost){if(!si)tirar(sost,lado);return true}
  if(!si||!manos[lado])return false;
  const m=manos[lado].agarre,p=[m[12],m[13],m[14]];
  const n=nades.filter(n=>n.foe&&n.st==='land'&&!n.mano).map(n=>[n,Math.hypot(...lugarGranada(n).map((v,i)=>v-p[i]))]).sort((a,b)=>a[1]-b[1])[0];
  if(!n||!cerca&&n[1]>AGARRE)return false;
  n[0].mano=lado;SFX.clink(0);pulso(manos[lado],.6,50);return true;
 }
 function tirar(n,lado){ // la dirección sale del envión de la mano; si casi no se movió, de hacia dónde apunta
  n.mano=null;const m=manos[lado];if(!m)return;
  const h=huella[lado],v=h.length>4?[0,1,2].map(i=>(h.at(-1)[i]-h[0][i])/Math.max(.016,(h.at(-1)[3]-h[0][3]))):[0,0,0],vel=Math.hypot(...v);
  let z;
  if(vel>1.1){const d=[v[0],v[1]+vel*.15,v[2]],l=Math.hypot(...d);z=d.map(c=>-c/l)}
  else z=m.rayo?[m.rayo[8],m.rayo[9],m.rayo[10]]:[0,0,1];
  const o=m.agarre,q=recta(new Float32Array([1,0,0,0,0,1,0,0,...z,0,o[12],o[13],o[14],1]));
  if(!q||vel<.4&&!m.rayo){n.gx=x;return} // la soltaste: queda a tus pies
  conArma(q,()=>{const p=aimWorld();
   Object.assign(n,{foe:false,st:'fly',t:0,T:.72,X0:nearX(n.gx),Y0:restY(),Z0:NEARZ,X1:p.X,Z1:p.Z});
   points+=150;charge(15);confirmarGranada();medalla('devuelta');SFX.toss();
  });
  pulso(m,.4,40);
 }

 // ───────── un cuadro del juego ─────────
 function logica(dt){
  entrada='teclado'; // con el control la bala va exactamente a la mira
  ventanaX=(xPalanca-800)*K;
  const juega=!espera&&(state==='play'||state==='win');
  if(juega)x=xPalanca+cabeza[0]/K; // moverse de verdad también te corre en el juego
  apuntar();
  if(juega){
   const antes=nades.filter(n=>n.foe&&n.st==='land').length,n=Math.max(1,Math.ceil(dt/.0334));
   try{for(let i=0;i<n;i++)tick(dt/n)}finally{sc.camH=altura()}
   xPalanca=x-cabeza[0]/K;ventanaX=(xPalanca-800)*K;
   for(const g of enMano())g.gx=x; // la que tenés en la mano te sigue
   if(nades.filter(n=>n.foe&&n.st==='land').length>antes)for(const l of['left','right'])pulso(manos[l],.35,60);
   if(shake>.25)for(const l of['left','right'])pulso(manos[l],Math.min(1,shake),40); // la sacudida pasa a las manos
  }
 }
 function dibujarOjo(e,semilla){
  ponerCamara(e);for(const f of foes)poseFoe(f);
  if(blanco){const p=proj(blanco.X,blanco.Y,blanco.Z);aim.x=p.x;aim.y=p.y}else{aim.x=-999;aim.y=-999}
  const s=[shake,corte,agacheV,asomoV];shake=corte=agacheV=asomoV=0; // nada de sacudir la cámara dentro del casco
  Math.random=azar(semilla); // los dos ojos ven las mismas chispas
  try{draw(true)}finally{Math.random=aleatorio;[shake,corte,agacheV,asomoV]=s;sc.camH=altura()}
 }
 function actualizar(dt,ojos){
  acumulado+=dt;postura(dt);botones();
  if(++cuenta<cadencia)return;cuenta=0;
  const t0=performance.now(),semilla=aleatorio()*4294967296|0;
  logica(acumulado);acumulado=0;
  ojos.forEach((e,i)=>{dibujarOjo(e,semilla);subir(R.ojo[i],canvas)});
  tablero();subir(R.tablero,tab.cv);
  if(mostrarCartel()){cartel();subir(R.cartel,car.cv)}
  const ms=performance.now()-t0;costo=costo?lerp(costo,ms,.08):ms;
  // Si no llega a 72 cuadros, el combate se actualiza a la mitad o a un tercio.
  // El casco sigue dibujando la escena 3D a ritmo completo: girar la cabeza no se traba.
  const tope=1000/hz-5.5;
  if(t0-cambioCadencia>1500){
   if(costo>tope*cadencia&&cadencia<3){cadencia++;cambioCadencia=t0}
   else if(cadencia>1&&costo<tope*(cadencia-1)*.7){cadencia--;cambioCadencia=t0}
  }
 }
 function postura(dt){ // se mide con la cabeza de verdad, no con la bajada del botón
  const baja=parado-fisica[1];
  if(!agachado&&baja>AGACHE)agachado=true;else if(agachado&&baja<PARAR)agachado=false;
  if(fisica[1]>parado)parado+=(fisica[1]-parado)*Math.min(1,dt*.6); // si al calibrar estabas encorvado
 }
 // Agacharse con el botón baja la vista detrás de los sacos; al tirar te asomás por encima.
 function bajar(dt){
  const meta=agacheBoton&&!espera&&state==='play'&&!muerte?BAJADA*(1-.78*asomo):0;
  bajada=damp(bajada,meta,9,dt);return bajada;
 }
 const correr=(m,b)=>{if(!m)return m;const c=Float32Array.from(m);c[13]-=b;return c};
 function recordar(dt){for(const l of['left','right']){const m=manos[l]?.agarre,h=huella[l];if(!m){h.length=0;continue}h.push([m[12],m[13],m[14],performance.now()/1000]);while(h.length>6)h.shift()}}

 // ───────── controles ─────────
 const mantener=(k,si)=>{if(si&&!sostiene.has(k)){sostiene.add(k);press(k)}else if(!si&&sostiene.has(k)){sostiene.delete(k);keys.delete(k)}};
 const tocar=k=>{press(k);keys.delete(k)};
 function botones(){
  const P=manos.right?.pad,L=manos.left?.pad;
  const bt=(p,i)=>!!p?.buttons[i]?.pressed,eje=(p,i)=>p?.axes[i]||0;
  const flanco=(id,si)=>{const f=si&&!antes[id];antes[id]=si;return f};
  const clic=prueba&&sim.clic,fuego=prueba?sim.fuego||clic:bt(P,0),cubre=prueba?sim.derecho:bt(P,1);sim.clic=false; // un clic corto vale un cuadro
  const gripD=bt(P,1),gripI=bt(L,1),agarraSim=prueba&&(sim.agarra||sim.teclas.has('KeyF'));
  const gatillo=flanco('g',fuego)||clic,a=flanco('a',bt(P,4)),b=flanco('b',bt(P,5)),xx=flanco('x',bt(L,4)),y=flanco('y',bt(L,5)),
   cubrir=flanco('d',cubre),rodar=flanco('r',gripI),recal=flanco('c',bt(L,3)),lx=eje(L,2);
  if(recal)calibrar=true;
  if(espera){if(gatillo){espera=false;SFX.wave()}return}
  if(state!=='play'){
   for(const k of[...sostiene])mantener(k,false);
   for(const n of enMano())n.mano=null;agacheBoton=false;
   if(performance.now()-desde<900)return;
   if(gatillo)empezar(oleadaVR);else if(b&&state==='win'&&oleadaVR<3)empezar(oleadaVR+1);else if(y)salir();
   return;
  }
  // El grip agarra si hay una granada al alcance; si no, el derecho te agacha y el izquierdo rueda.
  const agarraD=prueba?agarrar('right',agarraSim,true):agarrar('right',gripD&&(antes.d0||cubrir),false);
  const agarraI=!prueba&&agarrar('left',gripI&&(antes.r0||rodar),false);
  antes.d0=agarraD&&gripD;antes.r0=agarraI&&gripI;
  if(cubrir&&!agarraD)agacheBoton=!agacheBoton;
  mantener('fire',fuego);mantener('KeyS',agachado||agacheBoton);
  mantener('KeyA',lx<-.5);mantener('KeyD',lx>.5);
  if(a)tocar('KeyR');if(b)tocar('KeyG');if(xx)tocar('KeyQ');if(y)tocar('KeyE');if(rodar&&!agarraI)tocar('Space');
 }
 function pulso(m,fuerza,ms){if(opciones.movimiento)return;m?.pad?.hapticActuators?.[0]?.pulse?.(fuerza,ms)?.catch?.(()=>{})}

 // ───────── partida ─────────
 function empezar(n){
  oleadaVR=n;for(const k of[...sostiene])mantener(k,false);agacheBoton=false;
  jugarNivel(1,n);fpv=true;walk3=K;keys.clear();
  for(const f of foes)poseFoe(f);
 }
 function comenzar(){
  activo=true;espera=true;calibrar=true;cadencia=1;cuenta=0;costo=0;ultimo=0;acumulado=0;agachado=false;agacheBoton=false;bajada=0;
  for(const k in antes)delete antes[k];
  empezar(1);
 }
 function terminar(){
  if(!activo)return;activo=false;
  for(const k of[...sostiene])mantener(k,false);
  prueba?.cv.remove();prueba=null;sesion=null;Math.random=aleatorio;sc.camH=altura();
  inicio();
  if(detenido){detenido=false;last=0;requestAnimationFrame(frame)}
 }
 function salir(){if(sesion)sesion.end().catch(terminar);else terminar()}

 // ───────── WebGL ─────────
 const M={
  id(){const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m},
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
  tr(x,y,z){const m=M.id();m[12]=x;m[13]=y;m[14]=z;return m},
  esc(x,y,z){const m=M.id();m[0]=x;m[5]=y;m[10]=z;return m},
  rx(a){const m=M.id(),c=Math.cos(a),s=Math.sin(a);m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m},
  ry(a){const m=M.id(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m},
  rz(a){const m=M.id(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m},
  persp(fy,asp,n,f){const m=new Float32Array(16),t=1/Math.tan(fy/2);m[0]=t/asp;m[5]=t;m[10]=(f+n)/(n-f);m[11]=-1;m[14]=2*f*n/(n-f);return m},
  cadena(...ms){return ms.reduce((a,b)=>M.mul(a,b))}
 };
 const VS=`attribute vec3 p;attribute vec2 u;attribute vec3 n;uniform mat4 mvp,modelo;varying vec2 vu;varying float luz,dist;
void main(){vu=u;vec3 N=normalize((modelo*vec4(n,0.)).xyz);luz=.5+.5*max(dot(N,normalize(vec3(.35,.85,.4))),0.);gl_Position=mvp*vec4(p,1.);dist=gl_Position.w;}`;
 const FS=`precision mediump float;uniform sampler2D tex;uniform vec4 color;uniform vec3 niebla;uniform float usaTex,ilum,densidad,borde;varying vec2 vu;varying float luz,dist;
void main(){vec4 c=color;if(usaTex>.5)c*=texture2D(tex,vu);
if(borde>0.)c*=smoothstep(0.,borde,vu.x)*smoothstep(0.,borde,1.-vu.x)*smoothstep(0.,borde*1.6,vu.y)*smoothstep(0.,borde*1.4,1.-vu.y);
if(c.a<.004)discard;c.rgb*=mix(1.,luz,ilum);c.rgb=mix(c.rgb,niebla*c.a,1.-exp(-densidad*dist));gl_FragColor=c;}`;
 const LLUVIA=320;
 function prepararGL(g){
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o};
  const pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,VS));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));
  g.bindAttribLocation(pr,0,'p');g.bindAttribLocation(pr,1,'u');g.bindAttribLocation(pr,2,'n');g.linkProgram(pr);
  if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pr));
  const U={};for(const k of['mvp','modelo','tex','color','usaTex','ilum','niebla','densidad','borde'])U[k]=g.getUniformLocation(pr,k);
  // cuadrado y cubo de lado 1, centrados: posición, uv, normal
  const v=[];
  for(const [i,j]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])v.push(i*.5,j*.5,0,(i+1)/2,(1-j)/2,0,0,1); // cuadrado en z=0, arriba la fila 0 del lienzo
  const cara=(n,a,b)=>{const c=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];for(const [i,j]of c){const q=[0,1,2].map(k=>(n[k]+a[k]*i+b[k]*j)*.5);v.push(...q,(i+1)/2,(1-j)/2,...n)}};
  cara([0,0,1],[1,0,0],[0,1,0]);cara([0,0,-1],[-1,0,0],[0,1,0]);cara([1,0,0],[0,0,-1],[0,1,0]);cara([-1,0,0],[0,0,1],[0,1,0]);cara([0,1,0],[1,0,0],[0,0,-1]);cara([0,-1,0],[1,0,0],[0,0,1]);
  const buf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.STATIC_DRAW);
  const gotas=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,gotas);g.bufferData(g.ARRAY_BUFFER,LLUVIA*16*4,g.DYNAMIC_DRAW);
  const textura=fuente=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);
   for(const [k,v] of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);
   t.listo=false;if(fuente)subirA(g,t,fuente);return t};
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  g.useProgram(pr);g.uniform1i(U.tex,0);g.uniform3fv(U.niebla,NIEBLA);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  const r={g,U,buf,gotas,ojo:[textura(),textura()],tablero:textura(),cartel:textura(),fogonazo:textura(FLASH[0]),
   piso:textura(PISO()),fachada:textura(FACHADA()),herida:textura(HERIDA()),granada:textura(IMGslice(ART.props.g0)),humo:textura(PUFF.smoke[0]),
   luz:textura(GLOW.naranja),rojo:textura(GLOW.rojo),sacos:[0,1,2].map(e=>textura(SACOS3D(e))),props:{}};
  for(const n of new Set(UTILERIA.map(u=>u[2])))r.props[n]=textura(recorte(ART.props[n+'_l']));
  atributos(g,buf);return r;
 }
 function atributos(g,b){g.bindBuffer(g.ARRAY_BUFFER,b);for(const [i,n,o] of[[0,3,0],[1,2,12],[2,3,20]]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,32,o)}}
 function subirA(g,t,cv){g.bindTexture(g.TEXTURE_2D,t);
  if(t.listo&&t.w===cv.width&&t.h===cv.height)g.texSubImage2D(g.TEXTURE_2D,0,0,0,g.RGBA,g.UNSIGNED_BYTE,cv);
  else{g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,cv);t.listo=true;t.w=cv.width;t.h=cv.height}}
 const subir=(t,cv)=>subirA(gl,t,cv);

 // ───────── lo que hay alrededor ─────────
 const recorte=e=>mk(e.w,e.h,g=>g.drawImage(IMG.props,e.x,e.y,e.w,e.h,0,0,e.w,e.h));
 // Un tramo de sacos de 320 px del juego mide 1,47 m. Entero, vencido o reventado.
 const TRAMO=320*K,ALTO_SACOS=[.35,1.05,1.3];
 const SACOS3D=estado=>{
  const ppm=348,W=Math.round(TRAMO*ppm),H=Math.round(ALTO_SACOS[estado]*ppm),fw=2.06*ppm,fh=.53*ppm;
  return mk(W,H,g=>{
   const filas=estado?Math.ceil((H-fh)/150)+1:1;
   for(let f=filas-1;f>=0;f--){
    const y=estado?Math.min(f*150,H-fh):H-fh*.75,ox=-(f%2?260:80);
    g.save();if(!estado){g.translate(0,y);g.scale(1,.75);g.translate(0,-y)}
    g.filter='brightness('+(1-f*.12)+')';g.drawImage(IMG.sprites,BA.x,BA.y,BA.w,BA.h,ox,y,fw,fh);g.drawImage(IMG.sprites,BA.x,BA.y,BA.w,BA.h,ox+fw*.93,y,fw,fh);g.restore();
   }
  });
 };
 const PISO=()=>mk(1024,1024,g=>{
  g.fillStyle='#10151c';g.fillRect(0,0,1024,1024);const r=azar(7);
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){g.fillStyle='rgba('+(18+r()*14|0)+','+(22+r()*14|0)+','+(30+r()*16|0)+',1)';g.fillRect(i*64+1,j*64+1,62,62)}
  for(let i=0;i<70;i++){const x=r()*1024,y=r()*1024,w=40+r()*160;const q=g.createRadialGradient(x,y,0,x,y,w);q.addColorStop(0,'rgba(120,140,170,.16)');q.addColorStop(1,'rgba(120,140,170,0)');g.fillStyle=q;g.fillRect(x-w,y-w,w*2,w*2)}
  const q=g.createRadialGradient(512,512,200,512,512,512);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,1)');g.globalCompositeOperation='destination-out';g.fillStyle=q;g.fillRect(0,0,1024,1024);
 });
 const FACHADA=()=>mk(256,512,g=>{
  g.fillStyle='#0b1018';g.fillRect(0,0,256,512);const r=azar(3);
  for(let y=24;y<500;y+=40)for(let x=14;x<240;x+=34){const on=r();g.fillStyle=on<.22?'rgba(255,176,90,'+(.45+r()*.4)+')':on<.3?'rgba(150,190,255,.3)':'#05080d';g.fillRect(x,y,20,26)}
 });
 const HERIDA=()=>mk(256,256,g=>{const q=g.createRadialGradient(128,128,40,128,128,140);q.addColorStop(0,'rgba(200,0,0,0)');q.addColorStop(1,'rgba(200,10,0,1)');g.fillStyle=q;g.fillRect(0,0,256,256)});
 // utilería pintada del juego: x, z (en la sala, -z hacia la estación) y qué es
 const UTILERIA=[[-3.3,-1.3,'barrera'],[-4.4,1.4,'cajas'],[-3.6,3.9,'tambores'],[3.1,-1.1,'cajas'],[4.3,1.8,'bolsas'],[3.9,4.6,'auto'],[-1.6,5.2,'bolsas'],[1.9,5.6,'barrera'],[-6,-3.2,'columna'],[6.2,-3,'columna']];
 const FAROLES=[[-2.7,2.4],[2.8,2.2],[0,7.2],[-7,-.5],[7,-.8]];
 const EDIFICIOS=[[-15,5,11,15],[15,3,11,17],[-9,17,13,12],[9,18,13,14],[0,24,18,11],[-19,-7,11,19],[19,-8,11,16]];
 const gotas=Array.from({length:LLUVIA},()=>[rand(-7,7),rand(0,7),rand(-7,7),rand(8,11)]),datosLluvia=new Float32Array(LLUVIA*16);
 function lluvia(dt){
  const c=cabeza,v=datosLluvia;
  gotas.forEach((d,i)=>{
   d[1]-=d[3]*dt;if(d[1]<piso){d[1]+=7;d[0]=c[0]+rand(-7,7);d[2]=c[2]+rand(-7,7)}
   if(Math.abs(d[0]-c[0])>7)d[0]=c[0]+rand(-7,7);if(Math.abs(d[2]-c[2])>7)d[2]=c[2]+rand(-7,7);
   v.set([d[0],d[1],d[2],0,0,0,0,1,d[0]+.05,d[1]+.38,d[2],0,0,0,0,1],i*16);
  });
  R.g.bindBuffer(R.g.ARRAY_BUFFER,R.gotas);R.g.bufferSubData(R.g.ARRAY_BUFFER,0,v);atributos(R.g,R.buf);
 }
 const mirando=(x,z)=>Math.atan2(cabeza[0]-x,cabeza[2]-z);

 // arma en el espacio del rayo del control (-z hacia adelante): centro, tamaño y color
 const PISTOLA=[[0,.012,-.03,.032,.036,.19,[.17,.18,.2]],[0,-.004,-.03,.026,.012,.17,[.1,.1,.11]],[0,-.05,.04,.03,.1,.045,[.22,.15,.1]],[0,-.03,0,.006,.03,.03,[.08,.08,.08]],[0,.035,-.115,.006,.008,.006,[1,.55,.15]]];
 const BOCA=[0,.012,-.13];
 // El origen queda en la sala al disparar. Cada ojo lee la misma trayectoria,
 // incluso si después el jugador gira la muñeca o se agacha.
 const pxMetro=GRAVEDAD_VAINA/9.81;
 function ubicarVaina(q,r){
  const puerto=M.mul(r,M.tr(.018,.016,-.025)),boca=M.mul(r,M.tr(...BOCA));
  q.x=800+puerto[12]*pxMetro;
  q.sala={x:puerto[12],z:puerto[14],dx:r[0],dz:r[2],inicio:q.x,boca};
  q.vy*=.6;q.vx*=.55;
  q.piso=q.y+Math.max(0,puerto[13]-piso)*pxMetro;
 }
 function efectosArma(){
  if(window.reducedMotion)return;
  for(const q of casings){
   const s=q.sala;if(!s)continue;
   const d=(q.x-s.inicio)/pxMetro,y=piso+.006+(q.piso-q.y)/pxMetro;
   dibujar(M.cadena(M.tr(s.x+d*s.dx,y,s.z+d*s.dz),M.rz(q.r),M.esc(.009,.021,.009)),[.95,.68,.24,1]);
   const u=(VIDA_VAINA-q.life)/.38;
   if(u>=1||furyT>0||heat>.38)continue;
   const b=s.boca,k=.04+.12*u,a=ARMAS_WEB[q.tier].humo*(1-u);
   dibujar(M.cadena(M.tr(b[12],b[13]+.11*u,b[14]),M.ry(mirando(b[12],b[14])),M.esc(k,k,1)),[a,a,a,a],R.humo);
  }
 }
 function pistola(r){
  const p=reload>0?1-reload/reload0:0;
  const {retira,tiron}=fasesRecarga(p);
  const extrae=window.reducedMotion?0:retira;
  const desliza=window.reducedMotion?0:.034*tiron+clamp(kick,0,12)*.002;
  // Solo se mueve la corredera con su guion. El rayo sigue al control.
  for(const [i,[x,y,z,w,h,l,col]] of PISTOLA.entries()){
   dibujar(M.cadena(r,M.tr(x,y,z+(i===0||i===4?desliza:0)),M.esc(w,h,l)),[...col,1]);
  }
  const cargador=M.cadena(r,M.tr(-.035*extrae,-.077-.125*extrae,.04),M.rz(-.22*extrae));
  dibujar(M.mul(cargador,M.esc(.024,.078,.038)),[.14,.16,.19,1]);
  dibujar(M.cadena(cargador,M.tr(0,-.039,0),M.esc(.034,.009,.049)),[.08,.09,.1,1]);
 }
 let pv=null;
 function dibujar(modelo,color,tex,op={}){
  const {g,U}=R;g.uniformMatrix4fv(U.mvp,false,M.mul(pv,modelo));g.uniformMatrix4fv(U.modelo,false,modelo);
  g.uniform4fv(U.color,color);g.uniform1f(U.ilum,op.ilum??(tex?0:1));g.uniform1f(U.usaTex,tex?1:0);g.uniform1f(U.densidad,op.niebla||0);g.uniform1f(U.borde,op.borde||0);
  if(tex)g.bindTexture(g.TEXTURE_2D,tex);
  g.drawArrays(g.TRIANGLES,tex?0:6,tex?6:36);
 }
 const sumar=on=>{const g=R.g;g.depthMask(!on);g.blendFunc(g.ONE,on?g.ONE:g.ONE_MINUS_SRC_ALPHA)};
 function escena(ojo,ojoM){
  const g=R.g,cy=parado+(sc.hor-450)*D/F,dx=-ventanaX,niebla=.07;
  // Fondo, sin profundidad: piso lejano, edificios en la niebla y la imagen del combate, que se funde en los bordes.
  g.disable(g.DEPTH_TEST);g.depthMask(false);
  dibujar(M.cadena(M.tr(0,piso-.01,-10),M.rx(-Math.PI/2),M.esc(90,90,1)),[.05,.065,.09,1],null,{ilum:0,niebla});
  dibujar(M.cadena(M.tr(dx,piso,0),M.rx(-Math.PI/2),M.esc(16,16,1)),[1,1,1,1],R.piso,{niebla});
  for(const [x,z,w,h] of EDIFICIOS)dibujar(M.cadena(M.tr(x+dx,piso+h/2,z),M.ry(Math.atan2(-x,-z)),M.esc(w,h,1)),[.85,.85,.85,1],R.fachada,{niebla:niebla*.8});
  dibujar(M.cadena(M.tr(0,cy,-D),M.esc(ANCHO,ALTO,1)),[1,1,1,1],R.ojo[ojo],{borde:.07});
  // Lo cercano, con profundidad: los sacos, la utilería, los faroles y la granada.
  g.enable(g.DEPTH_TEST);g.depthMask(true);
  for(let i=0;i<5;i++){
   const est=sacos[i],cx=sala(i*320+160),alto=altoSacos(i); // enteros, te tapan agachado
   dibujar(M.cadena(M.tr(cx,piso+(alto-.24)/2,SACOS_Z-.2),M.esc(TRAMO*.98,alto-.24,.36)),[.2,.16,.11,1],null,{niebla}); // el relleno no asoma por encima de los sacos
   dibujar(M.cadena(M.tr(cx,piso+alto/2,SACOS_Z),M.esc(TRAMO+.08,alto,1)),[1,1,1,1],R.sacos[est],{niebla});
  }
  for(const [x,z,n] of UTILERIA){
   const e=ART.props[n+'_l'],w=e.w/e.px*1.15,h=e.h/e.px*1.15,X=x+dx;
   dibujar(M.cadena(M.tr(X,piso,z),M.ry(mirando(X,z)),M.tr((e.w/2-e.ox)/e.px*1.15,(e.oy-e.h/2)/e.px*1.15,0),M.esc(w,h,1)),[.8,.8,.8,1],R.props[n],{niebla});
  }
  for(const [x,z] of FAROLES)dibujar(M.cadena(M.tr(x+dx,piso+1.9,z),M.esc(.09,3.8,.09)),[.06,.07,.08,1],null,{niebla});
  for(const n of nades)if(n.foe&&!n.dead&&(n.st!=='fly'||n.Z<6)){
   const p=lugarGranada(n);
   dibujar(M.cadena(M.tr(...p),M.ry(mirando(p[0],p[2])),M.rz(n.rot*.35),M.esc(.13,.13,1)),[1,1,1,1],R.granada);
  }
  // Brillos y lluvia, sumados.
  sumar(true);
  for(const [x,z] of FAROLES){const X=x+dx;dibujar(M.cadena(M.tr(X,piso+3.8,z),M.ry(mirando(X,z)),M.esc(1.3,1.3,1)),[.75,.75,.75,1],R.luz,{niebla:niebla*.6});
   dibujar(M.cadena(M.tr(X,piso+.01,z),M.rx(-Math.PI/2),M.esc(3.4,3.4,1)),[.22,.22,.22,1],R.luz,{niebla})}
  for(const n of nades)if(n.foe&&!n.dead&&n.st==='land'&&!n.mano){
   const p=lugarGranada(n),u=.45+.45*Math.sin(n.fuse*30),r=.45+.15*Math.sin(time*9);
   dibujar(M.cadena(M.tr(p[0],p[1]-.05,p[2]-.05),M.rx(-Math.PI/2),M.esc(r*1.6,r*1.6,1)),[u,u,u,u],R.rojo);
   dibujar(M.cadena(M.tr(p[0],p[1]+.02,p[2]),M.ry(mirando(p[0],p[2])),M.esc(.5,.5,1)),[u,u,u,u],R.rojo);
  }
  g.uniform1f(R.U.ilum,0);g.uniform1f(R.U.usaTex,0);g.uniform1f(R.U.densidad,0);g.uniform1f(R.U.borde,0);
  g.uniformMatrix4fv(R.U.mvp,false,pv);g.uniformMatrix4fv(R.U.modelo,false,M.id());g.uniform4fv(R.U.color,[.16,.19,.24,.25]);
  g.bindBuffer(g.ARRAY_BUFFER,R.gotas);for(const [i,n,o] of[[0,3,0],[1,2,12],[2,3,20]])g.vertexAttribPointer(i,n,g.FLOAT,false,32,o);
  g.drawArrays(g.LINES,0,LLUVIA*2);atributos(g,R.buf);
  sumar(false);
  // El arma, la mira láser y el fogonazo.
  efectosArma();
  const r=manos.right?.rayo;
  if(r){
   pistola(r);
   sumar(true);
   const L=.55;dibujar(M.cadena(r,M.tr(BOCA[0],BOCA[1],BOCA[2]-L/2),M.esc(.0025,.0025,L)),[.5,.12,.04,1],null,{ilum:0});
   if(flashT>0&&state==='play')for(const a of[0,1.57])dibujar(M.cadena(r,M.tr(BOCA[0],BOCA[1],BOCA[2]-.05),M.rz(a+time*40),M.esc(.16,.16,1)),[1,1,1,1],R.fogonazo);
   sumar(false);
  }
  const l=manos.left?.agarre;
  if(l){
   dibujar(M.cadena(l,M.tr(0,-.01,.02),M.esc(.05,.04,.11)),[.13,.15,.17,1]);
   dibujar(M.cadena(l,M.tr(0,.045,.03),M.rx(-1.05),M.esc(.18,.072,1)),[1,1,1,1],R.tablero);
  }
  if(mostrarCartel())dibujar(M.cadena(M.tr(0,parado-.12,-1.35),M.esc(1.12,.56,1)),[1,1,1,1],R.cartel);
  // La herida, pegada a la cara.
  if(hurt>0&&state==='play'){const a=clamp(hurt*1.3,0,.85);g.disable(g.DEPTH_TEST);dibujar(M.cadena(ojoM,M.tr(0,0,-.25),M.esc(.9,.9,1)),[a,a,a,a],R.herida);g.enable(g.DEPTH_TEST)}
 }
 function pintar(vistas,fb,dt){
  const g=R.g;g.bindFramebuffer(g.FRAMEBUFFER,fb);lluvia(dt);
  g.clearColor(...NIEBLA,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  vistas.forEach((v,i)=>{g.viewport(v.vp.x,v.vp.y,v.vp.width,v.vp.height);pv=M.mul(v.proy,v.vista);escena(Math.min(i,1),v.ojo)});
 }

 // ───────── carteles dentro del casco ─────────
 const lienzo=(w,h)=>{const cv=mk(w,h,()=>{});return{cv,g:cv.getContext('2d')}};
 const tab=lienzo(512,204),car=lienzo(1024,512);
 const texto=(g,t,x,y,size,col='#f1ead8',al='left',peso='bold')=>{g.font=peso+' '+size+"px Consolas,'Arial Narrow',monospace";g.textAlign=al;g.fillStyle=col;g.fillText(t,x,y)};
 function tablero(){
  const g=tab.g,W=512,H=204;g.clearRect(0,0,W,H);g.fillStyle='#05121df0';g.fillRect(0,0,W,H);g.strokeStyle='#79c5d6';g.lineWidth=3;g.strokeRect(2,2,W-4,H-4);
  texto(g,'VIDA',18,40,24,'#79c5d6');texto(g,String(Math.ceil(hp)).padStart(3,'0'),90,42,34,hp<30?'#ff5546':'#f1ead8');
  g.fillStyle='#ffffff22';g.fillRect(170,22,150,18);g.fillStyle=hp<30?'#ff5546':'#ffce4c';g.fillRect(170,22,150*clamp(hp/maxHp,0,1),18);
  texto(g,'×'+bombs,494,42,34,'#f1ead8','right');texto(g,'GRANADAS',415,40,18,'#79c5d6','right');
  texto(g,furyT>0?'∞':String(Math.max(0,ammo)).padStart(3,'0')+' / '+capacity(),18,88,34,reload>0?'#9aa4ad':ammo<=0?'#ff5546':'#f1ead8');
  texto(g,String(points).padStart(6,'0'),494,88,34,'#ffce4c','right');
  if(reload>0){
   g.fillStyle='#53616e';g.fillRect(216,68,124,14);
   if(!intento){g.fillStyle='#57efb3';g.fillRect(216+124*VERDE_INICIO,68,124*(VERDE_FIN-VERDE_INICIO),14)}
   g.fillStyle='#fff';g.fillRect(214+124*(1-reload/reload0),64,5,22);
  }
  const q=queue.length+foes.filter(f=>!f.dead).length,mision=Misiones.objetivo(q),carga='FURIA '+Math.round(furyT>0?100:fury)+'%  APOYO '+Math.round(air)+'%';
  // Con misión, el objetivo reemplaza al contador y la carga se compacta para que entren las dos cosas.
  // Con algo que proteger (el tren), su resistencia va pegada al objetivo.
  const vida=Misiones.resistencia(),t=(mision||'OLEADA '+round+'/3  ·  QUEDAN '+q)+(vida!==null?'  ·  '+Misiones.protege()+' '+Math.round(vida*100)+'%':'');let size=mision?17:20;
  g.font='bold '+size+"px Consolas,'Arial Narrow',monospace";const ancho=g.measureText(carga).width;
  // El objetivo se achica hasta entrar al lado de la carga, sin pisarla.
  while(size>12){g.font='bold '+size+"px Consolas,'Arial Narrow',monospace";if(g.measureText(t).width+ancho*size/(mision?17:20)<462)break;size--}
  texto(g,t,18,124,size,mision?'#ffce4c':'#79c5d6');
  texto(g,carga,494,124,size,fury>=100||air>=100?'#ffbf57':'#79c5d6','right');
  const aviso=nades.some(n=>n.foe&&n.st==='land')?'¡GRANADA! AGARRALA CON EL GRIP Y TIRALA':$('aside').textContent;
  if(aviso)texto(g,aviso.slice(0,40),W/2,162,aviso.length>30?20:24,'#ffbf57','center');
  else if(Rachas.hazana)texto(g,Rachas.hazana,W/2,162,23,'#ffcb58','center');
  else if(combo>1||Rachas.precision>1){
   const r=combo>1?'×'+mult()+'  ·  '+combo+' BAJAS':'';
   const p=Rachas.precision>1?Rachas.precision+' A LA CABEZA':'';
   const color=HITOS_RACHA[mult()-1].color;
   texto(g,[r,p].filter(Boolean).join('  /  '),W/2,157,22,color,'center');
   if(combo>1){g.fillStyle=color;g.fillRect(18,164,476*clamp(comboT/comboMax(),0,1),4)}
  }
  texto(g,costo.toFixed(1)+' ms · '+Math.round(hz/cadencia)+' cuadros/s'+(agacheBoton?'  · AGACHADO':agachado?'  · A CUBIERTO':''),W/2,192,16,'#79c5d688','center','normal');
 }
 const mostrarCartel=()=>activo&&(espera||state!=='play');
 function cartel(){
  const g=car.g,W=1024,H=512;g.clearRect(0,0,W,H);g.fillStyle='#030912e8';g.fillRect(0,0,W,H);g.strokeStyle='#ffce4c';g.lineWidth=4;g.strokeRect(6,6,W-12,H-12);
  const ac=stat.shots?Math.round(Math.min(1,stat.hits/stat.shots)*100):0;
  let l;
  if(espera)l=['CABRAL · VR  (PROTOTIPO)','ESTACIÓN CONSTITUCIÓN · OLEADA '+oleadaVR,
   'Agachate detrás de los sacos, o tocá el grip derecho (otra vez para pararte).','Gatillo derecho: disparar · A: recargar · B: granada',
   'Si cae una granada cerca, agarrala con el grip y tirala de vuelta.','Stick izquierdo: moverte · Grip izquierdo: rodar',
   'X: furia · Y: apoyo aéreo · Clic del stick izquierdo: recalibrar','','▶  APRETÁ EL GATILLO PARA EMPEZAR'];
  else if(state==='win')l=['OLEADA '+oleadaVR+' SUPERADA'+(!golpes?' · INTOCABLE':''),points+' PUNTOS  ·  '+stat.kills+' BAJAS  ·  '+stat.heads+' A LA CABEZA  ·  '+ac+'% PUNTERÍA','',
   '▶  GATILLO: REPETIR'+(oleadaVR<3?'  ·  B: OLEADA '+(oleadaVR+1):''),'Y: SALIR DE VR'];
  else l=['CAÍSTE EN COMBATE',points+' PUNTOS  ·  '+stat.kills+' BAJAS  ·  '+ac+'% PUNTERÍA','','▶  GATILLO: REINTENTAR','Y: SALIR DE VR'];
  l.forEach((t,i)=>texto(g,t,W/2,(espera?62:150)+i*(espera?50:62),i===0?46:i===1?28:i===l.length-1&&espera?32:espera?24:26,i===0||t.startsWith('▶')?'#ffce4c':'#f1ead8','center',i<2||t.startsWith('▶')?'bold':'normal'));
 }

 // ───────── sesión en el casco ─────────
 async function entrarVR(){
  const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']});
  try{
   const cv=document.createElement('canvas');
   gl=cv.getContext('webgl2',{xrCompatible:true,alpha:false,antialias:false})||cv.getContext('webgl',{xrCompatible:true,alpha:false,antialias:false});
   await gl.makeXRCompatible?.();R=prepararGL(gl);
   capa=new XRWebGLLayer(s,gl,{antialias:true});try{capa.fixedFoveation=1}catch{}
   s.updateRenderState({baseLayer:capa,depthNear:.03,depthFar:120});
   try{base=await s.requestReferenceSpace('local-floor');tipoEspacio='local-floor'}catch{base=await s.requestReferenceSpace('local');tipoEspacio='local'}
   base.addEventListener?.('reset',()=>{calibrar=true});
   hz=s.frameRate||72;s.addEventListener?.('frameratechange',()=>{hz=s.frameRate||72});
   sesion=s;s.addEventListener('end',terminar);s.addEventListener('visibilitychange',()=>{if(s.visibilityState!=='visible')for(const k of[...sostiene])mantener(k,false)});
   comenzar();s.requestAnimationFrame(cuadroXR);
  }catch(e){s.end().catch(()=>{});throw e}
 }
 function calibrarCon(p){ // la cabeza de pie queda en el origen, mirando hacia la estación
  const m=p.transform.matrix,q=p.transform.position,th=Math.atan2(m[8],m[10]);
  espacio=base.getOffsetReferenceSpace(new XRRigidTransform({x:q.x,y:0,z:q.z},{x:0,y:Math.sin(th/2),z:0,w:Math.cos(th/2)}));
  parado=q.y;piso=tipoEspacio==='local-floor'?0:q.y-1.62;
 }
 function cuadroXR(t,marco){
  const s=marco.session;s.requestAnimationFrame(cuadroXR);
  if(calibrar){const p=marco.getViewerPose(base);if(!p)return;calibrarCon(p);calibrar=false}
  const pose=marco.getViewerPose(espacio);if(!pose)return;
  const dt=ultimo?Math.min(.1,(t-ultimo)/1000):0;ultimo=t;
  const b=bajar(dt),c0=pose.transform.position;fisica=[c0.x,c0.y,c0.z];cabeza=[c0.x,c0.y-b,c0.z];
  manos.left=manos.right=null;
  for(const src of s.inputSources){
   if(!src.gamepad||!(src.handedness in manos))continue;
   const r=marco.getPose(src.targetRaySpace,espacio),a=src.gripSpace&&marco.getPose(src.gripSpace,espacio);
   if(r)manos[src.handedness]={rayo:correr(r.transform.matrix,b),agarre:correr((a||r).transform.matrix,b),pad:src.gamepad};
  }
  recordar(dt);
  actualizar(dt,pose.views.map(v=>{const q=v.transform.position;return[q.x,q.y-b,q.z]}));
  pintar(pose.views.map(v=>({proy:v.projectionMatrix,vista:M.mul(v.transform.inverse.matrix,M.tr(0,b,0)),ojo:correr(v.transform.matrix,b),vp:capa.getViewport(v)})),capa.framebuffer,dt);
 }

 // ───────── vista de prueba en la pantalla ─────────
 // Los dos ojos lado a lado. El mouse apunta el control derecho, el clic derecho te agacha (y te para),
 // J y L te asoman, K te agacha de verdad, U y O giran la cabeza y F agarra la granada que cayó y la tira al soltar.
 const sim={lean:0,baja:0,u:.5,v:.5,apuntar:null,fuego:false,clic:false,derecho:false,agarra:false,teclas:new Set()};
 function entrarPrueba(){
  const cv=document.createElement('canvas');cv.id='vrPrueba';
  Object.assign(cv.style,{position:'fixed',inset:'0',width:'100vw',height:'100vh',zIndex:50,background:'#000',cursor:'crosshair'});
  document.body.append(cv);
  gl=cv.getContext('webgl2',{antialias:true})||cv.getContext('webgl',{antialias:true});R=prepararGL(gl);
  prueba={cv};parado=1.62;piso=0;cabeza=fisica=[0,parado,0];hz=60;
  cv.onpointermove=e=>{const w=innerWidth/2;sim.u=(e.clientX%w)/w;sim.v=e.clientY/innerHeight};
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);if(e.button===2)sim.derecho=true;else{sim.fuego=true;sim.clic=true}};
  cv.onpointerup=e=>{if(e.button===2)sim.derecho=false;else sim.fuego=false};
  cv.oncontextmenu=e=>e.preventDefault();
  comenzar();requestAnimationFrame(cuadroPrueba);
 }
 addEventListener('keydown',e=>{if(!prueba)return;sim.teclas.add(e.code);if(e.code==='Escape')salir()},true);
 addEventListener('keyup',e=>sim.teclas.delete(e.code),true);
 function cuadroPrueba(t){
  if(!prueba)return;requestAnimationFrame(cuadroPrueba);
  const cv=prueba.cv,dpr=Math.min(2,devicePixelRatio||1),W=Math.round(innerWidth*dpr),H=Math.round(innerHeight*dpr);
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const dt=ultimo?Math.min(.1,(t-ultimo)/1000):0;ultimo=t;
  const k=sim.teclas;if(!sim.fijo){sim.lean=damp(sim.lean,(k.has('KeyL')-k.has('KeyJ'))*.28,10,dt);sim.baja=damp(sim.baja,k.has('KeyK')?.4:0,10,dt)}
  const b=bajar(dt);fisica=[sim.lean,parado-sim.baja,0];cabeza=[sim.lean,parado-sim.baja-b,0];
  const fy=72*Math.PI/180,asp=(W/2)/H,proy=M.persp(fy,asp,.03,120);
  // el control: a la altura de la cadera derecha, apuntando a lo que está bajo el mouse
  const o=[cabeza[0]+.14,cabeza[1]-.22,-.38];
  let obj;
  if(sim.apuntar)obj=sim.apuntar;
  else{const tf=Math.tan(fy/2),d=[(sim.u*2-1)*tf*asp,(1-sim.v*2)*tf,-1];obj=[cabeza[0]+d[0]*12,cabeza[1]+d[1]*12,d[2]*12]}
  const d=[obj[0]-o[0],obj[1]-o[1],obj[2]-o[2]],n=Math.hypot(...d),z=d.map(v=>-v/n),xx=[z[2],0,-z[0]],nx=Math.hypot(...xx)||1;
  const ex=xx.map(v=>v/nx),ey=[z[1]*ex[2]-z[2]*ex[1],z[2]*ex[0]-z[0]*ex[2],z[0]*ex[1]-z[1]*ex[0]];
  const rayo=new Float32Array([...ex,0,...ey,0,...z,0,...o,1]);
  manos.right={rayo,agarre:rayo,pad:null};
  manos.left={rayo:null,agarre:M.cadena(M.tr(cabeza[0]-.2,cabeza[1]-.27,-.46),M.rx(.85)),pad:null};
  recordar(dt);
  const ojos=[[cabeza[0]-.032,cabeza[1],0],[cabeza[0]+.032,cabeza[1],0]];
  actualizar(dt,ojos);
  if(!sim.fijo)sim.giro=(sim.giro||0)+(k.has('KeyO')-k.has('KeyU'))*dt*1.4;const gi=sim.giro||0; // U y O giran la cabeza
  pintar(ojos.map((e,i)=>({proy,vista:M.mul(M.ry(-gi),M.tr(-e[0],-e[1],-e[2])),ojo:M.mul(M.tr(...e),M.ry(gi)),vp:{x:i*W/2,y:0,width:W/2,height:H}})),null,dt);
 }
 // Para las pruebas: apunta el control a un punto del mundo del juego (de pie, sin agacharse).
 function apuntarA(X,Y,Z){sim.apuntar=X===undefined?null:[X-ventanaX,Y-altura()+parado,-Z]}

 // ───────── botón de la portada ─────────
 const botonVR=document.createElement('button');botonVR.id='vr';botonVR.className='linea';botonVR.type='button';botonVR.hidden=true;
 $('#niveles').after(botonVR);
 let modo=null;
 const ofrecer=m=>{modo=m;botonVR.textContent=m==='vr'?'JUGAR EN VR · CONSTITUCIÓN':'VR · VISTA DE PRUEBA';botonVR.hidden=state!=='ready'||document.body.dataset.state!=='ready'};
 const pidePrueba=/[?&]vr\b/.test(location.search);
 if(pidePrueba)ofrecer('prueba');
 navigator.xr?.isSessionSupported?.('immersive-vr').then(si=>{if(si)ofrecer('vr')}).catch(()=>{});
 botonVR.onclick=()=>{
  if(activo)return;SFX.resume();
  if(modo==='vr')entrarVR().catch(e=>{console.error(e);terminar();botonVR.textContent='NO SE PUDO ABRIR LA VR'});
  else entrarPrueba();
 };
 return{entrar:m=>m==='vr'?entrarVR():entrarPrueba(),salir,apuntarA,
  estado:()=>({activo,espera,cadencia,costo,agachado,agacheBoton,bajada,mira:!!mira,blanco,ventanaX,x,parado,enMano:enMano().length}),
  simular:o=>Object.assign(sim,o),
  empezarYa:()=>{espera=false}};
})();
