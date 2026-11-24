// DOSSIER 051 — Le brise-glace : THE DRESSING of the field (banquise.js) — the life the Adélie depression has in
// reality, around the system, never on it, never in front of it. docs/recette-decorateur.md; journal
// docs/journal/051-habillage.md. X-ray glass and fine ink lines only; nothing here is the system, nothing is veille.
//
//   dressBanquise() → { group, update(S, time) }   (group: in the field's root — the world frame; it slides with
//                                                   the ice itself: +S.run·100 in z, like everything that is ice)
//   reads S.shell (the X-ray: everything follows it), run, apart, shok (the snow rides the trapped ship).
//
// THE TOUCHES, and why
//   · ICEBERGS on the horizon — tabular bergs calved from the coast stand in the pack of the Adélie depression
//     (the sea-ice study of the besetment names the calving stage). They give the wide shots a horizon with depth and
//     scale: you are far out, among things far bigger than both ships. NONE stands in the hook's frame (no room
//     there that would not crowd the trapped ship or the icebreaker): they ring the scene at 3 to 5 km.
//   · SPINDRIFT around the trapped ship — the easterly that is the culprit of the film lifts the snow off the
//     pack and drives it low across the floes: the wind is already blowing on the first frame, and the floes are
//     not the only thing moving (streaks, slow, kept low: never above the deck rail, never in front of the hull).
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { glass, asShell, lineMat, mergeGeometries } from "@kit/build3d.js";
import { makeMotes } from "@kit/atmo.js";
import { rng } from "@kit/rng.js";
import { SHOK, WIND } from "./plan.js";

const ORDER = 24;
const clamp01 = (x) => Math.min(1, Math.max(0, x));

/* ── icebergs: [x, z, length, width, height, turn°] in cm, ice frame (the trapped ship at z −120 000) ── */
// the hook's camera stands at ≈ (−5 000, 1 500, −130 000) looking +z (+x is screen LEFT): the trapped ship fills the
// left, the icebreaker sits ≈ 6° right of the axis, the frame's right edge ≈ 4° further — no room there that would
// not crowd the system. So no berg stands in the hook's (nor the comment's) frame: they ring the scene at 2.5 to
// 5 km, where the flank, the deck, the section and the stern shots find a horizon (−z, ±x, and +z wide of the hook).
const BERGS = [
  [120000, -520000, 70000, 30000, 5200, -6], //     ahead of the trapped ship (−z): the flank, the deck look there
  [-210000, -470000, 52000, 26000, 4600, 20],
  [40000, -330000, 30000, 16000, 4000, 40], //      a small one, nearer: the section and the stern look past the bow
  [380000, -120000, 90000, 36000, 5000, -14], //    to starboard: the bow in profile (seen from port) looks there
  [-420000, -60000, 80000, 34000, 4800, 64], //     to port: the deck and the quarter from starboard
  [-300000, 260000, 60000, 28000, 4400, -30], //    astern, wide of the hook's frame
  [330000, 330000, 75000, 32000, 5000, 12],
];

function bergShape(len, wid, rand) {
  // a tabular berg seen from above: a long slab with broken, notched sides (never a clean rectangle)
  const pts = [];
  const N = 22;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    // a squircle: flat long sides, rounded ends
    const k = 1 / Math.pow(Math.pow(Math.abs(c), 4) + Math.pow(Math.abs(s), 4), 0.25);
    const jag = 1 - 0.13 * rand() - (rand() < 0.2 ? 0.12 : 0);
    pts.push(new THREE.Vector2(c * k * len * 0.5 * jag, s * k * wid * 0.5 * jag));
  }
  return pts;
}

function makeBergs(rand) {
  const geos = [];
  const lines = [];
  for (const [x, z, len, wid, h, turn] of BERGS) {
    const outline = bergShape(len, wid, rand);
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(outline), { depth: h, bevelEnabled: false, curveSegments: 1 });
    g.rotateX(-Math.PI / 2); // the extrusion goes up: base at the waterline, flat top at h
    g.rotateY((turn * Math.PI) / 180);
    g.translate(x, 0, z);
    const n = g.toNonIndexed();
    const o = new THREE.BufferGeometry();
    o.setAttribute("position", n.getAttribute("position"));
    o.setAttribute("normal", n.getAttribute("normal"));
    geos.push(o);
    // only the top rim is drawn: the cliff's crest catching the light (the waterline melts into the pack's haze)
    const m = new THREE.Matrix4().makeRotationY((turn * Math.PI) / 180).setPosition(x, h, z);
    for (let i = 0; i < outline.length; i++) {
      const a = new THREE.Vector3(outline[i].x, 0, -outline[i].y).applyMatrix4(m);
      const b = new THREE.Vector3(outline[(i + 1) % outline.length].x, 0, -outline[(i + 1) % outline.length].y).applyMatrix4(m);
      lines.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }
  const shell = glass(BRAND.ink, { base: 0.004, rim: 0.32, power: 2.2, edge: 0.3, spec: 0.15, through: 0.12 });
  const mesh = new THREE.Mesh(mergeGeometries(geos), shell);
  mesh.frustumCulled = false;
  asShell([mesh], ORDER);
  const rim = lineMat(BRAND.ink, 1.8, { opacity: 0.55 });
  const crest = new LineSegments2(new LineSegmentsGeometry().setPositions(lines), rim);
  crest.frustumCulled = false;
  crest.renderOrder = ORDER + 1;
  return { mesh, crest, shell, rim };
}

/** Motes whose dot size follows the lens they are drawn through (the field does not hand us the pixel scale). */
function swarm(o, k) {
  const sw = makeMotes({ color: BRAND.ink, ...o });
  sw.uniforms.uColor.value.multiplyScalar(k);
  sw.points.renderOrder = ORDER + 3;
  sw.points.onBeforeRender = (r, s, cam) => {
    sw.uniforms.uScale.value = BRAND.H / (2 * Math.tan(((cam.fov ?? 28) * Math.PI) / 360));
  };
  return sw;
}

export function dressBanquise() {
  const group = new THREE.Group();
  group.name = "habillage";
  const rand = rng(51);

  const ice = new THREE.Group(); // the ice frame: slides by +run
  group.add(ice);
  const bergs = makeBergs(rand);
  ice.add(bergs.mesh, bergs.crest);

  // spindrift: a low sheet of driven snow around the trapped ship, mostly on its far side from the hook's camera
  // (the hook looks +z: the box reaches 70 m past the hull, 15 m before it), downwind toward −x
  const shokFrame = new THREE.Group();
  ice.add(shokFrame);
  const W = 420; // cm/s: a moderate drift, slow on screen at 100 m
  const snow = swarm(
    { count: 900, seed: 7, min: [-9000, 0, -1500], size: [16000, 260, 8500], psize: [20, 46], drift: [WIND.dir[0] * W, 6, WIND.dir[2] * W] },
    0.8,
  );
  shokFrame.add(snow.points);

  const swarms = [snow];
  return {
    group,
    update(S, time) {
      const a = clamp01(S.shell ?? 1);
      group.visible = a > 0.003;
      if (!group.visible) return;
      ice.position.z = (S.run ?? 0) * 100;
      bergs.shell.uniforms.uAmount.value = a;
      bergs.rim.opacity = 0.55 * a;
      shokFrame.position.set(SHOK.x, 0, -(S.apart ?? 1200) * 100);
      snow.uniforms.uAmount.value = a * clamp01(S.shok ?? 1);
      for (const sw of swarms) {
        sw.uniforms.uTime.value = time;
        sw.uniforms.uStreak.value = 0.5 / 30;
      }
    },
  };
}
