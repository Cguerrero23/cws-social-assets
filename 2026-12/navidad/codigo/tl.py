"""NAV v3 timeline: every number the audio, plate and Remotion need, from one place."""
import json, re, numpy as np
from scipy.interpolate import PchipInterpolator
FPS=30; D=0.600                                   # camera latency: lip closures vs the silence of every "p", and lip opening vs phonemes
al=json.load(open('/home/claude/asr/align.json'))
R0,T2,T3,GL,TG,EC,END=9.50,18.10,21.40,25.30,25.60,29.30,33.10
# ---- voice phrases: take, audio start, audio end (audible), output start
PH=[('voz_pixel',0.05,0.34,0.35),('voz_pixel',0.63,2.47,0.88),('voz_pixel',2.95,6.13,3.00),('voz_pixel',6.54,7.63,6.50),('voz_pixel',7.98,9.40,7.92),
    ('NAV_toma_camara',4.08,7.87,10.805),('NAV_toma_camara',8.38,9.38,14.935),('NAV_toma_camara',10.06,11.50,16.295),
    ('NAV_toma_camara02',1.91,4.73,18.32),('NAV_toma_camara03',3.40,6.48,21.62),('NAV_glitch',1.97,5.01,25.85)]
def aout(take,t):
    """audio time in take -> output time"""
    c=[p for p in PH if p[0]==take]; p=min(c,key=lambda p:0 if p[1]-0.06<=t<=p[2]+0.12 else min(abs(t-p[1]),abs(t-p[2])))
    return p[3]+t-p[1]
# ---- video time maps (output time -> take time)
def herm(x0,x1,y0,y1,m0,m1):
    h=x1-x0
    def f(x):
        u=(x-x0)/h; return (2*u**3-3*u**2+1)*y0+(u**3-2*u**2+u)*h*m0+(-2*u**3+3*u**2)*y1+(u**3-u**2)*h*m1
    return f
def vmap(take,t):
    ps=[p for p in PH if p[0]==take]; lin=lambda p:(lambda x:p[1]+D+(x-p[3]))
    seg=[]
    for i,p in enumerate(ps):
        a=p[3]-(9 if i==0 else 0.06); b=p[3]+(p[2]-p[1])+0.05
        seg.append((a,b,lin(p)))
        if i+1<len(ps):
            q=ps[i+1]; a2=q[3]-0.06; seg.append((b,a2,herm(b,a2,lin(p)(b),lin(q)(a2),1,1)))
    last=ps[-1]; e=last[3]+(last[2]-last[1])+0.05
    if take=='NAV_toma_camara03': seg.append((e,99,(lambda f0:lambda x:f0+0.10*(1-np.exp(-(x-e)/0.10)))(lin(last)(e))))     # hold the smile (slow-mo)
    elif take=='NAV_glitch':                                                                                                  # stop before he blinks
        e-=0.07; seg[-1]=(seg[-1][0],e,seg[-1][2]); seg.append((e,99,(lambda f0:lambda x:f0+0.055*(1-np.exp(-(x-e)/0.055)))(lin(last)(e))))
    else: seg.append((e,99,lin(last)))
    for a,b,f in seg:
        if a<=t<b: return float(f(t))
    return float(seg[0][2](t))
# ---- words with exact timing
DISP={'voz_pixel':"¡Hola! Yo soy la versión pixel de Cesar: mi imagen y mi voz están hechas con inteligencia artificial. Pero este mensaje… se lo dejo al Cesar de verdad.",
 'NAV_toma_camara':"En los últimos meses te mostré cómo monté mi propio Google Photos, mi propio Netflix… hasta mi propio Spotify.",
 'NAV_toma_camara02':"Lo único que no se puede alojar es el apoyo de ustedes.",'NAV_toma_camara03':"Gracias por el apoyo, por estar aquí y feliz Navidad.",'NAV_glitch':"Y te adelanto, el año nuevo será más seguro."}
words=[]; phones=[]
for take,txt in DISP.items():
    ws=[w for w in al[take] if w['w']!='<sil>']; ds=txt.split(); assert len(ws)==len(ds),(take,len(ws),len(ds))
    for w,dw in zip(ws,ds): words.append(dict(take=take,w=dw,s=round(aout(take,w['s']),3),e=round(aout(take,w['e']),3)))
    if take=='voz_pixel': phones=[(p[0],aout(take,p[1]),aout(take,p[2])) for w in al[take] for p in w['ph'] if w['w']!='<sil>']
def WD(take,pref,k=0): return [x for x in words if x['take']==take and re.sub(r'[¡¿]','',x['w']).lower().startswith(pref)][k]
# ---- captions: up to 3 words, natural breaks
caps=[]
CH={'voz_pixel':[1,3,4,5,3,2,3,3,4],'NAV_toma_camara':[4,3,3,2,3,3,1]}
for take,g in CH.items():
    ws=[x for x in words if x['take']==take]; i=0
    for n in g:
        c=ws[i:i+n]; i+=n
        if c: caps.append(dict(text=' '.join(x['w'] for x in c),s=c[0]['s'],e=c[-1]['e']))
    assert i>=len(ws),(take,i,len(ws))
ws=[x for x in words if x['take']=='NAV_glitch'][:3]; caps.append(dict(text=' '.join(x['w'] for x in ws),s=ws[0]['s'],e=ws[-1]['e']))
for a,b in zip(caps[:-1],caps[1:]): a['e']=min(max(a['e']+0.12,min(b['s'],a['e']+0.30)),b['s']) if b['s']-a['e']<0.5 else a['e']+0.18
caps[-1]['e']+=0.18
# ---- pixel mouth from phonemes
def mouth():
    n=int(R0*FPS)+2; out=['closed']*n
    M={'M':'closed','P':'closed','B':'closed','OW':'o','UW':'o','W':'o','OY':'o','AA':'open','AE':'open','AH':'open','EH':'open','AY':'open'}
    for k in range(n):
        t=(k+0.5)/FPS
        for p,s,e in phones:
            if s<=t<e: out[k]=M.get(p,'mid'); break
    for p,s,e in phones:
        if p in 'MPB' and not any(s<=(k+0.5)/FPS<e for k in range(n)): out[min(n-1,int(round((s+e)/2*FPS-0.5)))]='closed'
    return out
# ---- cameras. node: (t, scale, x, y) = where the anchor (face) sits on screen
def cam_path(nodes,ts):
    n=np.array(nodes,float); f=lambda c,v:PchipInterpolator(n[:,0],v)(np.clip(ts,n[0,0],n[-1,0]))
    return np.exp(f(1,np.log(n[:,1]))),f(2,n[:,2]),f(3,n[:,3])
w=lambda take,p,k=0:WD(take,p,k)['s']
A,B,C,G='NAV_toma_camara','NAV_toma_camara02','NAV_toma_camara03','NAV_glitch'
PIX=[(0,1.70,540,930),(0.10,1.56,540,925),(0.45,1.20,540,912),(0.75,1.15,540,908),(2.55,1.24,540,905),(2.86,1.26,540,900),(3.25,1.50,540,860),(6.10,1.62,540,870),(6.42,1.58,540,868),(6.85,1.20,540,850),(7.75,1.23,540,850),(8.55,1.36,540,860),(9.05,1.55,540,880),(9.30,2.10,540,910),(9.42,2.90,540,935),(9.50,3.70,540,950)]
g,nx,sp=w(A,'google'),w(A,'netflix'),w(A,'spotify')
CAM={A:[(R0,2.35,540,930),(R0+.07,2.12,540,915),(R0+.20,1.66,540,875),(R0+.40,1.27,540,835),(R0+.65,1.10,540,812),(10.805,1.09,540,806),(12.5,1.17,540,795),(g-.42,1.21,540,782),(g+.12,1.27,540,645),(nx-.28,1.30,540,640),(nx+.10,1.37,540,630),(sp-.30,1.40,540,627),(sp+.10,1.48,540,618),(17.78,1.51,540,618),(17.93,1.60,540,650),(T2,2.35,540,760)],
     B:[(T2,1.00,540,800),(T2+.10,1.14,540,800),(T2+.32,1.245,540,795),(w(B,'es')-.12,1.30,540,785),(w(B,'es')+.30,1.47,540,765),(21.12,1.52,540,760),(21.24,1.40,540,770),(T3,1.00,540,800)],
     C:[(T3,1.85,540,820),(T3+.10,1.46,540,808),(T3+.32,1.21,540,795),(T3+.60,1.17,540,792),(w(C,'y')-.22,1.29,540,780),(w(C,'y')+.22,1.07,540,800),(24.8,1.04,540,802),(25.12,1.06,540,800),(GL,1.30,540,790)],
     G:[(TG,1.13,540,800),(w(G,'el')-.10,1.22,540,790),(w(G,'el')+.18,1.36,540,772),(w(G,'seguro')-.10,1.42,540,765),(w(G,'seguro')+.14,1.58,540,745),(EC-.17,1.655,540,741),(EC,2.4,540,800)]}
PARTS=[(A,R0,T2),(B,T2,T3),(C,T3,GL),(G,TG,EC)]
PFACE=(537,700)
def export(path,platecams):
    n=int(round(END*FPS)); k=np.arange(int(round(R0*FPS))); s_,fx,fy=cam_path(PIX,(k+.3)/FPS); cam=[]
    for a,b,c in zip(s_,fx,fy):
        tx=np.clip(b-((PFACE[0]-540)*a+540),-(540*a-540),540*a-540); ty=np.clip(c-((PFACE[1]-960)*a+960),-(960*a-960),960*a-960); cam.append([round(float(a),4),round(float(tx),2),round(float(ty),2)])
    pc={c[0]:c[1:] for c in platecams}
    for q in range(len(cam),n): cam.append(pc.get(q,[1,540,960]))
    json.dump(dict(fps=FPS,frames=n,R0=R0,T2=T2,T3=T3,GL=GL,TG=TG,EC=EC,END=END,mouth=mouth(),cam=cam,caps=[dict(text=c['text'],s=round(c['s'],3),e=round(c['e'],3)) for c in caps],words=words),open(path,'w'),ensure_ascii=False)
if __name__=='__main__':
    for x in words: print(f"{x['take'][-8:]:>8s} {x['w']:14s} {x['s']:6.2f} {x['e']:6.2f}")
    print([ (c['text'],round(c['s'],2),round(c['e'],2)) for c in caps])
    for t,a,b in PARTS: print(t,'video',round(vmap(t,a),3),'->',round(vmap(t,b-1/30),3))
