# Original arrangement, E major, 126 BPM dance-pop. Runs inside audio.py. Own melody and chords.
# Every tile plays the note E ("mi" in solfege), whatever the chord is.
CH = [([64, 68, 71, 76], 40), ([61, 64, 68, 73], 37), ([57, 61, 64, 69], 33), ([59, 64, 66, 71], 35)]
chord = lambda bar: CH[bar % 4]
HOOK = [(0, 83, .7), (1, 80, .45), (1.5, 76, .45), (2.5, 78, .45), (3, 80, .9), (4, 85, .7), (5, 83, .45), (5.5, 80, .45), (6.5, 76, .45), (7, 73, .9), (8, 76, .45), (8.5, 81, .8), (9.5, 85, .45), (10, 83, .7), (11, 81, .45), (11.5, 80, .45), (12, 78, 1.3), (13.5, 83, .45), (14, 81, .45), (14.5, 78, .45), (15, 75, .8)]
K, CL, H, OH = kick(), clap(), hat(.022), hat(.075)
def mew(m, d=.34, g=1.):                                   # synthesised kitten: pitch arc through two moving formants
    t = T(d); k = t / d; f = hz(m) * (1 + .16 * np.sin(np.pi * np.clip(k * 1.25, 0, 1)) - .10 * k); ph = 2 * np.pi * np.cumsum(f) / SR; f1 = 420 + 520 * np.sin(np.pi * k); f2 = 2500 - 1300 * k
    s = sum(np.sin(h * ph) * (np.exp(-((h * f - f1) / 260) ** 2) + .55 * np.exp(-((h * f - f2) / 420) ** 2) + .05 / h) for h in range(1, 9)); return s * np.sin(np.pi * np.clip(k, 0, 1)) ** .6 * g
def drums(bar, clapon=True, hats=1, kicks=(0, 1, 2, 3)):
    b = bar * 4
    for k in kicks: put(b + k, 'drum', K, .95)
    if clapon: put(b + 1, 'drum', CL, .55); put(b + 3, 'drum', CL, .55)
    for i in range(4): put(b + i + .5, 'drum', OH, .17, .2)
    if hats > 1: [put(b + i / 4, 'drum', H, .12 if i % 2 else .07, -.25) for i in range(16)]
def bl(bar, pat, g=.62): [put(bar * 4 + x, 'bass', bass(chord(bar)[1] + o, d * SPB), g) for x, d, o in pat]
OFFB = [(.5, .4, 0), (1.5, .4, 0), (2.5, .4, 12), (3.5, .4, 0)]; ROLL = [(.25, .2, 0), (.5, .2, 0), (.75, .2, 12), (1.25, .2, 0), (1.5, .2, 0), (1.75, .2, 12), (2.25, .2, 0), (2.5, .2, 0), (2.75, .2, 12), (3.25, .2, 0), (3.5, .2, 7), (3.75, .2, 12)]
def arp(bar, g, up=12, pat=(0, 2, 3, 1, 3, 2, 1, 3)): [put(bar * 4 + i / 2, 'mus', mallet(chord(bar)[0][r] + up, .34), g * (1 if i % 3 == 0 else .7), .35 * (-1) ** i) for i, r in enumerate(pat)]
def pump(bar, g, up=12): [put(bar * 4 + x, 'mus', supersaw([m + up for m in chord(bar)[0]], .42 * SPB), g) for x in (.5, 1.5, 2.5, 3.5)]
def hook(bar, g, o=0, w=.25): [put(bar * 4 + x, 'lead', chip(m + o, d * SPB, w), g) for x, m, d in HOOK]
for bar in range(0, 8):                                   # kitty pop
    drums(bar, bar >= 2, 1, (0, 1, 2, 3) if bar >= 2 else (0, 2)); arp(bar, .26, 12); bar >= 2 and bl(bar, OFFB, .55)
    if bar % 2 == 1: put(bar * 4 + 3, 'lead', mew(76 if bar % 4 == 1 else 80), .5, .4 * (-1) ** (bar // 2))
for bar in range(8, 16):                                  # silver rush + mic check
    drums(bar, True, 2); bl(bar, ROLL, .6); pump(bar, .24)
    if bar % 4 == 0: hook(bar, .23)
    if bar >= 12: [put(bar * 4 + x, 'drum', tom(47 if i % 2 else 42), .32, -.4 + .4 * i) for i, x in enumerate((0, 1.5, 3))]
for x in (64, 66): put(x, 'drum', K, 1.05); put(x, 'drum', CL, .7); put(x, 'mus', supersaw([52, 64, 68, 71, 76], .8 * SPB), .34)   # break bar
put(67, 'lead', mew(83, .4), .55)
for bar in range(17, 25):                                 # sugar melt - lighter, bouncy
    drums(bar, True, 1); bl(bar, [(0, .7, 0), (1.5, .4, 0), (2, .4, 12), (3, .7, 7)], .58); arp(bar, .3, 24, (0, 1, 2, 3, 2, 1, 2, 3))
    for x in (.5, 1.5, 2.5, 3.5): put(bar * 4 + x, 'mus', organ([m + 12 for m in chord(bar)[0][1:]], .12), .3, -.2)
    if bar % 2: [put(bar * 4 + x, 'lead', chip(chord(bar)[0][r] + 12, .3, .5), .13, .2) for x, r in ((0, 3), (.75, 2), (1.5, 1), (2.5, 2), (3, 3))]
SC = [64, 66, 68, 71, 73, 76, 78, 80, 83, 85, 88]
for bar in range(25, 32):                                 # note E - piano runs, build
    n = bar - 25; drums(bar, n < 4, 1, (0, 1, 2, 3) if n < 6 else (0, 2)); bl(bar, OFFB, .5); put(bar * 4, 'mus', supersaw(chord(bar)[0], 3.9 * SPB), .10 + .025 * n)
    for i in range(8): put(bar * 4 + i / 2, 'mus', mallet(SC[(i + n) % 11 if n % 2 == 0 else 10 - (i + n) % 11], .4), .34, -.4 + .1 * i)
    if n >= 4: d = 2 if n < 6 else 4; [put(bar * 4 + i / d, 'drum', CL, .12 + .05 * (n - 4) + .1 * i / (4 * d)) for i in range(4 * d)]
for x in (129, 131): put(x, 'drum', K, 1.05); put(x, 'drum', CL, .7); put(x, 'mus', supersaw([52, 64, 68, 71, 76], .7 * SPB), .32)
put(128, 'lead', mew(76, .36), .5, -.4); put(130, 'lead', mew(83, .36), .5, .4); put(116, 'fx', noise(12 * SPB), .2)
for bar in range(33, 42):                                 # heart rush + encore
    if bar != 40:
        drums(bar, True, 2); bl(bar, ROLL, .62); pump(bar, .28); arp(bar, .18, 24)
        if bar % 4 == 1 and bar < 40: hook(bar, .23); hook(bar, .09, 12, .5)
    if bar % 2 == 0 and bar < 40: put(bar * 4 + 3.5, 'lead', mew(80, .3), .4, .4)
for x in (161, 162): put(x, 'drum', K, 1.05); put(x, 'drum', CL, .65); put(x, 'mus', supersaw([52, 64, 68, 71, 76], .7 * SPB), .32)
put(163, 'lead', mew(88, .4), .5)
put(168, 'drum', K, 1.1); put(168, 'drum', CL, .7); put(168, 'mus', supersaw([52, 64, 68, 71, 76, 80], 1.8 * SPB), .34); put(168, 'bass', bass(40, 2.4 * SPB), .7); put(168, 'fx', noise(1.6, False), .2)
for x, m in ((169.5, 76), (170, 80), (170.5, 83), (171, 81), (171.5, 85), (172, 88)): put(x, 'lead', chip(m, .36 * SPB, .5), .2)
put(173, 'lead', mew(80, .45), .6); drums(43, False, 1, (0, 2)); arp(43, .22, 12)
for s in cfg['sections']:
    if s['bar']: put(s['bar'] * 4, 'fx', noise(1.5, False), .2); put(s['bar'] * 4 - 3, 'fx', noise(3 * SPB), .12)
for i, m in enumerate((76, 76, 76, 88)): put(4 + i, 'step', mallet(m, .3), .5)
def step(m, lane):
    t = T(.15); thock = np.sin(2 * np.pi * ((160 if lane < 0 else 220) * t + 1.5 * (1 - np.exp(-t * 60)))) * np.exp(-t * 36) + .5 * filt(rng.standard_normal(len(t)), [1300, 5600], 'bandpass') * np.exp(-t * 80)
    n = mallet(m, .3); n[:len(t)] += 1.5 * thock; return n * .5
for n in cfg['notes']:
    put(n['beat'], 'step', step(76 if n['lane'] < 0 else 88, n['lane']), .62, .42 * n['lane'])
    if n['len']: put(n['beat'], 'fx', chip(76, n['len'] * SPB, .12) * .5, .1, .4 * n['lane'])
kb = [b for b in range(int(DUR / SPB) + 1) if not (64 <= b < 68 or 128 <= b < 132 or 160 <= b < 164 or 169 <= b < 172)] + [64, 66, 129, 131, 161, 162]
