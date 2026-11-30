# python3 aberto.py pasta modo -> três jeitos de "frente aberta" para o dono escolher
# A: cone aberto: igual à frente da casca (sai da ponta e curva para trás), mais curto e bem mais aberto (sai muito
#    além da casca, como onda de proa).  B: leque: riscos curtos saindo do arco e se afastando uns dos outros.
# C: arco largo: um arco fino na frente da bola, maior que a casca, com as pontas abrindo para fora.
import sys,math,os
import numpy as np
from PIL import Image,ImageFilter
pasta,modo=sys.argv[1],sys.argv[2]
W=H=512;N=16;SS=2;CX,CY,RXF,RY=312,230,100,92
rng=np.random.default_rng(3)
def cor(h):return np.array([int(h[i:i+2],16) for i in (1,3,5)],float)/255
C=[cor('#5af2ff'),cor('#f4fbff'),cor('#7ab8ff')]
yy,xx=np.mgrid[0:H*SS,0:W*SS]/SS
def traco(A,pts,larg,c,f0):
  for i,(x,y) in enumerate(pts):
    f=i/max(1,len(pts)-1);r=larg*math.sin(math.pi*min(1,f*.92+.04))+.25
    x0,x1,y0,y1=int((x-r-2)*SS),int((x+r+2)*SS),int((y-r-2)*SS),int((y+r+2)*SS)
    if x1<=0 or y1<=0 or x0>=W*SS or y0>=H*SS:continue
    x0,y0=max(x0,0),max(y0,0);d=np.hypot(xx[y0:y1,x0:x1]-x,yy[y0:y1,x0:x1]-y)
    A[y0:y1,x0:x1]=np.maximum(A[y0:y1,x0:x1],(np.clip((r-d)+.5,0,1)*f0)[...,None]*c)
linhas=[(float(rng.uniform(.1,1)),float(rng.random()),int(rng.integers(1,3)),float(rng.uniform(.8,2.2)),C[int(rng.choice(3,p=[.55,.25,.2]))]) for _ in range(30)]
def quadro(q):
  t=q/N;A=np.zeros((H*SS,W*SS,3))
  for (v,fase,vel,larg,c) in linhas:
    vida=math.sin(math.pi*((fase+t*vel)%1.0))
    if modo=='A':   # cone aberto: da ponta para trás, curva com altura 1,7x a da casca, curto
      pts=[];comp=.45
      for j in range(50):
        s=j/49*comp;x=CX+RXF-s*230;u=(x-(CX+RXF-100))/100
        h=RY*1.7*math.sqrt(max(0,1-u*u)) if u>0 else RY*1.7
        pts.append((x,CY-v*h*(.15+.85*min(1,s/comp*1.6))))
    elif modo=='B': # leque: nasce no arco (ponta->topo) e sai reto, cada um num ângulo, curto
      th=math.radians(-5-85*v);x0,y0=CX+RXF*math.cos(th),CY+RY*math.sin(th)
      a=th-math.radians(25);L=40+40*fase
      pts=[(x0+math.cos(a)*L*j/30,y0+math.sin(a)*L*j/30) for j in range(31)]
    elif modo=='H': # o arco da 7 na posição da 4: da ponta (encostado na casca) até o topo, abrindo como a 4
      pts=[]
      for j in range(50):
        f=j/49;ang=math.radians(-5-90*f)
        r=.97+.32*f**1.2+(v-.5)*.06
        pts.append((CX+r*RXF*math.cos(ang)-f**1.2*60,CY+r*RY*math.sin(ang)))
      pts=pts[int(v*14):]
    elif modo=='F': # sai da ponta para a FRENTE (fora da bola), quase deitado, abrindo um pouco
      ang=math.radians(-(-6+30*v))            # para a frente, de -6 a 24 graus acima da horizontal
      L=45+45*fase;pts=[]
      for j in range(40):
        f=j/39;a_=ang-math.radians(12)*f*f*(1 if v>.2 else -1)   # abre para fora no fim
        if j==0:x,y=CX+RXF-6,CY-3
        else:x,y=x+math.cos(a_)*L/39,y+math.sin(a_)*L/39
        pts.append((x,y))
      corre=(fase+t*vel)%1.0;a0=int(corre*10);pts=pts[a0:a0+30]
    elif modo=='E': # sai da ponta e vai para trás quase deitado, abrindo um pouco (sem subir até o topo)
      ang=math.radians(180+6+22*v)            # para trás, de 6 a 28 graus acima da horizontal
      L=110+90*fase;pts=[]
      for j in range(60):
        f=j/59;a_=ang+math.radians(10)*f*f    # abre mais um pouco no fim
        if j==0:x,y=CX+RXF-2,CY-2
        else:x,y=x+math.cos(a_)*L/59,y+math.sin(a_)*L/59
        pts.append((x,y))
      corre=(fase+t*vel)%1.0;a0=int(corre*20);pts=pts[a0:a0+40]
    elif modo=='D': # o arco C grudado na ponta: nasce na ponta da bola e sobe para trás abrindo para fora
      pts=[];off=(v-.55)*10
      for j in range(60):
        f=j/59;ang=math.radians(-82*f)
        r=1.0+.42*f**1.3+off/RXF*f
        pts.append((CX+r*RXF*math.cos(ang)-f*f*18,CY+r*RY*math.sin(ang)))
      a0=int(fase*12);pts=pts[a0:]
    else:           # arco largo na frente, pontas abrindo para fora
      th=math.radians(-80+70*v*0+0);pts=[]
      for j in range(50):
        f=j/49;ang=math.radians(-75+75*f)*(1)   # do topo até a ponta
        r=1.25+.35*(1-f)**2;pts.append((CX+20+r*RXF*math.cos(ang)-(1-f)*30,CY+r*RY*math.sin(ang)*(1+.15*v)))
      pts=pts[int(v*20):]
    traco(A,pts,larg,c,.4+.6*vida)
  img=Image.fromarray((np.clip(A,0,1)*255).astype('uint8')).resize((W,H),Image.LANCZOS)
  a=np.asarray(img).astype(float)/255;g=np.asarray(img.filter(ImageFilter.GaussianBlur(5))).astype(float)/255
  rgb=np.clip(a+g*.8,0,1);al=np.clip(rgb.max(-1)*1.1,0,1)
  return Image.fromarray((np.dstack([np.where(al[...,None]>0,rgb/np.maximum(al[...,None],1e-3),0).clip(0,1),al])*255).astype('uint8'),'RGBA')
os.makedirs(pasta,exist_ok=True)
for q in range(N):quadro(q).save(f'{pasta}/{q:03d}.png')
