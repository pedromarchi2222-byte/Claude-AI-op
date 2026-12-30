"""Trilha e efeitos, sintetizados aqui (sem amostras de terceiros). O áudio é circular: o rabo do fim soa no começo."""
import os, wave
import numpy as np

SR = 48000
ORIG = [3, 3, 5, 5, 7, 5, 5, 5, 4]  # durações do roteiro: mesma base das animações
rng = np.random.default_rng(7)


def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a, r):  # ataque e queda em segundos
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / r)


def faixa(x, lo, hi):  # filtro passa-faixa por FFT, bordas suaves
    f = np.fft.rfftfreq(len(x), 1 / SR); X = np.fft.rfft(x)
    return np.fft.irfft(X / (1 + (lo / np.maximum(f, 1)) ** 6) ** .5 / (1 + (f / hi) ** 6) ** .5, len(x))


def ruido(d, lo, hi):
    x = faixa(rng.standard_normal(int(d * SR)), lo, hi); return x / (np.abs(x).max() + 1e-9)


def corda(f, d=2.4, brilho=.55, abaf=.996):  # corda dedilhada (Karplus-Strong), timbre de guzheng
    n = int(d * SR); p = SR / f; N = int(p); b = faixa(rng.standard_normal(max(N, 64) * 8), 60, 2500 + 6500 * brilho)[:N]; b -= b.mean(); b /= np.abs(b).max() + 1e-9
    out = np.empty(0); blocos = [b]; q = b
    for _ in range(n // N):
        q = abaf * (.5 * q + .5 * np.roll(q, 1)) if brilho < .5 else abaf * (.72 * q + .28 * np.roll(q, 1)); blocos.append(q)
    out = np.concatenate(blocos)[:n]; k = (N + (.5 if brilho < .5 else .28)) / p  # corrige a afinação por reamostragem
    out = np.interp(np.arange(n) * k, np.arange(n), out); t = np.arange(n) / SR
    return out * np.exp(-t / (.9 * d / 2.4)) * np.minimum(1, (n - np.arange(n)) / (SR * .1))


def tambor(f=62, d=.9, soco=1.):
    t = t_(d); return np.sin(2 * np.pi * (f * t + f * .55 * .05 * (1 - np.exp(-t / .05)) * 3)) * np.exp(-t / .22) + soco * ruido(d, 200, 1800) * np.exp(-t / .018) * .5


def sino(f, d=2.5):
    t = t_(d); return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / (r * d)) for m, a, r in [(1, 1, .3), (2.01, .5, .2), (2.76, .35, .12), (5.4, .2, .05)]) * np.minimum(1, t / .003)


def madeira(f=900): t = t_(.12); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.7 * t)) * np.exp(-t / .016)


def pincel(d, forte=1., lo=900, hi=7000):  # cerdas secas no papel
    n = int(d * SR); x = ruido(d, lo, hi); g = np.repeat(rng.random(n // 220 + 2), 220)[:n]; g = np.convolve(g, np.ones(160) / 160, 'same')
    e = np.minimum(1, np.arange(n) / (SR * .006)) * (1 - np.arange(n) / n) ** .8; return x * (.35 + 1.1 * g ** 2) * e * forte


def sopro(d, lo, hi, pico=.6): n = int(d * SR); u = np.arange(n) / n; e = np.where(u < pico, (u / pico) ** 2, ((1 - u) / (1 - pico)) ** 1.5); return ruido(d, lo, hi) * e
def crepitar(d, dens=60):
    n = int(d * SR); x = np.zeros(n); k = rng.integers(0, n - 900, int(d * dens))
    for i in k: m = rng.integers(60, 700); x[i:i + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / (m * .18)) * rng.random() ** 2.5
    return faixa(x, 700, 9000) * .9 + ruido(d, 60, 420) * .30 * (.7 + .3 * np.sin(np.arange(n) / SR * 23))


def flauta(f, d):
    t = t_(d); v = 1 + .006 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .5); ph = 2 * np.pi * np.cumsum(f * v) / SR
    return (np.sin(ph) + .35 * np.sin(2 * ph) + .12 * np.sin(3 * ph) + ruido(d, 1500, 6000) * .10) * np.minimum(1, t / .09) * np.minimum(1, (d - t) / .18)


class Faixa:
    def __init__(s, T): s.n = int(round(T * SR)); s.x = np.zeros((s.n, 2))
    def poe(s, a, t, g=1., pan=0.):  # soma em posição circular
        i = (int(t * SR) + np.arange(len(a))) % s.n; L, R = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        np.add.at(s.x, (i, 0), a * g * L * 1.414); np.add.at(s.x, (i, 1), a * g * R * 1.414)


def sala(x, seg_=1.9, g=.3):  # reverberação por convolução circular
    n = len(x); m = int(seg_ * SR); t = np.arange(m) / SR; out = x.copy()
    for c in (0, 1):
        h = np.zeros(n); r = faixa(rng.standard_normal(m), 150, 5200) * np.exp(-t / (seg_ / 5)); h[:m] = r / np.sqrt((r ** 2).sum()); out[:, c] += g * np.fft.irfft(np.fft.rfft(x[:, c]) * np.fft.rfft(h), n)
    return out


ESC = [146.83, 174.61, 196.0, 220.0, 261.63, 293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99, 880.0]  # pentatônica de ré
_ = None
COMP = [[0, 5, 7, 8, 10, 8, 7, 5], [0, 5, 7, 8, 11, 10, 8, 7], [2, 7, 9, 10, 12, 10, 9, 7], [2, 7, 9, 12, 11, 10, 8, 7], [3, 6, 8, 10, 11, 10, 8, 6], [3, 8, 10, 11, 13, 11, 10, 8],
        [1, 6, 8, 9, 11, 9, 8, 6], [1, 6, 9, 11, 10, 9, 8, 6], [0, _, _, 8, _, _, 7, _], [0, _, 5, _, 7, _, 8, _], [0, 0, 5, 5, 7, 7, 8, 8], [0, _, 7, _, 8, _, 10, _], [0, 5, 7, 10, 12, 13, 12, 10], [0, 5, 7, 8, 10, 8, 7, _]]


def musica(T, C):
    f = Faixa(T); nb = max(1, round(T / 2.4)); b = T / nb; o = b / 8
    for i in range(nb):
        p = COMP[min(13, int(i * 14 / nb))]
        for j, k in enumerate(p):
            if k is None: continue
            f.poe(corda(ESC[k] * (.5 if j == 0 else 1), 2.8 if j == 0 else 1.9, .62 if j % 2 == 0 else .5), i * b + j * o + rng.random() * .008, (.55 if j == 0 else .30) * (1 + .15 * rng.random()), (j % 4 - 1.5) * .22)
            if j == 0: f.poe(corda(ESC[k], 2.4, .6), i * b + .018, .28, .1)
        t0 = i * b; calmo = C[5]['inicio'] - .2 < t0 < C[7]['inicio'] - .3
        if not calmo and t0 > .1:  # batida de Reels: tambor nos tempos fortes, madeira e chocalho no contratempo
            for j, g in ((0, .60), (3, .26), (4, .46), (6, .30)): f.poe(tambor(58 if j % 4 == 0 else 78, .6), t0 + j * o, g)
            for j in range(8): f.poe(ruido(.06, 5000, 12000) * env(int(.06 * SR), .002, .014), t0 + j * o, .16 if j % 2 else .08, .3)
            for j in (2, 5, 7): f.poe(madeira(820), t0 + j * o, .10, -.35)
    for a, d, k in [(11.6, 1.3, 8), (12.95, .9, 10), (13.9, 1.7, 9), (16.0, 1.4, 11), (17.4, .7, 10), (18.1, 1.5, 8), (36.4, 1.1, 10), (37.5, 1.0, 11), (38.5, 1.6, 10), (40.1, .7, 8), (40.8, 1.0, 7)]: f.poe(flauta(ESC[k], d * T / 42), a * T / 42, .055, -.25)
    x = sala(f.x, 2.0, .34); s = [c["inicio"] for c in C]; e6 = s[5]
    pts = [(0, .85), (s[3], .9), (s[4], 1), (e6, .9), (e6 + 2.3, .10), (s[6] - .05, .05), (s[6] + .5, .45), (s[7] - .2, .85), (s[7] + 1.7, .7), (s[7] + 2.2, 1), (T, .85)]
    return x * np.interp(np.arange(f.n) / SR, *zip(*pts))[:, None]


def efeitos(T, cfg):
    C = cfg["cena"]; seco, sala_ = Faixa(T), Faixa(T)
    def em(i, u): c = C[i - 1]; return c["inicio"] + u * (c["fim"] - c["inicio"]) / ORIG[i - 1]
    s, r = seco.poe, sala_.poe
    s(pincel(.62, 1, 1100, 7500), 0, .95); s(pincel(.40, 1, 1800, 9000), .09, .75, .35); r(tambor(48, 1.1, .6), 0, .55); s(sopro(.55, 200, 1800, .25), 0, .25)       # 1
    s(sopro(.6, 300, 2500), em(2, 0), .30); s(pincel(.62, 1, 1200, 7000), em(2, 1.35), .42)                                                                         # 2
    s(pincel(.7, 1, 1500, 6500), em(3, .02), .28); r(tambor(80, .4), em(3, .62), .35); s(sopro(1.1, 200, 2200, .75), em(3, .95), .34); s(sopro(.5, 400, 3500), em(3, 1.98), .32)  # 3
    n = int(.62 * SR); t = np.arange(n) / SR; range_ = faixa(np.sign(np.sin(2 * np.pi * np.cumsum(52 + 34 * np.sin(t * 7) + 40 * t) / SR)) * (rng.random(n) * .5 + .5), 260, 1700); s(range_ * np.sin(np.pi * t / .62) ** .5, em(3, 3.0), .13)
    r(tambor(46, 1.2, 1.5), em(3, 3.62), 1.15); s(ruido(.25, 90, 900) * env(int(.25 * SR), .001, .04), em(3, 3.62), .8)
    s(sopro(.45, 700, 4000), em(4, .12), .18)                                                                                                                        # 4
    for i in range(14): s(madeira(1500 + i * 60) * .7 + 0, em(4, 1.3 + .5 * (i / 14) ** .7), .16, (i - 7) / 14)
    s(ruido(.2, 1200, 8000) * env(int(.2 * SR), .002, .05), em(4, 1.78), .40)
    for i in range(21): s(pincel(.085 + .03 * rng.random(), 1, 2200, 8000), em(4, 1.85 + i * .098), .15, .6 - i * .06)
    for i in range(6): r(madeira(520 if i % 2 else 700), em(5, .1 + i * .375), .22); r(sino(1174 if i % 3 else 880, .8), em(5, .1 + i * .375), .04)                    # 5
    for k in range(3): r(sino([587.33, 698.46, 880][k], 2.2), em(5, 2.42 + k * .84), .17, (k - 1) * .5); s(sopro(.8, 200, 900, .5), em(5, 2.4 + k * .84), .10)
    s(sopro(.6, 500, 3000, .85), em(5, 5.0), .16); r(tambor(90, .35, 1.2), em(5, 5.62), .55); s(ruido(.15, 200, 2500) * env(int(.15 * SR), .001, .03), em(5, 5.62), .30)
    s(sopro(.7, 900, 6500, .5), em(6, .12), .26)                                                                                                                       # 6
    t = t_(.35); r(np.sin(2 * np.pi * (620 * t + 1500 * t ** 2)) * np.exp(-t / .05), em(6, 2.62), .42); r(sino(1174.66, 2.5), em(6, 2.64), .05)
    d = (C[6]["fim"] - C[6]["inicio"]); fg = crepitar(d + .3); n = len(fg); u = np.arange(n) / SR; fg *= np.interp(u, [0, .25, 1.2, d - .6, d + .3], [0, .25, 1, .8, 0]); s(fg, C[6]["inicio"], .52)  # 7
    s(sopro(.7, 150, 1500, .4), em(7, .15), .45); n = int((d + 1) * SR); u = np.arange(n) / SR; dr = (np.sin(2 * np.pi * 73.4 * u) + .6 * np.sin(2 * np.pi * 110.3 * u) + .3 * np.sin(2 * np.pi * 146.4 * u)) * np.interp(u, [0, 1.5, d, d + 1], [0, 1, .8, 0]); r(dr, C[6]["inicio"], .06)
    s(sopro(1.6, 600, 5000, .85), em(8, .15), .32)                                                                                                                       # 8
    for x in C[7].get("texto", []):
        if x.get("sinal"): k = x["sinal"] == "escrita"; r(sino(880 if k else 587.33, 2.6), x["entra"], .30); r(tambor(52, 1, .8), x["entra"], .75); s(pincel(.3, 1, 1500, 7500), x["entra"], .30)
    s(sopro(.7, 250, 1800), em(9, .05), .22); s(sopro(1.6, 900, 5000, .45), em(9, 1.35), .16)                                                                          # 9
    K = cfg["contador"]
    for k in range(K["de"], 0, -1):  # estalo a cada número
        tt = K["zera"] - (k - 1) / K["de"] * (K["zera"] - K["comeca"]); quieto = C[5]["inicio"] + 1 < tt < C[5]["fim"]; s(madeira(1250 if k > 5 else 1500), tt, .025 if quieto else .085 if k > 5 else .15, .4)
    return seco.x + sala(sala_.x, 1.5, .5)


def ler(p, n):
    w = wave.open(p); a = np.frombuffer(w.readframes(w.getnframes()), {2: "<i2", 4: "<i4"}[w.getsampwidth()]).astype(float) / (32768. if w.getsampwidth() == 2 else 2147483648.)
    a = a.reshape(-1, w.getnchannels()).mean(1); m = int(len(a) * SR / w.getframerate()); X = np.fft.rfft(a); Y = np.zeros(m // 2 + 1, complex); q = min(len(X), len(Y)); Y[:q] = X[:q]; return np.fft.irfft(Y, m) * m / len(a)


def montar(cfg, pasta, saida):
    C = cfg["cena"]; T = C[-1]["fim"]; n = int(round(T * SR)); o = cfg["som"]; v = Faixa(T)
    if o["narracao"]:
        for i, c in enumerate(C, 1):
            a = ler(os.path.join(pasta, f"cena{i}.wav"), n); viva = np.abs(a) > .02; a *= .125 / np.sqrt(np.mean(a[viva] ** 2)); a = faixa(a, 85, 14000); v.poe(np.tanh(a * 1.3) / 1.3, c["voz_entra"], 1)
    fala = np.convolve(np.abs(v.x[:, 0]), np.ones(4800) / 4800, "same"); fala = np.convolve(np.minimum(1, fala / .02), np.ones(9600) / 9600, "same")[:, None]
    x = v.x * 1.0 + .06 * (sala(v.x, .7, .5) - v.x)
    if o["musica"]: x += musica(T, C) * .24 * (1 - .50 * fala)
    if o["efeitos"]: x += efeitos(T, cfg) * .42 * (1 - .35 * fala)
    x = np.tanh(x * 1.35); x *= .89 / np.abs(x).max()
    with wave.open(saida, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
