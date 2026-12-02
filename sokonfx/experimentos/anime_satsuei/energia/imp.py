# Acerto de energia (skill vfx-anime-pro, seção 5): evento em 24 q/s.
# q0-1 clarão (forma branca irregular), q1-6 estrela de espinhos desenhados (hierarquia 1ários/2ários, largura em distância real,
# crescem easeOutExpo e erodem pela ponta), anel fino que quebra em arcos, núcleo que se parte em tufos de 2 tons que encolhem,
# faíscas-agulha de 1 a 2 quadros. Tons: mesmo campo -> anel escuro/azul/ciano/claro/branco.
import numpy as np, cv2, os, sys
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
SS=2; W=H=440; C=W/2
yy,xx=np.mgrid[0:H*SS,0:W*SS].astype(np.float32)/SS
dx,dy=xx-C,yy-C; r=np.sqrt(dx*dx+dy*dy)+1e-3; a=np.arctan2(dy,dx)
rng=np.random.default_rng(7)
PAL=[(35,110,255),(30,95,250),(70,205,255),(190,248,255),(255,255,255)]
LIM=[0.0,.07,.22,.42,.62]
def ruido(esc,seed):
    q=np.random.default_rng(seed).random((H//esc+3,W//esc+3)).astype(np.float32)
    return cv2.resize(q,(W*SS+3*esc*SS,H*SS+3*esc*SS),interpolation=cv2.INTER_CUBIC)[:H*SS,:W*SS]
N1=ruido(18,3)
# espinhos: (ângulo, comprimento máx, meia-largura base); 1ários longos para trás/cima (direção do golpe: da esquerda)
ESP=[]
for k,(an,L,w) in enumerate([(0.15,210,30),(-0.75,180,26),(0.95,165,25),(-1.9,120,20),(2.2,115,19),(2.9,95,16),(-2.6,105,17),(-0.25,60,15),(0.55,140,14),(1.55,45,15),(-1.3,70,16),(3.3,40,13),(1.95,95,11),(-3.0,35,10),(0.35,90,12),(-0.5,100,13)]):
    ESP.append((an+rng.normal(0,.05),L*rng.uniform(.85,1.1),w))
RISCOS=[(0.0,215,22,-30),(0.30,165,15,-30),(-0.27,180,16,-30),(0.62,120,12,-30),(-0.58,135,13,-30),(0.95,80,10,-30),(-1.0,90,10,-30),(0.14,110,8,-30),(-0.44,70,8,-30)]   # ângulo, comprimento, meia-largura, avanço
def riscos(prog,ero):
    v=np.full_like(r,-1)
    for an,L,w,av in RISCOS:
        Lk=L*prog
        if Lk<5: continue
        ux,uy=np.cos(an),np.sin(an); cx=C+ux*av; cy=C+uy*av
        al=(xx-cx)*ux+(yy-cy)*uy; pe=-(xx-cx)*uy+(yy-cy)*ux
        s_=al/Lk; perfil=np.where(s_>0,np.clip(1-s_,0,1)**0.85,np.sqrt(np.clip(1-(s_/0.12)**2,0,1)))*(1-.6*ero)   # base grossa atrás, agulha na frente   # lente: pontas nas duas extremidades
        lim=Lk*(1-ero)
        q=np.abs(pe)/np.maximum(1.0*w*perfil,1e-3)
        vv=np.where((al<lim)&(al>-Lk*.12),0.85*perfil-np.clip(q-1,0,9)-0.25*q,-1)
        v=np.maximum(v,vv)
    return v
def espinhos(prog,ero):
    v=np.full_like(r,-1)
    for an,L,w in ESP:
        Lk=L*prog
        if Lk<5: continue
        da=(a-an+np.pi)%(2*np.pi)-np.pi
        u=np.clip(r/Lk,0,1)
        meia=1.3*w*(1-u)**1.2*(1-u**8)*(1-0.6*ero)
        q=np.abs(da)*r/np.maximum(meia,1e-3)
        lim=Lk*(1-ero)                              # erode pela ponta
        vv=np.where((r<lim)&(np.abs(da)<1.0),(1-u)*0.75-np.clip(q-1,0,9)-0.2*q,-1)
        v=np.maximum(v,vv)
    return v
EASE=lambda x:1-2**(-10*x)
TUF=[(rng.normal(0,.7) if i<7 else rng.uniform(2.2,4.1),rng.uniform(30,60),rng.uniform(14,26)) for i in range(10)]
for f in range(19):
    campo=np.full_like(r,-1.0)
    flash=f<=1
    if f<=1: campo=np.maximum(campo,riscos(0.8+0.2*f,0)+0.05)
    if 2<=f<=8:                                         # espinhos: crescem até q3, seguram, erodem q5-8
        prog=EASE(min(1,(f+1)/4)); ero=np.clip((f-4)/4.5,0,1)
        campo=np.maximum(campo,riscos(prog,ero)); pass
    if f<=5:                                         # núcleo/clarão
        Rn=[50,62,66,58,46,34][f]
        n=1-r/(Rn*(1+0.18*(N1-.5)*2))
        campo=np.maximum(campo,n)
    if 4<=f<=13:                                     # núcleo se parte em lascas que voam, esticam e encolhem
        t=(f-4)/9
        for an,d0,rad in TUF:
            dist=d0+170*t**.6
            cx=C+np.cos(an)*dist; cy=C+np.sin(an)*dist
            rr=rad*(1-t)**1.2*.8
            if rr<1.5: continue
            ux,uy=np.cos(an),np.sin(an)
            al=(xx-cx)*ux+(yy-cy)*uy; pe=-(xx-cx)*uy+(yy-cy)*ux
            Lr=rr*(2.2+3*t)                              # estica na direção do voo
            wv=rr*np.clip(1-np.clip(-al,0,None)/Lr,0,1)**.8*np.where(al>0,np.sqrt(np.clip(1-(al/rr)**2,0,1)),1)
            v=np.where((al>-Lr)&(al<rr),0.45*(1-np.abs(pe)/np.maximum(wv,1e-3)),-1)
            v=v+np.where((pe*.7-al*.3)/rr>0.1,0.12,0)    # 2 tons: luz de um lado (degrau)
            campo=np.maximum(campo,v)
    campo=campo+0.04*(N1-.5)
    img=np.zeros((H*SS,W*SS,4),np.float32)
    for c,l in zip(PAL,LIM):
        m=campo>l
        img[m,:3]=c; img[m,3]=255
    if False:                                        # clarão: tudo vira branco com aro ciano
        m=campo>LIM[1]; img[m,:3]=(255,255,255); m2=(campo>0)&(campo<=LIM[1]); img[m2,:3]=(120,220,255)
    if 1<=f<=7:
        for j,(atraso,esc) in enumerate([(0,1.0),(1,.7)]):
            t=(f-1-atraso)/5
            if t<0 or t>1: continue
            Ra=(40+150*EASE(t))*esc; cxr=C-50*esc
            rr_=np.sqrt((xx-cxr)**2+((yy-C)*1.25)**2); aa=np.arctan2(yy-C,xx-cxr)
            span=1.15
            perf=np.clip(1-(aa/span)**2,0,1)
            larg=(9*(1-t)+1.5)*perf*esc
            m=(np.abs(rr_-Ra)<larg)&(np.abs(aa)<span)
            img[m,:3]=(200,245,255) if j==0 else (90,200,255); img[m,3]=255
    rs=np.random.default_rng(900+f); lay=np.zeros((H*SS,W*SS),np.uint8)
    if 1<=f<=10:                                     # faíscas-agulha (vivem 1 desenho, as grandes seguem o fluxo)
        for _ in range(int(22*(1-f/12))):
            an=rs.normal(0,.55); d0=rs.uniform(40,110)+f*18; L=rs.uniform(14,40)*(1-f/12)
            p0=(C+np.cos(an)*d0,C+np.sin(an)*d0); p1=(C+np.cos(an)*(d0+L),C+np.sin(an)*(d0+L))
            cv2.line(lay,(int(p0[0]*SS),int(p0[1]*SS)),(int(p1[0]*SS),int(p1[1]*SS)),255,int(2.5*SS),cv2.LINE_AA)
    m=(lay>100)&(img[...,3]==0); img[m,:3]=(220,250,255); img[m,3]=255
    img=cv2.resize(img,(W,H),interpolation=cv2.INTER_AREA)
    quente=(img[...,3]>0)*(img[...,:3].mean(-1)>150).astype(np.float32); corpo=(img[...,3]>0).astype(np.float32)
    glow=np.zeros((H,W,3),np.float32); k=1.2 if f<=2 else max(.35,.95-f*.06)
    for src,rad,w,cor in [(quente,4,.8,(220,250,255)),(corpo,14,.75,(60,170,255)),(corpo,60,.42,(70,110,255))]:
        glow+=cv2.GaussianBlur(src,(0,0),rad)[...,None]*w*k*np.array(cor,np.float32)
    np.save(f'{out}/cel_{f}.npy',img); np.save(f'{out}/glow_{f}.npy',glow)
    bg=np.full((H,W,3),60,np.float32); comp=np.clip(bg+glow,0,255); al=img[...,3:]/255; comp=comp*(1-al)+img[...,:3]*al
    cv2.imwrite(f'{out}/prev_{f:02d}.png',cv2.cvtColor(comp.astype(np.uint8),cv2.COLOR_RGB2BGR))
print('ok')
