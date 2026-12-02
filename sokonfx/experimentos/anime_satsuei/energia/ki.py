# Bola de energia "ki" seguindo a skill vfx-anime-pro:
# forma desenhada (ovo + coroa de pontas desenhadas, largura medida em distância real), ruído só na borda (<=0.2),
# 5 tons como limiares do MESMO campo (anel escuro, azul, ciano, claro, branco deslocado para a frente),
# linhas internas de rotação desenhadas, 3 passadas de brilho (núcleo/corpo/halo de outra cor), faíscas de raio sem cruzar.
# 6 desenhos únicos; cada ponta muda de lado a cada desenho. Saída: cel RGBA + glow por desenho.
import numpy as np, cv2, os, sys
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
SS=2; W,H=420,280; CX,CY=290,140                      # frente para a direita
yy,xx=np.mgrid[0:H*SS,0:W*SS].astype(np.float32)/SS
def h(*a): return (np.sin(np.dot(a,[12.9898,78.233,37.719][:len(a)]))*43758.5453)%1
def ruido(esc,seed):
    r=np.random.default_rng(seed).random((H//esc+3,W//esc+3)).astype(np.float32)
    return cv2.resize(r,(W*SS+3*esc*SS,H*SS+3*esc*SS),interpolation=cv2.INTER_CUBIC)[:H*SS,:W*SS]
PAL=[(35,110,255),(30,95,250),(70,205,255),(190,248,255),(255,255,255)]
LIM=[0.0,.06,.22,.44,.66]
R=52
NF=6
for f in range(NF):
    N1=ruido(20,10+f); N2=ruido(7,40+f)
    dx=xx-CX; dy=yy-CY
    # ovo: alongado para trás, redondo na frente
    ex=np.where(dx<0,dx/1.45,dx/1.0)
    d=np.sqrt(ex**2+dy**2)
    campo=1-d/R
    # coroa de pontas: N pontas em volta, mais longas atrás; lado alterna a cada desenho
    a=np.arctan2(dy,-dx)                                   # 0 = para trás
    r=np.sqrt(dx**2+dy**2)
    pontas=np.full_like(campo,-1)
    ANG=[-1.75,-1.25,-.8,-.4,0,.42,.85,1.3,1.8]
    for k,a0 in enumerate(ANG):
        a0=a0+0.12*(h(k,f*3.1)-.5)
        atras=np.cos(a0)
        L=R*(1.1+(3.2*atras**2.5 if atras>0 else 0)+0.3)*(0.5+0.7*h(k,f*7.3))
        da=(a-a0+np.pi)%(2*np.pi)-np.pi
        u=np.clip((r-R*.6)/(L-R*.6),0,1)
        lado=(1 if (k+f)%2 else -1)*(0.10+0.25*h(k,f+3))     # cada língua troca de lado a cada desenho (S -> C)
        da=da-lado*np.sin(u*np.pi*(1.0+0.6*h(k,5)))*u          # curva na linha da língua
        meiaL=R*.30*(1-u)**1.3*(0.75+0.5*h(k,f+9))*(1-u**8)
        dist=np.abs(da)*r
        q=dist/np.maximum(meiaL,1e-3)
        v=np.where((r<L)&(np.abs(da)<1.2),(1-u)*0.62-np.clip(q-1,0,9)-0.15*q,-1)
        pontas=np.maximum(pontas,v)
    campo=np.maximum(campo,pontas)
    campo=campo+0.10*(N1-.5)*np.clip(r/R,0,1.5)+0.03*(N2-.5)   # ruído só mexe na borda
    campo=cv2.GaussianBlur(campo,(0,0),.6*SS)
    frente=np.clip(dx/R,-1,1)                               # o claro mora na frente
    claro=campo+0.16*frente-0.10*np.clip(dy/R,-1,1)
    img=np.zeros((H*SS,W*SS,4),np.float32)
    for i,(c,l) in enumerate(zip(PAL,LIM)):
        mm=(campo>l) if i<1 else (claro>l)
        mm&=campo>0
        img[mm,:3]=c; img[mm,3]=255
    # linhas internas de rotação: 2 crescentes desenhados, giram por desenho (não gira o sprite)
    for j in range(2):
        th=f*1.05+j*np.pi
        ang=np.arctan2(dy,dx)-th; ang=(ang+np.pi)%(2*np.pi)-np.pi
        rr=R*(.55+.08*j)
        arc=(np.abs(np.sqrt(ex**2+dy**2)-rr)<(2.6*(1-np.abs(ang)/1.3)))&(np.abs(ang)<1.3)&(campo>LIM[2])
        img[arc,:3]=(235,252,255)
    # faíscas de raio: 2 por desenho, curtas, em zigue-zague, vivem 1 desenho
    rs=np.random.default_rng(500+f)
    fa=np.zeros((H*SS,W*SS),np.uint8)
    fb=np.zeros((H*SS,W*SS),np.uint8)
    for _ in range(3):
        an=rs.uniform(-2.6,2.6)+np.pi; p=np.array([CX+np.cos(an)*R*.9,CY+np.sin(an)*R*.9])
        pts=[p.copy()]; dirn=an
        for q in range(6):
            dirn+=rs.uniform(-1.0,1.0)*.8+(0.35 if rs.random()<.5 else -.35)
            p=p+np.array([np.cos(dirn),np.sin(dirn)])*rs.uniform(9,22)*(1-q/9); pts.append(p.copy())
        P=(np.array(pts)*SS).astype(np.int32)
        cv2.polylines(fb,[P],False,255,int(5*SS),cv2.LINE_AA); cv2.polylines(fa,[P],False,255,int(1.8*SS),cv2.LINE_AA)
    mb=(fb>128)&(fa<=128)&(img[...,3]==0); img[mb,:3]=(60,170,255); img[mb,3]=255
    fm=fa>128
    img[fm,:3]=(225,250,255); img[fm,3]=255
    # rastro de velocidade: riscos atrás (secundário: valor mais baixo)
    for _ in range(7):
        y0=CY+rs.normal(0,R*.45); x0=CX-R*rs.uniform(1.4,2.6); L=rs.uniform(25,70)
        cv2.line(fa,(int(x0*SS),int(y0*SS)),(int((x0-L)*SS),int(y0*SS)),128,int(1.6*SS),cv2.LINE_AA)
    rm=(fa>60)&(fa<200)&(img[...,3]==0)
    img[rm,:3]=(90,160,255); img[rm,3]=200
    img=cv2.resize(img,(W,H),interpolation=cv2.INTER_AREA)
    # brilho em 3 passadas (L = largura do quadro do jogo ~1200): núcleo 5px, corpo 18px, halo 120px de outra cor
    quente=(img[...,3]>0).astype(np.float32)*(img[...,:3].mean(-1)>150)
    corpo=(img[...,3]>0).astype(np.float32)
    glow=np.zeros((H,W,3),np.float32)
    for src,rad,k,cor in [(quente,4,.8,(220,250,255)),(corpo,14,.75,(60,170,255)),(corpo,55,.42,(70,110,255))]:
        glow+=cv2.GaussianBlur(src,(0,0),rad)[...,None]*k*np.array(cor,np.float32)
    np.save(f'{out}/cel_{f}.npy',img); np.save(f'{out}/glow_{f}.npy',glow)
    bg=np.full((H,W,3),60,np.float32); comp=np.clip(bg+glow,0,255); al=img[...,3:]/255; comp=comp*(1-al)+img[...,:3]*al
    cv2.imwrite(f'{out}/prev_{f}.png',cv2.cvtColor(comp.astype(np.uint8),cv2.COLOR_RGB2BGR))
print('ok')
