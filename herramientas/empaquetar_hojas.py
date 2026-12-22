"""Recorta las hojas de Nano Banana en cuadros y arma un atlas por hoja.
Uso: python herramientas/empaquetar_hojas.py
Escribe assets/<hoja>.webp y src/hojas.js. Los puntos están en la hoja vista a 900 × 600."""
from pathlib import Path
import json
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

RAIZ = Path(__file__).resolve().parent.parent
VISTA = 900
# columnas, filas, escala del atlas, y por cuadro: ancla y punto de interés (boca del arma o mano)
HOJAS = {
    'atacante': (4, 2, .9, [((133, 282), None), ((379, 282), None), ((555, 277), (504, 69)), ((792, 272), (697, 88)),
                           ((100, 585), (166, 484)), ((325, 583), (393, 479)), ((555, 563), (640, 541)), ((792, 566), None)]),
    'asaltante': (3, 2, .9, [((155, 285), None), ((475, 287), None), ((760, 287), None),
                            ((150, 580), (240, 367)), ((445, 583), None), ((755, 550), None)]),
    'cuadrilla': (3, 2, .95, [((140, 278), None), ((430, 278), None), ((735, 272), (880, 103)),
                             ((160, 580), (200, 345)), ((455, 575), None), ((755, 590), (825, 360))]),
    'baliza': (3, 1, .9, [((148.5, 556.5), (175.5, 208.5)), ((448.5, 556.5), (478.5, 208.5)), ((750.0, 511.5), None)]),
    'abanderado': (3, 1, .5, [((160, 578), (184, 40)), ((440, 550), (477, 135)), ((790, 548), None)]),
    # Carrera hacia la derecha: ancla en el torso y el pie más bajo; punto en el visor.
    'abanderado_corre': (4, 1, .5, [((121.1, 464.7), (178.4, 103.5)), ((338.2, 461.8), (392.1, 86.8)), ((564.9, 462.4), (621.8, 101.5)), ((779.7, 462.1), (828.7, 90.9))]),
    'escotilla': (3, 1, .7, [((148, 365), None), ((442, 365), None), ((750, 365), None)]),
    'taller': (4, 2, 1.15, [((169, 220.5), None), ((396.6, 219.4), (374, 95.6)), ((620.4, 218.3), (590.6, 104)), ((842.6, 218.3), None),
                            ((174.4, 466.9), (152, 382.5)), ((399.4, 466.9), (365.6, 393.8)), ((621.6, 466.9), None), ((829.7, 471.4), None)]),
}

# Límites de columna propios cuando una figura se pasa de su celda.
CORTES = {'escotilla': [0, 291, 625, 900], 'abanderado_corre': [0, 235.3, 449.8, 674.8, 900]}  # celdas desparejas, con líneas


def giro(nombre='giro', guia_png='guia_torreta.png', cols=4, filas=4, celda=(413, 230), ppm=158, ancla=(180, 288), cuadros=16, frio=.4):
    """La hoja del giro respeta la guía 3D: celdas fijas, sin recortar, con el pivote siempre en el mismo punto."""
    img = Image.open(RAIZ / 'arte/nano-banana' / (nombre + '.jpg'))
    guia = Image.open(RAIZ / 'arte/nano-banana' / guia_png).resize(img.size, Image.LANCZOS)
    p, a = recortar(img)
    _, g = recortar(guia)
    a = a * np.clip(ndimage.gaussian_filter(ndimage.binary_dilation(g > .3, iterations=4).astype(np.float32), 1) * 1.6, 0, 1)
    # Acero frío, como los cascos. La lente conserva su rojo.
    lente = (p[..., 0] > 150) & (p[..., 1] < 80) & (p[..., 2] < 80)
    gris = (p @ np.array([.3, .59, .11], np.float32))[..., None]
    p = np.where(lente[..., None], p, np.clip((p * frio + gris * (1 - frio)) * np.array([.95, 1.02, 1.12]), 0, 255))
    if nombre == 'heli':  # vuela contra un cielo oscuro
        sobra = np.clip(np.minimum(p[..., 0], p[..., 2]) - p[..., 1] - 6, 0, None)  # borde violeta en los patines
        p[..., 0] -= sobra
        p[..., 2] -= sobra
        p = 255 * (p / 255) ** .72
    # Sin restos de la celda vecina en los bordes.
    alto, ancho = a.shape
    for i in range(cols + 1):
        a[:, max(0, i * ancho // cols - 5):i * ancho // cols + (0 if i == 0 else 2)] = 0
    w, h = celda
    atlas = Image.new('RGBA', (w * cols, h * filas))
    capa = np.dstack([p * a[..., None], a * 255])
    canales = [np.asarray(Image.fromarray(capa[..., i].astype(np.float32), 'F').resize(atlas.size, Image.LANCZOS)) for i in range(4)]
    c = np.dstack(canales)
    al = np.clip(c[..., 3:], 0, 255)
    atlas = Image.fromarray(np.dstack([np.clip(c[..., :3] * 255 / np.maximum(al, 1), 0, 255), al]).astype(np.uint8), 'RGBA')
    destino = RAIZ / 'assets' / (nombre + '.webp')
    atlas.save(destino, 'WEBP', quality=92, method=6)
    print(nombre, atlas.size, destino.stat().st_size, 'bytes')
    q = w / (ancho / cols)
    # k: px del atlas por metro del modelo. Ancla: base del aro de giro.
    return {'k': round(ppm * q, 2), 'c': [[i % cols * w, i // cols * h, w, h, round(ancla[0] * q, 1), round(ancla[1] * q, 1)] for i in range(cuadros)]}


def recortar(img):
    """Quita el magenta y limpia su reflejo en los bordes."""
    p = np.asarray(img.convert('RGB')).astype(np.float32)
    r, g, b = p[..., 0], p[..., 1], p[..., 2]
    exceso = np.minimum(r, b) - g
    alfa = 1 - np.clip((exceso - 40) / 95, 0, 1)
    quita = np.clip(exceso - 40, 0, None)
    p[..., 0] -= quita
    p[..., 2] -= quita
    return p, alfa


def limpiar(alfa):
    """Descarta la grilla y las migas: queda lo que pesa como parte de la figura."""
    partes, n = ndimage.label(alfa > .35)
    if not n:
        raise SystemExit('Celda vacía')
    cajas = ndimage.find_objects(partes)
    areas = ndimage.sum(alfa > .35, partes, range(1, n + 1))
    sirve = np.zeros(n + 1, bool)
    for i, (caja, area) in enumerate(zip(cajas, areas), 1):
        h, w = (s.stop - s.start for s in caja)
        linea = min(h, w) < 14 or area < h * w * .06
        sirve[i] = area > areas.max() * .0015 and not linea
    return alfa * ndimage.binary_dilation(sirve[partes], iterations=3)


def insignia(p, alfa):
    """El enemigo no lleva la bandera argentina: el parche pasa a rojo de la Legión."""
    claro = p.min(axis=2) > 105
    azul = (p[..., 2] > 120) & (p[..., 2] > p[..., 0] * 1.12)
    partes, n = ndimage.label(ndimage.binary_closing(claro & (alfa > .9), iterations=4))
    for i, caja in enumerate(ndimage.find_objects(partes), 1):
        h, w = (s.stop - s.start for s in caja)
        if not (12 < h < 60 and 12 < w < 60):
            continue
        y0, x0 = max(0, caja[0].start - 14), max(0, caja[1].start - 14)
        zona = np.s_[y0:caja[0].stop + 14, x0:caja[1].stop + 14]
        if azul[zona].mean() < .2:
            continue
        m = (claro | azul)[zona]
        luz = p[zona].max(axis=2, keepdims=True) / 255
        p[zona] = np.where(m[..., None], luz * np.array([150, 26, 22]), p[zona])


def congreso():
    """Segunda pintura del fondo de la Plaza, solo la franja del edificio."""
    img = Image.open(RAIZ / 'arte/nano-banana/congreso_roto.jpg').convert('RGB').resize((1672, 941), Image.LANCZOS)
    img.crop((0, 0, 1672, 560)).save(RAIZ / 'assets/congreso_roto.webp', 'WEBP', quality=84, method=6)


def restos_heli():
    p, a = recortar(Image.open(RAIZ / 'arte/nano-banana/heli_restos.jpg'))
    a = limpiar(a)
    ys, xs = np.where(a > .1)
    zona = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    p, a = p[zona], a[zona]
    w = 900
    h = round(w * a.shape[0] / a.shape[1])
    capa = np.dstack([p * a[..., None], a * 255]).astype(np.float32)
    c = np.dstack([np.asarray(Image.fromarray(capa[..., i], 'F').resize((w, h), Image.LANCZOS)) for i in range(4)])
    al = np.clip(c[..., 3:], 0, 255)
    im = Image.fromarray(np.dstack([np.clip(c[..., :3] * 255 / np.maximum(al, 1), 0, 255), al]).astype(np.uint8), 'RGBA')
    im.save(RAIZ / 'assets/heli_restos.webp', 'WEBP', quality=90, method=6)
    return {'k': 1, 'c': [[0, 0, w, h, w / 2, h - 14]]}


def placa(nombre):
    """Viñeta de cierre, sin recorte."""
    im = Image.open(RAIZ / 'arte/nano-banana' / (nombre + '.jpg')).convert('RGB').resize((1080, 810), Image.LANCZOS)
    im.save(RAIZ / 'assets' / (nombre + '.webp'), 'WEBP', quality=86, method=6)


def retratos():
    """Seis caras en 3 × 2, sin las canaletas. El Capitán, La Sombra y el piloto salen de la hoja corregida."""
    base, mascara = (Image.open(RAIZ / 'arte/nano-banana' / n).convert('RGB') for n in ('retratos.jpg', 'retratos_mascara.jpg'))
    lado, hoja = 460, Image.new('RGB', (1380, 920))
    for i, (img, celda) in enumerate([(base, 0), (base, 1), (mascara, 0), (mascara, 4), (base, 4), (mascara, 5)]):
        w, h = img.width / 3, img.height / 2
        x, y, m = celda % 3 * w, celda // 3 * h, w * .018
        hoja.paste(img.crop((round(x + m), round(y + m), round(x + w - m), round(y + h - m))).resize((lado, lado), Image.LANCZOS), (i % 3 * lado, i // 3 * lado))
    hoja.save(RAIZ / 'assets/retratos.webp', 'WEBP', quality=86, method=6)


def equipo(lado=256):
    """Los seis que hablan por la radio, recortados cerca de la cara: en pantalla miden unos 90 px."""
    img = Image.open(RAIZ / 'arte/nano-banana/equipo.jpg').convert('RGB')
    e, hoja = img.width / 2337, Image.new('RGB', (lado * 3, lado * 2))
    for i, (x, y, l) in enumerate([(160, 50, 480), (912, 60, 505), (1690, 70, 510), (178, 826, 500), (920, 846, 470), (1738, 826, 500)]):
        cara = img.crop(tuple(round(v * e) for v in (x, y, x + l, y + l))).resize((lado, lado), Image.LANCZOS)
        cara = cara.point(lambda v: round(255 * (v / 255) ** .86)).filter(ImageFilter.UnsharpMask(1.2, 60, 2))
        hoja.paste(cara, (i % 3 * lado, i // 3 * lado))
    hoja.save(RAIZ / 'assets/equipo.webp', 'WEBP', quality=86, method=6)


def festejo(alto=640):
    """Cabral de espaldas: respira, saca el asta y la alza. El asta de la última pose la dibuja el juego, más larga y con el paño."""
    img = Image.open(RAIZ / 'arte/nano-banana/festejo.jpg')
    p, a = recortar(img)
    u = img.width / 2576
    a[:round(170 * u), round(1985 * u):round(2085 * u)] = 0
    e, cuadros, partes, x = alto / (1250 * u), [], [], 0
    # caja de cada pose, apoyo entre los pies y puño que lleva el asta
    for x0, x1, pie, mano in [(60, 650, (330, 1362), (130, 790)), (690, 1280, (985, 1362), (845, 250)), (1900, 2576, (2225, 1362), (2022, 190))]:
        zona = np.s_[:round(1385 * u), round(x0 * u):round(x1 * u)]
        aa = limpiar(a[zona])
        capa = np.dstack([p[zona] * aa[..., None], aa * 255]).astype(np.float32)
        w, h = round(capa.shape[1] * e), round(capa.shape[0] * e)
        c = np.dstack([np.asarray(Image.fromarray(capa[..., i], 'F').resize((w, h), Image.LANCZOS)) for i in range(4)])
        al = np.clip(c[..., 3:], 0, 255)
        partes.append(Image.fromarray(np.dstack([np.clip(c[..., :3] * 255 / np.maximum(al, 1), 0, 255), al]).astype(np.uint8), 'RGBA'))
        cuadros.append([x, 0, w, h, *(round(v * u * e, 1) for v in (pie[0] - x0, pie[1], mano[0] - x0, mano[1]))])
        x += w + 4
    atlas = Image.new('RGBA', (x, max(q.height for q in partes)))
    for q, im in zip(cuadros, partes):
        atlas.paste(im, (q[0], 0))
    atlas.save(RAIZ / 'assets/festejo.webp', 'WEBP', quality=90, method=6)
    return {'k': alto, 'c': cuadros}


def organo(ancho=860):
    """Camión lanzacohetes: sano, dañado y destruido, apilados y alineados por el paragolpes y las ruedas."""
    img = Image.open(RAIZ / 'arte/nano-banana/organo.jpg')
    p, a = recortar(img)
    alto = img.height // 3
    filas = []
    for i in range(3):
        rgb, alfa = p[i * alto:(i + 1) * alto], limpiar(a[i * alto:(i + 1) * alto])
        ys, xs = np.where(alfa > .1)
        filas.append((255 * (rgb / 255) ** .84, alfa, xs.min(), xs.max() + 1, ys.min(), ys.max() + 1))
    x0, x1 = min(f[2] for f in filas), max(f[3] for f in filas)
    e = ancho / (x1 - x0)
    cuadros, y = [], 0
    partes = []
    for rgb, alfa, _, _, y0, y1 in filas:
        aa, h = alfa[y0:y1, x0:x1], round((y1 - y0) * e)
        capa = np.dstack([rgb[y0:y1, x0:x1] * aa[..., None], aa * 255]).astype(np.float32)
        c = np.dstack([np.asarray(Image.fromarray(capa[..., j], 'F').resize((ancho, h), Image.LANCZOS)) for j in range(4)])
        al = np.clip(c[..., 3:], 0, 255)
        partes.append(Image.fromarray(np.dstack([np.clip(c[..., :3] * 255 / np.maximum(al, 1), 0, 255), al]).astype(np.uint8), 'RGBA'))
        cuadros.append([0, y, ancho, h, ancho / 2, h - 3])
        y += h + 4
    atlas = Image.new('RGBA', (ancho, y))
    for im, q in zip(partes, cuadros):
        atlas.paste(im, (0, q[1]))
    atlas.save(RAIZ / 'assets/organo.webp', 'WEBP', quality=88, method=6)
    print('organo', atlas.size)
    return {'k': 1, 'c': cuadros}


def main():
    congreso()
    retratos()
    equipo()
    placa('refuerzos')
    tabla = {'giro': giro(), 'heli': giro('heli', 'guia_helicoptero.png', 3, 3, (504, 281), 212, (585, 276), 9, .8), 'heli_restos': restos_heli(), 'organo': organo(), 'festejo': festejo()}
    for nombre, (cols, filas, k, puntos) in HOJAS.items():
        img = Image.open(RAIZ / 'arte/nano-banana' / (nombre + '.jpg'))
        W, H = img.size
        q = W / VISTA
        p, alfa = recortar(img)
        cuadros = []
        for i, (ancla, punto) in enumerate(puntos):
            cx, cy = i % cols, i // cols
            m = 7
            cortes = [c * q for c in CORTES[nombre]] if nombre in CORTES else [W * c / cols for c in range(cols + 1)]
            x0, x1 = round(cortes[cx]) + m, round(cortes[cx + 1]) - m
            y0, y1 = round(H * cy / filas) + m, round(H * (cy + 1) / filas) - m
            a, rgb = limpiar(alfa[y0:y1, x0:x1]), p[y0:y1, x0:x1].copy()
            if nombre == 'asaltante':
                insignia(rgb, a)
            if nombre in ('asaltante', 'atacante'):  # uniforme negro de noche: levantar las sombras
                rgb = 255 * (rgb / 255) ** .74
            ys, xs = np.where(a > .1)
            bx, by, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
            # Alfa premultiplicado al reducir, para que el borde no traiga color de afuera.
            aa = a[by:by1, bx:bx1]
            capa = np.dstack([rgb[by:by1, bx:bx1] * aa[..., None], aa * 255])
            w, h = round((bx1 - bx) * k / q), round((by1 - by) * k / q)
            canales = [Image.fromarray(capa[..., j].astype(np.float32), 'F').resize((w, h), Image.LANCZOS) for j in range(4)]
            c = np.dstack([np.asarray(j) for j in canales])
            al = np.clip(c[..., 3:], 0, 255)
            col = np.clip(c[..., :3] * 255 / np.maximum(al, 1), 0, 255)
            im = Image.fromarray(np.dstack([col, al]).astype(np.uint8), 'RGBA')
            ref = lambda pt: [round((pt[0] * q - x0 - bx) * k / q, 1), round((pt[1] * q - y0 - by) * k / q, 1)]
            cuadros.append((im, ref(ancla), ref(punto) if punto else []))
        ancho = max(sum(c[0].width + 4 for c in cuadros[f * cols:(f + 1) * cols]) for f in range(filas))
        altos = [max(c[0].height for c in cuadros[f * cols:(f + 1) * cols]) + 4 for f in range(filas)]
        atlas = Image.new('RGBA', (ancho, sum(altos)))
        filas_js = []
        for f in range(filas):
            x = 0
            for im, a, pt in cuadros[f * cols:(f + 1) * cols]:
                y = sum(altos[:f])
                atlas.paste(im, (x, y))
                filas_js.append([x, y, im.width, im.height, *a, *pt])
                x += im.width + 4
        destino = RAIZ / 'assets' / (nombre + '.webp')
        atlas.save(destino, 'WEBP', quality=90, method=6)
        tabla[nombre] = {'k': k, 'c': filas_js}
        print(nombre, atlas.size, destino.stat().st_size, 'bytes')
    js = "'use strict';\n// Generado por herramientas/empaquetar_hojas.py. Cuadro: x, y, ancho, alto, ancla x, ancla y, punto x, punto y.\nconst HOJAS={\n"
    for n, d in tabla.items():
        js += f" {n}:{{k:{d['k']},c:{json.dumps(d['c'], separators=(',', ':'))}}},\n"
    js += """};
// Dibuja el cuadro i con el ancla en (x,y). q: px de pantalla por unidad de la hoja vista a 900 px. d=-1 lo espeja.
function cuadroHoja(n,i,x,y,q,d=1,ang=0,ex=1){
 const o=HOJAS[n],f=o.c[i],e=q/o.k;
 c.save();c.translate(x,y);c.scale(d*ex,1);if(ang)c.rotate(ang);
 c.drawImage(IMG[n],f[0],f[1],f[2],f[3],-f[4]*e,-f[5]*e,f[2]*e,f[3]*e);c.restore();
}
// Punto de interés del cuadro (boca del arma, manos) en pantalla.
function puntoHoja(n,i,x,y,q,d=1,ex=1){
 const o=HOJAS[n],f=o.c[i],e=q/o.k;
 return {x:x+d*ex*(f[6]-f[4])*e,y:y+(f[7]-f[5])*e};
}
"""
    (RAIZ / 'src/hojas.js').write_text(js, encoding='utf8', newline='\n')


main()
