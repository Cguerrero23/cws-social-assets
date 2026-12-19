"""EP06: segment ElevenLabs VO, tighten gaps, build src/timeline6.json."""
import numpy as np, soundfile as sf, json, re
RAW = '/home/claude/ep06/vo.wav'; OUT_WAV = '/home/claude/v5/public/vo_ep06.wav'; FPS = 30
x, sr = sf.read(RAW)
if x.ndim > 1: x = x.mean(1)
hop = int(sr * 0.01); n = len(x) // hop
db = 20 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9)
act = db > db.max() - 30
segs = []; start = None; last = None
for i, a in enumerate(act):
    if a:
        if start is None: start = i
        elif i - last > 18: segs.append((start, last)); start = i
        last = i
segs.append((start, last))
segs = [(s / 100, e / 100) for s, e in segs if e - s > 8]
TEXT = [
 "¿Y si pudieras bloquear anuncios en todos los equipos de tu casa, de una vez?",
 "Eso hace Pi-hole:", "un bloqueador de anuncios para toda tu red.",
 "Funciona como tu DNS:", "cuando un equipo pide un servidor de anuncios o rastreo,", "Pi-hole lo bloquea antes de que llegue.",
 "Sirve para la laptop, el celular y hasta la smart TV,", "sin instalar nada en cada uno.",
 "Mira el panel:", "todo lo que bloqueó hoy.",
 "Seamos claros:", "los anuncios de YouTube casi siempre pasan, porque vienen del mismo servidor que los videos.",
 "Pero en muchas páginas cambia todo:", "yo lo uso en sitios de anime y de películas que te llenan de anuncios cada vez que tocas algo…",
 "y con Pi-hole,", "se acabó.",
 "Para que funcione en toda la casa tiene que estar encendido siempre…", "otra razón para mi servidor.",
 "¿Cuántos anuncios crees que te bloquea en un día?",
 "Y con esto cierro la serie", "self-hosting.", "Lo que viene:", "ciberseguridad, con herramientas que de verdad te protegen.", "Te leo.",
]
LINE = [0,1,1,2,2,2,3,3,4,4,5,5,6,6,6,6,7,7,8,9,9,9,9,9]
assert len(segs) == len(TEXT), len(segs)
PRE, POST = 0.06, 0.12
mapping = []; t_out = 0.25
for k, (a, b) in enumerate(segs):
    if k > 0:
        og = a - segs[k-1][1]
        gap = min(og, 0.22 if LINE[k] == LINE[k-1] else 0.34)
        if k == 15: gap = min(og, 0.30)   # beat before "se acabó"
        t_out += max(0, gap - (PRE + POST))
    s0 = max(0, a - PRE); s1 = b + POST
    mapping.append(dict(src=(s0, s1), dst=t_out)); t_out += s1 - s0
TOTAL = t_out
out = np.zeros(int((TOTAL + 0.3) * sr)); fade = int(0.01 * sr)
for m in mapping:
    s0, s1 = m['src']; seg = x[int(s0*sr):int(s1*sr)].copy()
    seg[:fade] *= np.linspace(0,1,fade); seg[-fade:] *= np.linspace(1,0,fade)
    d0 = int(m['dst']*sr); out[d0:d0+len(seg)] += seg
sf.write(OUT_WAV, out, sr)
def to_out(t):
    for m in mapping:
        if m['src'][0] - 1e-6 <= t <= m['src'][1] + 1e-6: return m['dst'] + t - m['src'][0]
    raise ValueError(t)
V = "aeiouáéíóúü"; STRONG = "aeoáéó"
def syl(w):
    w = w.lower().replace('pi-hole','pai jol').replace('dns','de ene ese').replace('youtube','iu tub').replace('smart','es mart').replace('tv','ti vi').replace('self-hosting','self jos ting').replace('-',' ')
    n = 0
    for part in w.split():
        prev = None
        for ch in part:
            if ch in V:
                if prev is None or (prev in STRONG and ch in STRONG): n += 1
                prev = ch
            else: prev = None
    return max(1, n)
words = []
for k, (txt, (a, b)) in enumerate(zip(TEXT, segs)):
    toks = txt.split(); sy = [syl(re.sub(r'[^\wáéíóúüñ-]', '', t) or 'a') for t in toks]
    tot = sum(sy); acc = 0; oa, ob = to_out(a), to_out(b)
    for t, s_ in zip(toks, sy):
        ws = oa + (ob-oa)*acc/tot; acc += s_; we = oa + (ob-oa)*acc/tot
        words.append(dict(seg=k, w=t, start=round(ws,3), end=round(we,3)))
timeline = []
def W(seg, needle, nth=0): return [w for w in words if w['seg']==seg and needle.lower() in w['w'].lower()][nth]
def add(i, w0, w1=None): timeline.append(dict(id=i, start=w0['start'], end=(w1 or w0)['end']))
for k in range(len(TEXT)):
    ws = [w for w in words if w['seg']==k]; add(f'seg{k}', ws[0], ws[-1])
for i, sg, nd, *rest in [
 ('bloquear',0,'bloquear'),('anuncios0',0,'anuncios'),('todos',0,'todos'),('casa',0,'casa'),('unavez',0,'una',None),
 ('pihole1',1,'Pi-hole'),('toda',2,'toda'),('red',2,'red'),
 ('dns',3,'DNS'),('pide',4,'pide'),('rastreo',4,'rastreo'),('bloquea',5,'bloquea'),('llegue',5,'llegue'),
 ('laptop',6,'laptop'),('celular',6,'celular'),('tv',6,'TV'),('nada',7,'nada'),
 ('panel',8,'panel'),('hoy',9,'hoy'),('claros',10,'claros'),('youtube',11,'YouTube'),('pasan',11,'pasan'),('mismo',11,'mismo'),
 ('paginas',12,'páginas'),('anime',13,'anime'),('peliculas',13,'películas'),('llenan',13,'llenan'),('tocas',13,'tocas'),
 ('pihole2',14,'Pi-hole'),('acabo',15,'acabó'),('encendido',16,'encendido'),('siempre',16,'siempre'),('servidor',17,'servidor'),
 ('cuantos',18,'Cuántos'),('dia',18,'día'),('cierro',19,'cierro'),('selfh',20,'self'),('viene',21,'viene'),('ciber',22,'ciberseguridad'),('protegen',22,'protegen'),
]:
    add(i, W(sg, nd))
add('teleo', W(23,'Te'), W(23,'leo'))
END_PAD = 2.4; frames = int(round((TOTAL + END_PAD) * FPS))
hopf = sr // FPS
env = [20*np.log10(np.sqrt(np.mean(out[i*hopf:(i+1)*hopf]**2))+1e-9) if (i+1)*hopf <= len(out) else -120 for i in range(frames)]
pk = max(env); mouth = [2 if v > pk-17 else 1 if v > pk-25 else 0 for v in env]
json.dump(dict(timeline=timeline, words=words, mouth=mouth, frames=frames, vo=TOTAL), open('/home/claude/v5/src/timeline6.json','w'), ensure_ascii=False)
print('VO', round(TOTAL,2), 'frames', frames)
for k in range(len(TEXT)): t=[e for e in timeline if e['id']==f'seg{k}'][0]; print(k, t['start'], t['end'], TEXT[k][:40])
