#!/usr/bin/env python3
"""Gera o vídeo e a capa a partir de config.toml.   python3 gerar.py [--so-capa | --so-som]"""
import json, os, shutil, subprocess, sys, tempfile, tomllib
RAIZ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(RAIZ, "src"))
import som

p = lambda *a: os.path.join(RAIZ, *a)
roda = lambda *c: subprocess.run([str(x) for x in c], check=True)


def conferir(cfg):
    C = cfg["cena"]; assert len(C) == 9, "O vídeo tem 9 cenas"; assert C[0]["inicio"] == 0, "A cena 1 começa em 0"
    for i, (a, b) in enumerate(zip(C, C[1:]), 1): assert abs(a["fim"] - b["inicio"]) < 1e-6, f"A cena {i + 1} precisa começar quando a cena {i} termina"
    for i, c in enumerate(C, 1):
        for t in c.get("texto", []):
            assert len(" ".join(t["linhas"]).split()) <= 7, f"Cena {i}: mais de 7 palavras no texto"; assert c["inicio"] <= t["entra"] < t["sai"] <= c["fim"], f"Cena {i}: texto fora do tempo da cena"
    assert C[-1]["texto"][0]["sai"] < C[-1]["fim"] - .05, "O texto final precisa sair antes do último quadro (loop)"


def vozes(cfg):  # só refaz as falas que mudaram; gravações suas em audio/voz/ são mantidas
    reg = p("audio/voz/falas.json"); antes = json.load(open(reg)) if os.path.exists(reg) else {}
    agora = {str(i): [c["voz"], cfg["som"]["voz"], round(c["fim"] - c["voz_entra"], 2)] for i, c in enumerate(cfg["cena"], 1)}
    muda = [(i, c) for i, c in enumerate(cfg["cena"], 1) if not os.path.exists(p(f"audio/voz/cena{i}.wav")) or (str(i) in antes and antes[str(i)] != agora[str(i)])]
    if muda:
        import voz; voz.gerar(muda, cfg["som"]["voz"], p("audio/voz"))
    json.dump(agora, open(reg, "w"), ensure_ascii=False, indent=1)


def main():
    cfg = tomllib.load(open(p("config.toml"), "rb")); conferir(cfg); os.makedirs(p("saida"), exist_ok=True); op = sys.argv[1:]; V = cfg["video"]
    with tempfile.TemporaryDirectory() as d:
        j = os.path.join(d, "cfg.json"); json.dump(cfg, open(j, "w"))
        if "--so-som" not in op: roda("node", p("src/render.cjs"), j, d, "capa", 1); shutil.move(os.path.join(d, "capa.png"), p("saida/capa.png"))
        if "--so-capa" in op: return
        if cfg["som"]["narracao"]: vozes(cfg)
        som.montar(cfg, p("audio/voz"), os.path.join(d, "som.wav"))
        if "--so-som" in op: shutil.copy(os.path.join(d, "som.wav"), "som.wav"); return
        roda("node", p("src/render.cjs"), j, os.path.join(d, "q"), "todos", os.cpu_count() or 4)
        roda("ffmpeg", "-nostdin", "-v", "error", "-y", "-framerate", V["fps"], "-i", os.path.join(d, "q", "q%05d.jpg"), "-i", os.path.join(d, "som.wav"),
             "-vf", "scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-profile:v", "high", "-level", "4.1", "-preset", "slow", "-crf", "19", "-maxrate", "14M", "-bufsize", "20M", "-g", V["fps"], "-bf", "2", "-force_key_frames", (cfg["cena"][-1]["fim"] * V["fps"] - 1) / V["fps"] - .001,
             "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:linear=true,aresample=48000", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", cfg["cena"][-1]["fim"], "-movflags", "+faststart", p("saida/nushu-reels.mp4"))
    print("Pronto: saida/nushu-reels.mp4 e saida/capa.png")


main()
