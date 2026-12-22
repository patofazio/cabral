// Uso local. Sin --generar solo imprime el texto, sin clave ni red.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const carpeta = new URL('../arte/nano-banana/', import.meta.url);
const formatos = new Map([['image/png', 'png'], ['image/jpeg', 'jpg'], ['image/webp', 'webp']]);

const encargos = new Map([
  ['tirador', ['KILOMETRO-CERO', '1:1']], ['vigia', ['KILOMETRO-CERO', '1:1']],
  ['puestos',['PASOS-PERDIDOS','1:1']], ['tablero',['PASOS-PERDIDOS','1:1']], ['enlace',['PASOS-PERDIDOS','4:3']],
  ['torreta',['DEFENSA-Y-TORRETAS','3:2']], ['guardia',['DEFENSA-Y-TORRETAS','3:2',['puestos.jpg']]],
  ['trinchera',['DEFENSA-Y-TORRETAS','3:2']], ['asaltante',['DEFENSA-Y-TORRETAS','3:2',['puestos.jpg']]],
  ['giro',['DEFENSA-Y-TORRETAS','16:9',['guia_torreta.png']]], ['escotilla',['DEFENSA-Y-TORRETAS','3:2',['puestos.jpg']]],
  ['congreso_roto',['BAJO-LA-CUPULA','16:9',['guia_congreso.png']]], ['atacante',['BAJO-LA-CUPULA','3:2',['asaltante.jpg']]],
  ['heli',['LA-PLAZA-DE-TODOS','16:9',['guia_helicoptero.png']]], ['heli_restos',['LA-PLAZA-DE-TODOS','16:9',['guia_helicoptero.png']]],
  ['baliza',['LA-PLAZA-DE-TODOS','3:2']], ['refuerzos',['LA-PLAZA-DE-TODOS','4:3',['guia_mayo.png']]],
  ['taller',['PASOS-PERDIDOS','16:9',['cuadrilla.jpg']]],
  ['mastil_izq',['EL-ULTIMO-BALCON','1:1',['guia_mastil_izq.png']]], ['mastil_der',['EL-ULTIMO-BALCON','1:1',['guia_mastil_der.png']]],
  ['abanderado',['EL-ULTIMO-BALCON','3:2']], ['abanderado_corre',['EL-ULTIMO-BALCON','16:9',['abanderado.jpg']]],['balcon_roto',['EL-ULTIMO-BALCON','9:16',['guia_columna.png']]],
  ['amanecer',['EL-ULTIMO-BALCON','4:3',['guia_cabildo.jpg']]],
  ['cuadrilla',['PASOS-PERDIDOS','3:2',['tablero.jpg']]], ['gabinete',['PASOS-PERDIDOS','3:2']],
  ['restos', ['LUCES-EN-LA-AVENIDA', '2:3']],
  ['festejo',['FESTEJO','16:9',['guia_cabral.png']]], ['equipo',['EQUIPO','3:2',['cuadrilla.jpg','refuerzos.jpg']]], ['retratos_mascara',['JEFES','3:2',['guia_jefes.png','retratos.jpg','guia_rosada.png']]], ['retratos',['JEFES','3:2',['guia_jefes.png','vigia.jpg']]], ['organo',['BAJO-LA-CUPULA','3:4',['columna.jpg']]], ['defensa', ['BAJO-LA-CUPULA', '1:1']], ['brecha', ['BAJO-LA-CUPULA','4:3']],
  ['columna', ['LUCES-EN-LA-AVENIDA', '2:3']], ['cupula', ['LUCES-EN-LA-AVENIDA', '4:3']]
]);

async function main() {
  const [nombre, accion, ...resto] = process.argv.slice(2);
  if (!encargos.has(nombre) || (accion !== undefined && accion !== '--generar') || resto.length) {
    throw new Error('Uso: node herramientas/generar-nano.mjs '+[...encargos.keys()].join('|')+' [--generar]');
  }
  const [guia, aspectRatio, referencias = []] = encargos.get(nombre);
  const doc = readFileSync(new URL(guia + '.md', carpeta), 'utf8').replaceAll('\r\n', '\n');
  const seccion = doc.split('\n## ').find(s => s.split('\n')[0].endsWith(' · ' + nombre + '.png'));
  const prompt = seccion?.match(/^```text\n([\s\S]+?)\n```$/m)?.[1]?.trim();
  if (!prompt) throw new Error('Falta el prompt solicitado');
  if (!accion) return console.log(prompt);

  const clave = process.env.GEMINI_API_KEY?.trim();
  if (!clave) throw new Error('Configurá GEMINI_API_KEY en tu entorno local.');
  const archivo = ext => new URL(nombre + '.' + ext, carpeta);
  if ([...formatos.values(), 'jpeg'].some(ext => existsSync(archivo(ext)))) {
    throw new Error('Ya existe una imagen para ' + nombre + '. No se hizo la solicitud.');
  }

  const respuesta = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image:generateContent', {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(360000),
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': clave },
    body: JSON.stringify({
      contents: [{ parts: [
        ...referencias.map(f => ({ inlineData: { mimeType: f.endsWith('.png') ? 'image/png' : 'image/jpeg', data: readFileSync(new URL(f, carpeta)).toString('base64') } })),
        { text: prompt }
      ] }],
      generationConfig: {
        responseModalities: ['TEXT', 'IMAGE'],
        imageConfig: { aspectRatio, imageSize: '2K' }
      }
    })
  }).catch(e => { throw new Error("No se pudo confirmar la respuesta (" + (e.cause?.code || e.name) + "). Revisá el consumo antes de reintentar."); });
  if (!respuesta.ok) throw new Error('Google devolvió HTTP ' + respuesta.status);
  const json = await respuesta.json().catch(() => null);
  const imagen = json?.candidates?.[0]?.content?.parts?.find(p => !p.thought && formatos.has(p.inlineData?.mimeType))?.inlineData;
  if (!imagen?.data) throw new Error('La respuesta no incluyó una imagen compatible.');
  const ext = formatos.get(imagen.mimeType);
  writeFileSync(archivo(ext), Buffer.from(imagen.data, 'base64'), { flag: 'wx' });
  console.log('Guardado en arte/nano-banana/' + nombre + '.' + ext);
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
