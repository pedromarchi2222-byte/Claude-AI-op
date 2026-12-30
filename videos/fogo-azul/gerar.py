#!/usr/bin/env python3
"""Gera o vídeo e a capa a partir de config.toml.   python3 gerar.py [--so-capa | --so-som]
Requer Python 3.11+, numpy, ffmpeg e Node com Playwright."""
import hashlib, json, os, shutil, subprocess, sys, tempfile, tomllib
RAIZ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(RAIZ, "src"))
import som

p = lambda *a: os.path.join(RAIZ, *a)
roda = lambda *c: subprocess.run([str(x) for x in c], check=True)


def conferir(cfg):
    C = cfg["cena"]; assert len(C) == 8, "O vídeo tem 8 cenas"; assert C[0]["inicio"] == 0, "A cena 1 começa em 0"
    for i, (a, b) in enumerate(zip(C, C[1:]), 1): assert abs(a["fim"] - b["inicio"]) < 1e-6, f"A cena {i + 1} precisa começar quando a cena {i} termina"
    for i, c in enumerate(C, 1):
        for t in c.get("texto", []): assert len(" ".join(t["linhas"]).split()) <= 7, f"Cena {i}: mais de 7 palavras no texto"; assert c["inicio"] <= t["entra"] < t["sai"] <= c["fim"], f"Cena {i}: texto fora do tempo da cena"
    for t in C[-1].get("texto", []): assert t["sai"] < C[-1]["fim"] - .05, "O texto final precisa sair antes do último quadro (loop)"


def vozes(cfg):  # devolve as cenas que ficam sem fala. falas.json guarda o texto e a marca de cada gravação
    reg = p("audio/voz/falas.json"); antes = json.load(open(reg)) if os.path.exists(reg) else {}; wav = lambda i: p(f"audio/voz/cena{i}.wav")
    marca = lambda i: hashlib.md5(open(wav(i), "rb").read()).hexdigest() if os.path.exists(wav(i)) else None
    muda = []
    for i, c in enumerate(cfg["cena"], 1):
        if c.get("voz") and (marca(i) is None or (str(i) in antes and antes[str(i)][0] != c["voz"] and antes[str(i)][1] == marca(i))): muda.append((i, c))  # texto novo com o áudio antigo
    mudas = set()
    if muda:
        try: import voz; voz.gerar(muda, cfg["som"], p("audio/voz"))
        except ImportError as e:  # sem o gerador de voz a cena sai muda, nunca com a fala antiga
            mudas = {i for i, _ in muda}; print(f"AVISO: a fala mudou nas cenas {sorted(mudas)} e o gerador de voz não está instalado (falta {e.name}). Elas saem sem voz.\n       Grave a fala nova em audio/voz/cena{min(mudas)}.wav e rode de novo, ou instale o gerador (veja src/voz.py).")
    json.dump({**antes, **{str(i): [c["voz"], marca(i)] for i, c in enumerate(cfg["cena"], 1) if c.get("voz") and i not in mudas}}, open(reg, "w"), ensure_ascii=False, indent=1); return mudas


def main():
    cfg = tomllib.load(open(p("config.toml"), "rb")); conferir(cfg); os.makedirs(p("saida"), exist_ok=True); op = sys.argv[1:]; V = cfg["video"]; T = cfg["cena"][-1]["fim"]
    with tempfile.TemporaryDirectory() as d:
        j = os.path.join(d, "cfg.json"); json.dump(cfg, open(j, "w"))
        if "--so-som" not in op: roda("node", p("src/render.cjs"), j, d, "capa", 1); shutil.move(os.path.join(d, "capa.png"), p("saida/capa.png"))
        if "--so-capa" in op: return
        mudas = vozes(cfg) if cfg["som"]["narracao"] else ()
        som.montar(cfg, p("audio/voz"), os.path.join(d, "som.wav"), mudas)
        if "--so-som" in op: shutil.copy(os.path.join(d, "som.wav"), p("saida/som.wav")); return
        roda("node", p("src/render.cjs"), j, os.path.join(d, "q"), "todos", os.cpu_count() or 4)
        roda("ffmpeg", "-nostdin", "-v", "error", "-y", "-framerate", V["fps"], "-i", os.path.join(d, "q", "q%05d.jpg"), "-i", os.path.join(d, "som.wav"),
             "-vf", "scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709:flags=bicubic+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p", "-c:v", "libx264", "-profile:v", "high", "-level", "4.1", "-preset", "slow", "-crf", "20", "-aq-mode", "3", "-maxrate", "12M", "-bufsize", "18M", "-g", V["fps"], "-bf", "2", "-force_key_frames", (T * V["fps"] - 1) / V["fps"] - .001,
             "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:linear=true,alimiter=limit=0.80:attack=3:release=80:level=false,aresample=48000", "-c:a", "aac", "-aac_coder", "fast", "-b:a", "192k", "-ar", "48000", "-t", T, "-movflags", "+faststart", p("saida/fogo-azul-reels.mp4"))
    print("Pronto: saida/fogo-azul-reels.mp4 e saida/capa.png")


main()
