"""Prepara Character Soldier de Quaternius para Quest. Conserva el rig y agrupa los materiales."""
import json, struct
from pathlib import Path
import numpy as np

root = Path(__file__).resolve().parents[1]
src = (root/"biblioteca/transporte/soldier.glb").read_bytes()
end = 20 + int.from_bytes(src[12:16], "little")
doc = json.loads(src[20:end])
buf = bytearray(src[end+8:])
def read(i):
    a = doc["accessors"][i]
    v = doc["bufferViews"][a["bufferView"]]
    dtype = {5121:"u1",5123:"<u2",5125:"<u4",5126:"<f4"}[a["componentType"]]
    n = int(a["type"][-1]) if a["type"].startswith("VEC") else 1
    assert "byteStride" not in v
    return np.frombuffer(bytes(buf),dtype,a["count"]*n,v.get("byteOffset",0)+a.get("byteOffset",0)).reshape(-1,n)

def add(x,typ,pos=False):
    buf.extend(bytes(-len(buf)%4))
    doc["bufferViews"].append(dict(buffer=0,byteOffset=len(buf),byteLength=x.nbytes))
    buf.extend(x.tobytes())
    a = dict(bufferView=len(doc["bufferViews"])-1,count=len(x),componentType=typ,type="SCALAR" if x.shape[1]==1 else "VEC"+str(x.shape[1]))
    if pos:
        a.update(min=x.min(0).tolist(),max=x.max(0).tolist())
    doc["accessors"].append(a)
    return len(doc["accessors"])-1

meshes=[]
for node in doc["nodes"]:
    if "mesh" not in node:
        continue
    m = doc["meshes"][node.pop("mesh")]
    if m["name"] not in ("Body","Head","SMG","ShoulderPad.L","ShoulderPad.R"):
        continue
    node["mesh"]=len(meshes)
    meshes.append(m)
    parts=m["primitives"]
    attrs={}
    idx=[]
    count=0
    for p in parts:
        for key,i in p["attributes"].items():
            if key!="TEXCOORD_0":
                attrs.setdefault(key,[]).append(read(i))
        size=len(attrs["POSITION"][-1])
        color=doc["materials"][p["material"]]["pbrMetallicRoughness"]["baseColorFactor"]
        attrs.setdefault("COLOR_0",[]).append(np.tile(color,(size,1)))
        idx.append(read(p["indices"]).astype("u4")+count)
        count+=size
    assert count<65536
    a={k:add(np.concatenate(v).astype("u2" if k=="JOINTS_0" else "f4"),5123 if k=="JOINTS_0" else 5126,k=="POSITION") for k,v in attrs.items()}
    m["primitives"]=[dict(attributes=a,indices=add(np.concatenate(idx).astype("u2"),5123),material=0)]
doc["meshes"]=meshes
doc["materials"]=[dict(pbrMetallicRoughness=dict(metallicFactor=0))]
doc["animations"]=[a for a in doc["animations"] if a["name"].split("|")[-1] in ("Idle_Shoot","Run_Gun","Duck","HitReact","Death","Punch","Idle")]
for a in doc["animations"]:
    a["name"]=a["name"].split("|")[-1]
buf.extend(bytes(-len(buf)%4))
doc["buffers"][0]["byteLength"]=len(buf)
j=json.dumps(doc,separators=(",",":")).encode()
j+=b" "*(-len(j)%4)
(root/"constitucion/soldado.glb").write_bytes(struct.pack("<4sIII4s",b"glTF",2,28+len(j)+len(buf),len(j),b"JSON")+j+struct.pack("<II",len(buf),0x004e4942)+buf)
