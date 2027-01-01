# Original arrangement, E minor, dark post-grunge ballad. Runs inside audio.py. Own melody, chords and guitar figure.
from scipy.signal import lfilter
CH = [(40, [52, 59, 64, 67, 71]), (36, [48, 55, 64, 67, 71]), (45, [57, 60, 64, 67, 72]), (47, [54, 59, 63, 66, 71])]          # verse: Em  Cmaj7  Am7  B
CC = [(36, [48, 55, 60, 64, 67]), (38, [50, 57, 62, 66, 69]), (40, [52, 59, 64, 67, 71]), (43, [55, 59, 62, 67, 71])]          # chorus and heavy part: C  D  Em  G
chord = lambda bar: CC[bar % 4] if 24 <= bar < 40 else CH[bar % 4]
def pluck(m, d=1.6, br=.5):                                                                          # clean guitar string (Karplus-Strong)
    n = int(round(SR / hz(m))); L = int(d * SR); x = np.zeros(L); b = rng.uniform(-1, 1, n); x[:n] = lfilter([1 - br], [1, -br], b); a = np.zeros(n + 2); a[0] = 1; a[n] = a[n + 1] = -.4985; y = lfilter([1], a, x); y = filt(y, [90, 5200], 'bandpass'); return y / (np.abs(y).max() + 1e-9) * np.clip((L - np.arange(L)) / (.08 * SR), 0, 1)
def strings(ms, d, cut=1500):
    t = T(d + .5); s = sum(saw(hz(m) * (1 + x + .0012 * np.sin(2 * np.pi * 4.7 * 0)), t, rng.random()) for m in ms for x in (-.004, .0, .005)) / (len(ms) * 2.2); return filt(s, cut, 'lowpass') * np.minimum(1, t / .55) * np.clip((d + .5 - t) / .5, 0, 1)
def heavy(r, d, up=(0, 7, 12), mute=False):                                                          # distorted power chord through a speaker-like filter
    t = T(d + .06); s = sum(saw(hz(r + i) * (1 + x), t, rng.random()) for i in up for x in (-.003, .002)); s = np.tanh(3.2 * filt(s, 2600, 'lowpass')); s = filt(filt(s, [85, 3900], 'bandpass'), 4200, 'lowpass'); return s * np.minimum(1, t / .004) * np.clip((d + .06 - t) / .06, 0, 1) * (np.exp(-t * 11) if mute else 1)
def solo(m, d):                                                                                      # singing lead guitar with vibrato
    t = T(d + .1); f = hz(m) * (1 + .007 * np.sin(2 * np.pi * 5.4 * t) * np.clip((t - .18) * 4, 0, 1)); ph = np.cumsum(f) / SR; s = np.tanh(2.4 * (2 * (ph % 1) - 1 + .4 * (2 * (ph * 1.003 % 1) - 1))); return filt(s, [250, 3400], 'bandpass') * np.minimum(1, t / .012) * np.clip((d + .1 - t) / .1, 0, 1)
def choir(ms, d):
    t = T(d + .7); s = sum(saw(hz(m) * (1 + x), t, rng.random()) for m in ms for x in (-.005, .004)) / len(ms); s = sum(g * filt(s, [f * .86, f * 1.16], 'bandpass') for f, g in ((620, 1), (1080, .7), (2500, .25))); return s * np.minimum(1, t / .4) * np.clip((d + .7 - t) / .7, 0, 1)
def snare():
    t = T(.42); return .8 * np.sin(2 * np.pi * (182 * t + 1.6 * (1 - np.exp(-t * 60)))) * np.exp(-t * 22) + 1.1 * filt(rng.standard_normal(len(t)), [900, 9000], 'bandpass') * np.exp(-t * 13)
def crash():
    t = T(2.6); return filt(rng.standard_normal(len(t)), [3200, 14000], 'bandpass') * np.exp(-t * 1.9)
def thunder():
    t = T(3.4); n = filt(rng.standard_normal(len(t)), 130, 'lowpass'); return np.tanh(9 * n) * np.minimum(1, t / .05) * np.exp(-t * 1.3) * (.6 + .4 * np.sin(2 * np.pi * 3.1 * t) ** 2)
K, SN, H, CR = kick(), snare(), hat(.03), crash()
PAT = [0, 2, 3, 4, 3, 2, 4, 1]                                                                       # own picking pattern, one note per half beat
PL = {m: pluck(m) for c in CH + CC for m in c[1]}
for bar in range(0, 42):
    r, c = chord(bar); b = bar * 4; full = 32 <= bar < 40; last = bar == 41; g = .34 if bar < 24 else .30 if not full else .13
    if not last:
        for j, k in enumerate(PAT): put(b + j / 2, 'mus', PL[c[k]], g * (1.15 if j % 4 == 0 else .85), -.35 if j % 2 else .3)
        if bar >= 4: put(b, 'mus', strings(c[1:4], 3.9 * SPB), .16 if bar < 24 else .24)
        if bar >= 8: put(b, 'bass', bass(r - (0 if r < 43 else 12), 1.8 * SPB), .5 if not full else .7); put(b + 2, 'bass', bass(r - (0 if r < 43 else 12), 1.8 * SPB), .42 if not full else .7)
    if 16 <= bar < 32 and bar != 31: put(b, 'drum', K, .55); put(b + 2, 'drum', SN, .16); [put(b + x, 'drum', H, .08, .25) for x in (0, 1, 2, 3)]   # soft kit
    if 24 <= bar < 32: put(b, 'mus', choir([m + 12 for m in c[1:4]], 3.9 * SPB), .20)
    if full:                                                                                         # half-time rock beat
        for x in (0, 1.5) if bar % 2 else (0, 2.5): put(b + x, 'drum', K, 1.0)
        put(b + 2, 'drum', SN, .62); [put(b + x, 'drum', H, .2, .25) for x in (0, .5, 1, 1.5, 2, 2.5, 3, 3.5)]
        if bar % 4 == 0: put(b, 'drum', CR, .42, -.2)
        for pan in (-.75, .75): put(b, 'mus', heavy(r, 1.9 * SPB), .30, pan); put(b + 2, 'mus', heavy(r, .9 * SPB), .28, pan); put(b + 3, 'mus', heavy(r + (0 if bar % 2 else 2), .9 * SPB), .28, pan)
        put(b, 'mus', choir([m + 12 for m in c[1:4]], 3.9 * SPB), .26)
put(8 * 4, 'fx', thunder(), .5); put(15.5 * 4, 'fx', thunder(), .28); put(24 * 4 - 4, 'fx', noise(4 * SPB), .10); put(31 * 4, 'fx', noise(4 * SPB), .20)
rain = filt(rng.standard_normal(int(17 * SR)), [1800, 8000], 'bandpass'); rain *= np.clip(np.minimum(np.arange(len(rain)), len(rain) - np.arange(len(rain))) / (1.5 * SR), 0, 1); put(31, 'fx', rain, .022)
for x, i in ((125.5, 74), (126, 69), (126.5, 66), (127, 62)): put(x, 'drum', tom(i - 12), .55, (i - 68) / 14); put(x, 'drum', SN, .3)
TUNE = [(0, 79, 1.5), (1.5, 78, .5), (2, 76, 2), (4, 74, 1), (5, 76, 1), (6, 78, 2), (8, 79, 1.5), (9.5, 83, .5), (10, 81, 2), (12, 79, 1), (13, 78, 1), (14, 74, 2)]     # own melody
for o in (128, 144):
    for x, m, d in TUNE: put(o + x, 'lead', solo(m - 12 + (12 if o == 144 and x < 8 else 0), d * SPB * .97), .20, .08)
for x, m, d in ((28, 71, 1), (29, 72, 1), (30, 71, 2), (60, 67, 1), (61, 66, 1), (62, 64, 2), (92, 71, 1), (93, 72, 1), (94, 74, 2)): put(x, 'lead', strings([m], d * SPB, 2600), .22, .2)
put(164, 'drum', K, 1.05); put(164, 'drum', CR, .5); put(164, 'mus', strings([52, 59, 64, 68, 71], 5.6 * SPB, 2200), .5); put(164, 'mus', choir([64, 68, 71, 76], 5.4 * SPB), .34); put(164, 'bass', bass(40, 5 * SPB), .6)
for pan in (-.7, .7): put(164, 'mus', heavy(40, 3.6 * SPB), .24, pan)
for j, m in enumerate((64, 68, 71, 76, 80, 83)): put(165 + j * .5, 'mus', pluck(m), .26, -.4 + .16 * j)
for i, m in enumerate((64, 64, 64, 76)): put(8 + i, 'step', mallet(m, .35), .42)
def step(m, lane):
    t = T(.2); thock = np.sin(2 * np.pi * ((105 if lane < 0 else 145) * t + 1.6 * (1 - np.exp(-t * 55)))) * np.exp(-t * 26) + .42 * filt(rng.standard_normal(len(t)), [900, 4200], 'bandpass') * np.exp(-t * 85)
    n = mallet(m, .3) * .55; n[:len(t)] += 1.7 * thock; return n * .5
for n in cfg['notes']:
    c = chord(int(n['beat'] // 4))[1]; put(n['beat'], 'step', step(c[2] + (0 if n['lane'] < 0 else 7), n['lane']), .62, .42 * n['lane'])
kb = [b * 4 + x for b in range(32, 40) for x in ((0, 1.5) if b % 2 else (0, 2.5))] + [164]
