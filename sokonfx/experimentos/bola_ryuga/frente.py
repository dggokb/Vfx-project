# python3 frente.py pasta [json] -> a camada menor da frente (esquema do GIF 67): riscos claros ciano e brancos
# curvados pelo arco da frente, da ponta até o topo, escorrendo para a ponta em loop. Luz somada.
import sys,json,os,math
import numpy as np
from PIL import Image,ImageFilter
pasta=sys.argv[1];O=json.loads(sys.argv[2]) if len(sys.argv)>2 else {}
W,H=O.get('w',512),O.get('h',512);N=O.get('quadros',16);SS=2
CX,CY,RXF,RY=O.get('cx',312),O.get('cy',230),O.get('rxf',100),O.get('ry',92)
A0,A1=math.radians(O.get('de',-100)),math.radians(O.get('ate',8))   # do topo (-90) até a ponta (0)
rng=np.random.default_rng(O.get('semente',11))
def cor(h):return np.array([int(h[i:i+2],16) for i in (1,3,5)],float)/255
CIA,BRA,AZC=cor('#5af2ff'),cor('#f4fbff'),cor('#7ab8ff')
riscos=[]
for k in range(O.get('n',34)):
  c=[CIA,BRA,AZC][int(rng.choice(3,p=[.5,.3,.2]))]
  # (ângulo de nascer no arco, comprimento, fase, velocidade, grossura, cor, brilho, quanto abre)
  riscos.append((float(rng.uniform(0,1)),float(rng.uniform(.35,.8)),float(rng.random()),int(rng.integers(1,3)),
                 float(rng.uniform(.6,1.5)),c,float(rng.random()),float(rng.uniform(O.get('abreMin',.12),O.get('abreMax',.35)))))
yy,xx=np.mgrid[0:H*SS,0:W*SS]/SS
def quadro(q):
  t=q/N;A=np.zeros((H*SS,W*SS,3))
  for (nasce,comp,ini,vel,larg,c,fase,abre) in riscos:
    # nasce no arco da frente (0 = ponta, 1 = topo), segue a curva para trás e abre para fora da silhueta
    th0=A1+(A0-A1)*nasce
    corre=(ini+t*vel)%1.0
    if O.get('modo','leque')=='curva':
      # segue a curva da casca para trás e abre para fora
      pts=[]
      for j in range(70):
        s_=j/69*comp*O.get('compMul',1.0)
        th=th0-s_*O.get('gira',1.1);rho=O.get('r0',.96)+abre*s_**1.2
        pts.append((CX+rho*RXF*math.cos(th)-s_*O.get('recua',60),CY+rho*RY*math.sin(th)))
    else:
      # nasce no arco e sai para FORA: direção = normal da casca (para fora), puxada um pouco para trás, e curva
      # ainda mais para fora no fim (leque que abre)
      x0_,y0_=CX+O.get('r0',.95)*RXF*math.cos(th0),CY+O.get('r0',.95)*RY*math.sin(th0)
      nx,ny=math.cos(th0)/RXF,math.sin(th0)/RY;nn=math.hypot(nx,ny);nx,ny=nx/nn,ny/nn
      ang=math.atan2(ny,nx)+math.radians(O.get('praTras',-35))*(1 if ny<0 else -1)
      L=comp*O.get('compPx',130);pts=[]
      for j in range(70):
        f=j/69;a_=ang+math.radians(O.get('abreGraus',30))*abre*3*f*f*(1 if ny<0 else -1)
        if j==0:x,y=x0_,y0_
        else:x,y=x+math.cos(a_)*L/69,y+math.sin(a_)*L/69
        pts.append((x,y))
    a0=int(corre*len(pts)*.6);seg=pts[a0:a0+int(len(pts)*.55)]
    for i,(x,y) in enumerate(seg):
      f=i/max(1,len(seg)-1);r=larg*math.sin(math.pi*min(1,f*.9+.05))+.25
      x0,x1,y0,y1=int((x-r-2)*SS),int((x+r+2)*SS),int((y-r-2)*SS),int((y+r+2)*SS)
      if x1<=0 or y1<=0 or x0>=W*SS or y0>=H*SS:continue
      x0,y0=max(x0,0),max(y0,0)
      d=np.hypot(xx[y0:y1,x0:x1]-x,yy[y0:y1,x0:x1]-y)
      m=np.clip((r-d)/1.0+.5,0,1)*(.6+.4*math.sin(2*math.pi*(t*vel+fase)))*(1-.5*f)
      A[y0:y1,x0:x1]=np.maximum(A[y0:y1,x0:x1],m[...,None]*c)
  img=Image.fromarray((np.clip(A,0,1)*255).astype('uint8')).resize((W,H),Image.LANCZOS)
  a=np.asarray(img).astype(float)/255
  glow=np.asarray(img.filter(ImageFilter.GaussianBlur(O.get('glow',6)))).astype(float)/255
  rgb=np.clip(a+glow*O.get('forcaGlow',.9),0,1);al=np.clip(rgb.max(-1)*1.1,0,1)
  out=np.dstack([np.where(al[...,None]>0,rgb/np.maximum(al[...,None],1e-3),0).clip(0,1),al])
  return Image.fromarray((out*255).astype('uint8'),'RGBA')
os.makedirs(pasta,exist_ok=True)
for q in range(N):quadro(q).save(f'{pasta}/{q:03d}.png')
