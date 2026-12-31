# Original arrangement, D minor. Runs inside audio.py (put, kick, mallet, supersaw... are defined there).
# ---- harmony: D minor, one chord per bar
CH = [([62, 65, 69, 72], 38), ([58, 62, 65, 69], 34), ([55, 62, 65, 70], 31), ([57, 61, 64, 67], 33)]
chord = lambda bar: CH[bar % 4]
HOOK = [(0, 81, .5), (1, 77, .5), (1.5, 79, .75), (2.5, 81, .75), (3.5, 84, .5), (4, 82, 1), (5.5, 81, .5), (6, 77, .75), (7, 74, .5), (7.5, 77, .5), (8, 79, .5), (8.5, 81, .5), (9.5, 82, .5), (10, 86, .8), (11, 84, .5), (11.5, 82, .5), (12, 81, 1.4), (14, 76, .5), (14.5, 79, .5), (15, 76, .5), (15.5, 73, .5)]
RIFF = [0, 2, 3, 1, 2, 3, 1, 2]
K, CL, H, OH = kick(), clap(), hat(), hat(.09)
def groove(bar, kicks, hats=1, cl=True, skank=.34):
    b = bar * 4; ms, root = chord(bar)
    for k in kicks: put(b + k, 'drum', K, .95)
    if cl: put(b + 2, 'drum', CL, .62)
    for i in range(8 * hats): put(b + i / (2 * hats), 'drum', H, (.16 if i % 2 else .1), .25)
    if hats > 1: put(b + 3.5, 'drum', OH, .13, .25)
    if skank:
        for x in (1, 3): put(b + x, 'mus', organ([m + 12 for m in ms[1:]], .15), skank, -.2)
        put(b + 3.5, 'mus', organ([m + 12 for m in ms[1:]], .08), skank * .6, .25)
def bl(bar, pat, g=.62):
    for x, d, o in pat: put(bar * 4 + x, 'bass', bass(chord(bar)[1] + o, d * SPB), g)
def riff(bar, g, up=12):
    ms = chord(bar)[0]
    for i, r in enumerate(RIFF): put(bar * 4 + i / 2, 'mus', mallet(ms[r] + up), g * (1 if i in (0, 3, 6) else .7), .3 * (-1) ** i)
def hook(bar, g, octv=0, w=.25):
    for x, m, d in HOOK: put(bar * 4 + x, 'lead', chip(m + octv, d * SPB * .92, w), g, .0)
B1 = [(0, 1.2, 0), (1.5, .4, 0), (2.5, .5, 7), (3.5, .4, 12)]; B2 = [(0, .9, 0), (1, .4, 12), (1.5, .8, 0), (2.5, .4, 7), (3, .4, 12), (3.5, .4, 10)]
for bar in range(0, 8):                                   # stage 1
    groove(bar, [0] if bar < 2 else [0, 2.5], cl=bar >= 2, skank=.3); riff(bar, .2 if bar < 2 else .28)
    if bar >= 2: bl(bar, B1)
for bar in range(8, 16):                                  # stage 2
    groove(bar, [0, 1.5, 3], 1); bl(bar, B2); riff(bar, .3, 12 if bar % 2 else 24)
for bar in range(16, 24):                                 # stage 3
    groove(bar, [0, 1, 2.5, 3], 2, skank=.22); bl(bar, [(0, .8, 0), (1, .8, 0), (2, .4, 12), (2.5, .4, 0), (3, .8, 7)], .7)
    for x in (0, 1, 2, 3): put(bar * 4 + x, 'drum', tom(45 if x % 2 else 40), .3, -.3 + .6 * (x % 2))
    ms = chord(bar)[0]; [put(bar * 4 + x, 'lead', chip(ms[r] + 12, .3 * SPB, .5), .13) for x, r in ((0, 0), (.5, 0), (1.5, 2), (2.5, 3), (3, 2))]
for bar in range(24, 32):                                 # stage 4 - build
    n = bar - 24; put(bar * 4, 'mus', supersaw(chord(bar)[0] + [chord(bar)[0][0] + 12], (4 if n < 7 else 2) * SPB), .16 + .02 * n)
    if n < 7:
        for x in (0, 1.5, 3): put(bar * 4 + x, 'drum', K, .85)
        bl(bar, [(0, 1.3, 0), (1.5, 1.3, 0), (3, .9, 12)], .55); riff(bar, .26, 24)
        div = 1 if n < 2 else 2 if n < 5 else 4
        for i in range(4 * div): put(bar * 4 + i / div, 'drum', CL, .14 + .045 * n + .06 * (i / (4 * div)))
    else:
        for x in (0, 2): put(bar * 4 + x, 'drum', K, 1); put(bar * 4 + x, 'drum', CL, .6)
        for i, m in enumerate((69, 74, 77, 81)): put(bar * 4 + 2.5 + i * .375, 'lead', chip(m, .2, .5), .2)
put(28, 'fx', noise(16 * SPB * .25), .05); put(112, 'fx', noise(12 * SPB), .22)
for bar in range(32, 48):                                 # stages 5 + 6 - drop
    big = bar >= 40; groove(bar, [0, 1.5, 2.5, 3] if bar % 2 else [0, 1.5, 3], 2, skank=.3); bl(bar, B2, .7)
    for x, d in ((0, 1.3), (1.5, 1.3), (3, .9)): put(bar * 4 + x, 'mus', supersaw([m + 12 for m in chord(bar)[0]], d * SPB * .9), .26 if big else .2)
    if bar % 4 == 0: hook(bar, .24); big and hook(bar, .1, 12, .5)
    if big: riff(bar, .22, 24)
    if bar % 8 == 7: [put(bar * 4 + 2 + i * .25, 'drum', tom(52 - i * 2), .4, -.5 + i / 8) for i in range(8)]
for bar in range(48, 53):                                 # stage 7
    groove(bar, [0, 2.5] if bar < 51 else [0, 1, 2, 3], 1 if bar < 51 else 2); bl(bar, B1); riff(bar, .32, 12)
    put(bar * 4, 'mus', supersaw(chord(bar)[0], 3.9 * SPB), .12)
for i, m in enumerate((62, 69, 74, 77, 81, 86)): put(212 + i * .04, 'mus', mallet(m, .9), .4)
put(212, 'drum', K, 1.1); put(212, 'drum', CL, .7); put(212, 'mus', supersaw([50, 62, 69, 74, 77], 1.6 * SPB), .34); put(212, 'bass', bass(38, 2.2 * SPB), .7)
for x, m in ((213.5, 74), (214, 77), (214.5, 81), (215, 79), (215.5, 82), (216, 86)): put(x, 'lead', chip(m, .38 * SPB, .5), .2)
for bar in (54,): groove(bar, [0], skank=.3); riff(bar, .24)
for s in cfg['sections']:                                 # crash + riser on every stage change
    if s['bar']: put(s['bar'] * 4, 'fx', noise(1.6, False), .2); put(s['bar'] * 4 - 4, 'fx', noise(4 * SPB), .12)
for i, m in enumerate((74, 74, 74, 86)): put(4 + i, 'step', mallet(m, .3), .5)   # 3-2-1-GO
def step(m, lane):                                        # wooden stomp + note of the current chord
    t = T(.16); thock = np.sin(2 * np.pi * ((150 if lane < 0 else 210) * t + 1.6 * (1 - np.exp(-t * 60)))) * np.exp(-t * 34) + .5 * filt(rng.standard_normal(len(t)), [1200, 5200], 'bandpass') * np.exp(-t * 75)
    n = mallet(m, .3); n = np.concatenate([n, np.zeros(max(0, len(t) - len(n)))]); n[:len(t)] += 1.5 * thock; return n * .5
for n in cfg['notes']:
    ms = chord(int(n['beat'] // 4))[0]; put(n['beat'], 'step', step((ms[0] if n['lane'] < 0 else ms[2]) + 12, n['lane']), .62, .42 * n['lane'])
    if n['len']: put(n['beat'], 'fx', chip(ms[0] + 12, n['len'] * SPB, .12) * .5, .1, .4 * n['lane'])
# beats where the kick ducks the mix
kb = [i for i in range(int(DUR / SPB) + 1) if i % 4 == 0] + [i + 1.5 for i in range(128, 192, 4)]
