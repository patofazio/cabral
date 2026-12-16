'use strict';
// Mano izquierda de recarga en vista FPV. El atlas conserva el arte original;
// el clip limita el recorte al antebrazo para que el arma no se vuelva a dibujar.
function drawGlove(gx, gy, progress) {
  const atlas = IMG.sprites;
  if (!atlas || !atlas.complete || !atlas.naturalWidth) return;
  const p = Math.max(0, Math.min(1, progress));
  // Alcance hacia el cierre del arma, pequeña acción y retirada.
  const reach = p < .42 ? p / .42 : p < .68 ? 1 : 1 - (p - .68) / .32;
  const press = p >= .42 && p < .68 ? Math.sin(Math.PI * (p - .42) / .26) : 0;
  const x = gx - 188 + reach * 94 + press * 15;
  const y = gy + 184 - reach * 102 + press * 12;
  const angle = -.16 + reach * .38 - press * .1;
  const w = 224, h = 286;

  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.beginPath();
  c.moveTo(-w * .43, h * .52);
  c.quadraticCurveTo(-w * .36, h * .10, -w * .22, -h * .16);
  c.lineTo(-w * .08, -h * .40);
  c.quadraticCurveTo(w * .02, -h * .53, w * .12, -h * .40);
  c.lineTo(w * .34, -h * .02);
  c.quadraticCurveTo(w * .48, h * .22, w * .44, h * .52);
  c.closePath();
  c.clip();
  // Left-side atlas crop: forearm and gloved hand only, no weapon silhouette.
  c.drawImage(atlas, 0, 609, 350, 415, -w * .62, -h * .62, w * 1.24, h * 1.24);
  c.restore();
}
window.drawGlove = drawGlove;
