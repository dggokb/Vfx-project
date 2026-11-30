# python3 parede.py pasta -> a bola (jI) voa até uma parede, bate, se achata contra ela e a energia se espalha pela
# parede (fios ciano e brancos subindo e descendo rente a ela, abrindo para trás) com um clarão, e some em pedacinhos.
import os,sys,math
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
pasta=sys.argv[1];os.makedirs(pasta,exist_ok=True)
O_T=11;W,H=1100,512;PX=620;CY=230;VOO=10;BATE=22
rng=np.random.default_rng(4)
def cor(h):return np.array([int(h[i:i+2],16) for i in (1,3,5)],float)/255
CS=[cor('#4aeaff'),cor('#f4fbff'),cor('#2f80ff'),cor('#f0b48e')]
bola=[np.asarray(Image.open('jI/%03d.png'%k)).astype(float)/255 for k in range(16)]
fios=[(s,float(rng.uniform(.4,1)),float(rng.uniform(1.5,4)),CS[int(rng.choice(4,p=[.5,.25,.15,.1]))],float(rng.uniform(.0,.35)),float(rng.uniform(.05,1.1)),float(rng.uniform(0,26)),float(rng.uniform(-20,20))) for s in (-1,1) for _ in range(40)]
gotas=[(float(rng.uniform(-1,1)),float(rng.uniform(120,320)),float(rng.uniform(1.5,4)),CS[int(rng.choice(4,p=[.45,.3,.15,.1]))]) for _ in range(40)]
SS=2;yy,xx=np.mgrid[0:H*SS,0:W*SS]/SS
def disco(A,x,y,r,c,a):
  x0,x1,y0,y1=int((x-r-2)*SS),int((x+r+2)*SS),int((y-r-2)*SS),int((y+r+2)*SS)
  if x1<=0 or y1<=0 or x0>=W*SS or y0>=H*SS or r<=0:return
  x0,y0=max(x0,0),max(y0,0);d=np.hypot(xx[y0:y1,x0:x1]-x,yy[y0:y1,x0:x1]-y)
  A[y0:y1,x0:x1]=np.maximum(A[y0:y1,x0:x1],(np.clip((r-d)+.5,0,1)*a)[...,None]*c)
def quadro(q):
  rgb=np.zeros((H,W,3))
  # a bola: voa até a parede e, no contato, achata contra ela e apaga
  b=bola[q%16]
  if q<VOO+4:
    if q<VOO:tip=300+(PX-300)*q/VOO;sx,sy,al=1,1,1
    else:u=min(1,(q-VOO)/4);tip=PX+12*u;sx,sy,al=1-.75*u,1+.3*u,(1-u)**1.2   # amassa no corpo e some
    img=Image.fromarray((b*255).astype('uint8'),'RGBA');w2,h2=max(2,int(512*sx)),int(512*sy)
    img=img.resize((w2,h2),Image.LANCZOS);a=np.asarray(img).astype(float)/255
    ox=int(tip-412*sx);oy=int(CY-230*sy)
    x0,y0=max(ox,0),max(oy,0);x1,y1=min(ox+w2,W),min(oy+h2,H)
    if x1>x0 and y1>y0:
      seg=a[y0-oy:y1-oy,x0-ox:x1-ox];rgb[y0:y1,x0:x1]+=seg[...,:3]*seg[...,3:]*al
  # o impacto: clarão e fios espalhando pela parede
  if q>=VOO:
    t=(q-VOO)/O_T;A=np.zeros((H*SS,W*SS,3))
    for (s,comp,larg,c,atr,curva,recuo,y0) in fios:
      u=max(0,min(1,(t-atr*.4)/.7))
      if u<=0:continue
      L=(90+190*comp)*(1-(1-u)**2);some=(1-u)**.9
      for j in range(30):
        f=j/29;d=L*f
        ang=s*math.radians(15+70*curva)+s*math.radians(30)*f*f;x=PX+4-d*1.1*math.cos(ang);y=CY+y0*.5*(1-f)+d*1.1*math.sin(ang)*.8   # espirra para trás, cima e baixo
        disco(A,x,y,larg*(1-f*.8)+.2,c,some*(1-.5*f))
    for (v,vel,r,c) in gotas:
      u=max(0,min(1,t/.8))
      if u<=0:continue
      x=PX-vel*u*.6;y=CY+v*110*u;disco(A,x,y,r*(1-u),c,(1-u))
    img=Image.fromarray((np.clip(A,0,1)*255).astype('uint8')).resize((W,H),Image.LANCZOS)
    a=np.asarray(img).astype(float)/255;g=np.asarray(img.filter(ImageFilter.GaussianBlur(6))).astype(float)/255
    rgb+=(a+g*.9)*1.9
    if t<.3:   # clarão no ponto de contato
      fl=(1-t/.3)*1.3;d=np.hypot((np.arange(W)[None,:]-PX)/55,(np.arange(H)[:,None]-CY)/150)
      rgb+=(np.exp(-d*d)*fl)[...,None]*np.array([.7,.95,1.0])
  rgb=np.clip(rgb,0,1);al=np.clip(rgb.max(-1)*1.05,0,1)
  out=np.dstack([np.where(al[...,None]>0,rgb/np.maximum(al[...,None],1e-3),0).clip(0,1),al])
  Image.fromarray((out*255).astype('uint8'),'RGBA').save(f'{pasta}/{q:03d}.png')
for q in range(VOO+O_T+2):quadro(q)
