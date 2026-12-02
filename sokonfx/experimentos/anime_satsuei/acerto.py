# Acerto de fogo de ANIME (mesmo método: campo 2D -> tons chapados -> composição). Quadros a 24/s: 0..7 de 1 em 1, depois de 2 em 2.
# clarão (0-1) -> línguas radiais estouram (1-5) e recolhem afinando -> núcleo de fogo cresce e vira fumaça de anime em 2 tons
# (bolas com sombra deslocada) que sobe e se desfaz por erosão. Anel de choque fino (2-6).
import numpy as np, cv2, os, sys
out=sys.argv[1]; esc=float(sys.argv[2]) if len(sys.argv)>2 else 1.0; os.makedirs(out,exist_ok=True)
W=H=512; C=256
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def ruido(n,s,seed):
    r=np.random.default_rng(seed).random((n//s+3,n//s+3)).astype(np.float32); return cv2.resize(r,(n+3*s,n+3*s),interpolation=cv2.INTER_CUBIC)
R1=ruido(1100,40,5); R2=ruido(1100,14,6)
def am(R,x,y): return cv2.remap(R,(x%1000).astype(np.float32),(y%1000).astype(np.float32),cv2.INTER_LINEAR)
FOGO=[(150,14,10),(236,52,12),(255,128,24),(255,206,70),(255,250,222)]; LIMF=[.16,.30,.48,.66,.84]
FUMA_C,FUMA_S=(150,128,132),(84,64,78)
rng=np.random.default_rng(9)
LING=[(a+rng.uniform(-.15,.15),rng.uniform(150,230),rng.uniform(16,28),rng.random()) for a in np.linspace(0,2*np.pi,13,endpoint=False)]
BOL=[(rng.uniform(-110,110),rng.uniform(-90,50),rng.uniform(42,78),rng.uniform(.6,1.4)) for _ in range(13)]
ease=lambda t:1-(1-t)**3
quadros=[0,1,2,3,4,5,6,7,8,10,12,14,16,18,20,22]
for f in quadros:
    t=f/24
    X=xx+10*(am(R1,xx+f*9,yy)-.5); Y=yy+10*(am(R1,xx,yy+f*9)-.5)
    dx=X-C; dy=Y-C; r=np.sqrt(dx*dx+dy*dy)+1e-3; ang=np.arctan2(dy,dx)
    campo=np.zeros((H,W),np.float32)
    # núcleo de fogo: cresce rápido, irregular
    rn=(20+70*ease(min(1,f/6)))*(1+.18*(am(R2,np.cos(ang)*60+500,np.sin(ang)*60+500+f*4)-.5)*2)
    fogo_k=1-min(1,max(0,(f-8)/6))                                   # o fogo vai embora entre 8 e 14
    campo=np.maximum(campo,np.exp(-(r/rn)**2)*fogo_k)
    # línguas radiais: estouram até o quadro 4 e recolhem afinando até o 9
    g=ease(min(1,f/4)); enc=max(0,1-max(0,f-4)/5)
    if enc>0:
        for a0,L0,w0,ph in LING:
            L=L0*g*(0.85+0.3*ph); da=np.angle(np.exp(1j*(ang-a0-0.03*np.sin(r*0.02+ph*6))))
            s=np.clip(r/max(L,1),0,1); larg=(w0*1.6*enc)*(1-s)**1.3/np.maximum(r,8)
            fita=np.where(s<1,np.exp(-(da/np.maximum(larg,1e-4))**2)*(1-s)**0.3,0)
            campo=np.maximum(campo,fita*0.85)
    campo=cv2.GaussianBlur(campo,(0,0),1.4)+0.045*(am(R2,X*1.3,Y*1.3)-.5)
    img=np.zeros((H,W,4),np.float32)
    # fumaça de anime: bolas que sobem, 2 tons (sombra deslocada para baixo-direita), entram a partir do quadro 6
    if f>=6:
        u=(f-6)/16
        fum=np.zeros((H,W),np.float32); som=np.zeros((H,W),np.float32)
        for bx,by,br,sp in BOL:
            cx=C+bx*(1+.6*u); cy=C+by-110*u*sp; rr=br*(.55+.7*min(1,u*2.5))
            d=np.sqrt((X-cx)**2+(Y-cy)**2)
            fum=np.maximum(fum,(d<rr).astype(np.float32)); som=np.maximum(som,(np.sqrt((X-cx-rr*.28)**2+(Y-cy-rr*.32)**2)<rr*.95).astype(np.float32))
        ero=am(R1,X*1.6,Y*1.6-f*6)
        vivo=ero>(-.1+max(0,u-.35)*1.6)                                           # erosão: some em ruído grande
        mf=(fum>0)&vivo
        img[mf,:3]=FUMA_C; img[mf,3]=255
        ms=mf&(som>0)&~((np.sqrt(1)>0)&(fum==0))
        sombra=mf&(cv2.erode(fum,np.ones((3,3)))>0)&(som>0)
        img[sombra,:3]=FUMA_S
    for c,l in zip(FOGO,LIMF):
        m=campo>l; img[m,:3]=c; img[m,3]=255
    # anel de choque fino
    if 2<=f<=6:
        ra=40+(f-2)*42; esp=max(2,8-(f-2)*1.5)
        m=np.abs(r-ra)<esp; img[m,:3]=FOGO[3]; img[m,3]=255
    glow=np.zeros((H,W,3),np.float32); q=(campo>LIMF[2]).astype(np.float32)
    for rad,k,cor in [(8,.7,(255,180,70)),(24,.6,(255,120,35)),(64,.5,(255,80,20))]:
        glow+=cv2.GaussianBlur(q,(0,0),rad)[...,None]*k*np.array(cor,np.float32)
    if f<=1:                                                          # clarão: quadro branco no centro
        fl=np.exp(-(r/(105 if f==0 else 60))**2); img[fl>.3,:3]=(255,252,235); img[fl>.3,3]=255
    if esc!=1:
        img=cv2.resize(img,None,fx=esc,fy=esc,interpolation=cv2.INTER_AREA); glow=cv2.resize(glow,None,fx=esc,fy=esc)
    np.save(f'{out}/cel_{f}.npy',img); np.save(f'{out}/glow_{f}.npy',glow)
    bg=np.full(img.shape[:2]+(3,),71,np.float32); comp=np.clip(bg+glow,0,255); al=img[...,3:]/255; comp=comp*(1-al)+img[...,:3]*al
    cv2.imwrite(f'{out}/prev_{f:02d}.png',cv2.cvtColor(comp.astype(np.uint8),cv2.COLOR_RGB2BGR))
print('ok')
