"""Trim gaps of the EP05 VO and build timeline.json (segments, word ids, mouth array)."""
import numpy as np, soundfile as sf, json, re, subprocess
RAW = 'raw/voz.wav'; CLEAN = 'work/voz_clean.wav'; OUT_WAV = '/home/claude/v5/public/vo_trim.wav'
FPS = 30

x, sr = sf.read(RAW)
if x.ndim > 1: x = x.mean(1)
hop = int(sr * 0.01); n = len(x) // hop
db = 20 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9)
thr = db.max() - 38
act = db > thr
segs = []; start = None; last = None
for i, a in enumerate(act):
    if a:
        if start is None: start = i
        elif i - last > 35: segs.append((start, last)); start = i
        last = i
if start is not None: segs.append((start, last))
segs = [(s / 100, e / 100) for s, e in segs if e - s > 8]
assert len(segs) == 21, len(segs)

TEXT = [
    "¿Dónde guardas tus contraseñas?", "¿En una nota del celular?", "¿La misma para todo?",
    "Un gestor de contraseñas te crea una distinta y segura para cada cuenta,", "y tú solo recuerdas una.",
    "Esto es Vaultwarden:", "tu propio gestor de contraseñas, en tu propio servidor.",
    "Funciona con las apps oficiales de Bitwarden:", "la extensión del navegador,", "el celular y la computadora.",
    "Mira: guardo una contraseña en mi servidor… y la extensión me la llena sola.",
    "Y la genera por mí: larga, con símbolos, imposible de adivinar.",
    "Todo se cifra en tu equipo antes de llegar al servidor:", "sin la contraseña maestra, nadie lo puede leer.",
    "Ojo: si se te olvida la contraseña maestra,", "no hay «olvidé mi contraseña».", "Y haz copias de seguridad.",
    "Por ahora lo estoy probando en mi laptop con Docker.",
    "Para usarlo fuera de casa necesita HTTPS: eso viene cuando tenga el servidor.",
    "¿Tú dónde guardas tus contraseñas?", "Te leo.",
]
LINE_OF = [0, 0, 0, 1, 1, 2, 2, 3, 3, 3, 4, 5, 6, 6, 7, 7, 7, 8, 8, 9, 9]

# --- trim: keep each segment with padding, compress gaps ---
PRE, POST = 0.08, 0.14
pieces = []; t_out = 0.30; mapping = []
for k, (a, b) in enumerate(segs):
    if k > 0:
        same = LINE_OF[k] == LINE_OF[k - 1]
        orig_gap = a - segs[k - 1][1]
        gap = min(orig_gap, 0.26 if same else 0.42)
        if k in (1, 2): gap = min(orig_gap, 0.34)   # the three opening questions keep some air
        t_out += gap - (PRE + POST) if gap > PRE + POST else 0
    s0 = max(0, a - PRE); s1 = b + POST
    mapping.append(dict(src=(s0, s1), dst=t_out, a=a, b=b))
    t_out += s1 - s0
TOTAL_VO = t_out

y, sr2 = sf.read(CLEAN)
if y.ndim > 1: y = y.mean(1)
out = np.zeros(int((TOTAL_VO + 0.2) * sr2))
fade = int(0.012 * sr2)
for m in mapping:
    s0, s1 = m['src']; seg = y[int(s0 * sr2):int(s1 * sr2)].copy()
    seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
    d0 = int(m['dst'] * sr2); out[d0:d0 + len(seg)] += seg
sf.write(OUT_WAV, out, sr2)


def to_out(t):  # source time -> output time
    for m in mapping:
        s0, s1 = m['src']
        if s0 <= t <= s1: return m['dst'] + (t - s0)
    raise ValueError(t)


# --- syllables ---
V = "aeiouáéíóúü"
STRONG = "aeoáéó"
def syl(word):
    w = word.lower()
    w = w.replace('https', 'hache te te pe ese').replace('apps', 'aps').replace('vaultwarden', 'vol uor den').replace('bitwarden', 'bit uor den').replace('docker', 'do quer').replace('laptop', 'lap top')
    n = 0
    for part in w.split():
        prev = None
        for ch in part:
            if ch in V:
                if prev is None or (prev in STRONG and ch in STRONG): n += 1
                prev = ch
            else:
                prev = None
    return max(1, n)


words = []
for k, (txt, (a, b)) in enumerate(zip(TEXT, segs)):
    toks = txt.split()
    sy = [syl(re.sub(r'[^\wáéíóúüñ]', '', t) or 'a') for t in toks]
    tot = sum(sy); acc = 0
    oa, ob = to_out(a), to_out(b)
    for t, s in zip(toks, sy):
        ws = oa + (ob - oa) * acc / tot; acc += s; we = oa + (ob - oa) * acc / tot
        words.append(dict(seg=k, w=t, start=round(ws, 3), end=round(we, 3)))

# ids
def w_at(seg, idx): return [w for w in words if w['seg'] == seg][idx]
def word(seg, needle, nth=0):
    c = [w for w in words if w['seg'] == seg and needle.lower() in w['w'].lower()]
    return c[nth]
timeline = []
def add(id_, w0, w1=None):
    w1 = w1 or w0
    timeline.append(dict(id=id_, start=w0['start'], end=w1['end']))
for k in range(21):
    ws = [w for w in words if w['seg'] == k]
    add(f'seg{k}', ws[0], ws[-1])
add('donde', word(0, 'Dónde')); add('nota', word(1, 'nota')); add('celular', word(1, 'celular')); add('misma', word(2, 'misma')); add('todo', word(2, 'todo'))
add('gestor', word(3, 'gestor')); add('distinta', word(3, 'distinta')); add('segura', word(3, 'segura')); add('cada', word(3, 'cada'), word(3, 'cuenta'))
add('solo', word(4, 'solo')); add('una', word(4, 'una'))
add('esto', word(5, 'Esto')); add('vw', word(5, 'Vaultwarden'))
add('propio1', word(6, 'propio')); add('servidor1', word(6, 'servidor'))
add('funciona', word(7, 'Funciona')); add('oficiales', word(7, 'oficiales')); add('bitwarden', word(7, 'Bitwarden'))
add('extension', word(8, 'extensión')); add('navegador', word(8, 'navegador')); add('celular2', word(9, 'celular')); add('compu', word(9, 'computadora'))
add('mira', word(10, 'Mira')); add('guardo', word(10, 'guardo')); add('servidor2', word(10, 'servidor')); add('llena', word(10, 'llena')); add('sola', word(10, 'sola'))
add('genera', word(11, 'genera')); add('larga', word(11, 'larga')); add('simbolos', word(11, 'símbolos')); add('imposible', word(11, 'imposible')); add('adivinar', word(11, 'adivinar'))
add('cifra', word(12, 'cifra')); add('equipo', word(12, 'equipo')); add('servidor3', word(12, 'servidor')); add('maestra1', word(13, 'maestra')); add('nadie', word(13, 'nadie')); add('leer', word(13, 'leer'))
add('ojo', word(14, 'Ojo')); add('olvida', word(14, 'olvida')); add('maestra2', word(14, 'maestra')); add('nohay', word(15, 'no'), word(15, 'hay')); add('olvide', word(15, 'olvidé'), word(15, 'contraseña'))
add('copias', word(16, 'copias')); add('seguridad', word(16, 'seguridad'))
add('porahora', word(17, 'Por')); add('laptop', word(17, 'laptop')); add('docker', word(17, 'Docker'))
add('fuera', word(18, 'fuera')); add('https', word(18, 'HTTPS')); add('viene', word(18, 'viene')); add('servidor4', word(18, 'servidor'))
add('tu', word(19, 'Tú')); add('teleo', word(20, 'Te'), word(20, 'leo.'))

END_PAD = 2.3
frames = int(round((TOTAL_VO + END_PAD) * FPS))
# mouth from trimmed clean audio
z, _ = sf.read(OUT_WAV)
hopf = sr2 // FPS
mouth = []
peak = None
env = [20 * np.log10(np.sqrt(np.mean(z[i * hopf:(i + 1) * hopf] ** 2)) + 1e-9) if (i + 1) * hopf <= len(z) else -120 for i in range(frames)]
peak = max(env)
for i, v in enumerate(env):
    mouth.append(2 if v > peak - 17 else 1 if v > peak - 25 else 0)
json.dump(dict(timeline=timeline, words=words, mouth=mouth, frames=frames, vo=TOTAL_VO), open('/home/claude/v5/src/timeline.json', 'w'), ensure_ascii=False)
print('VO', round(TOTAL_VO, 2), 'frames', frames)
for t in timeline:
    if not t['id'].startswith('seg'): print(t['id'], t['start'], t['end'])
