# Acerto desenhado com intenção (não ruído): cada espinho é uma curva de Bézier com espessura planejada
# (base larga, barriga, ponta afiada que curva), tamanhos em hierarquia (3 primários enormes no sentido do golpe,
# 5 secundários, 8 terciários finos), assimetria escolhida. Tons chapados por forma INTERNA desenhada (não limiar),
# brilho só por fora, clarão em estrela de 4 pontas finas.
import numpy as np, cv2, os, sys
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
S=2; W=H=512*S; C=np.array([236,256])*S
def bez(p0,p1,p2,n=40):
    t=np.linspace(0,1,n)[:,None]; return (1-t)**2*p0+2*(1-t)*t*p1+t**2*p2
def lingua(ang,L,w,curva,perfil=(0.0,0.35,1.0)):
    d=np.array([np.cos(ang),np.sin(ang)]); nrm=np.array([-d[1],d[0]])
    p0=C+d*L*0.05; p2=C+d*L; p1=C+d*L*0.55+nrm*curva*L
    c=bez(p0,p1,p2); t=np.linspace(0,1,len(c))
    larg=w*np.where(t<perfil[1],0.75+0.25*t/perfil[1],(1-(t-perfil[1])/(1-perfil[1]))**1.25)
    tg=np.gradient(c,axis=0); tg/=np.linalg.norm(tg,axis=1,keepdims=True)+1e-6; nn=np.stack([-tg[:,1],tg[:,0]],1)
    esq=c+nn*larg[:,None]; dir_=c-nn*larg[:,None]
    return np.concatenate([esq,dir_[::-1]]).astype(np.int32)
rng=np.random.default_rng(31)
# (ângulo, comprimento, largura, curva) — hierarquia planejada; o golpe veio da esquerda -> estouro para a direita
PRIM=[(-.15,330,46,.10),(.55,250,38,-.12),(-.8,230,34,.14)]
SEC=[(1.3,170,26,-.1),(-1.5,160,24,.12),(.2,200,22,-.08),(2.1,120,20,.1),(-2.2,110,18,-.1)]
TER=[(a,rng.uniform(70,130),rng.uniform(8,12),rng.uniform(-.15,.15)) for a in np.linspace(-3,3,9)]
PAL=[(214,40,18),(255,120,28),(255,200,72),(255,248,224)]
ease=lambda t:1-(1-t)**3
quadros=[0,1,2,3,4,5,6,7,8,10,12,14]
for f in quadros:
    g=ease(min(1,(f+1)/4)); enc=max(0,1-max(0,f-4)/6)
    camadas=[np.zeros((H,W),np.uint8) for _ in PAL]
    for grupo,esc in [(PRIM,1),(SEC,.95),(TER,.9)]:
        for ang,L,w,cv in grupo:
            for k,(fl,fw) in enumerate([(1,1),(.78,.62),(.55,.36),(.3,.16)]):   # formas internas desenhadas, encolhendo para a base
                if enc<=0: continue
                pts=lingua(ang,L*S*g*esc*fl,w*S*enc*fw,cv)
                cv2.fillPoly(camadas[k],[pts],255,cv2.LINE_AA)
    # núcleo: forma irregular desenhada (polígono de 11 vértices com raios planejados)
    rn=(30+26*ease(min(1,f/5)))*S*max(0,1-max(0,f-8)/5)
    if rn>0:
        for k,fr in enumerate([1,.8,.55,.32]):
            a=np.linspace(0,2*np.pi,22,endpoint=False); r=rn*fr*np.tile([1,.9,1.06,.93,1.1,.88,1,.95,1.04,.9,.98],2)
            pts=np.stack([C[0]+np.cos(a+.2)*r*1.15,C[1]+np.sin(a+.2)*r],1).astype(np.int32)
            cv2.fillPoly(camadas[k],[cv2.approxPolyDP(pts,1,True)],255,cv2.LINE_AA)
    img=np.zeros((H,W,4),np.float32)
    for k,c in enumerate(PAL):
        a=camadas[k].astype(np.float32)/255; img[...,:3]=img[...,:3]*(1-a[...,None])+np.array(c)*a[...,None]; img[...,3]=np.maximum(img[...,3],a*255)
    q=camadas[1].astype(np.float32)/255; glow=np.zeros((H,W,3),np.float32)
    for rad,kk,cor in [(10,.8,(255,190,90)),(36,.7,(255,120,35)),(90,.5,(255,80,20))]:
        glow+=cv2.GaussianBlur(q,(0,0),rad*S/2)[...,None]*kk*np.array(cor,np.float32)
    if f<=2:
        k_=[1,.65,.35][f]; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); dx,dy=xx-C[0],yy-C[1]
        est=np.exp(-(np.abs(dy)/(2.5*S))**2)*np.exp(-np.abs(dx)/(240*S*k_))+np.exp(-(np.abs(dx)/(2.5*S))**2)*np.exp(-np.abs(dy)/(150*S*k_))
        glow+=est[...,None]*np.array((255,250,235))*1.5
    img=cv2.resize(img,(512,512),interpolation=cv2.INTER_AREA); glow=cv2.resize(glow,(512,512),interpolation=cv2.INTER_AREA)
    np.save(f'{out}/cel_{f}.npy',img); np.save(f'{out}/glow_{f}.npy',glow); np.save(f'{out}/fag_{f}.npy',np.zeros((512,512),np.float32))
    bg=np.full((512,512,3),71,np.float32); comp=np.clip(bg+glow,0,255); al=img[...,3:]/255; comp=comp*(1-al)+img[...,:3]*al
    cv2.imwrite(f'{out}/prev_{f:02d}.png',cv2.cvtColor(np.clip(comp,0,255).astype(np.uint8),cv2.COLOR_RGB2BGR))
print('ok')
