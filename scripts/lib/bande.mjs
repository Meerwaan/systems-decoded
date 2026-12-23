// La bande-son montée depuis ses deux pistes (23/12) : la voix (audio/voix.wav) et le décor (audio/bed.wav, à `bedVolume`).
//   1. LA COURTE a son propre décor. Couper le son déjà mélangé tranchait tout ce qui sonnait au raccord : la fin d'un
//      bruit, l'ambiance, et le départ d'un son qui appartenait au plan retiré (082 : le feu de la guirlande, 0,08 s
//      audible). Ici les MÊMES sons d'episode.json → sfx sont reposés sur le temps de la courte : l'ambiance
//      continue d'un passage à l'autre, un son commencé avant le raccord finit de sonner, un son du plan retiré n'y est
//      pas, et le décor s'efface sous les mots de la courte. Ni la durée ni l'image ne changent.
//      Un son peut dire `"courte": false` (jamais dans la courte) ; `courte.sfx` : des sons qui ne sont que dans la courte
//      (mêmes champs, mêmes repères du film).
//   2. REMPLACER LE SON d'un film déjà rendu, l'image recopiée telle quelle : `npm run sfx -- 082 --film`.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./env.mjs";
import { tool, loudness, ceiling } from "./ffmpeg.mjs";
import { resolveMoment } from "../../kit/lib/ref.mjs";
import { sfx } from "../sfx.mjs";

const SR = 44100;
const JOIN = 0.03; // the voice's fade at each join (a silence): kills the click, too short to be heard
const RING = 0.35; // how long a sound begun before a join may ring over the next shot

const ff = (args, opts = {}) => {
  const r = spawnSync(tool("ffmpeg"), ["-hide_banner", "-nostats", "-v", "error", "-y", ...args], { maxBuffer: 1 << 30, ...opts });
  if (r.status !== 0) throw new Error(`ffmpeg a échoué (${r.status})\n${String(r.stderr).slice(-1200)}`);
  return r;
};
const mono = (file) => {
  const b = ff(["-i", file, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"]).stdout;
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3)));
};
const lengths = new Map();
function lengthOf(file) {
  const p = path.isAbsolute(file) ? file : path.resolve(ROOT, file.includes("/") ? file : path.join("kit", "sons", file));
  if (!lengths.has(p)) lengths.set(p, Number(spawnSync(tool("ffprobe"), ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }).stdout));
  return lengths.get(p);
}

/** The film's sound list laid on the short cut's own time: every reference becomes an instant (s) of the cut. */
export function courteSfx(ep, sched, plan) {
  const at = (ref) => resolveMoment(sched.beats, sched.cues ?? {}, ref);
  const S = plan.segments;
  const inside = (t) => S.find((s) => t >= s.a - 1e-6 && t < s.b - 1e-6);
  const map = (s, t) => s.at + t - s.a;
  const list = [];
  const left = []; // what the cut does not keep, for the report
  for (const x of [...(ep.sfx ?? []), ...(ep.courte?.sfx ?? [])]) {
    const name = String(x.file ?? x.type).replace(/\.wav$/, "");
    if (x.courte === false) continue;
    if (x.type === "space") list.push(x);
    else if (x.type === "hush" || (x.type === "sample" && x.loop)) {
      const f0 = at(x.from ?? 0);
      const f1 = x.to != null ? at(x.to) : sched.duration;
      const kept = S.filter((s) => s.b > f0 && s.a < f1);
      if (!kept.length) { left.push(name); continue; }
      const [first, last] = [kept[0], kept.at(-1)];
      const from = map(first, Math.max(f0, first.a));
      let to = f1 >= last.b ? last.at + last.b - last.a + last.hold : map(last, f1);
      if (x.type === "hush") { list.push({ ...x, from, to }); continue; }
      const y = { ...x, from, to };
      if (last !== S.at(-1) && f1 > last.b) y.to = to += 0.15;
      if (f0 < first.a || f1 > last.b) y.fade = Math.min(x.fade ?? 0.6, 0.15);
      if (x.curve) {
        const pts = x.curve.map(([r, v]) => [at(r), v]).sort((p, q) => p[0] - q[0]);
        const level = (t) => {
          if (t <= pts[0][0]) return pts[0][1];
          for (let k = 1; k < pts.length; k++) if (t < pts[k][0]) { const u = (t - pts[k - 1][0]) / (pts[k][0] - pts[k - 1][0]); return pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * u * u * (3 - 2 * u); }
          return pts.at(-1)[1];
        };
        y.curve = kept.flatMap((s) => [
          [s.at + (s.at ? 0.05 : 0), level(s.a)],
          ...pts.filter(([t]) => t > s.a + 0.05 && t < s.b - 0.05).map(([t, v]) => [map(s, t), v]),
          [s.at + s.b - s.a - 0.05, level(s.b)],
        ]);
      }
      list.push(y);
    } else if (x.type === "sample") {
      const t0 = at(x.at);
      const len = Math.min(x.to != null ? at(x.to) - t0 : x.dur ?? Infinity, lengthOf(x.file) / 2 ** ((x.demi_tons ?? 0) / 12) - (x.offset ?? 0));
      const home = inside(t0);
      const { to: _, ...y } = x;
      if (home) {
        const seen = home.b - t0;
        const next = S[S.indexOf(home) + 1];
        if (len > 0.5 && seen < 0.3 && next && next.a > home.b + 0.05) { left.push(name); continue; } // the removed shot's own sound, ahead of its cut
        y.at = map(home, t0);
        const room = seen + home.hold + (next ? RING : 0);
        y.dur = Math.min(len, room);
        if (len > room) y.fade = Math.max(x.fade ?? 0.03, next ? Math.min(0.3, y.dur / 2) : 0.03);
        list.push(y);
      } else {
        const into = S.find((s) => s.a > t0 && s.a < t0 + len - 0.5); // still sounding when the picture comes in
        if (!into) { left.push(name); continue; }
        list.push({ ...y, at: into.at, offset: (x.offset ?? 0) + (into.a - t0) * 1, dur: Math.min(len - (into.a - t0), into.b - into.a + RING), entree: 0.08 });
      }
    } else {
      // a synthesized sound: placed when its instant is kept
      const key = x.at != null ? "at" : x.to != null ? "to" : "from";
      const s = x[key] != null && inside(at(x[key]));
      if (!s || (x.from != null && x.to != null)) { left.push(name); continue; }
      list.push({ ...x, [key]: map(s, at(x[key])) });
    }
  }
  const beats = sched.beats
    .map((b) => ({ id: b.id, words: plan.words.filter((w) => w.beat === b.id) }))
    .filter((b) => b.words.length)
    .map((b) => ({ ...b, start: b.words[0].s, end: b.words.at(-1).e }));
  return { ep: { ...ep, sfx: list }, sched: { duration: plan.duration, beats, cues: {} }, left };
}

/** Are the two tracks there, and long enough for this film? */
export const hasStems = (dir) => ["voix.wav", "bed.wav"].every((f) => fs.existsSync(path.join(dir, "audio", f)));

/** Voice + bed → one 48 kHz WAV at −14 LUFS: one plain gain, then the ceiling (the film's own master). */
export function mixStems({ voix, bed, volume, out, duration, fadeOut = 0 }) {
  const graph = `[0:a]aresample=48000,aformat=channel_layouts=stereo[v];[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=${volume}[b];[v][b]amix=inputs=2:normalize=0:duration=longest,apad,atrim=end=${duration.toFixed(4)}${fadeOut ? `,afade=t=out:st=${(duration - fadeOut).toFixed(4)}:d=${fadeOut.toFixed(4)}` : ""}[m]`;
  const raw = out.replace(/\.wav$/, "-brut.wav");
  ff(["-i", voix, "-i", bed, "-filter_complex", graph, "-map", "[m]", "-c:a", "pcm_f32le", raw]);
  let gain = -14 - loudness(raw).i;
  let l = null;
  for (let pass = 0; pass < 3; pass++) {
    ff(["-i", raw, "-af", `volume=${gain.toFixed(2)}dB,${ceiling(-1.8)}`, "-ar", "48000", "-c:a", "pcm_s24le", out]);
    l = loudness(out);
    if (Math.abs(l.i + 14) < 0.15) break;
    gain += -14 - l.i;
  }
  fs.rmSync(raw);
  return l;
}

/** The short cut's own soundtrack: { wav, dir (its two tracks, for `oreille`), ep, left, loud }. */
export function courteSon(dir, ep, sched, plan) {
  const work = path.join(ROOT, ".cache", "coupe", `${path.basename(dir)}-son`);
  fs.mkdirSync(path.join(work, "audio"), { recursive: true });
  const c = courteSfx(ep, sched, plan);
  sfx(work, { ep: c.ep, sched: c.sched, force: true, quiet: true });
  const src = mono(path.join(dir, "audio", "voix.wav"));
  const v = new Float32Array(Math.round(plan.duration * SR));
  plan.segments.forEach((s) => {
    const n = Math.round((s.b - s.a) * SR);
    const [i0, o0, f] = [Math.round(s.a * SR), Math.round(s.at * SR), JOIN * SR];
    for (let i = 0; i < n && o0 + i < v.length; i++) v[o0 + i] = (src[i0 + i] ?? 0) * Math.min(1, s.at ? i / f : 1, (n - i) / f);
  });
  const voix = path.join(work, "audio", "voix.wav");
  ff(["-f", "f32le", "-ar", String(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_f32le", voix], { input: Buffer.from(v.buffer) });
  const wav = path.join(work, "bande.wav");
  const loud = mixStems({ voix, bed: path.join(work, "audio", "bed.wav"), volume: ep.bedVolume ?? 0.7, out: wav, duration: plan.duration, fadeOut: plan.loop ? JOIN : Math.min(0.35, Math.max(JOIN, plan.duration - plan.words.at(-1).e - 0.02)) }); // a loop: the ambience goes on into the replay
  return { wav, dir: work, ep: c.ep, left: c.left, loud };
}

/** Another soundtrack under a finished picture, which is copied untouched (packet for packet). */
export function swapSound(mp4, wav, { rate = "192k" } = {}) {
  const tmp = mp4.replace(/\.mp4$/, ".son.mp4");
  const picture = (f) => ff(["-i", f, "-map", "0:v:0", "-c", "copy", "-f", "md5", "-"]).stdout.toString().trim();
  ff(["-i", mp4, "-i", wav, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", rate, "-ar", "48000", "-movflags", "+faststart", tmp]);
  if (picture(mp4) !== picture(tmp)) { fs.rmSync(tmp); throw new Error(`${path.basename(mp4)} : l'image aurait changé, rien n'est remplacé`); }
  fs.renameSync(tmp, mp4);
}

/** The first version of a file is kept in .cache/garantie/son/ (never overwritten). */
export function garantie(file) {
  const kept = path.join(ROOT, ".cache", "garantie", "son", path.basename(file));
  if (fs.existsSync(kept)) return kept;
  fs.mkdirSync(path.dirname(kept), { recursive: true });
  fs.copyFileSync(file, kept, fs.constants.COPYFILE_EXCL);
  return kept;
}
