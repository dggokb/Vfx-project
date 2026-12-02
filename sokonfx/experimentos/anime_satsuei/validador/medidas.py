# Medidas objetivas de FORMA e ANIMAÇÃO de um efeito, a partir dos quadros (RGB).
# Máscara do efeito = luz (V alto e saturado, ou quase branco) menos o que é fixo no fundo.
import numpy as np, cv2
def mascaras(frames, W=240):
    fr=[cv2.resize(f,(W,int(f.shape[0]*W/f.shape[1])),interpolation=cv2.INTER_AREA) for f in frames]
    ms=[]
    for a in fr:
        h=cv2.cvtColor(a,cv2.COLOR_RGB2HSV); ms.append((((h[...,2]>200)&(h[...,1]>90))|(h[...,2]>245)).astype(np.uint8))
    fixo=np.mean(ms,0)>.8
    return [m&~fixo for m in ms]
def normaliza(m,N=96):                       # centra no centróide e escala pela área: tira posição e tamanho, sobra a FORMA
    ys,xs=np.nonzero(m)
    if len(xs)<30: return None
    cx,cy=xs.mean(),ys.mean(); s=np.sqrt(len(xs))
    M=np.float32([[N/(3.2*s),0,N/2-cx*N/(3.2*s)],[0,N/(3.2*s),N/2-cy*N/(3.2*s)]])
    return cv2.warpAffine(m*255,M,(N,N))>127
def iou(a,b): u=(a|b).sum(); return (a&b).sum()/u if u else 1
def mede(frames):
    ms=mascaras(frames); area=np.array([m.sum() for m in ms],float)
    vivos=[m for m,a in zip(ms,area) if a>=max(30,area.max()*.05)]
    # desenhos distintos: junta quadros seguidos quase iguais (segurado)
    dist=[vivos[0]] if vivos else []
    seg=0
    for m in vivos[1:]:
        if (m^dist[-1]).sum()<.03*max(1,(m|dist[-1]).sum()): seg+=1
        else: dist.append(m)
    r={'quadros':len(vivos),'desenhos':len(dist),'segurado':seg/max(1,len(vivos)-1)}
    fx=[];bruto=[]
    for a,b in zip(dist,dist[1:]):
        na,nb=normaliza(a),normaliza(b); bruto.append(1-iou(a.astype(bool),b.astype(bool)))
        if na is not None and nb is not None: fx.append(1-iou(na,nb))
    r['muda_forma']=float(np.median(fx)) if fx else 0          # mudança de forma sem contar posição/tamanho
    r['muda_bruto']=float(np.median(bruto)) if bruto else 0
    sol=[];vert=[];areas=[]
    for m in dist:
        n,lab,st,_=cv2.connectedComponentsWithStats(m,8)
        for k in range(1,n):
            if st[k,4]<12: continue
            c,_=cv2.findContours((lab==k).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(c,key=cv2.contourArea)
            A=cv2.contourArea(c); H=cv2.contourArea(cv2.convexHull(c)); P=cv2.arcLength(c,True)
            if H<8: continue
            sol.append(A/H); vert.append(len(cv2.approxPolyDP(c,.02*P,True))); areas.append(st[k,4])
    r['solidez']=float(np.median(sol)) if sol else 0             # 1 = bloco convexo; menor = forma recortada, com pontas
    r['vertices']=float(np.median(vert)) if vert else 0
    r['pecas_por_desenho']=len(areas)/max(1,len(dist))
    r['var_tamanho']=float(np.std(np.log(areas))) if len(areas)>2 else 0   # variedade de tamanhos (regra 3-3-3)
    return r
