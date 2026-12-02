import json,sys,numpy as np
n=sys.argv[1]; gab=json.load(open(f'{n}/gabarito.json')); notas=json.load(open(f'{n}/notas.json'))
nos=[];topo=[];todos=[];pos=[]
for g,gg in gab.items():
    nt=notas[g]; pro=sorted([nt[k]['nota'] for k,t in gg.items() if t=='PRO'],reverse=True)
    k=[k for k,t in gg.items() if t=='NOSSO'][0]; v=nt[k]['nota']; nos.append(v); topo+=pro[:3]; todos+=pro
    pos.append(1+sum(p>v for p in pro)); print(g,'nosso',v,nt[k]['defeito'])
print(f'{n} nossos {nos} média {np.mean(nos):.2f} | PRO 3 melhores {np.mean(topo):.2f} | todos PRO {np.mean(todos):.2f} | posições (de 6) {pos}')
