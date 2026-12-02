import json,sys,statistics as st
gab={int(k):v for k,v in json.load(open(sys.argv[1]+'/gabarito.json')).items()}
notas=json.loads(sys.argv[2])['tiles']
n={t['n']:t['score'] for t in notas};f={t['n']:t['flaw'] for t in notas}
nos=[n[k] for k in gab if gab[k]=='NOSSO'];pro=sorted([n[k] for k in gab if gab[k]=='PRO'],reverse=True)
top=pro[:len(pro)//2]
print('NOSSOS média %.2f  (%s)'%(st.mean(nos),nos));print('PRO todos %.2f  | metade de cima %.2f (%s)'%(st.mean(pro),st.mean(top),top))
print('PASSA' if st.mean(nos)>=st.mean(top) else 'REPROVA')
for k in sorted(gab):
    if gab[k]=='NOSSO':print(k,n[k],f[k])
