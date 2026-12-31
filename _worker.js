/* Puerta de entrada al registro: cabral.pages.dev/registro se atiende con el Worker cabral-registro (servidor/registro.js),
   unido a la web con el nombre REGISTRO. Va en el zip junto con _routes.json, que deja todo lo demás como archivos estáticos. */
export default {
 fetch(req,env){
  const u=new URL(req.url);
  if(u.pathname==='/registro'&&req.method==='GET')return Response.redirect(u.origin+'/registro/',302);
  if(!u.pathname.startsWith('/registro/'))return env.ASSETS.fetch(req);
  u.pathname=u.pathname.slice('/registro'.length);
  return env.REGISTRO.fetch(new Request(u,req));
 }
};
