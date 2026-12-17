// La version TikTok d'un court (26/11, pilote 057-058) : le même film, arrêté net à la fin de ce qu'il doit
// (la question du commentaire), sans le like, l'abonnement et la boucle. Pourquoi : sur TikTok, 1 à 3 % des
// spectateurs voient la fin, et le bloc like → abo → boucle perd 60 à 80 % de ceux qui restent (courbes
// d'octobre-novembre, metrics/exports/2026-11-26/releve.md) ; il ne rapporte que 0 à 10 abonnés par film.
// Couper là fait monter la part du film regardée et le taux de complétion, ce que TikTok pèse le plus, et le
// film reboucle sur sa première image (le titre-choc) pendant que la question est encore à l'écran.
// Rien ne bouge dans l'image : on coupe le MP4 rendu, le son garde son mastering (fondu de 0,35 s à la fin).
//   npm run coupe -- 057                    → renders/057-machine-a-laver-tiktok.mp4 (fin du beat `comment` + 0,6 s)
//   npm run coupe -- 057 --apres like       → s'arrête à la fin d'un autre beat
//   npm run coupe -- 057 --marge 0.9        → tenue après le dernier mot
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/env.mjs";
import { tool } from "./lib/ffmpeg.mjs";
import { loadEpisode, schedule } from "./lib/episode.mjs";

/** Where the cut lands (shared with reel-essai.mjs): the end frame, the audio fade, the last words. */
export function coupePoint(dir, { apres = "comment", marge = 0.6 } = {}) {
  const name = path.basename(dir);
  const ep = loadEpisode(dir);
  const sched = schedule(ep);
  const beat = sched.beats.find((b) => b.id === apres);
  if (!beat) throw new Error(`Pas de beat « ${apres} » dans ${name} (beats : ${sched.beats.map((b) => b.id).join(", ")})`);
  const lastWord = beat.words?.length ? beat.words[beat.words.length - 1].e : beat.end;
  const fps = ep.fps || 30;
  // the question card (duelCall) leaves ≈ 0.5 s before the next beat's first word, while the camera starts
  // its move to the like shot: the cut lands before that, so the last frame still asks the question
  const next = sched.beats[sched.beats.indexOf(beat) + 1];
  const nextWord = next?.words?.length ? next.words[0].s : null;
  const stop = nextWord != null ? Math.min(lastWord + marge, nextWord - 0.55) : lastWord + marge;
  const end = Math.round(Math.max(stop, lastWord + 0.15) * fps) / fps; // on a frame
  if (end >= sched.duration - 0.5) throw new Error(`La coupe (${end.toFixed(2)} s) tombe à la fin du film (${sched.duration.toFixed(2)} s) : rien à gagner`);
  // the sound fades after the last word, never over it (0.35 s at most)
  const fadeAt = Math.max(lastWord + 0.02, end - 0.35);
  const fade = Math.max(0.05, end - fadeAt);
  const words = beat.words?.map((w) => w.t).slice(-6).join(" ") ?? "";
  return { name, fps, end, fade, lastWord, words, duration: sched.duration };
}

export function coupe(dir, opts = {}) {
  const name = path.basename(dir);
  const src = path.join(ROOT, "renders", `${name}.mp4`);
  const out = path.join(ROOT, "renders", `${name}-tiktok.mp4`);
  if (!fs.existsSync(src)) throw new Error(`Rendu introuvable : ${src} (npm run render -- ${name.slice(0, 3)})`);
  const ffmpeg = tool("ffmpeg");
  if (!ffmpeg) throw new Error("ffmpeg introuvable");
  const { fps, end, fade, lastWord, words, duration } = coupePoint(dir, opts);
  const sched = { duration };

  const r = spawnSync(
    ffmpeg,
    [
      "-hide_banner", "-loglevel", "error", "-y",
      "-i", src,
      "-t", end.toFixed(3),
      "-map", "0:v:0", "-map", "0:a:0",
      "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-r", String(fps),
      "-af", `afade=t=out:st=${(end - fade).toFixed(3)}:d=${fade.toFixed(3)}`,
      "-c:a", "aac", "-b:a", "256k",
      "-movflags", "+faststart",
      out,
    ],
    { stdio: "inherit" },
  );
  if (r.status !== 0) throw new Error(`ffmpeg a échoué (${r.status})`);
  const mb = fs.statSync(out).size / 1048576;
  console.log(
    `\n  ${name} · version TikTok : ${end.toFixed(1)} s au lieu de ${sched.duration.toFixed(1)} s (−${Math.round((1 - end / sched.duration) * 100)} %)` +
      `\n  dernier mot : « …${words} » à ${lastWord.toFixed(2)} s, tenue ${(end - lastWord).toFixed(2)} s` +
      `\n  → ${out} (${mb.toFixed(1)} Mio)${mb > 30 ? " — plus de 30 Mio : trop lourd pour l'envoyer par la conversation" : ""}\n`,
  );
  return out;
}
