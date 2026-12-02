import os,json,sys,numpy as np,cv2
from PIL import Image
from medidas import mede
S=os.environ.get('SOKON_SCRATCH','.')
meta=json.load(open(S+'/valida/pro/meta.json')); out={}
for m in meta:
    n,g=m[0],m[1]
    try:
        im=Image.open(f'{S}/ref_luta/gifs/g{g}.gif'); fr=[]
        for k in range(getattr(im,'n_frames',1)): im.seek(k); fr.append(np.asarray(im.convert('RGB')))
        if len(fr)<6: continue
        out[n]=mede(fr)
    except Exception as e: print(n,e)
json.dump(out,open(S+'/valida/medidas/banco.json','w'))
K=['segurado','muda_forma','muda_bruto','solidez','vertices','pecas_por_desenho','var_tamanho']
A=np.array([[v[k] for k in K] for v in out.values()])
print(len(out),'GIFs');[print(f'{k:18s} p25 {np.percentile(A[:,i],25):.3f}  mediana {np.median(A[:,i]):.3f}  p75 {np.percentile(A[:,i],75):.3f}') for i,k in enumerate(K)]
