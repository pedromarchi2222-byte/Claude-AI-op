"""Narração sintética (Kokoro, local e gratuita). Só roda quando o texto ou a voz mudam na configuração.
Requer:  pip install kokoro-onnx soundfile   e os arquivos kokoro.onnx e <voz>.bin em KOKORO_DIR."""
import json, os, re, sys, wave
import numpy as np

SR = 24000
PRONUNCIA = {"nuʃˈu": "njuʃˈu"}  # nüshu: o ü chinês soa entre "i" e "u"
PAUSA = {".": 0.30, ":": 0.22}


def aparar(a, lim=0.012):
    i = np.where(np.abs(a) > lim)[0]
    return a[max(0, i[0] - 360): i[-1] + 1500] if len(i) else a


def gerar(cenas, voz, pasta):
    d = os.environ.get("KOKORO_DIR", os.path.join(os.path.dirname(__file__), "..", "kokoro"))
    from kokoro_onnx import Kokoro
    npz = os.path.join(pasta, "_voz.npz")
    np.savez(npz, **{voz: np.fromfile(os.path.join(d, voz + ".bin"), dtype=np.float32).reshape(-1, 1, 256)})
    k = Kokoro(os.path.join(d, "kokoro.onnx"), npz)
    for i, c in cenas:
        cabe = c["fim"] - c["voz_entra"] - 0.08   # a fala precisa terminar dentro da cena
        for vel, pk in [(1.0, 1.0), (1.0, .7), (1.04, .7), (1.08, .6), (1.12, .5)]:
            a = falar(k, c["voz"], voz, vel, pk)
            if len(a) / SR <= cabe:
                break
        a *= 0.09 / np.sqrt(np.mean(a[np.abs(a) > 0.02] ** 2))
        with wave.open(os.path.join(pasta, f"cena{i}.wav"), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((np.clip(a, -1, 1) * 32767).astype("<i2").tobytes())
        print(f"  voz cena {i}: {len(a) / SR:.2f} s de {cabe:.2f} s (ritmo {vel})  {c['voz']}")
    os.remove(npz)


def falar(k, texto, voz, vel, pk):
    partes, saida = re.findall(r"[^.:]+[.:]", texto), []
    for j, p in enumerate(partes):
        f = k.tokenizer.phonemize(p.strip(), "pt-br")
        for a, b in PRONUNCIA.items():
            f = f.replace(a, b)
        s, sr = k.create(f, voice=voz, speed=vel, is_phonemes=True)
        assert sr == SR
        saida.append(aparar(np.asarray(s, dtype=np.float32)))
        if j < len(partes) - 1:
            saida.append(np.zeros(int(SR * PAUSA[p[-1]] * pk), np.float32))
    return np.concatenate(saida)
