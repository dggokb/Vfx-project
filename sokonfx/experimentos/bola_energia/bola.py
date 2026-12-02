# Nossa bola de energia, do esqueleto comum das referências do dono (não copia nenhum jogo):
# 1 massa compacta 2:1, frente clara / trás escura que se desfaz, cauda de fios para a mão, giro por dentro,
# borda quebrada, anel tracejado na mão no lançamento, pouco brilho. Cores em faixas de cel (anime, não toon).
# Desenho a cada 4 ticks de 60 q/s (~15 desenhos/s). Uso: python3 bola2.py <saida>
import numpy as np, cv2, os, sys
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
W,H=640,300; CY=150; SS=3; MAO=70; ALVO=520
D=(150,40,46); M=(255,138,64); C=(255,228,168); B=(255,255,250)   # BGR: azul escuro/violeta, azul, ciano, branco
def P(pts): return np.round(np.asarray(pts)*SS).astype(np.int32)
def Z(): return np.zeros((H*SS,W*SS),np.uint8)
def borda(n,rng,amp,k=9):
    return 1+amp*np.interp(np.linspace(0,1,n),np.linspace(0,1,k),rng.uniform(-1,1,k))
def risco(m,x0,y0,x1,y1,w,v=255):                     # traço afilado nas 2 pontas
    u=np.linspace(0,1,16); xs=x0+(x1-x0)*u; ys=y0+(y1-y0)*u; e=w*np.sin(np.pi*u)+.3
    d=np.array([x1-x0,y1-y0],float); d/=np.linalg.norm(d)+1e-6; n=np.array([-d[1],d[0]])
    pts=np.vstack([np.stack([xs,ys],1)+n*e[:,None],(np.stack([xs,ys],1)-n*e[:,None])[::-1]]); cv2.fillPoly(m,[P(pts)],v,cv2.LINE_AA)
def arco(m,cx,cy,rx,ry,a0,a1,w,v=255):                # arco de elipse afilado nas pontas
    a=np.linspace(a0,a1,40); u=np.linspace(0,1,40); e=w*np.sin(np.pi*u)**.7+.2
    x=cx+np.cos(a)*rx; y=cy+np.sin(a)*ry; nx=np.cos(a); ny=np.sin(a)*rx/max(ry,1); nn=np.hypot(nx,ny); nx/=nn; ny/=nn
    pts=np.vstack([np.stack([x+nx*e,y+ny*e],1),np.stack([x-nx*e,y-ny*e],1)[::-1]]); cv2.fillPoly(m,[P(pts)],v,cv2.LINE_AA)
def ovo(cx,cy,L,Hh,r,amp_tras=0):                     # frente redonda, trás afinando (ovo deitado); r = ruído da borda
    a=np.linspace(-np.pi,np.pi,len(r),endpoint=False); x=np.cos(a); y=np.sin(a); tras=x<0
    rx=np.where(tras,L*.62,L*.38); ry=Hh/2*np.where(tras,1-.35*np.abs(x)**1.5,1)
    rr=r*(1+amp_tras*np.clip(-x,0,1))
    m=Z(); cv2.fillPoly(m,[P(np.stack([cx+x*rx*rr,cy+y*ry*rr],1))],255,cv2.LINE_AA); return m,(a,x,y,rx,ry,rr)
def corpo(cx,cy,L,Hh,rng,fase,dens=1.,giro=True):
    """Camadas da massa: escuro (fora e trás), azul, ciano (frente), branco (miolo da frente) + fios, fendas, gotas, giro."""
    r=borda(240,rng,.07); lay={k:Z() for k in 'DMCBG'}
    mD,(a,x,y,rx,ry,rr)=ovo(cx,cy,L,Hh,r,.10)
    lay['D']|=mD
    lay['M']|=ovo(cx+L*.07,cy,L*.84,Hh*.80,borda(240,rng,.06))[0]
    lay['C']|=ovo(cx+L*.15,cy,L*.62,Hh*.62,borda(240,rng,.05))[0]
    lay['B']|=ovo(cx+L*.21,cy-Hh*.03,L*.40,Hh*.44,borda(240,rng,.05))[0]
    # cauda: fios para trás (para a mão), saindo de dentro da metade de trás; uns com miolo azul
    for k in range(int(9*dens)):
        yy=cy+rng.uniform(-.36,.36)*Hh; x0=cx-L*rng.uniform(.05,.3); Lc=L*rng.uniform(.35,.85)*(1-abs(yy-cy)/Hh)
        w=rng.uniform(1.8,4.2); risco(lay['D'],x0-Lc,yy+rng.normal(0,4)+(yy-cy)*.25,x0,yy,w)
        if rng.random()<.55: risco(lay['M'],x0-Lc*.6,yy,x0+L*.1,yy,w*.55)
    # borda quebrada: gotas/fios curtos na borda, mais para trás e em cima/baixo
    for i in rng.choice(len(a),int(46*dens),replace=False):
        bx,by=cx+x[i]*rx[i]*rr[i],cy+y[i]*ry[i]*rr[i]; an=np.arctan2(y[i]*ry[i],x[i]*rx[i])
        an=an*.5+(np.pi*np.sign(an) if x[i]<0 else 0)*.5+rng.normal(0,.15)
        Lf=min(rng.pareto(2.5)*5+3*(1.7 if x[i]<0 else .8),20); g=rng.uniform(.4,1.3)
        if rng.random()<.25:                            # gota solta, separada da borda
            s=rng.uniform(3,7); risco(lay['D'],bx+np.cos(an)*s,by+np.sin(an)*s,bx+np.cos(an)*(s+Lf*.6),by+np.sin(an)*(s+Lf*.6),g)
        else: risco(lay['D'],bx,by,bx+np.cos(an)*Lf,by+np.sin(an)*Lf,g)
    # trás que se desfaz: fendas no sentido do voo, cortando escuro e azul
    for _ in range(int(7*dens)):
        yy=cy+rng.uniform(-.32,.32)*Hh; x0=cx-L*rng.uniform(.1,.5); l=rng.uniform(12,34); t=Z(); risco(t,x0-l,yy,x0,yy,rng.uniform(.7,1.5))
        for k in 'DM': lay[k][t>127]=0
    # giro por dentro: 2 arcos azuis dentro do ciano/branco, a fase muda a cada desenho (anel girando no eixo do voo)
    if giro:
        gx,gy,grx,gry=cx+L*.12,cy,L*.17,Hh*.30
        for s in (0,np.pi):
            a0=fase+s; arco(lay['G'],gx,gy,grx,gry,a0,a0+2.3,Hh*.06)
        arco(lay['G'],gx-L*.03,gy,grx*1.6,gry*1.45,fase+1.4,fase+2.7,Hh*.035)
    # fronteira entre tons em fios (não ovais concêntricos): ciano e branco puxados para trás em línguas
    for k,x_,sp,n_ in (('C',cx-L*.05,.26,6),('B',cx+L*.06,.18,4)):
        for _ in range(n_):
            yy=cy+rng.uniform(-sp,sp)*Hh; l=L*rng.uniform(.18,.42); risco(lay[k],x_-l,yy+(yy-cy)*.2,x_+L*.12,yy,Hh*rng.uniform(.04,.08))
    return lay
def anel(lay,x,y,ry,n,falha,rng,w=3.0):               # anel tracejado na mão, de lado (elipse fina vertical)
    rx=ry*.22; a=np.linspace(0,2*np.pi,n+1)[:-1]+rng.uniform(0,.5)
    for a0 in a:
        if rng.random()<falha: continue
        arco(lay['C'],x,y,rx,ry,a0,a0+2*np.pi/n*.8,w); arco(lay['D'],x-1,y,rx*1.15,ry*1.06,a0,a0+2*np.pi/n*.45,w*.6)
def junta(lays):
    t={k:Z() for k in 'DMCB'}
    for l in lays:
        for k in t: t[k]=np.maximum(t[k],l[k])
    return t
def desenho(d):
    rng=np.random.default_rng(70+d); fase=d*1.25; lay={k:Z() for k in 'DMCBG'}
    if d==0:                                            # nascimento: casca curva na mão, côncava para a mão, com furos
        aa=np.linspace(-1.25,1.25,90); R=72
        def lente(x_f,x_t,ry,k):                        # casca grossa: arco da frente bojudo, arco de trás raso
            fr=np.stack([MAO+x_f[0]+np.cos(aa)*x_f[1],CY+np.sin(aa)*ry],1); tr=np.stack([MAO+x_t[0]+np.cos(aa)*x_t[1],CY+np.sin(aa)*ry*.97],1)[::-1]
            cv2.fillPoly(lay[k],[P(np.vstack([fr,tr]))],255,cv2.LINE_AA)
        lente((6,58),(14,12),R,'D'); lente((10,48),(17,13),R*.88,'M'); lente((15,36),(20,13),R*.7,'C'); lente((20,24),(22,12),R*.45,'B')
        for _ in range(12):                             # furos na casca
            t_=rng.uniform(-1.15,1.15); hx=MAO+rng.uniform(22,42)*np.cos(t_)+6; hy=CY+np.sin(t_)*R*.85
            for k in 'DMCB': cv2.circle(lay[k],(int(hx*SS),int(hy*SS)),int(rng.uniform(1.5,3.5)*SS),0,-1,cv2.LINE_AA)
        for i in range(30):                             # borda de fios para fora
            t_=rng.uniform(-1.2,1.2); bx=MAO+10+np.cos(t_)*40; by=CY+np.sin(t_)*R; an=t_*1.1
            l=rng.uniform(3,10); risco(lay['D'],bx,by,bx+np.cos(an)*l,by+np.sin(an)*l,rng.uniform(.6,1.3))
        for k in range(5):                              # fios da mão para a casca
            y=CY+rng.uniform(-30,30); risco(lay['M'],MAO-6,y,MAO+24,y*.9+CY*.1,rng.uniform(1,2))
        anel(lay,MAO+8,CY,34,9,.15,rng)
    elif d==1:                                          # bola esticada, ainda presa à mão por fios
        lay=corpo(MAO+95,CY,150,78,rng,fase,1.2)
        for k in range(6): y=CY+rng.uniform(-24,24); risco(lay['M'],MAO-4,y,MAO+50,y+rng.normal(0,2),rng.uniform(1.4,2.6))
        anel(lay,MAO+4,CY,56,11,.25,rng,2.6)
    elif d==2:                                          # pico: maior que no voo (sobra), anel abrindo e quebrando
        lay=corpo(MAO+150,CY,160,92,rng,fase,1.1)
        anel(lay,MAO-2,CY,74,13,.5,rng,1.9)
    elif d<=7:                                          # voo: uma massa 2:1, giro, cauda deslizando
        cx=[0,0,0,300,370,440,505,0][d] if d<7 else 0
        if d==7: cx=0
        lay=corpo(cx,CY+rng.normal(0,1.2),140,72,rng,fase)
    if d==7:                                            # contato: achata contra o alvo, mais alta que larga
        lay=corpo(ALVO+4,CY,70,86,rng,fase,.6,giro=False)
    elif d in (8,9):                                    # estouro: largo, meio oco, franja de fios para fora
        k=d-8; Rx,Ry=[46,62][k],[56,80][k]; r=borda(260,rng,.12,13); a=np.linspace(-np.pi,np.pi,260,endpoint=False)
        bx=ALVO+np.cos(a)*Rx*r; by=CY+np.sin(a)*Ry*r
        cv2.fillPoly(lay['D'],[P(np.stack([bx,by],1))],255,cv2.LINE_AA)
        for i in rng.choice(260,[150,190][k],replace=False):  # franja
            an=a[i]+rng.normal(0,.15); L=min(rng.pareto(2.6)*[7,11][k]+[5,8][k],[18,28][k]); g=rng.uniform(.5,1.5)
            risco(lay['D'],bx[i],by[i],bx[i]+np.cos(an)*L,by[i]+np.sin(an)*L,g)
            if rng.random()<.35: risco(lay['M'],bx[i]-np.cos(an)*4,by[i]-np.sin(an)*4,bx[i]+np.cos(an)*L*.6,by[i]+np.sin(an)*L*.6,g*.6)
        ri=borda(260,rng,.10,11)
        if k==0:                                        # ainda 1 massa: cheia, centro branco
            for kk,f in (('M',.86),('C',.70),('B',.48)):
                cv2.fillPoly(lay[kk],[P(np.stack([ALVO+6+np.cos(a)*Rx*f*ri,CY+np.sin(a)*Ry*f*ri],1))],255,cv2.LINE_AA)
            for s_ in (0,np.pi): arco(lay['G'],ALVO+4,CY,Rx*.32,Ry*.4,fase+s_,fase+s_+2.2,3.5)
            return lay
        rin=.78            # miolo oco: anel claro por dentro, buraco no centro
        cv2.fillPoly(lay['M'],[P(np.stack([ALVO+np.cos(a)*Rx*.86*ri,CY+np.sin(a)*Ry*.86*ri],1))],255,cv2.LINE_AA)
        cv2.fillPoly(lay['C'],[P(np.stack([ALVO+np.cos(a)*Rx*.74*ri,CY+np.sin(a)*Ry*.74*ri],1))],255,cv2.LINE_AA)
        h=Z(); cv2.fillPoly(h,[P(np.stack([ALVO+np.cos(a)*Rx*rin*.82*ri+3,CY+np.sin(a)*Ry*rin*.82*ri],1))],255,cv2.LINE_AA)
        for kk in 'DMC': lay[kk][h>127]=0
        cv2.fillPoly(lay['B'],[P(np.stack([ALVO+np.cos(a)*Rx*.74*ri,CY+np.sin(a)*Ry*.74*ri],1))],255,cv2.LINE_AA); lay['B'][h>127]=0
        lay['B'][lay['C']==0]=0; ce=Z(); cv2.fillPoly(ce,[P(np.stack([ALVO+np.cos(a)*Rx*.66*ri,CY+np.sin(a)*Ry*.66*ri],1))],255,cv2.LINE_AA); lay['B'][ce>127]=0
        cor=Z()                                         # abre nos lados do eixo do golpe: vira 2 respingos (cima e baixo)
        for s_ in (0,np.pi):
            pts=[(ALVO,CY)]+[(ALVO+np.cos(s_+u)*200,CY+np.sin(s_+u)*200) for u in np.linspace(-[.45,.6][k],[.45,.6][k],8)]
            cv2.fillPoly(cor,[P(pts)],255,cv2.LINE_AA)
        for kk in 'DMCB': lay[kk][cor>127]=0
        for _ in range([10,16][k]):                     # fios que saem pelos lados abertos
            s_=rng.choice([0,np.pi])+rng.normal(0,.25); r0=rng.uniform(.3,.8); l=rng.uniform(12,30)
            x0,y0=ALVO+np.cos(s_)*Rx*r0,CY+np.sin(s_)*Ry*r0; risco(lay['M'],x0,y0,x0+np.cos(s_)*l,y0+np.sin(s_)*l,rng.uniform(.8,1.8))
        for _ in range([8,14][k]):                      # restos do giro dentro do oco
            an=rng.uniform(-np.pi,np.pi); rr=rng.uniform(.15,.5)
            arco(lay['M'],ALVO+np.cos(an)*Rx*rr,CY+np.sin(an)*Ry*rr,6,9,an,an+1.5,1.4)
    elif d==10:                                         # estilhaça: traços ao longo dos raios, centro vazio
        for _ in range(70):
            an=rng.uniform(-np.pi,np.pi); rr=1/np.sqrt((np.cos(an)/70)**2+(np.sin(an)/92)**2)*rng.uniform(.35,1.25)
            L=rng.uniform(5,16); x0,y0=ALVO+np.cos(an)*rr,CY+np.sin(an)*rr; k='D' if rng.random()<.6 else 'M'
            risco(lay[k],x0,y0,x0+np.cos(an)*L,y0+np.sin(an)*L,rng.uniform(.8,1.8))
    elif d==11:                                         # poeira
        for _ in range(40):
            an=rng.uniform(-np.pi,np.pi); rr=1/np.sqrt((np.cos(an)/80)**2+(np.sin(an)/100)**2)*rng.uniform(.5,1.5)
            cv2.circle(lay['M'],(int((ALVO+np.cos(an)*rr)*SS),int((CY+np.sin(an)*rr)*SS)),int(rng.uniform(.7,1.6)*SS),255,-1,cv2.LINE_AA)
    return lay
def pinta(lay,fundo):
    img=np.full((H,W,3),fundo,np.float32); al={k:cv2.resize(v,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255 for k,v in lay.items()}
    gl=cv2.GaussianBlur(np.maximum(al['C'],al['B']),(0,0),5)*.30                           # pouco brilho
    img=img*(1-gl[...,None])+np.array(M,np.float32)*gl[...,None]
    for k,c in (('D',D),('M',M),('C',C),('B',B),('G',M)): img=img*(1-al[k][...,None])+np.array(c,np.float32)*al[k][...,None]
    alpha=np.clip(np.maximum.reduce([al[k] for k in 'DMCBG'])+gl,0,1)
    return img.astype(np.uint8),alpha
N=12
for d in range(N+1):
    lay=desenho(d) if d<N else {k:Z() for k in 'DMCBG'}
    for nome,f in (('g',(70,70,70)),('w',(255,255,255))):
        img,a=pinta(lay,f); cv2.imwrite(f'{out}/{nome}{d:02d}.png',img)
    img,a=pinta(lay,(0,0,0)); cv2.imwrite(f'{out}/a{d:02d}.png',np.dstack([img,(a*255).astype(np.uint8)]))
print('ok')
