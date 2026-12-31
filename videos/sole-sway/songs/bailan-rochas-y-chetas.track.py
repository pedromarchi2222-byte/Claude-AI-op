# Original arrangement, D minor, 202 BPM double-time electronic cumbia. Runs inside audio.py. Own melody and chords.
# The tune is written on a half-time clock (1 unit = 2 fast beats), so the config's beats are halved here.
SPB *= 2; cfg['notes'] = [{**n, 'beat': n['beat'] / 2, 'len': n['len'] / 2} for n in cfg['notes']]; cfg['sections'] = [{**s, 'bar': s['bar'] / 2} for s in cfg['sections']]
CH = [([62, 65, 69, 74], 38), ([62, 67, 70, 74], 43), ([61, 64, 69, 73], 33), ([62, 65, 69, 74], 38)]
CH2 = [([62, 65, 70, 74], 34), ([60, 65, 69, 72], 41), ([61, 64, 67, 73], 33), ([62, 65, 69, 74], 38)]
K, CL, H = kick(), clap(), hat(.02)
_b = [n['beat'] for n in cfg['notes']]; HITS = sorted({b for b in _b if _b.count(b) == 2})   # every double stomp gets a band hit
rest = lambda b: b >= 133                                 # the groove never stops before the final two stomps
def play(b, *a): rest(b) or put(b, *a)
def guiro(d):                                             # ridged scrape: noise chopped by a rising comb
    t = T(d); n = filt(rng.standard_normal(len(t)), [2600, 9000], 'bandpass'); r = np.maximum(0, np.sin(2 * np.pi * (70 * t + 160 * t ** 2 / max(d, .05)))) ** 2; return n * (.25 + r) * np.minimum(1, t / .004) * np.clip((d - t) / .02, 0, 1)
def conga(m, slap=False):
    t = T(.28); s = np.sin(2 * np.pi * (hz(m) * t + .7 * (1 - np.exp(-t * 60)))) * np.exp(-t * (26 if slap else 13)); return s + (.7 if slap else .2) * filt(rng.standard_normal(len(t)), [1200, 5000], 'bandpass') * np.exp(-t * 90)
def timbal(m):
    t = T(.3); return (np.sin(2 * np.pi * hz(m) * t) + .6 * np.sin(2 * np.pi * hz(m) * 1.59 * t)) * np.exp(-t * 15) + .35 * filt(rng.standard_normal(len(t)), 3000, 'highpass') * np.exp(-t * 45)
def bell():
    t = T(.18); return (sq(562, t) + sq(845, t)) * .4 * np.exp(-t * 22)
G1, G2, CO, CS, CH_, TB, BE = guiro(.24), guiro(.07), conga(50), conga(57, True), conga(55), [timbal(m) for m in (62, 66, 69, 74)], bell()
chord = lambda bar: (CH2 if 72 <= bar * 4 < 104 and bar % 8 >= 4 else CH)[bar % 4]
def groove(bar, full=True, clapon=True, cow=False):
    b = bar * 4
    for q in range(4):                                    # cumbia gallop: long, short-short
        play(b + q, 'drum', G1, .34, .3); play(b + q + .5, 'drum', G2, .30, .3); play(b + q + .75, 'drum', G2, .24, .3)
        if cow: play(b + q, 'drum', BE, .22, -.35)
    for x in ((0, 1, 2, 3) if full else (0, 2)): play(b + x, 'drum', K, .9)
    for x in (.5, 1.5, 2.5, 3.5): play(b + x, 'drum', CL, .40 if clapon else .24); play(b + x, 'drum', H, .20, .2)   # boom-clap on the 202 grid
    for x in (.25, .75, 1.25, 1.75, 2.25, 2.75, 3.25, 3.75): play(b + x, 'drum', H, .08, -.2)
    for x, s, g in ((.5, CH_, .34), (1, CS, .34), (1.5, CO, .42), (1.75, CO, .36), (2.5, CH_, .34), (3, CS, .34), (3.5, CO, .42), (3.75, CO, .38)): play(b + x, 'drum', s, g, -.25)
def tumbao(bar, g=.66):
    r = chord(bar)[1]; [play(bar * 4 + x, 'bass', bass(r + o, d * SPB), g) for x, d, o in ((0, .9, 0), (1.5, .4, 7), (2, .8, 12), (3, .8, 7))]
def keys(bar, g=.34, up=0):
    for x in (.5, 1.5, 2.5, 3.5): play(bar * 4 + x, 'mus', organ([m + up for m in chord(bar)[0]], .15), g, -.2)
def lead(bar, notes, g=.24, o=0, w=.25): [play(bar * 4 + x, 'lead', chip(m + o, d * SPB, w), g, .1) for x, m, d in notes]
RIFF = [(0, 81, .45), (.75, 79, .22), (1, 77, .45), (1.5, 76, .45), (2, 77, .9), (3.5, 74, .45), (4, 79, .45), (4.75, 77, .22), (5, 76, .45), (5.5, 74, .45), (6, 70, .9), (7, 74, .45), (7.5, 76, .45),
        (8, 77, .7), (9, 76, .45), (9.5, 73, .45), (10, 76, .7), (11, 79, .45), (11.5, 76, .45), (12, 74, 1.3), (14, 69, .3), (14.5, 74, .3), (15, 77, .7)]
RIFF2 = [(0, 82, .7), (1, 81, .45), (1.5, 79, .45), (2, 77, .7), (3, 74, .7), (4, 81, .7), (5, 79, .45), (5.5, 77, .45), (6, 76, .7), (7, 72, .7), (8, 73, .45), (8.5, 76, .45), (9, 79, .45), (9.5, 82, .45), (10, 81, .9), (11.5, 79, .45), (12, 77, .45), (12.5, 76, .45), (13, 74, .9)]
def fill(b, seq): [put(b + x, 'drum', TB[i], .34, -.4 + .27 * i) for x, i in seq]
for bar in range(0, 4):                                   # street block: percussion first, keys join
    if bar: groove(bar, bar > 1, bar > 1)
    else: [put(q + o, 'drum', G, .3, .3) for q in range(4) for o, G in ((0, G1), (.5, G2), (.75, G2))]
    bar >= 2 and tumbao(bar, .55); bar >= 1 and keys(bar, .26)
for bar in range(4, 14):                                  # gold club + two worlds
    groove(bar, True, True, bar >= 10); tumbao(bar); keys(bar, .32, 0 if bar < 10 else 12)
    if bar in (4, 10): lead(bar, RIFF)
    if bar == 8: play(32, 'mus', supersaw(CH[0][0], 1.8 * SPB), .22); play(34, 'mus', supersaw(CH[2][0], 1.8 * SPB), .22)
for bar in range(14, 18):                                 # drum fever: timbales and congas up front, no lead
    groove(bar, True, False, True); play(bar * 4, 'bass', bass(38, 1.5 * SPB), .6); play(bar * 4 + 2.5, 'bass', bass(45, .9 * SPB), .55)
    fill(bar * 4, ((1, 3), (1.25, 3), (1.5, 2), (1.75, 1)) if bar % 2 == 0 else ((1, 0), (1.25, 1), (1.5, 2), (1.75, 3)))
for bar in range(18, 26):                                 # big speaker: everything on
    groove(bar, True, True, True); tumbao(bar, .7); keys(bar, .34, 12)
    for x in (0, 1.5, 3): play(bar * 4 + x, 'mus', supersaw([m + 12 for m in chord(bar)[0]], .4 * SPB), .20)
lead(18, RIFF, .24); lead(18, RIFF, .09, 12, .5); lead(22, RIFF2, .24); lead(22, RIFF2, .09, 12, .5)
for bar in range(26, 31):                                 # carnival: 3+3+2 accents
    groove(bar, True, True, True); tumbao(bar, .62); keys(bar, .26, 12)
    for x in (0, 1.5, 3): play(bar * 4 + x, 'mus', supersaw([m + 12 for m in CH[bar % 4][0]], .5 * SPB), .26); play(bar * 4 + x, 'drum', TB[2], .28, .4)
    if bar < 30: [play(bar * 4 + i / 2, 'lead', mallet(CH[bar % 4][0][r] + 12, .3), .3, .35 * (-1) ** i) for i, r in enumerate((3, 2, 1, 3, 2, 1, 3, 2))]
for bar in range(31, 34): groove(bar, True, True, True); tumbao(bar, .7); keys(bar, .34, 12)
lead(31, [n for n in RIFF if n[0] < 10], .25); lead(31, [n for n in RIFF if n[0] < 10], .1, 12, .5)
for b in HITS:
    c = chord(int(b // 4))[0] if b < 133 else CH[0][0]; put(b, 'drum', K, 1.05); put(b, 'drum', CL, .6); put(b, 'mus', supersaw([c[0] - 12] + c, (.42 if b < 134 else 1.8) * SPB), .30); put(b, 'bass', bass(chord(int(b // 4))[1] if b < 133 else 38, .4 * SPB), .6)
for s in cfg['sections'][1:]: fill(s['bar'] * 4 - 2, ((1, 0), (1.25, 1), (1.5, 2), (1.75, 3)))
for x, m in ((135.5, 74), (136, 77), (136.5, 81), (137, 79), (137.5, 82), (138, 86)): put(x, 'lead', chip(m, (.36 if x < 138 else 1.2) * SPB, .5), .2)
[put(136 + q + o, 'drum', G, .24, .3) for q in range(3) for o, G in ((0, G1), (.5, G2), (.75, G2))]; put(138, 'mus', supersaw([50] + CH[0][0], 1.2 * SPB), .26); put(138, 'drum', K, 1.)
for s in cfg['sections']:
    if s['bar']: put(s['bar'] * 4, 'fx', noise(1.3, False), .17); put(s['bar'] * 4 - 2, 'fx', noise(2 * SPB), .10)
for i, m in enumerate((74, 74, 74, 86)): put(cfg.get('countBeat', 2) + i, 'step', mallet(m, .3), .5)
def step(m, lane):
    t = T(.15); thock = np.sin(2 * np.pi * ((160 if lane < 0 else 220) * t + 1.5 * (1 - np.exp(-t * 60)))) * np.exp(-t * 36) + .5 * filt(rng.standard_normal(len(t)), [1300, 5600], 'bandpass') * np.exp(-t * 80)
    n = mallet(m, .3); n[:len(t)] += 1.5 * thock; return n * .5
for n in cfg['notes']:
    c = chord(int(n['beat'] // 4))[0]; put(n['beat'], 'step', step((c[0] if n['lane'] < 0 else c[2]) + 12, n['lane']), .64, .42 * n['lane'])
    if n['len']: put(n['beat'], 'fx', chip(c[3], n['len'] * SPB, .12) * .5, .1, .4 * n['lane'])
kb = [b for b in range(4, 133)] + [b for b in HITS if b % 1 or b >= 133] + [138]
