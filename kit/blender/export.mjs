// LE PONT THREE.JS → BLENDER (pilote 072, 11/12/2026)
// La page du film (HyperFrames + Three.js) reste la source de tout : caméra, mouvements, états, lumières, coupes, calés
// sur la voix. Ce script la joue image par image (sans rien dessiner) et en tire de quoi faire le même film dans Blender :
//   scene.glb   le « plein » du film (tout ce qui est matière : bitume, voitures, mâts, armoire…), hiérarchie gardée,
//               chaque nœud nommé o<n>, chaque matière m<n> (la lentille d'un feu : lens<n>)
//   meta.json   la liste des nœuds, des matières (paramètres Three.js), des lumières, les coupes, l'état FIRST
//   anim.json   image par image : caméra (position, orientation, projection, mise au point), nœuds qui bougent (matrice
//               locale), visibilité, paramètres de matière qui changent, lumières, état du monde (D.W), gel / brume
// Ce qui n'est pas matière (néon, verre des rayons X, halos, traits, impulsions, anneaux du champ, trace) reste dessiné par
// Three.js, au-dessus de l'image de Blender (la page en copie : `SD_FX`), avec la même caméra.
//   node kit/blender/export.mjs <dossier de l'épisode> --out <dossier> [--from 0 --to N] [--no-glb]
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "../../scripts/build.mjs";
import { launchChrome } from "../../scripts/lib/chrome.mjs";

const argv = process.argv.slice(2);
const flag = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const dir = path.resolve(argv[0]);
const out = path.resolve(flag("--out", path.join(dir, "..", "bridge")));
fs.mkdirSync(out, { recursive: true });
const T0 = Date.now();
const { sched } = await build(dir, { quiet: true });
const FPS = 30;
const N = Math.round(sched.duration * FPS);
const from = Number(flag("--from", 0)), to = Math.min(N, Number(flag("--to", N)));

const browser = await launchChrome(["--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required"]);
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(0);
  await page.setViewport({ width: 1080, height: 1920 });
  await page.evaluateOnNewDocument(() => { window.__timelines = {}; });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => (m.type() === "warning" || m.type() === "error") && !/GLTFExporter/.test(m.text()) && console.error("  page:", m.text().slice(0, 200)));
  const glbFile = path.join(out, "scene.glb");
  let fd = null;
  await page.exposeFunction("sdChunk", (b64) => { fd ??= fs.openSync(glbFile, "w"); fs.writeSync(fd, Buffer.from(b64, "base64")); });
  await page.goto(pathToFileURL(path.join(dir, "index.html")).href, { waitUntil: "load", timeout: 0 });
  if (errors.length) throw new Error(errors[0]);
  console.log(`  page chargée : ${((Date.now() - T0) / 1000).toFixed(1)} s`);

  // ── 1. classer, nommer, exporter le plein ──
  const meta = await page.evaluate(async (noGlb) => {
    const { stage } = window.SD;
    const { THREE, GLTFExporter } = window.SD_EXPORT;
    stage.composer.render = () => {}; // rien à dessiner : on ne lit que le monde
    window.__timelines.main.time(0);
    stage.renderAt(0);
    const all = [];
    stage.scene.traverse((o) => all.push(o));
    const uni = (m, ...k) => m.uniforms && k.every((x) => x in m.uniforms);
    const classOf = (o) => {
      if (o.isScene) return "root";
      if (o.isLight || o.isCamera) return "light";
      if (o.isSprite || o.isPoints || o.isLine || o.isLineSegments2 || o.isLine2) return "fx";
      if (!o.isMesh) return "node";
      const m = [o.material].flat()[0];
      if (!m || m.isLineMaterial) return "fx";
      if (m.isShaderMaterial) return uni(m, "uC", "uOn") ? "lens" : uni(m, "uP", "uInk") && m.side === THREE.BackSide ? "sky" : "fx";
      if (m.blending !== THREE.NormalBlending) return "fx";
      if (m.isMeshBasicMaterial && m.transparent && !m.depthWrite) return "fx";
      return "solid";
    };
    const nodes = [], mats = new Map(), lights = [];
    const classes = {};
    all.forEach((o, i) => {
      o.userData.sdLabel = o.name;
      o.userData.sdClass = classOf(o);
      classes[o.userData.sdClass] = (classes[o.userData.sdClass] ?? 0) + 1;
    });
    // a solid under an FX object would be lost with it: counted
    let lost = 0;
    for (const o of all) if (o.userData.sdClass === "solid") for (let p = o.parent; p; p = p.parent) if (["fx", "sky", "light"].includes(p.userData.sdClass)) { lost++; break; }
    const kept = all.filter((o) => ["node", "solid", "lens"].includes(o.userData.sdClass));
    kept.forEach((o, i) => { o.name = `o${i}`; nodes.push(o); });
    all.filter((o) => o.isLight).forEach((o, i) => lights.push(o));
    // the materials: named, described; the lens swapped for a plain emissive one for the export
    const swaps = [];
    const hex = (c) => (c ? [c.r, c.g, c.b] : null);
    for (const o of nodes) {
      if (!o.isMesh) continue;
      const list = [o.material].flat();
      const repl = list.map((m) => {
        if (!mats.has(m)) {
          const k = mats.size;
          const lens = o.userData.sdClass === "lens";
          const d = {
            id: (lens ? "lens" : "m") + k, label: m.name, type: m.type, lens,
            key: m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey ? String(m.customProgramCacheKey()) : null,
            patched: !!m.onBeforeCompile && m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile,
            color: lens ? hex(m.uniforms.uC.value) : hex(m.color), emissive: hex(m.emissive), emissiveIntensity: m.emissiveIntensity,
            roughness: m.roughness, metalness: m.metalness, opacity: m.opacity, transparent: m.transparent, side: m.side,
            map: !!m.map, normalMap: !!m.normalMap, roughnessMap: !!m.roughnessMap, emissiveMap: !!m.emissiveMap,
            clearcoat: m.clearcoat, transmission: m.transmission, ior: m.ior, sheen: m.sheen, vertexColors: m.vertexColors,
            users: 0, groups: new Set(),
          };
          mats.set(m, { k, d, sub: lens ? new THREE.MeshStandardMaterial({ color: m.uniforms.uC.value, emissive: m.uniforms.uC.value }) : null });
        }
        const e = mats.get(m);
        e.d.users++;
        let top = o; while (top.parent && !top.parent.isScene) top = top.parent;
        e.d.groups.add(top.userData.sdLabel || top.name);
        return e;
      });
      swaps.push([o, o.material]);
      const subs = repl.map((e) => { const s = e.sub ?? e.d._orig ?? null; return s; });
      if (repl.some((e) => e.sub)) o.material = Array.isArray(o.material) ? repl.map((e, j) => e.sub ?? list[j]) : repl[0].sub;
    }
    for (const [m, e] of mats) { (e.sub ?? m).userData.sdName = e.d.id; e.prevName = m.name; (e.sub ?? m).name = e.d.id; }
    // detach what is not matter, export, put everything back
    const detached = [];
    for (const o of all) if (["fx", "sky", "light"].includes(o.userData.sdClass) && o.parent && !["fx", "sky", "light"].includes(o.parent.userData.sdClass)) detached.push([o, o.parent]);
    for (const [o] of detached) o.parent.remove(o);
    let glbBytes = 0;
    if (!noGlb) {
      const glb = await new GLTFExporter().parseAsync(stage.scene, { binary: true, onlyVisible: false, maxTextureSize: 2048 });
      glbBytes = glb.byteLength;
      const u8 = new Uint8Array(glb);
      for (let i = 0; i < u8.length; i += 6 << 20) {
        let s = "";
        const part = u8.subarray(i, i + (6 << 20));
        for (let j = 0; j < part.length; j += 0x8000) s += String.fromCharCode.apply(null, part.subarray(j, j + 0x8000));
        await window.sdChunk(btoa(s));
      }
    }
    for (const [o, p] of detached) p.add(o);
    for (const [o, m] of swaps) o.material = m;
    for (const [m, e] of mats) m.name = e.prevName;
    window.SD_BRIDGE = { nodes, lights, mats: [...mats].map(([m, e]) => [m, e.d]) };
    return {
      classes, lost, glbBytes,
      nodes: nodes.map((o) => ({ id: o.name, label: o.userData.sdLabel, cls: o.userData.sdClass, mesh: !!o.isMesh, parent: o.parent?.isScene ? null : o.parent?.name })),
      materials: [...mats.values()].map((e) => ({ ...e.d, groups: [...e.d.groups] })),
      lights: lights.map((l, i) => ({ id: `L${i}`, type: l.type, label: l.name, castShadow: l.castShadow, parent: l.parent?.userData.sdLabel })),
      cuts: window.SD_CUTS,
      first: Object.fromEntries(Object.entries(window.SD.W).filter(([, v]) => typeof v === "number")),
    };
  }, argv.includes("--no-glb"));
  if (fd != null) fs.closeSync(fd);
  console.log(`  classes : ${JSON.stringify(meta.classes)} · solides perdus sous un FX : ${meta.lost} · glb ${(meta.glbBytes / 1e6).toFixed(1)} Mo · ${((Date.now() - T0) / 1000).toFixed(1)} s`);

  // ── 2. image par image ──
  const keys = Object.keys(meta.first);
  const anim = { fps: FPS, frames: N, from, to, keys, cam: [], state: [], lights: [], look: [], mtx: [], vis: [], mat: [] };
  for (let f0 = from; f0 < to; f0 += 60) {
    const part = await page.evaluate(({ f0, f1, keys }) => {
      const { stage, W } = window.SD;
      const { THREE } = window.SD_EXPORT;
      const B = window.SD_BRIDGE;
      const prev = (B.prev ??= { mtx: new Map(), vis: new Map(), mat: new Map() });
      const r6 = (x) => Math.round(x * 1e5) / 1e5;
      const v = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), d = new THREE.Vector3();
      const res = { cam: [], state: [], lights: [], look: [], mtx: [], vis: [], mat: [] };
      const DEG = Math.PI / 180;
      for (let f = f0; f < f1; f++) {
        const t = f / 30;
        window.__timelines.main.time(t);
        stage.renderAt(t);
        stage.scene.updateMatrixWorld(true);
        // camera
        const c = stage.camera, e = c.projectionMatrix.elements;
        c.matrixWorld.decompose(v, q, s);
        const p = stage.pose ? { ...stage.cam, ...stage.pose } : stage.cam;
        let F = p.d * (p.focus || 1);
        if (p.focus === 0) { c.getWorldDirection(d); F = d.dot(s.set(stage.focus.x, stage.focus.y, stage.focus.z).sub(v)); }
        res.cam.push([v.x, v.y, v.z, q.x, q.y, q.z, q.w, e[0], e[5], e[8], e[9], c.near, F, p.dof ?? 0, p.fov].map(r6));
        res.state.push(keys.map((k) => r6(W[k] ?? 0)));
        res.look.push([stage.grade.gelAmount, stage.grade.gel.r, stage.grade.gel.g, stage.grade.gel.b, stage.scene.background.r, stage.scene.background.g, stage.scene.background.b, stage.scene.fog?.density ?? 0, stage.renderer.toneMappingExposure].map(r6));
        // lights, dense
        res.lights.push(B.lights.map((l) => {
          l.getWorldPosition(v);
          let vis = true; for (let o = l; o; o = o.parent) if (!o.visible) vis = false;
          if (l.target) { l.target.getWorldPosition(d); d.sub(v).normalize(); } else d.set(0, 0, 0);
          return [v.x, v.y, v.z, d.x, d.y, d.z, l.color.r, l.color.g, l.color.b, vis ? l.intensity : 0, l.distance ?? 0, l.angle ?? 0, l.penumbra ?? 0, l.decay ?? 0].map(r6);
        }));
        // nodes: local matrices that change, effective visibility of meshes
        B.nodes.forEach((o, i) => {
          const m = o.matrix.elements;
          const sig = [m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10], m[12], m[13], m[14]].map(r6);
          const old = prev.mtx.get(i);
          if (!old || sig.some((x, j) => x !== old[j])) { if (old || f > 0) res.mtx.push([f, i, ...sig]); prev.mtx.set(i, sig); }
          if (o.isMesh) {
            let vis = true; for (let p = o; p; p = p.parent) if (!p.visible) { vis = false; break; }
            const mv = [o.material].flat().some((m) => m.visible);
            vis = vis && mv;
            if (prev.vis.get(i) !== vis) { res.vis.push([f, i, vis ? 1 : 0]); prev.vis.set(i, vis); }
          }
        });
        // materials: what a frame changes
        B.mats.forEach(([m, dsc], i) => {
          const sig = dsc.lens
            ? [m.uniforms.uC.value.r, m.uniforms.uC.value.g, m.uniforms.uC.value.b, m.uniforms.uOn.value, 0, 0, 1, 1]
            : [m.color?.r ?? 1, m.color?.g ?? 1, m.color?.b ?? 1, (m.emissive?.r ?? 0) * (m.emissiveIntensity ?? 1), (m.emissive?.g ?? 0) * (m.emissiveIntensity ?? 1), (m.emissive?.b ?? 0) * (m.emissiveIntensity ?? 1), m.opacity, m.visible ? 1 : 0];
          const r = sig.map(r6);
          const old = prev.mat.get(i);
          if (!old || r.some((x, j) => x !== old[j])) { res.mat.push([f, i, ...r]); prev.mat.set(i, r); }
        });
      }
      return res;
    }, { f0, f1: Math.min(to, f0 + 60), keys });
    for (const k of Object.keys(part)) anim[k].push(...part[k]);
    process.stdout.write(`\r  images ${Math.min(to, f0 + 60)} / ${to} · ${((Date.now() - T0) / 1000).toFixed(0)} s`);
  }
  console.log(`\n  nœuds ${meta.nodes.length} · matières ${meta.materials.length} · lumières ${meta.lights.length} · coupes ${meta.cuts.length} · changements : matrices ${anim.mtx.length}, visibilité ${anim.vis.length}, matières ${anim.mat.length}`);
  fs.writeFileSync(path.join(out, "meta.json"), JSON.stringify({ ...meta, fps: FPS, frames: N, duration: sched.duration }));
  fs.writeFileSync(path.join(out, "anim.json"), JSON.stringify(anim));
  console.log(`  → ${out} · ${((Date.now() - T0) / 1000).toFixed(0)} s`);
} finally {
  await browser.close();
}
