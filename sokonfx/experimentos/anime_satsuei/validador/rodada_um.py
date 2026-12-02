# Grades sem viés de repetição: cada grade tem 1 quadro nosso + 7 profissionais, e cada grade vai para um juiz diferente.
# uso: python3 rodada_um.py <pasta_nossos> <ids> <nome>
import sys,os,json,random,numpy as np
from PIL import Image,ImageDraw,ImageFont
pasta,ids,nome=sys.argv[1],sys.argv[2].split(','),sys.argv[3]
def cx_de(i):
    t=int(i)/60;T0=.25;TH=.75
    return 345 if t<T0 else (345+(840-345)*(t-T0)/(TH-T0) if t<TH else 840)
def recorte_c(a,cx):
    lado=int(min(a.shape[:2]));x0=int(max(0,min(a.shape[1]-lado,cx-lado//2)))
    return Image.fromarray(a[:lado,x0:x0+lado]).resize((256,256),Image.LANCZOS)
POOL=[6,18,28,33,36,37,87,92,93,99,114,149,151,2,11,17,23,26,62,63,64,72,86,102,108,120,85]
random.seed(nome);F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
os.makedirs(nome,exist_ok=True);gab={}
for g,i in enumerate(ids):
    itens=[('NOSSO',recorte_c(np.asarray(Image.open(f'{pasta}/{i}.png').convert('RGB')),cx_de(i)))]+[('PRO',Image.open(f'pro/p{n:03d}.png')) for n in random.sample(POOL,7)]
    random.shuffle(itens);c=Image.new('RGB',(4*260,2*260),(20,20,20));d=ImageDraw.Draw(c);gab[g+1]={}
    for k,(tipo,im) in enumerate(itens):
        x,y=(k%4)*260,(k//4)*260;c.paste(im,(x+2,y+2));d.rectangle([x+4,y+4,x+40,y+32],fill=(0,0,0));d.text((x+8,y+6),str(k+1),fill=(255,255,0),font=F);gab[g+1][k+1]=tipo
    c.save(f'{nome}/grade_{g+1}.png')
json.dump(gab,open(f'{nome}/gabarito.json','w'));print(len(ids),'grades')
