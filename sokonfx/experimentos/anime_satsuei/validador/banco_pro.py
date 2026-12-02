# Monta o banco de recortes PROFISSIONAIS: GIFs de jogos/animes conhecidos (pelo nome), quadro com mais "efeito"
# (área clara e saturada), recortado em volta do efeito, 256x256. Só para avaliação; não vai para nenhum repositório.
import re,os,numpy as np,cv2
from PIL import Image
R='/tmp/claude-0/-home-user/f9947400-06fd-547d-ab13-3f3ac1f6a27d/scratchpad/ref_luta'
urls=[l.strip() for l in open(R+'/gifs.txt')]
pat=re.compile(r"guilty|ggst|dbfz|dragon-?ball|goku|vegeta|gohan|street-?fighter|sf6|ryu|ken-masters|kof|king-of-fighters|blazblue|granblue|naruto|jujutsu|gojo|one-piece|demon-slayer|tanjiro|persona|tekken|melty|baiken|elphelt|sol-badguy|kamehameha|hadouken|shoryuken|akuma",re.I)
fogo=re.compile(r"fire|fireball|hadouken|flame|kamehameha|blast|explos|beam|ki|hado",re.I)
os.makedirs('pro',exist_ok=True);n=0;meta=[]
for i,u in enumerate(urls,1):
    if not pat.search(u): continue
    p=f'{R}/gifs/g{i}.gif'
    if not os.path.exists(p): continue
    try:
        im=Image.open(p);nf=getattr(im,'n_frames',1)
        best=None
        for k in range(0,nf,max(1,nf//16)):
            im.seek(k);a=np.asarray(im.convert('RGB')).astype(np.float32)
            hsv=cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_RGB2HSV).astype(np.float32)
            m=((hsv[...,2]>200)&(hsv[...,1]>90))|(hsv[...,2]>245)            # pixels de efeito: claros e saturados, ou brancos
            sc=m.mean()
            if (best is None or abs(sc-.12)<abs(best[0]-.12)): best=(sc,k,a,m)
        sc,k,a,m=best
        if sc<0.03: continue
        ys,xs=np.nonzero(m);cx,cy=int(np.median(xs)),int(np.median(ys))
        lado=int(min(a.shape[0],a.shape[1]));x0=max(0,min(a.shape[1]-lado,cx-lado//2));y0=max(0,min(a.shape[0]-lado,cy-lado//2))
        crop=Image.fromarray(a[y0:y0+lado,x0:x0+lado].astype(np.uint8)).resize((256,256),Image.LANCZOS)
        crop.save(f'pro/p{n:03d}.png');meta.append((n,i,u,round(float(sc),3),bool(fogo.search(u))));n+=1
    except Exception as e: pass
import json;json.dump(meta,open('pro/meta.json','w'),indent=0);print(n,'recortes;',sum(1 for m in meta if m[4]),'de fogo/energia')
