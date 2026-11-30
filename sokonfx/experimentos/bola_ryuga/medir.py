import sys,glob
import numpy as np
from PIL import Image
def stats(rgb):
  a=rgb.astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
  cia=(b>150)&(g>150)&(r<150);azu=(b>110)&(g<150)&(b-r>60);lar=(r>140)&(r-b>30);bra=(r>200)&(g>200)&(b>200)
  return np.array([cia.mean(),azu.mean(),lar.mean(),bra.mean()])*100
ref=Image.open('../ref_poder/gifs/g67.gif');R=[]
for k in range(16):ref.seek(k);R.append(stats(np.asarray(ref.convert('RGB'))[60:420]))
M=[]
for f in sorted(glob.glob(sys.argv[1]+'/*.png')):
  o=Image.open(f);bg=Image.new('RGB',o.size,(36,36,36));bg.paste(o,(0,0),o);M.append(stats(np.asarray(bg)))
print('ref   ciano %.1f azul %.1f laranja %.1f branco %.1f'%tuple(np.mean(R,0)))
print('nossa ciano %.1f azul %.1f laranja %.1f branco %.1f'%tuple(np.mean(M,0)))
