// Les sons ponctuels d'un dossier, résolus en secondes, face aux coupes franches de l'image rendue.
import fs from "node:fs";
import path from "node:path";
import { loadEpisode, resolveEpisode, schedule } from "../lib/episode.mjs";
import { resolveMoment } from "../../kit/lib/ref.mjs";
const dir = resolveEpisode(process.argv[2]);
const ep = loadEpisode(dir);
const sched = schedule(ep);
const coupes = JSON.parse(fs.readFileSync(process.argv[3], "utf8")).filter(([, s]) => s > 0.25).map(([t]) => t);
const at = (r) => (typeof r === "number" ? r : resolveMoment(sched.beats, sched.cues, r));
const rows = ep.sfx.filter((s) => s.at != null).map((s) => ({ t: at(s.at), file: s.file ?? s.type, ref: s.at, gain: s.gain }));
for (const r of rows) {
  const c = coupes.reduce((b, x) => (Math.abs(x - r.t) < Math.abs(b - r.t) ? x : b), Infinity);
  console.log(`${r.t.toFixed(2).padStart(6)}  ${String(r.file).padEnd(26)} ${String(r.ref).padEnd(24)} coupe la plus proche ${c.toFixed(2)} (${((r.t - c) * 1000).toFixed(0)} ms)`);
}
const seules = coupes.filter((c) => !rows.some((r) => Math.abs(r.t - c) < 0.35));
console.log(`\n${rows.length} sons ponctuels · coupes franches sans son à 0,35 s près : ${seules.map((c) => c.toFixed(2)).join(", ")}`);
