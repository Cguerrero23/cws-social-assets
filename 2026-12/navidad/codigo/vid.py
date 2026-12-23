"""Motion-compensated retiming of the real takes: denoise -> interpolate at any time -> grade."""
import cv2, numpy as np
cv2.setNumThreads(1)
SRC='/home/claude/nav/'; LM='/home/claude/lm/'
H,W=1920,1080
class Take:
    def __init__(s,name,v0,v1,denoise=True):
        s.first=np.load(LM+name+'_first.npy'); s.ts=np.load(LM+name+'_ts.npy'); s.name=name; s.denoise=denoise
        a=max(0,np.searchsorted(s.ts,v0)-3); b=min(len(s.ts)-1,np.searchsorted(s.ts,v1)+3); s.a,s.b=a,b
        cap=cv2.VideoCapture(SRC+name+'.mp4'); want={int(k):j for j,k in enumerate(s.first) if a<=j<=b}; s.raw={}
        k=0; last=max(want)
        while k<=last:
            ok=cap.grab()
            if not ok: break
            if k in want: s.raw[want[k]]=cap.retrieve()[1]
            k+=1
        s.dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); s.dis.setFinestScale(1)
        s.fl={}; s.cl={}; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); s.xx,s.yy=xx,yy; s.g={}
    def gray(s,j):
        if j not in s.g:
            g=cv2.cvtColor(cv2.resize(s.raw[j],(W//2,H//2),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY)
            s.g[j]=cv2.LUT(cv2.GaussianBlur(g,(0,0),0.8),np.array([min(255,int((i/255)**0.6*270)) for i in range(256)],np.uint8))
        return s.g[j]
    def flow(s,i,j):
        """flow at frame i coordinates pointing to frame j (full-res pixels)"""
        if (i,j) not in s.fl:
            f=s.dis.calc(s.gray(i),s.gray(j),None); s.fl[(i,j)]=f
        return s.fl[(i,j)]
    def up(s,f): return cv2.resize(f,(W,H),interpolation=cv2.INTER_LINEAR)*2.0
    def warp(s,img,fu): return cv2.remap(img,s.xx+fu[...,0],s.yy+fu[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    def clean(s,j):
        if j in s.cl: return s.cl[j]
        c=s.raw[j]
        if s.denoise:
            acc=c.astype(np.float32)*1.0; wt=np.ones((H,W,1),np.float32)
            for q in (j-1,j+1):
                if q not in s.raw: continue
                w=cv2.remap(s.raw[q],*(lambda f:(s.xx+f[...,0],s.yy+f[...,1]))(s.up(s.flow(j,q))),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
                d=cv2.GaussianBlur(cv2.absdiff(c,w),(0,0),2.2).max(axis=2).astype(np.float32)
                k=np.exp(-(np.maximum(d-2.0,0)/3.5)**2)[...,None]*0.9
                acc+=w.astype(np.float32)*k; wt+=k
            c=np.clip(acc/wt+0.5,0,255).astype(np.uint8)
        s.cl[j]=c
        for q in [q for q in s.cl if q<j-3]: s.cl.pop(q)
        for q in [q for q in s.fl if min(q)<j-4]: s.fl.pop(q)
        return c
    def at(s,t):
        j=int(np.searchsorted(s.ts,t,side='right'))-1; j=min(max(j,s.a),s.b-1); al=float((t-s.ts[j])/(s.ts[j+1]-s.ts[j]))
        if al<=0.10: return s.clean(j)
        if al>=0.90: return s.clean(j+1)
        I0,I1=s.clean(j),s.clean(j+1); f01,f10=s.flow(j,j+1),s.flow(j+1,j)
        ft0=-(1-al)*al*f01+al*al*f10; ft1=(1-al)**2*f01-al*(1-al)*f10
        w0=s.warp(I0,s.up(ft0)); w1=s.warp(I1,s.up(ft1))
        d=cv2.GaussianBlur(cv2.absdiff(w0,w1),(0,0),2.0).max(axis=2).astype(np.float32)
        m=np.clip((d-7)/16,0,1)                      # where both disagree, trust the nearest real frame
        near=0.0 if al<0.5 else 1.0; a=(al*(1-m)+near*m)[...,None]
        return np.clip(w0.astype(np.float32)*(1-a)+w1.astype(np.float32)*a+0.5,0,255).astype(np.uint8)
