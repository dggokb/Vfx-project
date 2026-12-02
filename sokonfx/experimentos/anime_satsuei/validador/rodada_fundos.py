# node-free: monta rodadas cegas. uso: python3 rodada.py <pasta_nossos_quadros> <ids,separados> <nome>
# recorta os nossos pelo mesmo critério dos profissionais, mistura 4+4 por grade, 3 grades, guarda o gabarito.
import sys,os,json,random,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
pasta,ids,nome=sys.argv[1],sys.argv[2].split(','),sys.argv[3]
def recorte(a):
    hsv=cv2.cvtColor(a,cv2.COLOR_RGB2HSV).astype(np.float32);m=((hsv[...,2]>200)&(hsv[...,1]>90))|(hsv[...,2]>245)
    ys,xs=np.nonzero(m);cx,cy=int(np.median(xs)),int(np.median(ys))
    lado=int(min(a.shape[:2]));x0=max(0,min(a.shape[1]-lado,cx-lado//2));y0=max(0,min(a.shape[0]-lado,cy-lado//2))
    return Image.fromarray(a[y0:y0+lado,x0:x0+lado]).resize((256,256),Image.LANCZOS)
def cx_de(i):
    t=int(i)/60;T0=.25;TH=.75
    if t<T0: return 345
    if t<TH: return 345+(840-345)*(t-T0)/(TH-T0)
    return 840
def recorte_c(a,cx):
    lado=int(min(a.shape[:2]));x0=int(max(0,min(a.shape[1]-lado,cx-lado//2)))
    return Image.fromarray(a[:lado,x0:x0+lado]).resize((256,256),Image.LANCZOS)
nossos=[recorte_c(np.asarray(Image.open(f'{pasta}/{i}.png').convert('RGB')),cx_de(i)) for i in ids]
meta=json.load(open('pro/meta.json'));fogo=[6,18,28,33,36,37,87,92,93,99,114,149,151,2,11,17,23,26,62,63,64,72,86,102,108,120,85];random.seed(nome)
pros=[Image.open(f'pro/p{n:03d}.png') for n in random.sample(fogo,len(nossos))]
itens=[('NOSSO',im) for im in nossos]+[('PRO',im) for im in pros];random.shuffle(itens)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
os.makedirs(nome,exist_ok=True);gab={}
for g in range(0,len(itens),8):
    c=Image.new('RGB',(4*260,2*260),(20,20,20));d=ImageDraw.Draw(c)
    for k,(tipo,im) in enumerate(itens[g:g+8]):
        num=g+k+1;gab[num]=tipo;x,y=(k%4)*260,(k//4)*260;c.paste(im,(x+2,y+2));d.rectangle([x+4,y+4,x+40,y+32],fill=(0,0,0));d.text((x+8,y+6),str(num),fill=(255,255,0),font=F)
    c.save(f'{nome}/grade_{g//8+1}.png')
json.dump(gab,open(f'{nome}/gabarito.json','w'));print(len(itens),'itens em',(len(itens)+7)//8,'grades')
