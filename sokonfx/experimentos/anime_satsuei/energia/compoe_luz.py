# Monta o poder v26: disparo (boca6/), voo com a bola esticada (ki5/), quadro de impacto em tinta (fundo preto com linhas de
# velocidade, rival posterizado, efeito branco) e o acerto com relógio próprio de 60 q/s (imp18/, gerado por acerto.py) que ANIMA
# dentro da pausa: estrela e lâmina na frente no 1º desenho; depois a lâmina, a massa (que racha em cunhas) e a onda vão para
# trás do rival (85%); faíscas, raios e lascas ficam na frente. O cel do acerto tem 600 px (a ponta afina dentro do quadro).
# Gerar antes: python3 luz.py boca boca6 ; python3 acerto.py imp18 ; bola: luz.py bola + ki.py + combina.py -> ki5/.
# A máscara do rival (arc/rival_mask.png) sai de GrabCut no cenário do jogo e não vai para o repositório.
# Uso: python3 compoe_luz.py <saída> [<fundos> <quadros>]; FIXO=1 deixa o fundo parado (tiras de movimento).
import numpy as np,cv2,os,shutil,sys
S=os.environ.get('SOKON_SCRATCH','.')  # pasta com arc/fundo_largo.png e arc/rival_mask.png (cenário do jogo, fora do repositório)
bg0=cv2.cvtColor(cv2.imread(S+'/arc/fundo_largo.png'),cv2.COLOR_BGR2RGB).astype(np.float32)
H,W=bg0.shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
AZ=(90,150,255)
def luz(comp,cx,cy,raio,forca,cor=AZ):
  d2=((xx-cx)**2+(yy-cy)**2)/(raio*raio);L=forca/(1+d2);lum=comp.mean(-1,keepdims=True)/255;comp+=L[...,None]*np.array(cor,np.float32)*(.45+.55*lum)
def cola(comp,cel,gl,cx,cy):
  h,w=cel.shape[:2];x=int(cx-w/2);y=int(cy-h/2);x0,y0=max(0,x),max(0,y);x1,y1=min(W,x+w),min(H,y+h)
  if x1<=x0 or y1<=y0: return
  sl=(slice(y0,y1),slice(x0,x1));cs=(slice(y0-y,y1-y),slice(x0-x,x1-x))
  c=cel[cs];g=gl[cs]
  comp[sl]=255-(255-comp[sl])*(1-np.clip(g,0,255)/255)          # brilho em Screen (não estoura)
  al=c[...,3:]/255;comp[sl]=comp[sl]*(1-al)+c[...,:3]*al
  comp[sl]=np.clip(comp[sl]+cv2.GaussianBlur(g,(0,0),3)*.45,0,255)   # light wrap fino
def carrega(p,k,e):
  r=lambda n:cv2.resize(np.load(f'{p}/{n}_{k}.npy'),None,fx=e,fy=e,interpolation=cv2.INTER_AREA)
  return r('cel'),r('glow')
SEQ=[];[SEQ.extend([d]*n) for d,n in zip([0,1,2,3,4,5],[2,3,2,2,3,2])]   # segurados irregulares a 24 q/s
IMPQ=[0,1,2,3,4,5,6,7,8,10,12,14,16]                                           # 1 em 1 até 8, depois 2 em 2
out=sys.argv[1];shutil.rmtree(out,ignore_errors=True);os.makedirs(out)
FUNDOS=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
IDS=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
def cx_de(i):
    t=i/60;T0=.25;TH=.75
    if t<T0: return 345
    if t<TH: return 345+(840-345)*(t-T0)/(TH-T0)
    return 840
BG_ORIG=bg0
MK=cv2.imread(S+'/arc/rival_mask.png',0).astype(np.float32)/255
LIMPO=cv2.cvtColor(cv2.inpaint(cv2.cvtColor(bg0.astype(np.uint8),cv2.COLOR_RGB2BGR),(cv2.dilate((MK>.5).astype(np.uint8),np.ones((9,9),np.uint8))*255),7,cv2.INPAINT_TELEA),cv2.COLOR_BGR2RGB).astype(np.float32)
def rival_em(base,dx):                                       # cenário com o rival empurrado dx px para trás
  M_=np.float32([[1,0,dx],[0,1,0]]);mk=cv2.warpAffine(MK,M_,(W,H))[...,None];rv=cv2.warpAffine(BG_ORIG,M_,(W,H))
  return base*(1-mk)+rv*mk,mk
MAO=(345,205);ALVO=(840,205);T0=6/24;TH=T0+.5;E=1.0;PAUSA=8/60;rs=np.random.default_rng(4)
for i in (IDS if IDS else range(int(60*2.2))):
  if FUNDOS:
    j=IDS.index(i);tile=cv2.cvtColor(cv2.imread(S+'/valida/pro/p%03d.png'%FUNDOS[j]),cv2.COLOR_BGR2RGB)
    tile=cv2.resize(tile,(H,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    if os.environ.get('FIXO'): bg0=cv2.resize(tile,(W,H),interpolation=cv2.INTER_CUBIC)
    else: bg0=np.zeros_like(BG_ORIG);x0=int(max(0,min(W-H,cx_de(i)-H//2)));bg0[:,x0:x0+H]=tile
  t=i/60
  dx=0 if (t<TH or FUNDOS) else (6 if t-TH<PAUSA else 6+8*min(1,(t-TH-PAUSA)/.2)*(1-max(0,(t-TH-PAUSA-.35)/.4)))
  if not FUNDOS: bg0,MKA=rival_em(LIMPO,dx)
  comp=bg0.copy()
  if t<T0+.08:                                   # disparo na mão
    f=int(t*24)
    if f<=6: luz(comp,*MAO,90,.25);cola(comp,*carrega('boca6',f,.95),MAO[0]+80,MAO[1])
  if T0<=t<TH:
    k=SEQ[int((t-T0)*24)%len(SEQ)];u=(t-T0)/(TH-T0);hx=MAO[0]+(ALVO[0]-MAO[0])*u
    cel_,gl_=carrega('ki5',k,E); est=1.18+.06*(k%2)                       # estica na direção do voo (alterna 2 desenhos)
    cel_=cv2.resize(cel_,None,fx=est,fy=1/est**.6,interpolation=cv2.INTER_AREA);gl_=cv2.resize(gl_,(cel_.shape[1],cel_.shape[0]),interpolation=cv2.INTER_AREA)
    luz(comp,hx,MAO[1],140,.6);cola(comp,cel_,gl_,hx-(290-210)*E*est,MAO[1])
  sx=sy=0
  if t>=TH:
    te=t-TH;tk=int(round(te*60))                                     # o acerto tem relógio próprio: anima DENTRO da pausa
    if te<PAUSA+.15: sx,sy=rs.integers(-7,8),rs.integers(-3,4)
    if tk<=84:
      f=tk/2.5;antes=comp.copy();luz(comp,*ALVO,190,.8*max(0,1-f/9));luz(antes,*ALVO,190,.8*max(0,1-f/9))
      sem_fx=comp.copy();cola(comp,*carrega('imp18',tk,1.0),*ALVO)
      if not FUNDOS and tk>=5: comp=comp*(1-MKA*.85)+antes*MKA*.85          # massa do estouro ATRÁS do rival a partir do 3º desenho
      cel_,gl_=np.load(f'imp18/celf_{tk}.npy'),np.load(f'imp18/glowf_{tk}.npy');cola(comp,cel_,gl_,*ALVO)   # faísca, arcos e lascas NA FRENTE
  if t>=TH and t-TH<3/60:                         # quadro de impacto em negativo (1 quadro a 24 q/s)
    comp=np.clip(comp,0,255); fx=np.zeros((H,W,1),bool);al_=np.maximum.reduce([np.load(f'imp18/{c}_{k}.npy')[...,3] for c in ('celf','cel') for k in (0,2)])>60;hh,ww=al_.shape;x_,y_=int(ALVO[0]-ww/2),int(ALVO[1]-hh/2);ya,yb,xa,xb=max(0,y_),min(H,y_+hh),max(0,x_),min(W,x_+ww);fx[ya:yb,xa:xb,0]=al_[ya-y_:yb-y_,xa-x_:xb-x_]   # quadro de impacto P&B: tudo vira silhueta escura, SÓ o efeito fica branco
    # v23: quadro de impacto em tinta (mangá): fundo preto com linhas de velocidade finas e irregulares saindo do acerto,
    # rival em silhueta preta com contorno branco (lê a pose no quadro mais forte), efeito em branco puro
    rl=np.random.default_rng(int(t*1000)%97); lin=np.zeros((H,W),np.uint8)
    for _ in range(70):
        a=rl.uniform(-np.pi,np.pi); r0=rl.uniform(90,220); r1=r0+rl.pareto(1.6)*260+120; w=rl.uniform(.6,2.6)
        p0=np.array(ALVO)+np.array([np.cos(a),np.sin(a)])*r0; p1=np.array(ALVO)+np.array([np.cos(a),np.sin(a)])*r1; nr=np.array([-np.sin(a),np.cos(a)])*w
        cv2.fillPoly(lin,[np.round(np.array([p0,p1+nr*.2,p1-nr*.2])).astype(np.int32) if False else np.round(np.array([p0+nr*.1,p1+nr,p1-nr,p0-nr*.1])).astype(np.int32)],255,cv2.LINE_AA)
    lin=lin.astype(np.float32)[...,None]/255*.55
    mk=(MKA[...,None] if MKA.ndim==2 else MKA)>.5 if not FUNDOS else np.zeros((H,W,1),bool)
    lum=cv2.GaussianBlur(sem_fx.mean(-1),(0,0),1.2)[...,None]; th=np.percentile(lum[mk],62) if mk.any() else 999
    base=np.where(mk,np.where(lum>th,232.,6.),10+lin*245)                     # rival em tinta: só as luzes viram branco (pose legível)
    comp=np.where(fx,255.,base).repeat(3,-1).astype(np.float32)
  comp=np.clip(comp,0,255).astype(np.uint8)
  if sx or sy: comp=np.roll(comp,(sy,sx),(0,1))
  cv2.imwrite(f'{out}/%03d.png'%i,cv2.cvtColor(comp,cv2.COLOR_RGB2BGR))
print('ok',i)
