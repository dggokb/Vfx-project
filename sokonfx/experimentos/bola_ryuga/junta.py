# python3 junta.py saida pasta1 [forca1] pasta2 [forca2] ... -> soma de luz das camadas (RGBA), quadro a quadro
import sys,os,glob
import numpy as np
from PIL import Image
saida=sys.argv[1];args=sys.argv[2:];camadas=[]
i=0
while i<len(args):
  p=args[i];f=1.0
  if i+1<len(args) and not os.path.isdir(args[i+1]):f=float(args[i+1]);i+=1
  camadas.append((p,f));i+=1
os.makedirs(saida,exist_ok=True)
n=len(glob.glob(camadas[0][0]+'/*.png'))
for q in range(n):
  rgb=None
  for p,f in camadas:
    o=np.asarray(Image.open(f'{p}/{q:03d}.png')).astype(float)/255;c=o[...,:3]*o[...,3:]*f
    rgb=c if rgb is None else rgb+c
  rgb=np.clip(rgb,0,1);a=np.clip(rgb.max(-1),0,1)
  out=np.dstack([np.where(a[...,None]>0,rgb/np.maximum(a[...,None],1e-3),0).clip(0,1),a])
  Image.fromarray((out*255).astype('uint8'),'RGBA').save(f'{saida}/{q:03d}.png')
