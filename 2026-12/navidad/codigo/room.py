"""Christmas lights and snow placed INSIDE the room: drawn in source space, behind the person, so every camera zoom moves them for real."""
import os; os.environ['GLOG_minloglevel']='3'
import cv2, numpy as np, mediapipe as mp, tl
W,H=1080,1920
C=dict(red=(52,50,255),green=(96,235,60),blue=(255,165,70),gold=(80,200,255),neon=(20,255,232),warm=(165,220,255))   # BGR
cyc=['red','gold','green','blue','neon']
ANCH=[(-80,172),(300,368),(560,321),(820,274),(1080,227),(1340,180)]; SAG=[92,86,86,86,86]
soff=lambda x:492-(x-265)*(112/815)
bulbs=[]; wire=[]
for (p,q),s in zip(zip(ANCH[:-1],ANCH[1:]),SAG):
    u=np.linspace(0,1,40); wire.append(np.stack([p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u+4*s*u*(1-u)],1))
    n=5 if q[0]-p[0]<300 else 7
    for i in range(n): v=(i+.5)/n; bulbs.append((p[0]+(q[0]-p[0])*v,p[1]+(q[1]-p[1])*v+4*s*v*(1-v)+13))
rng=np.random.default_rng(4); strands=[]; fairy=[]
for x,yb in [(316,930),(372,880),(842,900),(905,960),(968,930),(1031,985)]:
    y0=soff(x) if x>265 else 400; y0=max(y0,ANCH[0][1]); n=int((yb-y0)/58); strands.append((x,y0,yb))
    for i in range(n): fairy.append((x+rng.uniform(-6,6),y0+34+i*58+rng.uniform(-9,9),rng.uniform(0,6.28)))
def sprite(col,r,ry,glow,gamp):
    n=int(glow*3)|1; c=n//2; yy,xx=np.mgrid[0:n,0:n].astype(np.float32)-c
    d=np.sqrt((xx/r)**2+(yy/ry)**2); a=np.clip((1.12-d)*r/2.2,0,1); core=np.clip(1-d/.62,0,1)**.8
    col=np.array(col,np.float32); body=col*(.86+.14*(1-d.clip(0,1)))[...,None]*(1-core[...,None])+255*core[...,None]
    g=np.exp(-(xx**2+yy**2)/(2*(glow/2.6)**2))*gamp; return body.astype(np.float32),a[...,None].astype(np.float32),(col*g[...,None]).astype(np.float32),c
SP={k:sprite(v,9.5,13,74,.62) for k,v in C.items()}; SF={k:sprite(v,4.6,4.6,40,.50) for k,v in C.items()}
S=2                                                             # matte and layers are worked at half size where soft
class Room:
    def __init__(s,name):
        s.name=name; s.seg=mp.solutions.selfie_segmentation.SelfieSegmentation(model_selection=0); s.prev=None
        s.wire=np.zeros((H,W),np.uint8)
        for w in wire: cv2.polylines(s.wire,[(w*16).astype(np.int32)],False,255,3,cv2.LINE_AA,4)
        for x,a,b in strands: cv2.line(s.wire,(int(x),int(a)),(int(x),int(b)),110,1,cv2.LINE_AA)
        s.wire=cv2.GaussianBlur(s.wire,(0,0),1.1); r=np.random.default_rng(11); n=30
        s.sn=[(r.uniform(0,W),r.uniform(0,H),r.uniform(110,210),r.uniform(0,6.3),float(r.choice([4.5,6,8,10])),r.uniform(.40,.80)) for _ in range(n)]
    def matte(s,im):
        sm=cv2.resize(im,(W//S,H//S),interpolation=cv2.INTER_AREA); m=s.seg.process(cv2.cvtColor(sm,cv2.COLOR_BGR2RGB)).segmentation_mask.astype(np.float32)
        m=cv2.ximgproc.guidedFilter(sm.astype(np.float32)/255,m,8,2e-4); m=np.clip((m-.12)/.68,0,1)
        s.prev=m if s.prev is None else s.prev*.35+m*.65; return cv2.resize(s.prev,(W,H),interpolation=cv2.INTER_LINEAR)
    def state(s,i,x,t,kind):
        """colour name, brightness 0..1.3 of light i at output time t"""
        tw=.80+.20*np.sin(t*3.1+i*1.9)
        if s.name=='NAV_glitch':                                 # power cut -> red alarm -> green when it is "seguro"
            ok=tl.WD('NAV_glitch','seguro')['s']+.06
            if t>=ok+abs(x-540)/540*.10: return 'green',1.25-.25*min(1,(t-ok)/.4)
            fl=1.0 if t>tl.TG+.35 else float(np.random.default_rng(int(t*30)*97+i).random()>.45); return 'red',fl*(.45+.55*(.5+.5*np.cos((t-tl.TG)*2*np.pi/.8)))
        on=1.0
        if s.name=='NAV_toma_camara': q=(t-(9.98+(x+80)/1200*.42))/.09; on=float(np.clip(q,0,1)*(1+.9*np.exp(-max(q,0)*.35)))      # switch on as a wave
        if s.name=='NAV_toma_camara03':
            if t>=tl.GL-.20: on=0.0 if t>=tl.GL-.07 else float(np.random.default_rng(int(t*30)).random()>.5)
            f=tl.WD('NAV_toma_camara03','feliz')['s']; on+=.55*np.exp(-max(t-f,0)/.35)*(t>=f)                                       # flash on "feliz Navidad"
        if kind=='g': tw=1.0 if (int(t/.8)+i)%3 else .62+.1*np.sin(t*5)
        return (cyc[i%5] if kind=='g' else 'warm'),tw*on
    def layers(s,t):
        body=np.zeros((H,W,3),np.float32); a=np.zeros((H,W,1),np.float32); glow=np.zeros((H,W,3),np.float32)
        def paste(sp,x,y,b):
            B,A,G,c=sp; x,y=int(round(x)),int(round(y)); n=B.shape[0]; x0,y0=x-c,y-c; X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(W,x0+n),min(H,y0+n)
            if X1<=X0 or Y1<=Y0: return
            sl=(slice(Y0-y0,Y1-y0),slice(X0-x0,X1-x0)); dst=(slice(Y0,Y1),slice(X0,X1)); k=min(1.0,.30+.70*b)
            body[dst]=body[dst]*(1-A[sl])+B[sl]*k*A[sl]; a[dst]=np.maximum(a[dst],A[sl]); glow[dst]+=G[sl]*b
        for i,(x,y,p) in enumerate(fairy): c,b=s.state(i,x,t,'f'); paste(SF[c],x+1.2*np.sin(t*.9+p),y,b)
        for i,(x,y) in enumerate(bulbs): c,b=s.state(i,x,t,'g'); paste(SP[c],x,y+1.5*np.sin(t*1.1+i),b)
        return body,a,glow
    def snow(s,t):
        l=np.zeros((H,W),np.uint8)
        if s.name=='NAV_glitch': return l
        for x,y,v,p,z,al in s.sn:
            yy=(y+v*t)%(H+40)-20; xx=(x+26*np.sin(t*.8+p))%W; cv2.circle(l,(int(xx*16),int(yy*16)),int(z*16),int(255*al),-1,cv2.LINE_AA,4)
        return cv2.GaussianBlur(l,(0,0),2.4)
    def apply(s,im,t):
        m=s.matte(im); inv=1-m; Y=1056                             # every light hangs above row Y
        if s.name=='NAV_glitch':                                 # darker room so the alarm reads
            ok=tl.WD('NAV_glitch','seguro')['s']+.06; k=.70+.14*np.clip((t-ok)/.25,0,1); im=cv2.convertScaleAbs(im,alpha=float(k)); im=cv2.transform(im,np.diag([1.06,1.0,.96]).astype(np.float32))
        body,a,glow=s.layers(t); body,a,glow=body[:Y],a[:Y],glow[:Y]; iv=inv[:Y,:,None]; f=im[:Y].astype(np.float32)
        w=(s.wire[:Y].astype(np.float32)/255*.55)[...,None]*iv; f=f*(1-w)+np.array([26,44,24],np.float32)*w
        f=f*(1-a*iv)+body*iv; g=np.minimum(glow,235)*iv; f=f+g*(1-f/275)
        out=im.copy(); out[:Y]=np.clip(f+.5,0,255)
        sm=cv2.resize(glow,(W//8,Y//8),interpolation=cv2.INTER_AREA); sm=cv2.copyMakeBorder(sm,0,H//8-Y//8,0,0,cv2.BORDER_CONSTANT); amb=cv2.GaussianBlur(sm,(0,0),22)
        amb=cv2.resize(amb,(W,H),interpolation=cv2.INTER_LINEAR)*((.95 if s.name=='NAV_glitch' else .30)*(1-.62*m))[...,None]    # spill on the wall, a little on him
        out=cv2.add(out,np.clip(amb,0,255).astype(np.uint8))
        n=cv2.multiply(s.snow(t),(inv*255).astype(np.uint8),scale=1/255.); 
        if n.any(): n3=cv2.merge([n,n,n]); out=cv2.add(cv2.multiply(out,cv2.subtract(np.full_like(n3,255),n3),scale=1/255.),cv2.multiply(n3,np.full_like(n3,246),scale=1/255.))
        return out
if __name__=='__main__':
    import time, plate
    from vid import Take
    from grade import grade
    row=[]
    for name,ts in [('NAV_toma_camara',(10.25,11.5,15.6)),('NAV_toma_camara02',(18.6,20.6)),('NAV_toma_camara03',(23.95,25.17)),('NAV_glitch',(26.4,27.3,28.6))]:
        t0,t1={p[0]:p[1:] for p in tl.PARTS}[name]; cam=plate.Cam(name,t0,t1); R=Room(name)
        for t in ts:
            v=tl.vmap(name,t); im=grade(Take(name,v-.05,v+.05).at(v)); R.prev=None; q=time.time(); im=R.apply(im,t); q=time.time()-q; fr=plate.shoot(im,cam,t); row.append(cv2.resize(fr,(432,768),interpolation=cv2.INTER_AREA)); print(name,t,round(q,2),'s')
    cv2.imwrite('out/lights.jpg',np.vstack([np.hstack(row[:5]),np.hstack(row[5:])]),[cv2.IMWRITE_JPEG_QUALITY,90])
