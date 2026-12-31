'use strict';
/* Google Analytics: cuántos entran y hasta dónde llegan. Se carga solo en la web publicada y si la persona acepta.
   Nunca se le manda el nombre: eso va al registro propio (registro.js). */
const Visitas=(()=>{
 const id=location.protocol==='https:'&&!['localhost','127.0.0.1'].includes(location.hostname)&&/^G-[A-Z0-9]+$/.test(SERVICIOS.analytics)?SERVICIOS.analytics:'';
 const CLAVE='cabral-visitas';let cargado=false;
 function cargar(medicion){
  if(cargado)return;cargado=true;
  window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};
  gtag('js',new Date());gtag('config',medicion,{allow_google_signals:false,allow_ad_personalization_signals:false});
  const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+medicion;document.head.append(s);
 }
 const contexto=()=>({modo:campaign?'campana':challenge?'desafio':'infinito',dificultad:challenge?'soldado':opciones.dificultad,nivel:wave,oleada:waveNumber(),version:VERSION});
 const evento=(nombre,datos={})=>{if(cargado&&!practica)gtag('event',nombre,{...contexto(),...datos})};
 function preguntar(medicion){
  const aviso=$('#avisoVisitas'),elegir=si=>{store.set(CLAVE,si);aviso.hidden=true;if(si)cargar(medicion)};
  aviso.hidden=false;$('#visitasSi').onclick=()=>elegir(true);$('#visitasNo').onclick=()=>elegir(false);
 }
 function empezar(medicion=id){
  if(!medicion)return;
  const dicho=store.get(CLAVE);if(dicho===true)cargar(medicion);else if(dicho!==false)preguntar(medicion);
 }
 empezar();
 return{evento,empezar};
})();
