# Versão 3 da bola: auréola de línguas chapadas (ki.py, saída em ki1/) por baixo + núcleo de luz (luz.py bola, saída em ki2/) por cima -> ki3/
import numpy as np,cv2,os
os.makedirs('ki3',exist_ok=True); M=cv2.getRotationMatrix2D((290,140),0,0.85)
for f in range(6):
    a=cv2.warpAffine(np.load(f'ki1/cel_{f}.npy'),M,(420,280)); ga=cv2.warpAffine(np.load(f'ki1/glow_{f}.npy'),M,(420,280))
    b=np.load(f'ki2/cel_{f}.npy'); gb=np.load(f'ki2/glow_{f}.npy')
    al=b[...,3:]/255; c=a*(1-al)+b*al; c[...,3]=np.maximum(a[...,3],b[...,3])
    np.save(f'ki3/cel_{f}.npy',c); np.save(f'ki3/glow_{f}.npy',np.maximum(ga*.7,gb))
