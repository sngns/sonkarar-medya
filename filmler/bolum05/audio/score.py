# Bölüm 3 — sentetik müzik + efektler (telifsiz, numpy). 96 bpm, Re minör.
# Çıktı: music.wav ve sfx.wav (48 kHz stereo, 60 sn)
import numpy as np, soundfile as sf, os
from scipy.signal import butter, sosfilt
SR = 48000; DUR = 75.0; N = int(SR * DUR); B = 60 / 96
OUT = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(3)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def adsr(n, a, r):
    e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, min(n, int(r * SR)))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
class Track:
    def __init__(s): s.L = np.zeros(N); s.R = np.zeros(N)
    def add(s, x, t, g=1.0, pan=0.0):
        i = int(t * SR); x = x[:max(0, N - i)]
        if i < 0 or len(x) == 0: return
        s.L[i:i + len(x)] += x * g * np.sqrt((1 - pan) / 2) * 1.414
        s.R[i:i + len(x)] += x * g * np.sqrt((1 + pan) / 2) * 1.414
    def st(s): return np.stack([s.L, s.R], 1)

# —— Enstrümanlar ——
def celesta(m, d=1.6):
    t = tt(d); f = hz(m)
    x = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * dk) for k, a, dk in [(1, 1, 2.2), (2.01, .35, 5), (3.98, .18, 9), (5.4, .08, 14)])
    return x * adsr(len(t), .003, .3) * .5
def harp(m, d=2.2):
    t = tt(d); f = hz(m)
    x = sum(a * np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * (1.2 + k * .9)) for k, a in [(1, 1), (2, .45), (3, .22), (4, .1), (5, .05)])
    return x * adsr(len(t), .004, .25) * .45
def pad(ms, d, cut=1800, g=.12, att=.8):
    t = tt(d); x = np.zeros(len(t))
    for m in ms:
        for det in (-.12, 0, .12):
            ph = 2 * np.pi * hz(m + det) * t; x += (2 * ((ph / (2 * np.pi)) % 1) - 1) * .33
    return lp(x, cut, 2) * adsr(len(t), att, min(1.2, d * .4)) * g
def strings(ms, d, g=.14):
    t = tt(d); x = np.zeros(len(t))
    for m in ms:
        vib = 1 + .004 * np.sin(2 * np.pi * 5.2 * t)
        for det in (-.08, .08):
            ph = np.cumsum(2 * np.pi * hz(m + det) * vib / SR); x += (2 * ((ph / (2 * np.pi)) % 1) - 1) * .3
    return lp(hp(x, 120), 2600, 2) * adsr(len(t), 1.0, min(1.5, d * .4)) * g
def choir(ms, d, g=.12):
    t = tt(d); x = np.zeros(len(t))
    for m in ms:
        ph = np.cumsum(2 * np.pi * hz(m) * (1 + .006 * np.sin(2 * np.pi * 4.6 * t)) / SR); s = (2 * ((ph / (2 * np.pi)) % 1) - 1)
        x += bp(s, 500, 1100) * .7 + bp(s, 250, 600) * .5
    return x * adsr(len(t), 1.2, 1.2) * g
def horn(m, d, g=.18):
    t = tt(d); ph = np.cumsum(2 * np.pi * hz(m) * (1 + .003 * np.sin(2 * np.pi * 5 * t)) / SR); s = 2 * ((ph / (2 * np.pi)) % 1) - 1
    return lp(s, 900, 2) * adsr(len(t), .25, .8) * g
def timpani(m=38, d=2.5):
    t = tt(d); f = hz(m) * (1 + .15 * np.exp(-t * 12))
    x = np.sin(np.cumsum(2 * np.pi * f / SR)) * np.exp(-t * 1.6) + lp(noise(d), 300) * np.exp(-t * 30) * .4
    return x * .8
def framedrum(d=.4):
    t = tt(d); return (np.sin(2 * np.pi * 95 * t) * np.exp(-t * 14) + bp(noise(d), 200, 1200) * np.exp(-t * 35) * .4) * .5
def tick(hi=True):
    t = tt(.06); return bp(noise(.06), 2500 if hi else 1800, 6000) * np.exp(-t * 120) * .35
def bell(m, d=3):
    t = tt(d); f = hz(m)
    return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * dk) for k, a, dk in [(1, 1, 1.0), (2.76, .5, 2), (5.4, .25, 4), (8.9, .1, 7)]) * .35

M = Track()
motif = [74, 77, 81, 79, 77, 76, 74]
bar = 4 * B
# 0–5.5 kanca: tek çan + celesta motifi, alçak pad
M.add(bell(81), 0.2, .45); M.add(pad([50, 57, 62, 65], 5.5, 1300, .08, .6), 0)
for i, m in enumerate(motif): M.add(celesta(m), .8 + i * B * .6, .4)
# 5.5–12 sepya: seyrek harp
for j, m in enumerate([62, 65, 69, 67, 65, 62, 60]): M.add(harp(m, 3), 5.8 + j * B * 1.4, .3)
# 12–40 sokak: sakin harp ostinatosu, yarım tempoda; kapı açılınca yaylı
prog = [[50, 57, 62, 65, 69], [46, 53, 58, 62, 65], [41, 48, 53, 57, 60], [45, 52, 57, 61, 64]]
k = 0; base = 12.0
while base < 19.0:
    ch = prog[k % 4]; M.add(pad(ch[:4], bar * 1.2, 1400, .06, .8), base)
    for j, q in enumerate([0, 2, 3, 4]): M.add(harp(ch[q] + 12), base + j * B, .32)
    base += bar; k += 1
M.add(strings([50, 57, 62, 65], 9.0, .08), 19.6); M.add(strings([46, 53, 58, 62], 8.0, .08), 28.4)
M.add(strings([45, 52, 57, 61], 7.0, .1), 32.6); M.add(timpani(33), 37.4, .4)
# 40–64 ofis: saat tikleri + alçak yaylı; yalnız kalınca gerilim
for i, ts in enumerate(np.arange(40.4, 52.8, B)): M.add(tick(i % 2 == 0), ts, .4)
M.add(strings([38, 50, 53], 12, .07), 40.4)
M.add(strings([38, 45, 50, 53], 11.5, .1), 52.5)
for i, ts in enumerate(np.arange(53.0, 63.8, B * 2)): M.add(tick(True), ts, .5)
M.add(bell(86), 56.6, .45); M.add(timpani(31), 60.2, .5)
# 64–75 seçim: celesta motifi
M.add(pad([50, 57, 62, 65], 11, 1400, .09, 1.0), 64.0)
for r in range(2):
    for i, m in enumerate(motif): M.add(celesta(m), 64.4 + r * 5.0 + i * B * .5, .5, pan=.2 * ((i % 2) * 2 - 1))
M.add(bell(81), 69.0, .4)
music = M.st()
fade = np.ones(N); fade[int(73.8 * SR):] = np.linspace(1, 0, N - int(73.8 * SR)); music *= fade[:, None]
music /= np.abs(music).max() + 1e-9; music *= .8

# —— Efektler ——
S = Track()
T_KNOCK = 17.6
def amb_city(d): x = lp(noise(d), 500) * .5 + bp(noise(d), 1500, 4000) * .05; return x * adsr(len(x), .4, .4)
def amb_room(d): x = lp(noise(d), 180) * .5 + np.sin(2 * np.pi * 60 * tt(d)) * .02; return x * adsr(len(x), .3, .3)
def birds(t0, t1):
    for ts in np.arange(t0, t1, .9):
        if rng.random() < .55:
            t = tt(.12); f = 3200 + rng.random() * 1500; S.add(np.sin(2 * np.pi * (f + 800 * np.sin(2 * np.pi * 18 * t)) * t) * np.exp(-t * 25) * .08, ts + rng.random() * .4, pan=rng.uniform(-.7, .7))
def step(stone=True):
    t = tt(.12); return (bp(noise(.12), 300 if stone else 150, 2500 if stone else 900) * np.exp(-t * 45) + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 40) * .4) * .5
def chime():
    t = tt(.7); return (np.sin(2 * np.pi * 1760 * t) + .5 * np.sin(2 * np.pi * 2637 * t)) * np.exp(-t * 6) * .12
def creak(d=.9):
    t = tt(d); f = 180 + 120 * np.sin(2 * np.pi * .8 * t); x = np.sin(np.cumsum(2 * np.pi * f / SR)) * (1 + .5 * np.sign(np.sin(2 * np.pi * 34 * t)))
    return bp(x, 200, 2000) * adsr(len(t), .05, .3) * .25
def handle():
    t = tt(.25); return (bp(noise(.25), 1500, 6000) * np.exp(-t * 40) + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 30) * .3) * .4
def bus(d=7):
    t = tt(d); x = np.sin(2 * np.pi * (48 + 10 * t / d) * t) * .4 + lp(noise(d), 250) * .6
    return x * np.clip(1.2 - t / d, 0, 1) * adsr(len(t), .5, 1.5) * .6
def freeze():
    t = tt(.5); return (np.sin(2 * np.pi * 220 * t * (1 - t)) * np.exp(-t * 8) + hp(noise(.5), 3000) * np.exp(-t * 20) * .3) * .35
def whoosh(d=.6):
    t = tt(d); x = bp(noise(d), 400, 3000) * np.sin(np.pi * t / d) ** 2; return x * .3
def paper():
    t = tt(.35); return bp(noise(.35), 2000, 8000) * np.sin(np.pi * t / .35) * .15
def doorslide(d=.8):
    t = tt(d); return (bp(noise(d), 300, 1500) * .3 + np.sin(2 * np.pi * 120 * t) * .05) * adsr(len(t), .1, .3)

S.add(amb_city(12), 0, .45); birds(0, 12)
S.add(amb_city(28), 12.0, .45); birds(12.0, 40.0)
for k in range(13): S.add(step(), 12.2 + k * .4, .3, pan=-.5 + k * .07)
for k in range(3): t = tt(.18); S.add((bp(noise(.18), 150, 900) * np.exp(-t * 30) + np.sin(2 * np.pi * 110 * t) * np.exp(-t * 25) * .5) * .6, T_KNOCK + k * .42, .9)
S.add(creak(1.2), 19.4, .6); S.add(chime(), 20.4); S.add(chime(), 23.8)
for k in range(5): S.add(paper(), 24.0 + k * .45, .5)
S.add(paper(), 37.6, .9)
S.add(amb_room(24), 40.0, .45); S.add(handle(), 39.7, .7); S.add(creak(.8), 39.9, .5)
for k in range(4): S.add(step(False), 40.0 + k * .4, .35, pan=-.5)
S.add(chime(), 41.2); S.add(chime(), 47.2)
for k in range(7): S.add(step(False), 51.0 + k * .45, .3, pan=-.3 - k * .05)
S.add(handle(), 53.0, .5); S.add(creak(.7), 53.2, .4)
S.add(paper(), 56.2, .9); S.add(paper(), 56.7, .7)
for ts in np.arange(65.5, 75, 1.25): S.add(tick(), ts, .4)
sfx = S.st(); sfx /= np.abs(sfx).max() + 1e-9; sfx *= .7
sf.write(os.path.join(OUT, 'music.wav'), music.astype(np.float32), SR)
sf.write(os.path.join(OUT, 'sfx.wav'), sfx.astype(np.float32), SR)
print('ok', music.shape, sfx.shape)
