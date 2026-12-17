// LE FORMAT « ÉCLATÉ » (Enn, depuis le 17/12) : un objet seul, 20 à 25 s en boucle parfaite, sans voix.
// Pièces Sculta (episodes/<ep>/sculta), rendu Blender (episodes/<ep>/blender/eclate.py), étiquettes en page
// (episodes/<ep>/overlay/etiquettes.html), sons de la banque (eclate.json → sons). Recette : docs/recette-eclate.md.
//
//   npm run eclate -- E01 film [--draft]               tout : ancres, 3D, étiquettes, son, MP4 → renders/<ep>-<slug>[-draft].mp4
//   npm run eclate -- E01 planche --at 0,2.5,7 [--draft] [--out f.jpg]   des instants (s) côte à côte, zones TikTok dessinées
//   npm run eclate -- E01 blender [--draft] [--at …]    la 3D seule (cache) · labels : les étiquettes seules · son : la piste
//   options : --samples N (défaut 64, brouillon 24) · --gif (planche animée de la boucle autour de la raccord)
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BLENDER = process.env.SD_BLENDER || "C:/Program Files/Blender Foundation/Blender 5.2/blender.exe";
const argv = process.argv.slice(2);
const flag = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const has = (k) => argv.includes(k);
const [epArg, cmd = "film"] = argv;
const epDir = fs.readdirSync(path.join(ROOT, "episodes")).find((d) => d === epArg || d.startsWith(epArg + "-"));
if (!epDir) { console.error(`✗ dossier introuvable : ${epArg}`); process.exit(1); }
const EP = path.join(ROOT, "episodes", epDir);
const SPEC = JSON.parse(fs.readFileSync(path.join(EP, "eclate.json"), "utf8"));
const N = Math.round(SPEC.duration * SPEC.fps);
const draft = has("--draft");
const CACHE = path.join(ROOT, ".cache", "eclate", epDir, draft ? "draft" : "final");
const FR = path.join(CACHE, "frames"), LB = path.join(CACHE, "labels");
// eclate.json → "habillage": false : l'animation seule (le fond, la 3D, le son), sans en-tête, titre ni étiquettes
const HAB = SPEC.habillage !== false;
for (const d of [FR, LB]) fs.mkdirSync(d, { recursive: true });
const fwd = (p) => p.replaceAll("\\", "/");
const pad = (f) => String(f).padStart(4, "0");

function run(exe, args, label) {
  const t0 = Date.now();
  const r = spawnSync(exe, args, { encoding: "utf8", maxBuffer: 1 << 28 });
  const log = path.join(ROOT, ".cache", "logs", `${epDir.split("-")[0]}-eclate-${label}.log`);
  fs.mkdirSync(path.dirname(log), { recursive: true });
  fs.writeFileSync(log, (r.stdout || "") + (r.stderr || ""));
  const bad = r.status !== 0 || /Traceback|Error:/.test((r.stdout || "") + (r.stderr || "")) && label.startsWith("blender");
  if (bad) { console.error(`✗ ${label} (${log})\n${((r.stdout || "") + (r.stderr || "")).split("\n").filter((l) => /Error|Traceback|line \d+/.test(l)).slice(-12).join("\n")}`); process.exit(1); }
  console.log(`  ✓ ${label} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  return r;
}

function blender(what) {
  const samples = flag("--samples", draft ? "24" : "64");
  run(BLENDER, ["-b", "-P", fwd(path.join(EP, "blender", "eclate.py")), "--", fwd(path.join(ROOT, "kit", "blender")), fwd(EP), fwd(what === "anchors" ? CACHE : FR), what, samples, ...(draft ? ["draft"] : [])], `blender-${what === "anchors" ? "ancres" : "3d"}`);
}

async function labels(frames) {
  const { launchChrome } = await import(pathToFileURL(path.join(ROOT, "scripts", "lib", "chrome.mjs")).href);
  const anchors = HAB ? JSON.parse(fs.readFileSync(path.join(CACHE, "anchors.json"), "utf8")) : {};
  const browser = await launchChrome(["--allow-file-access-from-files"]);
  const t0 = Date.now();
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1080, height: 1920 });
    await page.goto(pathToFileURL(path.join(EP, "overlay", "etiquettes.html")).href, { waitUntil: "load" });
    await page.evaluate((s, a) => window.init(s, a), SPEC, anchors);
    // the background, once
    await page.evaluate(() => document.body.classList.add("is-bg"));
    await page.screenshot({ path: path.join(CACHE, "bg.png") });
    await page.evaluate(() => document.body.classList.remove("is-bg"));
    if (!HAB) frames = [];
    for (const f of frames) {
      await page.evaluate((t) => window.renderAt(t), f / SPEC.fps);
      await page.screenshot({ path: path.join(LB, `${pad(f)}.png`), omitBackground: true });
    }
  } finally { await browser.close(); }
  console.log(`  ✓ étiquettes · ${frames.length} images · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

function soundtrack() {
  // the bank's sounds at their instants (eclate.json → sons: { id, at, db }); a quiet bed: music is added in the app
  const S = SPEC.sons || [];
  const out = path.join(CACHE, "sons.wav");
  if (!S.length) { run("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `anullsrc=r=48000:cl=stereo`, "-t", String(SPEC.duration), out], "son (silence)"); return out; }
  const ins = [], parts = [];
  S.forEach((s, i) => {
    ins.push("-i", fwd(path.join(ROOT, "kit", "sons", `${s.id}.wav`)));
    const ms = Math.max(0, Math.round(s.at * 1000));
    parts.push(`[${i}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${s.db ?? 0}dB,adelay=${ms}|${ms}[s${i}]`);
  });
  const mix = `${parts.join(";")};${S.map((_, i) => `[s${i}]`).join("")}amix=inputs=${S.length}:normalize=0:duration=longest,apad,atrim=0:${SPEC.duration},alimiter=limit=0.89[a]`;
  const raw = path.join(CACHE, "sons-brut.wav");
  run("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", mix, "-map", "[a]", "-ar", "48000", raw], "son");
  // brought to eclate.json → loudness (LUFS, default −16) in two passes, linear: the hits keep their punch
  const I = SPEC.loudness ?? -16;
  const m = spawnSync("ffmpeg", ["-hide_banner", "-i", raw, "-af", `loudnorm=I=${I}:TP=-1.5:LRA=11:print_format=json`, "-f", "null", "-"], { encoding: "utf8" });
  const j = JSON.parse(m.stderr.slice(m.stderr.lastIndexOf("{"), m.stderr.lastIndexOf("}") + 1));
  run("ffmpeg", ["-v", "error", "-y", "-i", raw, "-af", `loudnorm=I=${I}:TP=-1.5:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`, "-ar", "48000", out], `son à ${I} LUFS`);
  return out;
}

function compose(out) {
  const snd = soundtrack();
  const scale = draft ? ",scale=1080:1920:flags=lanczos" : "";
  const fc = HAB ? `[1:v]format=rgba${scale}[p];[0:v][p]overlay=0:0:format=auto[a];[a][2:v]overlay=0:0:format=auto,format=yuv420p[v]`
    : `[1:v]format=rgba${scale}[p];[0:v][p]overlay=0:0:format=auto,format=yuv420p[v]`;
  const lab = HAB ? ["-framerate", String(SPEC.fps), "-i", fwd(path.join(LB, "%04d.png"))] : [];
  run("ffmpeg", ["-v", "error", "-y", "-loop", "1", "-framerate", String(SPEC.fps), "-t", String(SPEC.duration), "-i", fwd(path.join(CACHE, "bg.png")),
    "-framerate", String(SPEC.fps), "-i", fwd(path.join(FR, "%04d.png")), ...lab,
    "-i", fwd(snd), "-filter_complex", fc, "-map", "[v]", "-map", `${HAB ? 3 : 2}:a`, "-c:v", "libx264", "-preset", "slow", "-crf", draft ? "20" : "15",
    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-t", String(SPEC.duration), "-movflags", "+faststart", fwd(out)], "montage");
  const mb = fs.statSync(out).size / 1048576;
  console.log(`→ ${path.relative(ROOT, out)} · ${SPEC.duration} s · ${mb.toFixed(1)} Mio`);
}

function planche(times, out) {
  // each instant: bg + 3D + labels, then TikTok's zones drawn over, side by side at 270 px wide
  const tiles = [];
  times.forEach((t, i) => {
    const f = Math.round(t * SPEC.fps) % N;
    const tile = path.join(CACHE, `pl-${i}.png`);
    const zones = "drawbox=x=0:y=0:w=1080:h=205:color=red@0.18:t=fill,drawbox=x=905:y=880:w=175:h=880:color=red@0.18:t=fill,drawbox=x=0:y=1620:w=1080:h=300:color=red@0.18:t=fill,drawbox=x=0:y=440:w=1080:h=720:color=white@0.25:t=2";
    const scale = draft ? ",scale=1080:1920" : "";
    run("ffmpeg", ["-v", "error", "-y", "-i", fwd(path.join(CACHE, "bg.png")), "-i", fwd(path.join(FR, `${pad(f)}.png`)), ...(HAB ? ["-i", fwd(path.join(LB, `${pad(f)}.png`))] : []),
      "-filter_complex", `[1:v]format=rgba${scale}[p];[0:v][p]overlay[a];[a]${HAB ? "[2:v]overlay," : "null,"}${has("--zones") ? zones + "," : ""}scale=270:480,drawtext=text='${t.toFixed(2)} s':x=8:y=8:fontsize=16:fontcolor=white`, "-frames:v", "1", fwd(tile)], `planche ${t}`);
    tiles.push(tile);
  });
  const cols = Math.min(8, tiles.length), rows = Math.ceil(tiles.length / cols);
  const ins = tiles.flatMap((t) => ["-i", fwd(t)]);
  const pads = tiles.length < cols * rows ? `,pad=${cols * 270}:${rows * 480}` : "";
  const layout = tiles.map((_, i) => `${(i % cols) * 270}_${Math.floor(i / cols) * 480}`).join("|");
  run("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", `${tiles.map((_, i) => `[${i}:v]`).join("")}xstack=inputs=${tiles.length}:layout=${layout}:fill=black${pads}`, "-frames:v", "1", fwd(out)], "planche");
  console.log(`→ ${out}`);
}

const atList = (flag("--at") || "").split(",").filter(Boolean).map(Number);
if (cmd === "blender") { blender("anchors"); blender(atList.length ? atList.map((t) => Math.round(t * SPEC.fps)).join(",") : "all"); }
else if (cmd === "labels") { await labels([...Array(N).keys()]); }
else if (cmd === "son") { console.log(soundtrack()); }
else if (cmd === "planche") {
  const frames = atList.map((t) => Math.round(t * SPEC.fps) % N);
  if (HAB) blender("anchors");
  if (!has("--keep3d")) blender(frames.join(","));
  await labels(frames);
  planche(atList, path.resolve(flag("--out", path.join(CACHE, "planche.jpg"))));
}
else if (cmd === "film") {
  if (HAB) blender("anchors");
  if (!has("--keep3d")) blender("all");
  await labels([...Array(N).keys()]);
  compose(path.join(ROOT, "renders", `${epDir}${draft ? "-draft" : ""}.mp4`));
}
else { console.error(`✗ commande inconnue : ${cmd}`); process.exit(1); }
