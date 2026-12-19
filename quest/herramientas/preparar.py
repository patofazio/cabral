"""Prepara el arte, el sonido y la escena de la prueba de Quest a partir del juego original.
Solo lee de ../assets y ../src: el juego de navegador no se toca. Uso: python herramientas/preparar.py"""
import base64, json, math, random, re, struct, wave
from pathlib import Path
from PIL import Image, ImageEnhance

AQUI = Path(__file__).resolve().parent.parent
JUEGO = AQUI.parent
ARTE, SONIDO, DATOS = AQUI / 'arte', AQUI / 'sonido', AQUI / 'datos'
for d in (ARTE, SONIDO, DATOS):
    d.mkdir(exist_ok=True)

def js_objeto(archivo, nombre):
    texto = (JUEGO / 'src' / archivo).read_text(encoding='utf-8')
    m = re.search(r'const ' + nombre + r'=(\{.*\});?\s*$', texto, re.S)
    return json.loads(m.group(1).rstrip(';')) if archivo == 'art.js' else m.group(1)

ART = js_objeto('art.js', 'ART')
im = lambda n: Image.open(JUEGO / 'assets' / (n + '.webp')).convert('RGBA')

# ───────── soldados: las piezas del esqueleto armadas en la pose de reposo ─────────
soldado, rig = im('soldado'), ART['rig']
ORDEN = ['thighL', 'footL', 'shinL', 'thighR', 'footR', 'shinR', 'torso', 'head', 'upL', 'foreL', 'gun']
TIPOS = {'soldado': 0, 'granadero': 1, 'tirador': 2, 'pesado': 3}
for nombre, fila in TIPOS.items():
    lienzo = Image.new('RGBA', (360, 620))
    for p in ORDEN:
        x, y, w, h, dx, dy = rig['boxes'][p]
        pieza = soldado.crop((x, y + fila * rig['H'], x + w, y + fila * rig['H'] + h))
        lienzo.alpha_composite(pieza, (dx, dy))
    caja = lienzo.getbbox()
    lienzo.crop(caja).save(ARTE / f'soldado_{nombre}.png')
    print('soldado', nombre, caja)

# ───────── utilería: cada cobertura y el barril, con su punto de apoyo en el piso ─────────
props = im('props')
utileria = {}
for n, e in ART['props'].items():
    if not (n.endswith('_l') or n == 'g0' or n in ('botiquin', 'municion', 'granadas')):
        continue
    props.crop((e['x'], e['y'], e['x'] + e['w'], e['y'] + e['h'])).save(ARTE / f'{n}.png')
    utileria[n] = {k: e[k] for k in ('w', 'h', 'px', 'ox', 'oy')}

# ───────── la estación: la fachada hasta la línea del piso y el cielo ─────────
# En el juego la pintura ocupa 1760×990 px de pantalla desde (-80,-45). El piso pintado empieza en y=600.
est = im('constitucion')
corte = round((600 + 45) / 990 * est.height)
fachada = est.crop((0, 0, est.width, corte))
# arriba y a los costados se funde con el cielo, para que no se note el borde de la pintura
alfa = Image.new('L', fachada.size, 255)
px = alfa.load()
for y in range(fachada.height):
    for x in range(fachada.width):
        u = min(1, y / (fachada.height * .3)) * min(1, x / (fachada.width * .06), (fachada.width - 1 - x) / (fachada.width * .06))
        px[x, y] = int(255 * u * u * (3 - 2 * u))
fachada.putalpha(alfa)
fachada.save(ARTE / 'estacion.png')
im('constitucion_cielo').save(ARTE / 'cielo.png')

# ───────── tus sacos: la tira de la barricada ─────────
sprites = im('sprites')
tira = sprites.crop((767, 721, 767 + 769, 721 + 197))
# Un tramo de muro de 1,47 × 1,30 m: tres filas de la tira, las de abajo más oscuras.
ppm, ancho, alto = 348, 512, 452
fw, fh = round(2.06 * ppm), round(.53 * ppm)
muro = Image.new('RGBA', (ancho, alto))
for f in (2, 1, 0):
    fila = ImageEnhance.Brightness(tira.resize((fw, fh))).enhance(1 - f * .12)
    y = min(f * 150, alto - fh)
    for ox in (-(260 if f % 2 else 80), -(260 if f % 2 else 80) + round(fw * .93)):
        muro.alpha_composite(fila, (0, y), (max(0, -ox), 0)) if ox < 0 else muro.alpha_composite(fila, (ox, y))
muro.save(ARTE / 'sacos_muro.png')

# ───────── la escena: coberturas y barriles de Constitución, en metros ─────────
F = 900
plaza = [[365, 64], [800, 60], [1235, 66], [590, 87], [1035, 90], [235, 118], [1375, 121]]
tipos = ['cajas', 'bolsas', 'barrera', 'columna', 'tambores', 'barrera', 'bolsas']
coberturas = [{'tipo': t, 'x': round((x + (70 if j % 2 else -45) - 800) / s, 3), 'z': round(F / s, 3)}
              for j, ((x, s), t) in enumerate(zip(plaza, tipos))]
barriles = [{'x': round((x - 800) / s, 3), 'z': round(F / s, 3)} for x, s in [[717, 83], [1135, 102], [430, 109]]]
cubre = {'barrera': [2.1, .95], 'bolsas': [2.1, .97], 'columna': [2.6, .92], 'cajas': [2.1, 1.08], 'tambores': [1.9, .9], 'auto': [4.1, .88]}
escena = {
    'camara': 1.72, 'fondo': 23.8,
    'estacion': {'ancho': round(1760 * 23.8 / F, 2), 'alto': round((600 + 45) * 23.8 / F, 2)},
    'coberturas': coberturas, 'barriles': barriles, 'utileria': utileria, 'cubre': cubre,
}
(DATOS / 'escena.json').write_text(json.dumps(escena, indent=1, ensure_ascii=False), encoding='utf-8')

# ───────── sonido: las grabaciones del juego (CC0) y una explosión sintetizada ─────────
banco = js_objeto('bancoFx.js', 'BancoFx')
for clave, raw in re.findall(r'"(\w+)":\s*"([A-Za-z0-9+/=]+)"', banco):
    with wave.open(str(SONIDO / f'{clave}.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(32000); w.writeframes(base64.b64decode(raw))

def sintetizar(nombre, segundos, muestra):
    r = 32000
    datos = b''.join(struct.pack('<h', max(-32767, min(32767, int(muestra(i / r) * 32767)))) for i in range(int(segundos * r)))
    with wave.open(str(SONIDO / f'{nombre}.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(r); w.writeframes(datos)

random.seed(4)
estado = {'b': 0.0, 'c': 0.0}
def explosion(t):
    ruido = random.uniform(-1, 1)
    estado['b'] += (ruido - estado['b']) * (0.05 + 0.25 * math.exp(-t * 6))  # se oscurece al apagarse
    estado['c'] += (estado['b'] - estado['c']) * 0.2
    golpe = math.sin(2 * math.pi * 48 * t * (1 - t * 0.4)) * math.exp(-t * 7)
    return (estado['c'] * 2.6 + golpe * 0.7) * math.exp(-t * 2.2) * min(1, t * 400)
sintetizar('explosion', 1.8, explosion)
sintetizar('pitido', .09, lambda t: math.sin(2 * math.pi * 1900 * t) * 0.35 * min(1, (0.09 - t) * 60))
print('listo:', len(list(ARTE.iterdir())), 'imágenes,', len(list(SONIDO.iterdir())), 'sonidos')
