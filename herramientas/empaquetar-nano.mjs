// Conserva el encuadre usado para los impactos. Sin argumento empaqueta Kilómetro cero.
const lotes = new Map([['puestos',['puestos']],['salon',['tablero','enlace']],['avenida',['columna','cupula']], ['restos',['restos']], ['plaza',['defensa','brecha']], ['obelisco',['tirador','vigia']]]);
const lote = lotes.get(process.argv[2] ?? 'obelisco');
if (!lote) throw Error('Usá obelisco, avenida, restos o plaza');
import {open} from './cdp.mjs';
import {existsSync, writeFileSync} from 'node:fs';

async function preparar(url, nombre) {
  const im = new Image();
  im.src = url;
  await im.decode();
  const lienzo = document.createElement('canvas');
  lienzo.width = im.width;
  lienzo.height = im.height;
  const ctx = lienzo.getContext('2d');
  ctx.drawImage(im, 0, 0);
  if (nombre === 'cupula' || nombre === 'brecha' || nombre === 'enlace') {
    const placa = document.createElement('canvas');
    placa.width = 1080;
    placa.height = 810;
    const g = placa.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(im, 0, 0, 1080, 810);
    return placa.toDataURL('image/webp', .88);
  }
  const pixeles = ctx.getImageData(0, 0, im.width, im.height);
  const p = pixeles.data;
  // El magenta tiene rojo y azul por encima del verde. Conservar la bufanda roja.
  for (let i = 0; i < p.length; i += 4) {
    if (nombre === 'tablero' && Math.min(p[i],p[i+1],p[i+2]) > 193) {
      p[i+3] = 0;
      continue;
    }
    const exceso = Math.min(p[i], p[i+2]) - p[i+1];
    if (exceso <= 40) continue;
    p[i+3] *= Math.max(0, 1 - (exceso - 40) / 95);
    p[i] -= exceso - 40;
    p[i+2] -= exceso - 40;
  }
  // Los vehículos llevan contorno negro: ahí cualquier resto de magenta se lee como un borde violeta.
  if (nombre === 'columna' || nombre === 'restos') for (let i = 0; i < p.length; i += 4) {
    const sobra = Math.min(p[i], p[i+2]) - p[i+1] - 6;
    if (sobra > 0) { p[i] -= sobra; p[i+2] -= sobra; }
  }
  ctx.putImageData(pixeles, 0, 0);
  const sprite = document.createElement('canvas');
  const columna = nombre === 'columna' || nombre === 'restos';
  sprite.width = columna ? 1000 : ['defensa','puestos','tablero'].includes(nombre) ? 1200 : 192;
  sprite.height = columna ? 1500 : sprite.width;
  const g = sprite.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(lienzo, 0, 0, sprite.width, sprite.height);
  return sprite.toDataURL('image/webp', .94);
}

const raiz = new URL('../', import.meta.url);
const navegador = await open(new URL('arte/nano-banana/KILOMETRO-CERO.md', raiz).href);
try {
  for (const nombre of lote) {
    const fuente = ['jpg','png','webp','jpeg'].map(ext =>
      new URL('arte/nano-banana/' + nombre + '.' + ext, raiz)).find(url => existsSync(url));
    if (!fuente) throw Error('Falta el original de ' + nombre);
    const datos = await navegador.ev('(' + preparar + ')(' + JSON.stringify(fuente.href) + ',' + JSON.stringify(nombre) + ')');
    if (!datos.startsWith('data:image/webp;base64,')) throw Error('No se pudo exportar a WebP');
    const bytes = Buffer.from(datos.split(',')[1], 'base64');
    writeFileSync(new URL('assets/' + nombre + '.webp', raiz), bytes);
    console.log(nombre, bytes.length, 'bytes');
  }
} finally {
  await navegador.close();
}
