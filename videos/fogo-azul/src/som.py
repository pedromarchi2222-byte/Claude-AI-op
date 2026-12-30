"""Trilha e efeitos, sintetizados aqui (sem amostras de terceiros). 120 bpm: todos os cortes do roteiro caem no tempo.
O áudio é circular: o rabo do fim soa no começo."""
import os, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(27)


def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a, r): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / r)


def faixa(x, lo, hi, o=6):  # passa-faixa por FFT, bordas suaves
    f = np.fft.rfftfreq(len(x), 1 / SR); X = np.fft.rfft(x)
    return np.fft.irfft(X / (1 + (lo / np.maximum(f, 1)) ** o) ** .5 / (1 + (f / hi) ** o) ** .5, len(x))


def ruido(d, lo, hi): x = faixa(rng.standard_normal(int(d * SR)), lo, hi); return x / (np.abs(x).max() + 1e-9)
def sino(f, d=2.2): t = t_(d); return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / (r * d)) for m, a, r in [(1, 1, .28), (2.0, .4, .2), (3.01, .18, .1), (5.4, .10, .04)]) * np.minimum(1, t / .003)
def tecla(f, d=.9): t = t_(d); return (np.sin(2 * np.pi * f * t) + .30 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / .05) + .22 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / .18)) * np.exp(-t / (.32 * d)) * np.minimum(1, t / .004)
def surdo(f=58, d=.7): t = t_(d); return np.sin(2 * np.pi * (f * t + 1.6 * (1 - np.exp(-t / .03)))) * np.exp(-t / .17)
def tamborim(): t = t_(.09); return (np.sin(2 * np.pi * 760 * t) + .6 * np.sin(2 * np.pi * 1210 * t)) * np.exp(-t / .013) + ruido(.09, 1500, 7000) * np.exp(-t / .008) * .5
def ganza(f): n = int(.07 * SR); return ruido(.07, 5200, 13000) * env(n, .012, .016) * f
def sopro(d, lo, hi, pico=.6): n = int(d * SR); u = np.arange(n) / n; e = np.where(u < pico, (u / pico) ** 2, ((1 - u) / (1 - pico)) ** 1.5); return ruido(d, lo, hi) * e


def estouro(perto=.5, d=2.2):  # perto = 0 (abafado, ao longe) .. 1
    n = int(d * SR); t = np.arange(n) / SR; g = faixa(rng.standard_normal(n), 32, 130 + 900 * perto ** 1.6, 4); g /= np.abs(g).max(); return g * env(n, .012 + .02 * (1 - perto), .20 + .16 * perto) + .8 * np.sin(2 * np.pi * (44 * t + 1.3 * (1 - np.exp(-t / .05)))) * env(n, .008, .26)


def crepitar(d, dens=60, lo=2500, hi=11000):
    n = int(d * SR); x = np.zeros(n)
    for i in rng.integers(0, n - 900, int(d * dens)): m = rng.integers(40, 420); x[i:i + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / (m * .18)) * rng.random() ** 2.5
    return faixa(x, lo, hi) * np.sin(np.pi * np.minimum(1, np.arange(n) / n * 1.02)) ** .7


class Faixa:
    def __init__(s, T): s.n = int(round(T * SR)); s.x = np.zeros((s.n, 2))
    def poe(s, a, t, g=1., pan=0.):  # soma em posição circular
        i = (int(t * SR) + np.arange(len(a))) % s.n; L, R = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        np.add.at(s.x, (i, 0), a * g * L * 1.414); np.add.at(s.x, (i, 1), a * g * R * 1.414)


def sala(x, seg_=1.9, g=.3, hi=5200):  # reverberação por convolução circular
    n = len(x); m = int(seg_ * SR); t = np.arange(m) / SR; out = x.copy()
    for c in (0, 1):
        h = np.zeros(n); r = faixa(rng.standard_normal(m), 150, hi) * np.exp(-t / (seg_ / 5)); h[:m] = r / np.sqrt((r ** 2).sum()); out[:, c] += g * np.fft.irfft(np.fft.rfft(x[:, c]) * np.fft.rfft(h), n)
    return out


nota = lambda m: 440 * 2 ** ((m - 69) / 12)
ACORDES = [(45, [57, 60, 64, 71]), (41, [57, 60, 65, 69]), (48, [55, 60, 64, 67]), (43, [55, 59, 62, 69])]  # lá menor com nona, fá, dó, sol


def cama(ms, d):  # acorde macio, serras desafinadas e filtradas
    t = t_(d); x = np.zeros((len(t), 2))
    for m in ms:
        for k, cents in enumerate((-7, 0, 6)):
            f = nota(m) * 2 ** (cents / 1200); s = sum(np.sin(2 * np.pi * f * h * t + rng.random() * 6.3) / h for h in range(1, 9) if f * h < 3200); x[:, 0] += s * (.8 if k != 2 else .35); x[:, 1] += s * (.8 if k != 0 else .35)
    x[:, 0] = faixa(x[:, 0], 120, 1500, 3); x[:, 1] = faixa(x[:, 1], 120, 1500, 3); return x * (np.minimum(1, t / .35) * np.minimum(1, (d - t) / .4))[:, None] / 12


def musica(T, C):
    pad, sec = Faixa(T), Faixa(T); b = .5; s = [c["inicio"] for c in C] + [T]; nb = int(round(T / 2))
    for i in range(nb):
        raiz, ac = ACORDES[i % 4] if i < nb - 2 else ACORDES[(2, 3)[i - nb + 2]]; t0 = i * 2.
        p = cama(ac, 2.4); j = (int(t0 * SR) + np.arange(len(p))) % pad.n; np.add.at(pad.x, j, p * .85)
        for k in range(16):  # arpejo e percussão em semicolcheias
            tt = t0 + k * .125; cena = max(q for q in range(8) if tt >= s[q] - 1e-6)
            if cena == 5: continue
            cheio = cena in (3, 6); meio = cena in (1, 4, 7)
            if k % 2 == 0 and (cheio or meio or k % 4 == 0): n = (ac + [ac[1] + 12, ac[2] + 12])[[0, 2, 3, 4, 1, 3, 5, 2][k // 2]] + 12; pad.poe(tecla(nota(n)), tt, .16 + .06 * (k % 4 == 0), .5 * np.sin(k * 1.3))
            if (cheio and k in (0, 3, 6, 8, 11, 14)) or (meio and k in (0, 6, 8)): t = t_(.42); sec.poe((np.sin(2 * np.pi * nota(raiz) * t) + .35 * np.sin(4 * np.pi * nota(raiz) * t)) * env(len(t), .006, .16), tt, .42)
            if cheio or meio: sec.poe(ganza((.55, .22, .38, .26)[k % 4]), tt, .20 if cheio else .13, .35)
            if cheio and k in (4, 12): sec.poe(surdo(56), tt, .85)
            if (cheio or meio) and k in (0, 8): sec.poe(surdo(74, .4), tt, .55)
            if cheio and "x.x.xx.x.x.xx.x."[k] == "x": sec.poe(tamborim(), tt, .085 + .04 * (k % 4 == 0), -.45)
    x = sala(pad.x, 2.2, .45) + sala(sec.x, .7, .12); e6 = s[5]
    pts = [(0, .75), (s[1], .8), (s[2], .75), (s[3] - .1, .8), (s[3], 1), (s[4] - .1, 1), (s[4] + .1, .8), (e6 - .35, .85), (e6 - .02, 0), (s[6] - .06, 0), (s[6], .95), (s[7] - .1, 1), (s[7] + .2, .8), (T, .75)]
    return x * np.interp(np.arange(pad.n) / SR, *zip(*pts))[:, None]


def efeitos(T, cfg):
    C = cfg["cena"]; s = [c["inicio"] for c in C]; e, perto = Faixa(T), Faixa(T); poe, junto = e.poe, perto.poe
    n = e.n; u = np.arange(n) / SR; mar = faixa(rng.standard_normal(n), 180, 1400, 3); mar /= np.abs(mar).max(); mar *= (.45 + .55 * np.sin(np.pi * 4 * u / T) ** 2) * np.interp(u, [0, s[2], s[2] + 1, s[3] - .3, s[3] + .3, s[5], s[5] + .1, s[6], s[6] + .3, T], [1, 1, .1, .1, .7, .7, .25, .25, .7, 1])
    junto(mar, 0, .22)
    poe(estouro(.16, 2.6), 0, 1.15); poe(estouro(.10, 2.4), .42, .28, .4); poe(crepitar(2.6, 26), .25, .10)                                  # 1: estouro abafado, ao longe
    d = (C[1]["fim"] - s[1]) / 3
    for q, pan in zip((.10, .50, .95, 1.42, 1.85, 2.28), (-.6, .6, -.5, .6, 0, .1)): poe(estouro(.42, 1.8), s[1] + q * d, .62, pan); poe(crepitar(.9, 45), s[1] + q * d + .15, .13, pan)   # 2
    junto(sopro(1.5, 250, 4200, .82), s[2] + .0, .42); poe(estouro(.2, 1.6), s[2] + 1.25, .5)                                                # 3: entra na faísca
    m = C[2]["metal"]; d3 = C[2]["fim"] - s[2] - 1.0; f = crepitar(d3, 55, 900, 7000); junto(f, s[2] + 1.0, .20); q = t_(d3); junto(ruido(d3, 60, 420) * np.minimum(1, q / .5) * np.minimum(1, (d3 - q) / .4) * (.7 + .3 * np.sin(q * 23)), s[2] + 1.0, .12)
    poe(sino(nota(81), 2.6), m, .20); poe(sino(nota(88), 2.4), m + .06, .12, .3); junto(sopro(.7, 600, 6000, .3), m - .15, .16)
    for i, b in enumerate(C[3]["estouro"]):                                                                                                  # 4: um metal por vez
        g = t_(.55); junto(np.sin(2 * np.pi * np.cumsum(900 + 900 * g / .55) / SR) * np.sin(np.pi * g / .55) ** 1.5 * .5 + sopro(.55, 1500, 6000, .8) * .5, b["abre"] - .55, .07); poe(estouro(.62, 2.2), b["abre"], .95); poe(crepitar(1.5, 60), b["abre"] + .2, .18); poe(sino(nota((76, 79, 84)[i % 3]), 2), b["abre"] + .02, .12)
    a = C[3]["saleiro"]; junto(sopro(.4, 500, 3500, .7), a - .1, .20)
    for k in range(int((C[3]["fim"] - a - .7) / .192)): junto(ruido(.13, 3500, 12000) * env(int(.13 * SR), .015, .035), a + .42 + k * .192, .26, .3 if k % 2 else .15)
    for k in range(26): poe(sino(nota(96 + rng.integers(0, 3) * 3), .5), a + .85 + rng.random() * (C[3]["fim"] - a - 1.2), .022, rng.random() * 1.2 - .6)
    fr, qu, a, z = C[4]["frio"], C[4]["quente"], s[4], C[4]["fim"]; g = t_(z - a); L = np.interp(g + a, [a + .15, a + 1.25, fr - .25, fr + .45, qu - .2, qu + .65, z - .75, z - .25], [0, .57, .57, .13, .13, .97, .97, .57]); mov = np.convolve(np.abs(np.gradient(L)) * SR, np.ones(2400) / 2400, "same"); junto(np.sin(2 * np.pi * np.cumsum(180 + 720 * L) / SR) * np.minimum(1, mov * 1.6), a, .075, -.4)   # 5: termômetro
    poe(crepitar(1.2, 90), a + 1.0, .20, .3); poe(sino(nota(83), 1.8), a + 1.2, .14, .3); g = t_(.35); junto(np.sin(2 * np.pi * (300 * g - 260 * g ** 2)) * np.exp(-g / .09), fr + .35, .22, .3); junto(ruido(1.5, 2500, 11000) * np.interp(t_(1.5), [0, .3, 1.1, 1.5], [0, 1, .8, 0]), qu + .4, .085, .3)
    junto(sopro(.5, 300, 3000, .9), s[5] - .52, .22); poe(estouro(.22, 3.2), s[5] + .02, .85)                                               # 6: quase silêncio
    a, B = s[6], C[6]["bola"]; tt = a + .1                                                                                                   # 7: roleta
    while tt < B[-1]["para"] - .05: junto(tamborim(), tt, .10, .5 * np.sin(tt * 9)); tt += .055 + .13 * ((tt - a) / (B[-1]["para"] - a)) ** 1.6
    for i, b in enumerate(B): poe(sino(nota((72, 76, 79, 84)[i % 4]), 2.4), b["para"], .30, (i - 1.5) * .35); junto(surdo(90, .3), b["para"], .45); poe(crepitar(.6, 50), b["para"] + .05, .10, (i - 1.5) * .35)
    g = t_(.95); junto(np.sin(2 * np.pi * np.cumsum(500 + 900 * (g / .95) ** 2) / SR) * np.sin(np.pi * g / .95) ** 2, s[7] + .05, .06); junto(sopro(.95, 800, 6000, .85), s[7] + .05, .14); poe(estouro(.30, 2.0), s[7] + .97, .75); poe(crepitar(1.6, 34), s[7] + 1.3, .12)   # 8
    return sala(e.x, 2.6, .75, 2600) + perto.x


def ler(p):
    w = wave.open(p); a = np.frombuffer(w.readframes(w.getnframes()), {2: "<i2", 4: "<i4"}[w.getsampwidth()]).astype(float) / (32768. if w.getsampwidth() == 2 else 2147483648.)
    a = a.reshape(-1, w.getnchannels()).mean(1); m = int(len(a) * SR / w.getframerate()); X = np.fft.rfft(a); Y = np.zeros(m // 2 + 1, complex); q = min(len(X), len(Y)); Y[:q] = X[:q]; return np.fft.irfft(Y, m) * m / len(a)


def montar(cfg, pasta, saida, mudas=()):
    C = cfg["cena"]; T = C[-1]["fim"]; o = cfg["som"]; v = Faixa(T)
    if o["narracao"]:
        for i, c in enumerate(C, 1):
            p = os.path.join(pasta, f"cena{i}.wav")
            if i in mudas or not c.get("voz") or not os.path.exists(p): continue
            a = faixa(ler(p), 70, 15000); viva = np.abs(a) > .02; a *= .125 / np.sqrt(np.mean(a[viva] ** 2)); v.poe(np.tanh(a * 1.2) / 1.2, c["voz_entra"], 1)
    fala = np.convolve(np.abs(v.x[:, 0]), np.ones(4800) / 4800, "same"); fala = np.convolve(np.minimum(1, fala / .02), np.ones(9600) / 9600, "same")[:, None]
    x = v.x + .05 * (sala(v.x, .6, .5) - v.x)
    if o["musica"]: x = x + musica(T, C) * .30 * (1 - .58 * fala)
    if o["efeitos"]: x = x + efeitos(T, cfg) * .40 * (1 - .45 * fala)
    x = np.tanh(x * 1.3); x *= .89 / np.abs(x).max()
    with wave.open(saida, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
