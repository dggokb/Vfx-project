# Placar do teste NO JOGO: notas de efeito (vfx) e de leitura do lutador para v14, v17 e os profissionais.
import json,sys,numpy as np
n=sys.argv[1];gab=json.load(open(f'{n}/gabarito.json'));nt=json.load(open(f'{n}/notas.json'))
R={'V14':[],'V17':[],'PRO':[]};T={'vfx':[],'leitura':[]}
for g,gg in gab.items():
    pro=[]
    for k,t in gg.items():
        R[t].append((nt[g][k]['vfx'],nt[g][k]['leitura']))
        if t=='PRO': pro.append(nt[g][k]['vfx'])
        else: print(g,t,nt[g][k])
    T['vfx']+=sorted(pro,reverse=True)[:2]
for t,v in R.items():
    a=np.array(v);print(f'{t}: vfx {a[:,0].mean():.2f}  leitura {a[:,1].mean():.2f}  soma {a.sum(1).mean():.2f}')
print(f'PRO 2 melhores (vfx) por grade: {np.mean(T["vfx"]):.2f}')
