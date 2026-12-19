import numpy as np, soundfile as sf, sys
x,sr=sf.read(sys.argv[1]); 
if x.ndim>1: x=x.mean(1)
hop=int(sr*0.01); n=len(x)//hop
fr=x[:n*hop].reshape(n,hop)
db=20*np.log10(np.sqrt((fr**2).mean(1))+1e-9)
thr=db.max()-float(sys.argv[2]) if len(sys.argv)>2 else db.max()-38
gap=int(float(sys.argv[3])*100) if len(sys.argv)>3 else 25
act=db>thr
segs=[];start=None;last=None
for i,a in enumerate(act):
    if a:
        if start is None: start=i
        elif i-last>gap: segs.append((start,last)); start=i
        last=i
if start is not None: segs.append((start,last))
segs=[(s,e) for s,e in segs if e-s>8]
print('peak',db.max().round(1),'thr',round(thr,1))
for k,(s,e) in enumerate(segs): print(k, f"{s/100:.2f}-{e/100:.2f}  dur {(e-s)/100:.2f}")
