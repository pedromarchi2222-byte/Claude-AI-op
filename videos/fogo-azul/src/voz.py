"""Narração sintética em português do Brasil (VoxCPM2, local, licença Apache-2.0): homem, voz grave, tom de conversa.
A voz foi criada por descrição; não imita nenhuma pessoa. audio/voz/referencia.wav guarda o timbre.
Só roda quando uma fala muda na configuração. Requer:
  pip install "torch==2.9.1" "torchaudio==2.9.1" voxcpm faster-whisper soundfile   (o modelo tem ~5 GB; VOXCPM_DIR = pasta já baixada)"""
import difflib, os, re, unicodedata
import numpy as np
import soundfile as sf
import torch
from faster_whisper import WhisperModel
from voxcpm import VoxCPM

SR = 48000
FALADO = {"2027": "dois mil e vinte e sete", "2028": "dois mil e vinte e oito"}  # números por extenso


def limpo(t):
    for a, b in FALADO.items(): t = t.replace(a, b)
    t = unicodedata.normalize("NFD", t.lower()); return re.findall(r"[a-z0-9]+", "".join(c for c in t if not unicodedata.combining(c)))


def aparar(a):
    v = np.where(np.convolve(np.abs(a), np.ones(480) / 480, "same") > .006)[0]; a = a[max(0, v[0] - 960): v[-1] + 2400].copy(); a[-960:] *= np.linspace(1, 0, len(a[-960:])); return a


def gerar(cenas, som, pasta):
    m = VoxCPM.from_pretrained(os.environ.get("VOXCPM_DIR", "openbmb/VoxCPM2"), load_denoiser=False, optimize=False, device="cpu")
    ouvido = WhisperModel("small", compute_type="int8"); ref = os.path.join(pasta, "referencia.wav")
    for i, c in cenas:
        fala, melhor = c["voz"], None
        for a, b in FALADO.items(): fala = fala.replace(a, b)
        for k in range(3):
            torch.manual_seed(100 * i + k); w = aparar(np.asarray(m.generate(text=f"({som['tom']}){fala}", reference_wav_path=ref, cfg_value=2.0, inference_timesteps=10), np.float32)); n = len(w) // 3
            s, _ = ouvido.transcribe(np.interp(np.arange(n) * 3, np.arange(len(w)), w).astype(np.float32), language="pt"); ouviu = " ".join(x.text for x in s); certo = difflib.SequenceMatcher(None, limpo(c["voz"]), limpo(ouviu)).ratio()
            cabe = len(w) / SR <= c["fim"] - c["voz_entra"]; print(f"  cena {i}, tentativa {k + 1}: {len(w) / SR:.2f} s, exatidão {certo:.2f} |{ouviu}", flush=True)
            if melhor is None or certo + .5 * cabe > melhor[0]: melhor = (certo + .5 * cabe, w)
        if len(melhor[1]) / SR > c["fim"] - c["voz_entra"]: print(f"AVISO: a fala da cena {i} passa do fim da cena; encurte o texto.")
        sf.write(os.path.join(pasta, f"cena{i}.wav"), melhor[1] * (.8 / np.abs(melhor[1]).max()), SR, subtype="PCM_16")
