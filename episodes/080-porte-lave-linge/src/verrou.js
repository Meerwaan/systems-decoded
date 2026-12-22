// DOSSIER 080 — THE LOCK of the door: the system. Brief: docs/080-decors.md › verrou.js. Centimetres, the LOCK's own frame
// (plan.js): +z toward the door (the assembly axis), +y up, the free side of the case at −x (where the autopsy's camera is).
//   buildVerrou() → { group, parts, A, update(p, time, px) }
//     group   world.js places and turns it (LOCK.home or SHOW), nobody else
//     parts   hook cover slide contact pawl blade ptc case — each has its own materials
//     A       hook slide pawl blade bladeTop ptc contact case   (they follow what they mark)
//     p       seat explode section live power heat bend slide layers solo hook place
// THE CHAIN OF CONTACTS (each one is computed, none is drawn by eye):
//   blade's front face → the round back of the pawl (`pawlZ`, tangent to the tilted blade; it leaves its stop at bend 0.35)
//   pawl's arm → the copper leaf, which touches its fixed stud at bend 1 (and is the spring that sends the pawl back)
//   pawl's nose → through the slide's upper window: the slide cannot drop · slide's lower window → behind it, the hook's barb
// The blade never touches the hook, nor the slide.
import * as THREE from "three";
import { solid, glow, setGlow, anchor, box, cyl, plate, placed, mergeGeometries, makePart, addMesh, setPartOpacity, lineMat } from "@kit/build3d.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { LOCK, SLIDE, DOOR } from "./plan.js";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const expo = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : (1 - 2 ** (-4.6 * u)) / (1 - 2 ** -4.6));
const smooth = (t) => t * t * (3 - 2 * t);
const HOT = new THREE.Color(0xff5b2e);

/* ───────────── the numbers of the mechanism ───────────── */
const BL = { x: 0.3, w: 1.5, t: 0.36, y0: -3.6, y1: 2.9, z: -0.55, throw: 0.95, stretch: 0.42, gap: 0.09 };
const LEN = BL.y1 - BL.y0;
const PAWL = { y: 2.65, r: 0.27, x0: -1.35, x1: 0.75, free: 0.35 }; // free: the bend at which the blade meets it
const uP = (PAWL.y - BL.y0) / LEN;
/** Where the axis of the pawl's round back stands when the blade's (tilted) front face just touches it. */
const touch = (b) => { const s = (2 * BL.throw * b * uP) / LEN; return BL.z + BL.t / 2 + BL.throw * b * uP * uP + PAWL.r * Math.sqrt(1 + s * s); };
const PAWL_REST = touch(PAWL.free), PAWL_HOME = touch(1);
const pawlZ = (b) => Math.max(PAWL_REST, touch(b));
const PL = { z0: 0.95, z1: 1.25, x0: -1.9, x1: 1.3, y0: -2.9, y1: 3.5, open: -1.6, waist: 0.3, neck: 2.0 }; // the slide, a hammer: a broad head (the pawl's window), a narrow stem that lets the blade be seen behind it; `open`: where the section cuts it
const MOUTH = { x1: -0.6, y0: -0.6, y1: 1.9 }, SLOT = { x1: 0.82, y0: 2.33, y1: 2.97 };
const NOSE = 1.4; // z of the pawl's nose when it is home: 1.5 mm out of the slide's face
const ARM = 0.15; // half the pawl's arm
const LEAF = { x: 1.58, w: 0.36, t: 0.08, y0: 4.05, y1: 2.42 };
/** The exploded view, from the outside to the heart: how far each slides along z, when it leaves. (The contact goes forward, before the pawl it lies on.) */
const EX = {
  hook: { z: 6.9, at: 0.03 }, cover: { z: 5.1, at: 0.12 }, slide: { z: 2.9, at: 0.25 }, contact: { z: 2.3, at: 0.38 }, pawl: { z: 1.5, at: 0.45 },
  case: { z: -3.5, at: 0.4 }, ptc: { z: -1.3, at: 0.53 }, blade: { z: 0, at: 0.6 }, span: 0.47,
};

/** An outline in the (z, y) plane, `w` thick across x, centred on `x`. */
const across = (outline, w, x, o) => plate(outline, w, o).rotateY(-Math.PI / 2).translate(x + w / 2, 0, 0);
const rect = (P, x0, y0, x1, y1) => { P.moveTo(x0, y0); P.lineTo(x0, y1); P.lineTo(x1, y1); P.lineTo(x1, y0); P.closePath(); return P; };
const roundRect = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5); return s; };
// (the kit's machining rings read as stripes on pieces this small: off everywhere)
const plain = (m) => { m.userData.finish = false; return m; };

/** Heat runs up the blade from its foot (v = 0): what it emits, and how much the metal's own colour darkens under it (else it goes pink). */
function heatMap(at) {
  const n = 64, data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { const k = Math.round(255 * clamp01(at(i / (n - 1)))); data.set([k, k, k, 255], i * 4); }
  const t = new THREE.DataTexture(data, 1, n); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true;
  return t;
}

/** …and in the autopsy's coat: under the glow the metal itself turns deep orange, green and blue gone (white steel + orange light = pink). */
function emberMap() {
  const n = 64, data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { const h = Math.min(1, 1.25 * (1 - i / (n - 1)) ** 1.1); data.set([255 * (1 - 0.35 * h), 255 * (1 - 0.9 * h), 255 * (1 - 0.98 * h), 255].map(Math.round), i * 4); }
  const t = new THREE.DataTexture(data, 1, n); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true;
  return t;
}

/** One metal of the blade: a bar cut in 32, that bends (morph 0), outgrows the other (1), parts from it (2). Brass is on the outside of the bend. */
function strip(zc, t, brass) {
  const g = new THREE.BoxGeometry(BL.w, LEN, t, 1, 32, 1).translate(BL.x, BL.y0 + LEN / 2, zc);
  const P = g.attributes.position, N = g.attributes.normal, n = P.count;
  const m = [0, 1, 2].map(() => new Float32Array(n * 3)), mn = [0, 1, 2].map(() => new Float32Array(n * 3));
  for (let i = 0; i < n; i++) {
    const u = (P.getY(i) - BL.y0) / LEN;
    g.attributes.uv.setXY(i, 0.5, u);
    m[0][i * 3 + 2] = BL.throw * u * u; mn[0][i * 3 + 1] = (-2 * BL.throw * u / LEN) * N.getZ(i);
    if (brass) { m[1][i * 3 + 1] = BL.stretch * u; m[1][i * 3 + 2] = BL.stretch * u * u * (2 * BL.throw / LEN); m[2][i * 3 + 2] = -BL.gap * Math.min(1, u * 5); }
  }
  g.morphTargetsRelative = true;
  g.morphAttributes.position = m.map((a) => new THREE.Float32BufferAttribute(a, 3));
  g.morphAttributes.normal = mn.map((a) => new THREE.Float32BufferAttribute(a, 3));
  return g;
}

/** The outline of that bar, bent in the vertex shader by the same three numbers. */
function stripLines(zc, t, brass, U) {
  const pts = [], n = 32, x = [BL.x - BL.w / 2, BL.x + BL.w / 2], z = [zc - t / 2, zc + t / 2];
  for (const a of x) for (const c of z) for (let i = 0; i < n; i++) pts.push(a, BL.y0 + (i / n) * LEN, c, a, BL.y0 + ((i + 1) / n) * LEN, c);
  for (const y of [BL.y0, BL.y1]) pts.push(x[0], y, z[0], x[1], y, z[0], x[0], y, z[1], x[1], y, z[1], x[0], y, z[0], x[0], y, z[1], x[1], y, z[0], x[1], y, z[1]);
  const mat = lineMat(0x15181b, 1.8, { opacity: 0.85 });
  Object.assign(mat.uniforms, U);
  const f = (v) => v.toFixed(5);
  mat.vertexShader = mat.vertexShader
    .replace("void main() {", `uniform vec3 uBlade;
      vec4 bent(vec3 q) { float u = (q.y - ${f(BL.y0)}) / ${f(LEN)}; q.z += ${f(BL.throw)} * uBlade.x * u * u;
        ${brass ? `q.y += ${f(BL.stretch)} * uBlade.y * u; q.z += ${f((BL.stretch * 2 * BL.throw) / LEN)} * uBlade.y * u * u - ${f(BL.gap)} * uBlade.z * min(1.0, u * 5.0);` : ""} return vec4(q, 1.0); }
      void main() {`)
    .replace("vec4( instanceStart, 1.0 )", "bent( instanceStart )").replace("vec4( instanceEnd, 1.0 )", "bent( instanceEnd )");
  const l = new LineSegments2(new LineSegmentsGeometry().setPositions(pts), mat);
  l.renderOrder = 2; l.frustumCulled = false;
  return l;
}

/* ───────────── THE AUTOPSY'S BACKDROP ─────────────
   A dark sheet square to the lens, BACK cm behind the lock: the room sinks behind it, the porthole is redrawn on it as a soft
   round glow EXACTLY where the real one stands (each ray is carried on to the door's plane). uSeen: what still comes through
   it, outside / inside the porthole (the drum that turns); uHalo: the glow. It hides the door's glass too (it writes depth). */
const BACK = 15;
function backdrop() {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: true, fog: false,
    uniforms: { uSeen: { value: new THREE.Vector2(0.06, 0.2) }, uHalo: { value: 0.1 } },
    vertexShader: /* glsl */ `varying vec3 vP;
      void main() { vec4 c = viewMatrix * vec4(modelMatrix[3].xyz, 1.0); c.z -= ${BACK.toFixed(1)}; c.xy = position.xy * abs(c.z) * 2.0;
        vP = transpose(mat3(viewMatrix)) * c.xyz; gl_Position = projectionMatrix * c; }`,
    fragmentShader: /* glsl */ `uniform vec2 uSeen; uniform float uHalo; varying vec3 vP;
      void main() {
        float k = (${(DOOR.centre[2] + 5).toFixed(1)} - cameraPosition.z) / min(vP.z, -1e-3);
        vec2 q = (cameraPosition.xy + vP.xy * k - vec2(${DOOR.centre[0].toFixed(1)}, ${DOOR.centre[1].toFixed(1)})) / ${DOOR.r.toFixed(1)};
        float d = length(q), disc = 1.0 - smoothstep(0.62, 1.12, d);
        float ring = exp(-pow((d - 0.96) / 0.15, 2.0)) * (0.55 + 0.45 * smoothstep(-0.9, 0.9, q.y));
        float air = exp(-d * d * 0.55);
        vec3 c = vec3(0.0075, 0.0072, 0.0070) + uHalo * (vec3(1.0, 0.80, 0.56) * (0.62 * disc + 0.16 * air) + vec3(1.0, 0.88, 0.70) * 0.42 * ring);
        gl_FragColor = vec4(c, 1.0 - mix(uSeen.x, uSeen.y, disc));
      }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  m.frustumCulled = false; m.renderOrder = -20; m.castShadow = m.receiveShadow = false;
  return m;
}

const screw = (x, y, z, r = 0.34) => placed(cyl(r, 0.16, 0.05, 28), { pos: [x, y, z], rotX: Math.PI / 2 });
const cross = (x, y, z, r = 0.34) => mergeGeometries([placed(new THREE.BoxGeometry(r * 1.3, 0.09, 0.02), { pos: [x, y, z], rotZ: 0.5 }), placed(new THREE.BoxGeometry(r * 1.3, 0.09, 0.02), { pos: [x, y, z], rotZ: 0.5 + Math.PI / 2 })]);

export function buildVerrou() {
  const group = new THREE.Group();
  const parts = {};
  const part = (name) => { const g = makePart(name); group.add(g); parts[name] = g; return g; };
  const W = LOCK.w / 2, H = LOCK.h / 2, D = LOCK.d / 2, IN = W - 0.25; // IN: the inner face of the side walls
  const F = 1.45; // the cover sits on the case at this z

  /* ───── the case: moulded, dark; one U of back, top and bottom, two side walls (gone in section), the connector ───── */
  const cs = part("case");
  const shell = plain(solid(0x46515a, { rough: 0.5, metal: 0.05, env: 1.1 })), rib = plain(solid(0x5c6871, { rough: 0.55, metal: 0.05 })), cutFace = plain(solid(0xb4bcc0, { rough: 0.8 }));
  const U = [[-D, -H], [F, -H], [F, -H + 0.3], [-D + 0.3, -H + 0.3], [-D + 0.3, H - 0.3], [F, H - 0.3], [F, H], [-D, H]];
  addMesh(cs, across(U, 2 * IN, 0, { bevel: 0.05 }), shell, { edgeOpacity: 0.55 });
  const wall = [[-D, -H], [F, -H], [F, H], [-D, H]];
  const sides = [-1, 1].map((s) => addMesh(cs, across(wall, 0.25, s * (IN + 0.125), { bevel: 0.07 }), shell, { edgeOpacity: 0.7 }));
  const caps = [-1, 1].map((s) => addMesh(cs, across(U, 0.03, s * (IN + 0.015), { bevel: 0.005 }), cutFace, { edges: false }));
  // ribs on the back wall, the hanger the pawl slides under, the clips of the contact, two ears of the resistance's seat
  const ribs = [0.1, 0.9, 1.7, 2.5].map((y) => placed(new THREE.BoxGeometry(2 * IN, 0.12, 0.16), { pos: [0, y, -D + 0.38] }));
  addMesh(cs, mergeGeometries(ribs), rib, { edgeOpacity: 0.25 });
  addMesh(cs, box(1.1, H - 0.3 - 2.95, 0.2, 0.04).translate(-0.25, (H - 0.3 + 2.95) / 2, 0.68), rib, { edgeOpacity: 0.6 });
  // the flanks carry a rib each on their outside: a moulded piece, not a box
  for (const [i, s] of [-1, 1].entries()) {
    const g = mergeGeometries([-3.6, -2.7, -1.8, 1.8, 2.7, 3.6].map((y) => placed(box(0.1, 0.22, 2.3, 0.04), { pos: [s * (W + 0.03), y, -0.1] })));
    sides[i].add(...(() => { const m = addMesh(cs, g, rib, { edgeOpacity: 0.3 }); cs.remove(m); return [m]; })());
  }
  const plug = plain(solid(0x2b3238, { rough: 0.5, env: 1.2 })), tab = plain(solid(0xcaa45c, { rough: 0.32, metal: 0.5 }));
  addMesh(cs, mergeGeometries([box(2.9, 0.16, 1.7, 0.05).translate(0, -H - 0.08, -0.2), box(0.14, 1.0, 1.7, 0.05).translate(-1.38, -H - 0.62, -0.2), box(0.14, 1.0, 1.7, 0.05).translate(1.38, -H - 0.62, -0.2), box(2.9, 1.0, 0.14, 0.05).translate(0, -H - 0.62, -0.98)]), plug, { edgeOpacity: 0.6 });
  addMesh(cs, mergeGeometries([-0.8, 0, 0.8].map((x) => box(0.45, 1.25, 0.1, 0.03).translate(x, -H - 0.75, -0.25))), tab, { edgeOpacity: 0.6 });

  /* ───── the resistance: a dark ceramic pill between two thin electrodes, lying on the foot of the blade ───── */
  const pt = part("ptc");
  const pill = plain(solid(0x5a4038, { rough: 0.6, metal: 0 })), elec = plain(solid(0xb9bfc2, { rough: 0.35, metal: 0.45 }));
  const yR = -2.42, back = BL.z - BL.t / 2 - 0.005;
  addMesh(pt, placed(cyl(0.86, 0.36, 0.06, 48), { pos: [BL.x, yR, back - 0.24], rotX: Math.PI / 2 }), pill, { edgeColor: 0xe9e4d8, edgeOpacity: 0.5 });
  addMesh(pt, mergeGeometries([box(0.55, 1.95, 0.06, 0.02).translate(BL.x, yR + 0.1, back - 0.03), box(0.55, 2.7, 0.06, 0.02).translate(BL.x, yR - 0.35, back - 0.45)]), elec, { edgeOpacity: 0.7 });

  /* ───── THE BLADE: two metals in one bar, its foot in a steel jaw ───── */
  const bl = part("blade");
  const map = heatMap((v) => (1 - v) ** 1.35), tan = heatMap((v) => 1 - 0.8 * (1 - v) ** 1.2), ember = emberMap();
  const steel = plain(solid(0xe4e8ea, { rough: 0.34, metal: 0.4, env: 1.2 })), brass = plain(solid(0xd59a3c, { rough: 0.36, metal: 0.4, env: 1.2 }));
  for (const m of [steel, brass]) { m.emissive.copy(HOT); m.emissiveMap = map; m.map = tan; m.emissiveIntensity = 0; }
  const uBlade = { uBlade: { value: new THREE.Vector3() } };
  const layers = [[BL.z + BL.t / 4, steel, false], [BL.z - BL.t / 4, brass, true]].map(([z, m, b]) => {
    const q = addMesh(bl, strip(z, BL.t / 2, b), m, { edges: false }); q.frustumCulled = false;
    const l = stripLines(z, BL.t / 2, b, uBlade); bl.userData.part.mats.add(l.material); bl.add(l);
    return q;
  });
  const jaw = plain(solid(0x7d868c, { rough: 0.42, metal: 0.4 }));
  const yJ = -H + 0.3, hJ = BL.y0 + 0.18 - yJ;
  addMesh(bl, mergeGeometries([box(1.9, hJ, 0.34, 0.06).translate(BL.x, yJ + hJ / 2, BL.z + BL.t / 2 + 0.17), box(1.9, hJ, 0.2, 0.05).translate(BL.x, yJ + hJ / 2, BL.z - BL.t / 2 - 0.1), box(1.9, 0.6, BL.t, 0.02).translate(BL.x, yJ + 0.3, BL.z)]), jaw, { edgeOpacity: 0.7 });
  addMesh(bl, screw(BL.x, yJ + hJ / 2, BL.z + BL.t / 2 + 0.4, 0.3), plain(elec.clone()), { edgeOpacity: 0.6 });

  /* ───── the pawl: a broad tongue, round behind, bevelled in front; two ribs that slide on either side of the hanger; an arm for the contact ───── */
  const pw = part("pawl"); // drawn with the axis of its round back at z = 0
  const ivory = plain(solid(0xf1e4c4, { rough: 0.42, metal: 0, env: 1 }));
  const nose = NOSE - PAWL_HOME, r = PAWL.r, prof = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 + (i / 12) * Math.PI; prof.push([Math.cos(a) * r, Math.sin(a) * r]); }
  prof.push([nose - 0.14, -r], [nose, -r + 0.12], [nose, r - 0.12], [nose - 0.14, r]);
  const xm = (PAWL.x0 + PAWL.x1) / 2;
  addMesh(pw, across(prof, PAWL.x1 - PAWL.x0, xm, { bevel: 0.03 }).translate(0, PAWL.y, 0), ivory, { threshold: 40, edgeOpacity: 0.85 });
  addMesh(pw, mergeGeometries([box(0.3, 0.3, 0.36, 0.05).translate(PAWL.x0 + 0.2, PAWL.y + r + 0.12, 0), box(0.24, 0.3, 0.36, 0.05).translate(PAWL.x1 - 0.17, PAWL.y + r + 0.12, 0), box(1.05, 2 * ARM, 2 * ARM, 0.05).translate(PAWL.x1 + 0.48, PAWL.y, 0)]), ivory, { edgeOpacity: 0.7 });

  /* ───── the contact: a copper leaf hung from the top, pushed by the pawl's arm against its stud ───── */
  const ct = part("contact");
  const copper = plain(solid(0xcf8550, { rough: 0.34, metal: 0.45 })), seat = plain(solid(0x39424a, { rough: 0.6 }));
  const leafZ = PAWL_REST + ARM + LEAF.t / 2; // at rest, the arm just touches it
  const leafTravel = PAWL_HOME - PAWL_REST;
  const leaf = addMesh(ct, box(LEAF.w, LEAF.y0 - LEAF.y1, LEAF.t, 0.02).translate(0, -(LEAF.y0 - LEAF.y1) / 2, 0), copper, { pos: [LEAF.x, LEAF.y0, leafZ], edgeOpacity: 0.7 });
  const armDrop = LEAF.y0 - PAWL.y;
  const studZ = leafZ + leafTravel + LEAF.t / 2; // the stud's back
  addMesh(ct, box(0.6, 0.42, 1.2, 0.05).translate(LEAF.x, LEAF.y0 + 0.23, leafZ + 0.35), seat, { edgeOpacity: 0.6 });
  addMesh(ct, mergeGeometries([box(LEAF.w, 1.75, 0.08, 0.02).translate(LEAF.x, LEAF.y0 - 0.85, studZ + 0.2), placed(cyl(0.15, 0.18, 0.04, 24), { pos: [LEAF.x, PAWL.y, studZ + 0.09], rotX: Math.PI / 2 })]), copper, { edgeOpacity: 0.7 });

  /* ───── the slide: bright steel, two windows; in section its free edge is cut away and both windows are open to the eye ───── */
  const sl = part("slide");
  const plateM = plain(solid(0xd3dbe0, { rough: 0.38, metal: 0.25, env: 1.2 }));
  const full = new THREE.Shape([[PL.x0, PL.y0 + 0.25], [PL.x0 + 0.25, PL.y0], [PL.waist - 0.2, PL.y0], [PL.waist, PL.y0 + 0.2], [PL.waist, PL.neck - 0.35], [PL.waist + 0.35, PL.neck], [PL.x1, PL.neck], [PL.x1, PL.y1 - 0.2], [PL.x1 - 0.2, PL.y1], [PL.x0 + 0.2, PL.y1], [PL.x0, PL.y1 - 0.2]].map(([x, y]) => new THREE.Vector2(x, y)));
  full.holes.push(rect(new THREE.Path(), PL.open, MOUTH.y0, MOUTH.x1, MOUTH.y1), rect(new THREE.Path(), PL.open, SLOT.y0, SLOT.x1, SLOT.y1));
  const cutOut = [[PL.open, PL.y0], [PL.waist - 0.2, PL.y0], [PL.waist, PL.y0 + 0.2], [PL.waist, PL.neck - 0.35], [PL.waist + 0.35, PL.neck], [PL.x1, PL.neck], [PL.x1, PL.y1 - 0.2], [PL.x1 - 0.2, PL.y1], [PL.open, PL.y1], [PL.open, SLOT.y1], [SLOT.x1, SLOT.y1], [SLOT.x1, SLOT.y0], [PL.open, SLOT.y0], [PL.open, MOUTH.y1], [MOUTH.x1, MOUTH.y1], [MOUTH.x1, MOUTH.y0], [PL.open, MOUTH.y0]];
  const depth = PL.z1 - PL.z0;
  const whole = addMesh(sl, plate(full, depth, { bevel: 0.04 }).translate(0, 0, PL.z0), plateM, { edgeOpacity: 0.8 });
  const halved = addMesh(sl, plate(cutOut, depth, { bevel: 0.04 }).translate(0, 0, PL.z0), plateM, { edgeOpacity: 0.8 });
  // its spring, pressed under the top of the case: 1 cm when it holds, 2.5 when it has dropped
  const turns = 6, coil = [];
  for (let i = 0; i <= turns * 20; i++) { const a = (i / 20) * 2 * Math.PI; coil.push(new THREE.Vector3(Math.cos(a) * 0.27, i / (turns * 20), Math.sin(a) * 0.27)); }
  const wire = plain(solid(0xdfe5e8, { rough: 0.3, metal: 0.45 }));
  const spring = addMesh(sl, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), turns * 20, 0.06, 6), wire, { pos: [-0.9, PL.y1, 1.12], edges: false });

  /* ───── the cover: moulded, lighter; the hook's mouth and its collar, ribs, two screws, the little light ───── */
  const cv = part("cover");
  const skin = plain(solid(0x99a3a9, { rough: 0.46, metal: 0.05, env: 1.1 })), relief = plain(solid(0xaeb7bc, { rough: 0.5, metal: 0.05 }));
  const face = roundRect(W, H, 0.4);
  const m0 = [-1.7, -1.75, -0.5, 1.4]; // the mouth: tall enough for the hook to be lifted off the slide when it comes apart
  face.holes.push(rect(new THREE.Path(), ...m0));
  addMesh(cv, plate(face, 0.3, { bevel: 0.08 }).translate(0, 0, F), skin, { edgeOpacity: 0.7 });
  const ring = new THREE.Shape(); { const e = 0.2; ring.moveTo(m0[0] - e, m0[1] - e); ring.lineTo(m0[2] + e, m0[1] - e); ring.lineTo(m0[2] + e, m0[3] + e); ring.lineTo(m0[0] - e, m0[3] + e); ring.closePath(); }
  ring.holes.push(rect(new THREE.Path(), ...m0));
  addMesh(cv, plate(ring, 0.16, { bevel: 0.05 }).translate(0, 0, F + 0.29), relief, { edgeOpacity: 0.6 });
  addMesh(cv, mergeGeometries([-1.6, -1.0, -0.4, 0.2, 0.8].map((y) => box(1.7, 0.2, 0.12, 0.05).translate(0.95, y, F + 0.33))), relief, { edgeOpacity: 0.35 });
  const scr = plain(solid(0xd5dadd, { rough: 0.32, metal: 0.45 })), slot = plain(solid(0x22282c, { rough: 0.8 }));
  addMesh(cv, mergeGeometries([screw(-1.4, 3.9, F + 0.36), screw(1.4, -3.9, F + 0.36)]), scr, { edgeOpacity: 0.6 });
  addMesh(cv, mergeGeometries([cross(-1.4, 3.9, F + 0.445), cross(1.4, -3.9, F + 0.445)]), slot, { edges: false });
  addMesh(cv, placed(cyl(0.36, 0.14, 0.05, 32), { pos: [1.35, 3.75, F + 0.34], rotX: Math.PI / 2 }), slot, { edgeOpacity: 0.5 });
  const lamp = glow(0x5cffb0, 1);
  addMesh(cv, placed(cyl(0.22, 0.1, 0.04, 24), { pos: [1.35, 3.75, F + 0.42], rotX: Math.PI / 2 }), lamp, { edges: false });

  /* ───── the hook: polished steel, it belongs to the door; its barb is held behind the lower edge of the slide's mouth ───── */
  const hk = part("hook");
  const polished = plain(solid(0xeef1f2, { rough: 0.3, metal: 0.3, env: 1.25 }));
  const xH = LOCK.slot[0] + 0.4;
  const J = [[3.5, 0.3], [0.62, 0.3], [0.32, 0.16], [0.2, -0.12], [0.2, -0.95], [0.52, -1.5], [PL.z0, -1.5], [PL.z0, -0.5], [3.5, -0.5]];
  addMesh(hk, across(J, 0.8, xH, { bevel: 0.07 }), polished, { edgeOpacity: 0.8 });
  addMesh(hk, mergeGeometries([box(1.5, 3.4, 0.32, 0.08).translate(xH, -0.1, 3.6), across([[3.46, 1.1], [2.7, 0.28], [3.46, 0.28]], 0.3, xH, { bevel: 0.03 }), across([[3.46, -1.3], [2.7, -0.48], [3.46, -0.48]], 0.3, xH, { bevel: 0.03 })]), polished, { edgeOpacity: 0.75 });
  addMesh(hk, mergeGeometries([screw(xH, 1.25, 3.4, 0.26), screw(xH, -1.45, 3.4, 0.26)]), plain(scr.clone()), { edgeOpacity: 0.6 });

  /* ───── the autopsy's light: `near`, a lamp to the side, on the door's side of the lock: every plate's face is lit, its flank falls into shade */
  const near = new THREE.PointLight(0xfff1dd, 0, 90, 2);
  group.add(near);
  const veil = backdrop();
  group.add(veil);

  /* ───── TWO COATS OF PAINT. The first picture (`live` 1: the lock guessed behind the steel) keeps its greys; wherever the
     lock is the subject, each piece has a matter and a value of its own, told apart at 270 px: [colour, rough, metal, env, its lines, their opacity] ───── */
  const INK = 0xe9e4d8, DARK = 0x1d2226;
  const coats = [
    [shell, 0x3a434a, 0.6, 0.05, 1.2, INK, 0.95], [rib, 0x55616a, 0.6, 0.1, 1.2, INK, 0.45], [cutFace, 0x8d979c, 0.8, 0, 1, INK, 0], // case: graphite, bright lines
    [skin, 0x1f5563, 0.36, 0.1, 1.5, INK, 0.9], [relief, 0x2d6673, 0.34, 0.1, 1.6, INK, 0.5], // cover: tinted dark plastic
    [plateM, 0xeef5fd, 0.5, 0, 0.9, DARK, 0.75], [wire, 0xc9d2d6, 0.25, 0.5, 1.4, DARK, 0], // slide: plain white
    [polished, 0xd3dfe6, 0.42, 0.4, 1.4, DARK, 0.7], // hook: polished steel
    [ivory, 0xe9c98a, 0.45, 0, 1, DARK, 0.85], // pawl: amber nylon
    [steel, 0xe6eff5, 0.36, 0.2, 1.6], [brass, 0xf0a51e, 0.4, 0.15, 1.5], [jaw, 0x59636a, 0.4, 0.4, 1.3, INK, 0.7],
    [pill, 0x7a2408, 0.55, 0, 1, INK, 0.6], [elec, 0xc4cbce, 0.3, 0.45, 1.3, DARK, 0.7], [copper, 0xd9834a, 0.3, 0.45, 1.4, DARK, 0.7],
  ].map(([mat, color, rough, metal, env, line, base]) => {
    const lines = [];
    group.traverse((o) => { if (o.isMesh && o.material === mat) for (const c of o.children) if (c.material?.isLineMaterial) lines.push([c.material, c.material.color.getHex(), c.material.userData.base]); });
    return { mat, lines, line, base, was: [mat.color.getHex(), mat.roughness, mat.metalness, mat.envMapIntensity], now: [color, rough, metal, env] };
  });
  let coat = 0;
  const paint = (k) => {
    if (k === coat) return;
    coat = k;
    for (const c of coats) {
      const v = k ? c.now : c.was;
      c.mat.color.setHex(v[0]); c.mat.roughness = v[1]; c.mat.metalness = v[2]; c.mat.envMapIntensity = v[3];
      for (const [m, hex, base] of c.lines) { m.color.setHex(k ? c.line : hex); m.userData.base = k ? c.base : base; }
    }
    steel.map = brass.map = k ? ember : tan;
    for (const n of NAMES) parts[n].userData.part.opacity = NaN; // the lines' opacity is worked out again
  };

  const A = {
    hook: anchor(hk, xH, 0.3, 2.3), slide: anchor(sl, -0.2, PL.y1, 1.1), pawl: anchor(pw, xm, PAWL.y, 0.3), blade: anchor(bl, BL.x, -0.2, BL.z), bladeTop: anchor(bl, BL.x, BL.y1, BL.z),
    ptc: anchor(pt, BL.x, yR, back - 0.24), contact: anchor(ct, LEAF.x, 3, leafZ), case: anchor(cs, 0, H, 0),
  };
  const NAMES = Object.keys(parts);
  const rust = new THREE.Color();
  return {
    group, parts, A,
    /** Sixteen times per picture: numbers and transforms only. */
    update(p) {
      const b = clamp01(p.bend), e = clamp01(p.explode), cut = p.section > 0.5;
      const show = 1 - clamp01(p.solo), seated = p.seat > 0.5;
      paint(p.live > 0.5 && !seated ? 0 : 1);
      for (let i = 0; i < NAMES.length; i++) {
        const n = NAMES[i], g = parts[n], x = EX[n];
        g.position.z = x.z * expo((e - x.at) / EX.span);
        if (n !== "blade") setPartOpacity(g, n === "cover" && cut ? 0 : show);
      }
      // the blade bends, meets the pawl, seats it; the arm closes the contact
      const grown = p.layers * b;
      for (let i = 0; i < 2; i++) { const w = layers[i].morphTargetInfluences; w[0] = b; w[1] = grown; w[2] = p.layers; }
      uBlade.uBlade.value.set(b, grown, p.layers);
      A.bladeTop.position.z = BL.z + BL.throw * b; A.blade.position.z = BL.z + BL.throw * b * 0.273;
      const z = pawlZ(b);
      pw.position.z += z;
      leaf.rotation.x = -Math.atan((z - PAWL_REST) / armDrop) ;
      // the slide drops under its spring; the hook leaves with the door (and is lifted off the slide before it comes apart)
      sl.position.y = -SLIDE.throw * p.slide;
      const free = p.slide * SLIDE.throw * (1 - smooth(clamp01((e - EX.slide.at) / 0.3)));
      spring.scale.y = (H - 0.3 - PL.y1) + free;
      hk.position.z += p.hook;
      const off = hk.position.z / EX.hook.z;
      hk.position.y = e > 0 ? 1.05 * smooth(clamp01(e / EX.hook.at)) * (1 - smooth(clamp01((off - 0.35) / 0.6))) * (1 - p.slide) : 0;
      hk.visible = hk.visible && p.hook < 12;
      sides[0].visible = sides[1].visible = !cut; caps[0].visible = caps[1].visible = cut;
      whole.visible = !cut; halved.visible = cut;
      // heat climbs from the foot; the resistance glows with the current
      // (apart, the glow draws back to the blade's foot, against the resistance: its two metals show)
      const hot = clamp01(p.heat) * (1 - 0.5 * smooth(e));
      map.offset.y = tan.offset.y = ember.offset.y = 1 - hot;
      steel.emissiveIntensity = brass.emissiveIntensity = (coat ? 0.95 : 1.5) * hot;
      pill.emissive.copy(coat ? rust.setHex(0xff3d0c) : rust.copy(HOT)); pill.emissiveIntensity = (coat ? 0.95 : 0.6) * p.power;
      if (seated) { near.position.set(7, 17, 33); near.intensity = 1800; near.color.setHex(0xfffbf4); } else { near.position.set(4.5, 5.5, 12); near.intensity = p.section > 0.5 ? 150 : 0; near.color.setHex(0xfff1dd); }
      // the backdrop: deepest when the lock is apart; in section the drum still turns, soft, in its porthole
      veil.visible = seated;
      const V = veil.material.uniforms;
      V.uSeen.value.set(0.06 - 0.04 * e, cut ? 0.42 : 0.2 - 0.15 * e);
      V.uHalo.value = cut ? 0.07 : 0.11 + 0.05 * e;
      setGlow(lamp, 0.12 + 2.4 * p.live);
    },
  };
}
