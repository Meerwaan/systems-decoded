// LE FORMAT « ÉCLATÉ » (Enn, depuis le 17/12) : un objet seul, 20 à 25 s en boucle parfaite ; la voix d'Eric depuis le 18/12.
// Pièces Sculta (episodes/<ep>/sculta), rendu Blender (episodes/<ep>/blender/eclate.py), étiquettes en page
// (kit/eclate/etiquettes.html, la même pour tous), sons de la banque (eclate.json → sons). Moteur Blender commun :
// kit/blender/sdb/eclate.py. Recette : docs/recette-eclate.md ; pas à pas : docs/chaine-eclate.md.
//
//   npm run eclate -- E01 film [--draft]               tout : ancres, 3D, étiquettes, son, MP4 → renders/<ep>-<slug>[-draft].mp4
//   npm run eclate -- E01 planche --at 0,2.5,7 [--draft] [--out f.jpg]   des instants (s) côte à côte, zones TikTok dessinées
//   npm run eclate -- E01 blender [--draft] [--at …]    la 3D seule (cache) · labels : les étiquettes seules · son : la piste
//   npm run eclate -- E01 voix [--budget N]            la voix d'Eric (eclate.json → voix) : chiffrée ; enregistrée seulement avec --budget, après l'accord de Merwan
//   film --sans-voix : le film sans la voix · film --textes f.json : d'autres textes à l'écran · film --out f.mp4 : ailleurs que renders/
//   npm run eclate -- E01 cover [--at 3.8] [--titre "L1|*mot* L2"] [--kicker "…"] [--out f.png]   la couverture → renders/<ep>-couverture.png
//   npm run eclate -- E01 posts                         les légendes TikTok, Instagram, YouTube (eclate.json → post), vérifiées
//   options : --samples N (défaut 64, brouillon 24) · --gif (planche animée de la boucle autour de la raccord)
//   la signature flottante (contre les reposts) est coupée par défaut depuis le 18/12 : eclate.json → "signature": true pour la remettre
// La chaîne outillée (18/12, docs/chaine-eclate.md) :
//   npm run eclate -- new E01 <slug> "Titre"            un éclaté neuf depuis kit/template-eclate (eclate.json, blender/eclate.py, sculta/detail.sculta)
//   npm run eclate -- E01 coupe                         sculta/dos.sculta et avant.sculta écrits depuis detail.sculta (eclate.json → coupe), puis les trois .glb
//   npm run eclate -- lot E01 E02 E03                   un lot : titre, accroche, mots, devis voix de chacun et total (ne dépense rien) — un seul message à Merwan
//   npm run eclate -- E01 check                         tout ce qui se vérifie avant d'envoyer : format, Sculta, textes (boîtes sur chaque image), voix, son, boucle, légendes
//   voix.tranches : { "dit": "…" } suffit (de/a trouvés dans la prise, pose à la suite de la précédente) ;
//   textes : un instant peut se lire sur la voix, "voix:<premiers mots>[#n][±s]" (l'instant où Eric les dit dans le film)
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
const die = (m) => { console.error(`✗ ${m}`); process.exit(1); };
if (epArg === "new") { nouveau(argv[1], argv[2], argv.slice(3).filter((a) => !a.startsWith("--")).join(" ")); process.exit(0); }
if (epArg === "lot") { await lot(argv.slice(1).filter((a) => !a.startsWith("--"))); process.exit(0); }
const epDir = fs.readdirSync(path.join(ROOT, "episodes")).find((d) => d === epArg || d.startsWith(epArg + "-"));
if (!epDir) { console.error(`✗ dossier introuvable : ${epArg}`); process.exit(1); }
const EP = path.join(ROOT, "episodes", epDir);
// la page des textes : celle du kit (kit/eclate/etiquettes.html, la même pour tous depuis le 18/12), sauf si l'éclaté a la sienne
const PAGE = [path.join(EP, "overlay", "etiquettes.html"), path.join(ROOT, "kit", "eclate", "etiquettes.html")].find((f) => fs.existsSync(f));
const SPEC =JSON.parse(fs.readFileSync(path.join(EP, "eclate.json"), "utf8"));
// --textes <fichier.json> : d'autres textes à l'écran que ceux d'eclate.json (même forme que sa clé `textes`), pour une
// variante à regarder — la version avec voix du 18/12, calée sur la prise — sans toucher au script du film
if (flag("--textes")) SPEC.textes = JSON.parse(fs.readFileSync(path.resolve(flag("--textes")), "utf8"));
// --sans-voix : le film sans la voix d'Eric, avec les textes calés sur l'animation (eclate.json → textesSansVoix)
if (has("--sans-voix")) { delete SPEC.voix; if (SPEC.textesSansVoix) SPEC.textes = SPEC.textesSansVoix; }
const N = Math.round(SPEC.duration * SPEC.fps);
const draft = has("--draft");
const CACHE = path.join(ROOT, ".cache", "eclate", epDir, draft ? "draft" : "final");
const FR = path.join(CACHE, "frames"), LB = path.join(CACHE, "labels");
// eclate.json → "habillage": false : l'animation seule (le fond, la 3D, le son), sans en-tête, titre ni étiquettes
const HAB = SPEC.habillage !== false;
// la signature (18/12, contre les reposts) : notre nom DERRIÈRE l'objet, qui change de place à chaque étape. Elle ne
// dépend pas de l'habillage. eclate.json → "signature": false l'enlève ; { "opacite": 0.3 } la règle.
// Refusée telle quelle le 18/12 (Merwan : « ça fait pas pro du tout et ça gêne l'œil ») : coupée par défaut, elle ne revient
// que sur demande ("signature": true).
const SIG = SPEC.signature === true || (typeof SPEC.signature === "object" && SPEC.signature !== null);
const SG = path.join(CACHE, "sig");
for (const d of [FR, LB, SG]) fs.mkdirSync(d, { recursive: true });
// le nom public du format (kit/series.json → eclate.tag : « On l'ouvre »), son numéro, et le compte que la signature fait chercher
const SERIE = JSON.parse(fs.readFileSync(path.join(ROOT, "kit", "series.json"), "utf8"))[SPEC.serie ?? "eclate"] ?? { tag: "Éclaté" };
const FORMAT = SERIE.tag, NUM = `${SERIE.numero ?? "N°"}${SPEC.id.replace(/^[A-Z]+/, "")}`;
const HANDLE = `@${JSON.parse(fs.readFileSync(path.join(ROOT, "brand", "profil.json"), "utf8")).comptes.tiktok.handle}`;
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
  const T = HAB ? textes() : { ...SPEC, textes: null };
  const browser = await launchChrome(["--allow-file-access-from-files"]);
  const t0 = Date.now();
  let shot = 0, copied = 0, segs = [];
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1080, height: 1920 });
    await page.goto(pathToFileURL(PAGE).href, { waitUntil: "load" });
    await page.evaluate((s, a) => window.init(s, a), T, anchors);
    // the background, once
    await page.evaluate(() => document.body.classList.add("is-bg"));
    await page.screenshot({ path: path.join(CACHE, "bg.png") });
    await page.evaluate(() => document.body.classList.remove("is-bg"));
    if (SIG) {
      segs = await signature(T, anchors, await page.evaluate((h) => window.sigSize(h), HANDLE));
      await page.evaluate((s, a) => window.initSig(s, a), segs, SPEC.signature?.opacite ?? 0.3);
    }
    if (!HAB && !SIG) frames = [];
    let last = null;
    for (const f of frames) {
      const st = await page.evaluate((t) => window.renderAt(t), f / SPEC.fps);
      if (HAB) await page.screenshot({ path: path.join(LB, `${pad(f)}.png`), omitBackground: true });
      if (!SIG) continue;
      // the signature only changes while it fades in or out: the same state is the same image
      const out = path.join(SG, `${pad(f)}.png`);
      if (last && st === last.st) { fs.copyFileSync(last.out, out); copied++; }
      else {
        await page.evaluate(() => document.body.classList.add("is-sig"));
        await page.screenshot({ path: out, omitBackground: true });
        await page.evaluate(() => document.body.classList.remove("is-sig"));
        shot++;
      }
      last = { st, out };
    }
  } finally { await browser.close(); }
  const sig = SIG ? ` · signature ${HANDLE} en ${segs.length} places (${shot} images prises, ${copied} recopiées)` : "";
  console.log(`  ✓ étiquettes · ${HAB ? frames.length : 0} images${sig} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

// ───────── la signature (18/12, contre les reposts) ─────────
// Où poser notre nom à chaque étape : DERRIÈRE l'objet (il passe devant elle : pour l'effacer, il faudrait détourer l'objet
// image par image), près de lui (on ne la rogne pas sans rogner l'objet), hors des bulles, des textes et des zones de
// l'appli, et loin de sa place d'avant (elle bouge : un flou posé une fois ne l'efface pas). Les places se lisent sur la 3D
// rendue, le canal alpha des images de FR, par cases de 20 px. Une étape où le lieu remplit l'image n'a pas de signature
// (elle y serait cachée) : la première et la dernière image n'en ont pas, la boucle reste parfaite.
async function signature(T, anchors, [w, h]) {
  const sharp = (await import("sharp")).default;
  const D = SPEC.duration, fps = SPEC.fps, G = 20, GW = 54, GH = 96;
  // the steps: each block of texts opens one, and so does the return of the place; a step over 4.6 s is cut in two
  let cuts = T.textes ? [...(T.textes.blocs ?? []).map((b) => b.from), T.textes.hook?.in] : [];
  cuts = [...new Set(cuts.filter((c) => c > 0.5 && c < D - 0.5))].sort((a, b) => a - b);
  if (!cuts.length) for (let t = 3.5; t < D - 1; t += 3.5) cuts.push(t);
  const edges = [0, ...cuts, D];
  let segs = [];
  for (let i = 0; i + 1 < edges.length; i++) {
    const [a, b] = [edges[i], edges[i + 1]];
    if (b - a > 4.6) segs.push([a, (a + b) / 2], [(a + b) / 2, b]);
    else segs.push([a, b]);
  }
  segs = segs.reduce((acc, s) => { if (acc.length && s[1] - s[0] < 1.6) acc[acc.length - 1][1] = s[1]; else acc.push([...s]); return acc; }, []);
  // the 3D's alpha, 54 × 96 cases of 20 px
  const grids = new Map();
  const grid = async (f) => {
    if (!grids.has(f)) {
      const file = path.join(FR, `${pad(f)}.png`);
      grids.set(f, fs.existsSync(file) ? await sharp(file).ensureAlpha().extractChannel(3).resize(GW, GH, { fit: "fill" }).raw().toBuffer() : null);
    }
    return grids.get(f);
  };
  // the balloons and their leaders at t (points with a radius): the signature never goes under them
  const NF = Object.keys(anchors).length;
  const pins = (t) => {
    if (!T.textes || !NF) return [];
    const A = anchors[((Math.round(t * fps) % NF) + NF) % NF] ?? {}, out = [];
    for (const b of T.textes.blocs ?? []) {
      const list = b.liste ? b.liste.map((it) => ({ ...it, from: it.at, to: b.to })) : b.repere ? [{ ...b.repere, from: b.from, to: b.to }] : [];
      for (const p of list) {
        if (t < p.from || t > p.to || !A[p.ancre] || !p.decal) continue;
        const [cx, cy] = A[p.ancre], [dx, dy] = p.decal;
        for (let k = 0; k <= 8; k++) out.push([cx + (dx * k) / 8, cy + (dy * k) / 8, k === 8 ? 46 : 16]);
      }
    }
    return out;
  };
  const placed = [];
  let prev = null;
  const place = async (a, b) => {
    const S = [];
    for (let t = a + 0.15; t < b - 0.1; t += 0.25) {
      const g = await grid(Math.round(t * fps) % N);
      if (!g) continue;
      let sum = 0;
      for (const v of g) sum += v;
      if (sum / g.length / 255 > 0.6) continue; // the place still fills the frame: the signature would be hidden anyway
      S.push({ g, pins: pins(t) });
    }
    if (!S.length) return;
    // where the object is, on average over the step: the signature stays close to it
    let mx = 0, my = 0, m = 0;
    for (const { g } of S) for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const v = g[j * GW + i]; mx += v * (i + 0.5) * G; my += v * (j + 0.5) * G; m += v; }
    const [ox, oy] = m ? [mx / m, my / m] : [540, 800];
    let best = null;
    // the free band: under TikTok's search bar (y 250), above the texts (y 1150), left of the buttons (x 878)
    for (let y = 250; y + h <= 1150; y += 10) for (let x = 88; x + w <= 878; x += 10) {
      const i0 = Math.floor(x / G), i1 = Math.min(GW - 1, Math.floor((x + w) / G)), j0 = Math.floor(y / G), j1 = Math.min(GH - 1, Math.floor((y + h) / G));
      let worst = 0; // the share of it the object hides at its worst moment
      for (const { g } of S) {
        let s = 0, n = 0;
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { s += g[j * GW + i]; n++; }
        worst = Math.max(worst, s / n / 255);
      }
      if (worst > 0.12) continue;
      if (S.some(({ pins }) => pins.some(([px, py, r]) => px > x - r && px < x + w + r && py > y - r && py < y + h + r))) continue;
      const near = Math.hypot(x + w / 2 - ox, y + h / 2 - oy), moved = prev ? Math.hypot(x - prev.x, y - prev.y) : Infinity;
      const score = near + (moved < 300 ? 2000 : 0) + worst * 600;
      if (!best || score < best.score) best = { x, y, score };
    }
    if (!best) {
      // no place holds for the whole step (the camera sweeps across it): two half-steps, each with its own place
      if (b - a >= 2.2) { const m = (a + b) / 2; await place(a, m); await place(m, b); return; }
      console.log(`  ⚠ signature : aucune place libre de ${a.toFixed(2)} à ${b.toFixed(2)} s`);
      return;
    }
    prev = best;
    placed.push({ from: +a.toFixed(3), to: +b.toFixed(3), x: best.x, y: best.y });
  };
  for (const [a, b] of segs) await place(a, b);
  return placed;
}

// the layers over the background (input 0) and the 3D (input 1): the signature BEHIND the 3D, the texts over it.
// frame: one image (a planche) instead of the sequence. → { fc (ends on an unlabelled overlay), ins, next (the next input) }
function layers(scale, frame) {
  const src = (dir) => (frame != null ? ["-i", fwd(path.join(dir, `${pad(frame)}.png`))] : ["-framerate", String(SPEC.fps), "-i", fwd(path.join(dir, "%04d.png"))]);
  const ins = [];
  let k = 2, base = "[0:v]", fc = `[1:v]format=rgba${scale}[p];`;
  if (SIG) { ins.push(...src(SG)); fc += `${base}[${k++}:v]overlay=0:0:format=auto[s];`; base = "[s]"; }
  fc += `${base}[p]overlay=0:0:format=auto`;
  if (HAB) { ins.push(...src(LB)); fc += `[a];[a][${k++}:v]overlay=0:0:format=auto`; }
  return { fc, ins, next: k };
}

function textes() {
  // eclate.json → textes (18/12): every instant (from, to, at, in, out) is read on an event of the animation, like the
  // sounds — "nom[.fin|.debut][:piece][±s]" or a number — then handed to the page already in seconds
  if (!SPEC.textes) return SPEC;
  const A = animation(), KEYS = new Set(["from", "to", "at", "in", "out"]);
  // "voix:<premiers mots>[#n][±s]" (18/12) : l'instant où Eric dit ces mots dans le film, lu sur la prise et ses tranches posées
  const need = (ref) => {
    const t = /^voix:/i.test(ref) ? voixInstant(ref, A) : instant(ref, null, A);
    if (t == null) { console.error(`✗ textes : instant introuvable « ${ref} »`); process.exit(1); }
    return +t.toFixed(4);
  };
  const walk = (x) => Array.isArray(x) ? x.map(walk) : x && typeof x === "object"
    ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, KEYS.has(k) && typeof v === "string" ? need(v) : walk(v)])) : x;
  return { ...SPEC, textes: walk(SPEC.textes) };
}

// ───────── la voix (18/12, Merwan : « en vrai c'est légendaire avec la voix ») ─────────
// eclate.json → voix : le texte d'Eric (une ligne par moment, dit en UNE requête), la prise (audio/voix.mp3 et son
// alignement audio/voix.json), ses tranches posées sur l'animation, et le mélange avec la piste des sons.
// `voix` chiffre la prise ; rien ne s'enregistre sans --budget, donné après l'accord de Merwan (ses crédits).
const VX = SPEC.voix;
const vxFile = (k) => path.join(EP, VX[k]);
const vxStamp = () => JSON.stringify({ ...VX.eric, texte: VX.texte });

async function voix() {
  if (!VX) { console.error("✗ eclate.json n'a pas de clé voix"); process.exit(1); }
  const meta = fs.existsSync(vxFile("alignement")) ? JSON.parse(fs.readFileSync(vxFile("alignement"), "utf8")) : null;
  if (meta?.stamp === vxStamp() && fs.existsSync(vxFile("prise"))) {
    console.log(`  ✓ voix · déjà enregistrée pour ce texte (${meta.cost} crédits à l'époque) : rien à dépenser`);
    return;
  }
  const { creditRate, spendGuard, credits } = await import(pathToFileURL(path.join(ROOT, "scripts", "credits.mjs")).href);
  const V = VX.eric, text = VX.texte.join("\n\n");
  const rate = await creditRate(V.model), estimate = Math.ceil(text.length * rate), left = (await credits()).left;
  console.log(`\n  Voix · Eric · ${V.model} · ${text.length} caractères, une requête · ≈ ${estimate} crédits (tarif du jour ×${rate}) · solde ${left.toLocaleString("fr-FR")}`);
  // the guard comes before anything is sent, and twice: no --budget at all, or a budget that is not a number or does not
  // cover the estimate → nothing is recorded (18/12: a homemade guard read a missing --budget as NaN and recorded anyway)
  const budget = has("--budget") ? Number(flag("--budget")) : 0;
  if (!has("--budget") || !Number.isFinite(budget) || budget < estimate) {
    console.log(`  Rien n'a été enregistré. Avec l'accord de Merwan : --budget ${Math.ceil(estimate / 50) * 50}\n`);
    console.log(VX.texte.map((l) => `    ${l}`).join("\n") + "\n");
    return;
  }
  const { elevenKey } = await import(pathToFileURL(path.join(ROOT, "scripts", "lib", "env.mjs")).href);
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${V.voiceId}/with-timestamps?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": elevenKey(), "content-type": "application/json" },
    body: JSON.stringify({ text, model_id: V.model, seed: V.seed, ...(V.language && { language_code: V.language }),
      voice_settings: { stability: V.stability, similarity_boost: V.similarity, speed: V.speed } }),
  });
  if (!res.ok) { console.error(`✗ ElevenLabs ${res.status} : ${(await res.text()).slice(0, 300)}`); process.exit(1); }
  const cost = Number(res.headers.get("character-cost") ?? 0), json = await res.json();
  fs.mkdirSync(path.dirname(vxFile("prise")), { recursive: true });
  fs.writeFileSync(vxFile("prise"), Buffer.from(json.audio_base64, "base64"));
  fs.writeFileSync(vxFile("alignement"), JSON.stringify({ stamp: vxStamp(), cost, alignment: json.alignment }));
  const ok = spendGuard(budget, rate).after(cost, text.length);
  console.log(`  ✓ voix · ${cost} crédits facturés${ok ? "" : " — ⚠ au-delà de l'estimation : à dire à Merwan"} → ${path.relative(ROOT, vxFile("prise"))}`);
  for (const w of mots(json.alignment)) process.stdout.write(`${w.w}@${w.s.toFixed(2)} `);
  console.log("\n  (les mots horodatés. voix.tranches : { \"dit\": \"…\" } suffit, les bornes se trouvent seules ; les textes se calent par \"voix:<mots>\")\n");
}

function mots(al) {
  // the take's words with their start (s) and end (e), tags [..] left out; `ligne` = which line of voix.texte
  const { characters: ch, character_start_times_seconds: s, character_end_times_seconds: e } = al;
  const out = []; let cur = null, tag = false, ligne = 0, nl = 0;
  for (let i = 0; i < ch.length; i++) {
    const c = ch[i];
    if (c === "[") tag = true;
    if (tag) { if (c === "]") tag = false; continue; }
    if (c === "\n") { if (++nl === 2) { ligne++; nl = 0; } if (cur) { out.push(cur); cur = null; } continue; }
    nl = 0;
    if (/\s/.test(c)) { if (cur) { out.push(cur); cur = null; } continue; }
    if (!cur) cur = { w: "", s: s[i], e: e[i], eL: e[i], ligne };
    cur.w += c; cur.e = e[i];
    if (/[\p{L}\p{N}]/u.test(c)) cur.eL = e[i];   // the end of its last letter: a final « . » or « , » runs on into the pause
  }
  if (cur) out.push(cur);
  return out;
}

// ───────── les tranches, sans secondes recopiées à la main (18/12) ─────────
// Une tranche peut ne donner que `dit` (les mots qu'elle dit, tels qu'Eric les dit : « sept bars », pas « 7 bars ») : ses
// bornes dans la prise (de, a) se trouvent dans l'alignement, chaque coupe au milieu du silence qui l'entoure. Sans `pose`
// ni `mot`, elle suit la précédente avec le silence qu'Eric a laissé entre elles. `de`/`a`/`pose` écrits restent maîtres.
const norm = (x) => String(x).normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
let POSEES = null;
function prise() {
  if (!VX) die("eclate.json n'a pas de clé voix");
  if (!fs.existsSync(vxFile("alignement"))) die("voix pas encore enregistrée (npm run eclate -- <ep> voix : le devis, puis --budget après l'accord de Merwan)");
  const meta = JSON.parse(fs.readFileSync(vxFile("alignement"), "utf8"));
  return { meta, W: mots(meta.alignment).map((w, i) => ({ ...w, n: norm(w.w), i })).filter((w) => w.n) };
}
let PCM16 = null;
function calme(t0, t1, fallback) {
  // the quietest 20 ms of the take between t0 and t1 (s): where a slice is cut, inside the silence Eric left
  if (t1 - t0 < 0.04) return fallback;
  if (!PCM16) {
    const r = spawnSync("ffmpeg", ["-v", "error", "-i", fwd(vxFile("prise")), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
    PCM16 = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 2);
  }
  const R = 16000, w = 320, x = PCM16;
  let best = fallback, min = Infinity;
  for (let i = Math.round(t0 * R); i + w <= Math.min(x.length, Math.round(t1 * R)); i += 80) {
    let e = 0;
    for (let j = i; j < i + w; j++) e += x[j] * x[j];
    if (e < min) { min = e; best = (i + w / 2) / R; }
  }
  return best;
}
function suite(Wn, toks, from) {
  // the first place, from `from`, where the take says these words in a row → index in Wn, or −1
  for (let j = from; j + toks.length <= Wn.length; j++) if (toks.every((t, q) => Wn[j + q].n === t)) return j;
  return -1;
}
function decoupe(Wn) {
  let cur = 0;
  return VX.tranches.map((s, i) => {
    if (s.de != null && s.a != null) {
      const j = Wn.findIndex((w) => w.s >= s.a - 0.02); cur = j < 0 ? Wn.length : j;
      return { ...s };
    }
    const toks = String(s.dit ?? "").split(/\s+/).map(norm).filter(Boolean);
    if (!toks.length) die(`voix · tranche ${i + 1} : ni de/a ni dit`);
    const j0 = suite(Wn, toks, cur);
    if (j0 < 0) die(`voix · tranche ${i + 1} : « ${s.dit} » introuvable dans la prise après « ${Wn[cur - 1]?.w ?? "le début"} » (les mots tels qu'Eric les dit, dans l'ordre)`);
    const first = Wn[j0], last = Wn[j0 + toks.length - 1], prev = Wn[j0 - 1], next = Wn[j0 + toks.length];
    const de = prev ? calme(prev.eL + 0.02, first.s - 0.02, (prev.eL + first.s) / 2) : Math.max(0, first.s - 0.05);
    const a = next ? calme(last.eL + 0.02, next.s - 0.02, (last.eL + next.s) / 2) : last.eL + 0.25;
    cur = j0 + toks.length;
    return { ...s, de: +de.toFixed(3), a: +a.toFixed(3) };
  });
}
function tranchesPosees(A) {
  // every slice: where it is in the take (de, a), its tempo k, and where it starts in the film (at) → [{ de, a, k, at, length }]
  if (POSEES) return POSEES;
  const { meta, W } = prise();
  if (meta.stamp !== vxStamp()) console.log("  ⚠ voix · la prise ne dit plus voix.texte (texte ou réglages changés) : `voix` la chiffre");
  let prev = null;
  POSEES = decoupe(W).map((s, i) => {
    const k = s.tempo ?? 1, length = (s.a - s.de) / k;
    let at;
    if (s.mot) {
      const w = W.find((x) => x.s >= s.de - 0.02 && x.s < s.a && x.n.startsWith(norm(s.mot)));
      const t = instant(s.sur, null, A);
      if (!w || t == null) die(`voix · tranche ${i + 1} : ${!w ? `mot « ${s.mot} » absent de ${s.de}–${s.a} s` : `instant introuvable « ${s.sur} »`}`);
      at = t - (w.s - s.de) / k;
    } else if (s.pose != null) at = typeof s.pose === "number" ? s.pose : instant(s.pose, null, A);
    else at = prev ? prev.at + prev.length + Math.max(0, s.de - prev.a) : 0;
    if (at == null || at < -0.01 || at + length > A.D + 0.01) die(`voix · tranche ${i + 1} (« ${s.dit ?? ""} ») hors de la boucle : ${at?.toFixed(2)} → ${(at + length).toFixed(2)} s pour ${A.D} s`);
    // two slices may share a silence (amix), never a word: Eric would speak over himself (the end of a last word, its
    // punctuation included, may run 20 ms over: the pilot, E90, validated, does)
    const ws = W.filter((x) => x.s >= s.de - 0.02 && x.s < s.a);
    const first = ws[0] ? at + (ws[0].s - s.de) / k : at;
    if (prev && first < prev.lastEnd - 0.06) die(`voix · tranche ${i + 1} (« ${s.dit ?? ""} ») : son premier mot (${first.toFixed(2)} s) tombe avant la fin du dernier mot de la précédente (${prev.lastEnd.toFixed(2)} s)`);
    const lastEnd = ws.length ? at + (ws.at(-1).e - s.de) / k : at + length;
    return (prev = { ...s, k, at: Math.max(0, at), length, lastEnd });
  });
  return POSEES;
}
function voixInstant(ref, A) {
  // "voix:Un quart de tour[#2][-0.1]" → the instant (s, in the film) Eric starts these words; #n: the n-th time he says them
  const m = /^voix:(.+?)(?:#(\d+))?((?:[+-]\d*\.?\d+)*)$/i.exec(String(ref).trim());
  if (!m) return null;
  const toks = m[1].split(/\s+/).map(norm).filter(Boolean), nth = +(m[2] ?? 1);
  const { W } = prise(), T = tranchesPosees(A);
  const hits = [];
  for (let j = suite(W, toks, 0); j >= 0; j = suite(W, toks, j + 1)) hits.push(W[j]);
  if (hits.length > 1 && !m[2]) die(`textes : « ${m[1]} » est dit ${hits.length} fois — ajoute un mot, ou #n`);
  const w = hits[nth - 1];
  if (!w) die(`textes : « ${m[1]} »${m[2] ? ` (#${nth})` : ""} n'est pas dans la prise`);
  const s = T.find((x) => w.s >= x.de - 0.02 && w.s < x.a);
  if (!s) die(`textes : « ${m[1]} » est dans la prise, mais coupé du film (aucune tranche ne le garde)`);
  let t = s.at + (w.s - s.de) / s.k;
  for (const [, sg, v] of m[3].matchAll(/([+-])(\d*\.?\d+)/g)) t += (sg === "-" ? -1 : 1) * +v;
  return t;
}

async function voixPosee() {
  // the take through the films' own voice chain (−23 LUFS), cut into slices (each cut inside a silence) and laid on the
  // animation: `pose` (seconds, or an event like the texts' instants) is where the slice starts; `mot` + `sur` lands
  // that word on that event instead; `tempo` tightens a slice (×1.12 at most: beyond, Eric stops sounding like himself)
  const FF = await import(pathToFileURL(path.join(ROOT, "scripts", "lib", "ffmpeg.mjs")).href);
  const A = animation(), dir = path.join(CACHE, "voix");
  fs.mkdirSync(dir, { recursive: true });
  const master = path.join(dir, "master.wav");
  FF.masterVoice(vxFile("prise"), master);
  const clips = tranchesPosees(A).map((s, i) => {
    let file = master, from = s.de, length = s.a - s.de;
    if (s.k !== 1) {
      file = path.join(dir, `tranche-${i}.wav`);
      spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", String(s.de), "-t", length.toFixed(4), "-i", fwd(master), "-af", `atempo=${s.k}`, "-ac", "1", "-c:a", "pcm_s16le", fwd(file)]);
      from = 0; length /= s.k;
    }
    return { file, from, length, at: s.at };
  });
  const brut = path.join(dir, "posee-brut.wav"), out = path.join(dir, "posee.wav");
  FF.assemble(clips, brut);
  spawnSync("ffmpeg", ["-v", "error", "-y", "-i", fwd(brut), "-af", `apad=whole_dur=${A.D}`, "-t", String(A.D), "-ac", "1", "-c:a", "pcm_s16le", fwd(out)]);
  return { file: out, n: clips.length, FF };
}

async function avecVoix(sons) {
  // the voice in front: the sounds lowered (mix.sons_db) and lowered again while Eric speaks (a sidechain compressor
  // keyed on the voice), then the whole film brought to a 20 h film's level (mix.lufs) under a ceiling (mix.crete)
  const { file: v, n, FF } = await voixPosee(), M = VX.mix, dir = path.join(CACHE, "voix");
  const brut = path.join(dir, "mix-brut.wav"), out = path.join(dir, "mix.wav");
  run("ffmpeg", ["-v", "error", "-y", "-i", fwd(sons), "-i", fwd(v), "-filter_complex",
    `[1:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[v][sc];[0:a]aresample=48000,aformat=channel_layouts=stereo,volume=${M.sons_db}dB[s];` +
    `[s][sc]sidechaincompress=threshold=${M.seuil}:ratio=${M.ratio}:attack=${M.attaque}:release=${M.relache}:makeup=1[sd];[sd][v]amix=inputs=2:normalize=0[m]`,
    "-map", "[m]", "-c:a", "pcm_s24le", fwd(brut)], "voix-mix");
  const lim = `alimiter=limit=${(10 ** (M.crete / 20)).toFixed(5)}:attack=3:release=70:level=false:latency=true`;
  let gain = M.lufs - FF.loudness(brut).i, L = null;
  for (let pass = 0; pass < 3; pass++) {
    run("ffmpeg", ["-v", "error", "-y", "-i", fwd(brut), "-af", `volume=${gain.toFixed(2)}dB,${lim}`, "-c:a", "pcm_s24le", fwd(out)], "voix-master");
    L = FF.loudness(out);
    if (Math.abs(L.i - M.lufs) < 0.2) break;
    gain += M.lufs - L.i;
  }
  console.log(`  ✓ voix · ${n} tranches posées · sons ${M.sons_db} dB, et moins encore sous la voix · ${L.i.toFixed(1)} LUFS · crête ${L.tp.toFixed(1)} dBTP`);
  return out;
}

// ───────── the sound: deduced from the animation's events, each sound landed on its own transient ─────────
// eclate.py writes what happens and when (.cache/eclate/<ep>/son/events.json : envol, devissage, filet_lache, serre,
// pose, robinet_ferme, clapet_claque, soupape_cede, goutte_entonnoir…) and how every piece moves, image by image
// (motion.json). eclate.json → sons says which sound of the bank (kit/sons) each kind of event makes; no instant is
// ever typed by hand :
//   { "ev": "clapet_claque", "id": "079-clapet-retour", "extrait": [0, 0.14], "db": 0, "raison": "…" }
//   ev, piece      the event, and its piece (or a list): one sound per matching event (closer than 25 ms: one sound)
//   at             its instant : "t" (default), "fin", "debut"
//   cale           the point of the sound that lands on it : "attaque" (default: its first hit within 6 dB of its
//                  loudest, measured in the file, at the foot of the climb), "dernier" (its last hit), "pic",
//                  "debut", "fin"
//   offset_ms      a deliberate shift (0) · extrait [a, b]: the part of the file (s) · db · demi_tons · pan (−1…1)
//   passe_bas, passe_haut (Hz) · crete (dBFS): the file's own peaks held there (a gargle in running water), delay
//                  compensated — for a texture, never for a hit
//   depuis, jusqua it starts / stops at another instant (looped with a 40 ms crossfade when it must last longer)
//   boucle_depuis  (s, in the extract) where each repeat starts: past an attack the extract opens on
//   enveloppe      [[instant, dB], …] its level along the film (linear in dB, held before the first and after the last)
//   vitesse        { pieces: "*" | ["nom", "av_*"], ref: cm/s | "max", courbe: 1, plancher: dB }: its level follows how
//                  fast those pieces move (motion.json), (speed / ref) ^ courbe — a glide sounds only while something moves
//   par_piece      { "<piece>": { db, demi_tons, … } } · fondu_ms (its cut, 12) · raison (why: the plan's table)
//   No id: a silence on purpose (a rubber joint landing, a drop falling free) — it goes in the table too.
// An instant: "nom[.fin|.debut][:piece][±s][±D]" ; empty, the entry's own event (".fin": its end) ; D, the loop.
// Everything is mixed round the loop (what rings past the last image comes back at the first); the high-pass and
// the limiter run round it too (the seam is a sample like any other); then −16 LUFS, true peak −1.5.
const SR = 48000;
const SON = path.join(ROOT, ".cache", "eclate", epDir, "son");
const PCM = new Map();

function animation() {
  // events.json + motion.json, rewritten by eclate.py (8 s, no render) when they are missing or older than it
  const evf = path.join(SON, "events.json"), mof = path.join(SON, "motion.json");
  const age = (f) => (fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0);
  if (Math.min(age(evf), age(mof)) < Math.max(age(path.join(EP, "blender", "eclate.py")), age(path.join(EP, "eclate.json")))) {
    fs.mkdirSync(SON, { recursive: true });
    run(BLENDER, ["-b", "-P", fwd(path.join(EP, "blender", "eclate.py")), "--", fwd(path.join(ROOT, "kit", "blender")), fwd(EP), fwd(SON), "events", "1"], "blender-evenements");
  }
  const E = JSON.parse(fs.readFileSync(evf, "utf8"));
  return { E: E.events, M: JSON.parse(fs.readFileSync(mof, "utf8")), D: E.duration ?? SPEC.duration };
}

function instant(ref, e0, A) {
  const m = /^([a-z_]*)(?:\.(t|fin|debut))?(?::([a-z0-9_]+))?((?:[+-](?:D|\d*\.?\d+))*)$/i.exec(String(ref).replace(/\s+/g, "").replace(/^\.$/, ""));
  if (!m) throw new Error(`instant illisible : ${ref}`);
  const [, name, field, piece, shifts] = m;
  let e = e0;
  if (name) {
    const c = A.E.filter((x) => x.id === name);
    e = piece ? c.find((x) => x.piece === piece) : c.find((x) => x.piece && x.piece === e0?.piece) || c[0];
  }
  if (!e) return null;
  let t = field === "fin" ? e.fin ?? e.t : field === "debut" ? e.debut ?? e.t : e.t;
  for (const [, sg, v] of shifts.matchAll(/([+-])(D|\d*\.?\d+)/g)) t += (sg === "-" ? -1 : 1) * (v === "D" ? A.D : +v);
  return t;
}

function pcm(id, af) {
  // a sound of the bank, decoded once: stereo, 48 kHz, float
  const key = `${id}|${af}`;
  if (!PCM.has(key)) {
    const f = path.join(ROOT, "kit", "sons", `${id}.wav`);
    if (!fs.existsSync(f)) throw new Error(`son absent de la banque : ${id}`);
    const r = spawnSync("ffmpeg", ["-v", "error", "-i", fwd(f), "-af", `aresample=${SR}${af ? "," + af : ""}`, "-ac", "2", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
    const x = new Float32Array(r.stdout.length >> 2); new Uint8Array(x.buffer).set(r.stdout.subarray(0, x.length * 4));
    const n = x.length >> 1, L = new Float32Array(n), R = new Float32Array(n);
    for (let i = 0; i < n; i++) { L[i] = x[2 * i]; R[i] = x[2 * i + 1]; }
    PCM.set(key, [L, R]);
  }
  return PCM.get(key);
}

function anchorOf(L, R, cale = "attaque") {
  // the point of a sound the ear holds on to, in s from its first sample
  if (cale === "debut") return 0;
  if (cale === "fin") return L.length / SR;
  // its level every 0.5 ms (2 ms window), behind 20 ms of silence: a file that starts on its attack still has one
  const hop = 24, win = 96, pad = 960, n = L.length, m = Math.ceil((n + pad) / hop), db = new Float64Array(m);
  for (let k = 0; k < m; k++) {
    let s = 0;
    for (let i = k * hop - pad - win / 2, e = i + win; i < e; i++) if (i >= 0 && i < n) { const v = 0.5 * (L[i] + R[i]); s += v * v; }
    db[k] = 10 * Math.log10(s / win + 1e-20);
  }
  let P = -Infinity, kP = 0;
  for (let k = 0; k < m; k++) if (db[k] > P) { P = db[k]; kP = k; }
  const at = (k) => Math.max(0, (k * hop - pad) / SR);
  if (cale === "pic") return at(kP);
  // a hit: the level climbs 10 dB or more within 10 ms ; its peak (the next 15 ms) ; its foot, where the climb passes
  // 15 dB under that peak — where the ear puts a click
  const H = [];
  for (let k = 20; k < m; k++) {
    let lo = Infinity;
    for (let j = k - 20; j < k; j++) lo = Math.min(lo, db[j]);
    if (db[k] - lo < 10 || db[k] < P - 40) continue;
    let j = k;
    for (let q = k; q < Math.min(m, k + 30); q++) if (db[q] > db[j]) j = q;
    let f = j;
    while (f > 0 && db[f - 1] > db[j] - 15) f--;
    const a = f > 0 ? db[f - 1] : -200, th = db[j] - 15;
    H.push({ k: f - 1 + Math.min(1, Math.max(0, db[f] > a ? (th - a) / (db[f] - a) : 1)), peak: db[j] });
    k = j + 20;
  }
  const near = H.filter((h) => h.peak >= P - (cale === "dernier" ? 8 : 6));
  const h = cale === "dernier" ? near[near.length - 1] : near[0];
  if (h) return at(h.k);
  for (let k = 0; k < m; k++) if (db[k] >= P - 6) return at(k);  // no clean climb (it swells): where it comes within 6 dB
  return 0;
}

function looped([L, R], need, from = 0) {
  // the slice, as long as needed: played once whole, then its part from `from` (samples) repeated with a 40 ms
  // equal-power crossfade — so an attack at its head is heard once, never again at each turn
  if (need <= L.length) return [L, R];
  const P = L.subarray(from), Q = R.subarray(from);
  const xf = Math.min(Math.round(0.04 * SR), P.length >> 2);
  const LL = new Float32Array(need), RR = new Float32Array(need);
  LL.set(L); RR.set(R);
  for (let o = L.length - xf; o < need; o += P.length - xf)
    for (let i = 0; i < P.length && o + i < need; i++) {
      if (i < xf) { const a = Math.cos(0.5 * Math.PI * i / xf), b = Math.sin(0.5 * Math.PI * i / xf); LL[o + i] = LL[o + i] * a + P[i] * b; RR[o + i] = RR[o + i] * a + Q[i] * b; }
      else { LL[o + i] = P[i]; RR[o + i] = Q[i]; }
    }
  return [LL, RR];
}

function speedOf(A, v) {
  // the summed speed (cm/s) of the pieces named, visible, image by image (motion.json): t → that speed
  const O = A.M.objects, fps = A.M.fps;
  const want = !v.pieces || v.pieces === "*" ? (k) => !k.startsWith("goutte")
    : (k) => [].concat(v.pieces).some((p) => (p.endsWith("*") ? k.startsWith(p.slice(0, -1)) : k === p));
  const names = Object.keys(O).filter(want), nF = O[names[0]].length, s = new Float64Array(nF);
  for (let f = 1; f < nF; f++)
    for (const k of names) { const a = O[k][f - 1], b = O[k][f]; if (a[9] > 0 && b[9] > 0) s[f] += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * fps; }
  s[0] = s[nF - 1];
  return (t) => {
    const u = (((t * fps + 0.5) % (nF - 1)) + (nF - 1)) % (nF - 1), f = Math.floor(u), w = u - f;
    return s[f] * (1 - w) + s[Math.min(nF - 1, f + 1)] * w;
  };
}

function ffloud(x) {
  // integrated loudness and true peak of one loop (interleaved stereo float)
  const r = spawnSync("ffmpeg", ["-hide_banner", "-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", "-", "-af", "loudnorm=print_format=json", "-f", "null", "-"], { input: Buffer.from(x.buffer, x.byteOffset, x.byteLength), maxBuffer: 1 << 28 });
  const t = r.stderr.toString();
  const j = JSON.parse(t.slice(t.lastIndexOf("{"), t.lastIndexOf("}") + 1));
  return { I: +j.input_i, TP: +j.input_tp };
}

function master(mix, LEN, target, tpMax) {
  // round the loop: a 70 Hz high-pass (a phone plays nothing below it), then gain to the target and a
  // look-ahead peak limiter (2 ms ahead, 60 ms release) — no latency, nothing shifted
  const ch = [0, 1].map((c) => { const y = new Float64Array(LEN); for (let i = 0; i < LEN; i++) y[i] = mix[2 * i + c]; return y; });
  const w0 = 2 * Math.PI * 70 / SR, al = Math.sin(w0) / Math.SQRT2, cw = Math.cos(w0), a0 = 1 + al;
  const [b0, b1, b2, a1, a2] = [(1 + cw) / 2 / a0, -(1 + cw) / a0, (1 + cw) / 2 / a0, -2 * cw / a0, (1 - al) / a0];
  for (const y of ch) {
    // twice round: the first pass only settles the filter, the second filters from the state the loop's end left
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let pass = 0; pass < 2; pass++)
      for (let i = 0; i < LEN; i++) { const x = y[i], o = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = o; if (pass) y[i] = o; }
  }
  const peak = new Float64Array(LEN);
  for (let i = 0; i < LEN; i++) peak[i] = Math.max(Math.abs(ch[0][i]), Math.abs(ch[1][i]));
  const out = new Float32Array(LEN * 2);
  const apply = (gdb, ceil) => {
    const g = 10 ** (gdb / 20), c = 10 ** (ceil / 20), la = Math.round(0.002 * SR), rel = Math.exp(-1 / (0.06 * SR));
    const need = new Float64Array(LEN);
    for (let i = 0; i < LEN; i++) need[i] = Math.min(1, c / (peak[i] * g + 1e-12));
    // the gain each sample needs, looked at la samples ahead (a running minimum), then averaged over the la samples
    // before (a ramp down that is never above what is needed), then released — all round the loop
    const hold = new Float64Array(LEN), dq = new Int32Array(LEN + la + 1);
    let h = 0, t = 0;
    for (let j = 0; j < LEN + la; j++) {
      const v = need[j % LEN];
      while (t > h && need[dq[t - 1] % LEN] >= v) t--;
      dq[t++] = j;
      const i = j - la;
      if (i >= 0) { while (dq[h] < i) h++; hold[i] = need[dq[h] % LEN]; }
    }
    const avg = new Float64Array(LEN);
    let sum = 0;
    for (let j = LEN - la; j < LEN; j++) sum += hold[j];
    for (let i = 0; i < LEN; i++) { sum += hold[i] - hold[(i - la + LEN) % LEN]; avg[i] = sum / la; }
    const gr = new Float64Array(LEN);
    let s = 1, worst = 1, at = 0;
    for (let pass = 0; pass < 2; pass++)
      for (let i = 0; i < LEN; i++) { s = avg[i] < s ? avg[i] : avg[i] + (s - avg[i]) * rel; if (pass) { gr[i] = s; if (s < worst) { worst = s; at = i; } } }
    for (let i = 0; i < LEN; i++) { out[2 * i] = ch[0][i] * g * gr[i]; out[2 * i + 1] = ch[1][i] * g * gr[i]; }
    return { db: 20 * Math.log10(worst), at: at / SR };
  };
  let gdb = 0, ceil = tpMax - 0.6, lim = { db: 0, at: 0 };
  apply(0, 60);
  let m = ffloud(out);
  gdb = target - m.I;
  for (let it = 0; it < 6; it++) {
    lim = apply(gdb, ceil);
    m = ffloud(out);
    if (Math.abs(m.I - target) < 0.15 && m.TP <= tpMax) break;
    gdb += target - m.I;
    if (m.TP > tpMax) ceil -= m.TP - tpMax + 0.1;
  }
  return { out, I: m.I, TP: m.TP, gain: gdb, lim };
}

function soundtrack() {
  const out = path.join(CACHE, "sons.wav");
  const S = SPEC.sons || [];
  if (!S.length) { run("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `anullsrc=r=48000:cl=stereo`, "-t", String(SPEC.duration), out], "son (silence)"); return out; }
  const A = animation(), D = A.D, LEN = Math.round(D * SR), PRE = 4 * SR, POST = 8 * SR;
  const BL = new Float32Array(PRE + LEN + POST), BR = new Float32Array(PRE + LEN + POST);
  const rows = [], warn = [];
  for (const s0 of S) {
    const pieces = s0.piece == null ? null : [].concat(s0.piece);
    const evs = A.E.filter((x) => x.id === s0.ev && (!pieces || pieces.includes(x.piece))).sort((a, b) => a.t - b.t);
    if (!evs.length) { warn.push(`événement introuvable : ${s0.ev}${pieces ? " · " + pieces.join(", ") : ""}`); continue; }
    const groups = [];
    for (const e of evs) {
      const at = s0.at === "fin" ? e.fin ?? e.t : s0.at === "debut" ? e.debut ?? e.t : e.t;
      const g = groups[groups.length - 1];
      if (g && at - g.at < 0.025) g.pieces.push(e.piece); else groups.push({ e, at, pieces: [e.piece] });
    }
    for (const g of groups) {
      const s = { ...s0, ...(s0.par_piece?.[g.e.piece] || {}) };
      const label = `${s0.ev}${g.pieces[0] ? " · " + g.pieces.join(", ") : ""}`;
      if (!s.id) { rows.push({ inst: g.at, label, raison: s.raison }); continue; }
      const r = 2 ** ((s.demi_tons || 0) / 12);
      const af = [r !== 1 && `asetrate=${Math.round(SR * r)},aresample=${SR}`, s.passe_haut && `highpass=f=${s.passe_haut}`, s.passe_bas && `lowpass=f=${s.passe_bas}`, s.crete != null && `alimiter=limit=${(10 ** (s.crete / 20)).toFixed(4)}:attack=2:release=40:level=false:latency=true`].filter(Boolean).join(",");
      const [L0, R0] = pcm(s.id, af);
      const [a, b] = s.extrait || [0, (L0.length * r) / SR];
      const i0 = Math.max(0, Math.round((a * SR) / r)), i1 = Math.min(L0.length, Math.round((b * SR) / r));
      const L = L0.subarray(i0, i1), R = R0.subarray(i0, i1);
      const anc = anchorOf(L, R, s.cale);
      const inst = g.at + (s.offset_ms || 0) / 1000;
      const start = Math.round(inst * SR) - Math.round(anc * SR);
      const tDep = s.depuis != null ? instant(s.depuis, g.e, A) : null, tJus = s.jusqua != null ? instant(s.jusqua, g.e, A) : null;
      const env = (s.enveloppe || []).map(([ref, d]) => [instant(ref, g.e, A), d]);
      if (tDep === null && s.depuis != null || tJus === null && s.jusqua != null || env.some(([t]) => t == null)) { warn.push(`${label} : un instant de depuis / jusqua / enveloppe est introuvable`); continue; }
      const begin = Math.max(start, tDep != null ? Math.round(tDep * SR) : start);
      const natural = tJus == null, end = natural ? start + L.length : Math.round(tJus * SR);
      if (end <= begin) { warn.push(`${label} : il finit avant de commencer`); continue; }
      const [LL, RR] = looped([L, R], end - start, Math.min(L.length >> 1, Math.round(((s.boucle_depuis || 0) * SR) / r)));
      const speed = s.vitesse ? speedOf(A, s.vitesse) : null;
      let vref = s.vitesse?.ref ?? "max";
      if (speed && vref === "max") { vref = 1e-6; for (let n = begin; n < end; n += 480) vref = Math.max(vref, speed(n / SR)); }
      const floor = 10 ** ((s.vitesse?.plancher ?? -60) / 20);
      const fadeIn = Math.max(1, Math.round(((begin === start && i0 === 0 ? 1 : s.fondu_entree_ms ?? 5) * SR) / 1000));
      const fadeOut = Math.max(1, Math.round(((natural && i1 === L0.length ? 2 : s.fondu_ms ?? 12) * SR) / 1000));
      const g0 = 10 ** ((s.db || 0) / 20), pl = Math.min(1, 1 - (s.pan || 0)), pr = Math.min(1, 1 + (s.pan || 0));
      let ei = 0;
      for (let n = begin; n < end; n++) {
        const t = n / SR;
        let gain = g0;
        if (env.length) {
          while (ei < env.length - 1 && env[ei + 1][0] <= t) ei++;
          const [ta, da] = env[ei], [tb, dbb] = env[Math.min(env.length - 1, ei + 1)];
          gain *= 10 ** ((t <= ta ? da : t >= tb ? dbb : da + ((dbb - da) * (t - ta)) / (tb - ta)) / 20);
        }
        if (speed) gain *= Math.max(floor, Math.min(1, speed(t) / vref) ** (s.vitesse.courbe ?? 1));
        if (n - begin < fadeIn) gain *= (n - begin) / fadeIn;
        if (end - 1 - n < fadeOut) gain *= (end - 1 - n) / fadeOut;
        const k = n - start, j = PRE + n;
        if (j >= 0 && j < BL.length) { BL[j] += LL[k] * gain * pl; BR[j] += RR[k] * gain * pr; }
      }
      rows.push({ inst, label, id: s.id, extrait: s.extrait ? [a, b] : null, cale: s.cale || "attaque", anc, begin: begin / SR, end: end / SR, db: s.db || 0, demi_tons: s.demi_tons || 0, raison: s.raison });
    }
  }
  // round the loop: what rings past the last image comes back at the first, what starts before 0 ends the loop
  const mix = new Float32Array(LEN * 2);
  for (let i = 0; i < LEN; i++)
    for (let j = PRE + i - LEN; j < BL.length; j += LEN) if (j >= 0) { mix[2 * i] += BL[j]; mix[2 * i + 1] += BR[j]; }
  // the musical bed (eclate.json → fond): one file exactly as long as the loop, laid under everything, very low
  if (SPEC.fond?.id) {
    const [FL, FR] = pcm(SPEC.fond.id, ""), g = 10 ** ((SPEC.fond.db ?? -20) / 20);
    if (Math.abs(FL.length - LEN) > SR / 100) warn.push(`fond : ${(FL.length / SR).toFixed(2)} s pour une boucle de ${D} s (node scripts/musique-fond.mjs ${D})`);
    for (let i = 0; i < LEN; i++) { mix[2 * i] += FL[i % FL.length] * g; mix[2 * i + 1] += FR[i % FR.length] * g; }
  }
  // the mix before its master, for whoever measures it (sons-brut.wav)
  spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", fwd(path.join(CACHE, "sons-brut.wav"))], { input: Buffer.from(mix.buffer), maxBuffer: 1 << 28 });
  // the tone (eclate.json → ton): an ffmpeg filter on the whole mix, round the loop — three turns filtered, the middle one kept,
  // so no filter ever starts from silence at the seam. 18/12: warm, never shrill (« ça m'a détruit les oreilles » au casque)
  let mixT = mix;
  if (SPEC.ton) {
    const three = new Float32Array(LEN * 6); three.set(mix, 0); three.set(mix, LEN * 2); three.set(mix, LEN * 4);
    const t = spawnSync("ffmpeg", ["-v", "error", "-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", "-", "-af", SPEC.ton, "-f", "f32le", "-ac", "2", "-ar", String(SR), "-"], { input: Buffer.from(three.buffer), maxBuffer: 1 << 30 });
    if (t.status !== 0) { console.error(`✗ son (ton) : ${t.stderr}`); process.exit(1); }
    const u = new Uint8Array(t.stdout), all = new Float32Array(u.buffer, 0, u.byteLength >> 2);
    if (all.length < LEN * 6) { console.error(`✗ son (ton) : ${all.length} échantillons au lieu de ${LEN * 6}`); process.exit(1); }
    mixT = all.slice(LEN * 2, LEN * 4);
  }
  const target = SPEC.loudness ?? -16, M = master(mixT, LEN, target, SPEC.crete_vraie ?? -1.5);
  const raw = Buffer.from(M.out.buffer, M.out.byteOffset, M.out.byteLength);
  const w = spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", fwd(out)], { input: raw, maxBuffer: 1 << 28 });
  if (w.status !== 0) { console.error(`✗ son : ${w.stderr}`); process.exit(1); }
  plan(rows, A, M);
  for (const x of warn) console.log(`  ⚠ son · ${x}`);
  const n = rows.filter((x) => x.id).length;
  console.log(`  ✓ son · ${n} sons tirés de ${new Set(rows.map((x) => x.label)).size} événements, chacun calé sur sa transitoire · ${M.I.toFixed(1)} LUFS · crête ${M.TP.toFixed(1)} dBTP · limiteur ${M.lim.db.toFixed(1)} dB au plus (à ${M.lim.at.toFixed(2)} s)`);
  return out;
}

function plan(rows, A, M) {
  // episodes/<ep>/son/plan-son.md: the table event → sound → instant → why, rewritten at every montage
  rows.sort((a, b) => a.inst - b.inst);
  const ms = (t) => Math.round(t * 1000);
  const used = new Set(rows.map((x) => x.label.split(" · ")[0]));
  const left = {};
  for (const e of A.E) if (!used.has(e.id)) (left[e.id] ||= []).push(e.piece || "");
  const fmt = (x) => x.id
    ? `| ${ms(x.inst)} | ${x.label} | \`${x.id}\`${x.extrait ? ` [${x.extrait.map((v) => +v.toFixed(3)).join("–")} s]` : ""}${x.demi_tons ? ` ${x.demi_tons > 0 ? "+" : ""}${x.demi_tons} dt` : ""} | ${x.cale} (${ms(x.anc)} ms dans l'extrait) | ${ms(x.begin)} → ${ms(x.end)} | ${x.db > 0 ? "+" : ""}${x.db} dB | ${x.raison || ""} |`
    : `| ${ms(x.inst)} | ${x.label} | — silence voulu | | | | ${x.raison || ""} |`;
  const md = [
    `# ${SPEC.id} · le plan du son`, "",
    `Écrit par \`node scripts/eclate.mjs ${SPEC.id} son\` (\`soundtrack()\`) à chaque montage : ne pas le retoucher à la main.`,
    `Les instants viennent de \`.cache/eclate/${epDir}/son/events.json\`, que \`blender/eclate.py\` écrit ; les sons, de \`eclate.json → sons\`.`,
    `Chaque son est calé sur sa transitoire, mesurée dans le fichier (le pied de la montée, à 15 dB sous la crête du coup) ; la colonne « instant » est celle de l'événement, à la milliseconde.`, "",
    `Piste : ${M.I.toFixed(1)} LUFS intégrés, crête vraie ${M.TP.toFixed(1)} dBTP, limiteur ${M.lim.db.toFixed(1)} dB au plus (à ${M.lim.at.toFixed(2)} s), mixée en boucle (${A.D} s).`, "",
    "| instant (ms) | événement · pièce | son | calé sur | joue (ms) | niveau | pourquoi |",
    "| ---: | --- | --- | --- | --- | --- | --- |",
    ...rows.map(fmt), "",
    "## Les événements sans entrée dans `sons`", "",
    ...Object.entries(left).map(([id, p]) => {
      // an event with no sound of its own may still be an instant another sound reads (where it starts, stops, swells)
      const re = new RegExp(`^${id}(?![a-z_])`);
      const by = (SPEC.sons || []).filter((x) => x.id && [x.depuis, x.jusqua, ...(x.enveloppe || []).map((k) => k[0])].some((r) => typeof r === "string" && re.test(r)));
      return `- \`${id}\`${p.some(Boolean) ? ` (${p.filter(Boolean).length} : ${[...new Set(p)].join(", ")})` : ""}${by.length ? ` : sert d'instant à ${[...new Set(by.map((x) => `\`${x.id}\` (${x.ev})`))].join(", ")}` : " : rien ne l'entend"}`;
    }), "",
  ].join("\n");
  fs.mkdirSync(path.join(EP, "son"), { recursive: true });
  fs.writeFileSync(path.join(EP, "son", "plan-son.md"), md);
  fs.writeFileSync(path.join(SON, "plan.json"), JSON.stringify({ duration: A.D, rows: rows.map((x) => ({ ...x, inst: +x.inst.toFixed(4) })) }, null, 1));
}

async function compose(out) {
  // with eclate.json → voix: Eric over the sounds (avecVoix); without, or with --sans-voix: the sounds alone
  const snd = VX ? await avecVoix(soundtrack()) : soundtrack();
  const scale = draft ? ",scale=1080:1920:flags=lanczos" : "";
  const L = layers(scale);
  run("ffmpeg", ["-v", "error", "-y", "-loop", "1", "-framerate", String(SPEC.fps), "-t", String(SPEC.duration), "-i", fwd(path.join(CACHE, "bg.png")),
    "-framerate", String(SPEC.fps), "-i", fwd(path.join(FR, "%04d.png")), ...L.ins,
    "-i", fwd(snd), "-filter_complex", `${L.fc},format=yuv420p[v]`, "-map", "[v]", "-map", `${L.next}:a`, "-c:v", "libx264", "-preset", "slow", "-crf", draft ? "20" : "15",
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
    const L = layers(scale, f);
    run("ffmpeg", ["-v", "error", "-y", "-i", fwd(path.join(CACHE, "bg.png")), "-i", fwd(path.join(FR, `${pad(f)}.png`)), ...L.ins,
      "-filter_complex", `${L.fc},${has("--zones") ? zones + "," : ""}scale=270:480,drawtext=text='${t.toFixed(2)} s':x=8:y=8:fontsize=16:fontcolor=white`, "-frames:v", "1", fwd(tile)], `planche ${t}`);
    tiles.push(tile);
  });
  if (tiles.length === 1) { run("ffmpeg", ["-v", "error", "-y", "-i", fwd(tiles[0]), "-frames:v", "1", fwd(out)], "planche"); console.log(`→ ${out}`); return; }   // xstack refuses one input
  const cols = Math.min(8, tiles.length), rows = Math.ceil(tiles.length / cols);
  const ins = tiles.flatMap((t) => ["-i", fwd(t)]);
  const pads = tiles.length < cols * rows ? `,pad=${cols * 270}:${rows * 480}` : "";
  const layout = tiles.map((_, i) => `${(i % cols) * 270}_${Math.floor(i / cols) * 480}`).join("|");
  run("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", `${tiles.map((_, i) => `[${i}:v]`).join("")}xstack=inputs=${tiles.length}:layout=${layout}:fill=black${pads}`, "-frames:v", "1", fwd(out)], "planche");
  console.log(`→ ${out}`);
}

// ───────── la couverture (18/12) ─────────
// L'objet ouvert en haut (eclate.json → cover.at : un instant ou un événement ; --at pour essayer), et en bas
// « ● ON L'OUVRE · N°01 » puis le nom de l'objet sur deux lignes (cover.title, sinon le titre coupé en deux). Une seule mise
// en page pour tous : dans la grille, les « On l'ouvre » se reconnaissent d'un coup d'œil. Elle se tire des images finales.
// → renders/<ep>-couverture.png, que le bureau montre dans « Publier » (--out : ailleurs, pour essayer).
async function couverture() {
  const c = SPEC.cover ?? {};
  const at = flag("--at") != null ? +flag("--at") : typeof c.at === "number" ? c.at : c.at ? instant(c.at, null, animation()) : 4;
  const f = Math.round(at * SPEC.fps) % N;
  const file = path.join(FR, `${pad(f)}.png`);
  // a frame left by an earlier render is reused only if nothing of the 3D changed since (E01, 18/12: the cover took a
  // final frame from before the retouches, both halves exploded, while the film had only one)
  const src3d = [path.join(EP, "blender", "eclate.py"), path.join(ROOT, "kit", "blender", "sdb", "eclate.py"),
    ...["detail", "dos", "avant"].map((n) => path.join(EP, "sculta", `${n}.glb`))].filter((p) => fs.existsSync(p));
  if (!fs.existsSync(file) || fs.statSync(file).mtimeMs < Math.max(...src3d.map((p) => fs.statSync(p).mtimeMs))) blender(String(f));
  const sharp = (await import("sharp")).default;
  const { data, info } = await sharp(file).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  let x0 = info.width, y0 = info.height, x1 = -1, y1 = -1;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    if (data[y * info.width + x] <= 24) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 < x0) { console.error(`✗ couverture : rien de la 3D à ${at} s`); process.exit(1); }
  const k = 1080 / info.width;
  // the title on two lines as even as they can be: "Le groupe" / "de sécurité"
  const words = SPEC.title.split(/\s+/);
  const two = words.length < 2 ? [SPEC.title] : words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")])
    .sort((p, q) => Math.max(p[0].length, p[1].length) - Math.max(q[0].length, q[1].length))[0];
  // the title is a promise with a stake, never the bare name of the object (Merwan, 18/12, on « Le groupe de sécurité » :
  // « nul, ça donne pas du tout envie, trop imprécis ») : --titre "Ton chauffe-eau|*goutte* ?" to try one, cover.title to keep it
  const lines = flag("--titre") ? flag("--titre").split("|") : c.title ?? two;
  const kicker = flag("--kicker") ?? c.kicker ?? null;
  if (!flag("--titre") && !c.title) console.log("  ⚠ couverture : le titre est le nom de l'objet ; donne-lui un enjeu (eclate.json → cover.title, cover.kicker)");
  const out = path.resolve(flag("--out", path.join(ROOT, "renders", `${epDir}-couverture.png`)));
  const { launchChrome } = await import(pathToFileURL(path.join(ROOT, "scripts", "lib", "chrome.mjs")).href);
  const browser = await launchChrome(["--allow-file-access-from-files"]);
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1080, height: 1920 });
    await page.goto(pathToFileURL(PAGE).href, { waitUntil: "load" });
    await page.evaluate((s) => window.init(s, {}), { ...SPEC, textes: null });
    const r = await page.evaluate((o) => window.cover(o), { src: pathToFileURL(file).href, box: [x0 * k, y0 * k, (x1 + 1) * k, (y1 + 1) * k], tag: `${FORMAT} · ${NUM}`, kicker, lines, max: c.max ?? 1.15 });
    await page.screenshot({ path: out });
    console.log(`→ ${path.relative(ROOT, out)} · image de ${at} s · objet ×${r.echelle}, de y ${r.objet[1]} à ${r.objet[3]} · titre ${r.titre} px`);
  } finally { await browser.close(); }
}

// ───────── les légendes (18/12) ─────────
// Ce qui va sous la vidéo, sur chaque plateforme, tiré d'eclate.json → post : keyword (le mot cherché), caption (TikTok :
// le mot cherché d'abord et ce que montre la vidéo, une ligne vide, la question fermée à deux camps), hashtags (5),
// pinned (TikTok : un geste vrai et utile, puis la question), youtubeTitle. La commande vérifie les règles, puis écrit
// post.instagram et post.youtube : le bureau les montre dans « Publier », à copier. Rien ne s'écrit s'il reste un ✗.
function posts({ ecrire = true, bavard = true } = {}) {
  const file = path.join(EP, "eclate.json");
  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  const P = raw.post;
  if (!P?.caption) { console.error("✗ eclate.json → post.caption manquant"); process.exit(1); }
  const fold = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const cut = P.caption.lastIndexOf("\n\n");
  const desc = (cut > 0 ? P.caption.slice(0, cut) : P.caption).trim(), question = cut > 0 ? P.caption.slice(cut + 2).trim() : "";
  const tags = P.hashtags ?? [];
  const objet = raw.title.charAt(0).toLocaleLowerCase("fr") + raw.title.slice(1);
  // the format's line, like "Dossier 001 : on ouvre un détecteur de fumée." under a dossier
  const serie = `${FORMAT} · ${NUM.replace(/^N°/, "n°")} : ${objet}.`;
  const ig = { caption: `${desc}\n\n${serie}\n\n${question}`, hashtags: tags.slice(0, 5) };
  const yt = { title: P.youtubeTitle ?? `${raw.title} : ${FORMAT.toLocaleLowerCase("fr")} en 3D`, description: `${desc}\n\n${serie}\n\n${question}`, hashtags: ["#shorts", ...tags.filter((t) => t !== "#shorts").slice(0, 4)] };

  const bad = [], warn = [];
  const kw = fold(P.keyword ?? "").split(/[\s'’-]+/).filter((x) => x.length >= 3);
  if (!P.keyword) bad.push("post.keyword manquant (le mot que les gens cherchent)");
  const head = fold(desc.slice(0, 140));
  const missing = kw.filter((x) => !head.includes(x));
  if (missing.length) bad.push(`la légende n'ouvre pas sur le mot cherché (« ${P.keyword} » : manque ${missing.join(", ")})`);
  else if (kw[0] && !fold(desc).startsWith(kw[0])) warn.push(`la légende pourrait commencer par « ${P.keyword.split(" ")[0]} »`);
  if (!question) bad.push("caption : pas de question à la fin (une ligne vide, puis la question)");
  else {
    if (!question.endsWith("?")) bad.push(`la question ne finit pas par « ? » : ${question}`);
    if (!/\bou\b/.test(fold(question))) warn.push("la question n'a pas deux camps (« … ou … ? »)");
  }
  if (tags.length > 5) bad.push(`${tags.length} hashtags : cinq au plus`);
  for (const t of tags) if (!/^#[\p{L}\p{N}_]+$/u.test(t)) bad.push(`hashtag mal formé : « ${t} »`);
  if (new Set(tags.map(fold)).size !== tags.length) warn.push("un hashtag en double");
  for (const t of tags) if (["#apprendresurtiktok", "#commentcamarche", "#fyp", "#pourtoi", "#foryou"].includes(fold(t))) warn.push(`${t} : trop large, pas de niche (un hashtag d'objet ou de métier)`);
  if (!P.pinned) warn.push("pas d'épinglé (TikTok : un geste vrai que la vidéo ne dit pas, puis la question)");
  else {
    if (P.pinned.length > 150) bad.push(`épinglé : ${P.pinned.length} caractères, 150 au plus`);
    if (!P.pinned.trim().endsWith("?")) warn.push("l'épinglé ne finit pas sur une question");
  }
  if (yt.title.length > 100) bad.push(`titre YouTube : ${yt.title.length} caractères, 100 au plus`);
  if (kw[0] && !fold(yt.title).includes(kw[0])) warn.push(`le titre YouTube n'a pas le mot cherché (« ${P.keyword} ») : ${yt.title}`);
  // the caption never gives the answer away: the coloured words of the answer block stay in the film
  const answer = (raw.textes?.blocs ?? []).filter((b) => b.reponse).flatMap((b) => [...b.lines, b.sub?.text ?? ""])
    .flatMap((l) => [...l.matchAll(/[*+]([^*+]+)[*+]/g)].map((m) => fold(m[1])));
  for (const a of answer) for (const [name, s] of [["TikTok", P.caption], ["YouTube (titre)", yt.title], ["épinglé", P.pinned ?? ""]])
    if (new RegExp(`\\b${a}\\b`).test(fold(s))) warn.push(`${name} donne la réponse du film : « ${a} »`);

  if (!ecrire) return { bad, warn };
  const show = (k, v) => bavard && console.log(`\n${k}\n${"─".repeat(k.length)}\n${v}`);
  show("TikTok · légende", `${P.caption}\n\n${tags.join(" ")}`);
  show("TikTok · épinglé", P.pinned ?? "—");
  show("Instagram · légende", `${ig.caption}\n\n${ig.hashtags.join(" ")}`);
  show(`YouTube Shorts · titre (${yt.title.length}/100)`, yt.title);
  show("YouTube Shorts · description", `${yt.description}\n\n${yt.hashtags.join(" ")}`);
  console.log("");
  for (const x of warn) console.log(`⚠ ${x}`);
  for (const x of bad) console.log(`✗ ${x}`);
  if (bad.length) { console.log("→ rien d'écrit : corrige eclate.json → post"); process.exit(1); }
  raw.post = { ...P, instagram: ig, youtube: { title: yt.title, description: yt.description, hashtags: yt.hashtags } };
  fs.writeFileSync(file, JSON.stringify(raw, null, 2) + "\n");
  console.log(`✓ eclate.json → post.instagram, post.youtube · le bureau les montre dans « Publier »`);
}

// ───────── un éclaté neuf (18/12) : le dossier entier depuis kit/template-eclate ─────────
// eclate.json (les réglages validés sur le pilote, E90 : son doux, ton, niveaux, Eric, mix ; les textes et la voix à écrire),
// blender/eclate.py (sur le moteur commun kit/blender/sdb/eclate.py : ne reste que ce qui est propre à l'objet),
// sculta/detail.sculta (les conventions, les matières). La page des textes est celle du kit.
function nouveau(id, slug, title) {
  if (!/^E\d{2,}$/.test(id ?? "") || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? "")) die('usage : npm run eclate -- new E01 mitigeur-thermostatique "Le mitigeur thermostatique"');
  const eps = path.join(ROOT, "episodes");
  const taken = fs.readdirSync(eps).find((d) => d === id || d.startsWith(id + "-"));
  if (taken) die(`${id} existe déjà : episodes/${taken}`);
  const dir = path.join(eps, `${id}-${slug}`), from = path.join(ROOT, "kit", "template-eclate");
  const fill = (t) => t.replaceAll("__ID__", id).replaceAll("__SLUG__", slug).replaceAll("__TITLE__", title || slug);
  const copy = (a, b) => {
    fs.mkdirSync(b, { recursive: true });
    for (const e of fs.readdirSync(a, { withFileTypes: true })) {
      const s = path.join(a, e.name), d = path.join(b, e.name);
      if (e.isDirectory()) copy(s, d); else if (e.name !== "LISEZMOI.md") fs.writeFileSync(d, fill(fs.readFileSync(s, "utf8")));
    }
  };
  copy(from, dir);
  console.log(`✓ episodes/${id}-${slug} · eclate.json, blender/eclate.py, sculta/detail.sculta`);
  console.log(`  Suite : docs/chaine-eclate.md — faits → detail.sculta → eclate -- ${id} coupe → eclate.py → planche → textes + voix → eclate -- lot … (un message à Merwan)`);
}

// ───────── un lot (18/12) : un seul message à Merwan pour plusieurs éclatés ─────────
async function lot(ids) {
  if (!ids.length) die("usage : npm run eclate -- lot E01 E02 E03");
  const { creditRate, credits } = await import(pathToFileURL(path.join(ROOT, "scripts", "credits.mjs")).href);
  const dirs = fs.readdirSync(path.join(ROOT, "episodes"));
  const rates = new Map(), strip = (l) => l.replace(/\[[^\]]*\]\s*/g, "").trim();
  let total = 0, chars = 0;
  console.log("");
  for (const id of ids) {
    const d = dirs.find((x) => x === id || x.startsWith(id + "-"));
    if (!d) { console.log(`✗ ${id} : dossier introuvable\n`); continue; }
    const S = JSON.parse(fs.readFileSync(path.join(ROOT, "episodes", d, "eclate.json"), "utf8"));
    const V = S.voix, H = S.textes?.hook;
    const lines = (V?.texte ?? []).map(strip), text = (V?.texte ?? []).join("\n\n");
    const words = lines.join(" ").split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
    let done = false;
    try { done = JSON.parse(fs.readFileSync(path.join(ROOT, "episodes", d, V.alignement), "utf8")).stamp === JSON.stringify({ ...V.eric, texte: V.texte }); } catch {}
    let est = 0;
    if (V && !done) {
      if (!rates.has(V.eric.model)) rates.set(V.eric.model, await creditRate(V.eric.model));
      est = Math.ceil(text.length * rates.get(V.eric.model)); total += est; chars += text.length;
    }
    console.log(`${d} · ${S.title} · ${S.duration} s`);
    console.log(`  couverture : ${S.cover?.title ? S.cover.title.join(" / ") : "⚠ pas de titre (cover.title)"}`);
    if (H) console.log(`  accroche   : ${H.kicker ? H.kicker + " — " : ""}${H.lines.join(" ")}${H.sub?.text ? " " + H.sub.text : ""}`);
    console.log(`  voix       : ${!V ? "aucune" : done ? "déjà enregistrée pour ce texte : rien à dépenser" : `${lines.length} lignes, ${words} mots (≈ ${(words / 3).toFixed(1)} s dites pour ${S.duration} s), ${text.length} caractères → ≈ ${est} crédits`}`);
    if (V && !done) for (const l of lines) console.log(`      ${l}`);
    console.log("");
  }
  const left = (await credits()).left;
  console.log(`Total : ≈ ${total} crédits (${chars} caractères, tarif du jour) · solde ${left.toLocaleString("fr-FR")}.`);
  console.log("Rien n'est enregistré : chaque voix part avec npm run eclate -- <ep> voix --budget N, après l'accord de Merwan.\n");
}

// ───────── la coupe en quart, écrite (18/12) ─────────
// dos.sculta et avant.sculta ne s'écrivent plus à la main : ce sont detail.sculta, puis le quart (eclate.json → coupe :
// y < 0 et z > z, plus y < 0 et x > x si x est donné ; taille, le côté en cm du cube qui contient l'objet, 40 par défaut),
// dos_<coque> = coque | cut(_q), av_<coque> = coque | intersect(_q), puis del() de toutes les pièces entières. Puis les trois
// .glb, sans --unit (avec --unit cm, tout sort cent fois trop petit). Sculta est dans les devDependencies (npx sculta).
function sculta(args) {
  const bin = path.join(ROOT, "node_modules", "sculta-3d", "bin", "sculta.mjs");
  if (!fs.existsSync(bin)) die("Sculta absent : npm install (sculta-3d est dans les devDependencies)");
  const r = spawnSync(process.execPath, [bin, ...args], { encoding: "utf8", maxBuffer: 1 << 28 });
  let j = null;
  try { j = JSON.parse(r.stdout); } catch {}
  if (r.status !== 0 || !j?.ok) die(`sculta ${path.basename(args.at(-1))} :\n  ${[...(j?.warnings ?? []).map((w) => JSON.stringify(w)), j?.error ? JSON.stringify(j.error) : "", ...(r.stderr || r.stdout || "").split("\n").slice(0, 10)].filter(Boolean).join("\n  ")}`);
  return j;
}
function coupe() {
  const C = SPEC.coupe;
  if (!C?.coques?.length) die("eclate.json → coupe.coques : les pièces que la coupe en quart ouvre");
  const dir = path.join(EP, "sculta"), detail = path.join(dir, "detail.sculta");
  if (!fs.existsSync(detail)) die("sculta/detail.sculta manquant");
  const t0 = Date.now();
  const src = fs.readFileSync(detail, "utf8").replace(/\s+$/, "") + "\n";
  const J = sculta(["eval", "--scene", "--json", "--out", path.join(dir, "detail.glb"), detail]);
  const parts = Object.keys(J.parts);
  const order = [...new Set([...src.matchAll(/^([A-Za-z][A-Za-z0-9_]*)\s*=/gm)].map((m) => m[1]))].filter((n) => parts.includes(n));
  for (const p of parts) if (!order.includes(p)) order.push(p);
  const absent = C.coques.filter((n) => !parts.includes(n));
  if (absent.length) die(`coupe.coques : ${absent.join(", ")} absent${absent.length > 1 ? "s" : ""} de detail.sculta`);
  const S = C.taille ?? 40, z = C.z ?? 0, x = C.x ?? null, f = (v) => +v.toFixed(4);
  // the two boxes must hold every cut piece: x within ±S/2, y down to −S/4, z within −S/2 … z + S/2
  const bb = C.coques.map((n) => J.parts[n]);
  const lo = [0, 1, 2].map((i) => Math.min(...bb.map((b) => b.bbox_min[i]))), hi = [0, 1, 2].map((i) => Math.max(...bb.map((b) => b.bbox_max[i])));
  if (lo[0] < -S / 2 || hi[0] > S / 2 || lo[1] < -S / 4 || lo[2] < -S / 2 || hi[2] > z + S / 2 || (x != null && hi[0] > x + S / 4))
    die(`coupe.taille ${S} cm trop petite pour les coques (x ${f(lo[0])} → ${f(hi[0])}, y dès ${f(lo[1])}, z ${f(lo[2])} → ${f(hi[2])}) : agrandis-la`);
  const q = [`box(${S}, ${S / 4}, ${S / 2}, at=(0, ${f(-S / 8 - 0.01)}, ${f(z + S / 4 + 0.01)}))`];
  if (x != null) q.push(`box(${S / 4}, ${S / 4}, ${S}, at=(${f(x + S / 8 + 0.01)}, ${f(-S / 8 - 0.01)}, 0))`);
  const tail = (p, op) => ["", `_q = [${q.join(", ")}]`, ...C.coques.map((n) => `${p}${n} = ${n} | ${op}(_q)`), ...order.map((n) => `del("${n}")`)].join("\n") + "\n";
  for (const [file, p, op] of [["dos", "dos_", "cut"], ["avant", "av_", "intersect"]]) {
    fs.writeFileSync(path.join(dir, `${file}.sculta`), src + tail(p, op));
    sculta(["eval", "--scene", "--json", "--out", path.join(dir, `${file}.glb`), path.join(dir, `${file}.sculta`)]);
  }
  console.log(`  ✓ coupe · ${parts.length} pièces, ${C.coques.length} coques coupées (y < 0 et z > ${z}${x != null ? `, et x > ${x}` : ""}) · detail, dos, avant → .glb · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  if (!/\b_marque\b/.test(src)) console.log(`  ⚠ pas de marque coulée dans detail.sculta (_marque : node scripts/marque.mjs "SYSTÈME DÉCODÉ" --cap 0.36 --depth 1.2, sur le corps, côté dos)`);
}

// ───────── tout ce qui se vérifie avant d'envoyer (18/12) ─────────
// Ce que la recette demandait de mesurer à la main : le format, la coupe à jour, la marque, chaque son sur son événement,
// la voix (posée, boucle dite), les textes (durées, plages mortes, boîtes de chaque texte sur chaque image : hors des
// zones de l'appli), le son monté (niveau, aigus, couture de la boucle), l'image de la boucle, la couverture, les légendes.
// Ce qui reste à l'œil : la planche à 270 px et l'écoute au casque. ✗ = ne part pas ; ⚠ = à regarder.
async function boites(T) {
  // every visible text, on every image, against the app's zones. A text that is still rising in (its block not yet fully
  // opaque) is not counted: « une fois entré »
  const { launchChrome } = await import(pathToFileURL(path.join(ROOT, "scripts", "lib", "chrome.mjs")).href);
  const anchors = JSON.parse(fs.readFileSync(path.join(CACHE, "anchors.json"), "utf8"));
  const browser = await launchChrome(["--allow-file-access-from-files"]);
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1080, height: 1920 });
    await page.goto(pathToFileURL(PAGE).href, { waitUntil: "load" });
    await page.evaluate((s, a) => window.init(s, a), T, anchors);
    return await page.evaluate((n, fps) => {
      const op = (e) => { let o = 1; for (let x = e; x && x !== document.body; x = x.parentElement) o *= +getComputedStyle(x).opacity; return o; };
      const hors = {};
      for (let f = 0; f < n; f++) {
        window.renderAt(f / fps);
        for (const e of document.querySelectorAll(".blk .k, .blk .big span, .blk .sub, .blk .ph span, .blk .it, .bal .badge")) {
          if (!e.getClientRects().length || op(e) < 0.95) continue;   // no box: hidden by a parent (a balloon off duty)
          const r = e.getBoundingClientRect(), bal = !!e.closest(".bal"), why = [];
          if (r.left < 53) why.push(`x ${Math.round(r.left)} < 53`);
          if (r.top < 205) why.push(`y ${Math.round(r.top)} < 205`);
          if (r.bottom > 1600) why.push(`bas ${Math.round(r.bottom)} > 1600`);
          if (!bal && r.right > 878) why.push(`droite ${Math.round(r.right)} > 878`);
          if (bal && r.right > 905 && r.bottom > 880 && r.top < 1760) why.push(`sur les boutons (x ${Math.round(r.right)})`);
          if (!why.length) continue;
          const key = (bal ? "bulle " : "") + e.textContent.trim();
          (hors[key] ||= { de: f, a: f, why: why.join(", ") }).a = f;
        }
      }
      return hors;
    }, N, SPEC.fps);
  } finally { await browser.close(); }
}

async function check() {
  const bad = [], warn = [], good = [];
  const D = SPEC.duration, A = animation(), FF = await import(pathToFileURL(path.join(ROOT, "scripts", "lib", "ffmpeg.mjs")).href);
  const older = (f, than = path.join(EP, "eclate.json")) => fs.statSync(f).mtimeMs < fs.statSync(than).mtimeMs;
  // 1 · le format
  if (D < 20 || D > 25) bad.push(`durée ${D} s : un éclaté dure 20 à 25 s`); else good.push(`${D} s, ${A.E.length} événements`);
  if (!SPEC.cover?.title) warn.push("couverture : pas de cover.title — le nom de l'objet seul « ne donne pas envie » (un enjeu, le mot cherché)");
  if ((SPEC.sources ?? []).length < 3) bad.push("sources : chaque ligne dite redit un fait sourcé (eclate.json → sources)");
  if (SPEC.fond?.id && !fs.existsSync(path.join(ROOT, "kit", "sons", `${SPEC.fond.id}.wav`))) bad.push(`fond ${SPEC.fond.id} absent de kit/sons : node scripts/musique-fond.mjs ${D}`);
  // 2 · Sculta : la coupe à jour, la marque coulée
  const sd = path.join(EP, "sculta"), age = (f) => (fs.existsSync(path.join(sd, f)) ? fs.statSync(path.join(sd, f)).mtimeMs : 0);
  if (!age("detail.sculta")) bad.push("sculta/detail.sculta manquant");
  else {
    const late = ["detail.glb", "dos.glb", "avant.glb", "dos.sculta", "avant.sculta"].filter((f) => age(f) < age("detail.sculta"));
    if (late.length) warn.push(`${late.join(", ")} plus vieux que detail.sculta : npm run eclate -- ${SPEC.id} coupe`);
    if (!/\b_marque\b/.test(fs.readFileSync(path.join(sd, "detail.sculta"), "utf8"))) warn.push("pas de marque coulée dans la pièce (recette → « La marque coulée »)");
  }
  // 3 · les sons : chaque entrée trouve son événement et son fichier
  const ids = new Set(A.E.map((e) => e.id));
  for (const s of SPEC.sons ?? []) {
    if (!ids.has(s.ev)) bad.push(`son ${s.id ?? "(silence)"} : événement « ${s.ev} » introuvable`);
    if (s.id && !fs.existsSync(path.join(ROOT, "kit", "sons", `${s.id}.wav`))) bad.push(`son ${s.id} absent de kit/sons`);
  }
  // l'image 0 : ce qui déraille, et l'enjeu (depuis l'E03, 22/12 : docs/recette-eclate.md → « Le découpage », 1)
  if (!SPEC.derape || /À FAIRE/.test(SPEC.derape)) warn.push("derape : ce qui déraille à l'image 0, et chez qui, n'est pas écrit (docs/recette-eclate.md → « Le découpage », 1)");
  if (SPEC.textes?.hook && (!SPEC.textes.hook.enjeu || /À FAIRE/.test(SPEC.textes.hook.enjeu))) warn.push("textes.hook.enjeu : pas d'enjeu écrit à l'image 0 (une ligne, le chiffre qui inquiète)");
  // 4 · la voix
  let posees = null;
  if (VX) {
    const rec = fs.existsSync(vxFile("alignement")) && JSON.parse(fs.readFileSync(vxFile("alignement"), "utf8")).stamp === vxStamp();
    if (!rec) warn.push(`voix : pas enregistrée pour ce texte (npm run eclate -- ${SPEC.id} voix : le devis ; --budget après l'accord de Merwan)`);
    else { posees = tranchesPosees(A); good.push(`voix : ${posees.length} tranches posées, de ${posees[0].at.toFixed(2)} à ${(posees.at(-1).at + posees.at(-1).length).toFixed(2)} s`); }
    const last = VX.texte.at(-1), H = SPEC.textes?.hook;
    if (!/,\s*$/.test(last)) warn.push(`voix : la dernière ligne finit par une virgule, la boucle reprend sur la première (« ${last} »)`);
    if (H && !norm([H.kicker ?? "", ...H.lines].join(" ")).startsWith(norm(last.replace(/\[[^\]]*\]/g, "")))) warn.push(`voix : la dernière ligne ne redit pas le début de l'accroche (« ${last} »)`);
  }
  // 5 · les textes : durées, plages mortes, boîtes sur chaque image
  if (HAB && SPEC.textes && !(VX && !posees && JSON.stringify(SPEC.textes).includes('"voix:'))) {
    const X = textes().textes;
    for (const b of X.blocs) {
      if (b.to <= b.from) bad.push(`bloc ${b.id} : to (${b.to}) ≤ from (${b.from})`);
      (b.phrases ?? []).forEach((p, i) => { const end = b.phrases[i + 1]?.at ?? b.to; if (end - p.at < 0.995) warn.push(`« ${p.text} » ne tient que ${(end - p.at).toFixed(2)} s (1 s au moins)`); });
      if (b.reponse && b.to - b.from < 2) warn.push(`la réponse ne tient que ${(b.to - b.from).toFixed(2)} s (2 s au moins)`);
    }
    const news = [0, D, X.hook.sub?.at, X.hook.out, X.hook.in, ...X.blocs.flatMap((b) => [b.from, b.to, b.sub?.at, ...(b.phrases ?? []).map((p) => p.at), ...(b.liste ?? []).map((it) => it.at)])];
    for (const e of A.E) news.push(e.t, e.fin, e.debut);
    const ts = [...new Set(news.filter((t) => typeof t === "number" && t >= 0 && t <= D).map((t) => +t.toFixed(2)))].sort((a, b) => a - b);
    for (let i = 1; i < ts.length; i++) if (ts[i] - ts[i - 1] > 1.5) warn.push(`plage morte de ${(ts[i] - ts[i - 1]).toFixed(1)} s (${ts[i - 1]} → ${ts[i]} s) : ni texte ni geste neuf`);
    blender("anchors");
    const hors = Object.entries(await boites({ ...SPEC, textes: X }));
    for (const [txt, h] of hors) bad.push(`« ${txt} » hors zone de ${(h.de / SPEC.fps).toFixed(2)} à ${(h.a / SPEC.fps).toFixed(2)} s : ${h.why}`);
    if (!hors.length) good.push(`textes : rien hors zone sur les ${N} images`);
  }
  // 6 · le son monté (la piste du dernier film ou de la dernière planche son)
  const mix = [VX && path.join(CACHE, "voix", "mix.wav"), path.join(CACHE, "sons.wav")].filter(Boolean).find((f) => fs.existsSync(f));
  if (!mix) warn.push(`pas encore de piste montée : npm run eclate -- ${SPEC.id} film --draft`);
  else {
    if (older(mix)) warn.push(`la piste mesurée (${path.relative(ROOT, mix)}) est plus vieille que eclate.json : refais le montage (film --keep3d)`);
    const L = FF.loudness(mix), Hf = FF.loudness(mix, "highpass=f=4000,highpass=f=4000");
    const target = VX && mix.includes("voix") ? VX.mix.lufs : SPEC.loudness ?? -16, ceil = VX && mix.includes("voix") ? VX.mix.crete : SPEC.crete_vraie ?? -1.5;
    if (Math.abs(L.i - target) > 1) warn.push(`son à ${L.i.toFixed(1)} LUFS pour ${target} visés`);
    if (L.tp > ceil + 0.3) warn.push(`crête ${L.tp.toFixed(1)} dBTP au-dessus de ${ceil}`);
    // the highs (> 4 kHz) of the sounds: without a voice, 12 LU at least under the whole track (« ça m'a détruit les
    // oreilles », 18/12) ; with Eric, his own « s » are not the sounds' fault: the sounds' highs, at their mix level
    // (sons_db), 12 LU at least under the voice — recette-son, règle 6 (le pilote, E90 : 16.3)
    const voiced = VX && mix.includes("voix"), sons = path.join(CACHE, "sons.wav"), voixF = path.join(CACHE, "voix", "posee.wav");
    const hf = voiced && fs.existsSync(sons) && fs.existsSync(voixF) ? FF.loudness(voixF).i - (FF.loudness(sons, "highpass=f=4000,highpass=f=4000").i + VX.mix.sons_db) : L.i - Hf.i;
    if (hf < 12) warn.push(`aigus des sons (> 4 kHz) à ${hf.toFixed(1)} LU sous ${voiced ? "la voix" : "la piste"} : 12 au moins (« ça m'a détruit les oreilles »)`);
    // the seam of the loop: the jump from the last sample to the first, against the film's own jumps
    const r = spawnSync("ffmpeg", ["-v", "error", "-i", fwd(mix), "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
    const x = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 2);
    let sum = 0; for (let i = 1; i < x.length; i++) sum += Math.abs(x[i] - x[i - 1]);
    const mean = sum / (x.length - 1), seam = Math.abs(x[0] - x[x.length - 1]);
    if (seam > 6 * mean + 1e-3) warn.push(`couture du son : un saut de ${seam.toFixed(4)} entre la dernière et la première image (${mean.toFixed(4)} en moyenne) — un clic à chaque tour`);
    good.push(`son ${L.i.toFixed(1)} LUFS, crête ${L.tp.toFixed(1)} dBTP, aigus des sons ${hf.toFixed(1)} LU sous ${voiced ? "la voix" : "la piste"}, couture ${seam <= 6 * mean + 1e-3 ? "nette" : "à reprendre"}`);
  }
  // 7 · la boucle, sur le film rendu : la dernière image enchaîne sur la première comme deux images voisines
  const film = [path.join(ROOT, "renders", `${epDir}.mp4`), path.join(ROOT, "renders", `${epDir}-draft.mp4`)].find((f) => fs.existsSync(f));
  if (film) {
    const dir = path.join(CACHE, "check"); fs.mkdirSync(dir, { recursive: true });
    const nb = Math.round(D * SPEC.fps), sel = [nb - 2, nb - 1, 0, 1];
    spawnSync("ffmpeg", ["-v", "error", "-y", "-i", fwd(film), "-vf", `select='${sel.map((n) => `eq(n\\,${n})`).join("+")}'`, "-fps_mode", "passthrough", fwd(path.join(dir, "b%d.png"))]);
    const psnr = (a, b) => { const m = /average:(inf|[\d.]+)/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", fwd(path.join(dir, a)), "-i", fwd(path.join(dir, b)), "-lavfi", "psnr", "-f", "null", "-"], { encoding: "utf8" }).stderr)?.[1]; return m === "inf" ? Infinity : m ? +m : NaN; };
    // select keeps the stream order: b1 = image 0, b2 = image 1, b3 = N−2, b4 = N−1
    const seam = psnr("b4.png", "b1.png"), near = Math.min(psnr("b1.png", "b2.png"), psnr("b3.png", "b4.png"));
    if (!(seam >= near - 4)) warn.push(`la boucle saute : ${seam.toFixed(1)} dB entre la dernière image et la première, ${near.toFixed(1)} entre deux voisines (${path.basename(film)})`);
    else good.push(`boucle : ${seam === Infinity ? "∞" : seam.toFixed(1)} dB à la couture, ${near.toFixed(1)} entre voisines (${path.basename(film)})`);
    if (older(film)) warn.push(`${path.basename(film)} est plus vieux que eclate.json`);
  } else warn.push("pas encore de film rendu (la boucle se mesure dessus)");
  // 8 · la couverture, les légendes
  if (!fs.existsSync(path.join(ROOT, "renders", `${epDir}-couverture.png`))) warn.push(`pas de couverture : npm run eclate -- ${SPEC.id} cover`);
  if (!SPEC.post?.caption) warn.push("eclate.json → post : légendes à écrire");
  else {
    const P = posts({ ecrire: false });
    bad.push(...P.bad.map((x) => `légendes : ${x}`)); warn.push(...P.warn.map((x) => `légendes : ${x}`));
    if (!SPEC.post.instagram) warn.push(`légendes pas encore écrites pour Instagram et YouTube : npm run eclate -- ${SPEC.id} posts`);
  }
  console.log("");
  for (const x of good) console.log(`  ✓ ${x}`);
  for (const x of warn) console.log(`  ⚠ ${x}`);
  for (const x of bad) console.log(`  ✗ ${x}`);
  console.log(`\n${bad.length ? `✗ ${bad.length} à corriger avant d'envoyer` : warn.length ? `✓ rien de bloquant · ${warn.length} ⚠ à regarder` : "✓ prêt"} · reste à l'œil : la planche à 270 px, et l'écoute au casque\n`);
  if (bad.length) process.exit(1);
}

const atList = (flag("--at") || "").split(",").filter(Boolean).map(Number);
if (cmd === "blender") { blender("anchors"); blender(atList.length ? atList.map((t) => Math.round(t * SPEC.fps)).join(",") : "all"); }
else if (cmd === "labels") { await labels([...Array(N).keys()]); }
else if (cmd === "son") {
  const wav = has("--film") && VX ? await avecVoix(soundtrack()) : soundtrack();
  if (has("--film")) {
    // the sound alone replaced under the rendered film, its picture copied (the one before: .cache/garantie/son/)
    const { swapSound, garantie } = await import("./lib/bande.mjs"), film = path.join(ROOT, "renders", `${epDir}.mp4`);
    garantie(film); swapSound(film, wav, { rate: "256k" });
    console.log(`  → ${film} : son remplacé, image intacte`);
  } else console.log(wav);
}
else if (cmd === "voix") { await voix(); }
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
  // --out : a film to look at before it takes its place in renders/ (Merwan sees renders/)
  await compose(path.resolve(flag("--out", path.join(ROOT, "renders", `${epDir}${draft ? "-draft" : ""}.mp4`))));
}
else if (cmd === "cover" || cmd === "couverture") { await couverture(); }
else if (cmd === "posts" || cmd === "legendes") { posts(); }
else if (cmd === "coupe") { coupe(); }
else if (cmd === "tranches") {
  // where every slice of the take lands in the film (--auto : the bounds found in the take, as if only `dit` were written)
  if (has("--auto")) VX.tranches = VX.tranches.map(({ de, a, ...s }) => s);
  const A = animation(), T = tranchesPosees(A);
  console.log("\n  prise (s)        film (s)         dit");
  for (const s of T) console.log(`  ${s.de.toFixed(2).padStart(6)} → ${s.a.toFixed(2).padEnd(6)}  ${s.at.toFixed(2).padStart(6)} → ${(s.at + s.length).toFixed(2).padEnd(6)}  ${s.mot ? `« ${s.mot} » sur ${s.sur} · ` : ""}${s.dit ?? ""}${s.k !== 1 ? ` (×${s.k})` : ""}`);
  console.log("");
}
else if (cmd === "check") { await check(); }
else { console.error(`✗ commande inconnue : ${cmd}`); process.exit(1); }
