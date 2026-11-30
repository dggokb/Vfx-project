# python3 cupula.py pasta [json] -> bola de energia em voo no esquema do GIF 67: uma cúpula (casca em forma de ovo,
# ponta à direita) coberta por manchas de camuflagem esticadas na horizontal que correm para trás pela curva da
# casca em loop; ciano numa meia-lua larga na frente, azul em volta, miolo escuro atrás da ponta; arco claro na
# frente com brilho azul; espinhos laranja finos saindo da ponta e fiapos nas bordas; cauda borrada. Luz somada.
import sys,json,os,math
import numpy as np
from PIL import Image,ImageFilter
pasta=sys.argv[1];O=json.loads(sys.argv[2]) if len(sys.argv)>2 else {}
W,H=O.get('w',512),O.get('h',360);N=O.get('quadros',16)
CX,CY=O.get('cx',330),O.get('cy',H/2);RXF,RXB,RY=O.get('rxf',100),O.get('rxb',270),O.get('ry',118)
P=O.get('periodo',160.0)       # período da textura no sentido do voo (px): anda um período por loop
rng=np.random.default_rng(O.get('semente',67))
yy,xx=np.mgrid[0:H,0:W].astype(float)
# a casca: distância normalizada (1 = borda), mais curta na frente
dx=np.where(xx>=CX,(xx-CX)/RXF,(CX-xx)/RXB);dy=(yy-CY)/RY;r=np.sqrt(dx*dx+dy*dy)
# atrás não fecha em gota: as bordas de cima e de baixo seguem como duas pontas que abrem um pouco para fora e
# afinam até a ponta (s=1), com o meio vazio entre elas (concha aberta)
sb=np.clip((CX-xx)/RXB,0,1.2)
prof=np.where(xx>=CX,np.sqrt(np.clip(1-((xx-CX)/RXF)**2,1e-3,1)),1+O.get('abre',.12)*sb)
v=np.clip((yy-CY)/(RY*prof),-1.5,1.5)          # altura relativa na casca (segue a curva: fecha na ponta)
# u: o "longo" da casca, curvando na frente (as manchas viram junto com o arco)
u=xx-CX+np.where(xx>=CX,0,0)-np.abs(v)**2*O.get('curva',38)
def grade(gx,gy,sem):
  g=np.random.default_rng(sem).random((gy+1,gx))
  return g
def ruido(uu,vv,oit,t):
  tot=0;amp=1;norm=0
  for o in range(oit):
    gx=int(O.get('gx',4))*(2**o);gy=int(O.get('gy',6))*(2**o)
    g=grade(gx,gy,100+o)
    fx=((uu+t*P)/P*gx)%gx;fy=(vv+1.5)/3*gy
    x0=np.floor(fx).astype(int);y0=np.clip(np.floor(fy).astype(int),0,gy-1);ax=fx-x0;ay=np.clip(fy-y0,0,1)
    ax=ax*ax*(3-2*ax);ay=ay*ay*(3-2*ay);x1=(x0+1)%gx;y1=np.clip(y0+1,0,gy)
    a=g[y0,x0]*(1-ax)+g[y0,x1]*ax;b=g[y1,x0]*(1-ax)+g[y1,x1]*ax
    tot+=amp*(a*(1-ay)+b*ay);norm+=amp;amp*=.5
  return tot/norm
def cor(h):return np.array([int(h[i:i+2],16) for i in (1,3,5)],float)/255
CIA,AZU,AZE,BRA,LAR=cor('#40f0ff'),cor('#2a6cff'),cor('#1a2a90'),cor('#f6f8ff'),cor('#f0a878')
def sst(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def quadro(q):
  t=q/N
  n=ruido(u,v,O.get('oitavas',4),t)
  # atrás: o corpo cheio fecha (gota mais curta) e, das bordas de cima e de baixo, saem duas pontas que passam dele,
  # abrindo um pouco para fora e afinando até a ponta
  rc=np.sqrt(np.where(xx>=CX,(xx-CX)/RXF,(CX-xx)/O.get('rxc',165))**2+dy*dy)
  corpo=sst(1.0,.86,rc)
  fora=RY*prof;dentroY=fora*np.clip(sb,0,1)**O.get('pontaP',.45)
  ady=np.abs(yy-CY)
  pontas=sst(fora+3,fora-3,ady)*sst(dentroY-5,dentroY+5,ady)*(sb<1)*(xx<CX)
  dentro=np.maximum(corpo,pontas)
  frente=sst(CX-RXB*.55,CX+RXF*.6,xx)                       # mais forte na frente
  buraco=1-sst(.42,.1,np.hypot((xx-(CX+RXF*.35))/(RXF*1.1),dy/.62))*.95   # miolo escuro atrás da ponta
  w=dentro*buraco*(.25+.75*frente)
  A=np.zeros((H,W,3))
  ciano=sst(O.get('limC',.56),O.get('limC',.56)+.03,n)
  azul=sst(O.get('limA',.44),O.get('limA',.44)+.04,n)*(1-ciano)
  A+=(ciano[...,None]*CIA+azul[...,None]*(AZU*.85))*w[...,None]
  A+=(sst(.25,.42,n)*(1-azul-ciano)*O.get('fundo',.35)*w)[...,None]*AZE
  # arco claro da frente (só na metade da frente) e o brilho em volta
  arco=np.exp(-((r-.975)/O.get('arcoL',.018))**2)*sst(CX-RXF*.2,CX+RXF*.3,xx)*sst(.35,.85,np.abs(v))*O.get('arcoF',.75)
  A+=arco[...,None]*(BRA*.6+CIA*.4)
  # brancos: os picos da textura perto da borda
  A+=(sst(.70,.73,n)*dentro*sst(.55,.85,np.abs(v))*frente)[...,None]*BRA
  # fiapos laranja nas bordas (cima e baixo) e espinhos na ponta
  n2=ruido(u*.8,v*O.get('fv',5),3,t)
  fiapo=sst(.66,.69,n2)*sst(.6,.95,np.abs(v))*sst(1.15,.9,r)
  A+=(fiapo*.8)[...,None]*LAR
  esp=sst(.64,.67,ruido(u*.35,v*9,2,t))*sst(.45,.0,np.abs(v))*sst(CX+RXF*.1,CX+RXF*.95,xx)*dentro
  A+=(esp*.9)[...,None]*LAR
  img=Image.fromarray((np.clip(A,0,1)*255).astype('uint8'))
  # borrão de movimento para trás (cauda) e brilho
  a=np.asarray(img).astype(float)/255;B=a.copy();L=O.get('borrao',34);soma=1.0
  for d in range(1,L):
    k=(1-d/L)**1.6*O.get('arrasto',.55);B=B+np.roll(a,d,axis=1)*k;soma+=k*.35
  B=np.clip(B/soma,0,1)
  img=Image.fromarray((B*255).astype('uint8'))
  b=np.asarray(img.filter(ImageFilter.GaussianBlur(1.0))).astype(float)/255
  glow=np.asarray(img.filter(ImageFilter.GaussianBlur(O.get('glow',8)))).astype(float)/255
  rgb=np.clip(b+glow*O.get('forcaGlow',1.0)*np.array([.6,.9,1.2]),0,1)
  alfa=np.clip(rgb.max(-1)*1.1,0,1)
  out=np.dstack([np.where(alfa[...,None]>0,rgb/np.maximum(alfa[...,None],1e-3),0).clip(0,1),alfa])
  return Image.fromarray((out*255).astype('uint8'),'RGBA')
os.makedirs(pasta,exist_ok=True)
for q in range(N):quadro(q).save(f'{pasta}/{q:03d}.png')
