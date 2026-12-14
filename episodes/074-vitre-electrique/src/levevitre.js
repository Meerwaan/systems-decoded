// DOSSIER 074 — THE SYSTEM (docs/074-decors.md › levevitre.js; journal docs/journal/074-levevitre.md): the window glass, the
// cable window regulator and the door ECU, SOLID, at true scale, in DOOR-LOCAL coordinates (x, y the world's, z = u along the
// door, 0 at the hinges; world.js sets group.position.z = SLOT[slot]). Three greys (light steel and cream nylon, mid zinc,
// dark plastic), fine light edges, metal ≤ 0.5; the neon only on what changes state (the motor, the ECU's board, the pulses
// of its listening, the gauge's excess and reference).
//   · THE GLASS: tinted toughened glass 4.5 mm, its true outline (the rear edge slanted with the frame), a slight bow; two
//     layers — a tint that MULTIPLIES what is behind it (it never greys the sun out) and a black mirror that ADDS the
//     street's panorama (scene.environment) and the studio's highlights; its polished top edge drawn as a light line.
//   · THE REGULATOR (AN7559 fig. 2, EP1271739, sizes reconstituted): two stamped steel rails along the glass's lean, their
//     nylon pulleys and brackets; a carriage on each (POM slider, steel clamp, rubber pads) gripping the glass's bottom edge;
//     the steel cable in its loop — sheath 1 drum → top of rail A, bare down rail A, the diagonal to the top of rail B, bare
//     down rail B, sheath 2 back to the drum — its lay drawn as faint bands that run with the glass; the drum (grooved, the
//     cable wound on it) in its housing; the cream nylon worm wheel; the worm on the shaft of the DC motor (zinc can, plastic
//     brush cap, connector); the lead from the motor to the door ECU (dark housing, a lid that slides up, the board: relays,
//     a chip, capacitors, its traces which light up).
//   · the current gauge (a slim instrument clipped to the motor's lead: anodised frame, a bar, the green reference, the
//     ink limit line at its top), the 10 kg cast-iron kettlebell hung from a test clamp on the glass's top edge, the test rod.
//
//   buildLeveVitre() → { group, parts, A, update(p, time, px) }
//   parts  pane, rails, drum, gear, motor, ecu, gauge, kg, rod (makePart groups, own materials)
//   A      glassTop, motor, worm, drum, cable, ecu, gauge, kg (+ board, lead: the ECU's board face, the lead's middle)
//   p      slot glass rpm amps ref gauge litMotor litECU listen explode kg rod cabin mood
//          · glass: the glass's height, the carriages, the cable's lay, the drum's, wheel's and worm's angles (REG.ratio)
//          · rpm: how the worm LOOKS (a spin on top of what `glass` says: its sign is the direction)
//          · explode: cap, motor (+ worm), gear (wheel), drum apart along the motor's axis (u), the glass up out of its carriages
//          · litECU also slides the ECU's lid up (the board shows when the heart lights; 1.6 the reversal's flash)
//   Nothing is allocated in update.
import * as THREE from "three";
import { solid, glow, box, cyl, lathe, plate, makePart, addMesh, setPartOpacity, edgesOf, mergeGeometries } from "@kit/build3d.js";
import { GLASS, topY, glassX, DOOR, REG, GAUGE, KG, ROD, EXPLODE } from "./plan.js";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const VEILLE = 0x5cffb0;
const SIGNAL = 0xff5b2e;
const LEAN = Math.atan(GLASS.lean);
/** The gauge is drawn 2.5 cm aft of GAUGE.u: at u 66 it ran through the ECU's box (u 57.5 … 66.5). */
const GAUGE_DU = 0; // GAUGE.u is now 68.5 in plan.js
/** The drive's axis line (motor, worm, wheel), a hair inboard of the drum. */
const AX = 73.8;
const WORM_Y = REG.motor.y;
const TRAVEL = GLASS.travel; // cm of cable per full stroke
/** « on l'ouvre » — the cascade on THE MOTOR'S AXIS (retouche 13/12, passe 3/3): the drive is lifted off the panel (−x) and
 *  comes apart along the motor's shaft (u), the outermost first, from « ouvre »: the brush cap (the Hall pickup inside it,
 *  the magnet on the shaft's end bared), the motor and its worm, the worm wheel, the drum. One part every XSTEP of
 *  `explode` (0.08 s), each over XSPAN (power3.out). The ECU stays on its strap, its lid shut (the heart comes on « cœur »).
 *  [dx, dy, du] at the end of the run. Solved on VIEW.exploded → explodedClose: drum | wheel | worm + can | cap, ≥ 70 % wide. */
const XORDER = ["cap", "motor", "gear", "drum"];
// passe 4 (13/12): tighter (the drive on ≥ 70 % of a CLOSE frame: each part bigger), one part every 0.15 s (XSTEP 0.107 of
// a 1.4 s `explode`), each over 0.98 s, power2.out: at 17.85 the drum is still coming out (17.2 ≠ 17.85)
const XP = { cap: [-17, 12, -10], motor: [-17, 12, -14], gear: [-16.5, 12, -19], drum: [-16.5, 12, -25] }; // dy 12 over the bench, dx −17 well in front of the panel, du −18 overall: its dark access hole behind (passe 4)
const XSTEP = 0.107, XSPAN = 0.7;
function exL(part, e) {
  const t = clamp01((e - XORDER.indexOf(part) * XSTEP) / XSPAN);
  return 1 - Math.pow(1 - t, 2);
}

// the explode, without allocating (plan.js explodeOf returns an array)
function exA(part, e) {
  const i = EXPLODE.order.indexOf(part);
  const t = clamp01((e - i * EXPLODE.step) / EXPLODE.span);
  return 1 - Math.pow(1 - t, 3);
}

/* ───────────────────────── geometry helpers (build time only) */
const alongX = (g) => g.rotateZ(-Math.PI / 2); // a y-axis piece turned onto x
const alongU = (g) => g.rotateX(Math.PI / 2); //  a y-axis piece turned onto u (z)
const at = (g, x, y, u) => g.translate(x, y, u);
/** A box from corner ranges. */
const boxR = ([x0, x1], [y0, y1], [u0, u1], r = 0.12) => at(box(x1 - x0, y1 - y0, u1 - u0, r), (x0 + x1) / 2, (y0 + y1) / 2, (u0 + u1) / 2);
/** A closed polygon with its corners rounded (r cm, `steps` facets). */
function rounded(pts, r, steps = 4) {
  const out = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], p = pts[i], b = pts[(i + 1) % n];
    const ua = [a[0] - p[0], a[1] - p[1]], ub = [b[0] - p[0], b[1] - p[1]];
    const la = Math.hypot(...ua), lb = Math.hypot(...ub);
    const k = Math.min(r, la / 2.2, lb / 2.2);
    const p0 = [p[0] + (ua[0] / la) * k, p[1] + (ua[1] / la) * k], p1 = [p[0] + (ub[0] / lb) * k, p[1] + (ub[1] / lb) * k];
    for (let s = 0; s <= steps; s++) {
      const t = s / steps; // quadratic Bézier p0 → p → p1
      const w0 = (1 - t) * (1 - t), w1 = 2 * t * (1 - t), w2 = t * t;
      out.push([w0 * p0[0] + w1 * p[0] + w2 * p1[0], w0 * p0[1] + w1 * p[1] + w2 * p1[1]]);
    }
  }
  return out;
}
/** A unit-length cylinder (y −0.5 … 0.5) set between two points: a cable, a strap, a lead. */
function between(mesh, a, b) {
  const d = new THREE.Vector3().subVectors(b, a);
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  mesh.scale.set(1, d.length(), 1);
  return d.length();
}
/** A tube along points (CatmullRom), with `aW` = 0 … 1 along it (what the warp reads). */
function tube(points, r, seg = 48, radial = 10) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  const g = new THREE.TubeGeometry(curve, seg, r, radial, false);
  const uv = g.attributes.uv;
  const w = new Float32Array(uv.count);
  for (let i = 0; i < uv.count; i++) w[i] = uv.getX(i);
  g.setAttribute("aW", new THREE.BufferAttribute(w, 1));
  return { g, curve };
}
/** A solid whose vertices move by mix(uA, uB, aW): a sheath or a lead whose ends ride two parts of the exploded view. */
function warp(mat, U) {
  const prior = mat.onBeforeCompile;
  mat.onBeforeCompile = function (sh, r) {
    prior?.call(this, sh, r);
    sh.uniforms.uA = U.uA; sh.uniforms.uB = U.uB;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aW;\nuniform vec3 uA, uB;")
      .replace("#include <project_vertex>", "transformed += mix(uA, uB, aW);\n#include <project_vertex>");
  };
  mat.customProgramCacheKey = () => "sd074-warp";
  return mat;
}

/* ───────────────────────── canvases (the ECU's board), drawn once */
function boardCanvases() {
  if (typeof document === "undefined") return null;
  const S = 256;
  const mk = () => { const c = document.createElement("canvas"); c.width = c.height = S; return c; };
  const base = mk(), lit = mk();
  const b = base.getContext("2d"), l = lit.getContext("2d");
  b.fillStyle = "#7a7a7a"; b.fillRect(0, 0, S, S);
  l.fillStyle = "#000"; l.fillRect(0, 0, S, S);
  // traces: a seeded, fixed layout (no Math.random): buses from the connector to the chip and the relays
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const draw = (ctx, col, w) => {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.lineJoin = "round";
    s = 7;
    for (let i = 0; i < 26; i++) {
      const y0 = 30 + i * 7.5;
      const x1 = 40 + rnd() * 60, y1 = 60 + rnd() * 140, x2 = 150 + rnd() * 80;
      ctx.beginPath(); ctx.moveTo(14, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1 + Math.abs(y1 - y0) * 0.4, y1); ctx.lineTo(x2, y1); ctx.stroke();
    }
    ctx.fillStyle = col;
    s = 11;
    for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.arc(30 + rnd() * 200, 20 + rnd() * 216, w * 1.6, 0, 6.3); ctx.fill(); }
  };
  draw(b, "#b2b2b2", 3);
  draw(l, "#ffffff", 3);
  const t1 = new THREE.CanvasTexture(base), t2 = new THREE.CanvasTexture(lit);
  t1.colorSpace = THREE.SRGBColorSpace; t2.colorSpace = THREE.SRGBColorSpace;
  t1.anisotropy = t2.anisotropy = 4;
  return { map: t1, emissiveMap: t2 };
}

export function buildLeveVitre() {
  const group = new THREE.Group();
  group.name = "levevitre";
  const A = {};
  const parts = {};
  const part = (name) => { const g = makePart(name); group.add(g); parts[name] = g; return g; };
  // a group inside a part (it turns or slides on its own) that shares the part's materials: addMesh and setPartOpacity see it
  const sub = (owner) => { const g = new THREE.Group(); g.userData.part = owner.userData.part; owner.add(g); return g; };
  // materials: one set per part (a part that fades must not take its neighbours with it)
  // env kept low: the street's panorama holds the sun, and a polished can turned into a white blob (planche a)
  const steel = (o = {}) => solid(o.c ?? 0xbfc2c4, { rough: Math.max(0.36, o.rough ?? 0.36), metal: 0.45, env: 0.5 });
  const zinc = (o = {}) => solid(o.c ?? 0x9a9ea2, { rough: Math.max(0.42, o.rough ?? 0.44), metal: 0.4, env: 0.45 });
  const dark = (o = {}) => solid(o.c ?? 0x3b3e42, { rough: o.rough ?? 0.5, coat: o.coat ?? 0.2, coatRough: 0.4 });
  const cream = (o = {}) => solid(o.c ?? 0xdcd6ca, { rough: o.rough ?? 0.42, coat: 0.25, coatRough: 0.35 });
  const rubber = () => solid(0x26282a, { rough: 0.85 });
  const SOFT = { edgeOpacity: 0.5 };

  /* ── THE GLASS ───────────────────────────────────────────────────────── */
  const pane = part("pane");
  // its outline in (u, y from the top edge): the top from u 5 to 75.6, the rear edge slanted like the frame, down to u 91
  const H = GLASS.height;
  const outline = rounded([[GLASS.u[0], -H], [GLASS.u[1], -H], [GLASS.u[1], -37], [75.6, 0], [GLASS.u[0], 0]], 2.2, 4);
  const paneGeo = plate(outline, GLASS.thick, { bevel: 0.12, round: 2 });
  paneGeo.translate(0, 0, -GLASS.thick / 2).rotateY(-Math.PI / 2); // (u, y, t) → x = −t, y, z = u
  const bow = (g) => { // a slight bow along the door, outward at its middle (the panorama slides across it)
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const k = (pos.getZ(i) - 48) / 44; pos.setX(i, pos.getX(i) + 0.9 * (1 - k * k)); }
    pos.needsUpdate = true;
  };
  bow(paneGeo); bow(paneGeo.userData.edges); paneGeo.computeVertexNormals();
  const tint = new THREE.MeshBasicMaterial({ color: 0xd3e2db, transparent: true, depthWrite: false, fog: false });
  tint.blending = THREE.CustomBlending; tint.blendEquation = THREE.AddEquation;
  tint.blendSrc = THREE.ZeroFactor; tint.blendDst = THREE.SrcColorFactor; // multiplies what is behind: a tint, never a veil
  const mirror = solid(0x000000, { rough: 0.04, metal: 0, env: 3.2 });
  mirror.transparent = true; mirror.depthWrite = false; mirror.blending = THREE.AdditiveBlending; mirror.userData.finish = false;
  const tintMesh = new THREE.Mesh(paneGeo, tint); tintMesh.renderOrder = 5;
  const mirrorMesh = new THREE.Mesh(paneGeo, mirror); mirrorMesh.renderOrder = 6;
  const paneEdges = edgesOf(paneGeo, { color: 0xe9e4d8, width: 2, opacity: 0.55, threshold: 30 });
  pane.add(tintMesh, mirrorMesh, paneEdges);
  // the glass casts no shadow, for any light: the cabin's sun gets in through it (retouche 13/12)
  for (const m of [tintMesh, mirrorMesh, paneEdges]) { m.castShadow = false; m.receiveShadow = false; }
  pane.rotation.z = LEAN;
  A.glassTop = new THREE.Object3D(); A.glassTop.position.set(0, 0, 48); pane.add(A.glassTop);

  /* ── THE RAILS, PULLEYS, CARRIAGES, CABLE ────────────────────────────── */
  const rails = part("rails");
  const railM = solid(0xb9bdc0, { rough: 0.46, metal: 0.3, env: 0.5 }); // galvanised, satin: a rail polished like the can read black
  const pulleyM = cream({ c: 0xd8d2c4 });
  const bracketM = zinc({ c: 0x8d9195 });
  const sliderM = dark({ c: 0x2f3236, rough: 0.6, coat: 0 });
  const clampM = steel({ c: 0xc4c7c9 });
  const padM = rubber();
  const [ry0, ry1] = REG.rails.y;
  const RL = ry1 - ry0;
  const railX = (y) => glassX(y) - 1.4; // the rail's web, inboard of the glass
  const cableX = (y) => glassX(y) - 2.6; // the bare cable runs just inboard of the rail
  const carriages = [];
  for (const u of REG.rails.u) {
    const rail = sub(rails);
    // a stamped U channel, open toward the glass: web + two flanges, its ends rolled over
    const w = REG.rails.w, dpt = REG.rails.depth;
    const ch = mergeGeometries([
      boxR([-0.15, 0.15], [-RL / 2, RL / 2], [-w / 2, w / 2], 0.08),
      boxR([0.15, dpt], [-RL / 2, RL / 2], [-w / 2, -w / 2 + 0.28], 0.08),
      boxR([0.15, dpt], [-RL / 2, RL / 2], [w / 2 - 0.28, w / 2], 0.08),
    ]);
    addMesh(rail, ch, railM, SOFT);
    // brackets to the inner panel (top, bottom): a stamped tab with a bolt head
    for (const yy of [RL / 2 - 4, -RL / 2 + 4]) {
      addMesh(rail, boxR([-(glassX(ry0 + RL / 2 + yy) - 1.4 - DOOR.inner - 0.4), -0.1], [yy - 1.6, yy + 1.6], [-w / 2 - 1.2, w / 2 + 1.2], 0.1), bracketM, SOFT);
      addMesh(rail, alongX(cyl(0.65, 0.5, 0.12, 6)).translate(-0.4, yy, -w / 2 - 0.6), bracketM, { edges: false });
    }
    // the pulleys, top and bottom, axis across the door (x): cream nylon, a steel pin
    for (const yy of [RL / 2 - 1.7, -RL / 2 + 1.7]) {
      addMesh(rail, alongX(cyl(1.55, 1.0, 0.18, 32)).translate(-0.9, yy, 0), pulleyM, SOFT);
      addMesh(rail, alongX(cyl(0.45, 1.5, 0.1, 16)).translate(-0.9, yy, 0), clampM, { edges: false });
      addMesh(rail, boxR([-0.1, 1.4], [yy - 2, yy + 2], [-w / 2 - 0.2, w / 2 + 0.2], 0.15), sliderM, SOFT); // its cap
    }
    rail.position.set(railX(ry0 + RL / 2), ry0 + RL / 2, u);
    rail.rotation.z = LEAN;
    // the carriage: a slider on the rail, a steel clamp holding the glass between two rubber pads, two bolts
    const car = sub(rails);
    const gx = 1.4; // from the rail's web to the glass's mid-plane
    addMesh(car, boxR([-0.6, 1.0], [-3.2, 3.2], [-2.0, 2.0], 0.3), sliderM, SOFT);
    addMesh(car, boxR([0.9, gx + 1.3], [-1.4, 2.6], [-2.6, 2.6], 0.2), clampM, SOFT);
    addMesh(car, boxR([gx - 0.55, gx - 0.24], [-0.8, 2.4], [-2.3, 2.3], 0.05), padM, { edges: false });
    addMesh(car, boxR([gx + 0.24, gx + 0.55], [-0.8, 2.4], [-2.3, 2.3], 0.05), padM, { edges: false });
    for (const du of [-1.4, 1.4]) addMesh(car, alongX(cyl(0.5, 0.5, 0.1, 6)).translate(gx + 1.5, 0.6, du), clampM, { edges: false });
    addMesh(car, alongX(cyl(0.42, 1.2, 0.1, 16)).translate(-1.2, 0, 0), clampM, { edges: false }); // the cable's crimp
    car.rotation.z = LEAN;
    car.userData.u = u;
    carriages.push(car);
  }
  // the bare cable: three straight runs with a lay that runs with the glass (shader bands), sheaths to the drum
  const travel = { value: 0 };
  const cableMat = (len, off) => {
    const m = solid(0xe2e3e0, { rough: 0.4, metal: 0.3, env: 0.5 });
    m.userData.finish = false;
    const U = { uLen: { value: len }, uOff: { value: off } };
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uLen = U.uLen; sh.uniforms.uOff = U.uOff; sh.uniforms.uTravel = travel;
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vLay;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLay = position.y + 0.5;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vLay;\nuniform float uLen, uOff, uTravel;")
        .replace("#include <color_fragment>", "#include <color_fragment>\n{ float s = fract((vLay * uLen + uOff + uTravel) / 3.6); diffuseColor.rgb *= 1.0 - 0.24 * smoothstep(0.32, 0.46, s) * (1.0 - smoothstep(0.8, 0.94, s)); }");
    };
    m.customProgramCacheKey = () => "sd074-lay";
    return m;
  };
  const CR = 0.4; // the cable's drawn radius (true Ø 3 mm would vanish at 270 px)
  const cyl1 = new THREE.CylinderGeometry(CR, CR, 1, 10, 1);
  const pA = (u, y, dx = 0) => new THREE.Vector3(cableX(y) + dx, y, u);
  const [uA, uB] = REG.rails.u;
  const PT = ry1 - 1.7, PB = ry0 + 1.7; // the pulleys' centres (inside the rails' ends: nothing stands above the belt)
  const runs = [[pA(uA, PT), pA(uA, PB)], [pA(uA, PB), pA(uB, PT)], [pA(uB, PT), pA(uB, PB)]];
  let cum = 0;
  for (const [a, b] of runs) {
    const len = a.distanceTo(b);
    const m = new THREE.Mesh(cyl1, cableMat(len, cum)); between(m, a, b); rails.add(m);
    m.castShadow = true; m.receiveShadow = true;
    rails.userData.part.mats.add(m.material);
    cum += len + 3;
  }
  A.cable = new THREE.Object3D(); A.cable.position.set(cableX(70), 70, uA); rails.add(A.cable);
  // the sheaths: from the rail ends to the drum's housing; their drum ends ride the drum's explode (warp)
  const D = REG.drum;
  const sheathU = { uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() } };
  const sheathM = warp(dark({ c: 0x232528, rough: 0.55, coat: 0.3 }), sheathU);
  const s1 = tube([[cableX(PT - 1.5) - 0.6, PT - 1.5, uA + 2.0], [cableX(PT - 6) - 0.9, PT - 6, uA + 6], [78.4, 74, 40], [77.4, D.y + 3.6, D.u - 2.2]], 0.5, 64);
  const s2 = tube([[cableX(PB + 1.5) - 0.6, PB + 1.5, uB - 2.0], [cableX(PB + 5) - 0.9, PB + 5, uB - 7], [78.2, 50, 57], [77.4, D.y - 3.6, D.u + 2.2]], 0.5, 64);
  for (const s of [s1, s2]) addMesh(rails, s.g, sheathM, { edges: false });
  // ferrules at the rail ends (steel caps)
  const ferM = steel({ c: 0xc9cbcc });
  for (const [s, end] of [[s1, 0], [s2, 0]]) {
    const p = s.curve.getPoint(end), t = s.curve.getTangent(end);
    const f = new THREE.Mesh(cyl(0.72, 1.8, 0.15, 20), ferM);
    f.position.copy(p).addScaledVector(t, 0.6); f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), t);
    rails.add(f); f.castShadow = true;
  }

  /* ── THE DRUM in its housing (part drum) ─────────────────────────────── */
  const drumP = part("drum");
  const housingM = dark({ c: 0x3e4246, rough: 0.5 });
  const drumM = zinc({ c: 0x8f9397, rough: 0.4 });
  const woundM = steel({ c: 0xcfd1d1, rough: 0.3 });
  // the housing: a cup open toward the cabin, two sheath sockets, two mounting ears
  const cup = lathe([[0, 0], [D.r + 1.8, 0], [D.r + 1.8, 2.8], [D.r + 1.2, 2.8], [D.r + 1.2, 0.5], [0, 0.5]], 64, { bevel: 0.15 });
  addMesh(drumP, at(alongX(cup).rotateZ(Math.PI), D.x + 2.0, D.y, D.u), housingM, SOFT);
  for (const sgn of [-1, 1]) {
    addMesh(drumP, at(alongU(cyl(0.95, 2.6, 0.15, 20)), D.x + 1.6, D.y + sgn * 3.6, D.u - sgn * 2.4), housingM, SOFT);
    addMesh(drumP, boxR([D.x + 1.4, D.x + 2.0], [D.y - 1.4, D.y + 1.4], sgn < 0 ? [D.u - 8.4, D.u - 4.6] : [D.u + 4.6, D.u + 8.4], 0.2), housingM, SOFT);
  }
  // the drum: grooved, the cable wound on it (rings), a key flat so its turn reads
  const drum = sub(drumP); drum.position.set(D.x, D.y, D.u);
  const prof = [[0, -D.w / 2], [D.r + 0.4, -D.w / 2]];
  for (let i = 0; i < 4; i++) { const y = -D.w / 2 + 0.2 + i * 0.4; prof.push([D.r, y + 0.05], [D.r - 0.25, y + 0.2], [D.r, y + 0.35]); }
  prof.push([D.r + 0.4, D.w / 2], [0, D.w / 2]);
  const drumGeo = alongX(lathe(prof, 64, { crease: 40 }));
  addMesh(drum, drumGeo, drumM, { edges: false });
  for (let i = 0; i < 3; i++) addMesh(drum, alongX(new THREE.TorusGeometry(D.r - 0.02, 0.17, 8, 48).rotateX(Math.PI / 2)).translate(-D.w / 2 + 0.45 + i * 0.45, 0, 0), woundM, { edges: false });
  A.drum = new THREE.Object3D(); drumP.add(A.drum); A.drum.position.set(D.x, D.y, D.u);
  // the sheaths' drum-end ferrules
  for (const s of [s1, s2]) {
    const p = s.curve.getPoint(1), t = s.curve.getTangent(1);
    const f = new THREE.Mesh(cyl(0.72, 1.6, 0.15, 20), steel({ c: 0xc9cbcc })); drumP.add(f);
    f.position.copy(p).addScaledVector(t, -0.5); f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), t);
    drumP.userData.part.mats.add(f.material); f.castShadow = true;
  }

  /* ── THE WORM WHEEL (part gear): cream nylon, 36 teeth, four windows so its turn reads ─ */
  const gearP = part("gear");
  const wheelM = cream({ c: 0xe2dccf });
  const hubM = steel({ c: 0xbabdbf });
  const W = REG.wheel.r;
  const teeth = 22, rr = W - 0.85; // passe 4: 36 → 22 deeper teeth, a tooth reads at 270 px on the éclaté
  const gs = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2, da = (Math.PI * 2) / teeth;
    const pts = [[rr, a0], [W, a0 + da * 0.3], [W, a0 + da * 0.55], [rr, a0 + da * 0.85]];
    pts.forEach(([r, a], k) => (i === 0 && k === 0 ? gs.moveTo(r * Math.cos(a), r * Math.sin(a)) : gs.lineTo(r * Math.cos(a), r * Math.sin(a))));
  }
  gs.closePath();
  for (let k = 0; k < 4; k++) {
    const h = new THREE.Path(), a = (k / 4) * Math.PI * 2 + 0.3;
    const c = [Math.cos(a) * 1.85, Math.sin(a) * 1.85];
    h.absarc(c[0], c[1], 0.62, 0, Math.PI * 2, true);
    gs.holes.push(h);
  }
  const wheelGeo = plate(gs, 1.5, { bevel: 0.08, round: 1, curveSegments: 12 }).translate(0, 0, -0.75).rotateY(Math.PI / 2); // axis along x
  const wheel = sub(gearP); wheel.position.set(AX, D.y, D.u);
  addMesh(wheel, wheelGeo, wheelM, { edgeOpacity: 0.55, threshold: 40 });
  addMesh(wheel, alongX(cyl(0.95, 2.2, 0.15, 24)), hubM, SOFT);
  addMesh(wheel, boxR([-1.15, -0.95], [-0.2, 0.2], [-0.8, 0.8], 0.05), hubM, { edges: false }); // the hub's slot: its turn reads
  addMesh(wheel, boxR([-0.85, -0.7], [1.0, 3.0], [-0.22, 0.22], 0.05), hubM, { edges: false }); // a spoke mark

  /* ── THE MOTOR and its WORM (part motor) ─────────────────────────────── */
  const motorP = part("motor");
  const canM = zinc({ c: 0x8e9296, rough: 0.46 });
  canM.emissive = new THREE.Color(VEILLE); canM.emissiveIntensity = 0;
  canM.userData.finish = false; // the stage's machining rings striped a drawn can (planche d)
  const capM = dark({ c: 0x34373b, rough: 0.55 });
  const flangeM = zinc({ c: 0x8b8f93, rough: 0.42 });
  const wormM = steel({ c: 0xc6c9ca, rough: 0.26 });
  const pinM = steel({ c: 0xd8d6cf, rough: 0.3 });
  const M = REG.motor, MR = M.r;
  const mu0 = M.u[0], mu1 = M.u[1];
  // flange (mounting plate with two ears), can (rolled edge, a crimp groove), brush cap, connector
  addMesh(motorP, boxR([AX - 0.4, AX + 0.4], [WORM_Y - 3.6, WORM_Y + 3.6], [mu0, mu0 + 0.45], 0.15), flangeM, SOFT);
  for (const sg of [-1, 1]) addMesh(motorP, alongU(cyl(0.45, 0.6, 0.1, 6)).translate(AX, WORM_Y + sg * 3.0, mu0 + 0.7), flangeM, { edges: false });
  const canLen = 8.0;
  const canProf = [[0, 0], [MR - 0.3, 0], [MR, 0.3], [MR, 3.2], [MR - 0.12, 3.35], [MR, 3.5], [MR, canLen - 0.3], [MR - 0.3, canLen], [0, canLen]];
  const can = addMesh(motorP, at(alongU(lathe(canProf, 64, { bevel: 0.1 })), AX, WORM_Y, mu0 + 0.45), canM, SOFT);
  const capLen = mu1 - (mu0 + 0.45 + canLen);
  const cap0 = mu1 - capLen; // the can's rear face, where the cap sits
  // the brush cap (passe 3/3): a cup open toward the can, it leaves first along the motor's axis (capG). Inside it, facing
  // the shaft's end, THE HALL PICKUP (a small board, its chip): the ECU counts the motor's turns with it. On the shaft's
  // end, the ring magnet it reads. Both hidden inside the cap and the can when assembled.
  const capG = sub(motorP);
  const cupM = solid(0x34373b, { rough: 0.55, coat: 0.2, coatRough: 0.4, double: true });
  const cr = MR - 0.25, ci = MR - 0.55, back = capLen - 0.4;
  addMesh(capG, at(alongU(lathe([[0, back], [ci, back], [ci, 0.05], [ci + 0.15, 0], [cr, 0.05], [cr, capLen - 0.3], [cr - 0.3, capLen], [0, capLen]], 48, { bevel: 0.05 })), AX, WORM_Y, cap0), cupM, SOFT);
  addMesh(capG, boxR([AX - 1.2, AX + 1.2], [WORM_Y + MR - 0.6, WORM_Y + MR + 1.4], [cap0 + 0.2, mu1 - 0.2], 0.25), capM, SOFT); // connector
  for (const dx of [-0.45, 0.45]) addMesh(capG, boxR([AX + dx - 0.12, AX + dx + 0.12], [WORM_Y + MR + 1.2, WORM_Y + MR + 1.7], [mu1 - 1.4, mu1 - 1.0], 0.03), pinM, { edges: false });
  const hallM = solid(0x56605b, { rough: 0.45 }); // passe 4: lighter, the one piece of electronics in the éclaté reads
  const hallChipM = solid(0x151618, { rough: 0.35 });
  addMesh(capG, at(alongU(cyl(ci - 0.1, 0.14, 0.03, 40)), AX, WORM_Y, cap0 + back - 0.07), hallM, { edgeOpacity: 0.4 });
  addMesh(capG, boxR([AX - 0.45, AX + 0.45], [WORM_Y + 0.75, WORM_Y + 1.35], [cap0 + back - 0.4, cap0 + back - 0.14], 0.04), hallChipM, { edgeOpacity: 0.6 });
  addMesh(motorP, at(alongU(cyl(0.35, 1.5, 0.05, 16)), AX, WORM_Y, cap0 + 0.75), pinM, { edges: false }); // the shaft's end
  addMesh(motorP, at(alongU(cyl(1.45, 0.6, 0.1, 40)), AX, WORM_Y, cap0 + 1.15), dark({ c: 0x55595d, rough: 0.45 }), SOFT); // the ring magnet
  // the glow ring at the can's seam (the motor alive), a fine one
  const ringM = glow(VEILLE, 2, { additive: true });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(MR + 0.03, 0.12, 8, 64).translate(AX, WORM_Y, mu0 + 0.45 + 3.35), ringM);
  motorP.add(ring); motorP.userData.part.mats.add(ringM);
  // the worm on the shaft's end: a core and a single-start helix; a blur sleeve takes over when it spins
  const wormG = sub(motorP); wormG.position.set(AX, WORM_Y, (REG.worm.u[0] + REG.worm.u[1]) / 2);
  const wl = REG.worm.u[1] - REG.worm.u[0] + 0.6;
  addMesh(wormG, alongU(cyl(0.55, wl, 0.08, 24)), wormM, { edges: false });
  const helix = [];
  const pitch = 0.75; // passe 4: 0.5 → 0.75, the thread reads at 270 px on the éclaté
  const turns = wl / pitch;
  for (let i = 0; i <= turns * 24; i++) { const t = i / 24, a = t * Math.PI * 2; helix.push([0.62 * Math.cos(a), 0.62 * Math.sin(a), -wl / 2 + 0.15 + t * pitch * ((wl - 0.3) / wl)]); }
  const hel = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix.map((p) => new THREE.Vector3(...p))), Math.round(turns * 24), 0.3, 8, false);
  const threadM = steel({ c: 0xd0d2d2, rough: 0.24 });
  addMesh(wormG, hel, threadM, { edges: false });
  const blurM = steel({ c: 0xc0c3c4, rough: 0.5 }); blurM.transparent = true; blurM.depthWrite = false; blurM.userData.base = 1;
  const blur = new THREE.Mesh(alongU(cyl(0.86, wl - 0.2, 0.2, 32)), blurM); wormG.add(blur); motorP.userData.part.mats.add(blurM);
  addMesh(motorP, at(alongU(cyl(0.75, 0.8, 0.12, 24)), AX, WORM_Y, REG.worm.u[0] - 0.6), flangeM, { edges: false }); // the end bearing
  A.motor = new THREE.Object3D(); A.motor.position.set(AX, WORM_Y, (mu0 + mu1) / 2); motorP.add(A.motor);
  A.worm = new THREE.Object3D(); A.worm.position.set(AX, WORM_Y, (REG.worm.u[0] + REG.worm.u[1]) / 2); motorP.add(A.worm);

  /* ── THE DOOR ECU (part ecu): dark housing on the inner panel, its lid, the board ─ */
  const ecuP = part("ecu");
  const E = REG.ecu;
  const [eu, ey, ex] = [E.u, E.y, E.x]; // ex: its back, on the inner panel
  const ew = E.size[0], eh = E.size[1], ed = E.size[2] + 1.0; // 1 cm deeper than the contract: the board's parts stand under the lid (the card's back is at x 68)
  const ecuM = dark({ c: 0x36393d, rough: 0.5, coat: 0.25 });
  const lidM = dark({ c: 0x404448, rough: 0.45, coat: 0.3 });
  const labelM = solid(0xc9c4b8, { rough: 0.7 });
  const connM = cream({ c: 0xcac4b6 });
  // the base: a tray with walls, mounting ears and a connector shroud
  const bk = ex - 1.4; // the tray's floor: the board lies on it
  addMesh(ecuP, boxR([bk, ex], [ey - eh / 2, ey + eh / 2], [eu - ew / 2, eu + ew / 2], 0.3), ecuM, SOFT);
  for (const [yy, uu] of [[[ey + eh / 2 - 0.4, ey + eh / 2], [eu - ew / 2, eu + ew / 2]], [[ey - eh / 2, ey - eh / 2 + 0.4], [eu - ew / 2, eu + ew / 2]], [[ey - eh / 2, ey + eh / 2], [eu - ew / 2, eu - ew / 2 + 0.4]], [[ey - eh / 2, ey + eh / 2], [eu + ew / 2 - 0.4, eu + ew / 2]]])
    addMesh(ecuP, boxR([ex - ed + 0.6, bk + 0.1], yy, uu, 0.08), ecuM, { edges: false }); // its walls
  for (const sg of [-1, 1]) {
    addMesh(ecuP, boxR([ex - 0.4, ex], [ey - 1.2, ey + 1.2], sg < 0 ? [eu - ew / 2 - 1.8, eu - ew / 2 + 0.2] : [eu + ew / 2 - 0.2, eu + ew / 2 + 1.8], 0.15), ecuM, SOFT);
    addMesh(ecuP, alongX(cyl(0.5, 0.4, 0.1, 6)).translate(ex - 0.6, ey, eu + sg * (ew / 2 + 0.9)), steel({ c: 0xb6b9bb }), { edges: false });
  }
  addMesh(ecuP, boxR([ex - ed + 0.3, ex - 0.2], [ey - eh / 2 - 1.4, ey - eh / 2 + 0.2], [eu + 0.4, eu + 3.6], 0.2), connM, SOFT); // the connector, underneath
  // the board, facing the cabin: substrate (traces in its maps), a chip, two relays (the H-bridge: the reversal), capacitors
  const cv = boardCanvases();
  const pcbM = new THREE.MeshStandardMaterial({ color: 0x3d4341, roughness: 0.5, metalness: 0.1, emissive: new THREE.Color(VEILLE), emissiveIntensity: 0, map: cv?.map ?? null, emissiveMap: cv?.emissiveMap ?? null, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  pcbM.userData.base = 1; pcbM.userData.transparent = false; pcbM.userData.depthWrite = true; pcbM.userData.finish = false;
  const bx = bk - 0.17; // the board's face
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.16, eh - 0.8, ew - 0.8).translate(bx + 0.08, ey, eu), pcbM);
  pcb.receiveShadow = true; ecuP.add(pcb); ecuP.userData.part.mats.add(pcbM);
  const chipM = solid(0x1e2023, { rough: 0.35 });
  chipM.emissive = new THREE.Color(VEILLE); chipM.emissiveIntensity = 0;
  addMesh(ecuP, boxR([bx - 0.32, bx], [ey - 1.0, ey + 1.0], [eu - 3.2, eu - 1.2], 0.06), chipM, { edgeOpacity: 0.7 });
  const relayM = cream({ c: 0xd3cdc0 });
  for (const du of [0.4, 2.6]) addMesh(ecuP, boxR([bx - 1.0, bx], [ey - 2.2, ey - 0.3], [eu + du - 0.9, eu + du + 0.9], 0.15), relayM, SOFT);
  const capC = steel({ c: 0xc5c7c8 });
  for (const [dy, du] of [[1.6, 1.0], [1.6, 2.6], [2.0, -3.4]]) addMesh(ecuP, alongX(cyl(0.45, 0.9, 0.12, 20)).translate(bx - 0.45, ey + dy, eu + du), capC, { edges: false });
  const pinRow = new THREE.Mesh(boxR([bx - 0.1, bx], [ey + 0.95, ey + 1.1], [eu - 3.1, eu - 1.3], 0.01), labelM); ecuP.add(pinRow);
  ecuP.userData.part.mats.add(labelM);
  // the lid: slides up off the board (explode, or the heart lighting)
  const lid = sub(ecuP);
  addMesh(lid, boxR([ex - ed, ex - ed + 0.6], [ey - eh / 2 + 0.1, ey + eh / 2 - 0.1], [eu - ew / 2 + 0.1, eu + ew / 2 - 0.1], 0.25), lidM, SOFT);
  for (let k = 0; k < 4; k++) addMesh(lid, boxR([ex - ed - 0.2, ex - ed + 0.05], [ey - eh / 2 + 0.9, ey + eh / 2 - 0.9], [eu - 3.6 + k * 1.1, eu - 3.2 + k * 1.1], 0.06), lidM, { edges: false });
  addMesh(lid, boxR([ex - ed - 0.06, ex - ed + 0.05], [ey - 1.6, ey + 1.6], [eu + 0.8, eu + 3.8], 0.05), labelM, { edges: false });
  // during the explode the ECU's box sinks into the dark (passe 3/3): one hero in the picture, the drive; the heart comes on « cœur »
  const ecuDim = [ecuM, lidM, labelM, connM], ecuBase = ecuDim.map((m) => m.color.clone());
  A.ecu = new THREE.Object3D(); A.ecu.position.set(bx, ey, eu); ecuP.add(A.ecu);
  A.board = A.ecu;

  /* ── THE LEAD, motor → ECU, and the listening's pulses ───────────────── */
  const leadU = { uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() } };
  const leadPts = [[AX - 0.2, WORM_Y + MR + 1.5, mu1 - 1.2], [AX - 1.0, WORM_Y + MR + 3.2, mu1 + 0.2], [72.0, 68.6, 63.9], [71.4, ey - eh / 2 - 1.3, eu + 2.0]];
  const lead = tube(leadPts, 0.32, 40, 10);
  const leadM = warp(dark({ c: 0x25272a, rough: 0.6, coat: 0.2 }), leadU);
  const leadMesh = new THREE.Mesh(lead.g, leadM); leadMesh.castShadow = true; group.add(leadMesh);
  const pulse = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { uA: leadU.uA, uB: leadU.uB, uT: { value: 0 }, uAmt: { value: 0 }, uColor: { value: new THREE.Color(VEILLE) } },
    vertexShader: /* glsl */ `attribute float aW; uniform vec3 uA, uB; varying float vW;
      void main() { vW = aW; vec3 p = position + mix(uA, uB, aW); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float uT, uAmt; uniform vec3 uColor; varying float vW;
      void main() {
        float ph = fract(vW * 2.0 - uT);
        float band = smoothstep(0.0, 0.3, ph) * (1.0 - smoothstep(0.3, 0.36, ph)); // a bright head, a long tail behind it
        float ends = smoothstep(0.0, 0.08, vW) * (1.0 - smoothstep(0.92, 1.0, vW));
        gl_FragColor = vec4(uColor * 2.2 * band * ends * uAmt, 1.0);
      }`,
  });
  const pulseMesh = new THREE.Mesh(tube(leadPts, 0.42, 40, 10).g, pulse); pulseMesh.renderOrder = 4; group.add(pulseMesh);
  A.lead = new THREE.Object3D(); A.lead.position.copy(lead.curve.getPoint(0.5)); group.add(A.lead);

  /* ── THE CURRENT GAUGE (part gauge): a slim instrument clipped to the lead ─ */
  const gaugeP = part("gauge");
  const gu = GAUGE.u + GAUGE_DU, gx = GAUGE.x, [g0, g1] = GAUGE.y, gh = g1 - g0;
  const frameM = zinc({ c: 0x6c7175, rough: 0.34 });
  const backM = solid(0x141618, { rough: 0.6 });
  const tickM = solid(0xe9e4d8, { rough: 0.6 });
  const barM = solid(0xcfcabd, { rough: 0.45 });
  const overM = solid(0x6a2a1a, { rough: 0.45 }); overM.emissive = new THREE.Color(SIGNAL); overM.emissiveIntensity = 1.3;
  const refM = glow(VEILLE, 1.6);
  const limitM = solid(0xe9e4d8, { rough: 0.5 });
  const fw = GAUGE.w + 1.4; // the frame's width along u
  addMesh(gaugeP, boxR([gx - 0.9, gx + 0.9], [g0 - 1.6, g1 + 1.6], [gu - fw / 2, gu + fw / 2], 0.45), frameM, SOFT);
  addMesh(gaugeP, boxR([gx - 1.0, gx - 0.7], [g0 - 0.3, g1 + 0.3], [gu - GAUGE.w / 2 + 0.1, gu + GAUGE.w / 2 - 0.1], 0.08), backM, { edges: false });
  for (let k = 1; k < 4; k++) addMesh(gaugeP, boxR([gx - 1.06, gx - 0.95], [g0 + (k / 4) * gh - 0.12, g0 + (k / 4) * gh + 0.12], [gu - GAUGE.w / 2 - 0.55, gu - GAUGE.w / 2 + 0.05], 0.02), tickM, { edges: false });
  addMesh(gaugeP, boxR([gx - 1.25, gx - 0.95], [g1 - 0.28, g1 + 0.28], [gu - fw / 2 - 0.5, gu + fw / 2 + 0.5], 0.08), limitM, { edges: false }); // the limit (100 N)
  const barGeo = new THREE.BoxGeometry(0.25, 1, GAUGE.w - 0.7).translate(0, 0.5, 0);
  const bar = new THREE.Mesh(barGeo, barM); bar.position.set(gx - 1.05, g0, gu); gaugeP.add(bar);
  const over = new THREE.Mesh(barGeo, overM); over.position.set(gx - 1.07, g0, gu); gaugeP.add(over);
  const refLine = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.36, GAUGE.w + 0.6), refM); refLine.position.set(gx - 1.15, g0, gu); gaugeP.add(refLine);
  for (const m of [barM, overM, refM]) gaugeP.userData.part.mats.add(m);
  // the magnetic foot on the inner panel and the clip lead to the motor's wire
  addMesh(gaugeP, boxR([gx + 0.9, DOOR.inner - 0.4], [g0 - 1.2, g0 + 1.2], [gu - 1.1, gu + 1.1], 0.2), backM, { edges: false });
  const clipAt = lead.curve.getPoint(0.42);
  const clipLead = tube([[gx - 0.3, g0 - 1.6, gu - 1.0], [gx - 0.6, g0 - 3.4, gu - 3.0], [clipAt.x - 1.0, clipAt.y - 2.5, clipAt.z + 0.6], [clipAt.x - 0.6, clipAt.y - 0.6, clipAt.z]], 0.16, 32, 6).g;
  addMesh(gaugeP, clipLead, solid(0x202224, { rough: 0.6 }), { edges: false });
  addMesh(gaugeP, boxR([clipAt.x - 0.9, clipAt.x + 0.1], [clipAt.y - 0.9, clipAt.y + 0.5], [clipAt.z - 0.35, clipAt.z + 0.35], 0.1), steel({ c: 0xc0c2c3 }), { edges: false });
  A.gauge = new THREE.Object3D(); A.gauge.position.set(gx - 1.1, g1, gu); gaugeP.add(A.gauge);

  /* ── THE KETTLEBELL (part kg): 10 kg cast iron, on a strap from a test clamp on the glass's top edge ─ */
  const kgP = part("kg");
  const ironM = solid(0x6b6e71, { rough: 0.58, metal: 0.3, coat: 0.15, coatRough: 0.6 });
  const clampSteel = steel({ c: 0xb7babc });
  const strapM = solid(0x2b2d30, { rough: 0.9 });
  const KR = KG.r;
  const bellProf = [[0, -KR + 0.6], [KR * 0.55, -KR + 0.6], [KR * 0.82, -KR * 0.7], [KR, -KR * 0.15], [KR * 0.97, KR * 0.3], [KR * 0.78, KR * 0.72], [KR * 0.45, KR * 0.95], [0, KR * 0.98]];
  const bell = sub(kgP);
  addMesh(bell, lathe(bellProf, 72, { bevel: 0.3, round: 3 }), ironM, { edgeOpacity: 0.35, threshold: 50 });
  // the handle: two horns and a bar, one tube (in the u–y plane: it faces the camera from the cabin)
  const hw = KR * 0.62, hy0 = KR * 0.55, hy1 = KR + 6.2;
  const handle = tube([[0, hy0, -hw], [0, hy1 - 2.4, -hw - 0.6], [0, hy1, -hw + 1.4], [0, hy1 + 0.2, 0], [0, hy1, hw - 1.4], [0, hy1 - 2.4, hw + 0.6], [0, hy0, hw]], 1.15, 64, 16).g;
  addMesh(bell, handle, ironM, { edges: false });
  // the test clamp: a steel stirrup over the glass's edge (rubber-lined), an arm into the cabin, a hook; the strap
  const KX = 46, KDU = -16; // where the bell hangs: beside the armrest, clear of the door, 16 cm forward (from the cabin's cameras it then stands clear of the gauge and the motor)
  const KDROP = 22; // (passe 3) the bell's centre under the glass's top edge: its bottom stays above the drive (y 64), right of rail A, at the principle's poses
  const clampG = sub(kgP); // follows the glass's top edge
  addMesh(clampG, boxR([-1.4, 1.4], [-3.0, 1.0], [-1.8, 1.8], 0.2), clampSteel, SOFT);
  addMesh(clampG, boxR([-0.5, 0.5], [-2.6, 0.2], [-1.6, 1.6], 0.05), rubber(), { edges: false });
  const arm = addMesh(clampG, boxR([-1, 0], [0, 1.2], [-0.6, 0.6], 0.15), clampSteel, SOFT); // a 1 cm bar, its length set in update
  addMesh(clampG, at(new THREE.TorusGeometry(0.9, 0.22, 8, 24, Math.PI * 1.3).rotateY(Math.PI / 2), 0, -0.4, 0), clampSteel, { edges: false });
  const hook = sub(clampG);
  addMesh(hook, at(new THREE.TorusGeometry(1.0, 0.24, 8, 24, Math.PI * 1.5).rotateY(Math.PI / 2), 0, -1.0, 0), clampSteel, { edges: false });
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1, 2.6), strapM); strap.castShadow = true; kgP.add(strap); kgP.userData.part.mats.add(strapM);
  A.kg = new THREE.Object3D(); bell.add(A.kg);

  /* ── THE TEST ROD (part rod): Ø 2.5 steel across the window's gap, a rubber grip on the cabin side ─ */
  const rodP = part("rod");
  const rodLen = ROD.len;
  const rodProf = [[0, -rodLen / 2], [ROD.r * 0.7, -rodLen / 2], [ROD.r, -rodLen / 2 + 0.6], [ROD.r, rodLen / 2 - 1.2], [ROD.r * 0.6, rodLen / 2 - 0.1], [0, rodLen / 2]];
  addMesh(rodP, alongX(lathe(rodProf, 48, { bevel: 0.12 })), steel({ c: 0xc8cacb, rough: 0.25 }), SOFT); // the rounded tip outside (+x)
  addMesh(rodP, alongX(cyl(ROD.r + 0.35, 11, 0.4, 40)).translate(-rodLen / 2 + 6, 0, 0), rubber(), { edges: false });
  rodP.position.set(glassX(ROD.y) - 4, ROD.y, ROD.u);

  // the parts' starting places (explode 0)
  const home = { ecu: 0, motor: 0, gear: 0, drum: 0 };
  const lidHome = lid.position.clone();

  return {
    group, parts, A,
    update(p, time) {
      const e = p.explode;
      // the glass: its top edge at topY(glass), lifted out of its carriages by the explode, sliding in its own plane
      const top = topY(p.glass);
      const gy = EXPLODE.dy.glass * exA("glass", e);
      pane.position.set(glassX(top + gy), top + gy, 0);
      mirror.envMapIntensity = 2.4 + 0.8 * p.cabin;
      // the carriages grip the glass's bottom edge (they stay when the glass leaves)
      const bottom = top - H + 1.8;
      for (const c of carriages) c.position.set(railX(bottom), bottom, c.userData.u);
      travel.value = (p.glass * TRAVEL) % 3.6;
      // the explode: cap, motor, gear, drum apart along the motor's axis, in cascade (the ECU stays on its strap)
      const aE = 0, aC = exL("cap", e), aM = exL("motor", e), aG = exL("gear", e), aD = exL("drum", e);
      parts.ecu.position.set(home.ecu, 0, 0);
      for (let i = 0; i < ecuDim.length; i++) ecuDim[i].color.copy(ecuBase[i]).multiplyScalar(1 - 0.75 * aC);
      // passe 4: during the éclaté the ECU and its lead fade OUT (the Hall pickup is the only electronics left), and back as
      // the cap — first out, last home — returns; the metal gets its polish (a reflection) only while apart
      const eo = 1 - clamp01(e / 0.002);
      setPartOpacity(parts.ecu, eo);
      leadM.opacity = eo; if (leadM.transparent !== eo < 0.999) { leadM.transparent = eo < 0.999; leadM.needsUpdate = true; }
      leadMesh.visible = eo > 0.004;
      canM.metalness = 0.4 + 0.35 * aM; canM.roughness = 0.46 - 0.16 * aM; canM.envMapIntensity = 0.45 + 0.75 * aM;
      threadM.roughness = 0.24 - 0.08 * aM; threadM.envMapIntensity = 0.5 + 0.7 * aM;
      parts.motor.position.set(XP.motor[0] * aM, XP.motor[1] * aM, XP.motor[2] * aM);
      capG.position.set(XP.cap[0] * aC - XP.motor[0] * aM, XP.cap[1] * aC - XP.motor[1] * aM, XP.cap[2] * aC - XP.motor[2] * aM);
      parts.gear.position.set(XP.gear[0] * aG, XP.gear[1] * aG, XP.gear[2] * aG);
      parts.drum.position.set(XP.drum[0] * aD, XP.drum[1] * aD, XP.drum[2] * aD);
      sheathU.uB.value.set(XP.drum[0] * aD, XP.drum[1] * aD, XP.drum[2] * aD);
      leadU.uA.value.set(XP.cap[0] * aC, XP.cap[1] * aC, XP.cap[2] * aC); // the lead leaves from the cap's connector
      leadU.uB.value.set(0, 0, 0);
      // the drive's angles follow the cable's run (glass), the worm adds the look of its speed (rpm)
      const drumA = (p.glass * TRAVEL) / REG.drum.r;
      drum.rotation.x = drumA; wheel.rotation.x = drumA;
      wormG.rotation.z = -drumA * REG.ratio * 0.02 + p.rpm * time * Math.PI * 2 * 2.6;
      const spin = clamp01(Math.abs(p.rpm));
      blurM.opacity = 0.75 * spin; blur.visible = spin > 0.05;
      // the lights: the motor, the ECU (its board, its chip, the lid sliding up), the listening
      const lm = clamp01(p.litMotor);
      canM.emissiveIntensity = 0.3 * lm; ringM.color.copy(ringM.userData.hue).multiplyScalar(1.8 * lm); ring.visible = lm > 0.01;
      const le = Math.max(0, p.litECU);
      pcbM.emissiveIntensity = 1.5 * le; chipM.emissiveIntensity = 0.35 * Math.min(1, le);
      const open = Math.max(aE, clamp01(p.litECU));
      lid.position.set(lidHome.x - 0.7 * open, lidHome.y + 7.2 * open, lidHome.z);
      pulse.uniforms.uT.value = time * 1.1;
      pulse.uniforms.uAmt.value = clamp01(p.listen);
      pulseMesh.visible = p.listen > 0.01;
      // the gauge: the bar to `amps` (its part above the reference in signal), the green reference, the limit at the top
      setPartOpacity(gaugeP, clamp01(p.gauge));
      const lv = Math.max(0.001, Math.min(1.15, p.amps));
      const rf = clamp01(p.ref);
      const low = Math.min(lv, rf);
      bar.scale.y = Math.max(0.001, low * gh);
      over.position.y = g0 + low * gh;
      over.scale.y = Math.max(0.001, (lv - low) * gh);
      over.visible = lv > rf + 0.004 && p.gauge > 0.01;
      refLine.position.y = g0 + rf * gh;
      // the kettlebell: the clamp on the glass's top edge, the arm into the cabin, the strap, the bell
      const kv = clamp01(p.kg);
      setPartOpacity(kgP, kv);
      if (kv > 0.004) {
        const tx = glassX(top), ty = top + gy;
        clampG.position.set(tx, ty, KG.u);
        const dx = tx - KX, len = Math.hypot(dx, KDU);
        arm.scale.x = len; arm.position.set(0, 0.4, 0); arm.rotation.y = -Math.atan2(-KDU, dx); // the 1 cm bar scaled out toward the cabin (−x) and forward
        hook.position.set(-dx, 0.4, KDU);
        const by = ty - KDROP;
        bell.position.set(KX, by, KG.u + KDU);
        const s0 = ty - 1.0, s1y = by + hy1 + 0.2;
        strap.position.set(KX, (s0 + s1y) / 2, KG.u + KDU); strap.scale.y = Math.max(0.1, s0 - s1y);
      }
      setPartOpacity(rodP, clamp01(p.rod));
    },
  };
}
