# Bola de fogo de ANIME pelo método de composição (撮影): forma 2D + tons chapados + brilho.
# 1 base: núcleo redondo + esteira (borrão direcional para trás) -> campo que afina em triângulo
# 2 ondulação: seno grande + ruído pequeno, que correm para trás (a chama escorre)
# 3 borda de ilustração: ruído fino somado ao campo antes do limiar (Rough Edges)
# 4 tons: limiares do MESMO campo -> formas aninhadas (vermelho, laranja, amarelo, branco), corte seco
# 5 composição: brilho em 3 raios somado (queda de luz), fagulhas em "lighten"; tempo em passos (12 desenhos/s)
import numpy as np, cv2, os, sys
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
W,H=768,384; HX,HY=560,192                     # cabeça da bola
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
rng=np.random.default_rng(3)
def ruido(shape,esc,seed):                       # ruído suave por interpolação de grade aleatória (repete)
    r=np.random.default_rng(seed).random((shape[0]//esc+3,shape[1]//esc+3)).astype(np.float32)
    return cv2.resize(r,(shape[1]+3*esc,shape[0]+3*esc),interpolation=cv2.INTER_CUBIC)
R1=ruido((H*2,W*2),48,1); R2=ruido((H*2,W*2),14,2); R3=ruido((H*2,W*2),6,3)
def amostra(R,x,y):
    return cv2.remap(R,(x%(R.shape[1]-60)).astype(np.float32),(y%(R.shape[0]-60)).astype(np.float32),cv2.INTER_LINEAR)
NF=8
LINGUAS=[(0,460,52,0,8),(-.7,250,34,.3,22),(1.1,390,26,.6,10),(-1.9,330,18,.15,30),(1.9,170,24,.8,18),(-.3,180,40,.45,6),(.6,300,16,.9,26),(-2.6,140,12,.55,34)]
PAL=[(150,14,10),(236,52,12),(255,128,24),(255,206,70),(255,250,222)]   # escuro, vermelho, laranja, amarelo, branco
LIM=[.16,.30,.48,.66,.84]
ESC=(80,6,12)
for f in range(NF):
    t=f/NF
    # deslocamento da onda: corre para trás (para a esquerda), maior quanto mais atrás
    atras=np.clip((HX-xx)/430,0,1)
    fase=2*np.pi*t
    dy=(18*(amostra(R1,xx+t*230,yy*1.0)-.5))*atras**1.2
    dx=14*(amostra(R2,xx+t*300,yy)-.5)*atras
    X=xx+dx; Y=yy+dy
    # campo base: núcleo redondo + LÍNGUAS (fitas que afinam até a ponta, cada uma na sua curva ondulada)
    ang=np.arctan2(Y-HY,X-HX)
    rr=56*(1+0.16*(amostra(R2,np.cos(ang)*90+300+t*160,np.sin(ang)*90+300)-.5)*2)   # raio irregular, que ferve
    ex=np.where(X<HX,(X-HX)/1.9,(X-HX)/0.95)                                          # alongada para trás, achatada na frente
    d=np.sqrt(ex**2+(Y-HY)**2)
    campo=np.exp(-(d/rr)**2)
    for k,(off,L0,w0,ph,am) in enumerate(LINGUAS):
        Lk=L0*(0.82+0.18*np.sin(2*np.pi*(t+ph)))              # o comprimento respira
        s_=np.clip((HX-X)/Lk,0,1)                               # 0 na cabeça, 1 na ponta
        cy=HY+off*s_**0.9*60+am*np.sin(X*0.018+2*np.pi*(t*2+ph))*s_
        larg=w0*(1-s_)**1.15+1.5
        fita=np.where((X<HX+20)&(s_<1),np.exp(-((Y-cy)/larg)**2)*(1-s_)**0.35,0)
        campo=np.maximum(campo,fita*0.9)
    campo=cv2.GaussianBlur(campo,(0,0),1.0)
    # borda de ilustração: recortes grandes e limpos
    campo=campo+0.045*(amostra(R2,X*1.3+t*420,Y*1.3)-.5)
    img=np.zeros((H,W,4),np.float32)
    atrasm=(cv2.dilate((campo>LIM[0]).astype(np.uint8),np.ones((9,9)))>0)&(campo<=LIM[0])&(xx<HX-10)
    img[atrasm,:3]=ESC; img[atrasm,3]=255
    for c,l in zip(PAL,LIM):
        m=campo>l
        img[m,:3]=c; img[m,3]=255
    # o claro fica na frente: desloca os tons altos para a frente (já saem do núcleo)
    # composição: brilho em 3 raios, cor quente, somado
    a=(campo>LIM[0]).astype(np.float32)
    quente=(campo>LIM[2]).astype(np.float32)
    glow=np.zeros((H,W,3),np.float32)
    for r,k,cor in [(6,.7,(255,190,90)),(22,.6,(255,120,35)),(60,.45,(255,80,20))]:
        g=cv2.GaussianBlur(quente,(0,0),r)[...,None]*k
        glow+=g*np.array(cor,np.float32)
    fag=np.zeros((H,W),np.float32)                  # fagulhas que ficam para trás
    rs=np.random.default_rng(100+f)
    for _ in range(18):
        px=rs.uniform(HX-380,HX-60); py=HY+rs.normal(0,40)*(1+(HX-px)/300)
        L_=rs.uniform(6,18); cv2.line(fag,(int(px),int(py)),(int(px-L_),int(py+rs.normal(0,2))),1.0,2)
    np.save(f'{out}/cel_{f}.npy',img); np.save(f'{out}/glow_{f}.npy',glow); np.save(f'{out}/fag_{f}.npy',fag)
    # prévia no cinza: fundo + brilho (soma) + cel + fagulhas (lighten)
    bg=np.full((H,W,3),71,np.float32)
    comp=np.clip(bg+glow,0,255)
    al=img[...,3:]/255; comp=comp*(1-al)+img[...,:3]*al
    fg=fag[...,None]*np.array((255,214,140),np.float32); comp=np.maximum(comp,fg)
    cv2.imwrite(f'{out}/prev_{f}.png',cv2.cvtColor(comp.astype(np.uint8),cv2.COLOR_RGB2BGR))
print('ok')
