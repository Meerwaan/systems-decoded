// CR03 — reservoir.js : TANK N° 5 IN SECTION, ≈ 1:2 — the mechanism of the fault (plan.js BAY, IMPACT, PANEL, CULPRIT).
// Reprise 15/11 (docs/journal/CR03-reservoir.md « Reprise du 15/11 »): a real WING SECTION, not a box — « le noir chaud », clay maquette.
// The wing is cut open by the plane x = 0: only x ≥ 0 is built, every cut face looks toward −x (cameras between az −45 and −80) and is
// LIGHT clay (the saw's face), the skins mid-light with their panel seams and rivet rows, the inner structure dark: three values.
//   · THE SECTION: the extrados and the intrados (thick skins), the SPARS (longerons) cut as I-beams at z ±60 (the bay's walls) and
//     ±140, the STRINGERS seen end on (T), at the back (x = 60) THE RIB (nervure), a baffle wall pierced by flow holes, stiffened. The
//     wing goes on left and right (the neighbouring bays, full too, duller) and in depth (to x 132): a close frame crops matter.
//   · THE KEROSENE, 94 % full, as a VOLUME: one plane on the cut, ray-cast into its bay — deep amber, the rib and its holes seen
//     through it, the spars' stiffeners receding, a bright meniscus under a thin air gap. `kero` 0.5 dull → 1 lit (« plein »).
//   · THE WHEEL under the wing, low left: tyre n° 2 (1.19 m → 30 of radius), burst — THE TYRE PIECE IS THE MISSING SECTOR OF ITS
//     TREAD: at `hit` 0 it sits in its gash, `hit` 0 → 1 it tears out, tumbles up and lands flat, tread up, on the intrados at
//     IMPACT; `dent` pushes the skin in (stringers with it); once the front is on its way (`wave`) it drops to the floor. Strips of
//     rubber flap at the gash. In front of the wheel, on the floor, THE STRIP (lamelle, 435 mm): it touched the tyre, never the tank.
//   · `wave`: THE FRONT (the BEA's « transmission d'énergie »): one shell leaving the dent — a sharp red ring on the cut face and its
//     dome glowing in the depth of the liquid (an analytic sphere, limb-brightened), stronger toward the panel; the liquid inside it
//     lighter, a dark band just ahead. As it reaches the panel, the red gathers over it (`bulge` keeps the pressure).
//   · `bulge`: the PANEL (cut in half by the section: its dome is drawn in the section line) domes downward, pushed from inside;
//     `tear` (× (1 − kevlar)): its rivets jump, it drops and turns over, lands dome up; `gush`: the kerosene out of the hole — a jet,
//     drops, a pool spreading on the floor. Culprit 2: the panel and the lip of its hole in alarm red, green by heal(S.depuis).
//   · `kevlar`: the LINER, light woven clay, settles against the walls — the same hit then barely bulges the panel, never tears it.
// Culprit 3 lights the tyre, culprit 1 the strip (A.fault follows the culprit). Everything depends on S and time only (seeded, no
// Math.random, no clock). update() allocates nothing: the deformed grids are rewritten only when dent / bulge / kevlar / tear change.
//   buildReservoir({ strip = true }) → { group, A, haloR, update(S, time, px) }
//   A: focus (the bay's middle, in the cut), fault (the culprit: the panel, it moves when it falls), impact (the dent, under the skin),
//      panel (the hole, fixed: where the circle goes), debris (the tyre piece), wave (the front, on its way along the bottom),
//      tyre (the wheel's centre), gash (where the piece tears out), strip (the lamelle)
//   reads S: hit dent wave bulge tear gush kevlar kero ok culprit fault depuis
import * as THREE from "three";
import { clay, clayEdges, alarm, setAlarm, heal, RECON } from "@kit/reconstitution.js";
import { mergeGeometries } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { BAY, IMPACT, PANEL, CULPRIT } from "./plan.js";

/* ───────── dimensions (local, cm of maquette at 1:2) ───────── */
const SK = 2.0; // skin thickness (magnified ≈ ×3: it must read as a plate in the section)
const Y0 = BAY.y0; // inner face of the intrados (70)
const YO = Y0 - SK; // its outer face (68)
const Y1 = BAY.y1; // outer face of the extrados (105)
const YT = Y1 - SK; // its inner face (103)
const XD = BAY.depth; // 60: the rib at the back of the bay
const XS = 132; // the wing kept in depth
const ZS = 142; // the wing kept left and right
const SPZ = [-140, -60, 60, 140]; // the spars, cut in section
const WT = 1.6; // web thickness
const RI = 60 - WT / 2; // the bay's walls (59.2)
const RO = 60 + WT / 2; // the neighbours' walls (60.8)
const ZEND = 140 - WT / 2; // the outer spars' inner face (139.2)
const XB = XD - WT / 2; // the rib's front face (59.2)
const TOP = Y0 + (YT - Y0) * BAY.fill; // the free surface (≈ 101)
const HZ = IMPACT.at[2]; // the impact, on the cut (x = 0)
const PS = PANEL.size; // 15
const PZ = PANEL.at[2]; // 30
const PZ0 = PZ - PS / 2; // 22.5
const PZ1 = PZ + PS / 2; // 37.5
const PX1 = PS / 2; // the half panel: x 0 … 7.5
const REACH = PZ - HZ; // the front's way: from the dent to the panel (64)
const DENT = { depth: 6, flat: 6, rad: 17 };
const BUL = 5; // the panel's dome at bulge 1
const STR = [6, 18, 30, 42, 54, 66, 78, 90, 102, 114, 126].flatMap((z) => [-z, z]); // stringers, between the spar flanges
// THE WHEEL: tyre n° 2 (47 × 15.75 in → R 30, 20 wide at 1:2), axle along z, low left in front of the cut; the gash faces up-right
const WC = [-38, 29, -44]; // its centre (sunk 1 into the floor: a burst tyre sits on its contact patch)
const TR = 30; // tyre radius
const GA = 0.5; // the gash's angle (rad of tread missing: the piece)
const GPHI = Math.PI / 2 + (40 * Math.PI) / 180; // lathe angle of the gash (x = r sinφ, y = −r cosφ): 40° above +x
const STRIP_AT = [-58, 0.2, -14]; // the lamelle on the floor, in front of the wheel (it never comes near the tank)

const clamp01 = (x) => (x == null || x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const range = (a, b, s) => {
  const out = [];
  for (let v = a; v <= b + 1e-6; v += s) out.push(Math.round(v * 1000) / 1000);
  return out;
};
const linspace = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
const at = (arr, v) => arr.findIndex((a) => Math.abs(a - v) < 1e-3);
const dentD = (x, z, k) => DENT.depth * k * (1 - smooth(DENT.flat, DENT.rad, Math.hypot(x, z - HZ)));
function bulgeD(x, z, k) {
  const u = (z - PZ0) / PS;
  const v = (x + PX1) / PS;
  if (u <= 0 || u >= 1 || v <= 0 || v >= 1) return 0;
  return BUL * k * Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
}

/* ───────── a deformable slab on a (non-uniform) grid: y offset by fn(x, z), normals analytic. Groups: 0 faces, 1 sides ───────── */
function makeSlab({ xs, zs, top, thick, hole = null, uvx = 96, uvz = 120 }) {
  const NX = xs.length, NZ = zs.length, nx = NX - 1, nz = NZ - 1, G = NX * NZ;
  const n = 2 * G + 2 * (2 * NZ + 2 * NX);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  const bx = new Float32Array(n), by = new Float32Array(n), bz = new Float32Array(n), kind = new Uint8Array(n);
  let v = 0;
  const put = (x, y, z, k, nxv, nyv, nzv) => {
    bx[v] = x; by[v] = y; bz[v] = z; kind[v] = k;
    pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z;
    nor[v * 3] = nxv; nor[v * 3 + 1] = nyv; nor[v * 3 + 2] = nzv;
    uv[v * 2] = (k < 2 ? x : z + x) / uvx; uv[v * 2 + 1] = (k < 2 ? z + 60 : y) / uvz;
    return v++;
  };
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) put(xs[i], top, zs[j], 0, 0, 1, 0);
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) put(xs[i], top - thick, zs[j], 1, 0, -1, 0);
  const idx = [];
  const inHole = (i, j) => hole && i >= hole[0] && i < hole[1] && j >= hole[2] && j < hole[3];
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      if (inHole(i, j)) continue;
      const a = i * NZ + j, b = (i + 1) * NZ + j, c = (i + 1) * NZ + j + 1, d = i * NZ + j + 1;
      idx.push(a, d, b, b, d, c);
      idx.push(G + a, G + b, G + d, G + b, G + c, G + d);
    }
  const faces = idx.length;
  const sx = (x, nxv, cut) => {
    const s = v;
    for (let j = 0; j < NZ; j++) {
      put(x, top, zs[j], 2, nxv, 0, 0);
      put(x, top - thick, zs[j], 2, nxv, 0, 0);
    }
    for (let j = 0; j < nz; j++) {
      if (cut && hole && hole[0] === 0 && j >= hole[2] && j < hole[3]) continue;
      const t = s + 2 * j, b = t + 1, t1 = t + 2, b1 = t + 3;
      if (nxv < 0) idx.push(t, b, t1, t1, b, b1);
      else idx.push(t, t1, b, t1, b1, b);
    }
  };
  const sz = (z, nzv) => {
    const s = v;
    for (let i = 0; i < NX; i++) {
      put(xs[i], top, z, 2, 0, 0, nzv);
      put(xs[i], top - thick, z, 2, 0, 0, nzv);
    }
    for (let i = 0; i < nx; i++) {
      const t = s + 2 * i, b = t + 1, t1 = t + 2, b1 = t + 3;
      if (nzv < 0) idx.push(t, t1, b, t1, b1, b);
      else idx.push(t, b, t1, t1, b, b1);
    }
  };
  sx(xs[0], -1, true);
  sx(xs[nx], 1, false);
  sz(zs[0], -1);
  sz(zs[nz], 1);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.addGroup(0, faces, 0);
  geo.addGroup(faces, idx.length - faces, 1);
  geo.computeBoundingSphere();
  geo.boundingSphere.radius += 10;
  const P = geo.attributes.position, N = geo.attributes.normal;
  return {
    geo,
    write(fn) {
      for (let k = 0; k < n; k++) {
        const x = bx[k], z = bz[k];
        pos[k * 3 + 1] = by[k] + fn(x, z);
        if (kind[k] < 2) {
          const gx = fn(x + 0.5, z) - fn(x - 0.5, z);
          const gz = fn(x, z + 0.5) - fn(x, z - 0.5);
          const l = Math.hypot(gx, 1, gz);
          const s = kind[k] === 0 ? 1 : -1;
          nor[k * 3] = (-s * gx) / l;
          nor[k * 3 + 1] = s / l;
          nor[k * 3 + 2] = (-s * gz) / l;
        }
      }
      P.needsUpdate = true;
      N.needsUpdate = true;
    },
  };
}

/** A geometry whose vertices follow fn(x, z) in y (normals untouched: small slopes). */
function follower(geo) {
  const pos = geo.attributes.position.array;
  const base = Float32Array.from(pos);
  geo.computeBoundingSphere();
  geo.boundingSphere.radius += 10;
  return {
    geo,
    write(fn) {
      for (let k = 0; k < pos.length; k += 3) pos[k + 1] = base[k + 1] + fn(base[k], base[k + 2]);
      geo.attributes.position.needsUpdate = true;
    },
  };
}

/** Box with planar UVs on the wing's grid (u = x / 96, v = (z + 60) / 120 on its top and bottom). */
function skinBox(w, h, d, [cx, cy, cz], sx = 1) {
  const g = new THREE.BoxGeometry(w, h, d, sx, 1, 1).translate(cx, cy, cz);
  const p = g.attributes.position, uv = g.attributes.uv, nrm = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const vert = Math.abs(nrm.getY(i)) > 0.5;
    uv.setXY(i, vert ? p.getX(i) / 96 : (p.getZ(i) + p.getX(i)) / 96, vert ? (p.getZ(i) + 60) / 120 : p.getY(i) / 120);
  }
  return g;
}

/** A flat profile in the cut plane (u = z, v = y), at x = −0.03, facing −x: the light face the saw left on a section. */
function capGeo(pts) {
  return new THREE.ShapeGeometry(new THREE.Shape(pts.map(([u, w]) => new THREE.Vector2(u, w)))).rotateY(-Math.PI / 2).translate(-0.03, 0, 0);
}
const rectPts = (z0, z1, y0, y1) => [[z0, y0], [z1, y0], [z1, y1], [z0, y1]];

/** The skins' seams and rivet rows (a grey multiplier): one tile = 96 (x) × 120 (z) units, seams over the spars (z ±60) and at x 48. */
function skinTexture() {
  const W = 768, H = 960, s = W / 96; // 8 px per unit
  const data = new Uint8Array(W * H * 4);
  const hash = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const dot = (d, r) => (d < r ? 1 - smooth(r * 0.55, r, d) : 0);
  for (let py = 0; py < H; py++) {
    const z = py / s - 60; // −60 … 60
    for (let px = 0; px < W; px++) {
      const x = px / s; // 0 … 96
      // panels: a faint value per sheet
      const sheet = (x < 48 ? 0 : 1) + (z < 0 ? 0 : 2);
      let v = 0.96 + 0.06 * hash(sheet + 3);
      // seams: over the spars (z = ±60, the tile's edge) and across at x = 0 / 48
      const dz = Math.min(Math.abs(z - 60), Math.abs(z + 60));
      const dx = Math.min(Math.abs(x - 48), x, 96 - x);
      if (dz < 0.32 || dx < 0.32) v *= 0.5;
      // rivet rows: along every stringer (z ≡ 6 mod 12) and a double row each side of a seam
      const zr = (((z - 6) % 12) + 12) % 12;
      const dzs = Math.min(zr, 12 - zr);
      const xp = (x % 2.4) - 1.2;
      let rv = dot(Math.hypot(xp, dzs), 0.42);
      if (dz < 2.6) rv = Math.max(rv, dot(Math.hypot(xp, dz - 1.6), 0.42));
      const zp = (((z % 2.4) + 2.4) % 2.4) - 1.2;
      if (dx < 2.6) rv = Math.max(rv, dot(Math.hypot(zp, dx - 1.6), 0.42));
      v *= 1 - 0.32 * rv;
      const k = (py * W + px) * 4;
      data[k] = data[k + 1] = data[k + 2] = Math.round(Math.min(1, v) * 255);
      data[k + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** A basket weave (the Kevlar's cloth), grey multiplier, tiled. */
function weaveTexture() {
  const N = 32;
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const cell = ((x >> 3) + (y >> 3)) & 1;
      const a = cell ? x & 7 : y & 7;
      const b = cell ? y & 7 : x & 7;
      const v = 0.8 + 0.2 * (a === 0 ? 0.2 : 1) * (0.85 + 0.15 * Math.sin((b / 8) * Math.PI));
      const k = (y * N + x) * 4;
      data[k] = data[k + 1] = data[k + 2] = Math.round(v * 255);
      data[k + 3] = 255;
    }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Planar UVs from the dominant normal (a box's weave keeps one density on every face). */
function planarUV(geo, cell = 3) {
  const p = geo.attributes.position, nrm = geo.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(nrm.getX(i)), ay = Math.abs(nrm.getY(i)), az = Math.abs(nrm.getZ(i));
    const [u, w] = ax >= ay && ax >= az ? [p.getZ(i), p.getY(i)] : ay >= az ? [p.getX(i), p.getZ(i)] : [p.getX(i), p.getY(i)];
    uv[i * 2] = u / cell;
    uv[i * 2 + 1] = w / cell;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
}

/* ───────── the kerosene: a plane on the cut, ray-cast into its bay; and the front ───────── */
const f = (x) => (Number.isInteger(x) ? x.toFixed(1) : x.toFixed(3));
const GLSL_SHAPE = /* glsl */ `
  float dentD(float x, float z, float k) { return ${f(DENT.depth)} * k * (1.0 - smoothstep(${f(DENT.flat)}, ${f(DENT.rad)}, length(vec2(x, z - ${f(HZ)})))); }
  float bulgeD(float x, float z, float k) {
    float u = (z - ${f(PZ0)}) / ${f(PS)};
    float v = (x + ${f(PX1)}) / ${f(PS)};
    if (u <= 0.0 || u >= 1.0 || v <= 0.0 || v >= 1.0) return 0.0;
    return ${f(BUL)} * k * sin(3.14159 * u) * sin(3.14159 * v);
  }`;
function keroMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uR: { value: 0 }, uOn: { value: 0 }, uDent: { value: 0 }, uBulge: { value: 0 }, uOpen: { value: 0 },
      uKero: { value: 1 }, uKev: { value: 0 }, uArrive: { value: 0 }, uPress: { value: 0 },
      uAmb: { value: new THREE.Color(RECON.ambre) }, uRed: { value: new THREE.Color(RECON.alarme) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vL; varying vec3 vW;
      void main() {
        vL = position;
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uR, uOn, uDent, uBulge, uOpen, uKero, uKev, uArrive, uPress;
      uniform vec3 uAmb, uRed;
      varying vec3 vL; varying vec3 vW;
      ${GLSL_SHAPE}
      void main() {
        float y = vL.y, z = vL.z, az = abs(z);
        if (az > ${f(ZEND)} || (az > ${f(RI)} && az < ${f(RO)})) discard;
        float hero = 1.0 - step(${f(RI)}, az);
        float kev = 0.9 * uKev * hero;
        float fl = ${f(Y0)} + kev + hero * (dentD(0.0, z, uDent) - bulgeD(0.0, z, uBulge));
        float hole = hero * step(${f(PZ0)}, z) * step(z, ${f(PZ1)});
        fl = mix(fl, ${f(YO - 2)}, hole * uOpen);
        float tp = ${f(TOP)} - 0.9 * uKev * hero + 0.10 * sin(z * 0.11 + uTime * 0.8) + 0.06 * sin(z * 0.27 - uTime * 1.3);
        if (y < fl || y > tp) discard;

        // the ray into the bay (the group only translates: world direction = local direction)
        vec3 rd = normalize(vW - cameraPosition);
        float zlo = hero > 0.5 ? ${f(-RI)} + kev : (z > 0.0 ? ${f(RO)} : ${f(-ZEND)});
        float zhi = hero > 0.5 ? ${f(RI)} - kev : (z > 0.0 ? ${f(ZEND)} : ${f(-RO)});
        float tx = rd.x > 1e-4 ? (${f(XB)} - vL.x) / rd.x : 1e4;
        float ty = rd.y < -1e-4 ? (${f(Y0)} + kev - y) / rd.y : (rd.y > 1e-4 ? (${f(TOP)} - y) / rd.y : 1e4);
        float tz = rd.z > 1e-4 ? (zhi - z) / rd.z : (rd.z < -1e-4 ? (zlo - z) / rd.z : 1e4);
        float L = clamp(min(tx, min(ty, tz)), 0.0, 200.0);
        float sig = 0.017;
        float trans = exp(-sig * L);

        // the liquid: deep amber, lighter high up and near the cut (the light comes in by the cut), darker deep and against the walls
        float hN = clamp((y - ${f(Y0)}) / ${f(TOP - Y0)}, 0.0, 1.0);
        vec3 c = uAmb * (0.13 + 0.12 * hN) * (0.62 + 0.55 * uKero) * mix(0.5, 1.0, hero) * mix(1.25, 0.6, 1.0 - trans);
        float wall = min(min(zhi - z, z - zlo), min(y - fl, tp - y));
        c *= 0.62 + 0.38 * smoothstep(0.0, 6.0, wall);
        float n = sin(z * 0.05 + y * 0.07 + uTime * 0.21) * sin(y * 0.15 - z * 0.035 - uTime * 0.13);
        c *= 1.0 + 0.08 * n;
        float men = 1.0 - smoothstep(0.0, max(0.5, 1.5 * fwidth(y)), tp - y);
        c += uAmb * 0.55 * men * (0.5 + 0.5 * uKero) * mix(0.5, 1.0, hero);
        float a = 0.16 + 0.8 * (1.0 - trans);

        // THE FRONT (hero bay only): a shell from the dent — its ring on the cut, its dome in the depth (limb-brightened)
        vec3 hc = vec3(0.0, ${f(Y0)} + dentD(0.0, ${f(HZ)}, uDent), ${f(HZ)});
        float on = uOn * hero;
        if (on > 0.001) {
          vec3 oc = vL - hc;
          float d0 = length(oc) - uR;
          float b = dot(oc, rd);
          float disc = b * b - (dot(oc, oc) - uR * uR);
          float shell = 0.0, inside = 0.0;
          if (disc > 0.0) {
            float s = sqrt(disc);
            float t1 = -b - s, t2 = -b + s;
            inside = max(0.0, clamp(t2, 0.0, L) - clamp(t1, 0.0, L));
            for (int i = 0; i < 2; i++) {
              float ti = i == 0 ? t1 : t2;
              if (ti > 0.0 && ti < L) {
                vec3 p = vL + rd * ti;
                vec3 nn = (p - hc) / max(uR, 0.001);
                float lim = min(2.5, 0.07 / max(0.028, abs(dot(rd, nn))));
                float side = mix(0.35, 1.0, smoothstep(-0.5, 0.6, nn.z));
                shell += lim * side * exp(-sig * ti) * step(${f(Y0)}, p.y) * step(abs(p.z), ${f(RI)});
              }
            }
          }
          float dir = mix(0.4, 1.0, smoothstep(-0.5, 0.6, (z - hc.z) / max(length(oc), 0.001)));
          float aw = fwidth(d0);
          float core = 1.0 - smoothstep(0.7, 0.7 + 1.5 * aw + 0.2, abs(d0));
          float lead = d0 > 0.0 ? exp(-d0 / 3.5) : 0.0;
          float trail = d0 < 0.0 ? exp(d0 / 7.0) : 0.0;
          c *= 1.0 + 0.6 * on * (step(d0, 0.0) + 0.5 * smoothstep(0.0, 30.0, inside));
          c *= 1.0 - 0.55 * lead * on * dir;
          c = mix(c, uRed * 0.45, 0.45 * trail * on * dir);
          c += uRed * (0.55 * shell * on);
          c += (uRed * 2.0 + vec3(0.1)) * core * on * dir;
          a = max(a, on * max(core * dir, min(0.9, 0.4 * shell)));
        }
        // the front arrives: the red gathers over the panel; the pressure stays while it bulges
        vec2 pq = vec2(z - ${f(PZ)}, y - ${f(Y0)});
        float spot = exp(-dot(pq, pq) / 60.0) * hero;
        c = mix(c, uRed * 0.6, clamp(spot * (uArrive + uPress), 0.0, 0.55));
        gl_FragColor = vec4(c, clamp(a, 0.0, 1.0));
      }`,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
}

/* ───────── the jet, the drops, the pool ───────── */
function jetMaterial(k, gain) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uAmt: { value: 0 }, uLen: { value: 1 }, uK: { value: k }, uColor: { value: new THREE.Color(RECON.ambre).multiplyScalar(gain) } },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying float vF;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vF = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uAmt, uLen, uK; uniform vec3 uColor;
      varying vec2 vUv; varying float vF;
      void main() {
        float down = 1.0 - vUv.y;
        float s = 0.5 + 0.5 * sin(vUv.x * 43.98 + 1.7 * sin(vUv.x * 18.85 + down * 3.0));
        float flow = 0.5 + 0.5 * sin(down * uLen * 0.22 - uTime * 6.0 + vUv.x * 12.566);
        float a = uAmt * uK * (0.45 + 0.55 * s * flow) * (0.3 + 0.7 * vF) * (1.0 - smoothstep(0.6, 1.0, down));
        if (a < 0.004) discard;
        gl_FragColor = vec4(uColor * (0.75 + 0.5 * s), clamp(a, 0.0, 0.92));
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
}

function makeDrops(count, seed) {
  const rand = rng(seed);
  const o = new Float32Array(count * 3), vel = new Float32Array(count * 3), s = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    o[i * 3] = 0.6 + 6.4 * rand();
    o[i * 3 + 1] = YO - 0.5;
    o[i * 3 + 2] = PZ0 + 1 + (PS - 2) * rand();
    vel[i * 3] = -4 + 14 * rand();
    vel[i * 3 + 1] = -(28 + 30 * rand());
    vel[i * 3 + 2] = -9 + 18 * rand();
    s[i * 4] = rand();
    s[i * 4 + 1] = 0.75 + 0.4 * rand();
    s[i * 4 + 2] = 0.9 + 1.4 * rand();
    s[i * 4 + 3] = 0.5 + 0.5 * rand();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(o, 3));
  geo.setAttribute("aVel", new THREE.BufferAttribute(vel, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(s, 4));
  const u = { uTime: { value: 0 }, uAmt: { value: 0 }, uPx: { value: 1000 }, uColor: { value: new THREE.Color(RECON.ambre).multiplyScalar(1.15) } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: /* glsl */ `
      uniform float uTime, uAmt, uPx; attribute vec3 aVel; attribute vec4 aSeed; varying float vA;
      void main() {
        float life = aSeed.y;
        float fr = fract(uTime / life + aSeed.x);
        float age = fr * life;
        vec3 p = position + aVel * age + vec3(0.0, -45.0 * age * age, 0.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(aSeed.z * uPx / max(1.0, -mv.z), 0.0, 40.0);
        gl_Position = projectionMatrix * mv;
        vA = uAmt * aSeed.w * smoothstep(0.0, 0.06, fr) * (1.0 - smoothstep(0.75, 1.0, fr)) * step(0.6, p.y);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; varying float vA;
      void main() {
        vec2 q = gl_PointCoord - 0.5;
        float r2 = dot(q, q) * 4.0;
        if (r2 > 1.0 || vA < 0.003) discard;
        gl_FragColor = vec4(uColor * (1.0 + 0.3 * (1.0 - r2)), clamp(vA * (1.0 - r2 * r2), 0.0, 1.0));
      }`,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = 6;
  return { points, u };
}

function poolMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uAmt: { value: 0 }, uR: { value: 1 }, uTime: { value: 0 }, uColor: { value: new THREE.Color(RECON.ambre) } },
    vertexShader: /* glsl */ `varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uAmt, uR, uTime; uniform vec3 uColor; varying vec2 vP;
      void main() {
        float an = atan(vP.y, vP.x);
        float r = length(vP) / max(uR, 0.001) * (1.0 + 0.08 * sin(an * 5.0 + 1.3) + 0.05 * sin(an * 9.0 - 0.7));
        if (r > 1.0) discard;
        float ring = 0.5 + 0.5 * sin(r * 20.0 - uTime * 3.0);
        float a = uAmt * (0.5 + 0.2 * ring * (1.0 - r)) * (1.0 - smoothstep(0.8, 1.0, r));
        gl_FragColor = vec4(uColor * (0.22 + 0.35 * (1.0 - r)), clamp(a, 0.0, 0.8));
      }`,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
}

/* ───────── the wheel: tyre n° 2, burst; its missing tread sector is the piece ───────── */
// the tyre's profile (r, w: across the width), with four circumferential grooves in the tread
const TYRE = [
  [14.4, -8.0], [15.8, -9.3], [18.5, -10.0], [22.5, -10.2], [26.0, -9.7], [28.2, -8.8], [29.4, -7.4], [30.0, -6.2],
  [30.0, -5.6], [28.9, -5.4], [28.9, -4.4], [30.0, -4.2], [30.0, -1.9], [28.9, -1.7], [28.9, -0.7], [30.0, -0.5],
  [30.0, 0.5], [28.9, 0.7], [28.9, 1.7], [30.0, 1.9], [30.0, 4.2], [28.9, 4.4], [28.9, 5.4], [30.0, 5.6],
  [30.0, 6.2], [29.4, 7.4], [28.2, 8.8], [26.0, 9.7], [22.5, 10.2], [18.5, 10.0], [15.8, 9.3], [14.4, 8.0],
];
// the piece: the tread band and its shoulders, closed underneath (a ring sector with thickness)
const PIECE = [[26.4, -9.6], ...TYRE.slice(5, 27), [26.4, 9.6], [26.4, -9.6]];
const toWheel = (r, w, phi) => [r * Math.sin(phi), -r * Math.cos(phi), w];
function latheZ(profile, segs, phi0, dphi) {
  return new THREE.LatheGeometry(profile.map(([r, w]) => new THREE.Vector2(r, w)), segs, phi0, dphi).rotateX(Math.PI / 2);
}
/** A torn end of the piece / of the tyre: the profile polygon set at angle phi. */
function tornEnd(profile, phi, jitter) {
  const g = new THREE.ShapeGeometry(new THREE.Shape(profile.slice(0, -1).map(([r, w]) => new THREE.Vector2(r, w))));
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const r = p.getX(i), w = p.getY(i);
    const ph = phi + jitter * Math.sin(w * 1.7 + r * 0.9);
    const [x, y, z] = toWheel(r, w, ph);
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

export function buildReservoir({ strip = true } = {}) {
  const group = new THREE.Group();
  const add = (geo, mat, [x, y, z] = [0, 0, 0], edges = true, parent = group, eo) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    if (edges) m.add(clayEdges(geo, eo));
    parent.add(m);
    return m;
  };

  /* materials: cut faces light, skins mid-light (seams and rivets), spars and stringers mid-dark, the rib darker; the panel its own */
  const tex = skinTexture();
  const skinMat = clay({ tone: 0.32 });
  skinMat.map = tex;
  const cutMat = clay({ tone: 0.88 });
  const strMat = clay({ tone: -0.45 });
  const sparMat = clay({ tone: -0.35 });
  const ribMat = clay({ tone: -0.6 });
  const rivMat = clay({ tone: 0.85 });
  const panelMat = alarm({ tone: 0.45 });
  const rubber = alarm({ tone: -0.7, rough: 0.85, noOk: true });
  const pieceMat = clay({ tone: -0.7, rough: 0.85, double: true });
  const carcass = clay({ tone: 0.05, rough: 0.8 });
  const cordMat = clay({ tone: 0.75 });
  const rimMat = clay({ tone: 0.62 });
  const hubMat = clay({ tone: -0.2 });
  const stripMat = alarm({ tone: 0.95, noOk: true });
  stripMat.transparent = true;
  const linerMat = clay({ tone: 0.9 });
  linerMat.map = weaveTexture();
  linerMat.transparent = true;
  linerMat.emissive = new THREE.Color(RECON.veille);
  linerMat.emissiveIntensity = 0;
  rubber.side = THREE.DoubleSide;

  /* ── THE SECTION ── */
  // the extrados (static): top face textured, cut face light; it melts into the black toward the back (it rises behind the header
  // in the high shots) and never outshines the section: a vertex shade 0.86 at the cut → 0.18 at x 110
  const extraGeo = skinBox(XS, SK, 2 * ZS, [XS / 2, YT + SK / 2, 0], 22);
  {
    const p = extraGeo.attributes.position;
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const v = 0.86 - 0.68 * smooth(10, 110, p.getX(i));
      col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = v;
    }
    extraGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  }
  const topMat = clay({ tone: 0.05 });
  topMat.map = tex;
  topMat.vertexColors = true;
  const extra = new THREE.Mesh(extraGeo, [topMat, cutMat, topMat, topMat, topMat, topMat]);
  extra.castShadow = extra.receiveShadow = true;
  extra.add(clayEdges(new THREE.BoxGeometry(XS, SK, 2 * ZS).translate(XS / 2, YT + SK / 2, 0)));
  group.add(extra);
  // the intrados: one deformable grid, fine where it bends (the dent, the panel), the half panel's hole cut in it
  const xs = [...range(0, 30, 1.25), ...range(36, XS, 6)];
  const zs = [...range(-ZS, -62, 4), ...range(-60, 60, 1.25), ...range(62, ZS, 4)].filter((v, i, a) => i === 0 || v > a[i - 1] + 1e-3);
  const hole = [0, at(xs, PX1), at(zs, PZ0), at(zs, PZ1)];
  const intrados = makeSlab({ xs, zs, top: Y0, thick: SK, hole });
  const intraMesh = new THREE.Mesh(intrados.geo, [skinMat, cutMat]);
  intraMesh.castShadow = intraMesh.receiveShadow = true;
  intraMesh.frustumCulled = false;
  group.add(intraMesh);

  // the SPARS, cut in section: I-beams (web + flanges on both skins), their webs run in depth, stiffened every 12 on the bay side
  const sparG = [], sparCap = [];
  for (const z of SPZ) {
    sparG.push(new THREE.BoxGeometry(XS, YT - Y0 - 2.4, WT).translate(XS / 2, (Y0 + YT) / 2, z));
    for (const y of [Y0 + 0.6, YT - 0.6]) sparG.push(new THREE.BoxGeometry(XS, 1.2, 6).translate(XS / 2, y, z));
    for (let x = 12; x < XS; x += 12) for (const s of [-1, 1]) if (Math.abs(z) < 100 || s * z < 0) sparG.push(new THREE.BoxGeometry(1.0, YT - Y0 - 2.4, 2.4).translate(x, (Y0 + YT) / 2, z + s * (WT / 2 + 1.2)));
    sparCap.push(capGeo([
      [z - 3, Y0], [z + 3, Y0], [z + 3, Y0 + 1.2], [z + WT / 2, Y0 + 1.2], [z + WT / 2, YT - 1.2], [z + 3, YT - 1.2], [z + 3, YT],
      [z - 3, YT], [z - 3, YT - 1.2], [z - WT / 2, YT - 1.2], [z - WT / 2, Y0 + 1.2], [z - 3, Y0 + 1.2],
    ]));
  }
  add(mergeGeometries(sparG), sparMat, [0, 0, 0], true, group, { opacity: 0.3 });
  add(mergeGeometries(sparCap), cutMat, [0, 0, 0], true, group, { opacity: 0.5 });

  // THE RIB (nervure) at the back of the bay, x = 60: a baffle wall between the spars, pierced by flow holes, stiffened; a closing
  // rib at x = 130. Seen THROUGH the kerosene: the depth of the bay.
  const ribShape = new THREE.Shape([[-ZS, Y0], [ZS, Y0], [ZS, YT], [-ZS, YT]].map(([u, w]) => new THREE.Vector2(u, w)));
  const HOLES = [];
  for (const zc of [-100, -36, 0, 36, 100]) HOLES.push([zc, Y0 + (YT - Y0) * 0.48, zc === 0 ? 8.5 : 7.5]);
  for (const [zc, yc, r] of HOLES) {
    const h = new THREE.Path();
    h.absarc(zc, yc, r, 0, Math.PI * 2, true);
    ribShape.holes.push(h);
  }
  const ribGeo = new THREE.ExtrudeGeometry(ribShape, { depth: WT, bevelEnabled: false, curveSegments: 28 }).rotateY(-Math.PI / 2).translate(XD + WT / 2, 0, 0);
  add(ribGeo, ribMat, [0, 0, 0], true, group, { opacity: 0.28 });
  const ribBits = [];
  for (const [zc, yc, r] of HOLES) ribBits.push(new THREE.TorusGeometry(r + 0.4, 0.7, 8, 40).rotateY(Math.PI / 2).translate(XB - 0.2, yc, zc));
  for (let z = -132; z <= 132; z += 24) if (!HOLES.some(([zc, , r]) => Math.abs(z - zc) < r + 2)) ribBits.push(new THREE.BoxGeometry(2.2, YT - Y0 - 2.4, 1.0).translate(XB - 1.1, (Y0 + YT) / 2, z));
  for (const y of [Y0 + 0.5, YT - 0.5]) ribBits.push(new THREE.BoxGeometry(4, 1.0, 2 * ZS).translate(XD, y, 0));
  ribBits.push(new THREE.BoxGeometry(WT, YT - Y0, 2 * ZS).translate(130, (Y0 + YT) / 2, 0));
  add(mergeGeometries(ribBits), ribMat, [0, 0, 0], false);

  // the STRINGERS, seen end on: inverted T hanging from the extrados (static) …
  const T = (y, s) => [
    [3.0, 0.6, y + s * 0.3],
    [0.7, 3.2, y + s * 2.2],
    [2.0, 0.6, y + s * 4.1],
  ];
  const topStr = [], topCap = [], lowCap = [], lowStr = [];
  for (const z of STR) {
    for (const [w, h, y] of T(YT, -1)) {
      topStr.push(new THREE.BoxGeometry(XS, h, w).translate(XS / 2, y, z));
      topCap.push(capGeo(rectPts(z - w / 2, z + w / 2, y - h / 2, y + h / 2)));
    }
    // … and standing on the intrados (they follow the dent); the one over the panel starts behind it
    const x0 = z > PZ0 - 2 && z < PZ1 + 2 ? PX1 + 1.5 : 0;
    for (const [w, h, y] of T(Y0, 1)) {
      lowStr.push(new THREE.BoxGeometry(XS - x0, h, w, 40, 1, 1).translate(x0 + (XS - x0) / 2, y, z));
      if (x0 === 0) lowCap.push(capGeo(rectPts(z - w / 2, z + w / 2, y - h / 2, y + h / 2)));
    }
  }
  add(mergeGeometries(topStr), strMat, [0, 0, 0], true, group, { opacity: 0.28 });
  add(mergeGeometries(topCap), cutMat, [0, 0, 0], false);
  const lowStrF = follower(mergeGeometries(lowStr));
  add(lowStrF.geo, strMat, [0, 0, 0], false).frustumCulled = false;
  const lowCapF = follower(mergeGeometries(lowCap));
  add(lowCapF.geo, cutMat, [0, 0, 0], false).frustumCulled = false;

  /* ── THE PANEL (culprit 2): the lip of its hole, the half panel (its own group: it falls), its rivets ── */
  add(new THREE.BoxGeometry(PX1, SK, 0.4), panelMat, [PX1 / 2, YO + SK / 2, PZ0 + 0.2], false);
  add(new THREE.BoxGeometry(PX1, SK, 0.4), panelMat, [PX1 / 2, YO + SK / 2, PZ1 - 0.2], false);
  add(new THREE.BoxGeometry(0.4, SK, PS), panelMat, [PX1 - 0.2, YO + SK / 2, PZ], false);
  const panelG = new THREE.Group();
  const HOME = [0, YO + SK / 2, PZ];
  panelG.position.set(...HOME);
  group.add(panelG);
  const panel = makeSlab({ xs: linspace(0, PX1 - 0.5, 7), zs: linspace(-PS / 2 + 0.5, PS / 2 - 0.5, 15), top: SK / 2, thick: SK });
  const panelMesh = new THREE.Mesh(panel.geo, panelMat);
  panelMesh.castShadow = true;
  panelMesh.frustumCulled = false;
  panelG.add(panelMesh);
  const riv = new THREE.SphereGeometry(0.5, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1).rotateX(Math.PI);
  const PR = [];
  for (const x of [1.1, 3.0, 4.9]) PR.push([x, PZ0 + 1.2], [x, PZ1 - 1.2]);
  for (const z of [25.4, 28.0, 30.6, 33.2, 35.8]) PR.push([PX1 - 1.2, z]);
  const prand = rng(17);
  const PRV = PR.map(([x, z]) => {
    const dx = x - 1.5, dz = z - PZ, l = Math.hypot(dx, dz) || 1;
    return [dx / l + 0.4 * (prand() - 0.5), -0.5 - 0.6 * prand(), dz / l + 0.4 * (prand() - 0.5), 4 + 8 * prand()];
  });
  const panelRiv = new THREE.InstancedMesh(riv, rivMat, PR.length);
  panelRiv.frustumCulled = false;
  group.add(panelRiv);

  /* ── THE KEROSENE: one plane on the cut, the whole span of the tank ── */
  const keroMat = keroMaterial();
  const kH = TOP + 0.6 - (YO - 3);
  const kero = new THREE.Mesh(new THREE.PlaneGeometry(2 * ZEND, kH, 1, 1).rotateY(-Math.PI / 2).translate(0.25, YO - 3 + kH / 2, 0), keroMat);
  kero.renderOrder = 1;
  kero.frustumCulled = false;
  group.add(kero);

  /* ── THE WHEEL: tyre (the gash where the piece tears out), carcass showing in the gash, rim, hub, flapping strips ── */
  const wheel = new THREE.Group();
  wheel.position.set(...WC);
  group.add(wheel);
  const tyreGeo = latheZ(TYRE, 120, GPHI + GA / 2, Math.PI * 2 - GA);
  add(tyreGeo, rubber, [0, 0, 0], true, wheel, { opacity: 0.45, threshold: 28 });
  const CARC = [[15, -8], [18.5, -9.1], [24, -9.1], [27.0, -7.6], [27.9, -5], [27.9, 5], [27.0, 7.6], [24, 9.1], [18.5, 9.1], [15, 8]];
  add(latheZ(CARC, 120, 0, Math.PI * 2), carcass, [0, 0, 0], false, wheel);
  for (const ph of [GPHI + GA / 2, GPHI - GA / 2]) add(tornEnd(PIECE, ph, 0.025), rubber, [0, 0, 0], false, wheel);
  // the cords out of the gash, frayed
  const crand = rng(41);
  const cordG = [];
  for (let k = 0; k < 9; k++) {
    const w = -7 + (14 * k) / 8;
    const ph = GPHI + (crand() - 0.5) * GA * 0.8;
    const len = 2 + 3 * crand();
    const [x, y] = toWheel(28.2 + len / 2, w, ph);
    cordG.push(new THREE.CylinderGeometry(0.22, 0.22, len, 6).rotateZ(ph - Math.PI).translate(x, y, w));
  }
  add(mergeGeometries(cordG), cordMat, [0, 0, 0], false, wheel);
  // the rim and the hub (the outer side faces +z, the camera's side), its bolts
  add(latheZ([[11.5, -8.6], [14.6, -8.6], [14.6, -7.4], [13.4, -6.8], [13.4, 6.8], [14.6, 7.4], [14.6, 8.6], [11.5, 8.6]], 72, 0, Math.PI * 2), rimMat, [0, 0, 0], true, wheel, { opacity: 0.35 });
  add(latheZ([[0, 2.0], [11.6, 2.0], [11.6, 4.2], [6.0, 5.0], [5.0, 8.4], [0, 8.4]], 64, 0, Math.PI * 2), hubMat, [0, 0, 0], true, wheel, { opacity: 0.35, threshold: 25 });
  const boltG = [];
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    boltG.push(new THREE.CylinderGeometry(0.75, 0.75, 1.4, 6).rotateX(Math.PI / 2).translate(8.4 * Math.cos(a), 8.4 * Math.sin(a), 4.8));
  }
  add(mergeGeometries(boltG), rimMat, [0, 0, 0], false, wheel);
  // strips of tread rubber torn back from the gash's edge, lying along the tread and lifting off it: they flap (time)
  const flaps = [];
  const FLAP0 = GPHI - GA / 2 - Math.PI / 2; // local −y along the tread, away from the gash; + lifts it outward
  for (let k = 0; k < 3; k++) {
    const piv = new THREE.Group();
    const w = -5.5 + 5.5 * k;
    const [x, y] = toWheel(TR - 0.4, w, GPHI - GA / 2);
    piv.position.set(x, y, w);
    piv.rotation.z = FLAP0;
    wheel.add(piv);
    const L = 7 + 3 * k;
    const g = new THREE.BoxGeometry(1.0, L, 3.2).translate(0, -L / 2, 0);
    add(g, rubber, [0, 0, 0], true, piv, { opacity: 0.3 });
    flaps.push(piv);
  }

  /* ── THE TYRE PIECE: the missing sector of the tread, pivoting on its own centre ── */
  const debris = new THREE.Group();
  group.add(debris);
  const RM = 28.4;
  const [gx, gy] = toWheel(RM, 0, GPHI);
  const pieceGeo = latheZ(PIECE, 10, GPHI - GA / 2 + 0.01, GA - 0.02).translate(-gx, -gy, 0);
  add(pieceGeo, pieceMat, [0, 0, 0], true, debris, { opacity: 0.65, threshold: 28 });
  for (const ph of [GPHI - GA / 2 + 0.01, GPHI + GA / 2 - 0.01]) add(tornEnd(PIECE, ph, 0.03).translate(-gx, -gy, 0), pieceMat, [0, 0, 0], false, debris);
  const pcord = [];
  for (let k = 0; k < 6; k++) {
    const w = -6 + (12 * k) / 5;
    const len = 1.5 + 2 * crand();
    const [x, y] = toWheel(27.8, w, GPHI + GA / 2 + len / 60);
    pcord.push(new THREE.CylinderGeometry(0.22, 0.22, len, 6).rotateZ(GPHI + GA / 2 + Math.PI / 2).translate(x - gx, y - gy, w));
  }
  add(mergeGeometries(pcord), cordMat, [0, 0, 0], false, debris);
  debris.children.forEach((m) => (m.receiveShadow = false)); // under the wing it would sit in the wing's shadow, dark on dark
  const D_HOME = new THREE.Vector3(WC[0] + gx, WC[1] + gy, WC[2]); // in its gash
  const D_HIT = new THREE.Vector3(1, YO - 1.9, HZ); // flat under the impact, tread up (the dent's depth is added in update)
  const Q0 = new THREE.Quaternion(); // as in the tyre
  const NRM = new THREE.Vector3(Math.sin(GPHI), -Math.cos(GPHI), 0); // its tread's outward normal in the gash
  const Q1 = new THREE.Quaternion().setFromUnitVectors(NRM, new THREE.Vector3(0, 1, 0)).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.35));
  const Q2 = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI, 0.6, 0.15)); // lying on the floor, tread down
  const TUMBLE = new THREE.Vector3(0.3, 0.5, 1).normalize();

  /* ── THE STRIP (lamelle): on the floor in front of the wheel, slightly bent, its holes ── */
  const stripG = new THREE.Group();
  stripG.position.set(...STRIP_AT);
  stripG.rotation.y = 0.42;
  group.add(stripG);
  if (strip) {
    const sg = new THREE.BoxGeometry(21.75, 0.32, 1.45, 30, 1, 1);
    const sp = sg.attributes.position;
    for (let i = 0; i < sp.count; i++) {
      const x = sp.getX(i);
      sp.setY(i, sp.getY(i) + 0.16 + 0.55 * Math.pow(Math.max(0, (x - 4) / 7), 2) + 0.12 * Math.sin(x * 0.4));
    }
    sg.computeVertexNormals();
    add(sg, stripMat, [0, 0, 0], true, stripG, { opacity: 0.5 });
    const hg = [];
    for (let k = 0; k < 7; k++) {
      const x = -9 + 2.6 * k;
      hg.push(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 10).translate(x, 0.38 + 0.55 * Math.pow(Math.max(0, (x - 4) / 7), 2) + 0.12 * Math.sin(x * 0.4), 0));
    }
    add(mergeGeometries(hg), ribMat, [0, 0, 0], false, stripG);
  }

  /* ── THE GUSH: a jet, a spray, drops, a pool ── */
  const jetIn = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 6.5, 1, 28, 8, true).translate(0, -0.5, 0), jetMaterial(0.7, 1.1));
  const jetOut = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 14, 1, 28, 8, true).translate(0, -0.5, 0), jetMaterial(0.16, 0.8));
  for (const j of [jetIn, jetOut]) {
    j.position.set(3.6, YO - 0.3, PZ);
    j.renderOrder = 5;
    j.frustumCulled = false;
    group.add(j);
  }
  jetOut.rotation.z = -0.06;
  const JETS = [jetIn, jetOut];
  const drops = makeDrops(140, 31);
  group.add(drops.points);
  const poolMat = poolMaterial();
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 48), poolMat); // flat in its own frame: the shader reads position.xy
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(2, 0.15, PZ + 2);
  pool.renderOrder = 2;
  pool.frustumCulled = false;
  group.add(pool);

  /* ── THE KEVLAR LINER (depuis): bottom (deformable), top, the two spars ── */
  const liner = new THREE.Group();
  group.add(liner);
  const LT = 0.9;
  const linerLow = makeSlab({ xs: [...range(0.15, 30, 1.25), ...range(34, XB - 0.5, 4)], zs: linspace(-RI, RI, 96), top: Y0 + LT, thick: LT, uvx: 3, uvz: 3 });
  add(linerLow.geo, linerMat, [0, 0, 0], false, liner).frustumCulled = false;
  const linerTop = add(planarUV(new THREE.BoxGeometry(XB - 0.65, LT, 2 * RI)), linerMat, [0.15 + (XB - 0.65) / 2, YT - LT / 2, 0], false, liner);
  const linerRib = [-1, 1].map((s) => add(planarUV(new THREE.BoxGeometry(XB - 0.65, YT - Y0 - 2 * LT, LT)), linerMat, [0.15 + (XB - 0.65) / 2, (Y0 + YT) / 2, s * (RI - LT / 2)], false, liner));

  /* the anchors */
  const anchor = (x, y, z, parent = group) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const A = {
    focus: anchor(XD / 2 - 10, (Y0 + Y1) / 2, 0),
    fault: anchor(PX1 / 2, YO, PZ),
    impact: anchor(0, YO, HZ),
    panel: anchor(PX1 / 2, YO + SK / 2, PZ),
    debris: anchor(0, 0, 0, debris),
    wave: anchor(0, Y0 + 4, HZ),
    tyre: anchor(...WC),
    gash: anchor(D_HOME.x, D_HOME.y, D_HOME.z),
    strip: anchor(STRIP_AT[0], 0.5, STRIP_AT[2]),
  };

  /* the deformations: rewritten only when their numbers change */
  const cur = { dent: -1, bulge: -1, kev: -1, open: -1 };
  const fSkin = (x, z) => dentD(x, z, cur.dent);
  const fPanel = (x, z) => -bulgeD(x, z + PZ, cur.bulge);
  const fLiner = (x, z) => dentD(x, z, cur.dent) - bulgeD(x, z, cur.bulge) + (1 - cur.kev) * 4;
  const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler();
  const _qt = new THREE.Quaternion();
  function deform(dent, bulge, kev, open) {
    const dDent = dent !== cur.dent, dBul = bulge !== cur.bulge, dKev = kev !== cur.kev, dOpen = open !== cur.open;
    cur.dent = dent; cur.bulge = bulge; cur.kev = kev; cur.open = open;
    if (dDent) {
      intrados.write(fSkin);
      lowStrF.write(fSkin);
      lowCapF.write(fSkin);
    }
    if (dBul) panel.write(fPanel);
    if ((dDent || dBul || dKev) && kev > 0.004) linerLow.write(fLiner);
    if (dOpen) {
      // the panel's rivets jump as it tears, scatter and vanish
      const k = smooth(0, 0.55, open);
      for (let i = 0; i < PR.length; i++) {
        const [x, z] = PR[i];
        const v = PRV[i];
        _p.set(x + v[0] * 14 * k, YO + v[1] * 14 * k - 34 * k * k, z + v[2] * 14 * k);
        _q.setFromEuler(_e.set(v[3] * k, 0, v[3] * 0.6 * k));
        const sc = 1 - smooth(0.7, 1, k);
        _s.set(sc, sc, sc);
        panelRiv.setMatrixAt(i, _m.compose(_p, _q, _s));
      }
      panelRiv.instanceMatrix.needsUpdate = true;
    }
  }

  return {
    group,
    A,
    haloR: 24,
    update(S, time, px) {
      const c = Math.round(S.culprit ?? 0);
      const fault = S.fault ?? 0;
      setAlarm(panelMat, c === CULPRIT.tank5 ? fault : 0);
      heal(panelMat, S.depuis ?? 0);
      setAlarm(rubber, c === CULPRIT.tyre2 ? fault : 0);
      setAlarm(stripMat, c === CULPRIT.strip ? fault : 0);
      const hit = clamp01(S.hit), dent = clamp01(S.dent), wave = clamp01(S.wave), bulge = clamp01(S.bulge), kev = clamp01(S.kevlar);
      const open = clamp01(S.tear) * (1 - kev);
      const gushK = clamp01(S.gush) * smooth(0.12, 0.5, open);
      deform(dent, bulge, kev, open);

      // the flaps at the gash: a slow beat (the film is slowed down)
      for (let i = 0; i < 3; i++) flaps[i].rotation.z = FLAP0 + 0.35 + 0.1 * i + 0.16 * Math.sin(time * (1.7 + 0.4 * i) + 1.9 * i);

      // the tyre piece: tears out of its gash, tumbles up, lands flat on the dent at hit 1; drops to the floor as the front goes
      const e = hit;
      const fall = smooth(0.04, 0.8, wave);
      const hy = D_HIT.y + dentD(D_HIT.x, D_HIT.z, dent) * 0.95;
      const arc = 7 * Math.sin(Math.PI * e);
      debris.position.set(
        D_HOME.x + (D_HIT.x - D_HOME.x) * e + 8 * fall,
        D_HOME.y + (hy - D_HOME.y) * e + arc * (1 - fall) - (hy - 3.2) * fall * fall,
        D_HOME.z + (D_HIT.z - D_HOME.z) * e - 6 * fall,
      );
      debris.quaternion.slerpQuaternions(Q0, Q1, smooth(0, 0.85, e));
      _qt.setFromAxisAngle(TUMBLE, 4.4 * Math.sin(Math.PI * Math.min(1, e * 1.05)));
      debris.quaternion.premultiply(_qt);
      if (fall > 0) debris.quaternion.slerp(Q2, fall);

      // the panel: domes (its grid), then drops and turns over, dome up on the floor
      panelG.position.set(HOME[0] - 10 * open, HOME[1] - (HOME[1] - 0.95) * Math.pow(open, 1.7), HOME[2] + 10 * open);
      panelG.rotation.set(Math.PI * smooth(0.05, 1, open), 0, 0.5 * Math.sin(Math.PI * open));

      // A.fault on the culprit (the halo goes under it)
      if (c === CULPRIT.tyre2) A.fault.position.set(WC[0], 2, WC[2]);
      else if (c === CULPRIT.strip) A.fault.position.set(STRIP_AT[0], 0.5, STRIP_AT[2]);
      else A.fault.position.set(panelG.position.x + PX1 / 2, panelG.position.y, panelG.position.z);

      // the kerosene and the front
      const u = keroMat.uniforms;
      u.uTime.value = time;
      u.uR.value = wave * REACH;
      u.uOn.value = smooth(0, 0.04, wave) * (1 - smooth(0.9, 1, wave));
      u.uDent.value = dent;
      u.uBulge.value = bulge;
      u.uOpen.value = open;
      u.uKero.value = S.kero ?? 1;
      u.uKev.value = smooth(0, 1, kev);
      u.uArrive.value = smooth(0.78, 0.95, wave) * (1 - smooth(0.97, 1, wave));
      u.uPress.value = 0.2 * bulge * (1 - smooth(0, 0.3, open)) * (1 - 0.5 * kev);
      A.wave.position.set(0, Y0 + 4, HZ + Math.min(REACH, wave * REACH));

      // the gush, the drops, the pool
      const L = 66 * Math.min(1, gushK * 1.4);
      for (let i = 0; i < 2; i++) {
        const j = JETS[i];
        j.visible = gushK > 0.005;
        j.scale.y = Math.max(0.01, L);
        j.material.uniforms.uTime.value = time;
        j.material.uniforms.uAmt.value = gushK;
        j.material.uniforms.uLen.value = L;
      }
      drops.points.visible = gushK > 0.005;
      drops.u.uTime.value = time;
      drops.u.uAmt.value = gushK;
      drops.u.uPx.value = px ?? 1000;
      pool.visible = gushK > 0.005;
      poolMat.uniforms.uAmt.value = gushK;
      poolMat.uniforms.uR.value = 6 + 26 * smooth(0, 1, gushK);
      poolMat.uniforms.uTime.value = time;

      // the strip goes with the night (2001: the runways are inspected)
      const so = 1 - smooth(0, 0.6, clamp01(S.depuis));
      stripG.visible = so > 0.01;
      stripMat.opacity = so;

      // the liner settles against the walls
      const k = smooth(0, 1, kev);
      liner.visible = kev > 0.004;
      linerMat.opacity = Math.min(1, kev * 1.6);
      linerMat.emissiveIntensity = 0.5 * clamp01(S.depuis) * k;
      linerTop.position.y = YT - LT / 2 - (1 - k) * 4;
      linerRib[0].position.z = -(RI - LT / 2) + (1 - k) * 4;
      linerRib[1].position.z = RI - LT / 2 - (1 - k) * 4;
    },
  };
}
