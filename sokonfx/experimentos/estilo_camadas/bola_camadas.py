# bola simples só para acertar as camadas de cor da referência (esfera do canto, medidas: marinho #0a0a5a 25%,
# roxo #4a0ad2, azul royal #1e32fa, ciano #0abefa, ciano claro #32e6fa, halo azul-violeta no fundo)
import math,os,shutil
import numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageFont
W=H=360;K=4;N=16;CX,CY=180,180
def c(h):return tuple(int(h[i:i+2],16) for i in (1,3,5))
MAR,ROX,AZ,CIA,CIC,HAL=c('#0a0a5a'),c('#4a0ad2'),c('#1e32fa'),c('#0abefa'),c('#7af2ff'),c('#5a4ce0')
def borda(cx,cy,r,q,sem,amp=.06,k=7):
  g=np.random.default_rng(sem);fa=g.random(4)*6.28;pts=[]
  for t in np.linspace(0,2*math.pi,180):
    rr=r*(1+amp*math.sin(k*t+fa[0]+q*.4)+amp*.6*math.sin((k+4)*t+fa[1]-q*.3))
    pts.append(((cx+rr*math.cos(t))*K,(cy+rr*.92*math.sin(t))*K))
  return pts
def crescente(d,cx,cy,r,a0,a1,w,fill):
  pts_o=[];pts_i=[]
  for t in np.linspace(0,1,40):
    a=math.radians(a0+(a1-a0)*t);ww=w*math.sin(math.pi*t)**.8
    pts_o.append(((cx+(r+ww)*math.cos(a))*K,(cy+(r+ww)*.92*math.sin(a))*K));pts_i.append(((cx+(r-ww*.2)*math.cos(a))*K,(cy+(r-ww*.2)*.92*math.sin(a))*K))
  d.polygon(pts_o+pts_i[::-1],fill=fill)
def quadro(q):
  rot=360*q/N
  im=Image.new('RGBA',(W*K,H*K),(0,0,0,0));d=ImageDraw.Draw(im)
  d.polygon(borda(CX,CY,108,q,1,.07),fill=MAR+(255,))                 # 1 marinho: a massa
  for k in range(3):crescente(d,CX,CY,82,rot+100+k*40,rot+170+k*40,16,ROX+(255,))   # 2 roxo: faixas na massa
  d.polygon(borda(CX+8,CY-10,78,q,2,.03,5),fill=AZ+(255,))              # 3 azul royal, deslocado para cima/frente
  for k in range(3):crescente(d,CX+8,CY-10,62-k*14,rot+190+k*100,rot+250+k*100,8,MAR+(255,))  # cortes escuros
  d.polygon(borda(CX+16,CY-18,46,q,3,.035,4),fill=CIA+(255,))           # 4 ciano
  d.polygon(borda(CX+20,CY-24,26,q,4,.05,3),fill=CIC+(255,))           # 5 ciano claro (o ponto de luz)
  crescente(d,CX+18,CY-20,40,rot*1.4+20,rot*1.4+90,6,CIC+(255,))
  for k in range(3):crescente(d,CX+8,CY-10,64-k*16,rot+190+k*100,rot+250+k*100,6,MAR+(255,))
  for k in range(3):crescente(d,CX,CY,120,-rot*1.2+k*120,-rot*1.2+k*120+70,7,MAR+(255,))   # traços girando por fora
  im=im.resize((W,H),Image.LANCZOS);a=np.asarray(im).astype(float)/255
  # a luz de dentro vaza: brilho suave das partes azuis e cianas por cima
  luz=np.clip((a[...,2]-a[...,0])*(a[...,2]>.85),0,1)*a[...,3]
  g=np.asarray(Image.fromarray((luz*255).astype('uint8')).filter(ImageFilter.GaussianBlur(10))).astype(float)/255
  a[...,:3]=np.clip(a[...,:3]+g[...,None]*np.array([.05,.16,.25]),0,1)
  hal=np.asarray(im.split()[3].filter(ImageFilter.GaussianBlur(26))).astype(float)/255*.75
  return a,hal
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18)
ref=Image.open(os.environ.get('REF','referencia.webp')).convert('RGB').crop((0,0,430,330)).resize((W*430//330,H))
fundo=np.ones((H,W,3))*np.array([90,90,100])/255
shutil.rmtree('vbc',ignore_errors=True);os.makedirs('vbc');qq=0
for rep in range(4):
  for q in range(N):
    a,hal=quadro(q);base=fundo*(1-hal[...,None])+np.array(HAL)/255*hal[...,None]
    img=base*(1-a[...,3:])+a[...,:3]*a[...,3:]
    G=Image.new('RGB',(W+ref.width+10,H+30),(20,20,22));d=ImageDraw.Draw(G)
    G.paste(Image.fromarray((img*255).astype('uint8')),(0,30));G.paste(ref,(W+10,30))
    d.text((8,6),'bola simples, camadas de cor',fill='#ffd040',font=F);d.text((W+18,6),'referência',fill='#ffd040',font=F)
    G.save('vbc/%03d.png'%qq);qq+=1
Image.open('vbc/003.png').save('bola_camadas_q.png')
