// Images Three.js d'un film, une par numéro d'image, en PNG : pour comparer avec Blender (planche avant / après).
//   node kit/blender/frames3.mjs <dossier de l'épisode> --at 1,150,300 --out <dossier> [--bare] [--fx]
//   --bare  la 3D seule (sans en-tête ni sous-titres) · --fx  seulement ce que Three.js garde au-dessus de Blender
//   (la page en copie doit exposer window.SD_FX, voir essais/pilote-blender-072/ep/src/main.js)
//   --mode decor|fx|hud  une couche (pilote 071, essais/pilote-blender-071/ep/src/main.js → layerMode) : le décor sans le
//          héros · la vapeur, les halos et les rayons X seuls sur noir · l'habillage seul (en-tête, sous-titres,
//          vignette) sur fond transparent
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "../../scripts/build.mjs";
import { launchChrome } from "../../scripts/lib/chrome.mjs";

const argv = process.argv.slice(2);
const flag = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const dir = path.resolve(argv[0]);
const out = path.resolve(flag("--out"));
const frames = String(flag("--at")).split(",").map(Number);
fs.mkdirSync(out, { recursive: true });
await build(dir, { quiet: true });
const browser = await launchChrome(["--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required"]);
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(0);
  await page.setViewport({ width: 1080, height: 1920 });
  const mode = flag("--mode");
  await page.evaluateOnNewDocument((fx, mode) => {
    window.__timelines = {};
    if (fx) window.__SD_FX = true;
    if (mode && mode !== "hud") window.__SD_MODE = mode;
  }, argv.includes("--fx"), mode);
  await page.goto(pathToFileURL(path.join(dir, "index.html")).href, { waitUntil: "load", timeout: 0 });
  await page.evaluate(() => document.fonts.ready);
  if (argv.includes("--bare")) await page.addStyleTag({ content: "#root > :not(#stage):not(#vignette):not(#plate) { display: none !important; }" });
  if (mode === "decor" || mode === "fx") await page.addStyleTag({ content: "#root > :not(#stage) { display: none !important; }" });
  // --nolabels : sans les étiquettes posées sur la 3D (elles visent la caméra Three.js, pas celle de Blender)
  if (argv.includes("--nolabels")) await page.addStyleTag({ content: ".co, svg polyline, svg circle { display: none !important; }" });
  if (mode === "hud") await page.addStyleTag({ content: "#stage, #plate { visibility: hidden !important; } html, body, #root { background: transparent !important; }" });
  for (const f of frames) {
    await page.evaluate(async (t) => {
      window.__timelines.main.time(t);
      window.SD.stage.renderAt(t);
      const v = document.getElementById("plate"); // the Blender plate under the canvas, when the page has one
      if (v) await new Promise((ok) => { v.addEventListener("seeked", ok, { once: true }); v.currentTime = t + 0.5 / 30; });
    }, f / 30);
    await page.screenshot({ path: path.join(out, `${String(f).padStart(4, "0")}.png`), clip: { x: 0, y: 0, width: 1080, height: 1920 }, omitBackground: mode === "hud" });
  }
} finally {
  await browser.close();
}
console.log(`  ${frames.length} images → ${out}`);
