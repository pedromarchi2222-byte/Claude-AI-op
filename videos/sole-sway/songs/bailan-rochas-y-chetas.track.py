# Original arrangement, D minor, 202 BPM double-time electronic cumbia. Runs inside audio.py. Own melody and chords.
# The tune is written on a half-time clock (1 unit = 2 fast beats), so the config's beats are halved here.
SPB *= 2; cfg['notes'] = [{**n, 'beat': n['beat'] / 2, 'len': n['len'] / 2} for n in cfg['notes']]; cfg['sections'] = [{**s, 'bar': s['bar'] / 2} for s in cfg['sections']]
_put, _sw = put, {.25: .239, .5: .424, .75: .697}         # same swing as the chart: 142, 250 and 414 ms after each main beat
def put(b, *a): _put(int(b // 1) + _sw.get(round(b % 1, 3), b % 1), *a)
CH = [([62, 65, 69, 74], 38), ([62, 67, 70, 74], 43), ([61, 64, 69, 73], 33), ([62, 65, 69, 74], 38)]
CH2 = [([62, 65, 70, 74], 34), ([60, 65, 69, 72], 41), ([61, 64, 67, 73], 33), ([62, 65, 69, 74], 38)]
K, CL, H = kick(), clap(), hat(.02)
_b = [n['beat'] for n in cfg['notes']]; HITS = sorted({b for b in _b if _b.count(b) == 2})   # every double stomp gets a band hit
rest = lambda b: 84.9 <= b < 90 or b >= 134               # band stop, then the final stomp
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
        play(b + q, 'drum', G1, .34, .3); play(b + q + .75, 'drum', G2, .30, .3); (q == 2 or bar < 6) and play(b + q + (.25 if bar >= 6 else .5), 'drum', G2, .24, .3)
        if cow: play(b + q, 'drum', BE, .22, -.35)
    for x in ((0, 1, 2, 3) if full else (0, 2)): play(b + x, 'drum', K, .9)
    if clapon: play(b + 1, 'drum', CL, .42); play(b + 3, 'drum', CL, .42)
    for x in (0, .75, 1, 2, 2.25, 2.75, 3): play(b + x, 'drum', H, .16, .2)
    for x, s, g in ((0, CO, .36), (.75, CH_, .34), (1, CS, .38), (2, CO, .36), (2.25, CH_, .28), (2.75, CH_, .36), (3, CS, .40)): play(b + x, 'drum', s, g, -.25)
def tumbao(bar, g=.66):
    r = chord(bar)[1]; [play(bar * 4 + x, 'bass', bass(r + o, d * SPB), g) for x, d, o in ((0, .9, 0), (1.5, .4, 7), (2, .8, 12), (3, .8, 7))]
def keys(bar, g=.34, up=0):
    for x in (0, .75, 2, 2.75): play(bar * 4 + x, 'mus', organ([m + up for m in chord(bar)[0]], .15), g, -.2)
def lead(bar, notes, g=.24, o=0, w=.25): [play(bar * 4 + x, 'lead', chip(m + o, d * SPB, w), g, .1) for x, m, d in notes]
RIFF = [(0, 81, .45), (.75, 79, .22), (1, 77, .45), (1.5, 76, .45), (2, 77, .9), (3.5, 74, .45), (4, 79, .45), (4.75, 77, .22), (5, 76, .45), (5.5, 74, .45), (6, 70, .9), (7, 74, .45), (7.5, 76, .45),
        (8, 77, .7), (9, 76, .45), (9.5, 73, .45), (10, 76, .7), (11, 79, .45), (11.5, 76, .45), (12, 74, 1.3), (14, 69, .3), (14.5, 74, .3), (15, 77, .7)]
RIFF2 = [(0, 82, .7), (1, 81, .45), (1.5, 79, .45), (2, 77, .7), (3, 74, .7), (4, 81, .7), (5, 79, .45), (5.5, 77, .45), (6, 76, .7), (7, 72, .7), (8, 73, .45), (8.5, 76, .45), (9, 79, .45), (9.5, 82, .45), (10, 81, .9), (11.5, 79, .45), (12, 77, .45), (12.5, 76, .45), (13, 74, .9)]
def fill(b, seq): [put(b + x, 'drum', TB[i], .34, -.4 + .27 * i) for x, i in seq]
for bar in range(0, 2): keys(bar, .22); put(bar * 4, 'mus', supersaw(chord(bar)[0], 3.8 * SPB), .12)   # quiet opening
for bar in range(2, 34):
    drumset = 15 <= bar < 18; groove(bar, True, not drumset, bar >= 10); tumbao(bar, .55 if bar < 7 else .68); keys(bar, .30, 0 if bar < 10 else 12)
    if bar >= 18: [play(bar * 4 + x, 'mus', supersaw([m + 12 for m in chord(bar)[0]], .4 * SPB), .18) for x in (0, 2)]
    if drumset: fill(bar * 4 + 2, ((0, 3), (.25, 2), (.75, 1), (1, 0)))
lead(7, RIFF); lead(15, [n for n in RIFF if n[0] < 11], .24); lead(23, [n for n in RIFF2 if n[0] < 12], .24); lead(23, [n for n in RIFF2 if n[0] < 12], .09, 12, .5); lead(30, RIFF, .24); lead(30, RIFF, .09, 12, .5)
for b in HITS:
    c = chord(int(b // 4))[0] if b < 134 else CH[0][0]; put(b, 'drum', K, 1.05); put(b, 'drum', CL, .6); put(b, 'mus', supersaw([c[0] - 12] + c, (.42 if b < 134 else 1.8) * SPB), .30); put(b, 'bass', bass(chord(int(b // 4))[1] if b < 134 else 38, .4 * SPB), .6)
for s in cfg['sections'][1:]: fill(s['bar'] * 4 - 2, ((1, 0), (1.25, 1), (1.5, 2), (1.75, 3)))
for x, m in ((135.5, 74), (136, 77), (136.5, 81), (137, 79), (137.5, 82), (138, 86)): put(x, 'lead', chip(m, (.36 if x < 138 else 1.2) * SPB, .5), .2)
[put(136 + q + o, 'drum', G, .24, .3) for q in range(3) for o, G in ((0, G1), (.5, G2), (.75, G2))]; put(138, 'mus', supersaw([50] + CH[0][0], 1.2 * SPB), .26); put(138, 'drum', K, 1.)
for s in cfg['sections']:
    if s['bar']: put(s['bar'] * 4, 'fx', noise(1.3, False), .17); put(s['bar'] * 4 - 2, 'fx', noise(2 * SPB), .10)
for i, m in enumerate((74, 74, 74, 86)): put(4 + i, 'step', mallet(m, .3), .5)
def step(m, lane):
    t = T(.15); thock = np.sin(2 * np.pi * ((160 if lane < 0 else 220) * t + 1.5 * (1 - np.exp(-t * 60)))) * np.exp(-t * 36) + .5 * filt(rng.standard_normal(len(t)), [1300, 5600], 'bandpass') * np.exp(-t * 80)
    n = mallet(m, .3); n[:len(t)] += 1.5 * thock; return n * .5
for n in cfg['notes']:
    c = chord(int(n['beat'] // 4))[0]; put(n['beat'], 'step', step((c[0] if n['lane'] < 0 else c[2]) + 12, n['lane']), .64, .42 * n['lane'])
    if n['len']: put(n['beat'], 'fx', chip(c[3], n['len'] * SPB, .12) * .5, .1, .4 * n['lane'])
kb = [b for b in range(8, 134) if not rest(b)] + [134, 138]
