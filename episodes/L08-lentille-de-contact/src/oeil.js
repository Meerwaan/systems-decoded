// DOSSIER L08 — oeil.js : THE LIVING AND THE INVISIBLE — your eye, X-ray (place OEIL), and the maquette of the net of
// molecules (an item of the bench, ITEM.FILET).
//
// API — buildOeil() → { eye: { group, fog(d) }, filet: { group }, A, update(S, time, px) }
//   eye.group    your left eye and what lives around it, origin at the centre of the globe (plan EYE), looking −x, nose −z:
//                the sclera (glass), the cornea (a denser glass, its thickness solid in section), the iris (a dark solid
//                ring), the tear film (and its meniscus on the lower lid), the lids (real lids that follow the globe and the
//                cornea's bulge, their lashes), the conjunctiva and its closed fold (in section), the vessels of the limbus,
//                the oxygen (veille pairs), your face (a glass mask, the head of 022 / 028 / 055 ×10), your index finger, the
//                water that falls, the amoeba. world.js adds it to the place OEIL.
//   filet.group  the net, origin at plan FILET.at on the bench (world.js adds it to the place BANC; shown when S.item is
//                ITEM.FILET): beads (small molecules) → chains → a net, its triggers, its water, its silicone links, the
//                oxygen that crosses it (veille) or stops it (signal), the drop on its surface.
//   A            anchors (Object3D): seat (WHERE THE LENS SITS: its +y is the eye's axis outward, −x; its origin where the
//                lens's back rim plane crosses the axis — per S.kind: SOFT on the sclera, PMMA on the cornea, GLASS 1888 on
//                the white — moved by blink, decenter, slip), fingertip (the lens on your finger: its origin the lens's rim
//                plane, its +y INTO the pad, so the lens lies dome down on the pulp, CONCAVE SIDE UP, like a bowl; near the
//                eye the pad faces the eye and fingertip ≈ seat), apex (the cornea's top), limbusTop, fornixUp (the upper
//                fold, in the plane z = 0), lidUp (the upper lid's margin), amoeba, netO2 (an oxygen molecule crossing the
//                net), netHole (where the oxygen stopped the net)
//
// NUMBERS READ (FIRST in world.js, nothing else):
//   OEIL  cut 0 → 1 the section by the plane z = 0 (the +z halves fade away, the cut faces appear) · face 0 → 1 your face
//         blink 0 open → 1 closed (one blink = 0 → 1 → 0 in ≈ 0.3 s) · shut 0 → 1 the lid held closed (the night: the
//         oxygen then comes from the lid, a third of it) · tears 0 → 1 the tear film (and its sheen, its meniscus)
//         o2 0 → 1 the oxygen coming in (veille pairs): fast in the air, slower and smaller in the tears, into the cornea
//         through 0 the oxygen stopped against the lens → 1 crossing it (0.33: a third) · starve 0 → 1 the cornea swells
//         and clouds · vessels 0 the loops of the limbus only (ink) → 1 vessels grown toward the centre (signal, a bright
//         head that advances) · onEye 0 → 1 the lens seated (world.js moves it; here: the tear film splits around it)
//         decenter 0 → 1 the lens off-centre toward the temple · slip 0 → 1 the lens slid up under the upper lid (no
//         further than the fold) · fornix 0 → 1 the fold of the conjunctiva lit (veille), « un cul-de-sac. Fermé. »
//         finger 0 away (FINGER.rest) → 1 near the eye (FINGER.near), the pad turning from up to facing the eye; with
//         finger 1, onEye 0 → 1 also brings the finger to the lens's front (the transfer) · rain 0 → 1 drops falling on
//         the face · amoeba 0 none → 1 in a drop on the lens → 2 flattened between the lens's back and the cornea (signal)
//         kind (the seat), read from S like the others
//   FILET chain 0 free small molecules → 1 chains grown from their triggers → 2 bound by darker bridges into a net
//         trig 0 → 1 the triggers spark (veille, one by one) and stay awake · soak 0 dry, collapsed → 1 full of water,
//         swollen · sil 0 → 1 silicone links in half the chains (a colder grey) · o2net 0 → 1 oxygen crossing (few and slow
//         by the water at sil 0, many and fast along the silicone at sil 1) · block 0 → 1 oxygen (signal) where the net
//         forms: there the chains stop, a hole · leach 0 → 1 the loose molecules leave into the water · wetting 0 no drop,
//         0.05 → a drop that beads off the surface (silicone) → 1 it spreads (treated)
//   both  set, item
// update(S, time, px): sixteen times a frame, no allocation, S and time only.
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { solid, glass, asShell, lineMat, edgesOf, mergeGeometries } from "@kit/build3d.js";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { EYE, FINGER, AMOEBA, FILET, SOFT, PMMA1949, GLASS1888, SET, ITEM, KIND } from "./plan.js";

const DEG = Math.PI / 180;
const C = EYE.cornea;
const KC = -(C.apex[0] + C.R); //          the cornea's centre of curvature, ahead of the globe's (5.32)
const TL = Math.atan2(C.half, -C.limbus); // the limbus seen from the globe's centre (angle from the axis)
const PSI = Math.asin(C.half / C.R); //     the limbus seen from the cornea's centre
const TEAR = EYE.tear;
const RG = EYE.r;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const sag = (R, a) => R - Math.sqrt(Math.max(R * R - a * a, 0));
/** x on a sphere bulging toward −x, its apex at `apex`, at `rho` from the axis. */
const xSphere = (apex, R, rho) => apex + R - Math.sqrt(Math.max(R * R - rho * rho, 0));
const xCornea = (rho) => xSphere(C.apex[0], C.R, rho);
/** x of the eye's surface (cornea, then sclera) at `rho` from the axis. */
const xEye = (rho) => (rho <= C.half ? xCornea(rho) : -Math.sqrt(Math.max(RG * RG - rho * rho, 0)));
/** The eye's radius (from the globe's centre) along a direction at cos γ from the axis: the cornea bulges, the sclera is round. */
function eyeR(cosG) {
  if (cosG < Math.cos(TL)) return RG;
  return KC * cosG + Math.sqrt(Math.max(KC * KC * cosG * cosG - KC * KC + C.R * C.R, 0));
}
// the soft lens, seated (for the tear film and the oxygen's layers): its back on the film, its front ct further out
const LB = { apex: C.apex[0] - TEAR, R: SOFT.bc };
const LF = { apex: C.apex[0] - TEAR - SOFT.ct, R: SOFT.fc };
const SOFT_RIM = LB.apex + sag(SOFT.bc, SOFT.d / 2); // the soft lens's rim plane on the axis (−9.64): on the sclera
const RIM = {
  [KIND.SOFT]: SOFT_RIM, [KIND.TORN]: SOFT_RIM, [KIND.GEL]: SOFT_RIM,
  [KIND.PMMA]: LB.apex + sag(PMMA1949.bc, PMMA1949.d / 2), // on the cornea alone
  [KIND.GLASS]: -Math.sqrt(RG * RG - (GLASS1888.d / 2) ** 2) - TEAR, // its rim far out on the white
};
const LENS_UP = sag(SOFT.bc, SOFT.d / 2) + SOFT.ct; // rim plane → front apex (the lens lies dome down on the pad)

/* ───────────────────────────── helpers ───────────────────────────── */

const AXIAL = new THREE.Matrix4().makeRotationZ(Math.PI / 2); // a lathe's +y → the eye's −x
/** A profile [r, h] (h outward along the eye's axis) turned around it: side 0 the half the cut keeps (z ≤ 0), 1 the other, -1 whole. */
function axial(profile, side, seg = 72) {
  const pts = profile.map(([r, h]) => new THREE.Vector2(r, h));
  const g = side < 0 ? new THREE.LatheGeometry(pts, seg * 2) : new THREE.LatheGeometry(pts, seg, side ? -Math.PI / 2 : Math.PI / 2, Math.PI);
  g.applyMatrix4(AXIAL);
  return g;
}
/** A flat strip of n pairs in the plane z (the cut faces): set(i, ax, ay, bx, by), then commit(). */
function strip(n, mat, z = 0) {
  const pos = new Float32Array(n * 6);
  const nor = new Float32Array(n * 6);
  for (let i = 0; i < n * 2; i++) nor[i * 3 + 2] = 1;
  const idx = [];
  for (let i = 0; i < n - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setIndex(idx);
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false;
  return {
    mesh,
    set(i, ax, ay, bx, by) {
      pos[i * 6] = ax; pos[i * 6 + 1] = ay; pos[i * 6 + 2] = z;
      pos[i * 6 + 3] = bx; pos[i * 6 + 4] = by; pos[i * 6 + 5] = z;
    },
    commit() { g.attributes.position.needsUpdate = true; },
  };
}
/** nSeg screen-space segments whose ends are rewritten in place (no allocation): arr[i*6 … i*6+5]. */
function segs(nSeg, mat) {
  const geo = new LineSegmentsGeometry();
  geo.setPositions(new Float32Array(nSeg * 6));
  const obj = new LineSegments2(geo, mat);
  obj.frustumCulled = false;
  obj.renderOrder = 3;
  const attr = geo.attributes.instanceStart;
  return { obj, arr: attr.data.array, commit() { attr.data.needsUpdate = true; } };
}
/** Soft balls of light for an InstancedMesh: bright where they face the eye, nothing at their rim (never a flat disc). */
function glowBalls(color, k) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { uColor: { value: new THREE.Color(color) }, uK: { value: k } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main() {
        vec4 p = vec4(position, 1.0); vec3 n = normal;
        #ifdef USE_INSTANCING
          p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
        #endif
        vec4 mv = modelViewMatrix * p;
        vN = normalMatrix * n; vV = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uK; varying vec3 vN; varying vec3 vV;
      void main() {
        float f = clamp(dot(normalize(vN + vec3(1e-6)), normalize(vV + vec3(1e-6))), 0.0, 1.0);
        gl_FragColor = vec4(uColor * uK * pow(f, 2.4), 1.0);
      }`,
  });
}
/** A lit solid that also glows a little (the molecules: veille or signal). */
function lit(color, k, o = {}) {
  const m = solid(color, { rough: 0.35, ...o });
  m.emissive = new THREE.Color(color).multiplyScalar(k);
  return m;
}
/** Two spheres side by side along x: O₂. */
function pairGeo(r) {
  const a = new THREE.SphereGeometry(r, 14, 10);
  a.translate(-r * 0.8, 0, 0);
  const b = new THREE.SphereGeometry(r, 14, 10);
  b.translate(r * 0.8, 0, 0);
  return mergeGeometries([a, b]);
}
/** Smooth normals of an indexed geometry whose positions moved (in place, no allocation). */
function renormal(pos, nor, idx) {
  nor.fill(0);
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const o of [a, b, c]) { nor[o] += nx; nor[o + 1] += ny; nor[o + 2] += nz; }
  }
  for (let i = 0; i < nor.length; i += 3) {
    const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1;
    nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l;
  }
}

/* ───────────────────────────── your face: the glass head of 022 / 028 / 055, ×10, a mask around the left eye ───────────────────────────── */

const SKULL = [
  { c: [0, 2.2, -1.5], r: [7.6, 8.5, 9.7] },
  { c: [0, -3.8, 2.0], r: [6.5, 7.4, 6.5], k: 1.8 },
  { c: [0, -8.4, 4.4], r: [2.8, 2.1, 2.3], k: 2.2 },
  { c: [0, 2.6, 6.3], r: [5.9, 1.4, 2.4], k: 1.0 },
  { c: [4.8, -1.6, 3.3], r: [2.0, 1.8, 2.6], k: 2.4 },
  { c: [-4.8, -1.6, 3.3], r: [2.0, 1.8, 2.6], k: 2.4 },
  { c: [0, 0.2, 7.3], r: [0.95, 3.0, 1.55], k: 0.8 },
  { c: [0, -2.7, 8.1], r: [1.3, 1.35, 2.3], k: 1.0 },
  { c: [0, -6.5, 6.5], r: [2.6, 1.1, 1.7], k: 1.8 },
];
const HEAD_EYE = [3.2, 1.2, 6.0]; // your left eye in the head's frame (face +z, its left +x)
function faceGeometry() {
  const far = (d, c, r) => {
    const ax = d.x / r[0], ay = d.y / r[1], az = d.z / r[2];
    const bx = c[0] / r[0], by = c[1] / r[1], bz = c[2] / r[2];
    const a = ax * ax + ay * ay + az * az;
    const b = ax * bx + ay * by + az * bz;
    const disc = b * b - a * (bx * bx + by * by + bz * bz - 1);
    return disc > 0 ? Math.max(0, (b + Math.sqrt(disc)) / a) : 0;
  };
  const smax = (a, b, k) => {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.max(a, b) + h * h * k * 0.25;
  };
  const ico = new THREE.IcosahedronGeometry(1, 24);
  ico.deleteAttribute("uv");
  ico.deleteAttribute("normal");
  const g = mergeVertices(ico, 1e-5);
  const pos = g.attributes.position;
  const d = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    d.fromBufferAttribute(pos, i).normalize();
    let r = far(d, SKULL[0].c, SKULL[0].r);
    for (let j = 1; j < SKULL.length; j++) r = smax(r, far(d, SKULL[j].c, SKULL[j].r), SKULL[j].k);
    // into the eye's frame: the face's forward (+z) is the eye's −x, the head's left (+x) the eye's +z (the temple)
    pos.setXYZ(i, -(d.z * r - HEAD_EYE[2]) * 10, (d.y * r - HEAD_EYE[1]) * 10, (d.x * r - HEAD_EYE[0]) * 10);
  }
  // a mask: the socket pressed back behind the eye (smoothly: no torn edge), the far side of the head flattened into
  // planes the glass barely shows (the temple at z 23, past the nose at z −46, behind the ear at x 24)
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const e = Math.sqrt((y / 11) ** 2 + (z / 16.5) ** 2);
    if (x < 6) x = lerp(x, Math.max(x, 4 + 6 * e * e), 1 - smooth(0.7, 1.35, e));
    pos.setXYZ(i, Math.min(x, 24), y, Math.max(-46, Math.min(z, 23)));
  }
  g.computeVertexNormals();
  return g;
}

/* ───────────────────────────── the lids: a band of the sphere around the eye, its margin a lip, rewritten on a blink ───────────────────────────── */

const NI = 9, NLIP = 5, NOUT = 9, NP = NI + NLIP + NOUT, NBH = 21;
const BC = 62 * DEG; //   the canthi, either side of the axis
const CAN = -1.5 * DEG; // their height
const LR = EYE.lid.r;
const LIDS = [
  { s: 1, open: Math.asin(EYE.lid.upOpen / LR), shut: Math.asin(EYE.lid.upShut / LR), fornix: Math.acos(-(C.limbus + EYE.fornix.up) / RG), lash: 30, len: 8.5 },
  { s: -1, open: Math.asin(EYE.lid.lowOpen / LR), shut: -19 * DEG, fornix: -Math.acos(-(C.limbus + EYE.fornix.down) / RG), lash: 16, len: 5.2 },
];
for (const L of LIDS) L.back = L.fornix + L.s * 6 * DEG;
const wb = (beta) => Math.pow(Math.max(0, 1 - (beta / BC) ** 2), 0.55);
const marginOf = (L, beta, c) => CAN + (lerp(L.open, L.shut, c) - CAN) * wb(beta);
const gapOf = (t) => 0.18 + 0.95 * Math.pow(t, 1.6); // the sac between the globe and the lid: thin at the margin, deep at the fold
const thOf = (t) => 1.15 + 0.85 * t;

/** The NP points of one column of lid L at β (inner surface back → margin, the lip, outer surface margin → back). */
function lidColumn(L, beta, c, P, N, o) {
  const am = marginOf(L, beta, c);
  const cb = Math.cos(beta), sb = Math.sin(beta);
  const taper = 0.5 + 0.5 * Math.sqrt(wb(beta));
  const rIn0 = eyeR(Math.cos(am) * cb) + gapOf(0);
  const lipR = (thOf(0) * taper) / 2;
  const rMid = rIn0 + lipR;
  let k = o * 3;
  const put = (a, R, nr, na) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    const dx = -ca * cb, dy = sa, dz = ca * sb; // radial
    const tx = sa * cb, ty = ca, tz = -sa * sb; // along α
    P[k] = R * dx; P[k + 1] = R * dy; P[k + 2] = R * dz;
    N[k] = nr * dx + na * tx; N[k + 1] = nr * dy + na * ty; N[k + 2] = nr * dz + na * tz;
    k += 3;
  };
  for (let i = 0; i < NI; i++) {
    const t = 1 - i / (NI - 1);
    const a = am + (L.back - am) * t;
    put(a, eyeR(Math.cos(a) * cb) + gapOf(t), -1, 0);
  }
  for (let j = 0; j < NLIP; j++) {
    const f = (Math.PI * (j + 1)) / (NLIP + 1);
    put(am - L.s * (lipR / rMid) * Math.sin(f), rMid - lipR * Math.cos(f), -Math.cos(f), -L.s * Math.sin(f));
  }
  for (let i = 0; i < NOUT; i++) {
    const t = i / (NOUT - 1);
    const a = am + (L.back - am) * t;
    put(a, eyeR(Math.cos(a) * cb) + gapOf(t) + thOf(t) * taper, 1, 0);
  }
}
function lidGeometry() {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NBH * NP * 3), 3));
  g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(NBH * NP * 3), 3));
  const idx = [];
  for (let i = 0; i < NBH - 1; i++) for (let k = 0; k < NP - 1; k++) {
    const a = i * NP + k, b = a + NP;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  g.setIndex(idx);
  return g;
}

/* ───────────────────────────── THE EYE AND THE NET ───────────────────────────── */

export function buildOeil() {
  const ink = BRAND.ink;
  const eye = { group: new THREE.Group(), fog: (d) => 0.17 / Math.max(45, d) };
  const G = eye.group;
  const far = { glass: [], solid: [], line: [] }; // what the cut takes away (the +z halves)

  /* the sclera, the cornea, the iris — each in two halves (the cut keeps z ≤ 0) */
  const scleraP = [];
  for (let i = 0; i <= 48; i++) { const a = TL + ((Math.PI - TL) * i) / 48; scleraP.push([RG * Math.sin(a), RG * Math.cos(a)]); }
  const corneaP = [];
  for (let i = 0; i <= 24; i++) { const a = (PSI * i) / 24; corneaP.push([C.R * Math.sin(a), KC + C.R * Math.cos(a)]); }
  const hI = -EYE.iris.x;
  const irisP = [[EYE.iris.pupil, hI + 0.22], [EYE.iris.r, hI + 0.02], [EYE.iris.r, hI - 0.16], [EYE.iris.pupil, hI - 0.04], [EYE.iris.pupil, hI + 0.22]];
  const scleraMats = [0, 1].map(() => glass(ink, { base: 0, rim: 0.55, power: 2.2, edge: 0.34, spec: 0.35, through: 0.22 }));
  const corneaMats = [0, 1].map(() => glass(ink, { base: 0.02, rim: 0.72, power: 1.9, edge: 0.46, spec: 0.42, through: 0.1 }));
  const lidMats = [0, 1].map(() => glass(ink, { base: 0, rim: 0.44, power: 2.3, edge: 0.42, spec: 0.3, through: 0.1 }));
  const irisMats = [solid(0x3b4045, { rough: 0.55, double: true }), solid(0x3b4045, { rough: 0.55, double: true, opacity: 0.999 })];
  far.glass.push(scleraMats[1], corneaMats[1], lidMats[1]);
  const near = [scleraMats[0], corneaMats[0], lidMats[0]];
  far.solid.push(irisMats[1]);
  const shells = [];
  for (const side of [0, 1]) {
    const sclera = new THREE.Mesh(axial(scleraP, side), scleraMats[side]);
    const cornea = new THREE.Mesh(axial(corneaP, side), corneaMats[side]);
    const iris = new THREE.Mesh(axial(irisP, side, 48), irisMats[side]);
    G.add(sclera, cornea, iris);
    shells.push(sclera, cornea);
  }

  /* the lids: four meshes (upper / lower × two halves), rewritten when they move */
  const lidMesh = [];
  for (const L of LIDS) for (const side of [0, 1]) {
    const m = new THREE.Mesh(lidGeometry(), lidMats[side]);
    m.frustumCulled = false;
    m.userData = { L, side };
    lidMesh.push(m);
    G.add(m);
    shells.push(m);
  }
  asShell(shells, 20);

  /* the limbus: a fine ring where the cornea meets the white */
  const limbus = [0, 1].map((side) => {
    const l = segs(24, lineMat(ink, 1.8, { opacity: 0.55 }));
    for (let i = 0; i < 24; i++) for (let e = 0; e < 2; e++) {
      const a = (side ? -Math.PI / 2 : Math.PI / 2) + (Math.PI * (i + e)) / 24;
      l.arr.set([C.limbus - 0.02, C.half * Math.sin(a), C.half * Math.cos(a)], i * 6 + e * 3);
    }
    l.commit();
    G.add(l.obj);
    return l;
  });
  far.line.push(limbus[1].obj.material);

  /* the cut faces (plane z = 0): three greys — the cornea lightest, the sclera and the lids mid, the iris dark */
  const cutFace = (c, o = {}) => solid(c, { rough: 0.55, double: true, opacity: 0.999, ...o });
  const fCornea = cutFace(0xa6abaf, { rough: 0.45 });
  const fSclera = cutFace(0x7d8287);
  const fLid = cutFace(0x63686d, { rough: 0.7 });
  const fIris = cutFace(0x34383c);
  const fTear = cutFace(0xdfe5e8, { rough: 0.2 });
  const fSac = new THREE.MeshBasicMaterial({ color: new THREE.Color(BRAND.veille), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const cutMats = [fCornea, fSclera, fLid, fIris];
  const scleraCut = strip(97, fSclera);
  for (let i = 0; i <= 96; i++) {
    const a = TL + ((2 * Math.PI - 2 * TL) * i) / 96;
    scleraCut.set(i, -RG * Math.cos(a), RG * Math.sin(a), -(RG - 0.6) * Math.cos(a), (RG - 0.6) * Math.sin(a));
  }
  scleraCut.commit();
  const corneaCut = strip(41, fCornea);
  const irisCut = [strip(9, fIris), strip(9, fIris)];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8, r = lerp(EYE.iris.pupil, EYE.iris.r, u);
    for (const [k, sgn] of [[0, 1], [1, -1]]) irisCut[k].set(i, -(hI + 0.22 - 0.2 * u), sgn * r, -(hI - 0.04 - 0.12 * u), sgn * r);
  }
  irisCut.forEach((s) => s.commit());
  const tearBare = strip(41, fTear, -0.01);
  const tearPost = strip(41, fTear, -0.01);
  const tearPre = strip(37, fTear, -0.01);
  const lidCut = LIDS.map(() => strip(NI + 3, fLid));
  const sacCut = LIDS.map(() => strip(14, fSac, 0.006));
  const cutMeshes = [scleraCut, corneaCut, ...irisCut, tearBare, tearPost, tearPre, ...lidCut, ...sacCut];
  for (const s of cutMeshes) G.add(s.mesh);
  // the conjunctiva in the cut: along the globe from the limbus, the fold, back along the lid to its margin
  const NCJ = 12 + 7 + 13;
  const conjMat = lineMat(ink, 2.2, { opacity: 0.55 });
  const conj = LIDS.map(() => segs(NCJ - 1, conjMat));
  for (const c of conj) G.add(c.obj);
  const conjInk = new THREE.Color(ink);
  const conjLit = new THREE.Color(BRAND.veille).multiplyScalar(2.2);

  /* the lashes, the tear meniscus on the lids' margins */
  const rl = rng(31);
  const lashes = [];
  for (const L of LIDS) for (let i = 0; i < L.lash; i++) {
    const u = (i + 0.5 + (rl() - 0.5) * 0.6) / L.lash;
    lashes.push({ L, beta: (-0.9 + 1.84 * u) * BC, len: L.len * (0.78 + 0.32 * rl()) * (0.7 + 0.3 * Math.sin(Math.PI * u)), tw: (rl() - 0.5) * 0.25 });
  }
  const LSEG = 4;
  const lashLines = segs(lashes.length * LSEG, lineMat(ink, 1.9, { opacity: 0.72 }));
  G.add(lashLines.obj);
  const NMEN = 22;
  const meniscus = segs(2 * (NMEN - 1), lineMat(ink, 2.6, { opacity: 0.85, hdr: 1.25 }));
  G.add(meniscus.obj);
  const rimMat = lineMat(ink, 2.2, { opacity: 0.7 });
  const rims = segs(2 * (NMEN - 1), rimMat); // the front of each lid's margin: the line that says « eyelid »
  G.add(rims.obj);

  /* the tear film's sheen: a thin layer that flows down the dome (on the cornea, or on the lens's front when it is on) */
  const sheenCap = (apex, R, rmax) => {
    const p = [];
    for (let i = 0; i <= 20; i++) { const r = (rmax * i) / 20; p.push([r, -xSphere(apex, R, r)]); }
    return axial(p, -1, 48);
  };
  const sheenGeo = [sheenCap(C.apex[0] - TEAR, C.R + TEAR, C.half), sheenCap(LF.apex - TEAR, LF.R + TEAR, 6.7)];
  const sheenMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(ink) }, uTime: { value: 0 }, uAmount: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -mv.xyz; vP = position; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uTime, uAmount; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main() {
        if (uAmount < 0.003) discard;
        float g = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        float w = 0.5 + 0.5 * sin(vP.y * 1.05 + vP.z * 0.3 + uTime * 1.5);
        float l = (0.01 + 0.18 * pow(g, 3.0)) * (0.55 + 0.45 * w * w);
        gl_FragColor = vec4(uColor * l * uAmount, 1.0);
      }`,
  });
  const sheen = new THREE.Mesh(sheenGeo[0], sheenMat);
  sheen.renderOrder = 21;
  G.add(sheen);

  /* the vessels: loops at the limbus (ink, always) and sprouts that grow toward the centre (signal) */
  const rv = rng(47);
  const NV = EYE.vessels;
  const vpt = (rho, phi, arr, o) => {
    arr[o] = xEye(rho) - 0.03; arr[o + 1] = rho * Math.sin(phi); arr[o + 2] = rho * Math.cos(phi);
  };
  const phis = [];
  for (let k = 0; k < NV; k++) phis.push((2 * Math.PI * (k + 0.5 + (rv() - 0.5) * 0.5)) / NV);
  const arcMat = [lineMat(ink, 1.8, { opacity: 0.35 }), lineMat(ink, 1.8, { opacity: 0.35 })];
  const arcs = [0, 1].map((side) => {
    const ks = phis.map((p, k) => k).filter((k) => (Math.cos(phis[k]) > 0 ? 1 : 0) === side);
    const l = segs(ks.length * 7, arcMat[side]);
    const tmp = new Float32Array(8 * 3);
    ks.forEach((k, n) => {
      const p = phis[k], w = 0.05 + 0.02 * rv();
      const pts = [[8.6, p - w], [7.4, p - w * 1.1], [6.5, p - w], [6.12, p - w * 0.5], [6.12, p + w * 0.5], [6.5, p + w], [7.4, p + w * 1.1], [8.6, p + w]];
      pts.forEach(([r, a], j) => vpt(r, a, tmp, j * 3));
      for (let j = 0; j < 7; j++) { l.arr.set(tmp.subarray(j * 3, j * 3 + 3), (n * 7 + j) * 6); l.arr.set(tmp.subarray(j * 3 + 3, j * 3 + 6), (n * 7 + j) * 6 + 3); }
    });
    l.commit();
    G.add(l.obj);
    return l;
  });
  far.line.push(arcMat[1]);
  const NSP = 36, MSP = 12;
  const sprouts = [];
  for (let s = 0; s < NSP; s++) {
    const p0 = phis[s % NV] + (s >= NV ? 0.035 : 0);
    const end = C.half * (1 - (0.34 + 0.4 * rv()));
    const pts = new Float32Array(MSP * 3);
    const wob = rv() * 6.28, amp = 0.04 + 0.05 * rv();
    for (let j = 0; j < MSP; j++) {
      const u = j / (MSP - 1);
      vpt(lerp(6.12, end, u), p0 + amp * Math.sin(u * 5 + wob) * u, pts, j * 3);
    }
    sprouts.push({ pts, delay: 0.16 * rv(), z: pts[2] });
  }
  const sproutLines = segs(NSP * (MSP - 1), lineMat(BRAND.signal, 2.4, { hdr: 1.3 }));
  G.add(sproutLines.obj);
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.24, 12, 8), glowBalls(BRAND.signal, 1.5), NSP);
  heads.frustumCulled = false;
  G.add(heads);

  /* the oxygen: veille pairs from the air (or, eye shut, from the lid) through the tears and the lens into the cornea */
  const NO2 = 120;
  const ro = rng(7);
  const mol = [];
  for (let i = 0; i < NO2; i++) {
    const a = ro() * 6.283, b = Math.sqrt(ro()) * 5.3;
    mol.push({
      yW: b * Math.sin(a), zW: b * Math.cos(a), yS: (ro() * 2 - 1) * 5.3, zS: 0.12 + 0.4 * ro(),
      T: 12 + 5 * ro(), c: ro(), air: 30 + 12 * ro(), depth: 0.12 + 0.36 * ro(), gate: 0.12 + 0.76 * ro(), seen: 0.06 + 0.88 * ro(),
      night: ro(), f: ro(), w: 0.6 + 0.8 * ro(),
    });
  }
  const o2 = new THREE.InstancedMesh(pairGeo(0.3), lit(BRAND.veille, 0.6), NO2);
  o2.frustumCulled = false;
  G.add(o2);

  /* your finger: an index in glass, its nail, the creases of its joints */
  const FP = [[0.01, 22.0], [2.6, 21.6], [4.4, 20.6], [5.7, 19.0], [6.5, 17.0], [6.85, 14.5], [6.9, 10], [6.8, 4], [6.7, -2], [7.0, -5.5], [7.45, -8], [7.2, -10.5], [6.95, -14], [7.0, -22], [7.15, -29], [7.7, -32.5], [8.2, -35], [7.9, -38], [7.7, -45], [7.9, -60], [8.1, -78]].reverse();
  const flatZ = (g) => g.scale(1, 1, 0.84);
  const fingerGeo = flatZ(new THREE.LatheGeometry(FP.map(([r, y]) => new THREE.Vector2(r, y)), 56));
  const nailP = FP.filter(([, y]) => y > 1.5 && y < 19.6).map(([r, y]) => new THREE.Vector2(r * 1.035 + 0.12, y));
  const nailGeo = flatZ(new THREE.LatheGeometry(nailP, 20, -0.95, 1.9));
  const fingerMat = glass(ink, { base: 0.006, rim: 0.55, power: 2.2, edge: 0.4, spec: 0.7, through: 0.1 });
  const nailMat = glass(ink, { base: 0.02, rim: 0.85, power: 1.8, edge: 0.6, spec: 0.9 });
  const fingerMesh = new THREE.Mesh(fingerGeo, fingerMat);
  const nailMesh = new THREE.Mesh(nailGeo, nailMat);
  asShell([fingerMesh, nailMesh], 26);
  const finger = new THREE.Group();
  finger.add(fingerMesh, nailMesh);
  for (const [y0, r0] of [[-7.4, 7.5], [-8.9, 7.45], [-33.8, 8.0], [-35.4, 8.2]]) {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.72 + 0.56 * (i / 10)); pts.push([r0 * 1.01 * Math.sin(a), y0, r0 * 1.01 * Math.cos(a) * 0.84]); }
    const l = segs(10, lineMat(ink, 1.8, { opacity: 0.38 }));
    for (let i = 0; i < 10; i++) { l.arr.set(pts[i], i * 6); l.arr.set(pts[i + 1], i * 6 + 3); }
    l.commit();
    finger.add(l.obj);
  }
  const NC = new THREE.Vector3(0, 0.55, -0.835); // the contact on the pulp, near the tip (local)
  const PC = new THREE.Vector3(0, 15.2 + 6.85 * NC.y, 6.85 * NC.z * 0.84); // where the lens touches
  G.add(finger);

  /* your face */
  const faceGeo = faceGeometry();
  const faceMat = glass(ink, { base: 0, rim: 0.5, power: 2.6, edge: 0.36, spec: 0.14, through: 0.03 });
  const face = new THREE.Mesh(faceGeo, faceMat);
  asShell(face, 24);
  G.add(face);

  /* the water: drops falling onto the face (and the eye), ending where they land */
  const rr = rng(59);
  const NR = 64;
  const fp = faceGeo.attributes.position, fn = faceGeo.attributes.normal;
  const ups = [];
  for (let i = 0; i < fp.count; i++) if (fn.getY(i) > 0.5 && fp.getX(i) < 6 && fp.getZ(i) < 22 && fp.getZ(i) > -45) ups.push(i);
  const FALL = new THREE.Vector3(0.26, -1, 0.05).normalize();
  const drops = [];
  for (let i = 0; i < NR; i++) {
    let x, y, z;
    if (i < 14 || !ups.length) { const r = Math.sqrt(rr()) * 8, a = rr() * 6.283; y = r * Math.sin(a) + 3; z = r * Math.cos(a); x = xEye(Math.min(Math.hypot(y, z), 11.9)) - 1.5; }
    else { const v = ups[Math.floor(rr() * ups.length)]; x = fp.getX(v); y = fp.getY(v); z = fp.getZ(v); }
    drops.push({ x, y, z, len: 60 + 50 * rr(), T: 0.7 + 0.5 * rr(), c: rr(), seen: 0.05 + 0.9 * rr() });
  }
  const dropMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(ink).multiplyScalar(1.25), transparent: true, opacity: 0.9, depthWrite: false, fog: false });
  const rain = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 10, 8), dropMat, NR);
  rain.frustumCulled = false;
  G.add(rain);
  const qFall = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), FALL);

  /* the amoeba: a cell with slow pseudopods (signal), its nucleus, the drop it comes in */
  const amGeo = mergeVertices(new THREE.IcosahedronGeometry(1, 4).deleteAttribute("uv").deleteAttribute("normal"), 1e-5);
  amGeo.computeVertexNormals();
  const amBase = Float32Array.from(amGeo.attributes.position.array);
  const amPos = amGeo.attributes.position.array, amNor = amGeo.attributes.normal.array, amIdx = amGeo.index.array;
  const amMat = lit(BRAND.signal, 0.22, { rough: 0.45, opacity: 0.84 });
  const amoeba = new THREE.Group();
  const amBody = new THREE.Mesh(amGeo, amMat);
  const nucleus = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), solid(new THREE.Color(BRAND.signal).multiplyScalar(0.42), { rough: 0.5 }));
  amoeba.add(amBody, nucleus);
  G.add(amoeba);
  const dropGlass = glass(ink, { base: 0.03, rim: 0.8, power: 2.0, edge: 0.55, spec: 0.9, through: 0.15 });
  const drop = new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 24), dropGlass);
  asShell(drop, 22);
  G.add(drop);
  const PODS = [0, 1, 2, 3, 4].map((k) => ({ a: k * 1.26 + 0.3, b: 0.4 * k, w: 0.11 + 0.05 * k, amp: 0.42 + 0.08 * (k % 2) }));
  // where it rests: (1) in a drop on the lens's front, high on it · (2) flat between the lens's back and the cornea, at y 2
  const AY1 = 3.4, nF1 = new THREE.Vector3(-Math.sqrt(LF.R ** 2 - AY1 ** 2), AY1, 0).divideScalar(LF.R);
  const A1 = new THREE.Vector3(xSphere(LF.apex, LF.R, AY1), AY1, 0.15).addScaledVector(nF1, 1.05);
  const AY2 = 2;
  const A2 = new THREE.Vector3((xCornea(AY2) + xSphere(LB.apex, LB.R, AY2)) / 2, AY2, 0.15);
  const n2 = new THREE.Vector3(-Math.sqrt(C.R ** 2 - AY2 ** 2), AY2, 0).normalize();
  const qFlat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n2);

  /* anchors */
  const A = {
    seat: new THREE.Object3D(), fingertip: new THREE.Object3D(), apex: new THREE.Object3D(), limbusTop: new THREE.Object3D(),
    fornixUp: new THREE.Object3D(), lidUp: new THREE.Object3D(), amoeba: new THREE.Object3D(), netO2: new THREE.Object3D(), netHole: new THREE.Object3D(),
  };
  G.add(A.seat, A.fingertip, A.apex, A.limbusTop, A.fornixUp, A.lidUp, A.amoeba);
  A.apex.position.set(...C.apex);
  A.limbusTop.position.set(C.limbus, C.half, 0);
  A.fornixUp.position.set(-(RG + 0.6) * Math.cos(LIDS[0].fornix), (RG + 0.6) * Math.sin(LIDS[0].fornix), 0);

  /* the net */
  const filet = buildFilet(A);

  /* scratch (no allocation in update) */
  const col = new Float32Array(NP * 3), colN = new Float32Array(NP * 3);
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3();
  const ex = new THREE.Vector3(), ey = new THREE.Vector3(), ez = new THREE.Vector3();
  const q1 = new THREE.Quaternion(), q0 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
  const eul = new THREE.Euler();
  const m4 = new THREE.Matrix4(), sc = new THREE.Vector3();
  const Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
  const REST = new THREE.Vector3(...FINGER.rest), NEAR = new THREE.Vector3(...FINGER.near), HINT = new THREE.Vector3(...FINGER.dir).normalize();
  const TOUCH = new THREE.Vector3(LF.apex - 0.06, 0, 0);
  const tmpC = new THREE.Color();
  const last = { close: -1, cut: -1, starve: -1, tears: -1, vessels: -1, onEye: -1 };

  // the lids, their cut, their lashes, the meniscus, the conjunctiva — for one opening `c` and one cut
  function shapeLids(c, cut) {
    for (const m of lidMesh) {
      const { L, side } = m.userData;
      const P = m.geometry.attributes.position.array, N = m.geometry.attributes.normal.array;
      for (let i = 0; i < NBH; i++) lidColumn(L, (side ? 1 : -1) * BC * (side ? i : NBH - 1 - i) / (NBH - 1), c, P, N, i * NP);
      m.geometry.attributes.position.needsUpdate = true;
      m.geometry.attributes.normal.needsUpdate = true;
    }
    LIDS.forEach((L, li) => {
      // the cut face of the lid at β = 0
      lidColumn(L, 0, c, col, colN, 0);
      const s = lidCut[li];
      for (let i = 0; i < NI; i++) { const o = NI + NLIP + (NI - 1 - i); s.set(i, col[i * 3], col[i * 3 + 1], col[o * 3], col[o * 3 + 1]); }
      for (let j = 0; j < 3; j++) { const a = NI + j, b = NI + NLIP - 1 - j; s.set(NI + j, col[a * 3], col[a * 3 + 1], col[b * 3], col[b * 3 + 1]); }
      s.commit();
      // the conjunctiva: along the globe from the limbus to the fold, the fold, back along the lid's inside to its margin
      const am = marginOf(L, 0, c);
      const tF = (L.fornix - am) / (L.back - am);
      const rG = RG + 0.03, rF = eyeR(Math.cos(L.fornix)) + gapOf(tF);
      const rm = (rG + rF) / 2, ru = (rF - rG) / 2;
      const cj = conj[li].arr;
      let k = 0;
      const pt = (a, r) => {
        const x = -r * Math.cos(a), y = r * Math.sin(a);
        if (k > 0) { cj[(k - 1) * 6 + 3] = x; cj[(k - 1) * 6 + 4] = y; cj[(k - 1) * 6 + 5] = 0.012; }
        if (k < NCJ - 1) { cj[k * 6] = x; cj[k * 6 + 1] = y; cj[k * 6 + 2] = 0.012; }
        k++;
      };
      for (let i = 0; i < 12; i++) pt(lerp(L.s * TL, L.fornix, i / 11), rG);
      for (let i = 1; i <= 7; i++) { const w = (Math.PI * i) / 8; pt(L.fornix + L.s * (ru / rm) * Math.sin(w), rm - ru * Math.cos(w)); }
      for (let i = 0; i < 13; i++) {
        const t = tF * (1 - i / 12), a = am + (L.back - am) * t;
        pt(a, eyeR(Math.cos(a)) + gapOf(t));
      }
      conj[li].commit();
      if (li === 0) A.fornixUp.position.set(-rm * Math.cos(L.fornix + (ru / rm)), rm * Math.sin(L.fornix + (ru / rm)), 0);
      // the sac between them, lit with the fold
      const sac = sacCut[li];
      const a0 = L.s > 0 ? Math.max(TL, am) : Math.min(-TL, am);
      for (let i = 0; i < 14; i++) {
        const a = lerp(a0, L.fornix, i / 13), t = (a - am) / (L.back - am), rI = eyeR(Math.cos(a)) + gapOf(t);
        sac.set(i, -rG * Math.cos(a), rG * Math.sin(a), -rI * Math.cos(a), rI * Math.sin(a));
      }
      sac.commit();
    });
    // the lashes: out of the lip's front, curling away from the opening
    let n = 0;
    for (const h of lashes) {
      const L = h.L, am = marginOf(L, h.beta, c);
      const cb = Math.cos(h.beta), sb = Math.sin(h.beta);
      const rIn0 = eyeR(Math.cos(am) * cb) + gapOf(0), lipR = (thOf(0) * (0.5 + 0.5 * Math.sqrt(wb(h.beta)))) / 2, rMid = rIn0 + lipR;
      const f = 0.72 * Math.PI, a = am - L.s * (lipR / rMid) * Math.sin(f), R = rMid - lipR * Math.cos(f);
      const ca = Math.cos(a), sa = Math.sin(a);
      const dx = -ca * cb, dy = sa, dz = ca * sb, tx = sa * cb, ty = ca, tz = -sa * sb;
      const gone = cut > 0.5 ? 0 : 1; // in section the lashes are off the plane: gone
      const l = h.len * gone, s = L.s;
      const x0 = R * dx, y0 = R * dy, z0 = R * dz;
      const x1 = x0 + 0.5 * l * (0.92 * dx - 0.12 * s * tx), y1 = y0 + 0.5 * l * (0.92 * dy - 0.12 * s * ty), z1 = z0 + 0.5 * l * (0.92 * dz - 0.12 * s * tz) + h.tw * l * 0.3;
      const x2 = x0 + l * (0.8 * dx + 0.5 * s * tx), y2 = y0 + l * (0.8 * dy + 0.5 * s * ty), z2 = z0 + l * (0.8 * dz + 0.5 * s * tz) + h.tw * l;
      for (let j = 0; j < LSEG; j++) for (let e = 0; e < 2; e++) {
        const u = (j + e) / LSEG, w0 = (1 - u) * (1 - u), w1 = 2 * u * (1 - u), w2 = u * u;
        const o = n * 6 + e * 3;
        lashLines.arr[o] = w0 * x0 + w1 * x1 + w2 * x2; lashLines.arr[o + 1] = w0 * y0 + w1 * y1 + w2 * y2; lashLines.arr[o + 2] = w0 * z0 + w1 * z1 + w2 * z2;
        if (e === 1) n++;
      }
    }
    lashLines.commit();
    // the meniscus: the wet line where each lid's margin meets the eye
    let m = 0;
    LIDS.forEach((L) => {
      for (let i = 0; i < NMEN - 1; i++) for (let e = 0; e < 2; e++) {
        const raw = (-0.85 + 1.7 * ((i + e) / (NMEN - 1))) * BC, beta = cut > 0.5 ? Math.min(raw, 0) : raw;
        const a = marginOf(L, beta, c) - L.s * 0.9 * DEG, cb = Math.cos(beta), sb = Math.sin(beta);
        const r = eyeR(Math.cos(a) * cb) + 0.08;
        const o = m * 6 + e * 3;
        meniscus.arr[o] = -r * Math.cos(a) * cb; meniscus.arr[o + 1] = r * Math.sin(a); meniscus.arr[o + 2] = r * Math.cos(a) * sb;
        if (e === 1) m++;
      }
    });
    meniscus.commit();
    let r2 = 0;
    LIDS.forEach((L) => {
      for (let i = 0; i < NMEN - 1; i++) for (let e = 0; e < 2; e++) {
        const beta = cut > 0.5 ? 0 : (-0.92 + 1.84 * ((i + e) / (NMEN - 1))) * BC;
        const am = marginOf(L, beta, c), cb = Math.cos(beta), sb = Math.sin(beta);
        const lipR = (thOf(0) * (0.5 + 0.5 * Math.sqrt(wb(beta)))) / 2, rMid = eyeR(Math.cos(am) * cb) + gapOf(0) + lipR;
        const a = am - L.s * (lipR / rMid) * 0.97, R = rMid + 0.03;
        const o = r2 * 6 + e * 3;
        rims.arr[o] = -R * Math.cos(a) * cb; rims.arr[o + 1] = R * Math.sin(a); rims.arr[o + 2] = R * Math.cos(a) * sb;
        if (e === 1) r2++;
      }
    });
    rims.commit();
    A.lidUp.position.set(-(eyeR(Math.cos(marginOf(LIDS[0], 0, c))) + gapOf(0)) * Math.cos(marginOf(LIDS[0], 0, c)), (eyeR(Math.cos(marginOf(LIDS[0], 0, c))) + gapOf(0)) * Math.sin(marginOf(LIDS[0], 0, c)), 0);
  }

  // the cut faces of the cornea (thickened when it starves) and of the tear film (bare, or split around the lens)
  function shapeCornea(starve) {
    for (let i = 0; i <= 40; i++) {
      const p = -PSI + (2 * PSI * i) / 40, u = Math.abs(p) / PSI;
      const th = (C.thick + (C.edge - C.thick) * u * u) * (1 + 0.85 * starve);
      corneaCut.set(i, -(KC + C.R * Math.cos(p)), C.R * Math.sin(p), -(KC + (C.R - th) * Math.cos(p)), (C.R - th) * Math.sin(p));
    }
    corneaCut.commit();
  }
  function shapeTears(t) {
    const f = TEAR * t;
    for (let i = 0; i <= 40; i++) {
      const y = -6.3 + (12.6 * i) / 40, r = Math.abs(y), x = xEye(r);
      tearBare.set(i, x, y, x - f, y);
      const yb = -6.9 + (13.8 * i) / 40, rb = Math.abs(yb), xb = xEye(rb);
      tearPost.set(i, xb, yb, Math.min(xSphere(LB.apex, LB.R, rb), xb - 0.6 * f), yb);
    }
    for (let i = 0; i <= 36; i++) {
      const y = -6.6 + (13.2 * i) / 36, xf = xSphere(LF.apex, LF.R, Math.abs(y));
      tearPre.set(i, xf, y, xf - f, y);
    }
    tearBare.commit(); tearPost.commit(); tearPre.commit();
  }
  function shapeVessels(v, cut) {
    let n = 0;
    for (let s = 0; s < NSP; s++) {
      const sp = sprouts[s];
      const e = cut > 0.5 && sp.z > 0 ? 0 : clamp01((v * 1.18 - sp.delay) / 1.0);
      const head = e * (MSP - 1);
      for (let j = 0; j < MSP - 1; j++) {
        const a = Math.min(j, head), b = Math.min(j + 1, head);
        for (const [w, o] of [[a, 0], [b, 3]]) {
          const i0 = Math.min(Math.floor(w), MSP - 2), u = w - i0;
          for (let d = 0; d < 3; d++) sproutLines.arr[n * 6 + o + d] = lerp(sp.pts[i0 * 3 + d], sp.pts[(i0 + 1) * 3 + d], u);
        }
        n++;
      }
      const i0 = Math.min(Math.floor(head), MSP - 2), u = head - i0;
      v1.set(lerp(sp.pts[i0 * 3], sp.pts[i0 * 3 + 3], u), lerp(sp.pts[i0 * 3 + 1], sp.pts[i0 * 3 + 4], u), lerp(sp.pts[i0 * 3 + 2], sp.pts[i0 * 3 + 5], u));
      sc.setScalar(e > 0.02 ? 1 : 0);
      m4.compose(v1, q1.identity(), sc);
      heads.setMatrixAt(s, m4);
    }
    sproutLines.commit();
    heads.instanceMatrix.needsUpdate = true;
  }

  return {
    eye, filet: { group: filet.group }, A,
    update(S, time) {
      filet.update(S, time);
      if (Math.round(S.set) !== SET.OEIL) return;
      const cut = clamp01(S.cut);
      const close = clamp01(Math.max(S.blink, S.shut));
      const starve = clamp01(S.starve);
      const tears = clamp01(S.tears);
      const lensOn = S.onEye >= 0.5;

      /* the cut: the +z halves fade, the faces appear */
      for (const m of far.glass) m.uniforms.uAmount.value = 1 - cut;
      for (const m of near) m.uniforms.uAmount.value = 1 - 0.6 * cut;
      for (const m of far.solid) { m.opacity = 1 - cut; m.visible = cut < 0.995; }
      for (const m of far.line) m.opacity = 0.55 * (1 - cut);
      rimMat.opacity = 0.7 * (1 - cut);
      for (const m of cutMats) { m.opacity = cut; m.visible = cut > 0.005; }
      fTear.opacity = 0.55 * cut * tears;
      fTear.visible = cut > 0.005 && tears > 0.01;
      tearBare.mesh.visible = !lensOn;
      tearPost.mesh.visible = tearPre.mesh.visible = lensOn;
      const fx = clamp01(S.fornix);
      fSac.opacity = cut * (0.06 + 0.32 * fx);
      fSac.visible = cut > 0.005;
      conjMat.opacity = cut * (0.55 + 0.45 * fx);
      conjMat.linewidth = 2.2 + 1.3 * fx;
      conjMat.color.copy(conjInk).lerp(conjLit, fx);
      for (const c of conj) c.obj.visible = cut > 0.005;

      /* the cornea starving: milky, thicker */
      for (const m of corneaMats) m.uniforms.uBase.value = 0.025 + 0.16 * starve;
      fCornea.color.setRGB(0.651, 0.671, 0.686).lerp(tmpC.setRGB(0.9, 0.9, 0.87), starve);
      if (starve !== last.starve) { shapeCornea(starve); last.starve = starve; }
      if (tears !== last.tears) { shapeTears(tears); last.tears = tears; }
      if (close !== last.close || (cut > 0.5) !== (last.cut > 0.5)) { shapeLids(close, cut); last.close = close; }
      const v = clamp01(S.vessels);
      if (v !== last.vessels || (cut > 0.5) !== (last.cut > 0.5)) { shapeVessels(v, cut); last.vessels = v; }
      last.cut = cut;
      sproutLines.obj.visible = heads.visible = v > 0.005;
      arcMat[0].color.set(ink).lerp(tmpC.set(BRAND.signal), v);
      arcMat[1].color.copy(arcMat[0].color);
      arcMat[0].opacity = 0.35 + 0.3 * v;
      arcMat[1].opacity = arcMat[0].opacity * (1 - cut);

      /* the tears' sheen */
      sheen.geometry = sheenGeo[lensOn ? 1 : 0];
      sheenMat.uniforms.uTime.value = time;
      sheenMat.uniforms.uAmount.value = tears * (1 - cut);
      sheen.visible = tears * (1 - cut) > 0.003;
      meniscus.obj.material.opacity = 0.85 * tears * (1 - cut);
      meniscus.obj.visible = tears * (1 - cut) > 0.01;

      /* the seat: on the eye per kind, off-centre toward the temple, or slid up under the lid; a blink lifts it a hair */
      const slip = smooth(0, 1, S.slip);
      const rim = Math.abs(SOFT_RIM); // ONE seat for every kind: lentille.js draws each kind for this eye (−9.64)
      eul.set(0, 0.21 * S.decenter, -50 * DEG * slip - 2.5 * DEG * close + 0.05 * S.decenter, "YZX");
      q1.setFromEuler(eul);
      A.seat.position.set(-lerp(rim, 9.3, slip), 0, 0).applyQuaternion(q1);
      A.seat.quaternion.copy(q1).multiply(q0);

      /* your finger: from below-front, the pad turning from up to facing the eye; with it near, onEye brings it to the lens */
      const fv = clamp01(S.finger);
      finger.visible = fv > 0.01;
      if (finger.visible) {
        const sN = smooth(0, 1, fv);
        v1.set(0, 1, 0).lerp(X, sN).normalize(); // the pad's normal
        v2.copy(HINT).addScaledVector(v1, -HINT.dot(v1));
        if (v2.lengthSq() < 1e-6) v2.set(0, 0, -1);
        v2.normalize();
        ey.copy(v1).multiplyScalar(NC.y).addScaledVector(v2, -NC.z);
        ez.copy(v1).multiplyScalar(NC.z).addScaledVector(v2, NC.y);
        ex.crossVectors(ey, ez);
        m4.makeBasis(ex, ey, ez);
        finger.quaternion.setFromRotationMatrix(m4);
        v3.copy(REST).lerp(NEAR, sN).lerp(TOUCH, clamp01(S.onEye) * smooth(0.5, 1, fv)); // where the pad touches
        v4.copy(PC).applyQuaternion(finger.quaternion);
        finger.position.copy(v3).sub(v4);
        A.fingertip.position.copy(v3).addScaledVector(v1, LENS_UP);
        v2.copy(v1).negate();
        A.fingertip.quaternion.setFromUnitVectors(Y, v2);
      }

      /* your face */
      faceMat.uniforms.uAmount.value = clamp01(S.face);
      face.visible = S.face > 0.01;

      /* the oxygen */
      const o2v = clamp01(S.o2);
      o2.visible = o2v > 0.003;
      if (o2.visible) {
        const shutK = smooth(0.5, 1, S.shut);
        const thr = clamp01(S.through), film = TEAR * tears;
        for (let i = 0; i < NO2; i++) {
          const m = mol[i];
          const vis = smooth(m.seen - 0.06, m.seen + 0.06, o2v) * lerp(1, m.night > 0.67 ? 1 : 0, shutK);
          if (vis < 0.01) { sc.setScalar(0); m4.compose(v1.set(0, 0, 0), q1.identity(), sc); o2.setMatrixAt(i, m4); continue; }
          const y = lerp(m.yW, m.yS, cut), z = lerp(m.zW, m.zS, cut), rho = Math.hypot(y, z);
          const xc = xCornea(rho);
          const xF = lensOn ? xSphere(LF.apex, LF.R, rho) : xc;
          const xB = lensOn ? xSphere(LB.apex, LB.R, rho) : xc;
          const xTop = xF - film;
          const air = lerp(m.air, 0.6, shutK);
          const tF = film / 0.16, tL = (xB - xF) / 0.12, tP = Math.max(xc - xB, 0) / 0.14, tC = m.depth / 0.09, tE = 0.8;
          const tA = Math.max(m.T - tF - tL - tP - tC - tE - 0.2, 1);
          const tau = (((time / m.T + m.c) % 1) + 1) % 1 * m.T;
          let x, s = 0.55;
          const t1 = tA + tF, t2 = t1 + tL, t3 = t2 + tP, t4 = t3 + tC;
          if (tau < tA) { x = xTop - air * (1 - tau / tA); s = 1; }
          else if (tau < t1) { const u = (tau - tA) / tF; x = xTop + film * u; s = lerp(1, 0.55, u); }
          else if (tau < t2) x = xF + (xB - xF) * ((tau - t1) / tL);
          else if (tau < t3) x = xB + (xc - xB) * ((tau - t2) / tP);
          else if (tau < t4) x = xc + m.depth * ((tau - t3) / tC);
          else { x = xc + m.depth; s = 0.55 * (1 - smooth(0, tE, tau - t4)); }
          if (lensOn && tau >= t1) {
            // stopped against the lens: held in the film over its front, fading
            const g = smooth(m.gate - 0.12, m.gate + 0.12, thr);
            const xs = xF - 0.08 + 0.025 * Math.sin(time * 3.1 + m.c * 20);
            const ss = 0.55 * (1 - smooth(t1 + 0.45 * (m.T - t1), m.T - 0.3, tau));
            x = lerp(xs, x, g);
            s = lerp(ss, s, g);
          }
          const inAir = tau < tA ? 1 - tau / tA : 0;
          v1.set(x, y + 0.3 * inAir * Math.sin(time * 0.8 + m.c * 17), z + 0.3 * inAir * Math.cos(time * 0.7 + m.c * 11));
          const spin = tau < tA ? 1 : 0.3;
          eul.set(m.f * 6.28 + time * m.w * spin, m.f * 3 + time * 0.6 * m.w * spin, m.f * 2, "XYZ");
          q1.setFromEuler(eul);
          sc.setScalar(s * vis);
          m4.compose(v1, q1, sc);
          o2.setMatrixAt(i, m4);
        }
        o2.instanceMatrix.needsUpdate = true;
      }

      /* the water */
      const rv2 = clamp01(S.rain);
      rain.visible = rv2 > 0.003;
      if (rain.visible) {
        for (let i = 0; i < NR; i++) {
          const d = drops[i];
          const tau = (((time / d.T + d.c) % 1) + 1) % 1;
          const fall = d.len * (1 - tau / 0.82); // the last 18 % of its period: landed, gone
          const on = tau < 0.82 && smooth(d.seen - 0.05, d.seen + 0.05, rv2) > 0.5;
          v1.set(d.x - FALL.x * fall, d.y - FALL.y * fall, d.z - FALL.z * fall);
          sc.set(on ? 1.1 : 0, on ? 5 : 0, on ? 1.1 : 0);
          m4.compose(v1, qFall, sc);
          rain.setMatrixAt(i, m4);
        }
        rain.instanceMatrix.needsUpdate = true;
      }

      /* the amoeba */
      const am = Math.max(0, Math.min(2, S.amoeba));
      amoeba.visible = am > 0.01;
      drop.visible = am > 0.01 && am < 1.45;
      if (amoeba.visible) {
        // its pseudopods: five slow lobes
        for (let i = 0; i < amBase.length; i += 3) {
          const bx = amBase[i], by = amBase[i + 1], bz = amBase[i + 2];
          let r = 1;
          for (const p of PODS) {
            const a = p.a + time * p.w, b = p.b + 0.6 * Math.sin(time * p.w * 0.7 + p.a);
            const dx = Math.cos(a) * Math.cos(b), dy = Math.sin(b), dz = Math.sin(a) * Math.cos(b);
            const k = Math.max(0, bx * dx + by * dy + bz * dz);
            r += p.amp * (0.6 + 0.4 * Math.sin(time * 0.5 + p.a * 3)) * k * k * k * k;
          }
          amPos[i] = bx * r; amPos[i + 1] = by * r; amPos[i + 2] = bz * r;
        }
        renormal(amPos, amNor, amIdx);
        amGeo.attributes.position.needsUpdate = true;
        amGeo.attributes.normal.needsUpdate = true;
        // from the drop, round the lens's edge, under it, flat
        const k2 = smooth(1, 2, am);
        if (am <= 1) amoeba.position.copy(A1);
        else if (k2 < 0.5) {
          const u = k2 / 0.5, y = lerp(AY1, 7.5, u);
          amoeba.position.set(xSphere(LF.apex, LF.R, Math.min(y, 6.9)) - 1.05 * (1 - u) - 0.5 * Math.sin(Math.PI * u), y, 0.15);
        } else {
          const u = (k2 - 0.5) / 0.5, y = lerp(7.3, AY2, u), r = Math.min(Math.abs(y), 6.9);
          amoeba.position.set((xEye(r) + xSphere(LB.apex, LB.R, r)) / 2, y, 0.15);
        }
        const flat = smooth(0.55, 1, k2);
        amoeba.quaternion.identity().slerp(qFlat, flat);
        const R = AMOEBA.r * smooth(0, 0.2, am);
        amoeba.scale.set(R * lerp(1, 1.45, flat), R * lerp(1, 0.17, flat), R * lerp(1, 1.45, flat));
        nucleus.scale.set(1, lerp(1, 0.6, flat), 1);
        A.amoeba.position.copy(amoeba.position);
        drop.position.copy(A1);
        dropGlass.uniforms.uAmount.value = 1 - smooth(1, 1.4, am);
      }
    },
  };
}

/* ───────────────────────────── THE NET: a block of gel at the scale of its molecules ───────────────────────────── */

function buildFilet(A) {
  const group = new THREE.Group();
  group.position.set(...FILET.at);
  group.add(A.netO2, A.netHole);
  const [BX, BY, BZ] = FILET.box;
  const HX = BX / 2, HY = BY / 2, HZ = BZ / 2;
  const rand = rng(23);
  const NCH = 12, NB = 20, NLO = 24, STEP = 1.6, BR = 0.7;
  const NCB = NCH * NB, NBEAD = NCB + NLO;
  const chainP = new Float32Array(NBEAD * 3), freeP = new Float32Array(NBEAD * 3), ph = new Float32Array(NBEAD * 3);
  // the chains: random walks inside the block
  const starts = [];
  for (let c = 0; c < NCH; c++) {
    let x = (rand() * 2 - 1) * (HX - 3), y = (rand() * 2 - 1) * (HY - 3), z = (rand() * 2 - 1) * (HZ - 3);
    let dx = rand() * 2 - 1, dy = (rand() * 2 - 1) * 0.6, dz = rand() * 2 - 1;
    let l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
    starts.push([x - dx * 1.3, y - dy * 1.3, z - dz * 1.3]);
    for (let j = 0; j < NB; j++) {
      const i = c * NB + j;
      chainP[i * 3] = x; chainP[i * 3 + 1] = y; chainP[i * 3 + 2] = z;
      dx += (rand() * 2 - 1) * 0.42; dy += (rand() * 2 - 1) * 0.3; dz += (rand() * 2 - 1) * 0.42;
      l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
      if (Math.abs(x + dx * STEP) > HX - 1.6) dx = -dx;
      if (Math.abs(y + dy * STEP) > HY - 1.6) dy = -dy;
      if (Math.abs(z + dz * STEP) > HZ - 1.6) dz = -dz;
      x += dx * STEP; y += dy * STEP; z += dz * STEP;
    }
  }
  for (let i = 0; i < NBEAD; i++) {
    freeP[i * 3] = (rand() * 2 - 1) * (HX - 1.5); freeP[i * 3 + 1] = (rand() * 2 - 1) * (HY - 1.5); freeP[i * 3 + 2] = (rand() * 2 - 1) * (HZ - 1.5);
    if (i >= NCB) { chainP[i * 3] = freeP[i * 3]; chainP[i * 3 + 1] = freeP[i * 3 + 1]; chainP[i * 3 + 2] = freeP[i * 3 + 2]; }
    ph[i * 3] = rand() * 6.28; ph[i * 3 + 1] = rand() * 6.28; ph[i * 3 + 2] = rand() * 6.28;
  }
  // the hole the oxygen leaves: around the chain bead nearest a point right of centre
  let hole = 0, best = 1e9;
  for (let i = 0; i < NCB; i++) { const d = (chainP[i * 3] - HX * 0.1) ** 2 + (chainP[i * 3 + 1] - 1) ** 2 + (chainP[i * 3 + 2] - HZ * 0.45) ** 2; if (d < best) { best = d; hole = i; } } // front-centre: it faces the camera
  const H = new THREE.Vector3(chainP[hole * 3], chainP[hole * 3 + 1], chainP[hole * 3 + 2]);
  const HR = 4.5;
  const inHole = new Uint8Array(NBEAD);
  for (let i = 0; i < NCB; i++) {
    if (Math.hypot(chainP[i * 3] - H.x, chainP[i * 3 + 1] - H.y, chainP[i * 3 + 2] - H.z) < HR) {
      inHole[i] = 1;
      freeP[i * 3] = chainP[i * 3] + (rand() - 0.5) * 2; freeP[i * 3 + 1] = chainP[i * 3 + 1] + (rand() - 0.5) * 2; freeP[i * 3 + 2] = chainP[i * 3 + 2] + (rand() - 0.5) * 2;
    }
  }
  A.netHole.position.copy(H);
  // the bridges (chain 2): pairs of beads of two chains close enough
  const bridges = [];
  const taken = new Uint8Array(NCB);
  for (let a = 0; a < NCB && bridges.length < 30; a++) {
    if (taken[a] || a % NB === 0 || a % NB === NB - 1) continue;
    for (let b = a + 1; b < NCB; b++) {
      if (taken[b] || Math.floor(b / NB) === Math.floor(a / NB) || b % NB === 0 || b % NB === NB - 1) continue;
      const d = Math.hypot(chainP[a * 3] - chainP[b * 3], chainP[a * 3 + 1] - chainP[b * 3 + 1], chainP[a * 3 + 2] - chainP[b * 3 + 2]);
      if (d > 1.7 && d < 3.6) { bridges.push([a, b]); taken[a] = taken[b] = 1; break; }
    }
  }
  // silicone links: beads 3 … 12 of every other chain
  const silOf = (i) => i < NCB && Math.floor(i / NB) % 2 === 0 && i % NB >= 3 && i % NB <= 15;
  // the water: V molecules in the pores
  const NW = 80;
  const water = [];
  for (let tries = 0; water.length < NW && tries < 20000; tries++) {
    const x = (rand() * 2 - 1) * (HX - 1), y = (rand() * 2 - 1) * (HY - 1), z = (rand() * 2 - 1) * (HZ - 1);
    let ok = true;
    for (let i = 0; i < NCB && ok; i += 1) if ((chainP[i * 3] - x) ** 2 + (chainP[i * 3 + 1] - y) ** 2 + (chainP[i * 3 + 2] - z) ** 2 < 1.6) ok = false;
    for (const w of water) if (ok && (w.x - x) ** 2 + (w.y - y) ** 2 + (w.z - z) ** 2 < 1.1) ok = false;
    if (ok) water.push({ x, y, z, seen: 0.05 + 0.9 * rand(), f: rand() * 6.28, w: 0.4 + 0.6 * rand() });
  }
  // the oxygen crossing: few and slow through the water, many and fast along the silicone chains
  const NO = 24;
  const ox = [];
  const silChains = [0, 2, 4, 6, 8, 10];
  for (let k = 0; k < NO; k++) ox.push({ y: (rand() * 2 - 1) * (HY - 2.5), z: (rand() * 2 - 1) * (HZ - 2.5), c: rand(), ch: silChains[k % silChains.length], f: rand() * 6.28 });
  const loose = [];
  for (let i = NCB; i < NBEAD; i++) loose.push(i);

  /* meshes */
  const beadMat = solid(0xffffff, { rough: 0.42 });
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(BR, 18, 12), beadMat, NBEAD);
  const cBead = new THREE.Color(0xb7bcc0), cSil = new THREE.Color(0x8797a5), cTmp = new THREE.Color();
  for (let i = 0; i < NBEAD; i++) beads.setColorAt(i, cBead);
  const NBO = NCH * (NB - 1);
  const bonds = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.34, 0.34, 1, 10, 1, true), solid(0x9a9fa3, { rough: 0.5 }), NBO);
  const rods = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.24, 1, 10, 1, true), solid(0x3f4347, { rough: 0.55 }), bridges.length);
  const knots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.46, 14, 10), solid(0x4a4f54, { rough: 0.5 }), bridges.length);
  const trig = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 14, 10), solid(0x7d8286, { rough: 0.4 }), NCH);
  const sparks = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), glowBalls(BRAND.veille, 1.7), NCH);
  const wGeo = (() => {
    const o = new THREE.SphereGeometry(0.34, 12, 9);
    const h1 = new THREE.SphereGeometry(0.2, 10, 8); h1.translate(0.4 * Math.sin(0.91), -0.4 * Math.cos(0.91), 0);
    const h2 = new THREE.SphereGeometry(0.2, 10, 8); h2.translate(-0.4 * Math.sin(0.91), -0.4 * Math.cos(0.91), 0);
    return mergeGeometries([o, h1, h2]);
  })();
  const waterM = new THREE.InstancedMesh(wGeo, solid(0xe4eaed, { rough: 0.2, opacity: 0.5 }), NW);
  const oxM = new THREE.InstancedMesh(pairGeo(0.34), lit(BRAND.veille, 0.55), NO);
  const NBK = 8;
  const blockM = new THREE.InstancedMesh(pairGeo(0.44), lit(BRAND.signal, 0.55), NBK);
  for (const m of [beads, bonds, rods, knots, trig, sparks, waterM, oxM, blockM]) { m.frustumCulled = false; group.add(m); }
  const thr = [];
  for (let c = 0; c < NCH; c++) thr.push(0.05 + 0.85 * ((c * 7) % NCH) / NCH + 0.02 * rand());
  // the block's skin: glass, fine edges
  const box = new THREE.Group();
  const boxGeo = new THREE.BoxGeometry(BX, BY, BZ);
  const boxMesh = new THREE.Mesh(boxGeo, glass(BRAND.ink, { base: 0.004, rim: 0.3, power: 2.6, edge: 0.2, spec: 0.3, through: 0.12 }));
  asShell(boxMesh, 20);
  const boxEdges = edgesOf(boxGeo, { opacity: 0.45, width: 1.8 });
  box.add(boxMesh, boxEdges);
  group.add(box);
  // the drop on its surface: a spherical cap, beaded (115°) → spread (18°), same volume
  const capPts = (theta) => {
    const V = 110, cth = Math.cos(theta);
    const R = Math.cbrt((3 * V) / (Math.PI * (2 + cth) * (1 - cth) ** 2));
    const pts = [];
    for (let i = 0; i <= 24; i++) { const f = (theta * i) / 24; pts.push(new THREE.Vector2(Math.max(R * Math.sin(f), 1e-3), R * Math.cos(f) - R * cth)); }
    return pts;
  };
  const capA = new THREE.LatheGeometry(capPts(115 * DEG), 48), capB = new THREE.LatheGeometry(capPts(18 * DEG), 48);
  const capPA = capA.attributes.position.array, capPB = capB.attributes.position.array;
  const capNA = capA.attributes.normal.array, capNB = capB.attributes.normal.array;
  const capMat = glass(BRAND.ink, { base: 0.03, rim: 0.85, power: 1.9, edge: 0.55, spec: 0.9, through: 0.12 });
  const cap = new THREE.Mesh(capA.clone(), capMat);
  asShell(cap, 18);
  group.add(cap);
  let lastWet = -1, lastSil = -1;

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qi = new THREE.Quaternion(), e = new THREE.Euler();
  const p = new THREE.Vector3(), a3 = new THREE.Vector3(), b3 = new THREE.Vector3(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const cur = new Float32Array(NBEAD * 3), vis = new Float32Array(NBEAD);
  const hide = () => { sc.setScalar(0); m4.compose(p.set(0, 0, 0), qi, sc); return m4; };

  return {
    group,
    update(S, time) {
      group.visible = Math.round(S.set) === SET.BANC && Math.round(S.item) === ITEM.FILET;
      if (!group.visible) return;
      const chain = Math.max(0, Math.min(2, S.chain)), cg = clamp01(chain), k2 = smooth(1, 2, chain);
      const soak = clamp01(S.soak), sw = lerp(0.72, 1, soak);
      const block = clamp01(S.block), leach = clamp01(S.leach), sil = clamp01(S.sil);
      box.scale.setScalar(sw);
      // the beads
      for (let i = 0; i < NBEAD; i++) {
        const j = i % NB;
        let f = i < NCB ? clamp01((cg * (NB + 6) - j) / 6) : 0;
        if (inHole[i]) f *= 1 - block;
        const jit = lerp(0.45, 0.12, f);
        let x = lerp(freeP[i * 3], chainP[i * 3], f) + jit * Math.sin(time * 1.3 + ph[i * 3]);
        let y = lerp(freeP[i * 3 + 1], chainP[i * 3 + 1], f) + jit * Math.sin(time * 1.1 + ph[i * 3 + 1]);
        let z = lerp(freeP[i * 3 + 2], chainP[i * 3 + 2], f) + jit * Math.sin(time * 0.9 + ph[i * 3 + 2]);
        let s = inHole[i] ? 1 - block : 1;
        if (i >= NCB && leach > 0) {
          // out through the nearest face, into the water around
          const ax = Math.abs(x) / HX, ay = Math.abs(y) / HY, az = Math.abs(z) / HZ;
          const k = smooth(((i * 37) % 11) / 22, ((i * 37) % 11) / 22 + 0.5, leach);
          if (ax >= ay && ax >= az) x += Math.sign(x) * (HX - Math.abs(x) + 9) * k;
          else if (ay >= az) y += Math.sign(y) * (HY - Math.abs(y) + 7) * k;
          else z += Math.sign(z) * (HZ - Math.abs(z) + 7) * k;
          s *= 1 - smooth(0.75, 1, k);
        }
        x *= sw; y *= sw; z *= sw;
        cur[i * 3] = x; cur[i * 3 + 1] = y; cur[i * 3 + 2] = z; vis[i] = f;
        sc.setScalar(s);
        m4.compose(p.set(x, y, z), qi, sc);
        beads.setMatrixAt(i, m4);
      }
      beads.instanceMatrix.needsUpdate = true;
      if (sil !== lastSil) {
        for (let i = 0; i < NBEAD; i++) beads.setColorAt(i, silOf(i) ? cTmp.copy(cBead).lerp(cSil, sil) : cBead);
        beads.instanceColor.needsUpdate = true;
        lastSil = sil;
      }
      // the bonds along each chain
      let n = 0;
      for (let c = 0; c < NCH; c++) for (let j = 0; j < NB - 1; j++) {
        const i = c * NB + j;
        const s = Math.min(vis[i], vis[i + 1]);
        if (s < 0.02) { bonds.setMatrixAt(n++, hide()); continue; }
        a3.set(cur[i * 3], cur[i * 3 + 1], cur[i * 3 + 2]); b3.set(cur[i * 3 + 3], cur[i * 3 + 4], cur[i * 3 + 5]);
        p.copy(a3).add(b3).multiplyScalar(0.5);
        b3.sub(a3); const len = b3.length() || 1e-3;
        q.setFromUnitVectors(up, b3.divideScalar(len));
        sc.set(s, len, s);
        m4.compose(p, q, sc);
        bonds.setMatrixAt(n++, m4);
      }
      bonds.instanceMatrix.needsUpdate = true;
      // the bridges between chains (the net)
      for (let k = 0; k < bridges.length; k++) {
        const [ia, ib] = bridges[k];
        const s = k2 * Math.min(vis[ia], vis[ib]);
        if (s < 0.02) { rods.setMatrixAt(k, hide()); knots.setMatrixAt(k, m4); continue; }
        a3.set(cur[ia * 3], cur[ia * 3 + 1], cur[ia * 3 + 2]); b3.set(cur[ib * 3], cur[ib * 3 + 1], cur[ib * 3 + 2]);
        p.copy(a3).add(b3).multiplyScalar(0.5);
        b3.sub(a3); const len = b3.length() || 1e-3;
        q.setFromUnitVectors(up, b3.divideScalar(len));
        sc.set(s, len * s, s);
        m4.compose(p, q, sc);
        rods.setMatrixAt(k, m4);
        sc.setScalar(s);
        m4.compose(p, qi, sc);
        knots.setMatrixAt(k, m4);
      }
      rods.instanceMatrix.needsUpdate = knots.instanceMatrix.needsUpdate = true;
      // the triggers: one before each chain; they spark when the light reaches them, and stay awake
      const tg = clamp01(S.trig);
      for (let c = 0; c < NCH; c++) {
        const [x, y, z] = starts[c];
        p.set(x * sw, y * sw, z * sw);
        sc.setScalar(1);
        m4.compose(p, qi, sc);
        trig.setMatrixAt(c, m4);
        const spark = Math.exp(-(((tg - thr[c]) / 0.035) ** 2)) + 0.12 * smooth(thr[c], thr[c] + 0.04, tg);
        sc.setScalar(spark > 0.01 ? BR * (1 + 2.2 * Math.min(spark, 1.1)) : 0);
        m4.compose(p, qi, sc);
        sparks.setMatrixAt(c, m4);
      }
      trig.instanceMatrix.needsUpdate = sparks.instanceMatrix.needsUpdate = true;
      // the water in the pores
      for (let k = 0; k < NW; k++) {
        const w = water[k];
        const s = smooth(w.seen - 0.1, w.seen + 0.1, soak);
        if (s < 0.02) { waterM.setMatrixAt(k, hide()); continue; }
        p.set((w.x + 0.25 * Math.sin(time * 1.4 + w.f)) * sw, (w.y + 0.25 * Math.sin(time * 1.2 + w.f * 2)) * sw, (w.z + 0.25 * Math.sin(time + w.f * 3)) * sw);
        e.set(w.f + time * w.w, w.f * 2 + time * 0.7 * w.w, 0);
        q.setFromEuler(e);
        sc.setScalar(s);
        m4.compose(p, q, sc);
        waterM.setMatrixAt(k, m4);
      }
      waterM.instanceMatrix.needsUpdate = true;
      // the oxygen crossing, left to right
      const on = clamp01(S.o2net);
      for (let k = 0; k < NO; k++) {
        const o = ox[k];
        const s = on * smooth(k - 0.5, k + 0.5, lerp(10, NO, sil));
        if (s < 0.02) { oxM.setMatrixAt(k, hide()); if (k === 0) A.netO2.position.set(0, 0, 0); continue; }
        // by the water: a slow zigzag across the pores
        const uw = (((time * 1.9) / (BX + 6) + o.c) % 1 + 1) % 1;
        const wx = -HX - 3 + uw * (BX + 6), wy = o.y + 1.3 * Math.sin(wx * 0.55 + o.f), wz = o.z + 1.1 * Math.cos(wx * 0.45 + o.f);
        // along the silicone: down the chain's links, fast
        const us = (((time * 4.6) / (BX + 6) + o.c) % 1 + 1) % 1;
        const t = us * 13, jj = Math.min(Math.floor(t), 12), uu = t - jj;
        const ia = o.ch * NB + 2 + Math.min(jj, 10), ib = Math.min(ia + 1, o.ch * NB + 13);
        const sx = lerp(cur[ia * 3], cur[ib * 3], uu), sy = lerp(cur[ia * 3 + 1], cur[ib * 3 + 1], uu) + 0.85, sz = lerp(cur[ia * 3 + 2], cur[ib * 3 + 2], uu);
        p.set(lerp(wx * sw, sx, sil), lerp(wy * sw, sy, sil), lerp(wz * sw, sz, sil));
        e.set(o.f + time * 1.3, o.f + time, 0);
        q.setFromEuler(e);
        const edge = smooth(0, 0.06, sil > 0.5 ? us : uw) * (1 - smooth(0.94, 1, sil > 0.5 ? us : uw));
        sc.setScalar(s * edge);
        m4.compose(p, q, sc);
        oxM.setMatrixAt(k, m4);
        if (k === 0) A.netO2.position.copy(p);
      }
      oxM.instanceMatrix.needsUpdate = true;
      // the oxygen where the net forms: it holds the hole open
      for (let k = 0; k < NBK; k++) {
        const a = (k / NBK) * 6.28;
        p.set(H.x + 2.1 * Math.cos(a + time * 0.3) + 0.3 * Math.sin(time * 1.7 + k), H.y + 1.6 * Math.sin(a * 1.7 + time * 0.25), H.z + 1.9 * Math.sin(a + time * 0.35)).multiplyScalar(sw);
        e.set(k + time * 0.9, k * 2 + time * 0.6, 0);
        q.setFromEuler(e);
        sc.setScalar(block);
        m4.compose(p, q, sc);
        blockM.setMatrixAt(k, m4);
      }
      blockM.visible = block > 0.01;
      blockM.instanceMatrix.needsUpdate = true;
      // the drop on the surface (wetting 0: none)
      const wet = clamp01(S.wetting);
      cap.visible = wet > 0.001;
      if (cap.visible) {
        const k = smooth(0.1, 1, wet);
        if (k !== lastWet) {
          const P = cap.geometry.attributes.position.array, N = cap.geometry.attributes.normal.array;
          for (let i = 0; i < P.length; i++) { P[i] = lerp(capPA[i], capPB[i], k); N[i] = lerp(capNA[i], capNB[i], k); }
          cap.geometry.attributes.position.needsUpdate = true;
          cap.geometry.attributes.normal.needsUpdate = true;
          lastWet = k;
        }
        cap.position.set(-HX * 0.3 * sw, HY * sw + 0.02, 0);
        cap.scale.setScalar(smooth(0, 0.05, wet));
      }
    },
  };
}
