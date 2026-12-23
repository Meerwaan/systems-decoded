// node scripts/debit.mjs episodes/<dossier> [tempo]: resserre les blancs des prises de voix (garde 0,18 s + 45 % du reste, « on l'ouvre » intact) et accélère de 5 % sans changer la hauteur, sans crédit. Puis : holds × 0,4 (sauf scene, ouvre), recaler les instants écrits en dur, refaire le son. Premier usage : 077, 18/12 (76 → 65,7 s).
// Tighten a comp's voice: compress the silences inside each take, speed it up (pitch kept), rewrite vo.json.
import fs from "node:fs"; import path from "node:path"; import { spawnSync } from "node:child_process";
const [dir, TEMPO = "1.05"] = process.argv.slice(2);
const T = Number(TEMPO), KEEP = 0.18, RATIO = 0.45, MIN = 0.24, PROTECT = ["ouvre"];
const voFile = path.join(dir, "audio", "vo.json"); const vo = JSON.parse(fs.readFileSync(voFile, "utf8"));
for (const seed of Object.keys(vo.takes)) {
  const take = vo.takes[seed]; const src = path.join(dir, take.file.replace(/-vite\.wav$/, ".wav"));
  const tw = vo.takeWords[seed]; const ws = Object.entries(tw).flatMap(([b, a]) => a.map((w) => ({ ...w, b }))).sort((x, y) => x.s - y.s);
  const cuts = []; // removed chunks [a, b] in source time
  for (let i = 1; i < ws.length; i++) {
    const g = ws[i].s - ws[i - 1].e; if (g <= MIN) continue;
    if (PROTECT.includes(ws[i].b)) continue; // inside « Alors… on l'ouvre » and the rupture before it
    const keep = KEEP + RATIO * (g - KEEP), rm = g - keep, mid = (ws[i - 1].e + ws[i].s) / 2;
    cuts.push([mid - rm / 2, mid + rm / 2]);
  }
  const removedBefore = (t) => cuts.reduce((acc, [a, b]) => acc + (t >= b ? b - a : t > a ? t - a : 0), 0);
  const map = (t) => (t - removedBefore(t)) / T;
  // segments kept
  const segs = []; let c = 0; for (const [a, b] of cuts) { segs.push([c, a]); c = b; } segs.push([c, take.duration]);
  const parts = segs.map(([a, b], i) => `[0:a]atrim=${a.toFixed(4)}:${b.toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st=${Math.max(0, b - a - 0.008).toFixed(4)}:d=0.008[s${i}]`);
  const fc = parts.join(";") + ";" + segs.map((_, i) => `[s${i}]`).join("") + `concat=n=${segs.length}:v=0:a=1,atempo=${T}[out]`;
  const out = src.replace(/\.wav$/, "-vite.wav");
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", src, "-filter_complex", fc, "-map", "[out]", out], { maxBuffer: 1 << 28 });
  if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); }
  const dur = Number(spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]).stdout.toString());
  for (const b of Object.keys(tw)) tw[b] = tw[b].map((w) => ({ ...w, s: +map(w.s).toFixed(3), e: +map(w.e).toFixed(3) }));
  if (vo.cuts?.[seed]) for (const b of Object.keys(vo.cuts[seed])) vo.cuts[seed][b] = vo.cuts[seed][b].map((x) => +Math.min(map(x), dur).toFixed(3));
  console.log(seed, `${cuts.length} blancs resserrés, ${cuts.reduce((a, [x, y]) => a + y - x, 0).toFixed(1)} s retirées · ${take.duration} → ${dur.toFixed(2)} s`);
  take.file = path.relative(dir, out).split(path.sep).join("/"); take.duration = +dur.toFixed(3);
}
vo.debit = { tempo: T, keep: KEEP, ratio: RATIO, min: MIN, protect: PROTECT, date: "2026-12-18" };
fs.writeFileSync(voFile, JSON.stringify(vo, null, 2) + "\n");
