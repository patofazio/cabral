"""Materiales y utilería de Constitución. Python + NumPy + Pillow, fuentes de Windows."""
from pathlib import Path
import json, struct, io
import numpy as np
from PIL import Image, ImageDraw, ImageFont

out=Path(__file__).resolve().parents[1]/'constitucion'
rng=np.random.default_rng(1870)
y,x=np.mgrid[:512,:512]
def noise(n):
    a=rng.normal(size=(n,n))
    i,j=y*n//512,x*n//512
    u,v=x*n/512-j,y*n/512-i
    return sum(a[(i+b)%n,(j+c)%n]*(v if b else 1-v)*(u if c else 1-u)
               for b in (0,1) for c in (0,1))
def rgb(a):
    return Image.fromarray(np.clip(a,0,255).astype(np.uint8))
def shade(base,f):
    return rgb(np.array(base)*f[:,:,None])
def font(size):
    return ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',size)
# Lona: tensión en los pliegues, costura y bandas de identificación.
weave=np.cos(x*np.pi/2)*np.cos(y*np.pi/2)
folds=np.sin(.21*x+noise(7)*2)*np.abs(np.cos(y*np.pi/512))**6
f=1+.11*weave+.13*noise(6)+.06*noise(44)+.09*noise(512)+.16*folds
f*=1-.29*(np.abs(x-104)<6)-.24*(np.abs(x-120)<3)
f*=1-.44*np.exp(-((y-256)/5)**2)+.15*np.exp(-((y-247)/4)**2)
f+=.24*((abs(y-254)<2)&(x%12<8))
shade([168,140,99],f).save(out/'lona.png')
# Baldosas porteñas de nueve panes, juntas y manchas de humedad. 2,4 m por repetición.
joint=np.minimum(x%64,y%64)
groove=np.minimum(x%64%21,y%64%21)
f=1+.15*noise(512)+.13*noise(9)+.08*noise(35)+.065*rng.normal(size=(8,8))[y//64,x//64]
f*=np.where(joint<2,.29,np.where(groove==0,.6,np.where(groove==1,1.24,1)))
shade([98,105,116],f).save(out/'vereda.png')
# Atlas para cada modelo. Coordenadas en una cuadrícula virtual de 1024.
def start(color):
    global im,d,pos,normals,uv,indices
    im=Image.new('RGB',(1024,1024),color)
    d=ImageDraw.Draw(im)
    pos=[]; normals=[]; uv=[]; indices=[]
    for i,c in enumerate(['#262f30','#aca598','#d8aa42','#586053']):
        d.rectangle((i*256,912,i*256+255,1023),fill=c)
dark,steel,gold,paint=[(i*256+16,926,224,80) for i in range(4)]
def box(x,y,z,w,h,b,t=paint,front=None):
    center=np.array([x,y,z])
    size=np.array([w,h,b])*.5
    for n in [(0,0,1),(0,0,-1),(1,0,0),(-1,0,0),(0,1,0),(0,-1,0)]:
        up=(0,1,0) if not n[1] else (0,0,-n[1])
        right=np.cross(up,n)
        u,v,du,dv=front if front and n[2]==1 else t
        i=len(pos)
        for p,q in [(-1,-1),(1,-1),(1,1),(-1,1)]:
            pos.append(center+size*(np.array(n)+right*p+np.array(up)*q))
            normals.append(n)
            uv.append(((u+(p+1)*du/2)/1024,(v+(1-q)*dv/2)/1024))
        indices.extend([i,i+1,i+2,i,i+2,i+3])

def save(name):
    buf=io.BytesIO()
    base=np.asarray(im.resize((512,512),Image.Resampling.LANCZOS))
    f=1+.055*noise(12)+.07*noise(512)+.04*noise(80)
    f[np.logical_and(noise(110)>1.3,noise(15)>0.8)]*=.48
    shade(base,f).save(buf,'PNG')
    data=bytearray()
    views=[]; acc=[]
    def append(b):
        views.append(dict(buffer=0,byteOffset=len(data),byteLength=len(b)))
        data.extend(b)
        data.extend(bytes(-len(data)%4))
    for values,typ in [(pos,"VEC3"),(normals,"VEC3"),(uv,"VEC2"),(indices,"SCALAR")]:
        scalar=typ=="SCALAR"
        arr=np.array(values,dtype="<u2" if scalar else "<f4")
        acc.append(dict(bufferView=len(views),componentType=5123 if scalar else 5126,count=len(arr),type=typ))
        append(arr.tobytes())
        if values is pos:
            acc[0].update(min=arr.min(0).tolist(),max=arr.max(0).tolist())
    append(buf.getvalue())
    doc=dict(asset=dict(version="2.0"),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(name=name,mesh=0)],
     meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,TEXCOORD_0=2),indices=3,material=0)])],
     materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=.72))],
     textures=[dict(source=0)],images=[dict(bufferView=4,mimeType="image/png")],
     buffers=[dict(byteLength=len(data))],bufferViews=views,accessors=acc)
    s=json.dumps(doc).encode()
    s+=b" "*(-len(s)%4)
    (out/(name+".glb")).write_bytes(struct.pack("<4sIII4s",b"glTF",2,28+len(s)+len(data),len(s),b"JSON")+s+struct.pack("<I4s",len(data),b"BIN\0")+data)
    print(name,len(indices)//3)


def torno(perfil,tex,n=16):
    # Perfil de abajo hacia arriba. Centro de la etiqueta en +Z.
    x0,y0,w,h=tex
    for j,(r,y1) in enumerate(perfil):
        a,b=perfil[max(j-1,0)]
        c,e=perfil[min(j+1,len(perfil)-1)]
        for k in range(n+1):
            t=2*np.pi*(k/n-.5)
            s,z=np.sin(t),np.cos(t)
            pos.append([r*s,y1,r*z])
            normals.append(np.array([s*(e-b),a-c,z*(e-b)])/np.hypot(e-b,a-c))
            uv.append([(x0+w*k/n)/1024,(y0+h*(1-(y1-perfil[0][1])/(perfil[-1][1]-perfil[0][1])))/1024])
            i=len(pos)-1
            if j and k:
                indices.extend([i-n-2,i-n-1,i,i-n-2,i,i-1])

start('#cd3222')
for y1 in [64,805]:
    d.rectangle((0,y1,1024,y1+58),fill='#ffbf31')
    for k in range(-1,9):
        a=k*128
        d.polygon([(a,y1),(a+62,y1),(a+110,y1+58),(a+48,y1+58)],fill='#211f1d')
for y1 in [212,675]:
    d.rectangle((0,y1,1024,y1+24),fill='#551919')
    d.rectangle((0,y1,1024,y1+6),fill='#ff9771')
for w,c in [(180,'#381616'),(165,'#ffdf76')]:
    d.polygon([(512-w,437),(512,437-w),(512+w,437),(512,437+w)],fill=c)
d.polygon([(484,354),(540,354),(525,479),(499,479)],fill='#321b17')
d.ellipse((493,499,531,537),fill='#321b17')
d.text((512,636),'PELIGRO',font=font(48),fill='white',anchor='mm')
torno([(0,0),(.28,.002),(.29,.023),(.275,.04),(.275,.205),(.289,.22),(.275,.237),
       (.275,.652),(.289,.67),(.275,.69),(.275,.86),(.29,.88),(.29,.9),(.265,.9),(.26,.88),(0,.879)],(0,4,1024,902),20)
save('peligro')

start('#788145')
for yy in [105,725]:
    d.rectangle((0,yy,1024,yy+55),fill='#f4bd35')
for yy in range(212,710,122):
    d.rectangle((0,yy,1024,yy+12),fill='#343e24')
for xx in range(32,1024,96):
    d.rectangle((xx,204,xx+8,710),fill='#394829')
d.rectangle((389,328,635,555),fill='#566335')
d.text((512,440),'03',font=font(138),fill='#fbe29c',anchor='mm')
torno([(0,-.052),(.022,-.051),(.036,-.037),(.041,-.019),(.041,.009),(.036,.025),(.022,.037),(0,.038)],(0,0,1024,898))
torno([(0,.034),(.019,.036),(.017,.051),(.013,.056),(0,.057)],dark,12)
box(.012,.058,0,.062,.007,.017,steel)
box(.043,.031,0,.007,.059,.017,steel)
# Anilla
for k in range(12):
    t=k*np.pi/6
    box(-.026+.014*np.sin(t),.042+.014*np.cos(t),.012,.007,.007,.004,gold)
save('granada')

start('#192931')
d.rectangle((0,0,1023,370),fill='#102230')
d.ellipse((38,51,293,306),fill='#1584c7')
d.text((166,177),'C',font=font(200),anchor='mm',fill='white')
d.text((651,175),'Constitución',font=font(108),anchor='mm',fill='white')
d.rectangle((0,340,1023,370),fill='#1692d1')
d.rectangle((0,390,1023,890),fill='#f6c343')
d.text((512,630),'Subte',font=font(313),anchor='mm',fill='#202222')
for xx in [-1.05,1.05]:
    box(xx,1.4,0,.09,2.8,.095,dark)
    box(xx,.135,0,.18,.27,.18,paint)
    box(xx,.5,1.06,.056,1,.056,dark)
    box(xx,.96,.58,.055,.06,1.22,steel)
    for i in range(7):
        box(xx,.47,.14+i*.145,.022,.93,.022,dark)
box(0,2.55,0,2.35,.85,.15,dark,(4,4,1016,364))
box(-.64,3.21,0,1.07,.49,.13,dark,(4,398,1016,482))
save('subte')
