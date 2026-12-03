"""Mix d'essai d'un court de Système Décodé avec la chaîne de mixage partagée (outil GTA, pipeline/audio.py) :
voix nettoyée (passe-haut, présence, de-esser, compression douce), notre lit sonore (audio/bed.wav, tel que
scripts/sfx.mjs le rend, au même rapport à la voix que le rendu : bedVolume), master -14 LUFS, crête vraie -1,5 dBTP,
sans fondu (la boucle). Puis pose ce son sur l'image du MP4 déjà rendu, sans le réencoder.

  python scripts/oreilles/mix.py <dossier> <bed.wav> <video.mp4> <sortie.mp4> [--voix-brute]
"""
import json, os, sys
sys.path.insert(0, r"C:\Users\merwa.ORDI-MERWAN\Documents\ytb-GTA_actu\pipeline")
import audio as A

dossier, bed, video, sortie = [os.path.abspath(x) for x in sys.argv[1:5]]
brute = "--voix-brute" in sys.argv
ep = json.load(open(os.path.join(dossier, "episode.json"), encoding="utf-8"))
vol_bed = ep.get("bedVolume", 0.7)
voix = os.path.join(dossier, "audio", "voix.wav")
travail = os.path.join(os.path.dirname(sortie), "_mix")
os.makedirs(travail, exist_ok=True)
t = lambda n: os.path.join(travail, n)
duree = float(A.mesure.__globals__["subprocess"].run([A.FF.replace("ffmpeg.exe", "ffprobe.exe"), "-v", "error", "-show_entries",
        "format=duration", "-of", "csv=p=0", video], capture_output=True, text=True).stdout.strip())

af = "anull" if brute else A.VOIX_AF
A._run(["-i", voix, "-af", af, "-ar", "48000", "-ac", "2", t("voix.wav")])
g = A.VOIX_LUFS - A.mesure(voix)[0]           # même gain pour la voix et le lit : le rapport voix / sons du rendu ne bouge pas
gv = A.VOIX_LUFS - A.mesure(t("voix.wav"))[0]
fc = (f"[0:a]volume={gv:.2f}dB,apad=whole_dur={duree},atrim=0:{duree}[v];"
      f"[1:a]aresample=48000,aformat=channel_layouts=stereo,volume={vol_bed}*{10 ** (g / 20):.4f},apad=whole_dur={duree},atrim=0:{duree}[b];"
      f"[v][b]amix=inputs=2:normalize=0:duration=longest,atrim=0:{duree},"
      f"acompressor=threshold=-9dB:ratio=2:attack=25:release=250,alimiter=limit={10 ** (A.CRETE_DB / 20):.3f}:level=false,"
      f"afade=t=in:d=0.008,afade=t=out:st={duree - 0.05:.3f}:d=0.05[out]")
A._run(["-i", t("voix.wav"), "-i", bed, "-filter_complex", fc, "-map", "[out]", "-c:a", "pcm_s24le", t("premaster.wav")])
gain = A.CIBLE_LUFS - A.mesure(t("premaster.wav"))[0]
for _ in range(3):
    A._run(["-i", t("premaster.wav"), "-af", f"volume={gain:.2f}dB,alimiter=limit={10 ** ((A.CRETE_DB - 1.2) / 20):.3f}:level=false:attack=3:release=60",
            "-ar", "48000", "-c:a", "pcm_s16le", t("mix.wav")])
    i, lra, tp = A.mesure(t("mix.wav"))
    if abs(i - A.CIBLE_LUFS) <= 0.3:
        break
    gain += A.CIBLE_LUFS - i
A._run(["-i", video, "-i", t("mix.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", sortie])
print(f"mix : {i:.1f} LUFS · crête {tp:.1f} dBTP · dynamique {lra:.1f} LU · voix {'brute' if brute else 'traitée'} · lit x{vol_bed} → {sortie}")
