# Energia na gramática da LUZ (o que os quadros profissionais nota 8-9 têm em comum):
# núcleo branco pequeno e redondo + aro ciano fino; auréola de espinhos miúdos (mais densa atrás); raios de luz retos e finos
# atravessando o núcleo (agulha nas duas pontas); relâmpagos grandes com miolo branco e aro ciano; brilho forte (bloom em 3 passadas).
# modo 'bola' (voo, 6 desenhos) e modo 'acerto' (19 quadros a 24 q/s). Saída: cel RGBA + glow.
import numpy as np, cv2, os, sys
modo,out=sys.argv[1],sys.argv[2]; os.makedirs(out,exist_ok=True)
SS=2
BR,CL,CI,AZ=(255,255,255),(200,250,255),(80,210,255),(40,120,255)
def desenha(W,H,CX,CY,R,raios,espinhos,relampagos,anel,lascas,seed,atras_bias,crescentes=(),cunhas=(),quentes=(),disco=None,blocos=(),fumaca=()):
    rs=np.random.default_rng(seed)
    yy,xx=np.mgrid[0:H*SS,0:W*SS].astype(np.float32)/SS
    dx,dy=xx-CX,yy-CY; r=np.sqrt(dx*dx+dy*dy)+1e-3; a=np.arctan2(dy,dx)
    img=np.zeros((H*SS,W*SS,4),np.float32)
    def pinta(m,c): img[m,:3]=c; img[m,3]=255
    # auréola de espinhos miúdos (cel ciano com ponta clara), sob o núcleo
    for _ in range(espinhos):
        an=rs.normal(np.pi,1.1) if rs.random()<atras_bias else rs.uniform(-np.pi,np.pi)
        L=R*(rs.uniform(1.3,2.2) if rs.random()<.2 else rs.uniform(.3,.9))*(1.6 if abs(((an-np.pi+np.pi)%(2*np.pi))-np.pi)<.9 else 1.0)
        w=R*rs.uniform(.10,.2)
        da=(a-an+np.pi)%(2*np.pi)-np.pi; u=np.clip((r-R*.8)/L,0,1)
        dist=np.abs(da)*r; m=(r>R*.5)&(r<R*.8+L)&(dist<w*(1-u)**1.2)&(np.abs(da)<1)
        pinta(m,AZ); pinta(m&(dist<w*.45*(1-u)**1.2),CI)
    fum_m=np.zeros((H*SS,W*SS),np.float32)
    for fx,fy,fr,ero,sd in fumaca:                         # fumaça sólida em 2 tons chapados, borda em bolhas, some por erosão
        q=np.arctan2(yy-fy,xx-fx); dd=np.sqrt((xx-fx)**2+(yy-fy)**2)
        borda=fr*(1+.13*np.sin(q*3+sd)+.09*np.sin(q*7+sd*1.7)+.06*np.sin(q*13-sd)); ruido=np.sin(xx*.09+sd)*np.sin(yy*.11-sd)+np.sin((xx+yy)*.05+sd*3)
        m=(dd<borda)&(ruido>-2+3.6*ero); pinta(m,(70,95,160)); pinta(m&((yy-fy+fr*.25)<-(xx-fx)*.35),(130,160,215)); fum_m[m]=1
    if disco:                                              # domo: círculo chapado azul com aro claro, borda serrilhada
        Rd,esp,furo=disco; rd=r/(Rd*(1+.06*np.sin(a*6+seed)+.04*np.sin(a*11-seed)+.05*furo*np.sin(a*17+seed*3)))
        racha=(np.sin(a*5+seed)+.6*np.sin(a*9-seed*2))>(2.4-3.4*furo) if furo>0 else np.ones_like(rd,bool)
        m=(rd<1)&(rd>furo)&racha; pinta(m,AZ); pinta(m&(rd>1-esp),CL); pinta(m&(rd<.55),CI)
    if blocos:                                             # lascas angulares de 3-4 pontas (polígonos), miolo claro
        lb=np.zeros((H*SS,W*SS),np.uint8); lc=np.zeros_like(lb)
        for bx,by,br,rot,cor in blocos:
            n=3+int(rot*10)%2; angs=rot+np.arange(n)*2*np.pi/n+np.sin(np.arange(n)*1.7+rot)*.4
            rad=br*(0.7+0.5*np.abs(np.sin(np.arange(n)*2.3+rot))); rad[0]*=1.6
            P=np.stack([bx+np.cos(angs)*rad,by+np.sin(angs)*rad],-1)
            cv2.fillPoly(lb,[(P*SS).astype(np.int32)],255,cv2.LINE_AA)
            cv2.fillPoly(lc,[((P-[bx,by])*.4+[bx,by])*SS][0:1] and [(((P-[bx,by])*.4+[bx,by])*SS).astype(np.int32)],255,cv2.LINE_AA)
        pinta(lb>128,AZ); pinta(lc>128,CL)
    for an,L,w in cunhas:                                  # cunhas chapadas: azul saturado, ciano dentro, fio claro no eixo
        ux,uy=np.cos(an),np.sin(an); al=dx*ux+dy*uy; pe=np.abs(-dx*uy+dy*ux); s_=np.clip(al/L,0,1)
        m=(al>-w*.3)&(al<L)&(pe<w*(1-s_)**0.9); pinta(m,AZ); pinta(m&(pe<w*.5*(1-s_)**1.3)&(al<L*.8),CI); pinta(m&(pe<w*.15*(1-s_))&(al<L*.6),CL)
    for (Ra,larg,ab,cor1,cor2,off) in crescentes:
        cxr=CX-off; rr_=np.sqrt((xx-cxr)**2+((yy-CY)*1.15)**2); aa=np.arctan2(yy-CY,xx-cxr)
        perf=np.clip(1-(aa/ab)**2,0,1)**.7; wv=larg*perf
        m=(rr_>Ra-wv)&(rr_<Ra+wv*.35)&(np.abs(aa)<ab)
        pinta(m,cor1); pinta(m&(rr_>Ra-wv*.25),cor2)
    # núcleo: branco redondo com fervura mínima + aro claro + aro ciano finos
    rr=r/(R*(1+.025*np.sin(a*9+seed)+.02*np.sin(a*4-seed)))
    pinta(rr<(1.30+.05*np.sin(a*5+seed*2)),AZ); pinta(rr<(1.16+.04*np.sin(a*7-seed)),CI); pinta(rr<(0.98+.05*np.sin(a*3+seed*.7)),CL)
    ph=seed*.9; sp=np.clip(np.cos(5*(a-ph)),0,1)**6*(0.7+0.3*np.sin(a*2+seed))
    pinta(rr<(0.50+0.30*sp),BR)
    for j in range(2):
        th=seed*1.3+j*np.pi; ang=(a-th+np.pi)%(2*np.pi)-np.pi
        pinta((np.abs(rr-0.8)<0.055*(1-np.abs(ang)/1.2))&(np.abs(ang)<1.2),BR)
    # raios de luz retos e finos atravessando o núcleo
    for an,L,w in raios:
        ux,uy=np.cos(an),np.sin(an); al=dx*ux+dy*uy; pe=np.abs(-dx*uy+dy*ux)
        s=np.clip(np.abs(al)/L,0,1); wid=w*(1-s)**1.6
        fora=rr>=1.0; pinta((np.abs(al)<L)&(pe<wid+.8)&fora,CI); pinta((np.abs(al)<L*.8)&(pe<wid*.55)&fora,BR)
    # relâmpagos: miolo branco 2 px, aro ciano 5 px, com galho
    lay=np.zeros((H*SS,W*SS),np.uint8); lay2=np.zeros_like(lay)
    for k in range(relampagos):
        an=rs.uniform(-np.pi,np.pi); p=np.array([CX+np.cos(an)*R*.8,CY+np.sin(an)*R*.8]); pts=[p.copy()]; d=an
        for q in range(7):
            d+=rs.uniform(-.9,.9); p=p+np.array([np.cos(d),np.sin(d)])*R*rs.uniform(.35,.7); pts.append(p.copy())
            if q==3:
                b=p.copy(); bp=[b.copy()]; bd=d+rs.choice([-1,1])*rs.uniform(.6,1.2)
                for _ in range(3): bd+=rs.uniform(-.8,.8); b=b+np.array([np.cos(bd),np.sin(bd)])*R*rs.uniform(.3,.5); bp.append(b.copy())
                cv2.polylines(lay2,[(np.array(bp)*SS).astype(np.int32)],False,255,int(3*SS),cv2.LINE_AA); cv2.polylines(lay,[(np.array(bp)*SS).astype(np.int32)],False,255,int(1.2*SS),cv2.LINE_AA)
        P=(np.array(pts)*SS).astype(np.int32)
        wb=(8,3.2) if k==0 else (4,1.4); cv2.polylines(lay2,[P],False,255,int(wb[0]*SS),cv2.LINE_AA); cv2.polylines(lay,[P],False,255,int(wb[1]*SS),cv2.LINE_AA)
    pinta((lay2>128)&(img[...,3]==0),CI); pinta(lay>128,BR)
    if anel:                                                   # anel de choque fino, afinando, quebrado
        Ra,larg,t=anel
        wv=larg*(0.3+0.7*(0.5+0.5*np.cos(a-0.4))**2); brk=np.sin(a*4+1.)+np.sin(a*7-.3)>(-1.6+3*t)
        pinta((np.abs(r-Ra)<wv)&brk,CL)
    for an,d0,L,w in lascas:                                  # agulhas de luz voando
        ux,uy=np.cos(an),np.sin(an); al=dx*ux+dy*uy-d0; pe=np.abs(-dx*uy+dy*ux)
        s=np.clip(-al/L,0,1); m=(al<0)&(al>-L)&(pe<w*(1-s)); pinta(m,CI); pinta(m&(pe<w*.4*(1-s)),BR)
    for an,d0,L,w in quentes:
        ux,uy=np.cos(an),np.sin(an); al=dx*ux+dy*uy-d0; pe=np.abs(-dx*uy+dy*ux)
        s_=np.clip(-al/L,0,1); m=(al<0)&(al>-L)&(pe<w*(1-s_)); pinta(m,(255,190,80)); pinta(m&(pe<w*.4*(1-s_)),(255,245,200))
    fum_m[img[...,3]>0]*=(np.abs(img[...,:3]-[70,95,160]).sum(-1)<5)[img[...,3]>0]|(np.abs(img[...,:3]-[130,160,215]).sum(-1)<5)[img[...,3]>0]
    img=cv2.resize(img,(W,H),interpolation=cv2.INTER_AREA); fum_m=cv2.resize(fum_m,(W,H),interpolation=cv2.INTER_AREA)
    quente=(img[...,3]>0)*(img[...,:3].mean(-1)>200).astype(np.float32); corpo=(img[...,3]>0).astype(np.float32)*(1-fum_m)
    nucleo=np.zeros((H,W),np.float32); cv2.circle(nucleo,(int(CX),int(CY)),int(R*1.1),1.0,-1)
    glow=np.zeros((H,W,3),np.float32)
    for src,rad,k,cor in [(quente,3,.9,(220,250,255)),(corpo,10,.8,(70,190,255)),(nucleo,R*1.2,.7,(90,200,255)),(corpo,45,.45,(60,110,255))]:
        glow+=cv2.GaussianBlur(src,(0,0),rad)[...,None]*k*np.array(cor,np.float32)
    return img,glow
def salva(img,glow,f,tag=''):
    np.save(f'{out}/cel_{f}.npy',img); np.save(f'{out}/glow_{f}.npy',glow)
    H,W=img.shape[:2];bg=np.full((H,W,3),55,np.float32); comp=255-(255-bg)*(1-np.clip(glow,0,255)/255); al=img[...,3:]/255; comp=comp*(1-al)+img[...,:3]*al
    cv2.imwrite(f'{out}/prev_{f:02d}.png',cv2.cvtColor(np.clip(comp,0,255).astype(np.uint8),cv2.COLOR_RGB2BGR))
if modo=='bola':
    W,H,CX,CY,R=420,280,290,140,30
    for f in range(6):
        rs=np.random.default_rng(70+f); base=rs.uniform(0,np.pi)
        raios=[(base,R*4.2,5.0),(base+np.pi/2+rs.normal(0,.2),R*2.6,2.6),(base+rs.uniform(.6,1.0),R*1.8,1.6),(base-rs.uniform(.5,.9),R*1.5,1.3)]
        img,glow=desenha(W,H,CX,CY,R,raios,30,2,None,[],300+f,.7)
        # rastro: riscos de luz finos atrás (secundário)
        for k in range(6):
            y=CY+rs.normal(0,R*.5); x0=CX-R*rs.uniform(1.6,2.4); L=rs.uniform(40,110)
            cv2.line(img,(int(x0),int(y)),(int(x0-L),int(y)),(80,190,255,170),1,cv2.LINE_AA)
        salva(img,glow,f)
elif modo=='boca':
    W=H=440; C=220; EASE=lambda x:1-2**(-10*x)
    BC=[(0.0,1.0,46),(0.25,.72,28),(-0.22,.78,30),(0.55,.48,17),(-0.6,.45,15)]
    for f in range(7):
        p=EASE(min(1,(f+1)/2)); fade=max(0,1-f/6)
        cun=[(an,170*L*p*(1+.15*f),w*fade) for an,L,w in BC]
        raios=[(0.0,190*p,4*fade),(0.12,120*p,2*fade),(-0.1,130*p,2*fade)] if f<=4 else []
        R=[16,22,12,5,0,0,0][f]
        img,glow=desenha(W,H,C,C,max(R,1e-3),raios,int(14*fade),1 if f<=2 else 0,None,[],900+f,.0,(),cun,())
        glow*=1.2 if f<=1 else max(.3,1-f*.12)
        salva(img,glow,f)
else:
    W=H=440; C=220; EASE=lambda x:1-2**(-10*x); rs=np.random.default_rng(5)
    RA=[(0.0,1.05,7.0),(0.32,.75,4.2),(-0.28,.85,5.0),(0.8,.5,2.4),(-0.95,.45,2.2),(2.9,.28,1.6),(0.12,.6,2.0)]   # raios: ângulo, compr. relativo, largura
    LAS=[(rs.normal(0,.6),rs.uniform(10,40),rs.uniform(18,40),rs.uniform(3,5)) for _ in range(16)]
    BLO=[]
    for sz_,vel_,vida_,n_ in [((22,34),(90,140),10,5),((10,16),(150,220),7,9),((3,6),(230,320),5,14)]:   # 3 tamanhos, 3 velocidades, 3 vidas
        for k in range(n_): BLO.append((rs.uniform(-np.pi,np.pi) if k%3 else rs.normal(0,.6),rs.uniform(130,165),rs.uniform(*sz_),rs.uniform(0,6),rs.uniform(*vel_),vida_+rs.integers(-1,2)))
    FUM=[(an,rs.uniform(150,180),rs.uniform(26,36),rs.uniform(0,6)) for an in np.linspace(-np.pi,np.pi,7)[:-1]+rs.normal(0,.3,6)]   # longe do centro: em volta do adversário, não em cima
    QU=[(rs.normal(0,.5),rs.uniform(10,30),rs.uniform(12,26),rs.uniform(2.2,3.2)) for _ in range(5)]
    for f in range(19):
        t=f/18
        R=[30,34,16,6,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0][f]          # o miolo some em 3 quadros: o acerto vira estouro, não bola
        if f<=8:
            p=EASE(min(1,(f+1)/3))*(1-np.clip((f-4)/5,0,1)*.7)
            raios=[(an,R*0+190*L*p,w*(1-np.clip((f-3)/6,0,1)*.6)) for an,L,w in RA]
        else: raios=[]
        esp=int(40*(1-t)) if f<=10 else 0
        anel=((70+230*EASE((f-1)/6)),15*(1-(f-1)/6)+2,(f-1)/6) if 1<=f<=7 else None   # anel grosso que afina
        las=[(an,d0+260*EASE(t*1.4),L*(1-t),w*(1-t*.8)) for an,d0,L,w in LAS] if 2<=f<=13 else []
        cres=[]
        if 1<=f<=9:
            t2=(f-1)/7; cres.append((60+170*EASE(t2*1.3),44*(1-t2)+5,1.25-.3*t2,(40,120,255),(110,215,255),40))
            if f>=2: t3=(f-2)/7; cres.append((45+125*EASE(t3*1.3),30*(1-t3)+3,1.05,(40,120,255),(200,250,255),20))
        CU=[(0.0,1.0,48),(0.42,.66,30),(-0.36,.74,34),(1.0,.42,20),(-1.1,.38,18),(2.7,.26,14),(-2.6,.2,12)]
        cun=[(an,(200+60*max(0,f-1))*L*EASE(min(1,(f+1)/2)),w*max(0,1-f/6)) for an,L,w in CU] if f<=5 else []
        qu=[(an,d0+200*EASE(t*1.6),L*(1-t*.9),w) for an,d0,L,w in QU] if 2<=f<=9 else []
        dis=((95,155,180,190)[f-1],.13,(0,.4,.72,.9)[f-1]) if 1<=f<=4 else None   # estoura grande e abre já no 2º desenho
        blo=[]
        if 3<=f<=15:
            for an,d0,sz,rot,vel,vida in BLO:
                u=EASE(min(1,(f-3)/vida)); d=d0+vel*u; sz2=sz*max(0,1-(f-3)/vida)**1.1
                if sz2>1.2: blo.append((C+np.cos(an)*d,C+np.sin(an)*d,sz2,rot+f*.25*(30/sz),AZ if sz>14 else (CI if sz>6 else CL)))
        fum=[]
        if 4<=f<=15:
            for an,d0,fr,sd in FUM:
                t4=(f-4)/11; fum.append((C+np.cos(an)*(d0+40*EASE(t4)),C+np.sin(an)*(d0+40*EASE(t4))-14*t4,fr*(.6+.6*EASE(t4*1.5)),t4**1.4,sd))
        img,glow=desenha(W,H,C,C,max(R,1e-3),raios,esp,2 if f<=6 else (1 if f<=9 else 0),None,las,800+f,.0,cres,cun,qu,dis,blo,fum)
        if R<=0:
            img[...]=0 if not las else img
        glow*=1.4 if f<=2 else max(.3,1.1-f*.06)
        salva(img,glow,f)
print('ok')
