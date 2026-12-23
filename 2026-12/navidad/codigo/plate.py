import sys, subprocess, json, numpy as np, cv2
from scipy.ndimage import gaussian_filter1d
import tl
from vid import Take
from grade import grade, sharp
from room import Room
W,H,FPS=1080,1920,30
def anchor(name):
    P=np.load('/home/claude/lm/'+name+'.npy'); f=np.load('/home/claude/lm/'+name+'_first.npy'); ts=np.load('/home/claude/lm/'+name+'_ts.npy')
    a=((P[:,33,:2]+P[:,263,:2])/2+(P[:,13,:2]+P[:,14,:2])/2)/2; g=np.arange(0,ts[-1],1/60)
    X=np.stack([gaussian_filter1d(np.interp(g,ts,a[f,i]),0.30*60) for i in (0,1)],1); return lambda v:np.array([np.interp(v,g,X[:,0]),np.interp(v,g,X[:,1])])
class Cam:
    """scale + crop centre on a fine time grid (240 Hz), smoothed and kept inside the source frame"""
    def __init__(s,name,t0,t1):
        g=np.arange(t0-.1,t1+.1,1/240); sc,fx,fy=tl.cam_path(tl.CAM[name],g); A=anchor(name); an=np.array([A(tl.vmap(name,min(max(t,t0),t1-1e-6))) for t in g])
        cx=an[:,0]-(fx-540)/sc; cy=an[:,1]-(fy-960)/sc; cl=lambda c,hw,L:np.clip(c,hw,L-hw)
        for _ in range(2): cx=gaussian_filter1d(cl(cx,540/sc,1080),6); cy=gaussian_filter1d(cl(cy,960/sc,1920),6)
        s.g,s.sc,s.cx,s.cy=g,sc,cl(cx,540/sc,1080),cl(cy,960/sc,1920)
    def at(s,t): return tuple(np.interp(t,s.g,v) for v in (s.sc,s.cx,s.cy))
def warp(im,c,interp): s,cx,cy=c; return cv2.warpAffine(im,np.array([[s,0,540-s*cx],[0,s,960-s*cy]],np.float32),(W,H),flags=interp,borderMode=cv2.BORDER_REFLECT)
def shoot(im,cam,t):
    a,b=cam.at(t),cam.at(t+0.65/FPS); d=lambda p:abs(p[0]*0+0)
    corner=lambda c:np.array([540-c[0]*c[1],960-c[0]*c[2]]); mv=max(np.abs(corner(b)-corner(a)).max(),np.abs(corner(b)+np.array([1080,1920])*b[0]-corner(a)-np.array([1080,1920])*a[0]).max())
    if mv<7: return sharp(warp(im,cam.at(t+0.32/FPS),cv2.INTER_CUBIC),min(.55,.25+.6*(a[0]-1)))
    n=int(min(28,max(5,mv/5))); acc=np.zeros((H,W,3),np.uint16)
    for i in range(n): acc=cv2.add(acc,warp(im,cam.at(t+0.65/FPS*(i+.5)/n),cv2.INTER_LINEAR).astype(np.uint16))
    return cv2.convertScaleAbs(acc,alpha=1.0/n)
def mosaic(im,b):
    if b<2: return im
    return cv2.resize(cv2.resize(im,(max(2,round(W/b)),max(2,round(H/b))),interpolation=cv2.INTER_AREA),(W,H),interpolation=cv2.INTER_NEAREST)
rng=np.random.default_rng(7); SCAN=np.ones((H,1,1),np.float32); SCAN[::4]=.86; SCAN[1::4]=.93
def glitch(im,k,amt,slices,keep=None):
    """amt: colour split in px, slices: how many torn bands"""
    o=im.copy(); a=int(round(amt)); o[:,:,2]=np.roll(im[:,:,2],a,1); o[:,:,0]=np.roll(im[:,:,0],-a,1)
    r=np.random.default_rng(1000+k)
    for _ in range(slices):
        y=int(r.integers(0,H-60)); h=int(r.integers(12,130)); d=int(r.integers(-150,150))
        if keep and y<keep[1] and y+h>keep[0]: continue                 # never tear the mouth while he speaks
        o[y:y+h]=np.roll(o[y:y+h],d,1)
    return o
MOS=[34,32,29,26,22,19,16,13,11,9,7,6,5,4,3,2.5,2]
def run(names,out):
    first=True; p=None; cams=[]
    for name,t0,t1 in tl.PARTS:
        if name not in names: continue
        k0,k1=int(round(t0*FPS)),int(round(t1*FPS)); cam=Cam(name,t0,t1); v=[tl.vmap(name,(k+.5)/FPS) for k in range(k0,k1)]; T=Take(name,min(v),max(v)); R=Room(name)
        path=f'{out}_{name}.mp4'; p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','11','-preset','veryfast','-g','10','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',path],stdin=subprocess.PIPE)
        im=None
        _P=np.load('/home/claude/lm/'+name+'.npy'); _f=np.load('/home/claude/lm/'+name+'_first.npy'); _ts=np.load('/home/claude/lm/'+name+'_ts.npy'); _m=(_P[_f,13,1]+_P[_f,14,1])/2; MO=lambda q:float(np.interp(q,_ts,_m))
        for i,k in enumerate(range(k0,k1)):
            t=k/FPS; im=R.apply(grade(T.at(v[i])),t); fr=shoot(im,cam,t)
            if name=='NAV_toma_camara' and i<len(MOS): fr=mosaic(fr,MOS[i])
            if name=='NAV_glitch':
                hits=[(tl.TG,.30,34,7),(tl.WD(name,'el')['s']-.02,.14,26,5),(tl.WD(name,'seguro')['s']-.02,.16,30,6),(tl.EC-.17,.20,44,9)]; amt,sl=3.5+1.5*np.sin(t*9),0
                for h,d,a_,s_ in hits:
                    if h<=t<h+d: q=1-(t-h)/d if h<tl.EC-.3 else (t-h)/d; amt,sl=max(amt,a_*q),int(np.ceil(s_*q))
                g=cv2.cvtColor(fr,cv2.COLOR_BGR2GRAY); fr=cv2.addWeighted(fr,.90,cv2.merge([g,g,g]),.10,-2); c=cam.at(t); my=(MO(v[i])-c[2])*c[0]+960; fr=glitch(fr,k,amt,sl,(my-95*c[0],my+80*c[0]) if t<tl.EC-.14 else None); fr=np.clip(fr.astype(np.float32)*SCAN,0,255).astype(np.uint8)
            p.stdin.write(cv2.cvtColor(fr,cv2.COLOR_BGR2RGB).tobytes()); cams.append((k,)+cam.at(t+.3/FPS)); last=fr
        if name=='NAV_toma_camara03':                                   # the image tears apart into the glitch
            n=int(round((tl.TG-tl.GL)*FPS))
            for q in range(n):
                u=(q+1)/n; fr=glitch(last,3000+q,20+110*u,int(6+26*u)); fr=cv2.convertScaleAbs(fr,alpha=float(1.15-1.1*max(0,u-.35)/.65)); r=np.random.default_rng(50+q)
                for _ in range(int(20*u)): y=int(r.integers(0,H-20)); h=int(r.integers(3,26)); c=[(255,255,255),(60,60,255),(255,224,63),(0,255,232)][int(r.integers(0,4))]; x=int(r.integers(-200,700)); cv2.rectangle(fr,(x,y),(x+int(r.integers(200,1100)),y+h),c,-1)
                p.stdin.write(cv2.cvtColor(fr,cv2.COLOR_BGR2RGB).tobytes()); cams.append((k1+q,)+cam.at(t1))
        p.stdin.close(); p.wait(); print(name,'frames',k1-k0,flush=True)
    json.dump([[c[0]]+[round(float(x),4) for x in c[1:]] for c in cams],open(out+'_cam_'+names[0]+'.json','w'))
if __name__=='__main__': run(sys.argv[2].split(','),sys.argv[1])
