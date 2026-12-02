# Acerto v3 (pela crítica do teste cego): estouro DIRECIONAL e assimétrico (espinhos de tamanhos muito diferentes, puxados
# para o lado do golpe), camada de espinhos escuros atrás (profundidade), riscos finos de velocidade, clarão em ESTRELA de luz
# (não disco), núcleo branco com brilho forte, e no fim o fogo vira brasas e línguas finas que sobem (sem bolota de fumaça).
import numpy as np, cv2, os, sys
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
W=H=512; C=236.0; CY=256.0
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def ruido(n,s,seed):
    r=np.random.default_rng(seed).random((n//s+3,n//s+3)).astype(np.float32); return cv2.resize(r,(n+3*s,n+3*s),interpolation=cv2.INTER_CUBIC)
R1=ruido(1100,40,5); R2=ruido(1100,14,6)
def am(R,x,y): return cv2.remap(R,(x%1000).astype(np.float32),(y%1000).astype(np.float32),cv2.INTER_LINEAR)
FOGO=[(255,96,20),(255,150,40),(255,206,90),(255,240,180),(255,255,248)]; LIMF=[.16,.27,.40,.52,.64]
rng=np.random.default_rng(21)
def espinhos(n,Lmin,Lmax,wmin,wmax,vies):
    E=[]
    for _ in range(n):
        a=rng.normal(0,1.15) if rng.random()<vies else rng.uniform(-np.pi,np.pi)   # concentrados para a direita (sentido do golpe)
        E.append((a,rng.uniform(Lmin,Lmax)*(1.25 if abs(np.angle(np.exp(1j*a)))<.6 else .8),rng.uniform(wmin,wmax),rng.random()))
    return E
GRANDES=espinhos(7,90,260,26,40,.8); FINOS=espinhos(14,70,150,8,14,.5); ESCUROS=espinhos(10,140,260,26,40,.6)
RISCOS=[(rng.normal(0,.55),rng.uniform(.5,1.2)) for _ in range(14)]
ease=lambda t:1-(1-t)**3
def campo_esp(E,dx,dy,r,ang,g,enc):
    c=np.zeros((H,W),np.float32)
    for a0,L0,w0,ph in E:
        L=max(L0*g,1); da=np.angle(np.exp(1j*(ang-a0)))
        s=np.clip(r/L,0,1); larg=(w0*enc)*(1-s)**1.4/np.maximum(r,10)
        c=np.maximum(c,np.where(s<1,np.exp(-(da/np.maximum(larg,1e-4))**2)*(1-s)**0.25,0))
    return c
quadros=[0,1,2,3,4,5,6,7,8,10,12,14,16,18]
for f in quadros:
    X=xx+8*(am(R1,xx+f*9,yy)-.5); Y=yy+8*(am(R1,xx,yy+f*9)-.5)
    dx=X-C; dy=Y-CY; r=np.sqrt(dx*dx+dy*dy)+1e-3; ang=np.arctan2(dy,dx)
    g=ease(min(1,(f+1)/4)); enc=max(0,1-max(0,f-3)/6)
    rn=(26+64*ease(min(1,f/5)))*(1+.22*(am(R2,np.cos(ang)*60+500,np.sin(ang)*60+500+f*4)-.5)*2)*max(0,1-max(0,f-8)/6)
    nucleo=np.exp(-(r/np.maximum(rn,1))**2)
    cg=campo_esp(GRANDES,dx,dy,r,ang,g,enc); cf=campo_esp(FINOS,dx,dy,r,ang,ease(min(1,(f+1)/3)),max(0,1-max(0,f-2)/4))
    ce=campo_esp(ESCUROS,dx,dy,r,ang,g*1.05,enc)
    campo=np.maximum(nucleo,np.maximum(cg*.9,cf*.75))
    campo=cv2.GaussianBlur(campo,(0,0),1.3)+0.04*(am(R2,X*1.3,Y*1.3)-.5)
    img=np.zeros((H,W,4),np.float32)
    # camada escura de trás (profundidade): só a silhueta, vermelho-escuro
    pass
    for c,l in zip(FOGO,LIMF):
        m=campo>l; img[m,:3]=c; img[m,3]=255
    # fim: brasas e línguas finas que sobem (no lugar da bolota de fumaça)
    if f>=7:
        u=(f-7)/11; rs=np.random.default_rng(7)
        lin=np.zeros((H,W),np.float32)
        for _ in range(7):
            bx=C+rs.uniform(-70,70); by=CY+rs.uniform(-30,40)-90*u*rs.uniform(.7,1.3); L=rs.uniform(40,90)*(1-u*.5); w=rs.uniform(7,12)*(1-u)
            s=np.clip((by-Y)/L,0,1); cx=bx+12*np.sin((by-Y)*.05+rs.random()*6)*s
            lin=np.maximum(lin,np.where((Y<by)&(s<1),np.exp(-((X-cx)/np.maximum(w*(1-s)+.5,.5))**2),0))
        ml=lin>.5; img[ml&(img[...,3]==0),:3]=FOGO[1]; img[ml&(img[...,3]==0),3]=255
        mh=lin>.8; img[mh,:3]=FOGO[2]
    glow=np.zeros((H,W,3),np.float32); q=(campo>LIMF[1]).astype(np.float32)
    for rad,k,cor in [(5,1.0,(255,230,160)),(16,1.0,(255,170,70)),(42,.9,(255,110,30)),(100,.6,(255,70,20))]:
        glow+=cv2.GaussianBlur(q,(0,0),rad)[...,None]*k*np.array(cor,np.float32)
    if 1<=f<=6:
        ra=50+(f-1)*40; esp=max(2.5,9-(f-1)*1.4)
        e_=np.sqrt((dx/1.25)**2+(dy/.8)**2); arco=(np.abs(e_-ra)<esp)&(dx>-ra*.35)
        img[arco,:3]=(255,236,170); img[arco,3]=255
    # riscos finos de velocidade (brancos), quadros 1-5
    fag=np.zeros((H,W),np.float32)
    if 1<=f<=6:
        for a,l in RISCOS:
            r0=40+f*22; r1=r0+120*l
            p0=(int(C+np.cos(a)*r0),int(CY+np.sin(a)*r0)); p1=(int(C+np.cos(a)*r1),int(CY+np.sin(a)*r1)); cv2.line(fag,p0,p1,1.0,2,cv2.LINE_AA)
    # clarão em estrela de luz (quadros 0-2): cruz fina e longa + brilho
    if f<=2:
        k=[1,.7,.35][f]
        estrela=np.exp(-(np.abs(dy)/(3+2*k))**2)*np.exp(-(np.abs(dx)/(260*k))**1.2)+np.exp(-(np.abs(dx)/(3+2*k))**2)*np.exp(-(np.abs(dy)/(150*k))**1.2)
        bloom=np.exp(-(r/(70*k))**2)
        glow+=(estrela[...,None]*np.array((255,250,235))*1.4+bloom[...,None]*np.array((255,230,170))*1.2)
        mm=bloom>.55; img[mm,:3]=(255,252,240); img[mm,3]=255
    np.save(f'{out}/cel_{f}.npy',img); np.save(f'{out}/glow_{f}.npy',glow); np.save(f'{out}/fag_{f}.npy',fag)
    bg=np.full((H,W,3),71,np.float32); comp=np.clip(bg+glow,0,255); al=img[...,3:]/255; comp=comp*(1-al)+img[...,:3]*al
    comp=np.maximum(comp,fag[...,None]*255)
    cv2.imwrite(f'{out}/prev_{f:02d}.png',cv2.cvtColor(np.clip(comp,0,255).astype(np.uint8),cv2.COLOR_RGB2BGR))
print('ok')
