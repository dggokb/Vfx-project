import sys,json
import numpy as np
from PIL import Image
pasta=sys.argv[1];out=sys.argv[2] if len(sys.argv)>2 else None
ref=Image.open('../ref_poder/gifs/g67.gif');R=[]
for k in range(16):ref.seek(k);a=np.asarray(ref.convert('RGB')).astype(int);R.append(a.max(-1)-36)
R=np.clip(np.mean(R,0),0,255);R[440:]=0
import glob
M=[]
for f in sorted(glob.glob(pasta+'/*.png')):
  o=np.asarray(Image.open(f)).astype(float);M.append(o[...,3]/255*o[...,:3].max(-1))
M=np.mean(M,0)
mr,mm=R>25,M>25
iou=(mr&mm).sum()/max(1,(mr|mm).sum())
print('sobreposição %.2f'%iou)
for nm,m in (('67   ',mr),('nossa',mm)):
  print(nm,' '.join('%d:%d-%d'%(x,np.where(m[:,x])[0].min(),np.where(m[:,x])[0].max()) if m[:,x].any() else '%d:-'%x for x in range(80,460,30)))
if out:
  o=np.zeros((512,512,3),np.uint8);o[...,0]=np.clip(R*2.2,0,255);o[...,1]=np.clip(M*1.6,0,255);o[...,2]=np.clip(M*1.6,0,255)
  Image.fromarray(o).save(out)
