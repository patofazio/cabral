"""Convierte las armas elegidas de Ultimate Gun Pack (Quaternius, CC0) a una superficie."""
import json
import struct
from pathlib import Path

root = Path(__file__).resolve().parents[1]

# Colores para Compatibility para la luz nocturna de la plaza.
palette = dict(Black=(.045,.052,.06), Black2=(.019,.021,.024),
               DarkMetal=(.10,.115,.13), Metal=(.24,.255,.27),
               DarkWood=(.29,.115,.05), Wood=(.48,.22,.08), Grey=(.14,.16,.18))
def convertir(nombre, objeto, escala, altura, punta, corredera=False):
    src = next((root / 'arte/objetos').rglob(objeto+'.obj'))
    positions, normals, vertices, indices = [], [], {}, []
    for line in src.read_text().splitlines():
        if not line.strip():
            continue
        key, *args = line.split()
        if key == 'v':
            x,y,z = map(float,args)
            # +X del OBJ apunta a -Z. Centrar el ánima en el origen de boca.
            positions.append((z*escala,(y-altura)*escala,(punta-x)*escala))
        elif key == 'vn':
            x,y,z = map(float,args)
            normals.append((z,y,-x))
        elif key == 'usemtl':
            color = tuple(c ** (1/2.2) for c in palette[args[0]])
        elif key == 'f':
            if objeto == 'Pistol_1':
                # Grupos de vértices de la cubierta, las estrías y las miras del OBJ original.
                ids = [int(c.split('/')[0]) for c in args]
                movil = all(285 <= i <= 518 or 135 <= i <= 142 for i in ids)
                if movil != corredera:
                    continue
            face = []
            for corner in args:
                vi,_,ni = corner.split('/')
                vertex = (positions[int(vi)-1], normals[int(ni)-1], color)
                face.append(vertices.setdefault(vertex,len(vertices)))
            for i in range(1,len(face)-1):
                indices.extend((face[0],face[i],face[i+1]))

    data = bytearray()
    views, accessors = [], []
    for values in zip(*vertices):
        views.append(dict(buffer=0,byteOffset=len(data),byteLength=len(values)*12))
        accessors.append(dict(bufferView=len(accessors),componentType=5126,count=len(values),type='VEC3'))
        for v in values:
            data.extend(struct.pack('<3f',*v))
    accessors[0].update(min=list(map(min,zip(*positions))),max=list(map(max,zip(*positions))))
    views.append(dict(buffer=0,byteOffset=len(data),byteLength=len(indices)*2))
    accessors.append(dict(bufferView=3,componentType=5123,count=len(indices),type='SCALAR'))
    data.extend(struct.pack('<%dH'%len(indices),*indices))
    data.extend(bytes(-len(data)%4))
    doc=dict(asset=dict(version='2.0',copyright='Quaternius, CC0 1.0'),scene=0,
             scenes=[dict(nodes=[0])],nodes=[dict(name=nombre,mesh=0)],
             meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,COLOR_0=2),indices=3,material=0)])],
             materials=[dict(pbrMetallicRoughness=dict(metallicFactor=.22,roughnessFactor=.53))],
             buffers=[dict(byteLength=len(data))],bufferViews=views,accessors=accessors)
    s=json.dumps(doc).encode()
    s+=b' '*(-len(s)%4)
    (root/'constitucion'/(nombre+'.glb')).write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(s)+len(data),len(s),b'JSON')+s+struct.pack('<I4s',len(data),b'BIN\0')+data)
    print(nombre,len(indices)//3, 'triangulos')


convertir('pistola', 'Pistol_1', .104, .580157, 1.479757)
convertir('escopeta', 'Shotgun_SawedOff', .115, .40369, 3.285208)
convertir('subfusil', 'SubmachineGun_1', .11, .62096, 2.27127)

convertir('corredera', 'Pistol_1', .104, .580157, 1.479757, True)
