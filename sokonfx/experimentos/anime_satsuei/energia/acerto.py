# Acerto v26 (acerto9): lâmina própria que atravessa (10_feixe.md); tela 600 sem corte da ponta; núcleo racha em cunhas que voam (não desbota); brilho largo só na pausa. cada camada no seu relógio, forma desenhada (não escalada), lascas como sólidos 3D.
# Saída: cel RGBA + brilho por TICK de 60 q/s depois do contato (t=0..T), camada de trás (cel_/glow_) e da frente (celf_/glowf_). Uso: python3 acerto.py imp18
# Regras (sokonfx/pesquisa_vfx_pro/07_forma.md e 08_animacao.md):
#  - o efeito NÃO congela no hitstop: o estouro acontece dentro dele (3 desenhos em 1s), depois "hold vivo" A/B
#  - núcleo muda de família: espinhos -> espinho+lóbulo -> redondo com furos radiais -> pedaços -> grãos; cor esfria em patamares
#  - pontas de comprimento cauda-longa, ângulos irregulares, 60-70% da massa para o lado do golpe (+x); raios RETOS sobre corpo CURVO
#  - crescente: frente grossa, ponta de trás fina, curvatura variável (espiral), lascada, forma nova a cada desenho, vive 2 desenhos
#  - lasca: sólido convexo 3D girando (face clara troca de lado), 2-3 tons + aresta de brilho; grandes perto/lentas, pequenas longe/rápidas,
#    1-3 "que escaparam"; trajeto que sai rápido e freia; em 2s; só encolhe no fim
#  - fumaça: círculos de tamanhos variados (grande engole pequena), sombra de largura variável, sai rápida e freia, furos do centro para fora
#  - camadas defasadas: núcleo, arcos, lascas (2s, fase ímpar), faíscas (1s), fumaça (3s): a tela nunca fica toda parada
import numpy as np, cv2, os, sys
from scipy.spatial import ConvexHull
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
W=H=600; C=300; SS=3                      # v25: tela maior: a ponta do golpe afina DENTRO do quadro (antes era cortada reta = 'retângulo')
BR,CL,CI,AZ=(255,255,255),(200,250,255),(80,210,255),(40,120,255)
FR1,FR2=(45,95,215),(55,80,170)            # azul esfriando (patamares)
FUE,FUC=(120,150,205),(190,212,245)        # fumaça clara (vapor de ki), não pedra
T_FIM=84
def ease(x): return 1-2**(-10*np.clip(x,0,1))
def poli(m,P,v=255): cv2.fillPoly(m,[np.round(np.asarray(P)*SS).astype(np.int32)],v,cv2.LINE_AA)

# ---------- núcleo: r(θ) por espinhos/lóbulos ----------
class Burst:
    def __init__(s,seed):
        r=np.random.default_rng(seed); n=int(r.integers(7,11))
        base=np.linspace(-np.pi,np.pi,n,endpoint=False)+r.uniform(-.4,.4,n)*(2*np.pi/n)    # ângulos irregulares (±40% do passo)
        L=r.pareto(2.2,n)+.55; L/=L.mean(); L[np.argmin(np.abs(np.angle(np.exp(1j*base))))]*=1.15   # cauda longa; a ponta do golpe é a maior
        s.th=base; s.L=np.minimum(L*(1+.45*np.cos(base))*np.where(np.cos(base)<-.3,.55,1),2.3); s.hw=r.uniform(.16,.3,n)   # o choque atravessa: massa para TRÁS do alvo (+x)
        s.frio=np.argsort(-np.cos(base))[::-1]                                             # ordem em que arredondam: lado oposto ao golpe primeiro
        s.sd=r.uniform(0,6.28)
    def r_de(s,a,Rb,Ls,rho,k):
        rr=np.full_like(a,Rb)*(1+.05*np.sin(a*3+s.sd+k*1.7)+.04*np.sin(a*7-s.sd*2+k))
        n=len(s.th); rank=np.empty(n); rank[s.frio]=np.arange(n)/n
        for i in range(n):
            u=np.abs(np.angle(np.exp(1j*(a-s.th[i]))))/s.hw[i]
            ro=np.clip(rho*1.6-rank[i]*0.9,0,1)                        # nem todas arredondam juntas: mistura (fase 2)
            hw=1+ro*.9; u=u/hw
            esp=np.clip(1-u,0,1); lob=np.sqrt(np.clip(1-u*u,0,1))
            sh=(1-ro)*esp+ro*lob*.55
            rr=np.maximum(rr,Rb*.92+Ls*s.L[i]*sh)
        return rr
def massa_burst(B,Rb,Ls,rho,k,dx=0,esc=1.0):
    a=np.linspace(-np.pi,np.pi,900,endpoint=False); r=B.r_de(a,Rb,Ls,rho,k)*esc
    m=np.zeros((H*SS,W*SS),np.uint8); poli(m,np.stack([C+dx+np.cos(a)*r,C+np.sin(a)*r],1)); return m>127
def furos(m,rng,qt,comp,larg,r0,r1):            # buracos alongados na direção radial, do centro para fora
    mk=np.zeros_like(m,np.uint8)
    for _ in range(qt):
        an=rng.uniform(-np.pi,np.pi); d=rng.uniform(r0,r1)
        cv2.ellipse(mk,(int((C+np.cos(an)*d)*SS),int((C+np.sin(an)*d)*SS)),(int(comp*rng.uniform(.6,1.3)*SS),int(larg*rng.uniform(.6,1.3)*SS)),np.degrees(an),0,360,255,-1,cv2.LINE_AA)
    return m&(mk<128)
def graos(m,rng,qt,rmin,rmax):                  # esfarela: só sobra o que cai em grãos
    g=np.zeros_like(m,np.uint8); ys,xs=np.nonzero(m[::SS,::SS])
    if len(xs)==0: return m
    for i in rng.choice(len(xs),min(qt,len(xs)),replace=False):
        rr=rng.uniform(rmin,rmax); pts=[(xs[i]+np.cos(t)*rr*rng.uniform(.6,1.2),ys[i]+np.sin(t)*rr*rng.uniform(.6,1.2)) for t in np.sort(rng.uniform(0,6.28,5))]
        poli(g,pts)
    return (g>127)&cv2.dilate(m.astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool)

def racha(ms,rng,npc,gap,push,dx):            # v24: a massa RACHA em cunhas radiais que voam para fora (quebra, não desbota)
    yy,xx=np.mgrid[0:H*SS,0:W*SS]; ang=np.arctan2(yy-C*SS,xx-(C+dx)*SS)
    cortes=np.sort(rng.uniform(-np.pi,np.pi,npc)); out=[np.zeros_like(ms[0][0]) for _ in ms]
    for j in range(npc):
        a0,a1=cortes[j],cortes[(j+1)%npc]+(2*np.pi if j==npc-1 else 0); mid=(a0+a1)/2
        da=np.angle(np.exp(1j*(ang-mid))); meia=(a1-a0)/2-gap
        if meia<=0: continue
        cunha=np.abs(da)<meia; pp=push*rng.uniform(.6,1.5)*(1.35 if np.cos(mid)>0 else .8)   # cunhas do lado do golpe voam mais
        sx,sy=int(np.cos(mid)*pp*SS),int(np.sin(mid)*pp*SS)
        for i,(m,c) in enumerate(ms): out[i]|=np.roll(m&cunha,(sy,sx),(0,1))
    return [(o,c) for o,(m,c) in zip(out,ms)]
# desenhos do núcleo: (tick de início, Rb, comprimento das pontas, rho, furos, grãos, tons, seed, rachas: (pedaços, vão, empurrão))
NUC=[(0,22,95,0,0,0,'q',11,None),(3,32,110,0,0,0,'q',12,None),(6,42,100,.1,0,0,'q',13,None),(9,46,95,.3,0,0,'q',14,None),
     (11,50,64,.55,0,0,'m',15,None),(15,52,56,.7,4,0,'m',16,None),(19,54,44,.85,7,0,'m',17,(6,.06,6)),
     (23,55,34,1,8,0,'f',18,(7,.10,16)),(27,56,28,1,9,0,'f',19,(7,.14,28)),(32,56,22,1,10,0,'g',20,(8,.18,40)),
     (38,56,18,1,10,22,'g',21,(8,.2,52)),(45,56,14,1,10,14,'h',22,(9,.22,62)),(53,56,12,1,10,8,'h',23,(9,.24,70)),(61,0,0,0,0,0,'',0,None)]
BUR=[Burst(s) for s in (1,4,5,6,2,2,2,3,3,3,3,3,3,3)]
def nucleo(t):
    k=max(i for i,n in enumerate(NUC) if n[0]<=t); t0,Rb,Ls,rho,nf,ng,tom,sd,rc=NUC[k]
    if Rb==0: return []
    rng=np.random.default_rng(sd); B=BUR[k]; dx=4+min(k,8)*1.5
    ext=massa_burst(B,Rb,Ls,rho,sd,dx)
    if nf: ext=furos(ext,rng,nf,Rb*(.3+.04*nf),Rb*(.08+.012*nf),Rb*.1,Rb*(.35+.05*nf))
    if ng: ext=graos(ext,rng,ng,7,max(4,13-(k-10)*2.5))
    cam=[]
    if tom=='q':   cam=[(ext,AZ),(massa_burst(B,Rb*.8,Ls*.7,rho,sd+1,dx+3,.95)&ext,CI),(massa_burst(B,Rb*.6,Ls*.45,rho,sd+2,dx+5,.9)&ext,CL),(massa_burst(B,Rb*.42,Ls*.25,0,sd+3,dx+7,.85)&ext,BR)]
    elif tom=='m': cam=[(ext,AZ),(massa_burst(B,Rb*.82,Ls*.6,rho,sd+1,dx+4,.95)&ext,CI),(massa_burst(B,Rb*.55,Ls*.3,rho,sd+2,dx+8,.9)&ext,CL)]
    elif tom=='f': cam=[(ext,FR1),(massa_burst(B,Rb*.8,Ls*.5,rho,sd+1,dx+5,.95)&ext,AZ),(massa_burst(B,Rb*.5,Ls*.2,rho,sd+2,dx+9,.9)&ext,CI)]
    elif tom=='g': cam=[(ext,FR2),(massa_burst(B,Rb*.82,Ls*.4,rho,sd+1,dx+5,.95)&ext,FR1)]
    else:          cam=[(ext,FR2)]
    if rc: cam=racha(cam,np.random.default_rng(sd+40),*rc,dx)
    return cam

# ---------- lâmina que atravessa (v26, sokonfx/pesquisa_vfx_pro/10_feixe.md) ----------
# largura variável (raiz pinçada, barriga, cabeça maior, ponta), bordas de cima e de baixo independentes que fervem a cada
# desenho, 4 faixas cel com núcleo branco ondulado fora do centro, riscos que deslizam para frente; no fim a casca encolhe
# rápido, a cauda solta e o corpo racha em 3-5 pedaços desiguais com arco invertido que vivem 3-4 desenhos
def ruido1d(rng,n,k=7):
    return np.interp(np.linspace(0,1,n),np.linspace(0,1,k),rng.uniform(-1,1,k))
def perfil(sv):
    raiz=.5+.5*np.clip(sv/.18,0,1); cab=1+.35*np.exp(-((sv-.72)/.12)**2); ponta=np.clip((1-sv)/.22,0,1)**.8
    return raiz*cab*ponta
def faixa_poli(m,x0,Lb,sv,yc,wt,wb):
    xs=x0+sv*Lb; top=np.stack([xs,yc-wt],1); bot=np.stack([xs,yc+wb],1)[::-1]; poli(m,np.vstack([top,bot]))
def lamina(t):
    if t>=18: return []
    d=int(t/2.5); rng=np.random.default_rng(500+d); n=160; sv=np.linspace(0,1,n)
    x0=C+8; Lb=[205,245,250,240,235,230,225,220][d]; W0=[17,22,20,15,11,9,7,6][d]*(1+.12*rng.uniform(-1,1))
    arco=(1 if d%2 else -1)*rng.uniform(4,9); yc=C+arco*np.sin(np.pi*sv)
    onda=.10*np.sin(2*np.pi*(sv/.2-d*.35))
    w=W0*perfil(sv)
    cauda=[0,0,0,.12,.25,.38,.5,.6][d]; w=w*np.clip((sv-cauda)/.05,0,1)
    segs=[(0,1)]
    if d>=4:
        cortes=np.sort(rng.uniform(cauda+.05,.95,[2,3,4,4][d-4])); b=np.r_[cauda,cortes,1]; segs=[(b[k],b[k+1]-.03) for k in range(len(b)-1)]
    bandas=[(AZ,1.0,.10,0),(CI,.78,.12,0),(CL,.5,.16,.08),(BR,.24,.22,.12)]
    if d>=2: bandas=[(AZ,[1,1,.8,.7,.6,.6][d-2],.14,0),(CI,.7,.14,0),(CL,.42,.18,.08),(BR,.2,.24,.12)][:4 if d<4 else 3]
    ms={c:np.zeros((H*SS,W*SS),np.uint8) for c,_,_,_ in bandas}
    for si,(a0,a1) in enumerate(segs):
        if a1-a0<.04: continue
        sel=(sv>=a0)&(sv<=a1); u=(sv[sel]-a0)/(a1-a0); afina=np.sin(np.pi*u)**.6 if len(segs)>1 else 1
        dx_=(d-3)*9*(1+si*.3) if d>=4 else 0; dy_=((-1)**si)*(d-3)*3 if d>=4 else 0
        for c,esc,amp,off in bandas:
            wt=w[sel]*esc*afina*(1+amp*ruido1d(rng,sel.sum())+onda[sel]); wb=w[sel]*esc*afina*(1+amp*ruido1d(rng,sel.sum())-onda[sel])
            faixa_poli(ms[c],x0+dx_,Lb,sv[sel],yc[sel]+dy_-off*w[sel]*np.sin(sv[sel]*9+d),np.maximum(wt,0),np.maximum(wb,0))
    corpo=ms[bandas[0][0]]>127; cam=[(corpo,bandas[0][0])]+[(ms[c]>127,c) for c,_,_,_ in bandas[1:]]
    if d<4:                                                                          # riscos deslizando (lentes finas)
        r=np.zeros_like(ms[AZ])
        for k,(b0,o) in enumerate([(.1,-.35),(.38,.3),(.62,-.15),(.85,.4)]):
            sc=(b0+d*.09)%1; ln=.12+.05*k%3; uu=np.linspace(0,1,20); ss=np.clip(sc+uu*ln,0,1); i_=np.clip((ss*(n-1)).astype(int),0,n-1)
            e=1.4*np.sin(np.pi*uu)+.2; faixa_poli(r,x0,Lb,ss,yc[i_]+o*w[i_],e,e)
        cam.append(((r>127)&corpo,FR1))
    return cam

# ---------- raios retos ----------
def raios(t):                                   # raios RETOS, com ângulos NOVOS a cada desenho (1s): nunca o mesmo leque escalado
    if t>6: return []
    d=int(t/2.5); r=np.random.default_rng(300+d); p=[.55,1.0,.8][min(d,2)]
    n=int(r.integers(5,8)); an=np.concatenate([[r.normal(0,.08)],r.normal(0,.55,n-2),[np.pi+r.normal(0,.3)]])   # 1 dominante na linha do golpe
    L=np.concatenate([[1.0],r.pareto(2.5,n-2)*.35+.35,[.3]]); w=np.concatenate([[6.5],r.uniform(1.8,4.2,n-2),[2.2]])
    m1=np.zeros((H*SS,W*SS),np.uint8); m2=m1.copy()
    for a_,L_,w_ in zip(an,L,w):
        L_=230*L_*p; u=np.array([np.cos(a_),np.sin(a_)]); n_=np.array([-u[1],u[0]]); w_*=(1.25 if d==0 else 1.0)
        poli(m1,[C-u*L_*.22,C+n_*w_,C+u*L_,C-n_*w_]); poli(m2,[C-u*L_*.18,C+n_*w_*.4,C+u*L_*.86,C-n_*w_*.4])
    return [(m1>127,CI),(m2>127,BR)]

# ---------- crescentes ----------
def crescente(R0,larg,A,off,rot,seed,gaps,est=0,curv=1):
    # v22: borda dura em 3 tons (frente branca fina, corpo ciano, rabo azul), quebra progressiva: cada pedaço afasta sozinho e afina nas pontas
    r=np.random.default_rng(seed); s=np.linspace(0,1,220); phi=-A+2*A*s+rot
    rr=R0*(1+curv*.22*(s-.5)+.05*np.sin(s*(5+seed%4)+seed))                    # espiral com sentido alternado: forma nova a cada desenho
    pk=r.uniform(.22,.4); w=np.where(s<pk,.3+(1-.3)*np.sin(s/pk*np.pi/2),np.cos((s-pk)/(1-pk)*np.pi/2)**1.3)*larg+.4
    keep=np.ones(len(s),bool); cortes=sorted(r.uniform(.12,.95,gaps))
    for g0 in cortes: keep&=~((s>g0)&(s<g0+r.uniform(.03,.05)+.035*est))
    lab=np.cumsum(np.r_[0,np.diff(keep.astype(int))!=0]); 
    m=np.zeros((H*SS,W*SS),np.uint8); mb=m.copy(); mr=m.copy()
    for k in np.unique(lab[keep]):
        ix=np.nonzero((lab==k)&keep)[0]
        if len(ix)<3: continue
        u=np.linspace(0,1,len(ix)); afina=np.clip(np.minimum(u,1-u)*(6 if est else 99),0,1)**.7 if len(cortes) else np.ones(len(ix))
        if ix[0]==0: afina=np.clip((1-u)*99,0,1) if not est else np.clip((1-u)*6,0,1)**.7
        dr=r.uniform(0,7)*est; dphi=r.normal(0,.03)*est
        sp=np.stack([C-off+np.cos(phi[ix]+dphi)*(rr[ix]+dr),C+np.sin(phi[ix]+dphi)*(rr[ix]+dr)*1.12],1)
        d=np.gradient(sp,axis=0); d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-6; nrm=np.stack([-d[:,1],d[:,0]],1)
        ww=w[ix]*afina
        poli(m,np.vstack([sp+nrm*ww[:,None]*.7,(sp-nrm*ww[:,None]*.3)[::-1]]))
        poli(mb,np.vstack([sp+nrm*ww[:,None]*.7,(sp+nrm*ww[:,None]*.42)[::-1]]))      # frente quente, fina
        poli(mr,np.vstack([sp-nrm*ww[:,None]*.05,(sp-nrm*ww[:,None]*.3)[::-1]]))      # rabo frio
    m=m>127; return [(m,CI),(m&(mr>127),AZ),(m&(mb>127),BR)]
CRE=[(3,6,74,62,1.2,22,-.12,101,0,0,1),(6,9,96,50,1.05,38,.2,102,1,0,-1),         # (início, fim, R0, largura, A, off, rot, seed, cortes, estágio, curv)
     (9,12,112,40,1.2,16,-.24,103,2,1,1),(12,15,124,31,.95,44,.28,104,3,1,-1),
     (15,18,136,23,1.1,24,-.08,105,4,2,1),(18,21,146,16,.85,40,.2,106,5,2,-1),
     (21,24,154,11,1.0,28,-.16,107,6,3,1),(24,28,160,7,.8,42,.1,108,7,4,-1)]
ECO=[(9,15,.83,.35),(15,21,.86,.3)]                                               # eco: arco fino de dentro, em outro desenho
def arcos(t):
    cam=[]
    for t0,t1,R0,lg,A,off,rot,sd,g,e,cv in CRE:
        if t0<=t<t1:
            cam+=crescente(R0,lg,A,off,rot,sd,g,e,cv)
            for a0,a1,k,kl in ECO:
                if a0<=t<a1: cam+=[(cam_[0],CL) for cam_ in crescente(R0*k,lg*kl,A*.8,off+10,rot+.3*cv,sd+50,g+1,e+1,-cv)[:1]]
    return cam

# ---------- lascas: sólidos 3D ----------
rs=np.random.default_rng(7); LUZ=np.array([-.45,-.6,.66]); LUZ/=np.linalg.norm(LUZ)
def solido(r,tam,along):
    b=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)],float)*np.array([along,.45,r.uniform(.25,.4)])
    b+=r.normal(0,.12,b.shape); b[b[:,0]>0,1:]*=.25                       # uma ponta afina (agulha); b=b[r.permutation(8)[:r.integers(6,9)]]
    h=ConvexHull(b); return b*tam/2,h.simplices
def rot3(ax,an):
    ax=ax/np.linalg.norm(ax); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(an)*K+(1-np.cos(an))*K@K
LAS=[]
for cls,n,tam,dist,abre,om,vida in [('g',1,(30,36),(85,120),.45,.22,(58,66)),('m',4,(12,17),(130,190),1.2,.5,(40,52)),('p',14,(5,8),(170,240),3.2,.95,(18,38)),('e',2,(8,10),(300,360),.25,.7,(34,44))]:
    for i in range(n):
        an=(rs.normal(0,abre) if cls!='p' else rs.uniform(-np.pi,np.pi)) if cls!='e' else -.55+rs.normal(0,.15)
        V,F=solido(rs,rs.uniform(*tam),rs.uniform(3.6,5.0))      # agulha de cristal: 4:1 a 5:1
        LAS.append(dict(an=an,d0=rs.uniform(22,40),D=rs.uniform(*dist),V=V,F=F,ax=rs.normal(0,1,3),om=om*rs.choice([-1,1])*rs.uniform(.8,1.2),
                        r0=rs.uniform(0,6.28),vida=rs.integers(*vida),g=.035 if cls=='g' else .015,cls=cls))
def lascas(t):
    if t<6: return []
    td=6+((t-6)//5)*5; k=(td-6)/5                                            # em 2s (5 ticks), fase própria
    m={c:np.zeros((H*SS,W*SS),np.uint8) for c in ('L','M','S','B')}
    for p in LAS:
        if td>=6+p['vida']: continue
        u=1-2**(-(td-6)/9.0); d=p['d0']+(p['D']-p['d0'])*u
        x=C+np.cos(p['an'])*d; y=C+np.sin(p['an'])*d+p['g']*(td-6)**2
        e=.65 if td>=6+p['vida']-5 else 1.0                                   # só encolhe no último desenho
        Rm=rot3(p['ax'],p['r0']+p['om']*k*1.0); V=(p['V']*e)@Rm.T
        for f in p['F']:
            v=V[f]; nrm=np.cross(v[1]-v[0],v[2]-v[0])
            if nrm[2]<0: nrm=-nrm; vis=np.cross(v[1]-v[0],v[2]-v[0])[2]
            else: vis=nrm[2]
            if vis<=0: continue
            lam=np.dot(nrm/np.linalg.norm(nrm),LUZ); P=[(x+q[0],y+q[1]) for q in v]
            poli(m['L' if lam>.45 else ('M' if lam>-.05 else 'S')],P)
        if p['cls'] in 'gm':                                                 # aresta de brilho: contorno do lado da luz
            hull=cv2.convexHull(np.float32([(x+q[0],y+q[1]) for q in V])).reshape(-1,2)
            for a_,b_ in zip(hull,np.roll(hull,-1,0)):
                nn=np.array([b_[1]-a_[1],-(b_[0]-a_[0])]);
                if np.dot(nn,LUZ[:2])<0: cv2.line(m['B'],tuple((a_*SS).astype(int)),tuple((b_*SS).astype(int)),255,max(1,int(1.2*SS)),cv2.LINE_AA)
    return [(m['S']>127,CI),(m['M']>127,CL),(m['L']>127,BR),((m['B']>127)&((m['S']|m['M']|m['L'])>127),BR)]   # cristal de luz: faces claras

# ---------- faíscas: grandes fazem o fluxo (1s), pequenas aleatórias de 1 desenho ----------
FAI=[(rs.normal(0,.9),rs.uniform(30,60),rs.uniform(20,42),rs.uniform(2.2,3.6),rs.uniform(.7,1.3)) for _ in range(9)]
def faiscas(t):
    if t<2 or t>30: return []
    td=2+int((t-2)/2.5)*2.5; m1=np.zeros((H*SS,W*SS),np.uint8); m2=m1.copy(); r=np.random.default_rng(int(td*10))
    for an,d0,L,w,v in FAI:
        u=ease((td-2)/14*v); d=d0+220*u; L2=L*(1-u*.85); w2=w*(1-u*.6)
        if L2<3: continue
        c=np.array([np.cos(an),np.sin(an)]); n=np.array([-c[1],c[0]]); P0=C+c*d
        poli(m1,[P0,P0-c*L2+n*w2,P0-c*L2*1.15,P0-c*L2-n*w2]); poli(m2,[P0,P0-c*L2*.7+n*w2*.4,P0-c*L2*.8,P0-c*L2*.7-n*w2*.4])
    qt=10 if int(td)%2 else 5                                                # densidade alternada
    for _ in range(qt if t<24 else 3):
        an=r.uniform(-np.pi,np.pi); d=r.uniform(60,190); p=C+np.array([np.cos(an),np.sin(an)])*d; s=r.uniform(1.5,3)
        poli(m2,[p+(0,-s*2),p+(s,0),p+(0,s*2),p+(-s,0)])
    return [(m1>127,CI),(m2>127,BR)]

# ---------- fumaça: círculos variados, sombra de largura variável, furos do centro para fora (3s) ----------
FUM=[]
for an,dd,RR in [(2.5,92,15),(1.9,118,10)]:              # fumaça mínima: 2 tufos baixos
    cs=[(0,0,1.0)]+[(rs.normal(0,1.1),rs.normal(0,1.1),r) for r in rs.choice([.62,.4,.28,.2],4,replace=False)]   # 1 grande que engole as pequenas
    FUM.append(dict(an=an+rs.normal(0,.12),d=dd,R=RR,cs=cs,sd=rs.uniform(0,6)))
def fumaca(t):
    if t<12: return []
    td=12+((t-12)//7)*7; u=ease((td-12)/22); fim=np.clip((td-33)/33,0,1)
    if fim>=1: return []
    me=np.zeros((H*SS,W*SS),np.uint8); ml=me.copy(); buraco=me.copy()
    for f in FUM:
        R=f['R']*(.55+.75*u); c=np.array([np.cos(f['an']),np.sin(f['an'])]); P=C+c*(f['d']+26*u)+np.array([0,-10*u])
        alon=max(0,1-(td-12)/14)*.9                                          # nasce esticada na direção do estouro, depois arredonda
        for k,(ox,oy,rr) in enumerate(f['cs']):
            q=P+np.array([ox,oy])*R*.55; q=q+c*np.dot(q-P,c)*alon
            ax=(int(R*rr*(1+alon)*SS),int(R*rr*SS)); cv2.ellipse(me,(int(q[0]*SS),int(q[1]*SS)),ax,np.degrees(f['an']),0,360,255,-1,cv2.LINE_AA)
            ql=q+np.array([-.32,-.38])*R*rr*(1+.25*np.sin(k*2.3+f['sd']))      # luz: mesma forma deslocada para a luz (largura variável)
            cv2.ellipse(ml,(int(ql[0]*SS),int(ql[1]*SS)),(int(ax[0]*.78),int(ax[1]*.74)),np.degrees(f['an']),0,360,255,-1,cv2.LINE_AA)
        if fim>0: cv2.circle(buraco,(int(P[0]*SS),int(P[1]*SS)),int(R*1.5*fim**.8*SS),255,-1,cv2.LINE_AA)
        if fim>0:
            r=np.random.default_rng(int(td)+int(f['sd']*100))
            for _ in range(5): q=P+r.normal(0,R*.8,2); cv2.circle(buraco,(int(q[0]*SS),int(q[1]*SS)),int(R*.45*fim*SS*r.uniform(.6,1.3)),255,-1,cv2.LINE_AA)
    e=(me>127)&(buraco<128); return [(e,FUE),(e&(ml>127),FUC)]

def pinta(cams):
    img=np.zeros((H*SS,W*SS,4),np.float32)
    for m,c in cams: img[m,:3]=c; img[m,3]=255
    return img
def brilho(a,corpo,t):
    quente=corpo*(a[...,:3].mean(-1)>215); glow=np.zeros((H,W,3),np.float32)
    for src,rad,k,cor in [(quente,3,.9,(220,250,255)),(corpo,9,.75 if t<12 else .45,(70,190,255)),(corpo,38,.42 if t<12 else .12,(60,110,255))]:
        glow+=cv2.GaussianBlur(src,(0,0),rad)[...,None]*k*np.array(cor,np.float32)
    return glow*(1.35 if t<6 else (1.0 if t<20 else max(.35,1-(t-20)/60)))
for t in range(T_FIM+1):
    nu=nucleo(t); a_=arcos(t); lm=lamina(t); ar=a_+lm                         # arcos e lâmina: brilho curto, borda dura
    tras=nu if t>=5 else []; frente=([] if t>=5 else nu)+(lm if t<3 else [])+([] if t>=6 else a_)+raios(t)+lascas(t)+faiscas(t); fum=fumaca(t)
    atras=(a_ if t>=6 else [])+(lm if t>=3 else [])                            # lâmina ATRÁS do rival a partir do 2º desenho; onda a partir do 3º
    sem_ar=[c for c in frente if not any(c is x for x in ar)]
    for nome,cams,luzes,arc in [('',fum+tras+atras,tras,atras),('f',frente,sem_ar,[c for c in frente if any(c is x for x in ar)])]:
        a=cv2.resize(pinta(cams),(W,H),interpolation=cv2.INTER_AREA)
        corpo=cv2.resize(pinta(luzes)[...,3],(W,H),interpolation=cv2.INTER_AREA)/255
        g=brilho(a,corpo,t)
        if arc: am=cv2.resize(pinta(arc)[...,3],(W,H),interpolation=cv2.INTER_AREA)/255; g+=cv2.GaussianBlur(am,(0,0),4)[...,None]*.5*np.array((60,170,255),np.float32)   # arco: brilho curto, borda dura
        np.save(f'{out}/cel{nome}_{t}.npy',a); np.save(f'{out}/glow{nome}_{t}.npy',g)
    if t%3==0:
        bg=np.full((H,W,3),55,np.float32)
        for nome in ('','f'):
            a=np.load(f'{out}/cel{nome}_{t}.npy'); g=np.load(f'{out}/glow{nome}_{t}.npy')
            bg=255-(255-bg)*(1-np.clip(g,0,255)/255); al=a[...,3:]/255; bg=bg*(1-al)+a[...,:3]*al
        cv2.imwrite(f'{out}/prev_{t:02d}.png',cv2.cvtColor(np.clip(bg,0,255).astype(np.uint8),cv2.COLOR_RGB2BGR))
print('ok',T_FIM)
