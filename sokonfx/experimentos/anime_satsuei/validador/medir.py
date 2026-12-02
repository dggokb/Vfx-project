# Mede, nos recortes profissionais de fogo/energia e nos nossos, propriedades de imagem do EFEITO (pixels claros/saturados):
# área do efeito, % de quase-branco dentro dele, nº de tons distintos (k-means), dureza da borda (gradiente na borda),
# quanto é brilho suave (pixels de efeito com luminância média e baixa saturação em volta), compacidade da silhueta.
import json,glob,numpy as np,cv2
from PIL import Image
def props(a):
    hsv=cv2.cvtColor(a,cv2.COLOR_RGB2HSV).astype(np.float32);V,S=hsv[...,2],hsv[...,1]
    ef=((V>170)&(S>70))|(V>235); A=ef.mean()
    if A<.02: return None
    branco=((V>235)&(S<60)&ef).sum()/ef.sum()
    px=a[ef].astype(np.float32); k=min(8,len(px))
    _,lab,cen=cv2.kmeans(px,6,None,(cv2.TERM_CRITERIA_EPS+cv2.TERM_CRITERIA_MAX_ITER,20,1),2,cv2.KMEANS_PP_CENTERS)
    tons=int((np.bincount(lab.ravel(),minlength=6)/len(lab)>.06).sum())
    g=cv2.Laplacian(cv2.cvtColor(a,cv2.COLOR_RGB2GRAY),cv2.CV_32F); borda=cv2.dilate(ef.astype(np.uint8),np.ones((3,3)))-cv2.erode(ef.astype(np.uint8),np.ones((3,3)))
    dur=np.abs(g)[borda>0].mean()
    halo=(cv2.dilate(ef.astype(np.uint8),np.ones((15,15)))>0)&~ef; brilho=V[halo].mean()-V[~(cv2.dilate(ef.astype(np.uint8),np.ones((41,41)))>0)].mean() if (~(cv2.dilate(ef.astype(np.uint8),np.ones((41,41)))>0)).any() else 0
    cs,_=cv2.findContours(ef.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
    comp=4*np.pi*cv2.contourArea(c)/(cv2.arcLength(c,True)**2+1e-6)
    return dict(area=A,branco=branco,tons=tons,dureza=dur,brilho=brilho,compacidade=comp)
meta=json.load(open('pro/meta.json'))
pro=[props(np.asarray(Image.open(f'pro/p{m[0]:03d}.png').convert('RGB'))) for m in meta if m[4]]
pro=[p for p in pro if p]
nos=[props(np.asarray(Image.open(f).convert('RGB').resize((256,256)))) for f in sorted(glob.glob(''+__import__('sys').argv[1]+'/*.png'))[25:85:5]]
nos=[p for p in nos if p]
for k in pro[0]:
    a=np.array([p[k] for p in pro]);b=np.array([p[k] for p in nos])
    print(f'{k:12s} PRO mediana {np.median(a):7.3f} (q25 {np.percentile(a,25):.3f} q75 {np.percentile(a,75):.3f}) | NOSSO mediana {np.median(b):7.3f}')
