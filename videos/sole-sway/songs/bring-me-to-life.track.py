# Original arrangement, D minor, gothic rock. Runs inside audio.py. Own melody, chords, piano figure and guitar rhythm.
from scipy.signal import lfilter
CH = [(38, [50, 57, 62, 65, 69]), (34, [46, 53, 62, 65, 70]), (43, [55, 58, 62, 67, 70]), (45, [57, 61, 64, 69, 73])]          # quiet part: Dm  Bb  Gm  A
CC = [(38, [50, 57, 62, 65, 69]), (41, [53, 57, 60, 65, 69]), (34, [46, 53, 58, 62, 65]), (36, [48, 55, 60, 64, 67])]          # chorus: Dm  F  Bb  C
chord = lambda bar: CC[(bar - 21) % 4] if bar >= 21 else CH[(bar - 1) % 4]
def piano(m, d=2.2, v=1.):
    t = T(d); f = hz(m); s = sum(a * np.sin(2 * np.pi * f * k * np.sqrt(1 + .0004 * k * k) * t) * np.exp(-t * (1.1 + .55 * k)) for k, a in enumerate((1, .55, .32, .2, .12, .07, .05), 1)); s += .10 * filt(rng.standard_normal(len(t)), [400, 2600], 'bandpass') * np.exp(-t * 90); return v * s * np.minimum(1, t / .002) * np.clip((d - t) / .1, 0, 1) * .6
def strings(ms, d, cut=1700):
    t = T(d + .5); s = sum(saw(hz(m) * (1 + x), t, rng.random()) for m in ms for x in (-.004, .0, .005)) / (len(ms) * 2.2); return filt(s, cut, 'lowpass') * np.minimum(1, t / .35) * np.clip((d + .5 - t) / .5, 0, 1)
def heavy(r, d, mute=False):                                                                         # low distorted power chord through a speaker-like filter
    t = T(d + .05); s = sum(saw(hz(r + i) * (1 + x), t, rng.random()) for i in (0, 7, 12) for x in (-.003, .002)); s = np.tanh(3.6 * filt(s, 2400, 'lowpass')); s = filt(filt(s, [75, 3800], 'bandpass'), 4200, 'lowpass'); return s * np.minimum(1, t / .003) * np.clip((d + .05 - t) / .05, 0, 1) * (np.exp(-t * 13) if mute else 1)
def choir(ms, d):
    t = T(d + .6); s = sum(saw(hz(m) * (1 + x), t, rng.random()) for m in ms for x in (-.005, .004)) / len(ms); s = sum(g * filt(s, [f * .86, f * 1.16], 'bandpass') for f, g in ((660, 1), (1120, .7), (2600, .25))); return s * np.minimum(1, t / .25) * np.clip((d + .6 - t) / .6, 0, 1)
def lead(m, d):                                                                                      # bright synth-violin line
    t = T(d + .12); f = hz(m) * (1 + .006 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .15) * 4, 0, 1)); ph = np.cumsum(f) / SR; s = (2 * (ph % 1) - 1) + .7 * (2 * (ph * 1.004 % 1) - 1); return filt(s, [280, 4200], 'bandpass') * np.minimum(1, t / .03) * np.clip((d + .12 - t) / .12, 0, 1) * .6
def snare():
    t = T(.42); return .8 * np.sin(2 * np.pi * (188 * t + 1.6 * (1 - np.exp(-t * 60)))) * np.exp(-t * 22) + 1.1 * filt(rng.standard_normal(len(t)), [900, 9500], 'bandpass') * np.exp(-t * 13)
def crash():
    t = T(2.6); return filt(rng.standard_normal(len(t)), [3200, 14000], 'bandpass') * np.exp(-t * 1.9)
def heartbeat():
    t = T(.5); a = lambda o, g: g * np.where(t > o, np.sin(2 * np.pi * (46 * (t - o) + 2.2 * (1 - np.exp(-(t - o).clip(0) * 30)))) * np.exp(-(t - o).clip(0) * 17), 0); return a(0, 1.) + a(.17, .7)
K, SN, H, CR, HB = kick(), snare(), hat(.03), crash(), heartbeat()
PAT = [0, 2, 4, 3, 2, 4, 3, 2]                                                                       # own piano figure, one note per half beat
PN = {m: piano(m) for c in CH + CC for m in c[1]}; PH = {m: piano(m + 12, 2.6) for c in CH + CC for m in c[1]}
kb = []; ST = [([.25, 1, 2, 2.5, 3, 3.75] if b % 2 else [.5, 1.25, 2, 2.75, 3.5]) if b < 21 else sorted({n['beat'] - 4 * b for n in cfg['notes'] if 4 * b <= n['beat'] < 4 * b + 4}) for b in range(34)]
for bar in range(0, 33):
    r, c = chord(bar); b = bar * 4; quiet = bar < 13 or bar == 29; riff = 13 <= bar < 21; big = 21 <= bar < 33 and bar != 29
    n = 8 if bar != 20 else 4
    if bar == 32: n = 2
    for j in range(n): put(b + j / 2, 'mus', PN[c[PAT[j]]], (.46 if quiet else .20) * (1.15 if j % 4 == 0 else .85), -.3 if j % 2 else .25)
    if bar and bar % 2 and quiet: put(b, 'mus', PH[c[4]], .26, .1); put(b + 2.5, 'mus', PH[c[2]], .2, -.1)
    if bar >= 5 and n == 8: put(b, 'mus', strings(c[1:4], 3.9 * SPB), .20 if quiet else .26)
    if 1 <= bar < 13 and bar % 2: put(b, 'drum', HB, .6)
    if 9 <= bar < 13: [put(b + x, 'drum', H, .09, .25) for x in np.arange(0, 4, .5)]; put(b, 'bass', bass(r, 3.6 * SPB), .45)
    if riff or big:
        L = 2 if bar == 20 else 1 if bar == 32 else 4
        for x in ST[bar]:                                                                            # guitar and kick: with the steps in the chorus, own groove before it
            if x >= L: continue
            for pan in (-.78, .78): put(b + x, 'mus', heavy(r, (.42 if riff else .62) * SPB, mute=riff and x % 1 != 0), .30 if riff else .33, pan)
        for x in ST[bar]:
            if x < L and x not in ((2,) if riff else (1, 3)): put(b + x, 'drum', K, 1.0); kb.append(b + x)
        for x in ((2,) if riff else (1, 3)):
            if x < L: put(b + x, 'drum', SN, .62)
        for x in np.arange(0, L, .5): put(b + x, 'drum', H, .2, .25)
        put(b, 'bass', bass(r, .9 * L * SPB), .7)
    if big and bar < 32: put(b, 'mus', choir([m + 12 for m in c[1:4]], 3.9 * SPB), .28)
    if bar in (13, 21, 25, 30): put(b, 'drum', CR, .5, -.2)
put(20, 'fx', noise(4 * SPB), .0); put(48, 'fx', noise(4 * SPB), .20); put(116, 'fx', noise(4 * SPB), .16)
for x, m in ((80, 50), (80.5, 57), (81, 62), (81.5, 69)): [put(x, 'mus', heavy(m - 12, .4 * SPB), .30, p) for p in (-.7, .7)]
put(83, 'drum', HB, .55); put(82, 'mus', piano(81, 2.4), .22)
rain = filt(rng.standard_normal(int(11 * SR)), [1800, 8000], 'bandpass'); rain *= np.clip(np.minimum(np.arange(len(rain)), len(rain) - np.arange(len(rain))) / (1.2 * SR), 0, 1); put(51, 'fx', rain, .02)
for o, w in ((84, 0), (100, 12)):                                                                    # own chorus melody
    for x, m, d in ((0, 74, 1.5), (1.5, 72, .5), (2, 69, 2), (4, 72, 1), (5, 77, 1), (6, 76, 2), (8, 74, 1.5), (9.5, 70, .5), (10, 74, 2), (12, 76, 1), (13, 72, 1), (14, 79, 2)): put(o + x, 'lead', lead(m + (w if x in (0, 5, 8) else 0), d * SPB * .97), .22, .06)
for x, m, d in ((120, 74, 1.5), (121.5, 77, 1.5), (123, 76, 1), (124, 74, 2), (126, 72, 2)): put(x, 'lead', lead(m, d * SPB * .97), .20, .06)
for x, m, d in ((28, 69, 2), (30, 70, 2), (32, 69, 3), (44, 74, 2), (46, 73, 2), (116, 81, 3)): put(x, 'lead', lead(m, d * SPB), .10, .2)
put(129, 'drum', K, 1.05); put(129, 'drum', CR, .55); kb.append(129); put(129, 'mus', strings([50, 57, 62, 65, 69], 4.2 * SPB, 2200), .5); put(129, 'mus', choir([62, 65, 69, 74], 4 * SPB), .36); put(129, 'bass', bass(38, 3.6 * SPB), .6)
for pan in (-.7, .7): put(129, 'mus', heavy(38, 2.8 * SPB), .27, pan)
for j, m in enumerate((62, 65, 69, 74, 77)): put(130 + j * .5, 'mus', piano(m), .34, -.4 + .2 * j)
for i, m in enumerate((62, 62, 62, 74)): put(4 + i, 'step', mallet(m, .35), .42)
def step(m, lane):
    t = T(.2); thock = np.sin(2 * np.pi * ((105 if lane < 0 else 145) * t + 1.6 * (1 - np.exp(-t * 55)))) * np.exp(-t * 26) + .42 * filt(rng.standard_normal(len(t)), [900, 4200], 'bandpass') * np.exp(-t * 85)
    n = mallet(m, .3) * .55; n[:len(t)] += 1.7 * thock; return n * .5
for n in cfg['notes']:
    c = chord(int(n['beat'] // 4))[1]; put(n['beat'], 'step', step(c[2] + (0 if n['lane'] < 0 else 7), n['lane']), .62, .42 * n['lane'])
