"""Self-synthesized royalty-free SFX for the pixel series."""
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000
OUT = '/home/claude/v5/public/'
rng = np.random.default_rng(7)
def t(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=None):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if r: nr = int(r * SR); e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def save(name, x, peak=0.9):
    x = x / (np.abs(x).max() + 1e-9) * peak
    sf.write(OUT + name + '.wav', np.stack([x, x], 1).astype(np.float32), SR)
def sweep(f0, f1, d, shape='sin'):
    tt = t(d); f = f0 * (f1 / f0) ** (tt / d); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if shape == 'sin' else np.sign(np.sin(ph))
def noise(d): return rng.standard_normal(int(d * SR))

# whooshes
for name, d, lo, hi in [('whoosh', 0.45, 300, 3500), ('whoosh_fast', 0.28, 600, 5000)]:
    n = noise(d); tt = t(d); out = np.zeros_like(n); chunk = 480
    for i in range(0, len(n), chunk):
        p = i / len(n); fc = lo + (hi - lo) * np.sin(np.pi * p)
        out[i:i + chunk] = bp(n[i:i + chunk + 0], max(80, fc * 0.6), min(20000, fc * 1.4))[:len(out[i:i + chunk])]
    e = np.sin(np.pi * tt / d) ** 2
    save(name, lp(out * e, 8000), 0.8)
# impact
d = 0.7; tt = t(d)
x = sweep(140, 38, d) * np.exp(-tt * 6) + 0.6 * hp(noise(d), 1500) * np.exp(-tt * 40)
save('impact', x, 0.95)
# sub drop
d = 0.9; tt = t(d); save('sub_drop', sweep(90, 28, d) * np.exp(-tt * 3.5) * env(len(tt), 0.01), 0.9)
# pop / blip
d = 0.09; tt = t(d); save('pop', sweep(700, 1500, d) * np.exp(-tt * 40) * env(len(tt), 0.002), 0.7)
d = 0.07; tt = t(d); save('blip', (np.sin(2 * np.pi * 1400 * tt) + 0.4 * np.sin(2 * np.pi * 2800 * tt)) * np.exp(-tt * 55), 0.6)
# tick + key
d = 0.03; tt = t(d); save('tick', hp(noise(d), 3000) * np.exp(-tt * 300), 0.5)
for i in range(3):
    d = 0.06; tt = t(d); save(f'key{i}', bp(noise(d), 1800 + i * 500, 5000) * np.exp(-tt * (120 + i * 30)) + 0.3 * np.sin(2 * np.pi * (180 + 40 * i) * tt) * np.exp(-tt * 90), 0.55)
# glitch
d = 0.32; x = np.zeros(int(d * SR)); pos = 0
while pos < len(x):
    L = int(rng.uniform(0.01, 0.04) * SR); f = rng.choice([110, 220, 440, 880, 1760])
    seg = np.sign(np.sin(2 * np.pi * f * np.arange(L) / SR)) * rng.uniform(0.3, 1)
    if rng.random() < 0.35: seg = noise(L / SR)
    x[pos:pos + L] = seg[:len(x[pos:pos + L])]; pos += L
save('glitch', lp(x, 7000) * env(len(x), 0.002, 0.05), 0.55)
# riser
d = 1.6; tt = t(d); x = 0.6 * sweep(200, 1600, d) + hp(noise(d), 2500) * (tt / d)
save('riser', x * (tt / d) ** 2, 0.7)
# ding / chime / success
d = 0.8; tt = t(d); save('ding', (np.sin(2 * np.pi * 1320 * tt) + 0.5 * np.sin(2 * np.pi * 1980 * tt) + 0.2 * np.sin(2 * np.pi * 2640 * tt)) * np.exp(-tt * 6) * env(len(tt), 0.002), 0.6)
x = np.zeros(int(0.9 * SR))
for i, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0]):
    tt = t(0.5); s = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt)) * np.exp(-tt * 8); o = int(i * 0.07 * SR); x[o:o + len(s)] += s
save('success', x, 0.6)
# error buzz
d = 0.35; tt = t(d); save('error', lp(np.sign(np.sin(2 * np.pi * 110 * tt)) + 0.5 * np.sign(np.sin(2 * np.pi * 116 * tt)), 2500) * env(len(tt), 0.005, 0.06), 0.55)
# lock click (two-part metallic)
x = np.zeros(int(0.25 * SR))
for o, f in [(0, 2600), (0.07, 1800)]:
    tt = t(0.08); s = (bp(noise(0.08), f * 0.7, f * 1.4) + 0.6 * np.sin(2 * np.pi * f * tt)) * np.exp(-tt * 90); i = int(o * SR); x[i:i + len(s)] += s
save('lock', x, 0.75)
# toggle
d = 0.12; tt = t(d); save('toggle', (np.sin(2 * np.pi * 900 * tt) * (tt < 0.04) + np.sin(2 * np.pi * 1350 * tt) * (tt >= 0.05)) * np.exp(-tt * 25), 0.55)
# swish zing
d = 0.25; tt = t(d); save('zing', hp(noise(d), 4000) * np.sin(np.pi * tt / d) ** 3 + 0.25 * sweep(2000, 5000, d) * np.sin(np.pi * tt / d), 0.5)
# mallet
for name, f in [('mallet', 660), ('mallet_hi', 990)]:
    d = 0.5; tt = t(d); save(name, (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt * 30)) * np.exp(-tt * 9) * env(len(tt), 0.002), 0.55)
# sleigh bells (jingle shake)
d = 1.0; x = np.zeros(int(d * SR))
for k in range(14):
    o = int((k * 0.065 + rng.uniform(0, 0.015)) * SR); L = int(0.12 * SR); tt = np.arange(L) / SR
    s = sum(np.sin(2 * np.pi * f * tt + rng.uniform(0, 6)) for f in rng.uniform(3500, 7500, 5)) * np.exp(-tt * 35) + 0.4 * hp(noise(0.12), 6000) * np.exp(-tt * 60)
    s *= 0.6 + 0.4 * np.sin(np.pi * k / 14)
    x[o:o + L] += s[:len(x[o:o + L])]
save('bells', x, 0.5)
# paper/notification ping
d = 0.5; tt = t(d); save('notify', (np.sin(2 * np.pi * 1760 * tt) * (tt < 0.12) + np.sin(2 * np.pi * 2349 * tt) * (tt >= 0.1)) * np.exp(-tt * 9), 0.5)
print('ok')
