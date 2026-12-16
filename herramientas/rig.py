"""Despieza el soldado de sprites.png en un esqueleto articulado y genera las variantes de enemigo.
Uso: python rig.py <carpeta salida>"""
import sys,os,json
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFilter
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
src=Image.open(ROOT+'/arte/sprites.png').convert('RGBA').crop((190,0,550,600))
A=np.array(src).astype(np.float32);alpha=A[...,3]/255
def mask(poly,f=1.2):
    S=4;m=Image.new('L',(360*S,600*S));ImageDraw.Draw(m).polygon([(x*S,y*S) for x,y in poly],fill=255)
    return np.array(m.resize((360,600),Image.LANCZOS).filter(ImageFilter.GaussianBlur(f))).astype(np.float32)/255
def ell(cx,cy,rx,ry,f=1.5):
    y,x=np.mgrid[0:600,0:360];d=((x-cx)/rx)**2+((y-cy)/ry)**2
    return cv2.GaussianBlur((d<1).astype(np.float32),(0,0),f)
P={
 'head':[(136,-2),(214,-2),(222,62),(214,68),(216,84),(206,99),(190,101),(176,98),(166,82),(152,98),(138,92),(134,70),(128,66),(130,40)],
 # brazo izquierdo del soldado (derecha de la imagen): hombro+manga y antebrazo+mano
 'upL':[(222,92),(232,76),(262,78),(284,100),(286,150),(276,164),(264,196),(252,206),(232,204),(222,190),(228,160),(224,130)],
 'foreL':[(168,118),(186,114),(198,142),(236,154),(256,172),(262,190),(252,207),(228,207),(204,202),(176,172),(168,162),(162,140)],
 # brazo derecho + fusil
 'gun':[(116,72),(124,84),(138,96),(150,96),(156,82),(168,82),(176,108),(186,116),(176,126),(172,138),(166,180),(140,178),(134,164),(124,176),(112,192),(86,192),(72,170),(76,140),(68,132),(78,108),(96,82)],
}
M={k:mask(v) for k,v in P.items()}
def cut(m,rgb=None):
    o=A.copy() if rgb is None else np.dstack([rgb,A[...,3]]);o[...,3]=255*np.clip(alpha*m,0,1);return o
# relleno del pecho que queda detras de cabeza y brazos
hole=np.clip(M['head']+M['upL']+M['foreL']+M['gun'],0,1)>.02
torso_shape=np.maximum(mask([(140,62),(206,62),(250,82),(262,110),(250,190),(262,262),(276,262),(262,290),(204,312),(176,318),(150,312),(112,290),(98,262),(116,262),(126,190),(104,150),(98,110),(112,84)],2),0)
bgr=A[...,:3].astype(np.uint8)
need=(hole&(torso_shape>.01))
known=(alpha>.9)&~hole
work=bgr.copy();work[~known]=(22,22,25)
fill=cv2.inpaint(work,(need&(alpha>.0)).astype(np.uint8)*255,9,cv2.INPAINT_TELEA).astype(np.float32)
# textura de chaleco: se clona panza/correas, oscurecida
tex=bgr[182:212,172:202].astype(np.float32);tx=np.tile(np.vstack([tex,tex[::-1]]),(12,14,1))[:600,:360]
yy,xx=np.mgrid[0:600,0:360]
shade=np.clip(1.15-np.abs(xx-178)/120,.45,1)[...,None]
vest=(fill*.35+tx*.75)*shade
for y in (118,150,176): vest[(np.abs(yy-y-((xx-178)/34)**2)<2.2)]*=.45
for x0 in (148,206): vest[(np.abs(xx-x0-(yy-130)*(.1 if x0<178 else -.1))<7)&(yy<185)]*=1.25
rgb=A[...,:3].copy();w=cv2.GaussianBlur(need.astype(np.float32),(0,0),2)[...,None];rgb=rgb*(1-w)+vest*w
torso=np.dstack([rgb,np.zeros_like(alpha)])
ta=np.where(need,torso_shape,alpha*(1-hole))*torso_shape
# borde inferior (pelvis) difuminado para que las piernas articulen sin corte; incluye cartucheras
ta2=np.where(need,torso_shape,alpha)
pel=mask([(60,-5),(300,-5),(300,290),(262,292),(236,290),(204,312),(177,322),(150,312),(120,292),(96,266),(60,262)],4)
arms_out=hole&~need
ta=ta2*pel*(~arms_out);ta=cv2.GaussianBlur(ta.astype(np.float32),(0,0),.6)
torso[...,3]=255*np.clip(ta,0,1)
LEG={
 'thighL':[(96,250),(150,250),(178,300),(176,318),(164,352),(146,368),(128,382),(104,384),(86,374),(80,360),(84,338),(68,330),(76,262)],
 'shinL':[(84,352),(108,346),(132,356),(140,392),(136,420),(124,464),(108,490),(94,520),(90,534),(40,530),(52,505),(52,470),(44,452),(60,414),(76,392)],
 'footL':[(52,500),(100,498),(94,534),(92,582),(76,592),(14,592),(14,566),(38,530)],
 'thighR':[(204,252),(262,250),(298,290),(294,332),(286,340),(290,372),(284,396),(266,406),(244,402),(226,390),(214,372),(200,340),(190,316),(184,300)],
 'shinR':[(240,384),(262,374),(286,376),(300,410),(308,456),(300,482),(302,512),(312,534),(256,534),(256,512),(248,478),(230,452),(224,418),(230,398)],
 'footR':[(256,502),(304,502),(318,530),(344,552),(344,574),(318,578),(282,576),(254,566),(254,530)],
}
pieces={'torso':torso,'head':cut(M['head']),'upL':cut(M['upL']),'foreL':cut(M['foreL']),'gun':cut(M['gun'])}
for k,v in LEG.items(): pieces[k]=cut(mask(v,1.5))
# mano suelta que sostiene la granada reutiliza el guante: foreL ya incluye la mano
def grade(o):
    r=o.copy();x=r[...,:3]/255;x=np.power(x,.84)*1.08;r[...,:3]=np.clip(x*255,0,255);return r
PADS=np.maximum(mask([(222,84),(250,78),(270,86),(286,110),(286,164),(268,156),(236,140),(220,116)]),mask([(64,142),(70,112),(84,92),(112,72),(124,80),(122,108),(100,122),(76,130)]))
def tint(o,hue,sat=1.,val=1.,eye=None,key=None):
    r=o.copy();x=np.clip(r[...,:3],0,255).astype(np.uint8);h=cv2.cvtColor(x,cv2.COLOR_RGB2HSV).astype(np.float32)
    R,G,B=[r[...,i] for i in range(3)]
    red=np.clip((R-np.maximum(G,B)*1.45-10)/22,0,1)*(G<B*1.6+8)
    if key=='head': pass
    elif key in('torso','upL','gun'): red=np.clip((R-np.maximum(G,B)-7)/10,0,1)*PADS*(G<B*1.45+6)
    else: red=R*0
    h2=h.copy()
    e=hue if key!='head' else eye
    h2[...,0]=e;h2[...,1]=np.clip(h[...,1]*sat,0,255);h2[...,2]=np.clip(h[...,2]*val,0,255)
    t=cv2.cvtColor(h2.astype(np.uint8),cv2.COLOR_HSV2RGB).astype(np.float32)
    red=cv2.GaussianBlur(red.astype(np.float32),(0,0),.8)[...,None]
    r[...,:3]=r[...,:3]*(1-red)+t*red;return r
KINDS={'soldado':(1,1.35,.86,1),'granadero':(19,1.5,1.5,22),'tirador':(75,1.2,1.05,62),'pesado':(135,1.2,1.1,142)}
# atlas: cada pieza recortada a su caja; misma disposicion en todas las variantes
order=['torso','head','upL','foreL','gun','thighL','shinL','footL','thighR','shinR','footR']
boxes={};x=y=rowh=0;W=720
for k in order:
    ys,xs=np.where(pieces[k][...,3]>3);b=(xs.min()-1,ys.min()-1,xs.max()+2,ys.max()+2);b=(max(0,b[0]),max(0,b[1]),min(360,b[2]),min(600,b[3]))
    w,h=b[2]-b[0],b[3]-b[1]
    if x+w>W:x=0;y+=rowh+3;rowh=0
    boxes[k]=[int(v) for v in (x,y,w,h,b[0],b[1])];x+=w+3;rowh=int(max(rowh,h))
H=int(y+rowh)
sheet=Image.new('RGBA',(W,H*len(KINDS)))
for i,(name,t) in enumerate(KINDS.items()):
    for k in order:
        o=pieces[k] if t is None else tint(pieces[k],t[0],t[1],t[2],t[3],k)
        o=np.clip(grade(o),0,255).astype(np.uint8);bx=boxes[k]
        sheet.paste(Image.fromarray(o[bx[5]:bx[5]+bx[3],bx[4]:bx[4]+bx[2]],'RGBA'),(bx[0],bx[1]+i*H))
sheet.save(OUT+'/soldado.png');json.dump({'H':H,'boxes':boxes},open(OUT+'/rig.json','w'))
print(W,H*4,boxes)
# chequeo: recomposicion en pose original y piezas separadas
bg=Image.new('RGBA',(360*4,600),(110,130,120,255))
for i in range(4):
    for k in ['thighL','footL','shinL','thighR','footR','shinR','torso','head','upL','foreL','gun']:
        b=boxes[k];p=sheet.crop((b[0],b[1]+i*H,b[0]+b[2],b[1]+i*H+b[3]));bg.alpha_composite(p,(360*i+b[4],b[5]))
bg.save(OUT+'/chk_pose.png')
v=Image.new('RGBA',(W,H),(110,130,120,255));v.alpha_composite(sheet.crop((0,0,W,H)));v.save(OUT+'/chk_piezas.png')
