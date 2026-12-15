// Ce que contient la scène Three.js d'un film, et ce qui y bouge : avant de la passer à Blender.
//   node kit/blender/probe.mjs <dossier de l'épisode> [--every 1]
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "../../scripts/build.mjs";
import { launchChrome } from "../../scripts/lib/chrome.mjs";

const dir = path.resolve(process.argv[2]);
const every = Number(process.argv[process.argv.indexOf("--every") + 1]) || 1;
const { sched } = await build(dir, { quiet: true });
const T0 = Date.now();
const browser = await launchChrome(["--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required"]);
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920 });
  await page.evaluateOnNewDocument(() => { window.__timelines = {}; });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(pathToFileURL(path.join(dir, "index.html")).href, { waitUntil: "load", timeout: 600000 });
  if (errors.length) throw new Error(errors[0]);
  console.error("page chargée", ((Date.now()-T0)/1000).toFixed(1), "s");
  page.setDefaultTimeout(0);
  const out = await page.evaluate(({ duration, every }) => {
    const { stage } = window.SD;
    stage.composer.render = () => {};
    const objs = [];
    stage.scene.traverse((o) => objs.push(o));
    const count = (f) => { const m = {}; for (const o of objs) { const k = f(o); if (k != null) m[k] = (m[k] ?? 0) + 1; } return m; };
    const mats = new Set();
    for (const o of objs) for (const m of [o.material].flat()) if (m) mats.add(m);
    const summary = {
      objects: objs.length,
      types: count((o) => (o.isInstancedMesh ? "InstancedMesh" : o.type)),
      named: objs.filter((o) => o.name).length,
      materials: mats.size,
      matTypes: (() => { const m = {}; for (const x of mats) m[x.type] = (m[x.type] ?? 0) + 1; return m; })(),
      shaderNames: [...mats].filter((m) => m.isShaderMaterial).map((m) => m.name || "?").slice(0, 30),
      transparent: [...mats].filter((m) => m.transparent).length,
      tris: objs.reduce((s, o) => s + (o.isMesh && o.geometry ? ((o.geometry.index?.count ?? o.geometry.attributes.position?.count ?? 0) / 3) * (o.count ?? 1) : 0), 0),
      sampleNames: objs.filter((o) => o.name).slice(0, 60).map((o) => o.name),
    };
    // what changes over the film
    const sig = (o) => { const e = o.matrixWorld.elements; return e.map((x) => x.toFixed(3)).join(","); };
    const vis = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    const msig = (m) => [m.color?.getHexString(), m.emissive?.getHexString(), m.emissiveIntensity?.toFixed(3), m.opacity?.toFixed(3), m.visible].join("|");
    const usig = (m) => m.uniforms ? JSON.stringify(Object.fromEntries(Object.entries(m.uniforms).filter(([, u]) => typeof u.value === "number").map(([k, u]) => [k, +u.value.toFixed(3)]))) : "";
    const geo = (o) => o.geometry ? Object.values(o.geometry.attributes).map((a) => a.version).join(",") + "|" + (o.instanceMatrix?.version ?? "") + "|" + (o.count ?? "") : "";
    const prev = new Map();
    const ch = { matrix: new Set(), vis: new Set(), mat: new Set(), uni: new Set(), geo: new Set() };
    for (let t = 0; t < duration; t += every) {
      window.__timelines.main.time(t);
      stage.renderAt(t);
      stage.scene.updateMatrixWorld(true);
      for (const [i, o] of objs.entries()) {
        const s = [sig(o), vis(o), geo(o)];
        const p = prev.get(o);
        if (p) { if (p[0] !== s[0]) ch.matrix.add(i); if (p[1] !== s[1]) ch.vis.add(i); if (p[2] !== s[2]) ch.geo.add(i); }
        prev.set(o, s);
      }
      for (const m of mats) {
        const s = [msig(m), usig(m)];
        const p = prev.get(m);
        if (p) { if (p[0] !== s[0]) ch.mat.add(m); if (p[1] !== s[1]) ch.uni.add(m); }
        prev.set(m, s);
      }
    }
    const lights = objs.filter((o) => o.isLight).map((o) => `${o.type}:${o.name}:${o.color.getHexString()}:${o.intensity.toFixed(2)}`);
    return {
      summary,
      changes: { matrix: ch.matrix.size, vis: ch.vis.size, geo: ch.geo.size, mat: ch.mat.size, uniforms: ch.uni.size },
      geoChanging: [...ch.geo].slice(0, 20).map((i) => `${objs[i].type}:${objs[i].name}:${objs[i].parent?.name}`),
      uniChanging: [...ch.uni].slice(0, 20).map((m) => `${m.type}:${m.name}`),
      lights,
      sceneBits: { bg: stage.scene.background?.getHexString?.(), fog: stage.scene.fog?.density, envI: stage.scene.environmentIntensity },
    };
  }, { duration: sched.duration, every });
  console.log(JSON.stringify(out, null, 1));
} finally {
  await browser.close();
}
