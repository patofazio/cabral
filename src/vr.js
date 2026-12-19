'use strict';
/* CABRAL en realidad virtual · prototipo para Meta Quest 2 (Estación Constitución).
   El juego ya proyecta todo con una sola cámara en metros. En VR se dibuja dos veces por cuadro, una por
   ojo, con la cámara puesta donde está cada ojo, y cada imagen se muestra en una ventana fija a la
   distancia del parapeto (NEARZ). Los soldados quedan a su profundidad real, asomarse y agacharse se hace
   con el cuerpo, y el disparo sale del control: la prueba de impacto usa la recta del cañón.
   Lo que el juego dibuja en el plano del parapeto (sacos, granadas en el piso) queda en la ventana misma. */
const VR=(()=>{
 const D=NEARZ,K=.0046,ZREF=9,ANCHO=1600*D/F,ALTO=900*D/F;
 const AGACHE=.24,PARAR=.17; // metros por debajo de la altura de pie para cubrirse y para volver
 const alturas=new Map(Object.values(SCENES).map(s=>[s,s.camH]));
 const altura=()=>alturas.get(sc)??sc.camH;
 const aleatorio=Math.random;
 const azar=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 let activo=false,sesion=null,prueba=null,gl=null,R=null,capa=null,base=null,espacio=null,tipoEspacio='local-floor',calibrar=true,detenido=false;
 let parado=1.62,piso=0,cabeza=[0,1.62,0],xPalanca=800,ventanaX=0,mira=null,blanco=null,espera=true,agachado=false,oleadaVR=1,desde=0;
 let cadencia=1,cuenta=0,acumulado=0,costo=0,ultimo=0,cambioCadencia=0,hz=72;
 const manos={left:null,right:null},antes={},sostiene=new Set();

 // ───────── enganches con el juego ─────────
 // Las funciones declaradas en los otros archivos son globales: se envuelven sin tocar su código.
 const juego={camera,shoot,throwNade,callStrike,pause,nextWave,wound,frame,player,tumble,parapet,drawGlove,show};
 camera=function(dt){
  if(!activo)return juego.camera(dt);
  walk3=K;yaw=lookX=0;ponerCamara(cabeza);
  if(blanco){const p=proj(blanco.X,blanco.Y,blanco.Z);aim.x=p.x;aim.y=p.y}else{aim.x=-999;aim.y=-999}
 };
 shoot=function(){if(!activo)return juego.shoot();if(conArma(juego.shoot))pulso(manos.right,.5,30)};
 throwNade=function(){if(!activo)return juego.throwNade();conArma(juego.throwNade)};
 callStrike=function(){if(!activo)return juego.callStrike();conArma(juego.callStrike)};
 pause=function(){if(!activo)juego.pause()}; // en VR no hay pausa: salir del casco termina la sesión
 nextWave=function(){juego.nextWave();if(activo){xPalanca=800;x=800+cabeza[0]/K}};
 wound=function(n,from){const antes=hp;juego.wound(n,from);if(activo&&hp<antes){pulso(manos.left,.8,90);pulso(manos.right,.8,90)}};
 frame=function(t){if(activo){detenido=true;return}juego.frame(t)};
 player=function(){if(!activo)juego.player()}; // el arma está en la mano
 tumble=function(){return activo?0:juego.tumble()};
 parapet=function(){if(!activo)return juego.parapet();const v=viewY;viewY=0;juego.parapet();viewY=v}; // los sacos están en el plano de la ventana
 drawGlove=function(...a){if(!activo)juego.drawGlove(...a)};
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
 // La recta del cañón, vuelta a llevar al plano Z=0: desde ahí el juego la trata como una cámara más.
 function apuntar(){
  const r=manos.right?.rayo;mira=blanco=null;if(!r)return;
  const h0=altura(),O=[ventanaX+r[12],r[13]-parado+h0,-r[14]],dx=-r[8],dy=-r[9],dz=r[10];
  if(dz<.1)return; // apunta para atrás o al piso de la sala
  const bx=dx/dz,b=dy/dz,baja=parado-cabeza[1],m=b-baja/ZREF,camH=O[1]-b*O[2]+baja,ax=O[0]-bx*O[2];
  mira={camX:ax,camH,x:800+bx*F,y:sc.hor-m*F};
  const g=guardar();camX=ax;viewX=viewY=0;sc.camH=camH;aim.x=mira.x;aim.y=mira.y;cajas();
  const o=[...foes.filter(f=>!f.dead&&f.pose&&Math.abs(aim.x-f.pose.px)<f.pose.r*1.5&&aim.y>f.pose.hy-f.pose.hr&&aim.y<f.pose.gy),
   ...covers.filter(v=>v.hp>0&&inCover(v,aim.x,aim.y))].sort((a,b)=>a.Z-b.Z)[0];
  const Z=o?o.Z:F/clamp((aim.y-sc.hor)/sc.camH,40,160);
  reponer(g);blanco={X:ax+bx*Z,Y:camH+m*Z,Z};
 }
 const guardar=()=>[camX,viewX,viewY,sc.camH,aim.x,aim.y];
 const reponer=g=>{[camX,viewX,viewY,sc.camH,aim.x,aim.y]=g};
 function conArma(fn){
  if(!mira)return false;
  const g=guardar();camX=mira.camX;viewX=viewY=0;sc.camH=mira.camH;aim.x=mira.x;aim.y=mira.y;cajas();
  try{fn()}finally{reponer(g)}
  return true;
 }

 // ───────── un cuadro del juego ─────────
 function logica(dt){
  entrada='teclado'; // con el control la bala va exactamente a la mira
  ventanaX=(xPalanca-800)*K;
  const juega=!espera&&(state==='play'||state==='win');
  if(juega)x=xPalanca+cabeza[0]/K; // moverse de verdad también te corre en el juego
  apuntar();
  if(juega){
   const n=Math.max(1,Math.ceil(dt/.0334));
   try{for(let i=0;i<n;i++)tick(dt/n)}finally{sc.camH=altura()}
   xPalanca=x-cabeza[0]/K;ventanaX=(xPalanca-800)*K;
   if(shake>.25)for(const l of['left','right'])pulso(manos[l],Math.min(1,shake),40); // la sacudida pasa a las manos
  }
 }
 function dibujarOjo(e,semilla){
  ponerCamara(e);for(const f of foes)poseFoe(f);
  if(blanco){const p=proj(blanco.X,blanco.Y,blanco.Z);aim.x=p.x;aim.y=p.y}else{aim.x=-999;aim.y=-999}
  const s=[shake,corte,agacheV,asomoV];shake=corte=agacheV=asomoV=0; // nada de sacudir la cámara dentro del casco
  Math.random=azar(semilla); // los dos ojos ven las mismas chispas
  try{draw()}finally{Math.random=aleatorio;[shake,corte,agacheV,asomoV]=s;sc.camH=altura()}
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
  // Si no llega a 72 cuadros, la imagen de la ventana se actualiza a la mitad o a un tercio.
  // El casco sigue dibujando la sala a ritmo completo: girar la cabeza no se traba.
  const tope=1000/hz-4.5;
  if(t0-cambioCadencia>1500){
   if(costo>tope*cadencia&&cadencia<3){cadencia++;cambioCadencia=t0}
   else if(cadencia>1&&costo<tope*(cadencia-1)*.7){cadencia--;cambioCadencia=t0}
  }
 }
 function postura(dt){
  const baja=parado-cabeza[1];
  if(!agachado&&baja>AGACHE)agachado=true;else if(agachado&&baja<PARAR)agachado=false;
  if(cabeza[1]>parado)parado+=(cabeza[1]-parado)*Math.min(1,dt*.6); // si al calibrar estabas encorvado
 }

 // ───────── controles ─────────
 const mantener=(k,si)=>{if(si&&!sostiene.has(k)){sostiene.add(k);press(k)}else if(!si&&sostiene.has(k)){sostiene.delete(k);keys.delete(k)}};
 const tocar=k=>{press(k);keys.delete(k)};
 function botones(){
  const P=manos.right?.pad,L=manos.left?.pad;
  const bt=(p,i)=>!!p?.buttons[i]?.pressed,eje=(p,i)=>p?.axes[i]||0;
  const flanco=(id,si)=>{const f=si&&!antes[id];antes[id]=si;return f};
  const clic=prueba&&sim.clic,fuego=prueba?sim.fuego||clic:bt(P,0),cubre=prueba?sim.derecho:bt(P,1);sim.clic=false; // un clic corto vale un cuadro
  const gatillo=flanco('g',fuego)||clic,a=flanco('a',bt(P,4)),b=flanco('b',bt(P,5)),xx=flanco('x',bt(L,4)),y=flanco('y',bt(L,5)),
   rodar=flanco('r',bt(L,1)),recal=flanco('c',bt(L,3)),lx=eje(L,2);
  if(recal)calibrar=true;
  if(espera){if(gatillo){espera=false;SFX.wave()}return}
  if(state!=='play'){
   for(const k of[...sostiene])mantener(k,false);
   if(performance.now()-desde<900)return;
   if(gatillo)empezar(oleadaVR);else if(b&&state==='win'&&oleadaVR<3)empezar(oleadaVR+1);else if(y)salir();
   return;
  }
  mantener('fire',fuego);mantener('KeyS',agachado||cubre);
  mantener('KeyA',lx<-.5);mantener('KeyD',lx>.5);
  if(a)tocar('KeyR');if(b)tocar('KeyG');if(xx)tocar('KeyQ');if(y)tocar('KeyE');if(rodar)tocar('Space');
 }
 function pulso(m,fuerza,ms){if(opciones.movimiento)return;m?.pad?.hapticActuators?.[0]?.pulse?.(fuerza,ms)?.catch?.(()=>{})}

 // ───────── partida ─────────
 function empezar(n){
  oleadaVR=n;for(const k of[...sostiene])mantener(k,false);
  jugarNivel(1,n);fpv=true;walk3=K;keys.clear();
  for(const f of foes)poseFoe(f);
 }
 function comenzar(){
  activo=true;espera=true;calibrar=true;cadencia=1;cuenta=0;costo=0;ultimo=0;acumulado=0;agachado=false;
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
  rz(a){const m=M.id(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m},
  persp(fy,asp,n,f){const m=new Float32Array(16),t=1/Math.tan(fy/2);m[0]=t/asp;m[5]=t;m[10]=(f+n)/(n-f);m[11]=-1;m[14]=2*f*n/(n-f);return m},
  cadena(...ms){return ms.reduce((a,b)=>M.mul(a,b))}
 };
 const VS=`attribute vec3 p;attribute vec2 u;attribute vec3 n;uniform mat4 mvp,modelo;varying vec2 vu;varying float luz;
void main(){vu=u;vec3 N=normalize((modelo*vec4(n,0.)).xyz);luz=.5+.5*max(dot(N,normalize(vec3(.35,.85,.4))),0.);gl_Position=mvp*vec4(p,1.);}`;
 const FS=`precision mediump float;uniform sampler2D tex;uniform vec4 color;uniform float usaTex,ilum;varying vec2 vu;varying float luz;
void main(){vec4 c=color;if(usaTex>.5)c*=texture2D(tex,vu);c.rgb*=mix(1.,luz,ilum);gl_FragColor=c;}`;
 function prepararGL(g){
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o};
  const pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,VS));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));
  g.bindAttribLocation(pr,0,'p');g.bindAttribLocation(pr,1,'u');g.bindAttribLocation(pr,2,'n');g.linkProgram(pr);
  if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pr));
  const U={};for(const k of['mvp','modelo','tex','color','usaTex','ilum'])U[k]=g.getUniformLocation(pr,k);
  // cubo y cuadrado de lado 1, centrados: posición, uv, normal
  const v=[];
  for(const [i,j]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])v.push(i*.5,j*.5,0,(i+1)/2,(1-j)/2,0,0,1); // cuadrado en z=0, arriba la fila 0 del lienzo
  const cara=(n,a,b)=>{const c=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];for(const [i,j]of c){const q=[0,1,2].map(k=>(n[k]+a[k]*i+b[k]*j)*.5);v.push(...q,(i+1)/2,(1-j)/2,...n)}};
  cara([0,0,1],[1,0,0],[0,1,0]);cara([0,0,-1],[-1,0,0],[0,1,0]);cara([1,0,0],[0,0,-1],[0,1,0]);cara([-1,0,0],[0,0,1],[0,1,0]);cara([0,1,0],[1,0,0],[0,0,-1]);cara([0,-1,0],[1,0,0],[0,0,1]);
  const buf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.STATIC_DRAW);
  for(const [i,n,o] of[[0,3,0],[1,2,12],[2,3,20]]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,32,o)}
  const textura=fuente=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);
   for(const [k,v] of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);
   t.listo=false;if(fuente)subirA(g,t,fuente);return t};
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  g.useProgram(pr);g.uniform1i(U.tex,0);g.enable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  return{g,U,ojo:[textura(),textura()],tablero:textura(),cartel:textura(),suelo:textura(SUELO),fogonazo:textura(FLASH[0])};
 }
 function subirA(g,t,cv){g.bindTexture(g.TEXTURE_2D,t);
  if(t.listo&&t.w===cv.width&&t.h===cv.height)g.texSubImage2D(g.TEXTURE_2D,0,0,0,g.RGBA,g.UNSIGNED_BYTE,cv);
  else{g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,cv);t.listo=true;t.w=cv.width;t.h=cv.height}}
 const subir=(t,cv)=>subirA(gl,t,cv);
 const SUELO=mk(256,256,g=>{const r=g.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'rgba(64,72,84,.55)');r.addColorStop(.6,'rgba(30,36,46,.4)');r.addColorStop(1,'rgba(10,14,20,0)');g.fillStyle=r;g.fillRect(0,0,256,256);
  g.strokeStyle='rgba(150,170,190,.12)';g.lineWidth=1;for(let i=16;i<256;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,256);g.moveTo(0,i);g.lineTo(256,i);g.stroke()}});
 // arma en el espacio del rayo del control (-z hacia adelante): centro, tamaño y color
 const PISTOLA=[[0,.012,-.03,.032,.036,.19,[.17,.18,.2]],[0,-.004,-.03,.026,.012,.17,[.1,.1,.11]],[0,-.05,.04,.03,.1,.045,[.22,.15,.1]],[0,-.03,0,.006,.03,.03,[.08,.08,.08]],[0,.035,-.115,.006,.008,.006,[1,.55,.15]]];
 const BOCA=[0,.012,-.13];
 function dibujar(modelo,color,tex,ilum=1){
  const {g,U}=R;g.uniformMatrix4fv(U.mvp,false,M.mul(pv,modelo));g.uniformMatrix4fv(U.modelo,false,modelo);
  g.uniform4fv(U.color,color);g.uniform1f(U.ilum,ilum);g.uniform1f(U.usaTex,tex?1:0);if(tex)g.bindTexture(g.TEXTURE_2D,tex);
  g.drawArrays(g.TRIANGLES,tex?0:6,tex?6:36);
 }
 let pv=null;
 function escena(ojo){
  const g=R.g,h0=altura(),cy=parado+(sc.hor-450)*D/F,abajo=cy-ALTO/2,gris=[.07,.085,.1,1];
  g.depthMask(true);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  // la tronera: la ventana al juego, el muro de abajo y el marco
  dibujar(M.cadena(M.tr(0,cy,-D),M.esc(ANCHO,ALTO,1)),[1,1,1,1],R.ojo[ojo],0);
  const muro=Math.max(.05,abajo-piso);
  dibujar(M.cadena(M.tr(0,piso+muro/2,-D-.15),M.esc(ANCHO+.5,muro,.3)),gris);
  for(const [x,y,w,h] of[[0,cy+ALTO/2+.08,ANCHO+.5,.16],[-ANCHO/2-.12,cy,.24,ALTO+.32],[ANCHO/2+.12,cy,.24,ALTO+.32]])dibujar(M.cadena(M.tr(x,y,-D-.08),M.esc(w,h,.3)),gris);
  // el arma, la mira láser y el fogonazo
  const r=manos.right?.rayo;
  if(r){
   for(const [x,y,z,w,h,l,col] of PISTOLA)dibujar(M.cadena(r,M.tr(x,y,z),M.esc(w,h,l)),[...col,1]);
   g.depthMask(false);g.blendFunc(g.ONE,g.ONE);
   const L=.55;dibujar(M.cadena(r,M.tr(BOCA[0],BOCA[1],BOCA[2]-L/2),M.esc(.0025,.0025,L)),[.5,.12,.04,1],null,0);
   if(flashT>0&&state==='play')for(const a of[0,1.57])dibujar(M.cadena(r,M.tr(BOCA[0],BOCA[1],BOCA[2]-.05),M.rz(a+time*40),M.esc(.16,.16,1)),[1,1,1,1],R.fogonazo,0);
   g.depthMask(true);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  }
  const l=manos.left?.agarre;
  if(l){
   dibujar(M.cadena(l,M.tr(0,-.01,.02),M.esc(.05,.04,.11)),[.13,.15,.17,1]);
   dibujar(M.cadena(l,M.tr(0,.045,.03),M.rx(-1.05),M.esc(.18,.072,1)),[1,1,1,1],R.tablero,0);
  }
  g.depthMask(false);
  dibujar(M.cadena(M.tr(0,piso+.002,-.2),M.rx(-Math.PI/2),M.esc(5,5,1)),[1,1,1,1],R.suelo,0);
  if(mostrarCartel())dibujar(M.cadena(M.tr(0,parado-.12,-1.35),M.esc(1.12,.56,1)),[1,1,1,1],R.cartel,0);
  g.depthMask(true);
 }
 function pintar(vistas,fb){
  const g=R.g;g.bindFramebuffer(g.FRAMEBUFFER,fb);
  g.clearColor(.012,.024,.05,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  vistas.forEach((v,i)=>{g.viewport(v.vp.x,v.vp.y,v.vp.width,v.vp.height);pv=M.mul(v.proy,v.vista);escena(Math.min(i,1))});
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
  const q=queue.length+foes.filter(f=>!f.dead).length;texto(g,'OLEADA '+round+'/3  ·  QUEDAN '+q,18,124,20,'#79c5d6');
  texto(g,'FURIA '+Math.round(furyT>0?100:fury)+'%  APOYO '+Math.round(air)+'%',494,124,20,fury>=100||air>=100?'#ffbf57':'#79c5d6','right');
  const aviso=$('aside').textContent;if(aviso)texto(g,aviso.slice(0,34),W/2,162,24,'#ffbf57','center');
  texto(g,costo.toFixed(1)+' ms · '+Math.round(hz/cadencia)+' cuadros/s'+(agachado?'  · A CUBIERTO':''),W/2,192,16,'#79c5d688','center','normal');
 }
 const mostrarCartel=()=>activo&&(espera||state!=='play');
 function cartel(){
  const g=car.g,W=1024,H=512;g.clearRect(0,0,W,H);g.fillStyle='#030912e8';g.fillRect(0,0,W,H);g.strokeStyle='#ffce4c';g.lineWidth=4;g.strokeRect(6,6,W-12,H-12);
  const ac=stat.shots?Math.round(Math.min(1,stat.hits/stat.shots)*100):0;
  let l;
  if(espera)l=['CABRAL · VR  (PROTOTIPO)','ESTACIÓN CONSTITUCIÓN · OLEADA '+oleadaVR,'',
   'Agachate de verdad para cubrirte, o mantené el grip derecho.','Gatillo derecho: disparar · A: recargar · B: granada',
   'Stick izquierdo: moverte · Grip izquierdo: rodar','X: furia · Y: apoyo aéreo · Clic del stick izquierdo: recalibrar','','▶  APRETÁ EL GATILLO PARA EMPEZAR'];
  else if(state==='win')l=['OLEADA '+oleadaVR+' SUPERADA',points+' PUNTOS  ·  '+stat.kills+' BAJAS  ·  '+stat.heads+' A LA CABEZA  ·  '+ac+'% PUNTERÍA','',
   '▶  GATILLO: REPETIR'+(oleadaVR<3?'  ·  B: OLEADA '+(oleadaVR+1):''),'Y: SALIR DE VR'];
  else l=['CAÍSTE EN COMBATE',points+' PUNTOS  ·  '+stat.kills+' BAJAS  ·  '+ac+'% PUNTERÍA','','▶  GATILLO: REINTENTAR','Y: SALIR DE VR'];
  l.forEach((t,i)=>texto(g,t,W/2,(espera?62:150)+i*(espera?50:62),i===0?46:i===1?28:i===l.length-1&&espera?32:26,i===0||t.startsWith('▶')?'#ffce4c':'#f1ead8','center',i<2||t.startsWith('▶')?'bold':'normal'));
 }

 // ───────── sesión en el casco ─────────
 async function entrarVR(){
  const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']});
  try{
   const cv=document.createElement('canvas');
   gl=cv.getContext('webgl2',{xrCompatible:true,alpha:false,antialias:false})||cv.getContext('webgl',{xrCompatible:true,alpha:false,antialias:false});
   await gl.makeXRCompatible?.();R=prepararGL(gl);
   capa=new XRWebGLLayer(s,gl,{antialias:true});try{capa.fixedFoveation=1}catch{}
   s.updateRenderState({baseLayer:capa,depthNear:.03,depthFar:80});
   try{base=await s.requestReferenceSpace('local-floor');tipoEspacio='local-floor'}catch{base=await s.requestReferenceSpace('local');tipoEspacio='local'}
   base.addEventListener?.('reset',()=>{calibrar=true});
   hz=s.frameRate||72;s.addEventListener?.('frameratechange',()=>{hz=s.frameRate||72});
   sesion=s;s.addEventListener('end',terminar);s.addEventListener('visibilitychange',()=>{if(s.visibilityState!=='visible')for(const k of[...sostiene])mantener(k,false)});
   comenzar();s.requestAnimationFrame(cuadroXR);
  }catch(e){s.end().catch(()=>{});throw e}
 }
 function calibrarCon(p){ // la cabeza de pie queda en el origen, mirando hacia la ventana
  const m=p.transform.matrix,q=p.transform.position,th=Math.atan2(m[8],m[10]);
  espacio=base.getOffsetReferenceSpace(new XRRigidTransform({x:q.x,y:0,z:q.z},{x:0,y:Math.sin(th/2),z:0,w:Math.cos(th/2)}));
  parado=q.y;piso=tipoEspacio==='local-floor'?0:q.y-1.62;
 }
 function cuadroXR(t,marco){
  const s=marco.session;s.requestAnimationFrame(cuadroXR);
  if(calibrar){const p=marco.getViewerPose(base);if(!p)return;calibrarCon(p);calibrar=false}
  const pose=marco.getViewerPose(espacio);if(!pose)return;
  const dt=ultimo?Math.min(.1,(t-ultimo)/1000):0;ultimo=t;
  const c0=pose.transform.position;cabeza=[c0.x,c0.y,c0.z];
  manos.left=manos.right=null;
  for(const src of s.inputSources){
   if(!src.gamepad||!(src.handedness in manos))continue;
   const r=marco.getPose(src.targetRaySpace,espacio),a=src.gripSpace&&marco.getPose(src.gripSpace,espacio);
   if(r)manos[src.handedness]={rayo:r.transform.matrix,agarre:(a||r).transform.matrix,pad:src.gamepad};
  }
  actualizar(dt,pose.views.map(v=>{const q=v.transform.position;return[q.x,q.y,q.z]}));
  pintar(pose.views.map(v=>({proy:v.projectionMatrix,vista:v.transform.inverse.matrix,vp:capa.getViewport(v)})),capa.framebuffer);
 }

 // ───────── vista de prueba en la pantalla ─────────
 // Los dos ojos lado a lado. El mouse apunta el control derecho; J y L te asoman, K te agacha.
 const sim={lean:0,baja:0,u:.5,v:.5,apuntar:null,fuego:false,clic:false,derecho:false,teclas:new Set()};
 function entrarPrueba(){
  const cv=document.createElement('canvas');cv.id='vrPrueba';
  Object.assign(cv.style,{position:'fixed',inset:'0',width:'100vw',height:'100vh',zIndex:50,background:'#000',cursor:'crosshair'});
  document.body.append(cv);
  gl=cv.getContext('webgl2',{antialias:true})||cv.getContext('webgl',{antialias:true});R=prepararGL(gl);
  prueba={cv};parado=1.62;piso=0;cabeza=[0,parado,0];hz=60;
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
  cabeza=[sim.lean,parado-sim.baja,0];
  const fy=72*Math.PI/180,asp=(W/2)/H,proy=M.persp(fy,asp,.03,80);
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
  const ojos=[[cabeza[0]-.032,cabeza[1],0],[cabeza[0]+.032,cabeza[1],0]];
  actualizar(dt,ojos);
  pintar(ojos.map((e,i)=>({proy,vista:M.tr(-e[0],-e[1],-e[2]),vp:{x:i*W/2,y:0,width:W/2,height:H}})),null);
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
  estado:()=>({activo,espera,cadencia,costo,agachado,mira:!!mira,blanco,ventanaX,x,parado}),
  simular:o=>Object.assign(sim,o),
  empezarYa:()=>{espera=false}};
})();
