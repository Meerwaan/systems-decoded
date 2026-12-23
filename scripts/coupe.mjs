// La version TikTok et YouTube Shorts d'un court, tirée du MP4 rendu : aucune voix, aucun rendu de plus.
//   1. Avec `courte` dans episode.json (23/12) : les passages choisis, bout à bout (scripts/lib/courte.mjs). Chaque
//      raccord tombe dans un silence, sur la coupe de l'image quand il y en a une. Le décor sonore est remonté sur le
//      temps de la courte (scripts/lib/bande.mjs) : aucun son tranché ; sans les deux pistes, 30 ms de fondu au raccord.
//      La planche des raccords (.cache/coupe/<ep>-raccords-N.jpg) se REGARDE : un bandeau ou un sous-titre d'une
//      phrase retirée ne se voit que là.
//   2. Sans : l'ancien pilote du 26/11, le film arrêté net sur la question du commentaire.
//   npm run coupe -- 081                    → renders/081-radar-tourelle-tiktok.mp4 (+ -tiktok-iphone.mp4 au-delà de 30 Mio)
//   npm run coupe -- 084 --plan             → le calcul seul : durée, ouverture, réponse, texte (sans MP4)
//   npm run coupe -- 081 --out essai.mp4    → ailleurs, pour comparer (pas de copie téléphone)
//   npm run coupe -- 057 --apres like       → l'ancienne coupe, à la fin d'un autre beat (ignore `courte`)
//   npm run coupe -- 057 --marge 0.9        → …tenue après le dernier mot
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/env.mjs";
import { tool, loudness, ceiling } from "./lib/ffmpeg.mjs";
import { loadEpisode, schedule } from "./lib/episode.mjs";
import { courtePlan, printCourte } from "./lib/courte.mjs";
import { courteSon, hasStems, mixStems, swapSound, garantie } from "./lib/bande.mjs";
import { oreille, printOreille } from "./lib/oreille.mjs";
import { phone } from "./phone.mjs";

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

const FADE = 0.03; // at each join: enough to kill the click, too short to be heard

const ff = (args) =>
  new Promise((done, fail) => {
    const p = spawn(tool("ffmpeg"), ["-hide_banner", "-nostats", "-y", ...args], { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d));
    p.on("close", (code) => (code === 0 ? done(err) : fail(new Error(`ffmpeg a échoué (${code})\n${err.slice(-1500)}`))));
  });

/** The picture's own cuts around the joins only (decoding the whole film would take ten times longer). */
async function pictureCuts(src, plan) {
  const spans = plan.segments.flatMap((s, i) => [...(i ? [[s.a - 0.6, 1.1]] : []), [s.b - 0.5, 1.4]]);
  const found = await Promise.all(
    spans.map(async ([from, length]) => {
      const ss = Math.max(0, from);
      const log = await ff(["-ss", ss.toFixed(3), "-t", String(length), "-i", src, "-an", "-vf", "scale=270:-1,select='gt(scene,0.12)',showinfo", "-f", "null", "-"]);
      return [...log.matchAll(/pts_time:([\d.]+)/g)].map((m) => Math.round((ss + Number(m[1])) * plan.fps) / plan.fps);
    }),
  );
  return [...new Set(found.flat())].sort((x, y) => x - y);
}

/** Four pictures around each join (0.15 s and one frame before; the first frame and 0.15 s after), two joins per sheet. */
async function planche(file, plan, name) {
  const folder = path.join(ROOT, ".cache", "coupe");
  for (const f of fs.readdirSync(folder)) if (f.startsWith(`${name}-raccords-`)) fs.rmSync(path.join(folder, f));
  const f = 1 / plan.fps;
  const joins = plan.segments.slice(1).map((s) => s.at);
  const rows = [...joins.map((t) => [t - 0.15, t - f, t, t + 0.15]), [plan.duration - 0.15, plan.duration - f, 0, 0.15]]; // the last row is the loop
  const out = [];
  for (let i = 0; i < rows.length; i += 2) {
    const times = rows.slice(i, i + 2).flat();
    const sheet = path.join(folder, `${name}-raccords-${i / 2 + 1}.jpg`);
    const inputs = times.flatMap((t) => ["-ss", Math.max(0, t - f / 4).toFixed(3), "-i", file]);
    const scaled = times.map((_, k) => `[${k}:v]trim=end_frame=1,scale=360:-2,setsar=1[p${k}]`).join(";");
    const layout = times.map((_, k) => `${(k % 4) * 364}_${Math.floor(k / 4) * 652}`).join("|");
    await ff([...inputs, "-filter_complex", `${scaled};${times.map((_, k) => `[p${k}]`).join("")}xstack=inputs=${times.length}:layout=${layout}:fill=white`, "-frames:v", "1", "-q:v", "3", sheet]);
    out.push(sheet);
  }
  return out;
}

export async function courte(dir, { plan: only = false, out: elsewhere } = {}) {
  const name = path.basename(dir);
  const ep = loadEpisode(dir);
  const sched = schedule(ep);
  const src = path.join(ROOT, "renders", `${name}.mp4`);
  let plan = courtePlan(ep, sched);
  const rendered = fs.existsSync(src) && !!tool("ffmpeg");
  if (rendered && !sched.estimated) plan = courtePlan(ep, sched, await pictureCuts(src, plan));
  console.log(`\n  ${name} · version courte (le film : ${sched.duration.toFixed(1)} s)`);
  printCourte(plan);
  if (only) return null;
  if (!rendered) throw new Error(`Rendu introuvable : ${src} (npm run render -- ${name.slice(0, 3)}) — « --plan » donne le calcul sans lui`);
  if (sched.estimated) throw new Error("Pas de voix à jour : les mots n'ont pas d'instants réels");
  if (plan.issues.some((m) => /vide|chevauchent|mot coupé/.test(m))) throw new Error("Segments à corriger dans episode.json → courte");

  const work = path.join(ROOT, ".cache", "coupe");
  fs.mkdirSync(work, { recursive: true });
  const out = elsewhere ? path.resolve(elsewhere) : path.join(ROOT, "renders", `${name}-tiktok.mp4`);
  // (2 ms early: a seek rounded past a frame's own instant would skip that frame)
  const inputs = plan.segments.flatMap((s) => ["-ss", Math.max(0, s.a - 0.002).toFixed(4), "-t", ((s.catchUp?.end ?? s.b) - s.a).toFixed(4), "-i", src]);
  const n = plan.segments.length;
  const lastWord = plan.words.at(-1).e;
  const sound = plan.segments
    .map((s, i) => {
      const len = s.b - s.a;
      const tail = i === n - 1 ? Math.min(0.35, Math.max(FADE, plan.duration - lastWord - 0.02)) : FADE;
      return `[${i}:a]asetpts=PTS-STARTPTS${i ? `,afade=t=in:d=${FADE}` : ""},afade=t=out:st=${(len - tail).toFixed(4)}:d=${tail.toFixed(4)}${s.hold ? `,apad=pad_dur=${s.hold.toFixed(4)}` : ""}[a${i}]`;
    })
    .join(";");
  const chain = `${sound};${plan.segments.map((_, i) => `[a${i}]`).join("")}concat=n=${n}:v=0:a=1`;

  // the sound first (a second of work): its level decides the one plain gain of the whole cut, as in master()
  const wav = path.join(work, `${name}-courte.wav`);
  const own = hasStems(dir) && ep.sfx?.length ? courteSon(dir, ep, sched, plan) : null; // its own bed, already at level
  if (own) {
    fs.copyFileSync(own.wav, wav);
    if (own.left.length) console.log(`  sons du film absents de la courte (plan retiré) : ${own.left.join(" · ")}`);
    printOreille(oreille(own.dir, own.ep));
  } else await ff([...inputs, "-filter_complex", `${chain}[a]`, "-map", "[a]", "-ar", "48000", wav]);
  const before = own ? null : loudness(wav);
  const gain = before ? -14 - before.i : 0;
  const level = Math.abs(gain) > 0.2 ? `volume=${gain.toFixed(2)}dB,${ceiling(-1.8)}` : "anull";
  const tmp = path.join(work, `${name}-courte.mp4`);
  const video = plan.segments.map((s, i) => `[${i}:v]${s.catchUp ? `select='lt(n,${s.catchUp.keep})+${s.catchUp.picks.map((n) => `eq(n,${n})`).join("+")}',setpts=N/(${plan.fps}*TB)` : `trim=end_frame=${Math.round((s.b - s.a) * plan.fps)},setpts=PTS-STARTPTS`}${s.hold ? `,tpad=stop_mode=clone:stop=${Math.round(s.hold * plan.fps)}` : ""}[v${i}]`).join(";") + `;${plan.segments.map((_, i) => `[v${i}]`).join("")}concat=n=${n}:v=1:a=0[v]`;
  await ff([
    ...inputs, "-i", wav, "-filter_complex", `${video};[${n}:a]${level}[a]`, "-map", "[v]", "-map", "[a]",
    "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-r", String(plan.fps),
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", tmp,
  ]);
  const [after, sheets] = [loudness(tmp), await planche(tmp, plan, name)];
  if (!elsewhere && fs.existsSync(out)) fs.copyFileSync(out, path.join(work, `${name}-tiktok-avant.mp4`));
  fs.copyFileSync(tmp, out);
  fs.rmSync(tmp);
  fs.rmSync(wav);
  const mb = fs.statSync(out).size / 1048576;
  console.log(`  son : ${after?.i.toFixed(1)} LUFS · crête ${after?.tp.toFixed(1)} dBTP`);
  console.log(`  → ${out} (${mb.toFixed(1)} Mio)`);
  console.log(`  à regarder avant de livrer (avant | avant | après | après, dernière ligne = la boucle) :\n${sheets.map((s) => `    ${s}`).join("\n")}\n`);
  if (!elsewhere) phone(dir, { suffix: "-tiktok" });
  return out;
}

/** A new soundtrack under the films already rendered: the long one, the short one, their phone copies. The picture is
 *  copied; the files as they were are kept in .cache/garantie/son/. */
export async function resound(dir) {
  const name = path.basename(dir);
  const ep = loadEpisode(dir);
  const sched = schedule(ep);
  const film = path.join(ROOT, "renders", `${name}.mp4`);
  if (!hasStems(dir) || sched.estimated) throw new Error("Il faut la voix (audio/voix.wav) et le décor (audio/bed.wav) à jour");
  const length = (f) => Number(spawnSync(tool("ffprobe"), ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).stdout);
  const put = (file, wav, seconds, rate) => {
    if (!fs.existsSync(file)) return;
    if (Math.abs(length(file) - seconds) > 0.05) throw new Error(`${path.basename(file)} : ${length(file).toFixed(2)} s d'image pour ${seconds.toFixed(2)} s de son — à refaire (render ou coupe)`);
    garantie(file);
    swapSound(file, wav, { rate });
    console.log(`  → ${path.basename(file)} : son remplacé, image intacte`);
  };
  const work = path.join(ROOT, ".cache", "coupe");
  fs.mkdirSync(work, { recursive: true });
  const wav = path.join(work, `${name}-longue.wav`);
  const l = mixStems({ voix: path.join(dir, "audio", "voix.wav"), bed: path.join(dir, "audio", "bed.wav"), volume: ep.bedVolume ?? 0.7, out: wav, duration: sched.duration });
  console.log(`\n  ${name} · longue : ${l.i.toFixed(1)} LUFS · crête ${l.tp.toFixed(1)} dBTP`);
  for (const f of [film, film.replace(/\.mp4$/, "-iphone.mp4")]) put(f, wav, length(film), "192k");
  if (!ep.courte?.segments?.length) return;
  const plan = courtePlan(ep, sched, await pictureCuts(film, courtePlan(ep, sched)));
  const own = courteSon(dir, ep, sched, plan);
  console.log(`  courte : ${own.loud.i.toFixed(1)} LUFS · crête ${own.loud.tp.toFixed(1)} dBTP${own.left.length ? ` · absents (plan retiré) : ${own.left.join(" · ")}` : ""}`);
  if (!printOreille(oreille(own.dir, own.ep))) throw new Error("✗ « oreille » sur la courte : son non remplacé");
  for (const s of ["-tiktok", "-tiktok-iphone"]) put(film.replace(/\.mp4$/, `${s}.mp4`), own.wav, plan.duration, "256k");
}

export async function coupe(dir, opts = {}) {
  if (loadEpisode(dir).courte?.segments?.length && !opts.apres) return courte(dir, opts);
  if (opts.plan) throw new Error("Pas de champ `courte` dans episode.json (docs/recette-script.md → « Écrire pour deux sorties »)");
  const name = path.basename(dir);
  const src = path.join(ROOT, "renders", `${name}.mp4`);
  const out = opts.out ? path.resolve(opts.out) : path.join(ROOT, "renders", `${name}-tiktok.mp4`);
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
