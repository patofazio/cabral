# Convierte los PNG de arte/nano-banana en los WebP livianos de assets/.
# Recorta el borde transparente, separa los cuadros de cada hoja, los apoya en la misma línea
# de piso y los escala al doble del tamaño en pantalla. Uso: python herramientas/procesar_nano.py
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

R = Path(__file__).resolve().parent.parent
ORIGEN, DESTINO = R / 'arte' / 'nano-banana', R / 'assets'


def abrir(nombre):
    im = Image.open(ORIGEN / nombre).convert('RGBA')
    a = np.array(im)
    a[..., 3][a[..., 3] < 24] = 0  # restos casi invisibles del recorte
    return Image.fromarray(a)


def caja(im, minimo=6):
    """Caja de lo opaco, ignorando motas sueltas en los bordes."""
    a = np.array(im.getchannel('A')) > 96
    filas, cols = np.where(a.sum(1) >= minimo)[0], np.where(a.sum(0) >= minimo)[0]
    return int(cols[0]), int(filas[0]), int(cols[-1]) + 1, int(filas[-1]) + 1


def tramos(perfil, hueco=12, minimo=20):
    """Tramos ocupados de un perfil, separados por al menos `hueco` posiciones vacías."""
    lleno, out, inicio, vacio = perfil > 0, [], None, 0
    for i, v in enumerate(lleno):
        if v:
            if inicio is None:
                inicio = i
            vacio = 0
        elif inicio is not None:
            vacio += 1
            if vacio >= hueco:
                if i - vacio + 1 - inicio >= minimo:
                    out.append((inicio, i - vacio + 1))
                inicio, vacio = None, 0
    if inicio is not None and len(lleno) - vacio - inicio >= minimo:
        out.append((inicio, len(lleno) - vacio))
    return out


def guardar(im, nombre, calidad=84):
    im.save(DESTINO / nombre, 'WEBP', quality=calidad, method=6)
    return (DESTINO / nombre).stat().st_size


def cortes(perfil, n):
    """Separa n cuadros por los valles más profundos del perfil, cerca de cada n-ésimo del ancho."""
    x = np.where(perfil > 0)[0]
    x0, x1 = int(x[0]), int(x[-1]) + 1
    suave = np.convolve(perfil.astype(float), np.ones(9) / 9, 'same')
    paso, bordes = (x1 - x0) / n, [x0]
    for k in range(1, n):
        a, b = int(x0 + (k - .4) * paso), int(x0 + (k + .4) * paso)
        bordes.append(a + int(np.argmin(suave[a:b])))
    bordes.append(x1)
    return list(zip(bordes[:-1], bordes[1:]))


def tira(nombre, salida, alto, n):
    """Hoja de una fila: cuadros del mismo tamaño, pies sobre el borde inferior."""
    im = abrir(nombre)
    a = np.array(im.getchannel('A')) > 96
    cuadros = []
    for x0, x1 in cortes(a.sum(0), n):
        cols = np.where(a[:, x0:x1].sum(0) >= 3)[0]
        cuadros.append((x0 + int(cols[0]), x0 + int(cols[-1]) + 1))
    cajas = []
    for x0, x1 in cuadros:
        filas = np.where(a[:, x0:x1].sum(1) >= 3)[0]
        cajas.append((x0, int(filas[0]), x1, int(filas[-1]) + 1))
    y0, y1 = min(c[1] for c in cajas), max(c[3] for c in cajas)
    ancho = max(c[2] - c[0] for c in cajas)
    k = alto / (y1 - y0)
    w = round(ancho * k)
    hoja = Image.new('RGBA', (w * len(cajas), alto))
    for i, (x0, _, x1, _) in enumerate(cajas):
        c = im.crop((x0, y0, x1, y1)).resize((round((x1 - x0) * k), alto), Image.LANCZOS)
        hoja.alpha_composite(c, (i * w + (w - c.width) // 2, 0))
    return {'archivo': salida, 'w': w, 'h': alto, 'n': len(cajas), 'bytes': guardar(hoja, salida)}


def grilla(nombre, salida, alto, filas=2, cols=4):
    im = abrir(nombre)
    a = np.array(im.getchannel('A')) > 96
    franjas = tramos(a.sum(1) >= 3, hueco=10)
    assert len(franjas) == filas, franjas
    piezas = []
    for y0, y1 in franjas:
        for x0, x1 in tramos(a[y0:y1].sum(0) >= 3, hueco=10)[:cols]:
            sub = a[y0:y1, x0:x1]
            ys = np.where(sub.sum(1) >= 2)[0]
            piezas.append(im.crop((x0, y0 + ys[0], x1, y0 + ys[-1] + 1)))
    assert len(piezas) == filas * cols, len(piezas)
    w = max(round(p.width * alto / p.height) for p in piezas)
    hoja = Image.new('RGBA', (w * len(piezas), alto))
    for i, p in enumerate(piezas):
        q = p.resize((round(p.width * alto / p.height), alto), Image.LANCZOS)
        hoja.alpha_composite(q, (i * w + (w - q.width) // 2, 0))
    return {'archivo': salida, 'w': w, 'h': alto, 'n': len(piezas), 'bytes': guardar(hoja, salida)}


def vehiculo(nombre, salida, alto):
    im = abrir(nombre)
    im = im.crop(caja(im, 12))
    k = alto / im.height
    im = im.resize((round(im.width * k), alto), Image.LANCZOS)
    return im, {'archivo': salida, 'w': im.width, 'h': alto, 'bytes': guardar(im, salida)}


def main():
    DESTINO.mkdir(exist_ok=True)
    info = {}
    # Alto en pantalla × 2. El coche y la locomotora conservan su proporción relativa.
    _, info['coche'] = vehiculo('tren_coche.png', 'tren_coche.webp', 150)
    _, info['locomotora'] = vehiculo('tren_locomotora.png', 'tren_locomotora.webp', 172)
    info['ventanilla'] = grilla('pasajeros_ventanilla.png', 'pasajeros_ventanilla.webp', 48)
    info['guarda'] = tira('guarda_farol.png', 'guarda_farol.webp', 96, 5)
    for tipo in ['valija', 'madre', 'mochila', 'anciano', 'bulto']:
        info[tipo] = tira('pasajero_' + tipo + '.png', 'pasajero_' + tipo + '.webp', 96, 4)
    humo = abrir('humo_tren.png')
    humo = humo.crop(caja(humo, 3)).resize((256, 256), Image.LANCZOS)
    info['humo'] = {'archivo': 'humo_tren.webp', 'bytes': guardar(humo, 'humo_tren.webp', 80)}
    chispas = abrir('chispas_rieles.png')
    chispas = chispas.crop(caja(chispas, 2))
    chispas = chispas.resize((512, round(chispas.height * 512 / chispas.width)), Image.LANCZOS)
    info['chispas'] = {'archivo': 'chispas_rieles.webp', 'w': chispas.width, 'h': chispas.height, 'bytes': guardar(chispas, 'chispas_rieles.webp', 80)}
    paves = abrir('paves_legion.png')
    paves = paves.crop(caja(paves, 8))
    paves = paves.resize((round(paves.width * 200 / paves.height), 200), Image.LANCZOS)
    info['paves'] = {'archivo': 'paves_legion.webp', 'w': paves.width, 'h': 200, 'bytes': guardar(paves, 'paves_legion.webp')}
    # Placa de la viñeta de cierre: sin transparencia, se guarda entera y un poco más chica.
    placa = Image.open(ORIGEN / 'vineta_ultimo_tren.jpg').convert('RGB')
    placa = placa.resize((1000, round(placa.height * 1000 / placa.width)), Image.LANCZOS)
    placa.save(DESTINO / 'vineta_ultimo_tren.webp', 'WEBP', quality=82, method=6)
    info['vineta'] = {'archivo': 'vineta_ultimo_tren.webp', 'w': placa.width, 'h': placa.height, 'bytes': (DESTINO / 'vineta_ultimo_tren.webp').stat().st_size}
    bomba = abrir('bomba_zapador.png')
    bomba = bomba.crop(caja(bomba, 4))
    bomba = bomba.resize((144, round(bomba.height * 144 / bomba.width)), Image.LANCZOS)
    info['bomba'] = {'archivo': 'bomba_zapador.webp', 'w': 144, 'h': bomba.height, 'bytes': guardar(bomba, 'bomba_zapador.webp')}
    json.dump(info, sys.stdout, ensure_ascii=False, indent=1)


main()
