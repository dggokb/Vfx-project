# Teste NO JOGO: tiras de 6 quadros no cenário do jogo, com o adversário. Cada grade tem v14, v17 e 4 profissionais
# (dos GIFs de origem do banco), embaralhadas; um juiz por grade. Uso: python3 rodada_mov.py <nome>
import sys,os,json,random,subprocess,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
S=os.environ.get('SOKON_SCRATCH','.'); nome=sys.argv[1]
POOL=[6,18,28,33,36,37,87,92,93,99,114,149,151,2,11,17,23,26,62,63,64,72,86,102,108,120,85]
meta={m[0]:m[1] for m in json.load(open(S+'/valida/pro/meta.json'))}
def tira_pro(n):
    im=Image.open(f'{S}/ref_luta/gifs/g{meta[n]}.gif');nf=getattr(im,'n_frames',1);fr=[];sc=[]
    for k in range(nf):
        im.seek(k);a=np.asarray(im.convert('RGB'));hsv=cv2.cvtColor(a,cv2.COLOR_RGB2HSV)
        m=((hsv[...,2]>200)&(hsv[...,1]>90))|(hsv[...,2]>245);fr.append(a);sc.append(m.mean())
    sc=np.array(sc);ok=np.nonzero(sc>=sc.max()*.35)[0];i0,i1=ok[0],ok[-1]
    i0=max(0,i0-1);idx=np.linspace(i0,i1,6).round().astype(int)
    a=fr[int(np.argmax(sc))];hsv=cv2.cvtColor(a,cv2.COLOR_RGB2HSV);m=((hsv[...,2]>200)&(hsv[...,1]>90))|(hsv[...,2]>245)
    ys,xs=np.nonzero(m);cx,cy=int(np.median(xs)),int(np.median(ys));h,w=a.shape[:2];Lh=min(h,int(w*.75));Lw=int(Lh/.75)
    x0=max(0,min(w-Lw,cx-Lw//2));y0=max(0,min(h-Lh,cy-Lh//2))
    return [Image.fromarray(fr[i][y0:y0+Lh,x0:x0+Lw]).resize((200,150),Image.LANCZOS) for i in idx]
QN=[24,45,48,52,58,66]                       # do voo ao fim do acerto, onde a leitura do lutador importa
def tira_nossa(v):                             # quadros já renderizados no cenário do jogo, com o adversário
    return [Image.fromarray(cv2.cvtColor(cv2.imread(f'{S}/pro2/{v}/{i:03d}.png'),cv2.COLOR_BGR2RGB)[:,520:1106]).resize((200,150),Image.LANCZOS) for i in QN]
random.seed(nome);F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
os.makedirs(nome,exist_ok=True);gab={};BGS=[int(x) for x in os.environ.get('BGS','10,25,35,58,78,123').split(',')]
for g in range(6):
    linhas=[('V14',tira_nossa(os.environ.get('VA','v14'))),('V17',tira_nossa(os.environ.get('VB','v17')))]+[('PRO',tira_pro(n)) for n in random.sample(POOL,4)]
    random.shuffle(linhas);c=Image.new('RGB',(40+6*202,6*154),(20,20,20));d=ImageDraw.Draw(c);gab[g+1]={}
    for k,(tipo,t) in enumerate(linhas):
        y=k*154;d.text((8,y+60),chr(65+k),fill=(255,255,0),font=F);gab[g+1][chr(65+k)]=tipo
        for j,im in enumerate(t): c.paste(im,(40+j*202,y+2))
    c.save(f'{nome}/grade_{g+1}.png')
json.dump(gab,open(f'{nome}/gabarito.json','w'));print('ok')
