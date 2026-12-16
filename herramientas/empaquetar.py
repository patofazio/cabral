"""Arma assets/*.webp y src/art.js. Uso: python empaquetar.py <carpeta con props/ y rig/>"""
import sys,os,json,glob
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFilter
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));W=sys.argv[1];O=ROOT+'/assets';os.makedirs(O,exist_ok=True)
art={'props':{},'gren':[]}
def grade(i,g,m,cool=0):
    a=np.array(i).astype(np.float32);x=(a[...,:3]/255)**g*m
    l=x.mean(2,keepdims=True);x=l+(x-l)*.86;x[...,2]*=1+cool
    a[...,:3]=np.clip(x*255,0,255);return Image.fromarray(a.astype(np.uint8),'RGBA')
# definicion: ancho/alto del lienzo en metros, px/m y origen usados por render_props.mjs
spec={'barrera':(2.5,200),'cajas':(2.5,200),'tambores':(2.3,200),'explosivo':(.8,240),'columna':(3.5,200),'auto':(4.7,190)}
G={'barrera':(1.25,.66,.06),'cajas':(1.25,.74,.04),'tambores':(1.15,.9,0),'explosivo':(1.1,.92,0),'columna':(1.3,.66,.08),'auto':(1.1,.95,.05)}
items=[]
for n,(wm,px) in spec.items():
    for s in 'lh':
        i=grade(Image.open(f'{W}/props/{n}_{s}.png').convert('RGBA'),*G[n]);bb=i.getbbox()
        oy=i.height-round((.55 if s=='h' else .2)*px);items.append((n+'_'+s,i.crop(bb),px,wm*px/2-bb[0],oy-bb[1]))
# bolsas de arena del arte original, apiladas en 4 hileras
at=Image.open(ROOT+'/arte/sprites.png').convert('RGBA');bag=at.crop((766,720,1536,918)).resize((440,113),Image.LANCZOS)
st=Image.new('RGBA',(480,215));fl=bag.transpose(Image.FLIP_LEFT_RIGHT)
def dark(i,m):
    a=np.array(i).astype(np.float32);a[...,:3]*=m;return Image.fromarray(a.astype(np.uint8),'RGBA')
st.alpha_composite(dark(bag,.62),(34,100));top=fl.resize((390,104),Image.LANCZOS)
sh=Image.new('RGBA',st.size);sh.paste((0,0,0,170),(40,78,440,108));sh=sh.filter(ImageFilter.GaussianBlur(7));a=np.array(sh);a[...,3]=np.minimum(a[...,3],np.array(st)[...,3]);st.alpha_composite(Image.fromarray(a,'RGBA'))
st.alpha_composite(dark(top,.78),(46,6));bb=st.getbbox();st=st.crop(bb)
for s in 'lh':items.append(('bolsas_'+s,st,205,st.width/2,st.height-6))
for n in('botiquin','municion','granadas'):
    i=grade(Image.open(f'{W}/props/{n}.png').convert('RGBA'),1.05,.95);bb=i.getbbox();items.append((n,i.crop(bb),230,100-bb[0],136-bb[1]))
for k in range(12):
    items.append((f'g{k}',Image.open(f'{W}/props/granada_{k}.png').convert('RGBA'),0,64,68))
x=y=r=0;AW=1500;pos=[]
for it in items:
    i=it[1]
    if x+i.width>AW:x=0;y+=r+2;r=0
    pos.append((x,y));x+=i.width+2;r=max(r,i.height)
sheet=Image.new('RGBA',(AW,y+r))
for (n,i,px,ox,oy),(x,y) in zip(items,pos):
    sheet.paste(i,(x,y));e=dict(x=x,y=y,w=i.width,h=i.height,px=px,ox=round(ox,1),oy=round(oy,1))
    if n[-2:] in('_l','_h'):
        m=np.array(i.getchannel('A').resize((48,24),Image.BOX))>110
        e['mask']=[''.join('1' if v else '0' for v in row) for row in m]
        e['mask']=[format(int(row,2),'012x') for row in e['mask']]
        # borde superior util (metros) en el centro: hasta donde tapa
    art['props'][n]=e
sheet.save(O+'/props.webp',quality=92,method=6);print('props',sheet.size)
s=Image.open(W+'/rig/soldado.png');s.save(O+'/soldado.webp',quality=93,method=6);art['rig']=json.load(open(W+'/rig/rig.json'))
at.save(O+'/sprites.webp',quality=92,method=6)
# fondos con primer plano separado
def poly(sz,ps,f=1.1):
    m=Image.new('L',sz);[ImageDraw.Draw(m).polygon(p,fill=255) for p in ps];return m
def sin_rayo(a,zona,cuidar):
    """Borra el rayo pintado: saca los trazos finos y brillantes y aplana su resplandor, dejando solo nubes."""
    x0,y0,x1,y1=zona;r=a[y0:y1,x0:x1].copy()
    for th,k,rad in((7,31,5),(6,21,4),(6,15,3)):
        g=r.max(2);top=cv2.morphologyEx(g,cv2.MORPH_TOPHAT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k)))
        m=((top>th*3.2)|(g>205)).astype(np.uint8)*255;m=cv2.dilate(m,np.ones((7,7),np.uint8))
        r=cv2.inpaint(r,m,rad,cv2.INPAINT_TELEA)
    f=r.astype(np.float32);l=cv2.GaussianBlur(f.mean(2),(0,0),22)[...,None];obj=62.;k=np.where(l>obj,(obj+(l-obj)*.30)/l,1);f*=k # resplandor
    rng=np.random.default_rng(3);n=sum(cv2.resize(rng.random((int(6*2**i),int(9*2**i))).astype(np.float32),(x1-x0,y1-y0),interpolation=cv2.INTER_CUBIC)*w for i,w in enumerate((.5,.27,.15,.08)))
    f*=(1+(n-.5)*.55)[...,None] # textura de nube donde quedo liso
    w=np.zeros(r.shape[:2],np.float32);w[0 if y0==0 else 20:-12,30:-30]=1;w=cv2.GaussianBlur(w,(0,0),9)[...,None]
    if y0==0:w[:40]=w[40:41]
    q=np.array(poly((a.shape[1],a.shape[0]),cuidar))[y0:y1,x0:x1];q=cv2.GaussianBlur(cv2.dilate(q,np.ones((3,3),np.uint8)),(0,0),1)[...,None]/255.;w=w*(1-q) # banderas, palmeras y cupulas intactas
    a=a.copy();a[y0:y1,x0:x1]=np.clip(a[y0:y1,x0:x1]*(1-w)+f*w,0,255);return a
def espejo(a,hole):
    """Rellena lo que tapaba el primer plano espejando, fila por fila, el escenario valido."""
    h,w=hole.shape;m=w//2;a=a.copy();ok=~hole[:,m];y0=np.where(ok)[0].max() if not ok.all() else h-1
    L=np.zeros(h);Rr=np.full(h,w-1.)
    for y in range(y0+1):
        l=np.where(hole[y,:m])[0];r=np.where(hole[y,m:])[0]
        L[y]=l.max()+1 if len(l) else 0;Rr[y]=m+r.min()-1 if len(r) else w-1
    from scipy.ndimage import maximum_filter1d,minimum_filter1d,gaussian_filter1d
    L=gaussian_filter1d(maximum_filter1d(L[:y0+1],25),8);Rr=gaussian_filter1d(minimum_filter1d(Rr[:y0+1],25),8);xs=np.arange(w,dtype=np.float32)
    for y in range(y0+1):
        s=np.where(xs<L[y],2*L[y]-xs,np.where(xs>Rr[y],2*Rr[y]-xs,xs)).astype(np.float32)
        row=a[y].astype(np.float32);i=np.clip(s.astype(int),0,w-2);f=(s-i)[:,None];a[y]=np.clip(row[i]*(1-f)+row[i+1]*f,0,255)
    for y in range(y0+1,h):a[y]=a[max(0,2*y0-y)]
    return a
def recortar(a,name,objs,hole):
    """Saca faroles, palmeras y autos del fondo: se dibujan aparte para que no se inclinen con el paralaje."""
    h,w=a.shape[:2];union=np.zeros((h,w),np.uint8);x=0;H=0;out=[];art[name]=[]
    front=cv2.GaussianBlur(cv2.dilate(hole,np.ones((7,7),np.uint8)),(0,0),1.5)/255.;bg=a.astype(np.float32);todo=[]
    for yb,dx,p in objs:
        m=np.array(poly((w,h),[p]));todo.append((m,dx));union=np.maximum(union,cv2.dilate(m,np.ones((11,11),np.uint8)))
        al=cv2.GaussianBlur(cv2.dilate(m,np.ones((5,5),np.uint8)),(0,0),2.2);al=(al*(1-front)).astype(np.uint8);ys,xs=np.where(al>2);b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
        out.append((Image.fromarray(np.dstack([a,al]),'RGBA').crop(tuple(int(v) for v in b)),x));art[name].append([x]+[int(v) for v in (b[2]-b[0],b[3]-b[1],b[0],b[1],yb)]);x+=int(b[2]-b[0])+2;H=max(H,int(b[3]-b[1]))
    sh=Image.new('RGBA',(x,H));[sh.paste(i,(q,0)) for i,q in out];sh.save(f'{O}/{name}.webp',quality=90,method=6)
    # detras de cada objeto: baldosas clonadas de la misma fila (misma perspectiva), o difuminado si dx=0
    for m,dx in sorted(todo,key=lambda q:-abs(q[1])):
        k=cv2.dilate(m,np.ones((17,17),np.uint8))
        if dx: b=np.roll(bg,-dx,axis=1)
        else: b=cv2.resize(cv2.inpaint(cv2.resize(bg.astype(np.uint8),None,fx=.5,fy=.5),cv2.resize(k,None,fx=.5,fy=.5,interpolation=cv2.INTER_NEAREST),4,cv2.INPAINT_TELEA),(w,h)).astype(np.float32)
        f=cv2.GaussianBlur(k,(0,0),5)[...,None]/255.;bg=bg*(1-f)+b*f
    return np.clip(bg,0,255).astype(np.uint8)
def split(src,name,polys,objs=None,band=13):
    im=Image.open(src).convert('RGB');a=np.array(im);crudo=a
    if name in RAYO:a=sin_rayo(a,*RAYO[name])
    if polys:
        m=np.array(poly(im.size,polys));k=np.ones((band,band),np.uint8)
        pad=cv2.copyMakeBorder(m,20,20,20,20,cv2.BORDER_REPLICATE)
        sure=cv2.erode(pad,k)[20:-20,20:-20];maybe=cv2.dilate(pad,k)[20:-20,20:-20]
        gc=np.full(m.shape,cv2.GC_BGD,np.uint8);gc[maybe>0]=cv2.GC_PR_BGD;gc[m>0]=cv2.GC_PR_FGD;gc[sure>0]=cv2.GC_FGD
        cv2.grabCut(a[...,::-1].copy(),gc,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
        f=((gc==1)|(gc==3)).astype(np.uint8)*255;f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8));f=cv2.morphologyEx(f,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
        n,l,stt,_=cv2.connectedComponentsWithStats(f)
        for j in range(1,n):
            if stt[j,4]<4000:f[l==j]=0
        al=cv2.GaussianBlur(f,(0,0),1.1);Image.fromarray(np.dstack([a,al]),'RGBA').save(f'{O}/{name}_frente.webp',quality=88,method=6)
        hole=cv2.dilate(np.maximum(f,m),np.ones((23,23),np.uint8))
        if name=='mayo':hole[:50,:212]=255;hole[:135,:168]=255 # restos del arco
        if objs:a=recortar(a,name+'_obj',objs,hole)
        a=espejo(a,hole>0)
    if name in PISO: # reflejos (quedan bajo su luz) y baldosas (se mueven con el piso) en capas separadas
        y0=PISO[name];f=a[y0:].astype(np.float32);ext=cv2.copyMakeBorder(f,60,60,60,60,cv2.BORDER_REFLECT)
        low=cv2.GaussianBlur(ext,(0,0),sigmaX=13,sigmaY=22)[60:-60,60:-60];d=np.clip(.5*(f.mean(2)+3)/(low.mean(2)+3),0,1)
        Image.fromarray((d*255).astype(np.uint8)).convert('RGB').save(f'{O}/{name}_piso.webp',quality=80,method=6)
        k=np.clip(np.arange(len(f))/14.,0,1)[:,None,None];a=a.copy();a[y0:]=np.clip(f*(1-k)+low*k,0,255)
    Image.fromarray(a).save(f'{O}/{name}.webp',quality=86,method=6)
RAYO={'plaza':((1105,0,1485,275),[[(1076,148),(1090,176),(1150,186),(1226,232),(1220,304),(1150,294),(1088,266),(1076,320)],[(1245,300),(1244,262),(1256,244),(1288,246),(1284,266),(1280,300)]]),
 'mayo':((985,20,1345,292),[[(1232,330),(1234,185),(1262,164),(1300,160),(1352,172),(1352,330)],[(1086,300),(1086,282),(1092,264),(1106,247),(1122,238),(1126,231),(1148,231),(1152,238),(1168,247),(1181,264),(1188,282),(1190,300)],[(1206,300),(1212,262),(1236,250),(1236,300)],[(980,300),(980,276),(1078,276),(1078,300)]])}
PISO={'plaza':557,'mayo':515} # fila de la imagen donde empieza el piso libre (base en game.js)
split(ROOT+'/arte/plaza.png','plaza',None)
split(ROOT+'/arte/alto.png','alto',[[(0,0),(38,0),(58,130),(82,250),(118,430),(150,560),(170,625),(205,655),(212,680),(240,715),(242,770),(400,768),(560,765),(750,768),(790,758),(846,752),(900,758),(940,775),(1200,780),(1440,788),(1432,712),(1470,690),(1468,650),(1505,610),(1520,520),(1560,320),(1610,100),(1640,0),(1672,0),(1672,941),(0,941)]],[
 (388,200,[(220,345),(300,334),(304,372),(262,388),(222,384)]),(468,150,[(206,432),(250,422),(298,440),(296,460),(268,470),(206,458)]),
 (472,-170,[(1434,446),(1480,426),(1522,436),(1522,458),(1470,474),(1436,466)]),
 (382,70,[(290,240),(342,240),(344,272),(332,285),(342,345),(354,350),(356,384),(326,384),(326,352),(318,290),(292,275)]),
 (434,0,[(98,262),(150,252),(190,290),(192,322),(162,330),(158,340),(172,434),(150,434),(140,345),(110,330),(98,300)]),
 (395,-70,[(1338,258),(1388,258),(1392,290),(1368,305),(1348,360),(1352,396),(1322,396),(1325,365),(1338,355),(1352,305),(1338,292)]),
 (426,0,[(1378,300),(1420,260),(1480,270),(1490,310),(1462,352),(1440,345),(1418,427),(1398,427),(1412,350),(1385,330)]),
 (688,240,[(146,490),(245,484),(275,520),(288,595),(262,652),(222,640),(230,688),(205,688),(196,640),(182,640),(160,580),(146,560)]),
 (682,200,[(268,530),(326,530),(328,570),(312,582),(320,640),(334,655),(334,684),(300,684),(300,650),(296,580),(268,565)]),
 (738,-260,[(1385,535),(1440,498),(1515,512),(1522,560),(1510,650),(1470,660),(1440,738),(1412,740),(1432,650),(1385,620)]),
 (698,-200,[(1352,560),(1402,560),(1405,595),(1382,612),(1368,660),(1372,700),(1338,700),(1340,665),(1355,655),(1368,610),(1352,595)]),
 (790,230,[(330,775),(345,715),(400,650),(440,640),(505,655),(532,680),(554,735),(548,762),(336,762)]),
 (795,-230,[(1152,778),(1160,740),(1180,690),(1235,658),(1295,672),(1345,700),(1372,755),(1362,766),(1152,766)])])
split(ROOT+'/arte/boceto.png','mayo',[[(0,0),(160,0),(140,60),(128,110),(134,150),(95,190),(92,250),(84,300),(84,740),(112,790),(130,820),(144,941),(0,941)],[(1505,0),(1540,60),(1545,110),(1538,150),(1590,200),(1588,240),(1596,300),(1596,740),(1570,770),(1550,830),(1543,941),(1672,941),(1672,0)]])
# ---- aviones: atlas propio, con la posicion de tobera y puntas de ala de cada cuadro
from math import sin,cos,pi
def jet(n,px,pitch,yaw,spin,w=3.4,h=2.4): # mismos valores que render_props.mjs
    def pr(x,y,z):
        def r(u,v,a):return u*cos(a)-v*sin(a),u*sin(a)+v*cos(a)
        y,z=r(y,z,-spin);x,z=r(x,z,-yaw);y,z=r(y,z,pitch);k=14/(14-z);return [x*k*px,-y*k*px]
    return n,px,w,h,[pr(-1.42,0,0),pr(-.5,0,.97),pr(-.5,0,-.97)]
JETS=[jet('lat',120,-.30,.22,.18,3.4,1.5),jet('lat2',120,-.42,.35,.55,3.4,1.9),jet('alto',150,.62,.20,-.15,3.4,2.2)]+[jet('r%d'%i,[330,300,260,220,190,160,140,120][i],-1.30+i/7*1.02,pi/2,0,2.2,3.0-i/7*1.3) for i in range(8)]
x=y=r=0;pos=[];art['jets']={}
for n,px,w,h,pts in JETS:
    i=grade(Image.open(f'{W}/props/f16_{n}.png').convert('RGBA'),.86,1.0,.05);bb=i.getbbox();cx,cy=w*px/2-bb[0],i.height-h*px/2-bb[1];i=i.crop(bb)
    if x+i.width>1400:x=0;y+=r+2;r=0
    pos.append((i,x,y));art['jets'][n]=dict(x=x,y=y,w=i.width,h=i.height,px=px,ox=round(cx,1),oy=round(cy,1),p=[[round(v,1) for v in q] for q in pts]);x+=i.width+2;r=max(r,i.height)
sh=Image.new('RGBA',(1400,y+r));[sh.paste(i,(a,b)) for i,a,b in pos];sh.save(O+'/jets.webp',quality=90,method=6)
# ---- mascara del cielo: los aviones pasan por detras de edificios, banderas y palmeras
def cielo(name,sky,solid,color=()):
    a=np.array(Image.open(f'{O}/{name}.webp').convert('RGB'));h,w=a.shape[:2];H=560;a=a[:H]
    s=np.array(poly((w,h),[sky]))[:H]>0;gc=np.where(s,cv2.GC_PR_FGD,cv2.GC_BGD).astype(np.uint8)
    core=cv2.erode(s.astype(np.uint8),np.ones((61,61),np.uint8),borderValue=1)>0;gc[core]=cv2.GC_FGD
    for q in solid:gc[np.array(poly((w,h),[q]))[:H]>0]=cv2.GC_BGD
    cv2.grabCut(a[...,::-1].copy(),gc,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK)
    f=((gc==1)|(gc==3)).astype(np.uint8)*255
    sm=cv2.GaussianBlur(a,(0,0),.8).astype(np.float32);R_,G_,B_=[sm[...,i] for i in range(3)];lum=sm.mean(2)
    azul=((B_>G_+3)&(B_>R_+9)&(G_>R_-1)&(lum>13)&(lum<175)).astype(np.uint8)*255 # siluetas finas: decide el color
    for x0,y0,x1,y1 in color:f[y0:y1,x0:x1]=azul[y0:y1,x0:x1]
    for q in solid[:4]:f[np.array(poly((w,h),[q]))[:H]>0]=0 # mastiles y banderas
    f=cv2.morphologyEx(f,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    n,l,st,_=cv2.connectedComponentsWithStats(f)
    for j in range(1,n):
        if st[j,4]<900:f[l==j]=0
    n,l,st,_=cv2.connectedComponentsWithStats(255-f)
    for j in range(1,n):
        if st[j,4]<160:f[l==j]=255
    al=cv2.GaussianBlur(f,(0,0),1);al[-30:]=0
    Image.fromarray(np.dstack([np.zeros((H,w,3),np.uint8),al]),'RGBA').save(f'{O}/{name}_cielo.webp',quality=60,method=6)
    v=a.copy();v[al>128]=(v[al>128]*.4+np.array([255,0,255])*.6).astype(np.uint8);Image.fromarray(v).save(f'{W}/chk_cielo_{name}.png')
cielo('plaza',[(0,0),(1672,0),(1672,180),(1560,120),(1420,150),(1400,270),(1310,300),(1290,250),(1200,300),(1200,330),(990,330),(985,260),(920,250),(915,180),(850,60),(842,0),(828,0),(822,60),(762,160),(752,265),(690,270),(684,325),(480,330),(440,290),(440,240),(400,240),(390,290),(330,300),(300,300),(300,265),(262,215),(205,215),(200,245),(60,120),(40,40),(0,20)],
 [[(488,152),(496,152),(496,330),(486,330)],[(496,178),(560,190),(628,236),(622,298),(560,288),(496,262)],[(1078,152),(1086,152),(1088,330),(1078,330)],[(1088,178),(1150,190),(1222,236),(1216,300),(1150,290),(1088,262)],
  [(28,0),(130,0),(130,60),(205,80),(205,180),(110,200),(30,160)],[(1490,10),(1650,10),(1650,170),(1490,170)],[(830,0),(842,0),(905,130),(915,250),(755,250),(765,130)],[(395,245),(438,245),(436,290),(398,290)],[(1245,245),(1288,245),(1286,290),(1248,290)]],
 [(20,0,212,150),(1296,0,1672,330),(752,0,925,215),(394,236,442,300),(1235,236,1300,300)])
cielo('mayo',[(0,0),(1672,0),(1672,200),(1560,130),(1490,160),(1490,320),(1280,360),(1205,260),(1190,250),(1140,225),(1085,250),(1080,275),(975,275),(970,235),(845,200),(710,235),(705,275),(600,275),(585,250),(540,225),(490,260),(470,300),(400,310),(340,340),(230,310),(232,180),(206,120),(180,200),(95,220),(60,200),(0,150)],
 [[(245,120),(254,120),(254,420),(244,420)],[(252,150),(300,175),(372,270),(350,335),(300,300),(252,258)],[(1351,105),(1359,105),(1359,420),(1350,420)],[(1359,130),(1420,160),(1486,240),(1478,316),(1420,290),(1359,262)],[(836,110),(842,110),(842,215),(836,215)],[(842,122),(908,150),(904,186),(842,166)],
  [(366,200),(398,200),(394,440),(370,440)],[(345,60),(400,50),(400,130),(350,130)]],
 [(270,20,490,262),(385,225,490,330),(1225,155,1349,320),(690,180,830,245),(846,190,985,245)])
json.dump(art,open(ROOT+'/src/art.tmp','w'))
open(ROOT+'/src/art.js','w').write('// Generado por herramientas/empaquetar.py\nconst ART='+json.dumps(art,separators=(',',':'))+';\n');os.remove(ROOT+'/src/art.tmp')
for f in sorted(os.listdir(O)):print(f,os.path.getsize(O+'/'+f)//1024,'KB')
for n in('alto','mayo'):
    i=Image.open(f'{O}/{n}_frente.webp');b=Image.new('RGBA',i.size,(255,0,255,255));b.alpha_composite(i);b2=Image.open(f'{O}/{n}.webp').convert('RGBA')
    c=Image.new('RGB',(i.width,i.height*2));c.paste(b.convert('RGB'),(0,0));c.paste(b2.convert('RGB'),(0,i.height));c.resize((i.width*2//3,i.height*4//3)).save(f'{W}/chk_{n}.png')
