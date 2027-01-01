"""Synth + mixer for SOLE SWAY soundtracks. The arrangement (own melody, chords, drums) lives in songs/<id>.track.py;
only the tempo comes from the song config. usage: python3 audio.py notes.json out.wav"""
import json, os, sys
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
cfg = json.load(open(sys.argv[1])); SR = 48000; SPB = 60 / cfg['bpm']; OFF = cfg['offset']; DUR = cfg['duration']; N = int(DUR * SR)
rng = np.random.default_rng(7); at = lambda b: OFF + b * SPB; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
BT = cfg.get('beats')                                   # measured beat times (tempo map), else a fixed tempo
if BT: at = lambda b: float(np.interp(b, np.arange(len(BT)), BT)) if 0 <= b <= len(BT) - 1 else BT[0] + b * SPB if b < 0 else BT[-1] + (b - len(BT) + 1) * SPB
bus = {k: np.zeros((N + SR * 4, 2)) for k in ('drum', 'bass', 'mus', 'lead', 'step', 'fx')}
def put(b, name, sig, g=1., pan=0.):
    i = int(round(at(b) * SR));
    if i < 0 or i >= N: return
    a = (pan + 1) * np.pi / 4; e = min(len(sig), len(bus[name]) - i); bus[name][i:i + e, 0] += sig[:e] * g * np.cos(a) * 1.414; bus[name][i:i + e, 1] += sig[:e] * g * np.sin(a) * 1.414
T = lambda d: np.arange(int(d * SR)) / SR
def filt(x, f, kind): return sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)
def env(t, a, d): return np.minimum(1, t / a) * np.exp(-t / d)
saw = lambda f, t, ph=0.: 2 * ((f * t + ph) % 1) - 1
sq = lambda f, t, w=.5: np.where((f * t) % 1 < w, 1., -1.)
def kick():
    t = T(.34); return np.tanh(1.9 * np.sin(2 * np.pi * (48 * t + 7.5 * (1 - np.exp(-t * 32)))) * np.exp(-t * 9)) + .25 * np.exp(-t * 400)
def clap():
    t = T(.26); n = filt(rng.standard_normal(len(t)), [900, 6500], 'bandpass'); e = sum(np.where(t >= o, np.exp(-(t - o) * 130), 0) for o in (0, .011, .022)) * .6 + np.where(t >= .03, np.exp(-(t - .03) * 20), 0); return n * e
def hat(d=.03):
    t = T(d * 6); return filt(rng.standard_normal(len(t)), 7500, 'highpass') * np.exp(-t / d)
def tom(m):
    t = T(.3); return np.sin(2 * np.pi * (hz(m) * t + 2.2 * (1 - np.exp(-t * 30)))) * np.exp(-t * 11)
def noise(d, up=True):
    t = T(d); k = t / d; n = rng.standard_normal(len(t)); return filt(n, 3000, 'highpass') * (k ** 2 if up else np.exp(-t * 2.6))
def bass(m, d):
    t = T(d + .05); f = hz(m); s = .8 * np.sin(2 * np.pi * f * t) + .4 * filt(saw(f, t) + .5 * saw(f * 2.005, t), 620, 'lowpass'); return np.tanh(1.5 * s) * np.minimum(1, t / .005) * np.clip((d + .05 - t) / .05, 0, 1)
def organ(ms, d):
    t = T(d + .06); s = sum(np.sin(2 * np.pi * hz(m) * t) + .5 * sq(hz(m), t, .3) * .5 + .3 * np.sin(4 * np.pi * hz(m) * t) for m in ms) / len(ms); return s * np.minimum(1, t / .003) * np.clip((d + .06 - t) / .06, 0, 1)
def mallet(m, d=.45):
    t = T(d * 2); f = hz(m); return (np.sin(2 * np.pi * f * t + 1.6 * np.exp(-t * 30) * np.sin(2 * np.pi * 4 * f * t)) + .22 * np.sin(6 * np.pi * f * t) * np.exp(-t * 14)) * env(t, .002, d * .45)
def supersaw(ms, d):
    t = T(d + .08); s = sum(saw(hz(m) * (1 + x), t, rng.random()) for m in ms for x in (-.007, -.003, 0, .004, .008)) / (len(ms) * 2.6); return filt(s, 5200, 'lowpass') * np.minimum(1, t / .008) * np.clip((d + .08 - t) / .08, 0, 1)
def chip(m, d, w=.25):
    t = T(d + .05); f = hz(m) * (1 + .006 * np.sin(2 * np.pi * 6 * t) * np.clip((t - .12) * 6, 0, 1)); ph = np.cumsum(f) / SR; s = np.where(ph % 1 < w, 1., -1.) * .6 + .5 * (2 * (ph * 1.004 % 1) - 1); return filt(s, 6500, 'lowpass') * np.minimum(1, t / .004) * np.clip((d + .05 - t) / .05, 0, 1) * (.65 + .35 * np.exp(-t * 7))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'songs', cfg['id'] + '.track.py')).read())
# ---- mix: kick ducking, room, limiter
duck = np.ones(len(bus['drum']))
for b in kb:
    i = int(at(b) * SR); L = int(.22 * SR); seg = 1 - .55 * np.exp(-np.arange(L) / SR * 13); e = min(L, len(duck) - i)
    if e > 0 and i >= 0: duck[i:i + e] = np.minimum(duck[i:i + e], seg[:e])
for k in ('mus', 'bass'): bus[k] *= duck[:, None]
ir = rng.standard_normal((int(1.3 * SR), 2)) * np.exp(-np.arange(int(1.3 * SR)) / SR * 5.2)[:, None]; ir = np.stack([filt(ir[:, c], [300, 6000], 'bandpass') for c in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['mus'] * .3 + bus['lead'] * .45 + bus['step'] * .18 + bus['drum'] * .06
wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:len(send)] for c in (0, 1)], 1)
mix = bus['drum'] * .8 + bus['bass'] * .62 + bus['mus'] * .9 + bus['lead'] * .95 + bus['step'] * 1.0 + bus['fx'] * .8 + wet * .5
mix = mix[:N]; mix = np.tanh(mix * .62); mix /= np.abs(mix).max() / .92
f = int(.25 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None] ** .6
import wave
with wave.open(sys.argv[2], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('peak', np.abs(mix).max().round(3), 'dur', len(mix) / SR)
