// DOSSIER 076 — THE SYSTEM: the bar thermostatic mixer, its column and head, THE CARTRIDGE (docs/076-decors.md « mitigeur.js »;
// journal docs/journal/076-mitigeur.md).
//
//   buildMitigeur() → { group, parts, A, update(p, time, px) }
//   group   plan.js coordinates; world.js adds it to the scene
//   parts   bar, manette, bague, tete, siegeFroid, tiroir, siegeChaud, piston, coupelle, ressort (THREE.Group each, own
//           materials: each can fade on its own)
//   A       mixer (the bar's middle), handle (the temperature handle's face), flowHandle, hotIn, coldIn (the eccentrics),
//           column (mid-height), head (the plate's centre), cartridge (its middle in place), and on the moving parts (they
//           follow the exploded view): manette, bague, tete, siegeFroid, tiroir, siegeChaud, piston (its tip), coupelle (the
//           wax's middle), ressort
//   p       see section explode melt spool hot cold heat litWax litHandle calc knob safe room
//
// WHAT IT IS. A real exposed bar thermostatic shower mixer, CHROME (a varnished metal: the clear coat mirrors the bathroom's
// panorama, scene.environment), on two S-unions and their bell rosettes; the flow handle (six lobes) at the left, THE
// TEMPERATURE HANDLE at the right — a knurled grip, relief graduation marks (strokes, never a figure), the chrome stop button —
// a fixed index on the bar's end; the column Ø 2.2 with its wall bracket, the swan arm, the thin round rain head (Ø 25, tilted
// 8° toward the room), its dark silicone nozzles. And in the bar's right end THE CARTRIDGE, solid metal: the steel return
// spring, the brass WAX CUP (the wax inside, beige with copper powder, under a rubber membrane), the stainless piston, the hot
// seat (its spider takes the piston's tip), the brass SPOOL between its two seats, the cold seat, the head (brass sleeve, its
// windows, two black O-rings, the splined spindle), the six-sided brass ring nut.
//
// THE MECHANISM (the patents' order; a reconstruction, docs/faits): the cup is fixed to the spool; when the wax swells, its
// piston — bearing on the hot seat's spider — stays put, so the cup AND the spool are pushed back toward the inside (−x): the
// spool closes the hot gap and opens the cold one, the return spring (innermost) compresses. The travel is drawn ×2 (0.6 cm):
// the hot gap is 0.6 − d, the cold gap 0.6 + d (d = spool × 0.6).
//
// THE CUT (`section`): the studio has no clipping planes, so every cuttable material discards what lies in front of a plane
// (world z > uCut) that sweeps from the front to the axis; at the axis the cut faces appear (light brass, the wax, the
// rubber, the steel). Chained with kit/lib/finish.js (which wraps onBeforeCompile).
//
// The numbers (world.js FIRST says the same):
//   see 0 → 1      the chrome bar and the temperature handle turn to X-ray glass: the cartridge seen inside, SOLID
//   section 0 → 1  the bar, the handle and the cartridge lose their +z half: cut faces, the cup opened on its wax, the water
//   explode 0 → 1  « on l'ouvre »: the handle unscrews (one turn) and the parts leave along +x in cascade (plan.js EXPLODE)
//   melt 0 → 1     the wax: 0 solid, matte, pale … 1 molten, glossy, darker, SWOLLEN (its dome bulges the membrane)
//   spool −1 … 1   0 balanced · +1 against the HOT seat (hot gap shut, cold wide) · −1 against the cold seat
//   hot, cold      the water in the bar (feeders) and through each gap (a sheet as wide as the gap): with see or section only
//                  (gone as the parts leave); hot 0 also greys the hot eccentric's painted ring
//   heat 0 → 1     the mixed water's tint round the cup, back to the outlet (ink → signal)
//   litWax 0 → 1   « le cœur »: a warm lamp on the cup; its veille lip ring lights only as the wax melts (× melt)
//   spool ±1       also lights a veille ring on the seat it closes (the system has acted)
//   calc 0 → 1     a white, grainy limescale crust on the spool and on both seats' faces
//   knob 0 → 1     the temperature handle's turn, stop to stop (± 135°); rest 0.5
//   litHandle 0→1  a thin veille ring at the temperature handle's inner edge (the system on watch)
//   room           the chrome and the brass dim a little with the room (× 0.6 … 1)
//   safe 0 → 1     the mixed water turns veille, the column, the arm and the head glow faintly veille
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { solid, glow, glass, asShell, setGlow, anchor, lathe, box, cyl, placed, mergeGeometries } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { MIXER, COLUMN, HEAD, CARTRIDGE, EXPLODE, explodeOf } from "./plan.js";

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const AY = CARTRIDGE.axis.y, AZ = CARTRIDGE.axis.z;
const SHIFT = CARTRIDGE.travel * 2; // the spool's travel, drawn ×2
const INK = new THREE.Color(BRAND.ink), VEILLE = new THREE.Color(BRAND.veille), SIGNAL = new THREE.Color(BRAND.signal);
const GREY = new THREE.Color(0x6c6f72);
const WAX0 = new THREE.Color(0xe4d4b0), WAX1 = new THREE.Color(0xb27a40); // solid pale beige → molten copper amber (never dark)
const TMP = new THREE.Color();

/** Local y (a lathe's axis) → world x; local x → world z (the camera's side); local z → world y. */
const QX = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)));

/** The cut: one plane for every cuttable material (world z beyond it is discarded). */
const CUT = { value: 1e4 };
function cuttable(mat) {
  mat.side = THREE.DoubleSide;
  const prior = mat.onBeforeCompile;
  mat.onBeforeCompile = function (shader, renderer) {
    prior.call(this, shader, renderer);
    shader.uniforms.uSdCut = CUT;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vSdCutZ;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n  vSdCutZ = (modelMatrix * vec4(transformed, 1.0)).z;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uSdCut; varying float vSdCutZ;")
      .replace("void main() {", "void main() {\n  if (vSdCutZ > uSdCut) discard;");
  };
  const key = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => `${key()}|sd-cut`;
  return mat;
}

/** Polished chrome that never burns. A soft knee on the lamps' highlights (crisp, never a white blot) and on the panorama's
 *  reflection; the diffuse halved, so the tube reads by its gradient and the tiles and the window it mirrors. */
// retouche v2: in the story's warm sun (room ≥ 0.8) the knee closes further — the bar's streak by the window and the rim
// was a white flash at its left end (climax wide 47.25–48.8 s, 14 s): nothing on the chrome brighter than the jet and the hand.
// The cuts (room ≤ 0.7) keep the knee they were judged with. Set by update() (`TAME.value`, 0 … 1).
const TAME = { value: 0 };
function tame(mat) {
  const prior = mat.onBeforeCompile;
  mat.onBeforeCompile = function (shader, renderer) {
    prior.call(this, shader, renderer);
    shader.uniforms.uTame = TAME;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uTame;\nvec3 sdKnee(vec3 x, float k, float l) { vec3 e = max(x - k, 0.0); return min(x, vec3(k)) + e / (1.0 + e / (l - k)); }")
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
  reflectedLight.directSpecular = sdKnee(reflectedLight.directSpecular, 0.45 - 0.2 * uTame, 1.0 - 0.45 * uTame);
  reflectedLight.indirectSpecular = sdKnee(reflectedLight.indirectSpecular, 0.8 - 0.25 * uTame, 1.45 - 0.55 * uTame);
  reflectedLight.directDiffuse *= 0.35;
  reflectedLight.indirectDiffuse *= 0.5;`);
  };
  const key = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => `${key()}|sd-chrome`;
  return mat;
}

/** « on l'ouvre »: where each part lands (cm along +x at explode 1). The cartridge comes out of the bar's end on its own axis,
 *  0.6 cm of air between parts, the line x 156.6 … 172.9 (the cup 160.2 … 163.2, the piston's tip 163.7), short enough to be
 *  framed close; the handle and the ring nut leave the frame for good (sortie franche, the first two of the cascade).
 *  plan.js EXPLODE keeps the cascade's delays (and should carry the same dx). */
// retouche 13/12: at a three-quarter lens the 0.6 cm gaps closed up (the line read as a whole cartridge): + 1.4 cm of air per
// part past the cup (the cup, its piston and the spring keep theirs: the heart at explode 0.45 does not move)
const DX = { manette: 45, bague: 34, tete: 18.4, siegeFroid: 17.6, tiroir: 16.2, siegeChaud: 14.5, piston: 14.2, coupelle: 14.2, ressort: 13.6 };

const nonIdx = (g) => (g.index ? g.toNonIndexed() : g);
const merge = (list) => mergeGeometries(list.map(nonIdx));
/** A turned part: profile [[r, a], …] counter-clockwise, a along the axis (cm from the part's centre). */
const turned = (profile, seg = 64, bevel = 0.05) => lathe(profile, seg, { bevel, round: 2 });
/** The cut face of a turned profile, in the lathe's own frame: the plane local x = 0 (world z = AZ), facing the camera. */
function capGeo(profile) {
  const shapes = [1, -1].map((s) => new THREE.Shape(profile.map(([r, a]) => new THREE.Vector2(s * r, a))));
  return new THREE.ShapeGeometry(shapes, 1).rotateY(Math.PI / 2).translate(0.012, 0, 0);
}
/** A torus round the local y axis. */
const ring = (r, tube, seg = 64) => new THREE.TorusGeometry(r, tube, 10, seg).rotateX(Math.PI / 2);
/** n copies of `geo` round the local y axis (radial: its local x points outward), at radius r. */
function around(geo, n, r, a, from = 0, span = TAU) {
  const list = [];
  for (let i = 0; i < n; i++) {
    const t = from + (span * (span >= TAU ? i / n : i / Math.max(1, n - 1)));
    list.push(placed(geo, { pos: [r * Math.cos(t), a, r * Math.sin(t)], rotY: -t }));
  }
  return list;
}
const hash = (x, y, z) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
/** A grainy crust: a lathe whose outer vertices are pushed out (radial) or along (axial) by a hash of their place. */
function crust(profile, amount, axial = false, seg = 72) {
  const g = new THREE.LatheGeometry(profile.map(([r, a]) => new THREE.Vector2(r, a)), seg);
  const pos = g.attributes.position;
  const rMin = Math.min(...profile.map((p) => p[0])) + 0.005;
  const aMax = Math.max(...profile.map((p) => p[1])) - 0.005;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const h = hash(Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000, Math.round(z * 1000) / 1000);
    const r = Math.hypot(x, z);
    // retouche 13/12: a crust, not a sleeve — patches (low-frequency, round and along the part) where it is thick and lumpy,
    // bare metal between them (the crust sinks under the part's surface there)
    const th = Math.atan2(z, x);
    const patch = Math.sin(3 * th + 2.1 * y + 0.6) + 0.7 * Math.sin(7 * th - 3.3 * y + 2.1) + 0.45 * Math.sin(13 * th + 5.7 * y + 0.9);
    const bare = patch < -0.25;
    if (axial) {
      if (y > aMax) pos.setY(i, bare ? aMax - 0.1 : y + amount * (0.5 + 1.6 * h) * (0.6 + 0.4 * patch));
    } else if (r > rMin) {
      const k = (bare ? rMin - 0.07 : r + amount * (1.4 * h - 0.2) * (0.7 + 0.5 * patch)) / Math.max(r, 1e-4);
      pos.setX(i, x * k);
      pos.setZ(i, z * k);
    }
  }
  g.computeVertexNormals();
  return g;
}

/** Water in a passage: additive, slow bands running along the local y axis, brighter at the grazing edges. */
function waterMat(color, period = 1.6) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(color) }, uK: { value: 0 }, uPhase: { value: 0 }, uPeriod: { value: period } },
    vertexShader: /* glsl */ `
      varying float vA; varying vec3 vN; varying vec3 vV;
      void main() {
        vA = position.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uK, uPhase, uPeriod; varying float vA; varying vec3 vN; varying vec3 vV;
      void main() {
        if (uK < 0.003) discard;
        float g = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        float band = 0.5 + 0.5 * sin(6.2831853 * (vA / max(uPeriod, 0.01) - uPhase));
        float l = 0.42 + 0.33 * band + 0.45 * g * g;
        gl_FragColor = vec4(uColor * (l * uK), 1.0);
      }`,
  });
}

/** Wax charged with copper powder: a white base (the colour tints it) with fine copper flecks. */
function waxTex() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, 256, 128);
  const R = rng(761);
  for (let i = 0; i < 1100; i++) {
    const s = 0.7 + R() * 1.6;
    g.fillStyle = R() < 0.7 ? "rgba(176,104,52,0.9)" : "rgba(214,150,92,0.85)";
    g.fillRect(R() * 256, R() * 128, s, s);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 1);
  return t;
}

export function buildMitigeur() {
  const group = new THREE.Group();
  group.name = "mitigeur";

  /* ── materials ── */
  const dimmed = []; // [material, its colour at room 1]
  const dim = (m) => (dimmed.push([m, m.color.clone()]), m);
  const chromeOf = (cut = false) => {
    const m = tame(solid(0xd0d4d8, { metal: 0.5, rough: 0.12, env: 3.2 }));
    m.userData.finish = false; // polished: no machining rings on chrome
    if (cut) cuttable(m);
    return dim(m);
  };
  const brassOf = () => dim(cuttable(solid(0xc39a50, { metal: 0.5, rough: 0.3, env: 1.3 })));
  const steelOf = (c = 0xa2a7ac, rough = 0.28) => dim(cuttable(solid(c, { metal: 0.5, rough, env: 1.3 })));
  const darkOf = (c = 0x1a1c1e, rough = 0.55) => dim(cuttable(solid(c, { rough })));
  const capBrass = dim(solid(0xe8cc8e, { metal: 0.3, rough: 0.42 }));
  const capSteel = dim(solid(0xd0d3d6, { metal: 0.3, rough: 0.35 }));
  const capRubber = dim(solid(0x26292c, { rough: 0.6 }));
  // retouche 13/12: the cut face of the chrome body and handle — a cold polished steel, tamed (never a white band)
  const capChrome = dim(tame(solid(0xa4abb2, { metal: 0.5, rough: 0.28, env: 2.2 })));

  /* THE BENCH LIGHT: during the autopsy (the room dimmed) a soft warm pool from above the shower lights the mixer, the
     exploded line and the faience behind them — the parts lie in the light, never in the dark. Off in the story (room 1). */
  const bench = new THREE.SpotLight(0xfff1dc, 0, 0, 28 * DEG, 0.85, 0);
  bench.position.set(160, 178, 12);
  bench.target.position.set(164, 106, -68);
  group.add(bench, bench.target);
  /* THE WINDOW'S EDGE (retouche 13/12): the frosted window (plan.js WINDOW, the left wall) lights the exploded line from
     behind-left of the three-quarter lens: a cold edge on every brass part — the cut-out in contre-jour. Only while the
     cartridge is out (explode > 0.5: the heart at 0.45 never sees it) and the room dimmed. */
  const winEdge = new THREE.DirectionalLight(0xdfe8ff, 0);
  winEdge.position.set(-90, 160, -10);
  winEdge.target.position.set(165, 110, -61);
  group.add(winEdge, winEdge.target);

  const caps = []; // the cut faces: shown once the cut has reached the axis
  const capOn = (mesh, profile, mat = capBrass) => {
    const c = new THREE.Mesh(capGeo(profile), mat);
    c.visible = false;
    mesh.add(c);
    caps.push(c);
    return c;
  };
  /** A mesh on the axis frame (pivot), at x along the bar. `axis: false`: the geometry is already in world orientation. */
  const put = (parent, geo, mat, x = 0, o = {}) => {
    const m = new THREE.Mesh(geo, mat);
    if (o.axis !== false) m.quaternion.copy(QX);
    m.position.set(x, o.y ?? 0, o.z ?? 0);
    const lit = !mat.isShaderMaterial && !mat.isMeshBasicMaterial;
    m.castShadow = lit && o.cast !== false;
    m.receiveShadow = lit;
    parent.add(m);
    return m;
  };

  /* ── parts: each a group that slides along x, holding a pivot on the bar's axis (y AY, z AZ) ── */
  const parts = {};
  const pivots = {};
  const part = (name) => {
    const g = new THREE.Group();
    g.name = name;
    group.add(g);
    const pv = new THREE.Group();
    pv.position.set(0, AY, AZ);
    g.add(pv);
    parts[name] = g;
    pivots[name] = pv;
    return pv;
  };

  /* ════ THE BAR, its unions, the flow handle ════ */
  const barPv = part("bar");
  const barMat = chromeOf(true);
  const grooveMat = darkOf(0x222527, 0.45);
  const BAR = [[2.25, -20], [2.9, -20], [2.9, 20], [2.25, 20]];
  const barMesh = put(barPv, turned(BAR, 128, 0.32), barMat, MIXER.centre[0]);
  capOn(barMesh, BAR, capChrome); // retouche 13/12: the body cut reads chrome (cold), the cartridge in it brass (warm): two metals
  // the body's bore (chrome-plated BRASS: the cut shows brass, the bore a dark bronze behind the bright cartridge parts)
  const boreMat = dim(cuttable(solid(0x23262a, { metal: 0.4, rough: 0.5, env: 0.7 })));
  const bore = put(barPv, new THREE.CylinderGeometry(2.23, 2.23, 39.6, 96, 1, true), boreMat, MIXER.centre[0], { cast: false });
  bore.visible = false;
  // retouche 13/12: the bar's open end once the cartridge is out — a dark hollow, never the tube's inner chrome mirroring
  // the window as a white disc (seen at a three-quarter lens on the exploded line). A closed sleeve drawn from inside only.
  const mouth = put(barPv, new THREE.CylinderGeometry(2.2, 2.2, 6.2, 64, 1, false), new THREE.MeshStandardMaterial({ color: 0x2a2016, metalness: 0.3, roughness: 0.6, side: THREE.BackSide }), 152.1, { cast: false });
  mouth.visible = false;
  const barTrim = put(barPv, merge([-19.05, -18.4, 18.4, 19.05].map((a) => turned([[2.86, a - 0.07], [2.92, a - 0.07], [2.92, a + 0.07], [2.86, a + 0.07]], 128, 0.02))), grooveMat, MIXER.centre[0], { cast: false });
  // the fixed index on the bar's end: a small chrome bead, front and up (the handle's marks turn past it)
  const index = put(barPv, new THREE.SphereGeometry(0.26, 16, 10), barMat, 154.2, { axis: false, y: 2.9 * Math.sin(50 * DEG), z: 2.9 * Math.cos(50 * DEG) });
  // the outlet boss, up into the column
  const fixedChrome = chromeOf(false);
  group.add(Object.assign(new THREE.Mesh(cyl(1.55, 1.8, 0.25, 48).translate(MIXER.outlet[0], AY + 2.75, AZ), fixedChrome), { castShadow: true, receiveShadow: true }));

  // the S-unions on the faience: bell rosette, the union, the six-sided nut, a painted ring (hot signal, cold ink)
  const ROSETTE = [[0, 0], [3.25, 0], [3.25, 0.22], [2.95, 0.8], [2.1, 1.45], [1.35, 1.65], [0, 1.65]];
  const NUT = [[1.0, -0.8], [1.85, -0.8], [1.85, 0.8], [1.0, 0.8]];
  const hotPaint = solid(BRAND.signal, { rough: 0.45 });
  const coldPaint = dim(solid(BRAND.ink, { rough: 0.45 }));
  hotPaint.emissive.set(BRAND.signal);
  hotPaint.emissiveIntensity = 0.12;
  for (const [p, paint] of [[MIXER.hotIn, hotPaint], [MIXER.coldIn, coldPaint]]) {
    const [x, y, z] = p;
    const add = (geo, mat, cast = true) => group.add(Object.assign(new THREE.Mesh(geo, mat), { castShadow: cast, receiveShadow: true }));
    add(turned(ROSETTE, 72, 0.12).rotateX(Math.PI / 2).translate(x, y, z), fixedChrome, false);
    add(cyl(1.05, 3.2, 0.1, 40).rotateX(Math.PI / 2).translate(x, y, z + 2.9), fixedChrome);
    add(turned(NUT, 6, 0.12).rotateX(Math.PI / 2).rotateZ(Math.PI / 6).translate(x, y, AZ - 3.55), fixedChrome);
    add(ring(1.12, 0.2, 40).rotateX(Math.PI / 2).translate(x, y, z + 2.25), paint, false);
  }

  // the flow handle (left end): a turned cap with six broad lobes and a dark ring on its face
  const FLOW = [[0, -4.0], [2.4, -4.0], [3.0, -3.6], [3.3, -2.6], [3.3, 3.0], [3.05, 3.7], [2.9, 4.0], [0, 4.0]];
  const flowX = (MIXER.flowHandle.x[0] + MIXER.flowHandle.x[1]) / 2;
  put(barPv, merge([turned(FLOW, 96, 0.15), ...around(box(1.0, 5.2, 1.5, 0.45), 6, 3.15, -0.1, 0.5)]), fixedChrome, flowX);
  put(barPv, turned([[1.6, -0.06], [2.1, -0.06], [2.1, 0.06], [1.6, 0.06]], 72, 0.02), dim(solid(0x222527, { rough: 0.45 })), flowX - 4.02, { cast: false });

  /* ════ THE TEMPERATURE HANDLE ════ (fixed pivot: its cut face, its glass, its ring; manRot: what turns) */
  const manPv = part("manette");
  const manRot = new THREE.Group();
  manPv.add(manRot);
  const manMat = chromeOf(true);
  const MAN = [[2.45, -5], [3.0, -5], [3.05, -4.7], [3.35, -4.2], [3.4, 3.0], [3.15, 4.4], [2.6, 4.9], [0, 5.0], [0, 3.6], [2.45, 3.6]];
  const MX = MIXER.tempHandle.x[0] + 5; // 160
  const ribs = around(box(0.26, 6.0, 0.34, 0.1), 30, 3.4, -0.75); // the knurled grip
  const ticks = around(box(0.2, 0.75, 0.16, 0.06), 9, 3.28, 3.75, -1.15, 2.1); // relief graduation: strokes, no figure
  const mark = placed(box(0.22, 1.1, 0.2, 0.06), { pos: [3.3 * Math.cos(0.3), 3.55, 3.3 * Math.sin(0.3)], rotY: -0.3 });
  const button = placed(cyl(0.58, 0.6, 0.12, 32).rotateZ(-Math.PI / 2), { pos: [3.62 * Math.cos(0.3), 2.0, 3.62 * Math.sin(0.3)], rotY: -0.3 }); // the stop button, chrome
  const manMesh = put(manRot, merge([turned(MAN, 128, 0.14), ...ribs, ...ticks, mark, button]), manMat, MX);
  const manFace = put(manRot, turned([[1.2, -0.05], [1.9, -0.05], [1.9, 0.05], [1.2, 0.05]], 72, 0.02), grooveMat, MX + 4.97, { cast: false });
  const manBore = put(manPv, new THREE.CylinderGeometry(2.43, 2.43, 8.5, 96, 1, true), boreMat, MX - 0.7, { cast: false });
  manBore.visible = false;
  const manCapHold = put(manPv, new THREE.BufferGeometry(), capBrass, MX);
  capOn(manCapHold, MAN, capChrome);
  const ringMat = glow(BRAND.veille, 0);
  const ringMesh = put(manPv, ring(3.1, 0.17, 96), ringMat, MX - 4.6);

  /* the glass (see): the bar and the handle as one X-ray shell */
  const glassMat = glass(BRAND.ink, { base: 0, rim: 0.2, power: 2.6, edge: 0.25, spec: 0.25, through: 0.2 });
  const barGlass = put(barPv, new THREE.CylinderGeometry(2.95, 2.95, 40, 96, 1, false), glassMat, MIXER.centre[0]);
  const manGlass = put(manPv, new THREE.CylinderGeometry(3.42, 3.42, 10, 96, 1, false), glassMat, MX);
  asShell([barGlass, manGlass], 20);

  /* ════ THE COLUMN, the bracket, the swan arm, THE HEAD ════ */
  const colMat = chromeOf(false);
  const add = (mesh, cast = true) => (Object.assign(mesh, { castShadow: cast, receiveShadow: true }), group.add(mesh), mesh);
  const C0 = AY + 3.6, C1 = 190;
  add(new THREE.Mesh(cyl(COLUMN.r, C1 - C0, 0.12, 48).translate(COLUMN.x, (C0 + C1) / 2, COLUMN.z), colMat));
  add(new THREE.Mesh(turned([[1.1, -0.9], [1.45, -0.9], [1.45, 0.9], [1.1, 0.9]], 48, 0.15).translate(COLUMN.x, C0 + 0.6, COLUMN.z), colMat));
  // the wall bracket at 176: a clamp, a short arm to the faience, its rosette
  add(new THREE.Mesh(turned([[1.1, -1.3], [1.6, -1.3], [1.6, 1.3], [1.1, 1.3]], 48, 0.2).translate(COLUMN.x, 176, COLUMN.z), colMat));
  add(new THREE.Mesh(cyl(0.6, 5.4, 0.1, 24).rotateX(Math.PI / 2).translate(COLUMN.x, 176, COLUMN.z - 4.3), colMat));
  add(new THREE.Mesh(turned([[0, 0], [2.3, 0], [2.3, 0.25], [1.7, 0.75], [0, 0.85]], 48, 0.1).rotateX(Math.PI / 2).translate(COLUMN.x, 176, -68), colMat), false);
  // the swan arm
  const swan = new THREE.CatmullRomCurve3([
    [135, 188, -61], [135, 196, -61], [135, 201.6, -59], [135, 204.2, -53.5], [135, 204.8, -45], [135, 204.2, -39.5], [135, 202.9, -36.6],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  add(new THREE.Mesh(new THREE.TubeGeometry(swan, 72, 1.0, 24, false), colMat));
  // the head: a thin round dish, its dark silicone nozzle plate (seen from below in the hook)
  const head = new THREE.Group();
  head.position.set(...HEAD.at);
  head.rotation.x = -HEAD.tilt * DEG; // the plate's normal tips toward the room (+z)
  group.add(head);
  const HEADP = [[0, -0.1], [11.3, -0.1], [12.25, 0.15], [12.5, 0.55], [12.3, 0.95], [10.5, 1.3], [5, 1.75], [1.8, 2.05], [0, 2.1]];
  head.add(Object.assign(new THREE.Mesh(turned(HEADP, 128, 0.18), colMat), { castShadow: true, receiveShadow: true }));
  head.add(Object.assign(new THREE.Mesh(new THREE.SphereGeometry(1.3, 24, 14).translate(0, 2.7, 0), colMat), { castShadow: true }));
  head.add(Object.assign(new THREE.Mesh(cyl(11.3, 0.12, 0.03, 128).translate(0, -0.15, 0), dim(solid(0x3a3e42, { rough: 0.45, env: 0.6 }))), { receiveShadow: true }));
  const nozzle = new THREE.CylinderGeometry(0.2, 0.3, 0.34, 10);
  const studs = [];
  for (const [rr, n] of [[1.6, 6], [3.2, 12], [4.8, 18], [6.4, 24], [8.0, 30], [9.6, 36]]) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rr * 0.37;
      studs.push(nozzle.clone().translate(Math.cos(a) * rr, -0.38, Math.sin(a) * rr));
    }
  }
  head.add(new THREE.Mesh(merge(studs), dim(solid(0x141618, { rough: 0.5 }))));

  /* ════ THE CARTRIDGE ════ */
  // the return spring (innermost): 8 turns of steel wire, its inner end fixed at x 143, compressed by the cup
  const resPv = part("ressort");
  const SPRING_X = 143, SPRING_L = 3.0;
  const helix = [];
  for (let i = 0; i <= 600; i++) {
    const u = i / 600;
    const t = u * 8 * TAU;
    helix.push(new THREE.Vector3(0.59 * Math.cos(t), SPRING_L * u, 0.59 * Math.sin(t)));
  }
  const springMesh = put(resPv, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix), 600, 0.11, 8, false), steelOf(0x9ca1a6, 0.3), SPRING_X);

  // THE CUP: brass can, the wax inside (body + a dome that swells), the rubber membrane, the guide the piston leaves by
  const cupPv = part("coupelle");
  const CX = CARTRIDGE.coupelle; // 147.5
  const cupMat = brassOf();
  const CUP = [[0, -1.5], [0.72, -1.5], [0.8, -1.4], [0.8, 0.9], [0.86, 0.95], [0.86, 1.1], [0.45, 1.1], [0.45, 1.5], [0.28, 1.5], [0.28, 1.05], [0.68, 1.05], [0.68, -1.32], [0, -1.32]];
  const cupMesh = put(cupPv, turned(CUP, 72, 0.03), cupMat, CX);
  capOn(cupMesh, CUP);
  const waxMap = waxTex();
  const waxMat = cuttable(solid(0xffffff, { rough: 0.85, env: 0.8 }));
  const waxCap = solid(0xffffff, { rough: 0.85, env: 0.8 });
  for (const m of [waxMat, waxCap]) { m.map = waxMap; m.bumpMap = waxMap; m.bumpScale = 0.6; }
  const WAXB = [[0, -1.3], [0.66, -1.3], [0.66, 0.4], [0, 0.4]];
  const DOME = [[0, 0], [0.66, 0], [0.52, 0.24], [0.3, 0.4], [0, 0.45]];
  const MEMB = [[0, 0.45], [0.3, 0.4], [0.52, 0.24], [0.68, 0], [0.68, 0.06], [0.55, 0.3], [0.31, 0.46], [0, 0.51]];
  const waxMesh = put(cupPv, turned(WAXB, 48, 0.02), waxMat, CX);
  capOn(waxMesh, WAXB, waxCap);
  const domeMesh = put(cupPv, new THREE.LatheGeometry(DOME.map(([r, a]) => new THREE.Vector2(r, a)), 48), waxMat, CX + 0.4);
  capOn(domeMesh, DOME, waxCap);
  const membMesh = put(cupPv, new THREE.LatheGeometry(MEMB.map(([r, a]) => new THREE.Vector2(r, a)), 48), darkOf(0x202326, 0.6), CX + 0.4);
  capOn(membMesh, MEMB, capRubber);
  // THE NÉON, only while the wax melts: a thin veille ring at the cup's lip (back half always, front half when not cut)
  const lipMat = glow(BRAND.veille, 0);
  const halfRing = (r, tube, back) => new THREE.TorusGeometry(r, tube, 10, 48, Math.PI).rotateZ(back ? Math.PI / 2 : -Math.PI / 2).rotateX(Math.PI / 2);
  const lipBack = put(cupPv, halfRing(0.92, 0.05, true), lipMat, CX + 1.04, { cast: false });
  const lipFront = put(cupPv, halfRing(0.92, 0.05, false), lipMat, CX + 1.04, { cast: false });
  // « le cœur »: a warm lamp on the cup (litWax), the brightest thing in the frame — lit, never neon
  const cupLamp = new THREE.PointLight(0xffe2b8, 0, 9, 0);
  cupLamp.position.set(CX + 0.6, 2.6, 3.4);
  cupPv.add(cupLamp);

  // the piston (stainless): from inside the cup to the hot seat's spider (151.2); it slides home as the parts come out
  const pisPv = part("piston");
  const PIS_X = 147.8, PIS_TIP = 151.2;
  const PIS = [[0, 0], [0.25, 0], [0.25, 3.2], [0.17, 3.38], [0, 3.4]];
  const pisMesh = put(pisPv, turned(PIS, 32, 0.02), steelOf(0xd4d8dc, 0.16), PIS_X);
  capOn(pisMesh, PIS, capSteel);

  // the seats: brass rings, each with its conical face toward the spool; the hot one carries the piston's spider
  const calcMat = cuttable(solid(0xc6bea9, { rough: 0.98, opacity: 0.999 })); // retouche 13/12: grey-beige, not a white roll
  calcMat.userData.finish = false;
  const calcMeshes = [];
  const scPv = part("siegeChaud");
  const SC = [[1.1, -0.3], [1.8, -0.3], [1.8, 0.3], [1.45, 0.3], [1.1, 0.05]];
  const HUB = [[0, -0.3], [0.42, -0.3], [0.42, 0.3], [0, 0.3]];
  const scMat = brassOf();
  const scMesh = put(scPv, merge([turned(SC, 72, 0.03), turned(HUB, 32, 0.04), ...around(box(0.8, 0.5, 0.26, 0.06), 3, 0.78, -0.05, Math.PI / 2)]), scMat, CARTRIDGE.siegeChaud);
  capOn(scMesh, SC);
  capOn(scMesh, HUB);
  calcMeshes.push(put(scPv, crust([[1.12, 0.3], [1.44, 0.3], [1.44, 0.4], [1.12, 0.4]], 0.09, true), calcMat, CARTRIDGE.siegeChaud, { cast: false }));
  const hotRingMat = glow(BRAND.veille, 0);
  const hotRing = [true, false].map((b) => put(scPv, halfRing(1.3, 0.065, b), hotRingMat, CARTRIDGE.siegeChaud + 0.33, { cast: false }));
  const sfPv = part("siegeFroid");
  const SF = [[1.1, -0.05], [1.45, -0.3], [1.8, -0.3], [1.8, 0.3], [1.1, 0.3]];
  const sfMesh = put(sfPv, turned(SF, 72, 0.03), brassOf(), CARTRIDGE.siegeFroid);
  capOn(sfMesh, SF);
  const sfCrust = put(sfPv, crust([[1.12, 0.3], [1.44, 0.3], [1.44, 0.4], [1.12, 0.4]], 0.09, true), calcMat, CARTRIDGE.siegeFroid, { cast: false });
  sfCrust.scale.y = -1; // on the face toward the spool (−x)
  calcMeshes.push(sfCrust);
  const coldRingMat = glow(BRAND.veille, 0);
  const coldRing = [true, false].map((b) => put(sfPv, halfRing(1.3, 0.065, b), coldRingMat, CARTRIDGE.siegeFroid - 0.33, { cast: false }));

  // THE SPOOL (tiroir): a brass sleeve, chamfered, its four slots (dark), the cold water goes through its bore
  const tiPv = part("tiroir");
  const TI = [[1.0, -1.1], [1.38, -1.1], [1.5, -0.95], [1.5, 0.95], [1.38, 1.1], [1.0, 1.1]];
  const tiMesh = put(tiPv, turned(TI, 96, 0.03), brassOf(), CARTRIDGE.tiroir);
  capOn(tiMesh, TI);
  put(tiPv, merge(around(box(0.08, 1.1, 0.55, 0.03), 4, 1.5, 0, Math.PI / 4)), darkOf(0x15171a, 0.6), CARTRIDGE.tiroir, { cast: false });
  calcMeshes.push(put(tiPv, crust([[1.5, -0.9], [1.56, -0.9], [1.56, -0.6], [1.56, -0.3], [1.56, 0], [1.56, 0.3], [1.56, 0.6], [1.56, 0.9], [1.5, 0.9]], 0.1, false, 96), calcMat, CARTRIDGE.tiroir, { cast: false }));

  // the head of the cartridge: the brass sleeve, its windows, two black O-rings, the splined spindle
  const tePv = part("tete");
  const TE = [[0.6, -1.5], [1.75, -1.5], [1.75, 1.5], [1.2, 1.5], [1.2, 1.62], [0.62, 1.62]];
  const SPIN = [[0, 1.5], [0.55, 1.5], [0.55, 3.3], [0.45, 3.4], [0, 3.4]];
  const teMesh = put(tePv, merge([turned(TE, 72, 0.05), turned(SPIN, 32, 0.03), ...around(box(0.16, 1.7, 0.16, 0.04), 12, 0.57, 2.45)]), brassOf(), CARTRIDGE.tete);
  capOn(teMesh, TE);
  capOn(teMesh, SPIN);
  put(tePv, merge(around(box(0.08, 0.7, 0.9, 0.03), 4, 1.75, 0.75, Math.PI / 4)), darkOf(0x15171a, 0.6), CARTRIDGE.tete, { cast: false });
  put(tePv, merge([ring(1.7, 0.14, 48).translate(0, -1.0, 0), ring(1.7, 0.14, 48).translate(0, -0.35, 0)]), darkOf(0x121314, 0.5), CARTRIDGE.tete);

  // the ring nut: six-sided brass
  const baPv = part("bague");
  const BA = [[0.75, -0.75], [2.2, -0.75], [2.2, 0.75], [0.75, 0.75]];
  const baMesh = put(baPv, turned(BA, 6, 0.1), brassOf(), CARTRIDGE.bague);
  capOn(baMesh, BA);

  /* ════ THE WATER (see / section): feeders along the bar, the sheet in each gap, the mixed water ════ */
  const hotW = waterMat(BRAND.signal, 1.6), coldW = waterMat(BRAND.ink, 1.6), hotS = waterMat(BRAND.signal, 1.2), coldS = waterMat(BRAND.ink, 1.2), mixW = waterMat(BRAND.ink, 1.9), boreW = waterMat(BRAND.ink, 1.2);
  const HOT_SEAT = CARTRIDGE.siegeChaud + 0.3, COLD_SEAT = CARTRIDGE.siegeFroid - 0.3; // the seat faces (151.8, 155.2)
  put(barPv, new THREE.CylinderGeometry(0.24, 0.24, HOT_SEAT - MIXER.hotIn[0], 16), hotW, (HOT_SEAT + MIXER.hotIn[0]) / 2, { y: -2.0, z: -0.3 });
  put(barPv, new THREE.CylinderGeometry(0.24, 0.24, COLD_SEAT + 0.3 - MIXER.coldIn[0], 16), coldW, (COLD_SEAT + 0.3 + MIXER.coldIn[0]) / 2, { y: 2.0, z: -0.3 });
  const hotSheet = put(barPv, new THREE.PlaneGeometry(1, 3.9), hotS, HOT_SEAT, { axis: false, z: 0.03, y: -0.15 });
  const coldSheet = put(barPv, new THREE.PlaneGeometry(1, 3.9), coldS, COLD_SEAT, { axis: false, z: 0.03, y: 0.15 });
  put(barPv, new THREE.CylinderGeometry(1.75, 1.75, HOT_SEAT - 118, 48, 1, true, Math.PI, Math.PI), mixW, (HOT_SEAT + 118) / 2);
  put(barPv, new THREE.CylinderGeometry(0.5, 0.5, 2.6, 16), mixW, MIXER.outlet[0], { axis: false, y: 2.9, z: -0.25 });
  const boreWater = put(tiPv, new THREE.CylinderGeometry(0.97, 0.97, 2.2, 32, 1, true, Math.PI, Math.PI), boreW, CARTRIDGE.tiroir);
  void boreWater;

  /* ── anchors ── */
  const A = {
    mixer: anchor(group, ...MIXER.centre),
    handle: anchor(parts.manette, MIXER.tempHandle.x[1], AY, AZ),
    flowHandle: anchor(group, MIXER.flowHandle.x[0], AY, AZ),
    hotIn: anchor(group, ...MIXER.hotIn),
    coldIn: anchor(group, ...MIXER.coldIn),
    column: anchor(group, COLUMN.x, 155, COLUMN.z),
    head: anchor(group, HEAD.at[0], HEAD.at[1] - 0.6, HEAD.at[2] + 0.1),
    cartridge: anchor(group, (CARTRIDGE.ressort + CARTRIDGE.bague) / 2, AY, AZ),
  };
  const AT = { piston: PIS_TIP, coupelle: CX - 0.3, ressort: SPRING_X + SPRING_L / 2 };
  for (const k of Object.keys(EXPLODE)) A[k] = anchor(parts[k], AT[k] ?? CARTRIDGE[k], AY, AZ);

  const KEYS = Object.keys(EXPLODE);
  const E = {};
  const FADE = [barMat, grooveMat, manMat];
  let capsOn = false, calcOn = null, envFrom = null;
  const envMats = () => [...dimmed.map((d) => d[0]), waxMat, waxCap, calcMat, hotPaint];
  const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  return {
    group, parts, A,
    update(p, time, px) {
      void px;
      const see = clamp01(p.see), sec = clamp01(p.section), ex = clamp01(p.explode), melt = clamp01(p.melt);
      const sp = Math.max(-1, Math.min(1, p.spool));
      const f = 0.6 + 0.4 * clamp01(p.room);
      // the room's panorama, on each material (scene.environment would force scene.environmentIntensity on all of them):
      // the chrome mirrors the bathroom at its own strength. Once, as soon as world.js has hung the panorama.
      if (envFrom === null && group.parent && group.parent.environment) {
        envFrom = group.parent.environment;
        for (const m of envMats()) { m.envMap = envFrom; m.needsUpdate = true; }
      }
      TAME.value = smooth(0.75, 0.95, clamp01(p.room));
      bench.intensity = 1.5 * clamp01((1 - clamp01(p.room)) / 0.65);
      winEdge.intensity = 3.2 * smooth(0.5, 0.9, ex) * clamp01((1 - clamp01(p.room)) / 0.65);
      for (let i = 0; i < dimmed.length; i++) dimmed[i][0].color.copy(dimmed[i][1]).multiplyScalar(f);

      /* the exploded view, and the mechanism while assembled */
      for (let i = 0; i < KEYS.length; i++) {
        const k = KEYS[i];
        E[k] = explodeOf(ex, k);
        parts[k].position.x = (DX[k] ?? EXPLODE[k].dx) * E[k];
      }
      const d = sp * SHIFT; // + toward the hot seat (−x)
      parts.coupelle.position.x -= d * (1 - E.coupelle);
      parts.tiroir.position.x -= d * (1 - E.tiroir);
      parts.piston.position.x -= 1.7 * E.piston; // slides home into its cup once out
      // out of the bar (nothing to bear on), the swelling wax pushes the piston out of its cup: « la cire gonfle » reads
      parts.piston.position.x += 0.9 * melt * smooth(0.02, 0.12, E.piston);
      springMesh.scale.y = (SPRING_L - d * (1 - E.ressort)) / SPRING_L;
      manRot.rotation.x = (clamp01(p.knob) - 0.5) * 1.5 * Math.PI + (EXPLODE.manette.turn || 0) * TAU * E.manette;

      /* the cut: a plane from the front (z AZ + 5.5) to the axis */
      CUT.value = AZ + 0.004 + (1 - sec) * 5.5;
      const wantCaps = sec > 0.985;
      bore.visible = manBore.visible = sec > 0.004;
      mouth.visible = sec <= 0.004 && ex > 0.02;
      if (wantCaps !== capsOn) {
        capsOn = wantCaps;
        for (let i = 0; i < caps.length; i++) caps[i].visible = wantCaps;
      }

      /* the glass: the chrome of the bar and the handle fades, the shell comes — only to see in; once cut, solid metal again */
      const sk = 1 - see * (1 - sec);
      for (let i = 0; i < FADE.length; i++) {
        const m = FADE[i];
        const tr = sk < 0.999;
        if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
        m.opacity = sk;
        m.depthWrite = sk > 0.5;
      }
      barMesh.visible = barTrim.visible = index.visible = manMesh.visible = manFace.visible = sk > 0.004;
      glassMat.uniforms.uAmount.value = see * (1 - sec);

      /* the wax: pale and matte → dark amber, glossy, swollen; the heart glows veille */
      const lw = clamp01(p.litWax);
      waxMat.color.lerpColors(WAX0, WAX1, melt); // the heart: never dimmed with the room
      waxCap.color.copy(waxMat.color);
      waxMat.roughness = waxCap.roughness = 0.85 - 0.72 * melt;
      domeMesh.scale.y = membMesh.scale.y = 0.25 + 0.95 * melt;
      cupLamp.intensity = 1.6 * lw;
      const neon = 1.8 * lw * smooth(0.12, 0.6, melt);
      setGlow(lipMat, neon);
      lipBack.visible = neon > 0.004;
      lipFront.visible = neon > 0.004 && sec < 0.5;
      /* the closed seat: a veille ring where the spool claps on it (the system has acted) */
      const hk = 2.0 * smooth(0.8, 1, sp), ck = 2.0 * smooth(0.8, 1, -sp);
      setGlow(hotRingMat, hk);
      setGlow(coldRingMat, ck);
      hotRing[0].visible = hk > 0.004; hotRing[1].visible = hk > 0.004 && sec < 0.5;
      coldRing[0].visible = ck > 0.004; coldRing[1].visible = ck > 0.004 && sec < 0.5;

      /* limescale */
      const calc = clamp01(p.calc);
      const cOn = calc > 0.004;
      if (cOn !== calcOn) {
        calcOn = cOn;
        for (let i = 0; i < calcMeshes.length; i++) calcMeshes[i].visible = cOn;
      }
      calcMat.opacity = calc;
      calcMat.depthWrite = calc > 0.5;

      /* the ring on watch, the hot eccentric's paint */
      setGlow(ringMat, 1.5 * clamp01(p.litHandle));
      ringMesh.visible = p.litHandle > 0.004;
      const hot = clamp01(p.hot), cold = clamp01(p.cold);
      hotPaint.color.lerpColors(GREY, SIGNAL, hot).multiplyScalar(f);
      hotPaint.emissiveIntensity = 0.12 * hot;

      /* the water */
      const inside = Math.max(see, sec) * (1 - clamp01(ex * 4));
      const kW = 0.8 * inside;
      const hotGap = Math.max(0, 0.6 - d), coldGap = Math.max(0, 0.6 + d);
      // the feeders stay quiet (the white one blooms first); the sheet in each gap is what the eye must find
      hotW.uniforms.uK.value = 0.7 * kW * hot;
      coldW.uniforms.uK.value = 0.3 * kW * cold;
      hotS.uniforms.uK.value = 1.1 * kW * hot;
      coldS.uniforms.uK.value = 0.6 * kW * cold;
      boreW.uniforms.uK.value = 0.25 * kW * cold * clamp01(coldGap / 0.3);
      hotSheet.scale.x = Math.max(0.001, hotGap);
      hotSheet.position.x = HOT_SEAT + hotGap / 2;
      hotSheet.visible = hotGap > 0.02;
      coldSheet.scale.x = Math.max(0.001, coldGap);
      coldSheet.position.x = COLD_SEAT - coldGap / 2;
      coldSheet.visible = coldGap > 0.02;
      const safe = clamp01(p.safe);
      TMP.lerpColors(INK, SIGNAL, clamp01(p.heat)).lerp(VEILLE, safe);
      mixW.uniforms.uColor.value.copy(TMP);
      mixW.uniforms.uK.value = 0.18 * kW * Math.max(0.35, Math.max(hot, cold));
      const ph = time * 1.9;
      hotW.uniforms.uPhase.value = ph;
      coldW.uniforms.uPhase.value = ph;
      hotS.uniforms.uPhase.value = ph;
      coldS.uniforms.uPhase.value = ph;
      boreW.uniforms.uPhase.value = -ph;
      mixW.uniforms.uPhase.value = -ph;

      /* the chute: the path of the water that touches you */
      colMat.emissive.copy(VEILLE).multiplyScalar(0.45 * safe);
    },
  };
}
