import sys, subprocess, numpy as np, soundfile as sf
sys.path.insert(0,'/home/claude/lm')
from scipy.signal import firwin2, fftconvolve, correlate, butter, sosfiltfilt
from voice import load, ltas, third, CS, sr
import tl
NAV='/home/claude/nav/'; PUB='/home/claude/v5/public/'; N=int(tl.END*sr)+sr//2
def curve(x):
    f,P=ltas(x); d=third(f,P,CS); m=(CS>=315)&(CS<=2000); return d-d[m].mean()
REF=curve(load('/mnt/user-data/outputs/Cesar-voz-muestra-clonacion.mp3'))
def match_eq(x,amt=1.0,lo=-12,hi=5):
    d=np.convolve(np.pad(REF-curve(x),1,mode='edge'),[.25,.5,.25],'valid')*amt
    d=np.clip(d,lo,hi); d[(CS>=2500)&(CS<=5000)]+=1.0                       # a touch of presence
    f=np.r_[0,45,CS,16000,sr/2]; g=np.r_[-30,-18,d,d[-1]*0.5,-6]
    h=firwin2(4097,f/(sr/2),10**(np.interp(f,f,g)/20)); return fftconvolve(x,h,'same')
def ff(x,af):
    sf.write('/tmp/i.wav',x,sr,subtype='FLOAT'); subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/i.wav','-af',af,'-c:a','pcm_f32le','/tmp/o.wav'],check=True)
    y=sf.read('/tmp/o.wav')[0]; y=np.pad(y,(0,max(0,len(x)-len(y))))[:len(x)]
    c=correlate(y,x,'full',method='fft'); k=int(np.argmax(c))-(len(x)-1)      # undo the filter's own delay
    return np.roll(y,-k),k/sr*1000
def lufs(x):
    sf.write('/tmp/l.wav',np.stack([x,x],1),sr); r=subprocess.run(['ffmpeg','-hide_banner','-i','/tmp/l.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return float([l for l in r.split('\n') if l.strip().startswith('I:')][-1].split()[1])
takes={}
for t in ['voz_pixel','NAV_toma_camara','NAV_toma_camara02','NAV_toma_camara03','NAV_glitch']:
    x=load(NAV+t+('.mp3' if t=='voz_pixel' else '.mp4')); real=t!='voz_pixel'
    y=match_eq(x,1.0 if real else 0.5,-12 if real else -4,5 if real else 3)
    y,k1=ff(y,('afftdn=nf=-38:nr=9,' if real else '')+'deesser=i=0.3,acompressor=threshold=-22dB:ratio=2.6:attack=6:release=120:knee=6:makeup=1')
    ph=[p for p in tl.PH if p[0]==t]; g=np.concatenate([y[int(p[1]*sr):int(p[2]*sr)] for p in ph]); L=lufs(g); takes[t]=y*10**((-17.0-L)/20)
    print(f'{t:18s} filter delay removed {k1:5.1f} ms | loudness {L:.1f} -> -17.0 LUFS')
voice=np.zeros(N)
for t,a,b,o in tl.PH:
    y=takes[t]; i0=int((a-0.09)*sr); i1=int((b+0.20)*sr); i0=max(0,i0); s=y[i0:i1].copy(); n1,n2=int(0.03*sr),int(0.13*sr)
    s[:n1]*=np.linspace(0,1,n1)**2; s[-n2:]*=np.linspace(1,0,n2)**2; j=int(round((o-a)*sr))+i0; voice[max(j,0):max(j,0)+len(s)]+=s[max(-j,0):]
# short echo tail on "seguro" so the glitch part dissolves into the end card
w=tl.WD('NAV_glitch','seguro'); a,b=int(w['s']*sr),int((w['e']+0.05)*sr); tail=sosfiltfilt(butter(2,[300,2800],btype='band',fs=sr,output='sos'),voice[a:b])
for d,gn in ((0.24,.20),(0.48,.10),(0.72,.05)): j=a+int(d*sr); voice[j:j+len(tail)]+=tail*gn
sf.write(PUB+'nav3_voice.wav',voice,sr)
# ================= music =================
B=0.4; NOTE={'C3':130.81,'D3':146.83,'Eb3':155.56,'F3':174.61,'G3':196.0,'C5':523.25,'D5':587.33,'Eb5':622.25,'E5':659.25,'F5':698.46,'G5':783.99,'C6':1046.5,'E6':1318.5,'G6':1568.0,'C2':65.41,'G2':98.0,'Ab2':103.83}
def sq(f,d,duty=.25,v=.18,dec=2.2):
    t=np.arange(int(d*sr))/sr; return np.where((t*f)%1<duty,1.0,-1.0)*v*np.minimum(1,t/.005)*np.exp(-t*dec)*np.clip((d-t)/.02,0,1)
def tri(f,d,v=.22):
    t=np.arange(int(d*sr))/sr; return (2*np.abs(2*((t*f)%1)-1)-1)*v*np.clip((d-t)/.02,0,1)
rng=np.random.default_rng(1)
def bell(v=.1,d=.06,dec=60): n=rng.standard_normal(int(d*sr)); t=np.arange(len(n))/sr; return np.diff(np.r_[0,n])*np.exp(-t*dec)*v
mus=np.zeros(N+sr)
def put(buf,s,t): i=int(t*sr); buf[i:i+len(s)]+=s[:max(0,len(buf)-i)]
h1=[('E5',1),('E5',1),('E5',2),('E5',1),('E5',1),('E5',2),('E5',1),('G5',1),('C5',1.5),('D5',.5),('E5',4),('F5',1),('F5',1),('F5',1.5),('F5',.5),('F5',1),('E5',1),('E5',1),('E5',.5),('E5',.5)]
mel=h1+[('E5',1),('D5',1),('D5',1),('E5',1),('D5',2),('G5',2)]+h1+[('G5',1),('G5',1),('F5',1),('D5',1),('C5',4)]
cho=['C3','C3','C3','C3','F3','C3','D3','G3','C3','C3','C3','C3','F3','C3','G3','C3']
t=0.0; main=np.zeros(N+sr)
for n,d in mel: put(main,sq(NOTE[n],d*B*.95),t); put(main,sq(NOTE[n]*2,d*B*.9,.5,.04),t); t+=d*B
for b,c in enumerate(cho):
    for q in range(4): put(main,tri(NOTE[c]*(1 if q%2==0 else 1.5),B*.9),(b*4+q)*B)
for k in range(128): put(main,bell(.10 if k%2==0 else .06),k*B/2)
# tape stop into the glitch
i0=int(tl.GL*sr); n=int(.28*sr); u=np.linspace(0,1,n); pos=i0+np.cumsum((1-u)**1.3); stop=np.interp(pos,np.arange(len(main)),main)*(1-u)**.5
mus[:i0]=main[:i0]; mus[i0:i0+n]=stop
# glitch: the same tune in a minor key, darker, over a pulse
dark=np.zeros(N+sr); t=tl.TG+0.05
for n_,d in [('Eb5',1),('Eb5',1),('Eb5',2),('Eb5',1),('Eb5',1),('Eb5',2)]: put(dark,sq(NOTE[n_]/2,d*B*.95,.5,.10,1.4),t); t+=d*B
for k in range(16): put(dark,sq(NOTE['C2' if k<8 else 'Ab2']*(1 if k<8 else 1),B/2*.8,.5,.26,7),tl.TG+0.05+k*B/2)
dark=sosfiltfilt(butter(2,1500,btype='low',fs=sr,output='sos'),dark)
for k in range(8): put(dark,bell(.05,.03,120),tl.TG+0.05+k*B)
mus+=dark*1.25
# end card: resolve in major
t=tl.EC+0.02
for n_,d in [('G5',1),('G5',1),('F5',1),('D5',1),('C5',4)]: put(mus,sq(NOTE[n_],d*B*(.95 if d<4 else 1.1),.25,.18,2.2 if d<4 else 1.1),t); put(mus,sq(NOTE[n_]*2,d*B*.9,.5,.05),t); t+=d*B
for q,c in enumerate(['G3','G3','G3','G3','C3','C3','C3','C3']): put(mus,tri(NOTE[c]*(1 if q%2==0 else 1.5),B*.9),tl.EC+.02+q*B)
for k in range(8): put(mus,bell(.10 if k%2==0 else .06),tl.EC+.02+k*B/2)
for k,n_ in enumerate(['C6','E6','G6','C6','E6','G6']): put(mus,sq(NOTE[n_],.22,.5,.06,8),tl.EC+1.62+k*.1)
mus=mus[:N]/np.abs(main).max()*.8
# side-chain: music breathes with the voice
hop=480; e=np.array([np.sqrt(np.mean(voice[i*hop:(i+1)*hop]**2)) for i in range(N//hop)]); act=(20*np.log10(e+1e-9)>-42).astype(float)
g=np.zeros(len(act)); cur=.42
for i,v in enumerate(act):
    tt=i*hop/sr; hi=.42 if tt<.3 else .34 if tt>tl.EC-.05 else .26; tgt=.125 if v else hi; tau=.05 if tgt<cur else .22; cur+=(tgt-cur)*(1-np.exp(-(hop/sr)/tau)); g[i]=cur
g=np.interp(np.arange(N)/hop,np.arange(len(g)),g); fade=np.clip((tl.END-np.arange(N)/sr)/.5,0,1)
sf.write(PUB+'nav3_music.wav',mus*g*fade,sr); print('voice peak %.2f'%np.abs(voice).max(),'music peak %.2f'%np.abs(mus*g).max())
