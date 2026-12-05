// DOSSIER 063 — Distributeur : THE CASSETTE (the system, solid) and THE NOTE.
// Brief: docs/063-decors.md § cassette.js. Journal: docs/journal/063-cassette.md. plan.js: CASSETTE, STACK, NOTE, CTRL, TANK.
// Cassette frame: origin at its centre; +z the dispensing end, −z the back (control box, reservoir); notes upright in x-y.
// A reconstitution: no maker's cassette, no brand (docs/faits/063-*.md, « À ne pas dire »).
//
//          lid (hinged at the back) ─────────────────────────────┐
//     handle ┐  ┌ reservoir (across x) ─ nozzle ↘ (ink jet)        │
//            ╞══╡ control box ┃▌pressure plate ║║║║║║ the bundle ║║║║║║ ▕ mouth (+z, the dispensing end)
//            └──────────── window on the −x flank (the tranche of the bundle seen through it) ───────┘
//
// Three greys: the shell and the control box dark, the lid's ribs, corners, rails, plate, straps mid, the reservoir
// mid-light; the PAPER (ink colour) the lightest — the bundle is the hero. Veille: the box's edge-light, the ink.
//
//   buildCassette({ lite = false } = {}) → { root, parts, A, update(p, time, px) }
//     lite    the three other cassettes of the safe: same look, no exploded view, no lit parts (cheap)
//     parts   shell, lid, stack, ctrl, tank (each its own materials)
//     A       anchors: front · back · stack (the bundle's centre) · ctrl · tank · jet (the reservoir's nozzle) · top
//     p = { bench, explode, core, watch, sense, glitch, drip, jet, ink, litCase, litBills, litCtrl, litInk }
//       bench    1 on the bench (nothing of the station around), 0 in the safe
//       explode  0 assembled → 1 apart: the −x flank (the window's) falls flat, the lid lifts, the bundle slides out +z
//                and fans, the control box and the reservoir go up behind — ONE vertical column (VIEW.exploded)
//       core     the reservoir isolated: everything else to ghost (glass, contours) (0–1)
//       watch    the control box's veille edge-light, a slow breath (0–1) — « il veille »
//       sense    the control box detects the attack: its light jumps bright veille, a short ring of light (0–1)
//       glitch   the accident: the box crackles (a fast, small shiver of its light, never a flicker of the frame) (0–1)
//       drip     the accident: a drop of ink beads on the first note's tranche at the back, then runs down it (0–1)
//       jet      the reservoir lets go: it squeezes, its sight window empties, ink sprays from the nozzle over the
//                bundle (0–1; the spray is gone by 1)
//       ink      the ink front through the bundle, note after note, back (−z) → front (+z): 0 none · 1 the last note
//                marked. Each note turns at the front's passage (its edge first, then its face), never a smooth fog
//       litCase, litBills, litCtrl, litInk   the part the voice names glows faintly veille (0–1)
//
//   makeNote({ torn = false } = {}) → { root, A, update(p, time, px) }
//     one banknote, loose (14 × 7.4, its face +z, its long side x): the change on the counter, the stained one, the
//     hero of the principe on the bench, the torn one of the chute. Generic: no real design, no figure, no flag.
//     torn    the note torn by accident (a ragged corner missing, a tear) — never stained
//     A       anchors: centre · corner (where the stain starts: the −x −y corner) · cut (the centre of the section)
//     p = { stain, section, seal, lit }
//       stain    the ink spreading from the corner along both edges: 0 clean · 1 ≈ 20 % of its face covered (computed:
//                field min(px, py) + 0.25·|p| < 2.66 cm), a ragged front, the ink denser at the edge — drawn veille
//       section  the principe's cut (a maquette ×200 thick), taken IN THE STAINED CORNER (x −7 → −2.8, y −3.7 → −0.5):
//                the paper swells into a glass slab, its cotton fibres in crossed layers, the ink caught between them
//       seal     a ring of light round the note, veille, like an evidence seal (« il peut servir de preuve ») (0–1)
//       lit      the note glows faintly (named) (0–1)
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { solid, glow, glass, asShell, edgesOf, makePart, addMesh, setPartOpacity, setGlow, lineMat, box, cyl, plate, lathe } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { CASSETTE, STACK, NOTE, CTRL, TANK } from "./plan.js";

const VEILLE = new THREE.Color(BRAND.veille);
const PAPER = new THREE.Color(BRAND.ink);
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ramp = (x, a, b) => clamp01((x - a) / (b - a));
const smooth = (u) => u * u * (3 - 2 * u);
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const settle = (u) => ease(u) + Math.sin(Math.PI * u) ** 2 * 0.05 * (u > 0.5 ? 1 : 0.25);
const sk = (k, a, b) => settle(ramp(k, a, b));
const lerp = (a, b, t) => a + (b - a) * t;
const at = (parent, x, y, z) => {
  const o = new THREE.Object3D();
  o.position.set(x, y, z);
  parent.add(o);
  return o;
};
/** Track a hand-made material the way the kit's are (setPartOpacity reads `base`). */
const tracked = (mat) => {
  mat.userData = { ...mat.userData, base: mat.opacity ?? 1, transparent: mat.transparent, depthWrite: mat.depthWrite, finish: false };
  return mat;
};
const roundRect = (x0, y0, x1, y1, r) => {
  const s = new THREE.Shape();
  s.moveTo(x0 + r, y0);
  s.lineTo(x1 - r, y0);
  s.quadraticCurveTo(x1, y0, x1, y0 + r);
  s.lineTo(x1, y1 - r);
  s.quadraticCurveTo(x1, y1, x1 - r, y1);
  s.lineTo(x0 + r, y1);
  s.quadraticCurveTo(x0, y1, x0, y1 - r);
  s.lineTo(x0, y0 + r);
  s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return s;
};
const rectWithHole = (outer, hole) => {
  const s = new THREE.Shape([new THREE.Vector2(outer[0], outer[1]), new THREE.Vector2(outer[2], outer[1]), new THREE.Vector2(outer[2], outer[3]), new THREE.Vector2(outer[0], outer[3])]);
  const h = roundRect(...hole);
  s.holes.push(new THREE.Path(h.getPoints(6).reverse()));
  return s;
};

// the GLSL both shaders share: a value noise (seeded by position: frame-stable)
const NOISE = /* glsl */ `
  float csH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float csN(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(csH(i), csH(i + vec2(1.0, 0.0)), f.x), mix(csH(i + vec2(0.0, 1.0)), csH(i + vec2(1.0, 1.0)), f.x), f.y);
  }`;

const HW = (NOTE.w / 2).toFixed(3);
const HH = (NOTE.h / 2).toFixed(3);

/** The bundle's paper: each instance has its ink progress (aInk 0 → 1): the ink wins from its edges inward. */
function stackMaterial(U) {
  const mat = tracked(new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.82, metalness: 0 }));
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, U);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aInk; attribute float aTone; varying float vInk; varying float vTone; varying float vHead; varying vec3 vLoc;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLoc = position; vInk = aInk; vTone = aTone; vHead = sin(3.14159265 * clamp(aInk, 0.0, 1.0));");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform vec3 uVeille; uniform float uLit; varying float vInk; varying float vTone; varying float vHead; varying vec3 vLoc;\n${NOISE}`)
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        float csE = min(${HW} - abs(vLoc.x), ${HH} - abs(vLoc.y));
        float csOn = step(0.001, vInk);
        float csJag = ((csN(vLoc.xy * 1.3 + vTone * 37.0) - 0.5) * 1.0 + (csN(vLoc.xy * 3.9 + 3.1) - 0.5) * 0.4) * (1.0 - smoothstep(0.8, 1.0, vInk));
        float csD = csE - (vInk * 4.6 - 0.3 + csJag * csOn);
        float csAA = fwidth(csD) + 1e-3;
        float csM = (1.0 - smoothstep(-csAA, csAA, csD)) * csOn;
        float csRim = (1.0 - smoothstep(0.0, 0.16 + csAA, abs(csD))) * csOn * (1.0 - step(0.999, vInk));
        vec3 csInk = mix(uVeille * 0.95, uVeille * 0.4, smoothstep(0.0, 1.8, -csD));
        diffuseColor.rgb = mix(diffuseColor.rgb * vTone, csInk, csM);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uVeille * (csM * (0.1 + 0.5 * vHead) + csRim * (0.2 + 0.9 * vHead) + 0.16 * uLit);",
      );
  };
  mat.customProgramCacheKey = () => "cs-stack";
  return mat;
}

/* ─────────────────────────────────────────────────────────── the cassette */

const T = CASSETTE.shell; //                0.8, the sheet's thickness
const HX = CASSETTE.w / 2; //               10
const HY = CASSETTE.h / 2; //               8
const HZ = CASSETTE.l / 2; //               22
const IN = HY - T; //                       7.2, the inside's top (the lid's underside) and −IN the floor's top
const NOTE_Y = -IN + 0.3 + NOTE.h / 2; //   the notes stand on two runners
const N = STACK.count;
const SZ = (STACK.z0 + STACK.z1) / 2; //    the bundle's centre along z
const PITCH0 = (STACK.z1 - STACK.z0) / (N - 1);
const PITCH1 = 0.72; //                     fanned out
const FRONT_K = 4; //                       how many notes the ink front spans
const WIN = [-15, -6.4, 19.5, 5.0]; //      the control window on the −x flank (z0, y0, z1, y1)
const MOUTH = [-6, -6.4, 6, -0.4]; //       the dispensing mouth in the +z end (x0, y0, x1, y1)
// the exploded view: where each part goes (cassette frame, cm)
// a column: the tub, the lid (up and forward, clear of what rises behind it), the box, the reservoir on top
const EXPL = { lid: [12, 10], stack: 12, ctrl: [30, -6], tank: [44, -2] };

export function buildCassette({ lite = false } = {}) {
  const root = new THREE.Group();
  const R = rng(lite ? 71 : 63);
  // sheet steel, painted: rough, little metal — a flat lid that mirrors the studio turns into a sheet of glare
  const dark = solid(0x4a5258, { rough: 0.72, metal: 0.12 });
  const mid = solid(0x7b8389, { rough: 0.62, metal: 0.18 });
  const lidDark = solid(0x444c52, { rough: 0.78, metal: 0.1 });
  const lidMid = solid(0x5e656b, { rough: 0.66, metal: 0.15 });
  const flankDark = solid(0x4a5258, { rough: 0.72, metal: 0.12 });
  const flankMid = solid(0x7b8389, { rough: 0.62, metal: 0.18 });
  for (const m of [dark, lidDark, lidMid, flankDark]) m.userData.finish = false; // the grain on a big flat sheet reads as dirt

  /* the shell: floor, +x wall, ends, corners, rails, handle (the −x flank is its own pivot, below) */
  const shell = makePart("shell");
  root.add(shell);
  addMesh(shell, box(CASSETTE.w - 2 * T, T, CASSETTE.l, 0.12), dark, { pos: [0, -HY + T / 2, 0] });
  addMesh(shell, box(T, CASSETTE.h - T, CASSETTE.l, 0.12), dark, { pos: [HX - T / 2, -T / 2, 0] });
  addMesh(shell, plate(rectWithHole([-HX + T, -IN, HX - T, IN], [...MOUTH, 0.9]), T, { bevel: 0.1 }), dark, { pos: [0, 0, HZ - T] });
  addMesh(shell, box(CASSETTE.w - 2 * T, 2 * IN, T, 0.12), dark, { pos: [0, 0, -HZ + T / 2] });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) addMesh(shell, box(1.3, CASSETTE.h - 0.2, 1.3, 0.2), mid, { pos: [sx * (HX - 0.15), -0.1, sz * (HZ - 0.15)] });
  addMesh(shell, box(0.7, 1.0, CASSETTE.l - 4, 0.2), mid, { pos: [HX + 0.35, 6.1, 0] });
  addMesh(shell, box(0.7, 0.8, CASSETTE.l - 4, 0.2), mid, { pos: [HX + 0.35, -5.4, 0] });
  for (const sx of [-4, 4]) addMesh(shell, box(0.8, 0.3, 34, 0.08), mid, { pos: [sx, -IN + 0.15, SZ] }); // the runners
  // the mouth's lip: a lighter frame round the dispensing opening
  addMesh(shell, plate(rectWithHole([MOUTH[0] - 0.9, MOUTH[1] - 0.6, MOUTH[2] + 0.9, MOUTH[3] + 0.9], [...MOUTH, 0.9]), 0.35, { bevel: 0.08 }), mid, { pos: [0, 0, HZ] });
  // the handle at the back
  for (const sx of [-5, 5]) addMesh(shell, box(1.0, 1.0, 2.4, 0.2), mid, { pos: [sx, 2, -HZ - 1.2] });
  addMesh(shell, cyl(0.55, 11, 0.1, 24), mid, { pos: [0, 2, -HZ - 2.4], rot: [0, 0, Math.PI / 2] });

  // the −x flank, hinged on its bottom edge: it falls flat outward (toward the camera) in the exploded view
  const flankPivot = new THREE.Group();
  flankPivot.position.set(-HX, -HY, 0);
  root.add(flankPivot);
  const flank = makePart("flank");
  flankPivot.add(flank);
  const ROT = [0, -Math.PI / 2, 0]; // the plate's (x, y) = the cassette's (z, y); its thickness goes toward −x
  addMesh(flank, plate(rectWithHole([-HZ, -HY, HZ, IN], [...WIN, 0.8]), T, { bevel: 0.1 }), flankDark, { pos: [T, HY, 0], rot: ROT });
  addMesh(flank, plate(rectWithHole([WIN[0] - 0.8, WIN[1] - 0.8, WIN[2] + 0.8, WIN[3] + 0.8], [...WIN, 0.8]), 0.3, { bevel: 0.08 }), flankMid, { pos: [0, HY, 0], rot: ROT });
  addMesh(flank, box(0.7, 1.0, CASSETTE.l - 4, 0.2), flankMid, { pos: [-0.35, HY + 6.1, 0] });
  for (const m of flank.userData.part.mats) shell.userData.part.mats.add(m); // fading the shell fades its flank

  /* the lid, hinged at the back (its carrier sits on the hinge) */
  const lidC = new THREE.Group();
  lidC.position.set(0, HY, -HZ);
  root.add(lidC);
  const lid = makePart("lid");
  lidC.add(lid);
  addMesh(lid, box(CASSETTE.w, T, CASSETTE.l, 0.15), lidDark, { pos: [0, -T / 2, HZ] });
  for (const sx of [-5, 5]) addMesh(lid, box(1.2, 0.45, CASSETTE.l - 6, 0.15), lidMid, { pos: [sx, 0.22, HZ + 1] });
  addMesh(lid, cyl(0.55, CASSETTE.w - 3, 0.1, 24), lidMid, { pos: [0, 0, 0], rot: [0, 0, Math.PI / 2] });
  addMesh(lid, box(5, 0.9, 0.7, 0.15), lidMid, { pos: [0, -0.5, CASSETTE.l + 0.3] });

  /* the bundle: N notes upright, a pressure plate and its two springs behind */
  const stackC = new THREE.Group();
  root.add(stackC);
  const stack = makePart("stack");
  stackC.add(stack);
  const stackU = { uVeille: { value: VEILLE }, uLit: { value: 0 } };
  const noteGeo = new THREE.BoxGeometry(NOTE.w, NOTE.h, 1);
  const aInk = new THREE.InstancedBufferAttribute(new Float32Array(N), 1);
  aInk.setUsage(THREE.DynamicDrawUsage);
  const aTone = new THREE.InstancedBufferAttribute(new Float32Array(N), 1);
  for (let i = 0; i < N; i++) aTone.array[i] = 0.86 + 0.14 * R(); // the tranche reads as paper: each sheet its own value
  noteGeo.setAttribute("aInk", aInk);
  noteGeo.setAttribute("aTone", aTone);
  const stackMat = stackMaterial(stackU);
  const notes = new THREE.InstancedMesh(noteGeo, stackMat, N);
  notes.castShadow = true;
  notes.receiveShadow = true;
  notes.frustumCulled = false;
  stack.add(notes);
  stack.userData.part.mats.add(stackMat);
  stack.userData.part.meshes.push(notes);
  const PLATE_Z = STACK.z0 - 0.75;
  addMesh(stack, box(15.4, 8.4, 0.6, 0.2), mid, { pos: [0, NOTE_Y + 0.2, PLATE_Z] });
  {
    const back = CTRL.at[2] + CTRL.size[2] / 2;
    const pts = [];
    for (let k = 0; k <= 96; k++) {
      const a = (k / 96) * 5 * 2 * Math.PI;
      pts.push(new THREE.Vector3(0.75 * Math.cos(a), 0.75 * Math.sin(a), lerp(back, PLATE_Z - 0.3, k / 96)));
    }
    const coil = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 192, 0.13, 6);
    for (const sx of [-4.5, 4.5]) addMesh(stack, coil, mid, { pos: [sx, NOTE_Y - 0.4, 0], edges: false });
  }

  /* the control box: dark and smooth, edged veille, a lens; a flat cable to the reservoir */
  const ctrlC = new THREE.Group();
  ctrlC.position.set(...CTRL.at);
  root.add(ctrlC);
  const ctrl = makePart("ctrl");
  ctrlC.add(ctrl);
  const [CW, CH, CD] = CTRL.size;
  const ctrlMat = solid(0x30363c, { rough: 0.42, metal: 0.2, coat: 0.22, coatRough: 0.45 });
  const ctrlGeo = box(CW, CH, CD, 0.6);
  addMesh(ctrl, ctrlGeo, ctrlMat, { edges: false });
  const edge = edgesOf(ctrlGeo, { color: VEILLE, width: 2.6, opacity: 1 });
  edge.material.userData.finish = false;
  ctrl.add(edge);
  ctrl.userData.part.mats.add(edge.material);
  addMesh(ctrl, box(CW + 0.4, 0.7, CD + 0.4, 0.15), mid, { pos: [0, -CH / 2 + 0.35, 0] });
  addMesh(ctrl, cyl(0.85, 0.35, 0.08, 32), mid, { pos: [-CW / 2 - 0.1, 2.2, 0], rot: [0, 0, Math.PI / 2], edgeOpacity: 0.5 });
  const lensMat = glow(BRAND.veille, 1.2);
  addMesh(ctrl, new THREE.CircleGeometry(0.5, 32), lensMat, { pos: [-CW / 2 - 0.3, 2.2, 0], rot: [0, -Math.PI / 2, 0], edges: false });
  const cableMat = solid(0x2c3136, { rough: 0.6, metal: 0.1 });
  const cable = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 1).translate(0, 0, 0.5), cableMat);
  root.add(cable);
  ctrl.userData.part.mats.add(cableMat);

  /* the reservoir: a capsule across x, crimped caps, a sight window of ink, two straps, its nozzle toward the bundle */
  const tankC = new THREE.Group();
  tankC.position.set(...TANK.at);
  root.add(tankC);
  const tank = makePart("tank");
  tankC.add(tank);
  const capsule = new THREE.Group(); // its axis is the lathe's y, turned onto x
  capsule.rotation.z = Math.PI / 2;
  tank.add(capsule);
  const tr = TANK.r;
  const hl = TANK.l / 2;
  const bodyMat = solid(0x9ba2a7, { rough: 0.5, metal: 0.3 });
  const capMat = solid(0x6b7278, { rough: 0.55, metal: 0.25 });
  const strapMat = solid(0x3a4147, { rough: 0.5, metal: 0.3 });
  const profile = [[0, -hl], [tr * 0.55, -hl], [tr * 0.9, -hl + 0.45], [tr * 1.04, -hl + 0.9], [tr * 1.04, -hl + 1.7], [tr * 0.92, -hl + 1.9], [tr, -hl + 2.1], [tr, hl - 2.1], [tr * 0.92, hl - 1.9], [tr * 1.04, hl - 1.7], [tr * 1.04, hl - 0.9], [tr * 0.9, hl - 0.45], [tr * 0.55, hl], [0, hl]];
  capsule.add(addMesh(tank, lathe(profile, 64, { bevel: 0.08 }), bodyMat, { edgeOpacity: 0.55 }));
  for (const y of [-hl + 1.3, hl - 1.3]) {
    const m = addMesh(tank, new THREE.TorusGeometry(tr * 1.05, 0.2, 10, 48), capMat, { rot: [Math.PI / 2, 0, 0], edges: false });
    m.position.y = y;
    capsule.add(m);
  }
  for (const y of [-3.6, 3.6]) {
    const m = addMesh(tank, new THREE.TorusGeometry(tr + 0.22, 0.24, 8, 48), strapMat, { rot: [Math.PI / 2, 0, 0], edges: false });
    m.position.y = y;
    capsule.add(m);
  }
  // the sight window: a dark slot along the body, the ink in it veille (it empties as the reservoir lets go)
  const SIGHT = Math.atan2(0.62, 0.78);
  const slot = addMesh(tank, box(1.05, 6.4, 0.2, 0.08), strapMat, { edges: false });
  slot.position.set(tr * 0.97 * Math.sin(SIGHT), 0, tr * 0.97 * Math.cos(SIGHT));
  slot.rotation.y = SIGHT;
  capsule.add(slot);
  const sightMat = glow(BRAND.veille, 1.4);
  const sight = addMesh(tank, new THREE.BoxGeometry(0.6, 5.8, 0.12), sightMat, { edges: false });
  sight.position.set((tr + 0.06) * Math.sin(SIGHT), 0, (tr + 0.06) * Math.cos(SIGHT));
  sight.rotation.y = SIGHT;
  capsule.add(sight);
  // the nozzle: down and toward +z, over the bundle's back
  const NZ = -25 * (Math.PI / 180);
  const nozzle = addMesh(tank, cyl(0.42, 1.4, 0.08, 24), capMat, { edgeOpacity: 0.5 });
  nozzle.position.set(0, -tr - 0.7 * Math.cos(NZ), -0.7 * Math.sin(NZ));
  nozzle.rotation.x = NZ;
  const TIP = new THREE.Vector3(0, -tr - 1.4 * Math.cos(NZ), -1.4 * Math.sin(NZ));
  const tipMat = glow(BRAND.veille, 1.0);
  addMesh(tank, new THREE.SphereGeometry(0.28, 16, 10), tipMat, { pos: [TIP.x, TIP.y, TIP.z], edges: false });

  /* the spray (hero only): droplets over the bundle's top, toward +z */
  const sprayN = lite ? 0 : 44;
  const spray = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), glow(BRAND.veille, 2.4, { additive: true }), Math.max(1, sprayN));
  spray.frustumCulled = false;
  spray.visible = false;
  tankC.add(spray);
  const drops = [];
  for (let i = 0; i < sprayN; i++) {
    const dir = new THREE.Vector3((R() - 0.5) * 0.9, 0.06 - 0.16 * R(), 1).normalize(); // it skims the bundle's top edge
    drops.push({ dir, L: 6 + 16 * R(), delay: 0.03 + 0.45 * R(), q: new THREE.Quaternion().setFromUnitVectors(Y, dir), w: 0.16 + 0.12 * R() });
  }

  /* the drop of the accident, on the first note's tranche (hero only) */
  const dripMat = solid(BRAND.veille, { rough: 0.15 });
  dripMat.emissive = VEILLE.clone().multiplyScalar(0.45);
  const drip = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), dripMat);
  drip.visible = false;
  stackC.add(drip);
  const trail = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1, 10).translate(0, -0.5, 0), dripMat);
  trail.visible = false;
  stackC.add(trail);

  /* the sense ring and the glitch's spark (hero only) */
  const ringMat = glow(BRAND.veille, 2.0, { additive: true });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 72), ringMat);
  ring.rotation.y = -0.75;
  ring.visible = false;
  ctrlC.add(ring);
  const sparkMat = glow(BRAND.veille, 2.0, { additive: true });
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), sparkMat);
  spark.position.set(-CW / 2 + 0.4, CH / 2 - 0.3, CD / 2 - 0.3);
  spark.visible = false;
  ctrlC.add(spark);

  /* the ghosts (core): glass boxes and fine contours in place of every part but the reservoir (hero only) */
  const ghostMat = glass(BRAND.ink, { base: 0, rim: 0.22, power: 3, edge: 0.45, through: 0.25 });
  const ghosts = [];
  const ghostLines = [];
  const ghostOf = (parent, geo, pos) => {
    const m = new THREE.Mesh(geo, ghostMat);
    m.position.set(...pos);
    m.visible = false;
    const l = edgesOf(geo, { color: BRAND.ink, width: 1.8, opacity: 0 });
    m.add(l);
    parent.add(m);
    ghosts.push(m);
    ghostLines.push(l.material);
  };
  if (!lite) {
    ghostOf(root, box(CASSETTE.w - 2 * T, T, CASSETTE.l, 0.1), [0, -HY + T / 2, 0]);
    ghostOf(root, box(T, CASSETTE.h - T, CASSETTE.l, 0.1), [HX - T / 2, -T / 2, 0]);
    ghostOf(root, box(CASSETTE.w - 2 * T, 2 * IN, T, 0.1), [0, 0, HZ - T / 2]);
    ghostOf(root, box(CASSETTE.w - 2 * T, 2 * IN, T, 0.1), [0, 0, -HZ + T / 2]);
    ghostOf(flankPivot, box(T, CASSETTE.h - T, CASSETTE.l, 0.1), [T / 2, (CASSETTE.h - T) / 2, 0]);
    ghostOf(lidC, box(CASSETTE.w, T, CASSETTE.l, 0.1), [0, -T / 2, HZ]);
    ghostOf(stackC, box(NOTE.w, NOTE.h, STACK.z1 - STACK.z0 + 0.6, 0.1), [0, NOTE_Y, SZ]);
    ghostOf(ctrlC, box(CW, CH, CD, 0.4), [0, 0, 0]);
    asShell(ghosts, 20);
  }

  const parts = { shell, lid, stack, ctrl, tank };
  const A = {
    front: at(root, 0, 0, HZ),
    back: at(root, 0, 0, -HZ),
    stack: at(stackC, 0, NOTE_Y, SZ),
    ctrl: at(ctrlC, 0, 0, 0),
    tank: at(tankC, 0, 0, 0),
    jet: at(tankC, TIP.x, TIP.y, TIP.z),
    top: at(lidC, 0, 0.45, HZ),
  };

  // scratch (update allocates nothing)
  const m4 = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  const a3 = new THREE.Vector3();
  const b3 = new THREE.Vector3();
  let lastFan = -1;
  let lastJet = -1;
  const layNotes = (k) => {
    const pitch = lerp(PITCH0, PITCH1, k);
    const thick = lerp(PITCH0 * 0.8, 0.3, k);
    const z0 = SZ - ((N - 1) / 2) * pitch;
    const bottom = NOTE_Y - NOTE.h / 2;
    for (let i = 0; i < N; i++) {
      const t = k * 0.42 * (i / (N - 1) - 0.5); // the fan opens round the bottom edge
      v.set(0, bottom + (NOTE.h / 2) * Math.cos(t), z0 + i * pitch + (NOTE.h / 2) * Math.sin(t));
      q.setFromAxisAngle(X, t);
      s.set(1, 1, thick);
      notes.setMatrixAt(i, m4.compose(v, q, s));
    }
    notes.instanceMatrix.needsUpdate = true;
    return z0;
  };
  let noteZ0 = layNotes(0);

  return {
    root, parts, A,
    update(p, time = 0) {
      const e = lite ? 0 : clamp01(p.explode ?? 0);
      const core = lite ? 0 : smooth(clamp01(p.core ?? 0));
      const watch = clamp01(p.watch ?? 0);
      const sense = lite ? 0 : clamp01(p.sense ?? 0);
      const glitch = lite ? 0 : clamp01(p.glitch ?? 0);
      const dripK = lite ? 0 : clamp01(p.drip ?? 0);
      const jet = lite ? 0 : clamp01(p.jet ?? 0);
      const ink = clamp01(p.ink ?? 0);
      const lit = (k) => (lite ? 0 : clamp01(p[k] ?? 0));

      /* the exploded view */
      flankPivot.rotation.z = (Math.PI / 2) * sk(e, 0, 0.45);
      const kl = sk(e, 0.0, 0.4);
      lidC.position.set(0, HY + EXPL.lid[0] * kl, -HZ + EXPL.lid[1] * smooth(ramp(e, 0.08, 0.4)));
      lidC.rotation.x = -0.05 * kl;
      const ks = sk(e, 0.2, 0.75);
      stackC.position.z = EXPL.stack * ks;
      if (Math.abs(ks - lastFan) > 1e-4) {
        noteZ0 = layNotes(clamp01(ks));
        lastFan = ks;
      }
      const kc = sk(e, 0.4, 0.9);
      ctrlC.position.set(CTRL.at[0], CTRL.at[1] + EXPL.ctrl[0] * kc, CTRL.at[2] + EXPL.ctrl[1] * kc);
      const kt = sk(e, 0.28, 0.82);
      tankC.position.set(TANK.at[0], TANK.at[1] + EXPL.tank[0] * kt, TANK.at[2] + EXPL.tank[1] * kt);
      // the flat cable: from the box's top to under the reservoir's left end
      a3.set(-5, CH / 2, 0).add(ctrlC.position);
      b3.set(-5, -tr * 0.9, 0).add(tankC.position);
      cable.position.copy(a3);
      b3.sub(a3);
      cable.scale.set(1, 1, Math.max(0.01, b3.length()));
      cable.quaternion.setFromUnitVectors(Z, b3.normalize());

      /* the core: the rest to ghost */
      const solidA = 1 - core;
      setPartOpacity(shell, solidA);
      setPartOpacity(flank, solidA);
      setPartOpacity(lid, solidA);
      setPartOpacity(stack, solidA);
      setPartOpacity(ctrl, solidA);
      cable.visible = solidA > 0.004 && e < 0.3; // the parts come apart: the cable is let go
      if (!lite) {
        ghostMat.uniforms.uAmount.value = core;
        for (let i = 0; i < ghosts.length; i++) {
          ghosts[i].visible = core > 0.004;
          ghostLines[i].opacity = 0.4 * core;
        }
      }

      /* the control box: a slow breath; the jump of `sense`; the crackle of `glitch` */
      const breath = 0.5 + 0.5 * Math.sin((2 * Math.PI * time) / 2.8);
      const shiver = glitch > 0 ? 0.5 + 0.5 * Math.sin(time * 41) * Math.sin(time * 13.7 + 1.3) : 0;
      let k = watch * (0.75 + 0.75 * breath) + 2.2 * sense;
      k *= 1 - 0.55 * glitch * shiver;
      k = Math.min(k, 2.8);
      edge.material.color.copy(VEILLE).multiplyScalar(k);
      setGlow(lensMat, Math.min(2.6, 0.3 + 0.9 * k));
      ctrlMat.emissive.copy(VEILLE).multiplyScalar(0.05 * k + 0.16 * lit("litCtrl"));
      if (!lite) {
        const u = ramp(sense, 0.04, 1);
        ring.visible = u > 0 && u < 1;
        ring.scale.setScalar(6 + 13 * u);
        setGlow(ringMat, 1.6 * Math.sin(Math.PI * u));
        spark.visible = glitch > 0.01;
        setGlow(sparkMat, 2.6 * glitch * shiver * shiver);
      }

      /* the shell and the lid, named */
      const lc = lit("litCase");
      for (const mat of [dark, mid, flankDark, flankMid, lidDark, lidMid]) mat.emissive.copy(VEILLE).multiplyScalar(0.07 * lc);

      /* the reservoir: it squeezes, its window empties, the spray */
      const li = lit("litInk");
      bodyMat.emissive.copy(VEILLE).multiplyScalar(0.12 * li + 0.18 * jet * (1 - jet) * 4);
      capMat.emissive.copy(VEILLE).multiplyScalar(0.08 * li);
      const pinch = smooth(ramp(jet, 0, 0.22));
      capsule.scale.set(1 - 0.12 * pinch, 1, 1 - 0.12 * pinch);
      const level = 1 - 0.85 * smooth(ramp(jet, 0.05, 0.75));
      sight.scale.y = Math.max(0.02, level);
      sight.position.y = -2.9 * (1 - level);
      setGlow(sightMat, 1.1 + 0.8 * li);
      setGlow(tipMat, 0.6 + 2.0 * Math.sin(Math.PI * ramp(jet, 0, 0.9)) + 0.6 * dripK * (1 - dripK) * 4);
      if (sprayN && Math.abs(jet - lastJet) > 1e-5) {
        lastJet = jet;
        let any = false;
        for (let i = 0; i < sprayN; i++) {
          const d = drops[i];
          const u = ramp(jet, d.delay, d.delay + 0.42);
          const live = u > 0 && u < 1;
          any ||= live;
          const size = live ? Math.pow(1 - u, 0.6) : 0;
          v.copy(d.dir).multiplyScalar(d.L * ease(u)).add(TIP);
          v.y -= 0.9 * u * u;
          s.set(d.w * size + 1e-4, (0.5 + 1.1 * Math.sin(Math.PI * u)) * size + 1e-4, d.w * size + 1e-4);
          spray.setMatrixAt(i, m4.compose(v, d.q, s));
        }
        spray.instanceMatrix.needsUpdate = true;
        spray.visible = any;
      }

      /* the ink front through the bundle, note after note (and the drop's edge on the first one) */
      const head = ink * (N - 1 + FRONT_K);
      for (let i = 0; i < N; i++) aInk.array[i] = clamp01((head - i) / FRONT_K);
      if (dripK > 0) aInk.array[0] = Math.max(aInk.array[0], 0.06 * smooth(ramp(dripK, 0.3, 1)));
      aInk.needsUpdate = true;
      stackU.uLit.value = lit("litBills");
      if (!lite) {
        const grow = smooth(ramp(dripK, 0, 0.45));
        const run = smooth(ramp(dripK, 0.45, 1));
        drip.visible = dripK > 0.005 && solidA > 0.5;
        trail.visible = run > 0.01 && drip.visible;
        const y0 = NOTE_Y + NOTE.h / 2 - 0.6;
        drip.position.set(-NOTE.w / 2 - 0.22, y0 - 3.2 * run, noteZ0);
        drip.scale.set(0.15 + 0.85 * grow, (0.15 + 0.85 * grow) * (1 + 0.35 * run), 0.15 + 0.85 * grow);
        trail.position.set(-NOTE.w / 2 - 0.1, y0, noteZ0);
        trail.scale.set(1, Math.max(0.01, 3.2 * run), 1);
        dripMat.emissive.copy(VEILLE).multiplyScalar(0.45 + 0.3 * breath * grow);
      }
    },
  };
}

/* ─────────────────────────────────────────────────────────── the loose note */

const STAIN = { k: 0.25, R: 2.66 }; // min(px, py) + k·|p| < R covers 20 % of the 14 × 7.4 face at R (checked numerically)
const CUT = { x0: -NOTE.w / 2, x1: -2.8, y0: -NOTE.h / 2, y1: -0.5, t: 2.4 }; // the section's slab (×200 thick)

function noteMaterial(U) {
  const mat = tracked(new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.86, metalness: 0, side: THREE.DoubleSide }));
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, U);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vLoc; varying float vNz;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLoc = position; vNz = abs(normal.z);");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform vec3 uVeille; uniform float uStain, uCut, uLit; varying vec3 vLoc; varying float vNz;\n${NOISE}`)
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        vec2 q = vLoc.xy;
        if (uCut > 0.01 && q.x < ${CUT.x1.toFixed(3)} && q.y < ${CUT.y1.toFixed(3)}) discard;
        float face = step(0.5, vNz);
        // a generic note: a frame, a rosette, waves, a blurred cartouche — nothing of a real design
        float fr = min(${HW} - abs(q.x), ${HH} - abs(q.y));
        float l1 = 1.0 - smoothstep(0.03, 0.06 + fwidth(fr) * 1.5, abs(fr - 0.42));
        vec2 c = q - vec2(-3.4, 0.25); float r = length(c); float an = atan(c.y, c.x);
        float ros = sin(r * 11.0 + 1.5 * sin(an * 6.0 + r * 1.7));
        float rl = (1.0 - smoothstep(0.0, 0.22 + fwidth(r * 11.0) * 1.3, abs(ros))) * (1.0 - smoothstep(1.7, 2.5, r));
        float wv = sin(q.y * 6.5 + 1.4 * sin(q.x * 0.9));
        float wl = (1.0 - smoothstep(0.0, 0.25 + fwidth(q.y * 6.5) * 1.3, abs(wv))) * smoothstep(-0.6, 1.2, q.x) * (1.0 - smoothstep(5.0, 6.3, q.x));
        vec2 g = abs(q - vec2(4.6, 0.7)) - vec2(0.9, 1.3);
        float cart = 1.0 - smoothstep(-0.25, 0.35, max(g.x, g.y));
        float shade = 1.0 - face * (0.3 * l1 + 0.17 * rl + 0.1 * wl + 0.22 * cart);
        diffuseColor.rgb *= shade;
        // the stain: from the −x −y corner, along both edges, a ragged front
        vec2 pc = q - vec2(-${HW}, -${HH});
        float sd = min(pc.x, pc.y) + ${STAIN.k.toFixed(3)} * length(pc);
        sd += (csN(q * 1.6) - 0.5) * 0.8 + (csN(q * 4.4 + 2.0) - 0.5) * 0.3;
        float reach = uStain > 0.001 ? ${STAIN.R.toFixed(3)} * pow(uStain, 0.7) : -9.0;
        float sD = sd - reach;
        float sAA = fwidth(sD) + 1e-3;
        float sM = 1.0 - smoothstep(-sAA, sAA, sD);
        float sRim = (1.0 - smoothstep(0.0, 0.1 + sAA, abs(sD))) * step(0.001, uStain);
        vec3 sInk = mix(uVeille * 0.9, uVeille * 0.42, smoothstep(0.0, 1.4, -sD)) * (0.85 + 0.15 * shade);
        diffuseColor.rgb = mix(diffuseColor.rgb, sInk, sM);`,
      )
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uVeille * (0.08 * sM + 0.45 * sRim + 0.2 * uLit);");
  };
  mat.customProgramCacheKey = () => "cs-note";
  return mat;
}

export function makeNote({ torn = false } = {}) {
  const root = new THREE.Group();
  const w = NOTE.w / 2;
  const h = NOTE.h / 2;
  const outline = torn
    ? [[-w, -h], [1.5, -h], [1.72, -2.7], [1.86, -1.6], [1.98, -2.8], [2.15, -h], [w, -h], [w, 1.1], [6.3, 1.45], [6.0, 2.0], [5.3, 2.25], [4.95, 2.9], [4.3, 3.05], [3.8, h], [-w, h]]
    : [[-w, -h], [w, -h], [w, h], [-w, h]];
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false }).translate(0, 0, -0.025);
  const U = { uVeille: { value: VEILLE }, uStain: { value: 0 }, uCut: { value: 0 }, uLit: { value: 0 } };
  const paperMat = noteMaterial(U);
  const face = new THREE.Mesh(geo, paperMat);
  face.castShadow = true;
  face.receiveShadow = true;
  root.add(face);

  /* the section: a glass slab in the stained corner, its fibres in crossed layers, the ink caught between them */
  const cut = new THREE.Group();
  const cw = CUT.x1 - CUT.x0;
  const ch = CUT.y1 - CUT.y0;
  cut.position.set((CUT.x0 + CUT.x1) / 2, (CUT.y0 + CUT.y1) / 2, 0);
  cut.visible = false;
  root.add(cut);
  const slabMat = glass(BRAND.ink, { base: 0, rim: 0.25, power: 2.6, edge: 0.5, spec: 0.4, through: 0.2 });
  const slabGeo = new THREE.BoxGeometry(cw, ch, 1);
  const slab = new THREE.Mesh(slabGeo, slabMat);
  const slabEdge = edgesOf(slabGeo, { color: BRAND.ink, width: 2, opacity: 0 });
  slab.add(slabEdge);
  cut.add(slab);
  asShell(slab, 20);
  const R = rng(torn ? 9 : 21);
  const fibres = [];
  const LAYERS = 7;
  for (let l = 0; l < LAYERS; l++) {
    const zn = -0.42 + (0.84 * l) / (LAYERS - 1);
    const along = l % 2 === 0; // crossed layers: along x, then along y
    for (let j = 0; j < 11; j++) {
      const len = along ? cw * (0.7 + 0.28 * R()) : ch * (0.72 + 0.26 * R());
      const ang = (along ? Math.PI / 2 : 0) + (R() - 0.5) * 0.36;
      const half = 0.5 * len;
      const ox = (R() - 0.5) * Math.max(0, cw - 2 * half * Math.abs(Math.sin(ang)));
      const oy = (R() - 0.5) * Math.max(0, ch - 2 * half * Math.abs(Math.cos(ang)));
      fibres.push({ x: ox, y: oy, zn: zn + (R() - 0.5) * 0.05, ang, len, r: 0.075 + 0.04 * R(), tone: 0.78 + 0.22 * R() });
    }
  }
  const fibreMat = tracked(new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.75 }));
  const fibreMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 10), fibreMat, fibres.length);
  fibreMesh.frustumCulled = false;
  const tone = new THREE.Color();
  fibres.forEach((f, i) => fibreMesh.setColorAt(i, tone.setScalar(f.tone)));
  cut.add(fibreMesh);
  // the ink: blobs between the fibres, only where the stain reached (the same field as the face's)
  const blobs = [];
  for (let tries = 0; blobs.length < 130 && tries < 1600; tries++) {
    const x = (R() - 0.5) * cw * 0.94;
    const y = (R() - 0.5) * ch * 0.94;
    const nx = x + cut.position.x + w;
    const ny = y + cut.position.y + h;
    const d = Math.min(nx, ny) + STAIN.k * Math.hypot(nx, ny);
    if (d > STAIN.R - 0.15) continue;
    blobs.push({ x, y, zn: (R() - 0.5) * 0.92, sx: 0.2 + 0.18 * R(), sy: 0.07 + 0.05 * R(), sz: 0.1 + 0.06 * R(), rot: R() * Math.PI });
  }
  const blobMat = tracked(new THREE.MeshStandardMaterial({ color: VEILLE.clone().multiplyScalar(0.7), roughness: 0.45, emissive: VEILLE.clone().multiplyScalar(0.22) }));
  const blobMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), blobMat, Math.max(1, blobs.length));
  blobMesh.frustumCulled = false;
  cut.add(blobMesh);

  /* the seal: a rounded ring of light round the note */
  const sealPts = [];
  const rr = 1.2;
  const sw = w + 1.4;
  const sh = h + 1.4;
  const corners = [[sw - rr, sh - rr, 0], [-sw + rr, sh - rr, Math.PI / 2], [-sw + rr, -sh + rr, Math.PI], [sw - rr, -sh + rr, 1.5 * Math.PI]];
  for (const [cx, cy, a0] of corners) for (let k = 0; k <= 8; k++) {
    const a = a0 + (k / 8) * (Math.PI / 2);
    sealPts.push(cx + rr * Math.cos(a), cy + rr * Math.sin(a), 0);
  }
  sealPts.push(sealPts[0], sealPts[1], sealPts[2]);
  const sealGeo = new LineGeometry();
  sealGeo.setPositions(sealPts);
  const sealMat = lineMat(BRAND.veille, 3.2, { opacity: 0, hdr: 1.6 });
  const seal = new Line2(sealGeo, sealMat);
  seal.renderOrder = 3;
  seal.visible = false;
  root.add(seal);

  const A = {
    centre: at(root, 0, 0, 0),
    corner: at(root, -w, -h, 0),
    cut: at(root, cut.position.x, cut.position.y, 0),
  };
  const m4 = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const e3 = new THREE.Euler();
  const s3 = new THREE.Vector3();
  let lastCut = -1;

  return {
    root, A,
    update(p, time = 0) {
      const stain = torn ? 0 : clamp01(p.stain ?? 0);
      const sec = torn ? 0 : smooth(clamp01(p.section ?? 0));
      const sl = clamp01(p.seal ?? 0);
      U.uStain.value = stain;
      U.uCut.value = sec;
      U.uLit.value = clamp01(p.lit ?? 0);
      cut.visible = sec > 0.01;
      if (cut.visible && Math.abs(sec - lastCut) > 1e-4) {
        lastCut = sec;
        const th = 0.05 + (CUT.t - 0.05) * sec;
        slab.scale.z = th;
        slabMat.uniforms.uAmount.value = sec;
        slabEdge.material.opacity = 0.7 * sec;
        const grow = smooth(ramp(sec, 0.25, 1));
        for (let i = 0; i < fibres.length; i++) {
          const f = fibres[i];
          v.set(f.x, f.y, f.zn * th);
          q.setFromEuler(e3.set(0, 0, f.ang));
          s3.set(f.r * grow + 1e-4, f.len, f.r * grow + 1e-4);
          fibreMesh.setMatrixAt(i, m4.compose(v, q, s3));
        }
        fibreMesh.instanceMatrix.needsUpdate = true;
        const gi = smooth(ramp(sec, 0.45, 1));
        for (let i = 0; i < blobs.length; i++) {
          const b = blobs[i];
          v.set(b.x, b.y, b.zn * th);
          q.setFromEuler(e3.set(0, 0, b.rot));
          s3.set(b.sx * gi + 1e-4, b.sy * gi + 1e-4, b.sz * gi + 1e-4);
          blobMesh.setMatrixAt(i, m4.compose(v, q, s3));
        }
        blobMesh.instanceMatrix.needsUpdate = true;
      }
      seal.visible = sl > 0.01;
      sealMat.opacity = sl * (0.85 + 0.15 * Math.sin(time * 1.7));
      seal.scale.setScalar(1 + 0.18 * (1 - smooth(sl)));
    },
  };
}
