import os,sys,numpy as np,cv2
from medidas import mede
S=os.environ.get('SOKON_SCRATCH','.')
def le(v,ini,fim,x0=520,x1=1106):
    return [cv2.cvtColor(cv2.imread(f'{S}/pro2/{v}/{int(round(i)):03d}.png'),cv2.COLOR_BGR2RGB)[:,x0:x1] for i in np.arange(ini,fim,2.5)]
for v in sys.argv[1:]:
    for nome,(a,b,x0,x1) in {'tudo':(0,95,200,1200),'acerto':(44,95,520,1106)}.items():
        r=mede(le(v,a,b,x0,x1)); print(v,nome,{k:(round(x,3) if isinstance(x,float) else x) for k,x in r.items()})
