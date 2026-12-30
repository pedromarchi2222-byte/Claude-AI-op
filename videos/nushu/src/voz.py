"""Narração sintética em português do Brasil (VoxCPM2, local, licença Apache-2.0).
A voz foi criada por descrição; não imita nenhuma pessoa. audio/voz/referencia.wav guarda o timbre, para
todas as cenas soarem como a mesma narradora. Só roda quando a fala, o tom ou a voz mudam na configuração.
Requer:  pip install "torch==2.9.1" "torchaudio==2.9.1" voxcpm faster-whisper soundfile   (o modelo tem ~5 GB; VOXCPM_DIR = pasta já baixada)"""
import difflib, os, re, unicodedata
import numpy as np
import soundfile as sf

SR = 48000
FALADO = {"nüshu": "niuchú", "China": "Xina", "casava": "cazava"}  # grafia que faz a narradora pronunciar certo
TENTATIVAS = 3


def limpo(t):
    t = unicodedata.normalize("NFD", t.lower().replace("quarenta", "40")); return re.findall(r"[a-z0-9]+", "".join(c for c in t if not unicodedata.combining(c)))


def aparar(a, lim=.012):
    e = np.convolve(np.abs(a), np.ones(480) / 480, "same"); i = np.where(e > lim * .6)[0]
    return a[max(0, i[0] - 480): i[-1] + 2400]


def encurtar(a, maximo=.20):  # pausas longas demais entre frases viram pausas de Reels
    e = np.convolve(np.abs(a), np.ones(960) / 960, "same") > .008; m = int(maximo * SR); out, i, n = [], 0, len(a)
    while i < n:
        j = i
        while j < n and e[j] == e[i]: j += 1
        t = a[i:j]
        if not e[i] and len(t) > m: c = m // 2; r = np.linspace(1, 0, c); t = np.concatenate([t[:c] * r, t[-c:] * r[::-1]])
        out.append(t); i = j
    return np.concatenate(out)


def gerar(cenas, som, pasta):
    import torch
    from faster_whisper import WhisperModel
    from voxcpm import VoxCPM
    m = VoxCPM.from_pretrained(os.environ.get("VOXCPM_DIR", "openbmb/VoxCPM2"), load_denoiser=False, optimize=False, device="cpu")
    ouvido = WhisperModel("small", compute_type="int8"); ref = os.path.join(pasta, "referencia.wav")
    for i, c in cenas:
        fala = c["voz"]
        for a, b in FALADO.items(): fala = fala.replace(a, b)
        melhor = None
        for k in range(int(os.environ.get("VOZ_TENTATIVAS", TENTATIVAS))):
            torch.manual_seed(100 * i + k); w = m.generate(text=f"({c.get('tom', som['tom'])}){fala}", reference_wav_path=ref, cfg_value=2.0, inference_timesteps=10)
            w = encurtar(aparar(np.asarray(w, np.float32))); n = len(w) // 3
            s, _ = ouvido.transcribe(np.interp(np.arange(n) * 3, np.arange(len(w)), w).astype(np.float32), language="pt"); ouviu = " ".join(x.text for x in s)
            certo = difflib.SequenceMatcher(None, limpo(c["voz"]), limpo(ouviu)).ratio(); nota = certo * 10 - len(w) / SR * .25 - 2 * ("?" in ouviu)  # exatidão, depois rapidez; entonação de pergunta não serve
            print(f"@ cena {i} tentativa {k + 1}: {len(w) / SR:.2f} s, exatidão {certo:.2f} |{ouviu}", flush=True); sf.write(os.path.join(os.environ.get("VOZ_RASCUNHO", pasta), f"_c{i}t{k + 1}.wav"), w, SR) if os.environ.get("VOZ_RASCUNHO") else None
            if melhor is None or nota > melhor[0]: melhor = (nota, w)
        sf.write(os.path.join(pasta, f"cena{i}.wav"), melhor[1] * (.8 / np.abs(melhor[1]).max()), SR, subtype="PCM_16")
