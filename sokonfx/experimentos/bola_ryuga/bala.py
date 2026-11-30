# python3 bala.py pasta [json] -> bola de energia em voo no esquema do GIF 67 (Pinterest): casco em forma de ovo
# apontando para a direita, riscos que correm pelas "linhas do ovo" (convergem na ponta) e escorrem para trás em
# loop; bordas em laranja e branco, manchas ciano e azul no meio, miolo vazio; arco claro na frente. Luz somada.
# Desenho próprio (numpy), não decalque.
import sys,json,os,math
import numpy as np
from PIL import Image,ImageFilter
pasta=sys.argv[1];O=json.loads(sys.argv[2]) if len(sys.argv)>2 else {}
W,H=O.get('w',512),O.get('h',360);N=O.get('quadros',16);SS=2
CX,CY=O.get('cx',320),O.get('cy',H//2);RXF,RY,LEN=O.get('rxf',95),O.get('ry',112),O.get('len',330)   # frente: meia elipse; LEN: comprimento
rng=np.random.default_rng(O.get('semente',67))
def cor(h):return np.array([int(h[i:i+2],16) for i in (1,3,5)],float)/255
LAR,BRA,CIA,AZU,AZE=cor('#f0a070'),cor('#f4f6ff'),cor('#38e8ff'),cor('#2a7cff'),cor('#1838c0')
def meridiano(v,s,jx=0.0,jy=0.0,kr=1.0):
  # As linhas do ovo: saem da ponta (meio, à direita), abrem pela frente em meia elipse até a altura v e
  # seguem para trás quase retas, fechando um pouco. s em [0,1] ao longo de TIP -> TIP-LEN.
  # jx, jy, kr: cada linha nasce um pouco fora do ponto e com a frente mais ou menos funda (ponta irregular).
  A_=O.get('assim',0.0)
  if v<0:jx+=A_*O.get('cimaX',12);jy-=A_*O.get('cimaY',10);kr*=1+A_*.12   # metade de cima: ponta mais à frente e alta
  else:jx-=A_*O.get('baixoX',26);jy+=A_*O.get('baixoY',6);kr*=1-A_*.18   # metade de baixo: mais atrás e mais rasa
  rf=RXF*kr;cx=CX+(RXF-rf)+jx;TIP=cx+rf;x=TIP-s*LEN
  if x>=cx:y=CY+jy*(1-(cx+rf-x)/rf)+v*RY*math.sqrt(max(0,1-((x-cx)/rf)**2))
  else:y=CY+v*RY*(1+(O.get('assim',0.0)*.12 if v<0 else -O.get('assim',0.0)*.1))*(1-O.get('fecha',.6)*((cx-x)/(LEN-rf))**2)
  return x,y
# os riscos: (v, comprimento, início, velocidade inteira p/ loop, grossura, tipo)
riscos=[]
for k in range(O.get('n',150)):
  v=float(rng.uniform(-1,1));av=abs(v)
  if av<.3 and rng.random()<.85:continue                     # miolo vazio
  tipo='borda' if av>.78 else ('mancha' if rng.random()<O.get('pManchas',.55) else 'fio')
  J=O.get('irregular',0.0)
  riscos.append((v,float(rng.uniform(.15,.45)),float(rng.random()),int(rng.integers(1,3)),float(rng.uniform(.6,1.4)),tipo,float(rng.random()),float(rng.uniform(-30,6))*J,float(rng.uniform(-16,16))*J,float(1+rng.uniform(-.3,.15)*J)))
def quadro(q):
  A=np.zeros((H*SS,W*SS,3),float)
  yy,xx=np.mgrid[0:H*SS,0:W*SS]/SS
  def traco(pts,larg,c,forca):
    for i,(x,y) in enumerate(pts):
      f=i/max(1,len(pts)-1);r=larg*(1-.85*f)+.4                       # afina para trás
      x0,x1,y0,y1=int((x-r-2)*SS),int((x+r+2)*SS),int((y-r-2)*SS),int((y+r+2)*SS)
      x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,W*SS),min(y1,H*SS)
      if x1<=x0 or y1<=y0:continue
      d=np.hypot(xx[y0:y1,x0:x1]-x,yy[y0:y1,x0:x1]-y)
      m=np.clip((r-d)/1.2+.5,0,1)*forca*(1-.6*f)
      A[y0:y1,x0:x1]=np.maximum(A[y0:y1,x0:x1],m[...,None]*c)
  t=q/N
  for (v,comp,ini,vel,gro,tipo,fase,jx,jy,kr) in riscos:
    s0=(ini+t*vel)%1.0
    brilho=.75+.25*math.sin(2*math.pi*(t*vel+fase))
    if tipo=='borda':c=LAR if fase<.6 else BRA;larg=1.6*gro;comp2=comp*1.4
    elif tipo=='mancha':c=CIA if fase<.55 else (AZU if fase<.85 else BRA);larg=12*gro;comp2=comp*.45
    else:c=AZU if fase<.6 else CIA;larg=1.4*gro;comp2=comp
    n=int(comp2*LEN/1.2)+2;pts=[meridiano(v*(1+.06*math.sin(9*(s0+comp2*j/n)+fase*6)),min(1,s0+comp2*j/n),jx,jy,kr) for j in range(n)]
    some=max(0,1-s0)**1.2*min(1,.35+s0*4)
    if tipo=='mancha':some*=max(0,1-s0/.65)**.8           # manchas vivem na metade da frente                         # nasce na ponta e some na cauda
    traco(pts,larg,c,brilho*some)
  # a ponta: fiapos laranja e brancos que saem do ponto da frente pelas linhas do meio
  for k in range(O.get('espinhos',18)):
    v=float(rng.uniform(-.45,.45));c=LAR if k%3 else BRA
    J=O.get('irregular',0.0);jx,jy,kr=float(rng.uniform(-24,6))*J,float(rng.uniform(-12,12))*J,float(1+rng.uniform(-.25,.1)*J)
    traco([meridiano(v,j/220,jx,jy,kr) for j in range(int(10+rng.integers(0,26)))],1.0,c,.8)
  # borrão de movimento: arrasta para trás
  B=A.copy()
  for d in range(1,O.get('borrao',14)):B=np.maximum(B,np.roll(A,d*SS,axis=1)*(1-d/O.get('borrao',14))*.8)
  A=B
  img=Image.fromarray((np.clip(A,0,1)*255).astype('uint8')).resize((W,H),Image.LANCZOS)
  a=np.asarray(img).astype(float)/255
  glow=np.asarray(img.filter(ImageFilter.GaussianBlur(O.get('glow',7)))).astype(float)/255
  rgb=np.clip(a+glow*O.get('forcaGlow',1.15),0,1)
  alfa=np.clip(rgb.max(-1)*1.15,0,1)
  out=np.dstack([np.where(alfa[...,None]>0,rgb/np.maximum(alfa[...,None],1e-3),0).clip(0,1),alfa])
  return Image.fromarray((out*255).astype('uint8'),'RGBA')
os.makedirs(pasta,exist_ok=True)
for q in range(N):quadro(q).save(f'{pasta}/{q:03d}.png')
