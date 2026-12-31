# Original arrangement, F minor, electronic rock. Runs inside audio.py. Own chords, melody and synth line; the lead plays on the steps; drums stay in the background.
CR4 = [(41, [53, 60, 65, 68, 72]), (37, [53, 56, 61, 65, 68]), (46, [53, 58, 61, 65, 70]), (39, [51, 58, 63, 67, 70])]                      # riff: Fm  Db  Bbm  Eb
CV4 = [(41, [53, 60, 65, 68, 72]), (44, [51, 56, 60, 63, 68]), (37, [49, 56, 61, 65, 68]), (36, [48, 55, 60, 64, 67])]                      # verse: Fm  Ab  Db  C
riff = lambda b: 8 <= b < 16 or 24 <= b < 32
chord = lambda b: (CR4 if b < 16 or 24 <= b < 32 else CV4)[b % 4]
def heavy(r, d, mute=False):                                                                         # low distorted power chord through a speaker-like filter
    t = T(d + .05); s = sum(saw(hz(r + i) * (1 + x), t, rng.random()) for i in (0, 7, 12) for x in (-.003, .002)); s = np.tanh(3.8 * filt(s, 2600, 'lowpass')); s = filt(filt(s, [70, 4000], 'bandpass'), 4300, 'lowpass'); return s * np.minimum(1, t / .003) * np.clip((d + .05 - t) / .05, 0, 1) * (np.exp(-t * 11) if mute else 1)
def pad(ms, d, cut=1500):
    t = T(d + .6); s = sum(saw(hz(m) * (1 + x), t, rng.random()) for m in ms for x in (-.005, 0, .006)) / (len(ms) * 2.2); return filt(s, cut, 'lowpass') * np.minimum(1, t / .3) * np.clip((d + .6 - t) / .6, 0, 1)
def chop(m, d, v=0):                                                                                 # synthetic voice-like stab: sawtooth through two moving formants, no sample
    t = T(d + .06); f = hz(m) * (1 + .010 * np.exp(-t * 22)); ph = np.cumsum(f * np.ones(len(t))) / SR; s = (2 * (ph % 1) - 1) + .8 * (2 * (ph * 1.006 % 1) - 1); F = ((720, 1200), (430, 1900), (560, 980))[v % 3]; s = 1.0 * filt(s, [F[0] * .8, F[0] * 1.25], 'bandpass') + .8 * filt(s, [F[1] * .85, F[1] * 1.18], 'bandpass') + .16 * filt(s, 3000, 'highpass')
    return s * np.minimum(1, t / .004) * np.clip((d + .06 - t) / .06, 0, 1)
def snare(big=1.):
    t = T(.5); return .9 * np.sin(2 * np.pi * (182 * t + 1.7 * (1 - np.exp(-t * 55)))) * np.exp(-t * 19) + 1.1 * filt(rng.standard_normal(len(t)), [850, 9500], 'bandpass') * np.exp(-t * (11 if big else 24))
def crash():
    t = T(2.4); return filt(rng.standard_normal(len(t)), [3200, 14000], 'bandpass') * np.exp(-t * 2.0)
def crackle(d):
    n = int(d * SR); x = np.where(rng.random(n) > .9992, rng.standard_normal(n) * 6, 0) + .05 * rng.standard_normal(n); return filt(x, [500, 7000], 'bandpass')
K, SN, SG, H, OH, CR = kick(), snare(), snare(0), hat(.025), hat(.09), crash(); kb = []
ST = [sorted({round(n['beat'] - 4 * b, 4) for n in cfg['notes'] if 4 * b <= n['beat'] < 4 * b + 4}) for b in range(45)]
q = lambda s: s / 4                                                                                  # sixteenth slot -> beats
LINE = {0: 72, 3: 75, 4: 77, 6: 72, 8: 80, 10: 79, 11: 77, 12: 75, 14: 70}; SH = [0, -4, 1, -2]        # own synth line, moved with the chords
def drums(b, kicks, snares, ghosts=()):
    for s in kicks: put(b * 4 + q(s), 'drum', K, .72); kb.append(b * 4 + q(s))
    for s in snares: put(b * 4 + q(s), 'drum', SN, .46)
    for s in ghosts: put(b * 4 + q(s), 'drum', SG, .20)
put(-1, 'fx', crackle(17), .05)
for b in range(0, 43):
    r, c = chord(b); B = b * 4; g = riff(b); intro = b < 8; verse = 16 <= b < 24 or 32 <= b < 40; last = b >= 40; fill = b % 4 == 3
    if g: drums(b, (0, 11) if not fill else (0, 6, 11), (8,), (14, 15) if b in (15, 31) else ())
    elif b != 7: drums(b, (0, 3), (6,), (10, 13, 14, 15) if fill else ())
    for s in (range(0, 16, 2) if g or last else range(0, 16, 4) if b != 7 else ()): put(B + q(s), 'drum', OH if s % 8 == 4 else H, .16, .3)
    for x in ST[b] if intro or g else ():                                                                # synth line on the steps: long notes ring, short ones are stabs
        z = int(round(x * 4)); L = max((n['len'] for n in cfg['notes'] if abs(n['beat'] - B - x) < .01), default=0) * SPB
        for o, v, p in ((0, .60, -.15), (12, .26, .3)): put(B + x, 'lead', chop(LINE.get(z, 74) + SH[b % 4] + o, max(.24, L + .1), z), v, p)
    if g or last:
        for s in range(0, 16, 2):
            for pan in (-.8, .8): put(B + q(s), 'mus', heavy(r, .22 if s not in (0, 8) else .40, mute=s not in (0, 8)), .30, pan)
        put(B, 'bass', bass(r, 3.7 * SPB), .72)
    if verse:
        put(B, 'mus', pad(c[:4], 3.8 * SPB), .30); put(B, 'bass', bass(r, 1.4 * SPB), .55); put(B + 1.5, 'bass', bass(r, 2.0 * SPB), .45)
        for x in ST[b]: put(B + x, 'mus', mallet(c[int(x * 4) % 5] + 12, .5), .22, .3 * (-1) ** int(x * 4))
    if intro: put(B, 'mus', pad(c[1:4], 3.8 * SPB, 900 + 160 * b), .22); put(B, 'bass', bass(r, 1.0 * SPB), .5)
    if last: put(B, 'mus', supersaw([m + 12 for m in c[1:4]], 3.8 * SPB), .26)
    if b in (8, 12, 24, 28, 40): put(B, 'drum', CR, .5, -.2)
for a, d in ((28, 4), (92, 4), (156, 4)): put(a, 'fx', noise(d * SPB), .20)
for s in range(16): put(152 + s / 4, 'drum', SG, .12 + .020 * s)
for x, m, d in ((160, 72, 1.5), (161.5, 75, .5), (162, 77, 2), (164, 75, 1), (165, 72, 1), (166, 70, 2), (168, 72, 1.5), (169.5, 77, .5), (170, 80, 2)): put(x, 'lead', chip(m, d * SPB * .95, .3), .20, .05)   # own closing melody
E0 = 172.70
put(E0, 'drum', K, 1.05); kb.append(E0); put(E0, 'drum', CR, .55); put(E0, 'mus', pad([53, 60, 65, 68, 72], 3.6 * SPB, 2400), .5); put(E0, 'bass', bass(41, 3.2 * SPB), .6)
for pan in (-.7, .7): put(E0, 'mus', heavy(41, 2.6 * SPB), .27, pan)
for i, m in enumerate((65, 65, 65, 77)): put(4 + i, 'step', mallet(m, .3), .42)
def step(m, lane):
    t = T(.2); thock = np.sin(2 * np.pi * ((105 if lane < 0 else 145) * t + 1.6 * (1 - np.exp(-t * 55)))) * np.exp(-t * 26) + .42 * filt(rng.standard_normal(len(t)), [900, 4200], 'bandpass') * np.exp(-t * 85)
    n = mallet(m, .3) * .55; n[:len(t)] += 1.7 * thock; return n * .5
for n in cfg['notes']:
    c = chord(int(n['beat'] // 4))[1]; put(n['beat'], 'step', step(c[2] + (0 if n['lane'] < 0 else 7), n['lane']), .62, .42 * n['lane'])
