// DOSSIER 087 — THE HERO: your toaster, whole, enamelled, and THE MECHANISM (one agent owns both). docs/087-decors.md › grillepain.js
//   buildEntrailles() → { group, parts, A, light, mats, update(n, time) }     everything inside, without a shell: second.js reuses it for the other toaster
//     n    levier chariot contact aimant fils courant explode  hiLevier hiChariot hiAimant hiRessort hiContacts hiFils
//     parts.bouton : the lever's black knob alone (hide it to put another one)
//   buildGrillePain() → { group, A, lights: [light, lamp], update(p, time, px) }     the entrails + shell, lever's face, dial, feet
//     p    the same names, plus dore arc coupe xray (world.js FIRST)
//     A    levier chariot ressort aimant contacts fils grilles tiroir coque bouton fente (Object3D: they follow their part)
// What bends is swept (Strand): the spring keeps its wire's section, the blade flexes, the two cables stay plugged in the exploded view.
// Their vertices are rewritten only when their number changes; nothing is allocated in update.
import * as THREE from "three";
import { solid, box, cyl, lathe, anchor, edgesOf, glass, asShell, lineMat } from "@kit/build3d.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BODY, SLIT, DIAL, TRAY, TRAVEL, ROD, ARM, JAW, KNOB, SPRING, MAGNET, CONTACT, MICA, GRIDS, PARTITION, EXPLODE, GROW, GROW_SPRING, explodeOf, DEG } from "./plan.js";

/** The courses of the exploded view. Same order, same delays as plan.js EXPLODE; proposed there (docs/journal/087-grillepain.md). */
const COURSE = Object.fromEntries(Object.entries(EXPLODE).map(([k, v]) => [k, v.d]));
const GROWN = GROW; // the magnet, the contacts, the spring once out
const SIGNAL = 0xff5b2e, VEILLE = 0x5cffb0, INK = 0xe9e4d8;

export const metal = (color, o = {}) => solid(color, { rough: 0.34, metal: 0.45, env: 1.5, ...o });
const mid = (a) => (a[0] + a[1]) / 2, len = (a) => Math.abs(a[1] - a[0]);
const hash = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

const mesh = (to, geo, mat, x = 0, y = 0, z = 0, line = 0) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  if (line) m.add(edgesOf(geo, { width: 1.8, opacity: line }));
  to.add(m); return m;
};

/** Many small pieces, one mesh: positions, normals, uv laid end to end, and their outlines in one set of lines. */
function bag(to, mat, line = 0) {
  const P = [], N = [], U = [], E = [], q = new THREE.Matrix4(), eu = new THREE.Euler(), qu = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), at = new THREE.Vector3();
  const b = {
    add(geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
      const g = geo.clone().applyMatrix4(q.compose(at.set(x, y, z), qu.setFromEuler(eu.set(rx, ry, rz)), one));
      if (line) E.push(new THREE.EdgesGeometry(g.userData.edges ?? g, 28).attributes.position.array);
      const s = g.index ? g.toNonIndexed() : g; P.push(s.attributes.position.array); N.push(s.attributes.normal.array); U.push(s.attributes.uv?.array ?? new Float32Array((s.attributes.position.count) * 2));
      return b;
    },
    end() {
      const cat = (l) => { const o = new Float32Array(l.reduce((n, a) => n + a.length, 0)); let i = 0; for (const a of l) { o.set(a, i); i += a.length; } return o; };
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(cat(P), 3)); g.setAttribute("normal", new THREE.BufferAttribute(cat(N), 3)); g.setAttribute("uv", new THREE.BufferAttribute(cat(U), 2));
      const m = mesh(to, g, mat);
      if (line) { const l = new LineSegments2(new LineSegmentsGeometry().setPositions(cat(E)), lineMat(INK, 1.8, { opacity: line })); l.renderOrder = 2; m.add(l); }
      return m;
    },
  };
  return b;
}

/** A section swept along rings one rewrites: `sec` [[a, b, na, nb], …] closed; `ring(i, px,py,pz, ax,ay,az, bx,by,bz)`. */
class Strand {
  constructor(rings, sec) {
    const n = sec.length; this.sec = sec; this.rings = rings;
    this.p = new Float32Array(rings * n * 3 + 2 * n * 3); this.n = new Float32Array(this.p.length); const u = new Float32Array(rings * n + 2 * n), ix = [];
    for (let i = 0; i < rings; i++) for (let j = 0; j < n; j++) { u[i * n + j] = i / (rings - 1); if (i < rings - 1) { const a = i * n + j, b = i * n + ((j + 1) % n); ix.push(a, b, a + n, b, b + n, a + n); } }
    const c0 = rings * n, c1 = c0 + n; u.fill(1, c1);
    for (let j = 1; j < n - 1; j++) ix.push(c0, c0 + j + 1, c0 + j, c1, c1 + j, c1 + j + 1);
    const g = (this.geo = new THREE.BufferGeometry());
    g.setAttribute("position", (this.ap = new THREE.BufferAttribute(this.p, 3))); g.setAttribute("normal", (this.an = new THREE.BufferAttribute(this.n, 3))); g.setAttribute("aU", new THREE.BufferAttribute(u, 1)); g.setIndex(ix);
  }
  ring(i, px, py, pz, ax, ay, az, bx, by, bz) {
    const { sec, p, n } = this, m = sec.length; let k = i * m * 3;
    for (let j = 0; j < m; j++, k += 3) {
      const s = sec[j]; p[k] = px + ax * s[0] + bx * s[1]; p[k + 1] = py + ay * s[0] + by * s[1]; p[k + 2] = pz + az * s[0] + bz * s[1];
      n[k] = ax * s[2] + bx * s[3]; n[k + 1] = ay * s[2] + by * s[3]; n[k + 2] = az * s[2] + bz * s[3];
    }
    if (i === 0 || i === this.rings - 1) { // the two ends, closed: a × b is the way out at the last ring
      const e = i ? 1 : -1, nx = (ay * bz - az * by) * e, ny = (az * bx - ax * bz) * e, nz = (ax * by - ay * bx) * e; let c = (this.rings + (i ? 1 : 0)) * m * 3;
      k = i * m * 3; for (let j = 0; j < m; j++, c += 3, k += 3) { p[c] = p[k]; p[c + 1] = p[k + 1]; p[c + 2] = p[k + 2]; n[c] = nx; n[c + 1] = ny; n[c + 2] = nz; }
    }
  }
  done() { this.ap.needsUpdate = this.an.needsUpdate = true; }
}
const round = (r, k) => Array.from({ length: k }, (_, j) => { const a = (j / k) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [c * r, s * r, c, s]; });
/** A flat strip w × t with broken edges, its faces' normals kept sharp. */
const flat = (w, t, c = 0.035) => {
  const W = w / 2, T = t / 2, q = Math.SQRT1_2;
  return [[W, -T + c, 1, 0], [W, T - c, 1, 0], [W, T - c, q, q], [W - c, T, q, q], [W - c, T, 0, 1], [-W + c, T, 0, 1], [-W + c, T, -q, q], [-W, T - c, -q, q], [-W, T - c, -1, 0], [-W, -T + c, -1, 0], [-W, -T + c, -q, -q], [-W + c, -T, -q, -q], [-W + c, -T, 0, -1], [W - c, -T, 0, -1], [W - c, -T, q, -q], [W, -T + c, q, -q]];
};

/** Two skins drawn once: the spangle of zinc-plated sheet (`zinc`), the flakes of mica (`mica`). Tileable, seeded. */
const skins2 = {};
function skin(kind) {
  if (skins2[kind]) return skins2[kind];
  const S = 256, d = new Uint8Array(S * S * 4), n = kind === "zinc" ? 90 : 420, pts = Array.from({ length: n }, (_, i) => [hash(i, 1) * S, hash(i, 2) * S, hash(i, 3), kind === "zinc" ? 1 : 0.4 + hash(i, 4)]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let b = 1e9, v = 0; for (const p of pts) { let dx = Math.abs(x - p[0]), dy = Math.abs(y - p[1]); if (dx > S / 2) dx = S - dx; if (dy > S / 2) dy = S - dy; const q = (dx * dx + dy * dy * (kind === "zinc" ? 1.6 : 3)) * p[3]; if (q < b) { b = q; v = p[2]; } }
    const k = (y * S + x) * 4, g = kind === "zinc" ? 205 + 50 * v : 222 + 33 * v; d[k] = g; d[k + 1] = kind === "zinc" ? g : g * 0.985; d[k + 2] = kind === "zinc" ? g : g * 0.95; d[k + 3] = 255;
  }
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.repeat.setScalar(1 / (kind === "zinc" ? 9 : 7)); t.needsUpdate = true;
  return (skins2[kind] = t);
}

const rrect = (S, x0, y0, x1, y1, r) => { S.moveTo(x0 + r, y0); S.lineTo(x1 - r, y0); S.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0); S.lineTo(x1, y1 - r); S.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2); S.lineTo(x0 + r, y1); S.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI); S.lineTo(x0, y0 + r); S.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5); S.closePath(); return S; };
const sheet = (shape, t, b = 0.04) => new THREE.ExtrudeGeometry(shape, { depth: t - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, b);
/** A shape drawn as (−z, y), given its thickness toward +x. */
const upX = (shape, t, b) => sheet(shape, t, b).rotateY(Math.PI / 2);

export function buildEntrailles() {
  const group = new THREE.Group(), parts = {}, mats = {};
  for (const k of ["levier", "chariot", "ressort", "aimant", "contacts", "carte", "micaAV", "micaMI", "micaAR", "grillesAV", "grillesAR", "tiroir", "fixe"]) group.add((parts[k] = new THREE.Group()));
  // matters: one set per named part. Three greys: the lever's piece dark, the frame middle, the chariot nearly white
  mats.levier = metal(0x596168, { rough: 0.36 }); mats.chariot = metal(0xe6e7e3, { rough: 0.27 }); mats.ressort = metal(0xd9d8d2, { rough: 0.2 }); mats.tige = metal(0xb6bbbd, { rough: 0.16 });
  mats.cuivre = solid(0xc4642b, { rough: 0.3, metal: 0.45, env: 1.7, coat: 0.7 }); mats.acier = metal(0xa3aaae, { rough: 0.3 }); mats.pole = metal(0xe2e3df, { rough: 0.22 });
  mats.laiton = metal(0xdcb765, { rough: 0.36, env: 1.7 }); mats.argent = metal(0xe6e4de, { rough: 0.45, env: 1.2 });
  mats.carte = solid(0x16291f, { rough: 0.45, coat: 0.5 }); mats.puce = solid(0x15181a, { rough: 0.4, coat: 0.5 }); mats.gres = solid(0xeee7d8, { rough: 0.35, coat: 0.6 }); mats.mica = solid(0xd6c7a6, { rough: 0.38, coat: 0.5, env: 1.2 }); mats.fils = metal(0x8d8f90, { rough: 0.4 });
  mats.grille = metal(0xc4c8c9, { rough: 0.26 }); mats.tole = metal(0xa2aaae, { rough: 0.36 }); mats.noir = solid(0x1c1f22, { rough: 0.35, coat: 0.6 }); mats.gaine = solid(0xdcd6c8, { rough: 0.75 }); mats.miettes = solid(0x8a5426, { rough: 0.95 });
  for (const k in mats) mats[k].userData.finish = false;
  mats.tole.map = skin("zinc"); mats.mica.map = skin("mica");

  /* ── what never moves: the frame, two end plates of zinc-plated sheet, a floor, two rails ── */
  const F = bag(parts.fixe, mats.tole, 0.32), Zp = 7.1;
  F.add(box(24.4, 0.25, 14.2, 0.06), 0.3, 1.3, 0);
  const sp = rrect(new THREE.Shape(), -Zp, 1.6, Zp, 16.4, 0.5);
  for (const z of BODY.slots) sp.holes.push(rrect(new THREE.Path(), -z - 0.95, 2.7, -z + 0.95, 12.9, 0.3));
  for (const z of [6.3, -6.3]) sp.holes.push(rrect(new THREE.Path(), z - 0.42, 9.1, z + 0.42, 9.95, 0.4));
  for (let i = 0; i < 5; i++) sp.holes.push(rrect(new THREE.Path(), -2.1 + i * 0.95, 13.9, -1.75 + i * 0.95, 15.4, 0.15));
  F.add(upX(sp, 0.22, 0.04), PARTITION.x - 0.11, 0, 0);
  for (const z of [Zp - 0.1, -Zp + 0.1]) F.add(box(0.95, 14.2, 0.2, 0.05), PARTITION.x + 0.5, 9, z);
  F.add(box(0.8, 0.2, 13.6, 0.05), PARTITION.x + 0.42, 16.3, 0); F.add(box(0.5, 9.5, 0.22, 0.08), PARTITION.x + 0.14, 8, 1.75); F.add(box(0.5, 9.5, 0.22, 0.08), PARTITION.x + 0.14, 8, -1.75);
  F.add(upX(rrect(new THREE.Shape(), -Zp, 2.7, Zp, 16.4, 0.5), 0.22, 0.04), -11.7, 0, 0);
  for (const z of [Zp, -Zp]) F.add(box(17.6, 0.7, 0.18, 0.05), -2.85, 16.1, z * 0.985);
  F.end();
  const R = bag(parts.fixe, mats.tige); for (const z of [6.4, -6.4]) for (const y of [2.6, 7.4, 13.2, 15.4]) R.add(cyl(0.24, 0.16, 0.06, 16), PARTITION.x + 0.18, y, z, 0, 0, -Math.PI / 2); for (const y of [5.5, 14.4]) for (const z of [5.4, 1.9, -1.9, -5.4]) R.add(cyl(0.17, 0.12, 0.05, 14), PARTITION.x + 0.16, y + 0.9, z, 0, 0, -Math.PI / 2); R.end();

  /* ── the card, lying under the mechanism: discreet, very dark green ── */
  bag(parts.carte, mats.carte, 0.3).add(box(6.3, 0.18, 13.6, 0.05), 9.8, 1.98, 0).end();
  const K = bag(parts.carte, mats.puce, 0.25); for (const [x, z, w, h, l] of [[7.7, -2.6, 0.9, 0.35, 1.7], [12.3, 2, 0.6, 0.3, 0.9], [12.4, -1.8, 0.7, 0.3, 1.1], [7.5, 2.4, 0.6, 0.4, 0.7], [12.4, 6, 0.5, 0.25, 0.6]]) K.add(box(w, h, l, 0.06), x, 2.07 + h / 2, z); for (const [x, z] of [[7.6, 0.9], [7.6, -0.4]]) K.add(cyl(0.42, 1.1, 0.08, 20), x, 2.6, z); K.end();
  const T = bag(parts.carte, mats.laiton); for (let i = 0; i < 26; i++) T.add(cyl(0.09, 0.05, 0.01, 8), 7 + hash(i, 7) * 5.7, 2.085, -6.4 + hash(i, 8) * 12.8); for (let i = 0; i < 7; i++) T.add(new THREE.BoxGeometry(0.07, 0.02, 1.6 + 2 * hash(i, 9)), 12.8 - i * 0.22, 2.08, -3.4 + hash(i, 6) * 7); T.end();

  /* ── the rod and the spring ── */
  const G = bag(parts.ressort, mats.tige); G.add(cyl(ROD.r, len(ROD.y), 0.1, 32), ROD.x, mid(ROD.y), 0).add(cyl(0.7, 0.18, 0.06, 32), ROD.x, ROD.y[1] - 0.6, 0).add(cyl(1.35, 0.24, 0.07, 40), ROD.x, 2.22, 0).end();
  const TURN = 22, spring = new Strand(SPRING.turns * TURN + 1, round(SPRING.wire, 9)); mesh(parts.ressort, spring.geo, mats.ressort).frustumCulled = false;
  function coilSpring(h) { // the wire keeps its section whatever the height; its two last turns stay closed
    const N = SPRING.turns * TURN, w = SPRING.wire, H = h - 2 * w;
    for (let i = 0; i <= N; i++) {
      const a = (i / TURN) * Math.PI * 2, t = i / N, c = Math.cos(a), s = Math.sin(a), k = Math.min(Math.max((t - 0.09) / 0.82, 0), 1), y = SPRING.y0 + w + 0.08 + (H - 0.5) * k + 0.21 * Math.min(1, t / 0.09) + 0.21 * Math.max(0, (t - 0.91) / 0.09);
      const p = ((H - 0.5) / 0.82) / (SPRING.turns * Math.PI * 2 * SPRING.r), q = 1 / Math.hypot(1, p); // slope of the wire
      spring.ring(i, ROD.x + c * SPRING.r, y, s * SPRING.r, c, 0, s, -s * p * q * -1, q, c * p * q * -1);
    }
    spring.done();
  }

  /* ── the chariot (written at chariot 1): a bright collar on the rod, a folded yoke, two toothed arms under the slots ── */
  const chariot = new THREE.Group(); parts.chariot.add(chariot);
  const cy = ARM.collar[0], ch = ARM.collar[1];
  mesh(chariot, lathe([[0.4, 0], [1.02, 0], [1.02, 0.3], [0.88, 0.42], [0.88, ch - 0.42], [1.02, ch - 0.3], [1.02, ch], [0.4, ch]], 48, { bevel: 0.07, round: 2 }), mats.chariot, ROD.x, cy, 0);
  const C = bag(chariot, mats.chariot, 0.4), yoke = new THREE.Shape();
  { const a = 4.35, b = 3.05, y0 = ARM.y - 0.2, y1 = cy + 0.1, y2 = cy + ch - 0.1; yoke.moveTo(-a, y0); yoke.lineTo(-b, y0); yoke.lineTo(-b, y1 - 0.7); yoke.quadraticCurveTo(-b, y1, -b + 0.7, y1); yoke.lineTo(b - 0.7, y1); yoke.quadraticCurveTo(b, y1, b, y1 - 0.7); yoke.lineTo(b, y0); yoke.lineTo(a, y0); yoke.lineTo(a, y2 - 0.8); yoke.quadraticCurveTo(a, y2, a - 0.8, y2); yoke.lineTo(-a + 0.8, y2); yoke.quadraticCurveTo(-a, y2, -a, y2 - 0.8); yoke.closePath(); }
  C.add(upX(yoke, 0.26, 0.05), 7.72, 0, 0); C.add(box(1.1, 0.9, 0.9, 0.1), 8.35, cy + ch / 2, 0);
  for (const z of BODY.slots) {
    C.add(box(8 - ARM.x[0], 0.2, ARM.w, 0.05), mid([ARM.x[0], 8]), ARM.y - 0.1, z);
    const sh = new THREE.Shape(); sh.moveTo(ARM.x[0], -0.5); sh.lineTo(6.6, -0.5); sh.lineTo(6.6, 0.12); for (let x = 5.6; x > ARM.x[0] + 0.5; x -= 1) { sh.lineTo(x, 0.12); sh.lineTo(x - 0.25, 0.34); sh.lineTo(x - 0.5, 0.12); } sh.lineTo(ARM.x[0], 0.12); sh.closePath();
    C.add(sheet(sh, 0.16, 0.03), 0, ARM.y - 0.02, z + ARM.w / 2 - 0.1);
  }
  C.end();

  /* ── the lever's piece (written at levier 1): the C-shaped jaw, open toward the eye, around the collar; the finger, the plate's arm, the stem, the knob ── */
  const levier = new THREE.Group(); parts.levier.add(levier); const bouton = (parts.bouton = new THREE.Group()); levier.add(bouton);
  const top = cy + ch + 0.05, L = bag(levier, mats.levier, 0.55), jaw = new THREE.Shape();
  { const w = 1.35, b = 2.05, i = 1.35, y0 = JAW.y, y1 = top + JAW.t, r = 0.4; jaw.moveTo(-w, y0); jaw.lineTo(b - r, y0); jaw.quadraticCurveTo(b, y0, b, y0 + r); jaw.lineTo(b, y1 - r); jaw.quadraticCurveTo(b, y1, b - r, y1); jaw.lineTo(-w, y1); jaw.lineTo(-w, top); jaw.lineTo(i, top); jaw.lineTo(i, y0 + JAW.t); jaw.lineTo(-w, y0 + JAW.t); jaw.closePath(); }
  L.add(upX(jaw, 2.3, 0.09), ROD.x - 1.15, 0, 0); // shape x = −z: the web is behind, at z −2
  L.add(box(3.2, 0.75, 0.5, 0.12), 11.8, KNOB.y, -1.55); L.add(box(0.5, 0.75, 1.9, 0.12), 13.25, KNOB.y, -0.85); L.add(box(1.6, 0.75, 0.5, 0.12), 13.95, KNOB.y, 0);
  L.add(box(1.5, 0.3, 4, 0.1), MAGNET.at[0], MAGNET.core + MAGNET.plate[1] + 0.2, -3.7);
  L.add(box(1.1, 0.34, 3, 0.1), CONTACT.x, JAW.y + 0.32, 2.2);
  L.end();
  mesh(levier, box(...MAGNET.plate, 0.09), mats.pole, MAGNET.at[0], MAGNET.core + MAGNET.plate[1] / 2 + 0.02, MAGNET.at[2], 0.5); mesh(levier, cyl(0.34, 0.22, 0.09, 20), mats.pole, MAGNET.at[0], MAGNET.core + MAGNET.plate[1] + 0.44, MAGNET.at[2]);
  mesh(levier, box(0.85, 0.85, 0.75, 0.16), mats.gres, CONTACT.x, JAW.y - 0.1, 3.15, 0.3);
  mesh(bouton, box(len(KNOB.x), KNOB.h, KNOB.w, 0.85, 6), mats.noir, mid(KNOB.x), KNOB.y, 0); mesh(bouton, box(0.18, 0.16, KNOB.w - 1.9, 0.07), mats.argent, KNOB.x[1] - 0.02, KNOB.y, 0);

  /* ── the electromagnet: a U of steel, a bobbin, real turns of copper ── */
  const [mx, my, mz] = MAGNET.at, hc = MAGNET.core - my, M = bag(parts.aimant, mats.acier, 0.45);
  M.add(box(3.7, 0.42, 3.1, 0.1), mx, my + 0.21, mz); M.add(box(0.4, hc, 2.6, 0.1), mx - 1.85, my + hc / 2, mz); M.end();
  mesh(parts.aimant, cyl(0.72, hc, 0.08, 40), mats.pole, mx, my + hc / 2 + 0.01, mz);
  const Bo = bag(parts.aimant, mats.noir); for (const y of [my + 0.52, MAGNET.core - 0.3]) Bo.add(cyl(MAGNET.r + 0.12, 0.16, 0.05, 48), mx, y, mz); Bo.end();
  const TURNS = 9, cw = [], c0 = my + 0.6, cH = MAGNET.core - 0.38 - c0; for (let i = 0; i <= TURNS * 8; i++) { const u = i / 8, a = (u % 1) * Math.PI; cw.push(new THREE.Vector2(MAGNET.r - 0.14 + 0.15 * Math.sin(a) ** 0.7, c0 + (cH * u) / TURNS)); }
  const coil = mesh(parts.aimant, new THREE.LatheGeometry(cw, 72), mats.cuivre, mx, 0, mz); void coil;
  const uCoil = { uOn: { value: 0 }, uT: { value: 0 } };
  mats.cuivre.onBeforeCompile = (s) => { // the current runs in the turns: long green pulses climbing the winding, slowly
    Object.assign(s.uniforms, uCoil); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vTurn;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvTurn = uv;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uOn, uT; varying vec2 vTurn;").replace("#include <emissivemap_fragment>", /* glsl */ `#include <emissivemap_fragment>
      { float w = fract(vTurn.y * ${TURNS}.0), ph = fract((floor(vTurn.y * ${TURNS}.0) + vTurn.x) / 3.0 - uT);
        float pulse = smoothstep(0.0, 0.3, ph) * (1.0 - smoothstep(0.5, 0.62, ph)), crest = smoothstep(0.05, 0.5, w) * smoothstep(0.95, 0.5, w);
        totalEmissiveRadiance += vec3(0.107, 1.0, 0.434) * uOn * (0.10 + (0.12 + 0.95 * pulse) * crest); diffuseColor.rgb *= 1.0 - 0.55 * uOn; }`);
  };
  mats.cuivre.defines = { ...mats.cuivre.defines, USE_UV: "" };

  /* ── the contacts: a black block, two blades of brass, two silver pips. The upper one BENDS from where it is held ── */
  const [z0, z1] = CONTACT.z, Lb = z0 - 0.75 - z1, zc = z0 - 0.75;
  mesh(parts.contacts, box(1.9, 3.1, 1, 0.14), mats.noir, CONTACT.x, 3.62, z0 - 0.32, 0.35);
  const Bk = bag(parts.contacts, mats.laiton, 0.4); Bk.add(box(CONTACT.w + 0.1, 0.16, 1.5, 0.05), CONTACT.x, CONTACT.y, zc + 0.1); for (const y of [3.1, 4.0]) Bk.add(box(0.7, 0.14, 0.7, 0.04), CONTACT.x - 1.2, y, z0 - 0.35); Bk.end();
  mesh(parts.contacts, cyl(0.32, 0.18, 0.06, 24), mats.argent, CONTACT.x, 5.2, z0 - 0.32); mesh(parts.contacts, box(0.44, 0.05, 0.07, 0.01), mats.noir, CONTACT.x, 5.295, z0 - 0.32);
  const NB = 26, sec = flat(CONTACT.w, 0.15), low = new Strand(NB, sec), high = new Strand(NB, sec);
  for (const s of [low, high]) { const m = mesh(parts.contacts, s.geo, mats.laiton); m.frustumCulled = false; }
  const pip = () => lathe([[0, 0], [0.4, 0], [0.4, 0.1], [0.3, 0.2], [0, 0.235]], 32, { bevel: 0.03, round: 2 });
  mesh(parts.contacts, pip(), mats.argent, CONTACT.x, CONTACT.y + 0.06, z1 + 0.55); mesh(parts.contacts, cyl(0.2, 0.1, 0.04, 16), mats.argent, CONTACT.x, CONTACT.y - 0.1, z1 + 0.55);
  const tip = new THREE.Group(); parts.contacts.add(tip); mesh(tip, pip().rotateX(Math.PI), mats.argent, 0, -0.06, 0); mesh(tip, cyl(0.2, 0.1, 0.04, 16), mats.argent, 0, 0.1, 0);
  /** `k` 0 → 1 : how far the free end has sprung up (cm at the tip); a cantilever's curve, its last 6 mm turned up */
  function bend(s, y, k, curl) {
    for (let i = 0; i < NB; i++) {
      const u = i / (NB - 1), e = Math.max(0, (u - 0.88) / 0.12), dy = (k * (3 * u * u - u * u * u)) / 2 + curl * e * e, sl = (k * (6 * u - 3 * u * u)) / 2 + (curl * 2 * e) / 0.12, q = Math.hypot(Lb, sl);
      s.ring(i, CONTACT.x, y + dy, zc - Lb * u, -1, 0, 0, 0, Lb / q, sl / q); // runs toward −z
    }
    s.done();
  }
  bend(low, CONTACT.y, 0, -0.16);

  /* ── the wires: a flat ribbon wound on its plate of mica, notched ── */
  const pitch = (len(MICA.y) - 2) / (MICA.turns - 1), uHeat = { value: 0 }, mw = len(MICA.x), xm = mid(MICA.x);
  mats.fils.onBeforeCompile = (s) => {
    s.uniforms.uHeat = uHeat; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vX;").replace("#include <begin_vertex>", `#include <begin_vertex>\nvX = (position.x - ${xm.toFixed(3)}) / ${(mw / 2).toFixed(3)};`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uHeat; varying float vX;").replace("#include <emissivemap_fragment>", /* glsl */ `#include <emissivemap_fragment>
      { float h = clamp(uHeat, 0.0, 1.2) * (1.0 - 0.42 * vX * vX); // hotter in the middle, where nothing cools it
        vec3 hue = mix(vec3(0.62, 0.016, 0.0), vec3(1.0, 0.13, 0.022), smoothstep(0.05, 0.6, h)); hue = mix(hue, vec3(1.0, 0.27, 0.06), smoothstep(0.65, 1.0, h));
        totalEmissiveRadiance += hue * (0.75 * h + 2.1 * h * h); diffuseColor.rgb *= 1.0 - 0.7 * smoothstep(0.0, 0.5, h); }`);
  };
  ["micaAV", "micaMI", "micaAR"].forEach((k, i) => {
    const z = MICA.z[i], sh = new THREE.Shape(), [x0, x1] = MICA.x, [y0, y1] = MICA.y, n = 0.22; sh.moveTo(x0, y0); sh.lineTo(x1, y0);
    for (let j = 0; j < MICA.turns; j++) { const y = y0 + 1 + j * pitch; sh.lineTo(x1, y - 0.3); sh.lineTo(x1 - n, y - 0.24); sh.lineTo(x1 - n, y + 0.24); sh.lineTo(x1, y + 0.3); }
    sh.lineTo(x1, y1); sh.lineTo(x0, y1); for (let j = MICA.turns - 1; j >= 0; j--) { const y = y0 + 1 + j * pitch; sh.lineTo(x0, y + 0.3); sh.lineTo(x0 + n, y + 0.24); sh.lineTo(x0 + n, y - 0.24); sh.lineTo(x0, y - 0.3); } sh.closePath();
    mesh(parts[k], sheet(sh, MICA.t, 0.02), mats.mica, 0, 0, z - MICA.t / 2, 0.28);
    const W = bag(parts[k], mats.fils), a = Math.atan2(pitch, mw);
    for (let j = 0; j < MICA.turns; j++) { const y = y0 + 1 + j * pitch; W.add(new THREE.BoxGeometry(mw - 2 * n + 0.06, 0.4, 0.05), xm, y, z + 0.13); if (j < MICA.turns - 1) W.add(new THREE.BoxGeometry(mw - 2 * n + 0.1, 0.4, 0.05), xm, y + pitch / 2, z - 0.13, 0, 0, a); W.add(new THREE.BoxGeometry(0.05, 0.4, 0.3), x0 + n, y, z); W.add(new THREE.BoxGeometry(0.05, 0.4, 0.3), x1 - n, y, z); }
    W.end().frustumCulled = false;
    if (i !== 1) bag(parts[k], mats.laiton, 0.3).add(box(0.9, 0.9, 0.36, 0.06), x1 - 0.2, 9.5, z).end();
  });

  /* ── the grids that pinch the bread: bent wires, flared at the top ── */
  GRIDS.z.forEach((z, i) => {
    const W = bag(parts[i < 2 ? "grillesAV" : "grillesAR"], mats.grille), out = Math.sign(z - (i < 2 ? 3.7 : -3.7)), v = (x, y, d) => new THREE.Vector3(x, y, z + out * d);
    for (let j = 0; j < 8; j++) { const x = GRIDS.x[0] + (j * len(GRIDS.x)) / 7; W.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(x, GRIDS.y[0], 0.55), v(x, GRIDS.y[0] + 0.7, 0.05), v(x, 8, 0), v(x, 12, 0), v(x, GRIDS.y[1] - 1, 0.05), v(x, GRIDS.y[1], 0.6)]), 18, 0.12, 8)); }
    for (const [y, d] of [[GRIDS.y[0], 0.7], [8.4, 0.2], [12, 0.2], [GRIDS.y[1], 0.75]]) W.add(new THREE.CylinderGeometry(0.13, 0.13, len(GRIDS.x) + 0.5, 10).rotateZ(Math.PI / 2), mid(GRIDS.x), y, z + out * d);
    W.end();
  });

  /* ── the crumb tray: a pan with a rim, a black pull, full ── */
  const Pn = bag(parts.tiroir, mats.tole, 0.45), tx = mid(TRAY.x), tl = len(TRAY.x); Pn.add(box(tl, 0.16, 13.4, 0.05), tx, TRAY.y[0] + 0.05, 0); for (const z of [6.65, -6.65]) Pn.add(box(tl, 0.85, 0.14, 0.05), tx, TRAY.y[0] + 0.42, z); Pn.add(box(0.14, 0.85, 13.4, 0.05), TRAY.x[1], TRAY.y[0] + 0.42, 0); Pn.end();
  bag(parts.tiroir, mats.noir, 0.3).add(box(1.3, 1.15, 9.5, 0.3), TRAY.x[0] - 0.9, 2.05, 0).add(box(0.3, 0.95, 13.4, 0.08), TRAY.x[0], 2, 0).end();
  const o = new THREE.Object3D(), nC = 230, crumbs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.2, 0), mats.miettes, nC), hue = new THREE.Color();
  for (let i = 0; i < nC; i++) { const heap = Math.sqrt(hash(i, 1)), a = hash(i, 2) * 6.283; o.position.set(-4.5 + Math.cos(a) * heap * 7.4, 1.72 + 0.35 * (1 - heap) * hash(i, 5), Math.sin(a) * heap * 6); o.rotation.set(a * 3, a * 7, a); const s = 0.45 + 1.25 * hash(i, 3) ** 2; o.scale.set(s * 1.3, s * 0.7, s); o.updateMatrix(); crumbs.setMatrixAt(i, o.matrix); crumbs.setColorAt(i, hue.setScalar(0.35 + 0.95 * hash(i, 4))); }
  crumbs.castShadow = crumbs.receiveShadow = true; crumbs.frustumCulled = false; parts.tiroir.add(crumbs);

  /* ── the two sleeved cables, contacts → through the frame → the wires: they stay plugged when the parts part, and carry `courant` ── */
  const uFlow = { value: 0 };
  mats.gaine.onBeforeCompile = (s) => {
    s.uniforms.uFlow = uFlow; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aU; varying float vU;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvU = aU;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uFlow; varying float vU;").replace("#include <emissivemap_fragment>", /* glsl */ `#include <emissivemap_fragment>
      { float head = uFlow * 1.3 - 0.05, d = head - vU, on = smoothstep(0.0, 0.03, d) * step(0.001, uFlow); // a head of light, a long tail
        diffuseColor.rgb *= 1.0 - 0.85 * on; totalEmissiveRadiance += vec3(1.0, 0.12, 0.025) * on * (0.55 + 2.6 * exp(-max(d, 0.0) * 9.0)); }`);
  };
  const at = (k, x, y, z) => ({ g: parts[k], x, y, z }), CABLES = [
    [at("contacts", 9.1, 4.0, 7.25), at("contacts", 8.2, 4.2, 7.1), at("carte", 7.3, 6.2, 6.5), at("fixe", 6.9, 9.3, 6.3), at("fixe", 5.3, 9.55, 6.35), at("micaAV", 4.2, 9.5, 7.1)],
    [at("contacts", 9.1, 3.1, 7.25), at("contacts", 8.2, 2.7, 6.9), at("carte", 7.05, 2.5, 4.4), at("carte", 7, 2.4, -3), at("carte", 7.2, 4.2, -6.2), at("fixe", 6.9, 9.2, -6.3), at("fixe", 5.3, 9.55, -6.35), at("micaAR", 4.2, 9.5, -7.1)],
  ].map((pts) => { const s = new Strand(72, round(0.24, 9)); mesh(group, s.geo, mats.gaine).frustumCulled = false; return { pts, s, x: new Float32Array(pts.length * 3) }; });
  function lay({ pts, s, x }) { // Catmull-Rom through points that ride their parts; the frame is carried along
    const n = pts.length, N = s.rings - 1; for (let i = 0; i < n; i++) { const p = pts[i], g = p.g, k = g.scale.x; x[i * 3] = g.position.x + p.x * k; x[i * 3 + 1] = g.position.y + p.y * k; x[i * 3 + 2] = g.position.z + p.z * k; }
    let ax = 0, ay = 1, az = 0;
    for (let i = 0; i <= N; i++) {
      const f = (i / N) * (n - 1), j = Math.min(n - 2, Math.floor(f)), u = f - j, a = Math.max(0, j - 1) * 3, b = j * 3, c = b + 3, d = Math.min(n - 1, j + 2) * 3, u2 = u * u, u3 = u2 * u;
      const wa = (-u3 + 2 * u2 - u) / 2, wb = (3 * u3 - 5 * u2 + 2) / 2, wc = (-3 * u3 + 4 * u2 + u) / 2, wd = (u3 - u2) / 2, va = (-3 * u2 + 4 * u - 1) / 2, vb = (9 * u2 - 10 * u) / 2, vc = (-9 * u2 + 8 * u + 1) / 2, vd = (3 * u2 - 2 * u) / 2;
      const px = x[a] * wa + x[b] * wb + x[c] * wc + x[d] * wd, py = x[a + 1] * wa + x[b + 1] * wb + x[c + 1] * wc + x[d + 1] * wd, pz = x[a + 2] * wa + x[b + 2] * wb + x[c + 2] * wc + x[d + 2] * wd;
      let tx = x[a] * va + x[b] * vb + x[c] * vc + x[d] * vd, ty = x[a + 1] * va + x[b + 1] * vb + x[c + 1] * vc + x[d + 1] * vd, tz = x[a + 2] * va + x[b + 2] * vb + x[c + 2] * vc + x[d + 2] * vd; let q = 1 / (Math.hypot(tx, ty, tz) || 1); tx *= q; ty *= q; tz *= q;
      const dot = ax * tx + ay * ty + az * tz; ax -= dot * tx; ay -= dot * ty; az -= dot * tz; q = 1 / (Math.hypot(ax, ay, az) || 1); ax *= q; ay *= q; az *= q;
      s.ring(i, px, py, pz, ax, ay, az, ty * az - tz * ay, tz * ax - tx * az, tx * ay - ty * ax);
    }
    s.done();
  }

  const LINES = []; group.traverse((o) => { if (o.isLineSegments2) LINES.push({ m: o.material, base: o.material.opacity }); });
  const light = new THREE.PointLight(0xff5b2e, 0, 34, 2); light.position.set(-3, 9, 5); group.add(light);
  const A = { levier: anchor(levier, KNOB.x[1], KNOB.y + 1, 0), chariot: anchor(chariot, 0, ARM.y, 3.7), ressort: anchor(parts.ressort, ROD.x, 6, 0), aimant: anchor(parts.aimant, mx, 4, mz), contacts: anchor(parts.contacts, CONTACT.x, CONTACT.y + 0.4, z1 + 0.6), fils: anchor(parts.micaAV, -3, 12, MICA.z[0]), grilles: anchor(parts.grillesAV, -8, 15, GRIDS.z[0]), tiroir: anchor(parts.tiroir, -12, 2, 4) };

  // who answers to which `hi…` : its own is lit, all the others step down a tone
  const OWN = { levier: "hiLevier", noir: "hiLevier", gres: "hiLevier", chariot: "hiChariot", cuivre: "hiAimant", acier: "hiAimant", pole: "hiAimant", ressort: "hiRessort", tige: "hiRessort", laiton: "hiContacts", argent: "hiContacts", fils: "hiFils", mica: "hiFils" };
  const TONES = Object.keys(mats).filter((k) => k !== "fils").map((k) => ({ m: mats[k], base: mats[k].color.clone(), env: mats[k].envMapIntensity, own: OWN[k] ?? null, lift: { levier: 0.09, chariot: 0.07, ressort: 0.08, laiton: 0.05, acier: 0.05 }[k] ?? 0 }));
  for (const t of TONES) if (t.lift) t.m.emissive.setHex(INK);
  const out = (g, name, e, s = 1) => { const k = explodeOf(e, name), d = COURSE[name]; g.position.set(d[0] * k, d[1] * k, d[2] * k * s); return k; };
  const GROWS = [["aimant", mx, my, mz], ["contacts", CONTACT.x, 2.2, 5], ["ressort", ROD.x, 2.2, 0]];
  let wasSpring = -1, wasBlade = -1, wasOut = -1;
  return {
    group, parts, A, light, mats,
    update(n, time = 0) {
      const e = n.explode;
      out(parts.levier, "levier", e); out(parts.chariot, "chariot", e); out(parts.ressort, "ressort", e); out(parts.aimant, "aimant", e); out(parts.contacts, "contacts", e); out(parts.carte, "carte", e);
      out(parts.micaAV, "mica", e); out(parts.micaAR, "mica", e, -1); out(parts.grillesAV, "grilles", e); out(parts.grillesAR, "grilles", e, -1); out(parts.tiroir, "tiroir", e);
      for (const w of GROWS) { const g = parts[w[0]], k = 1 + ((w[0] === "ressort" ? GROW_SPRING : GROWN) - 1) * explodeOf(e, w[0]); g.scale.setScalar(k); g.position.x -= w[1] * (k - 1); g.position.y -= w[2] * (k - 1); g.position.z -= w[3] * (k - 1); }
      levier.position.y = (1 - n.levier) * TRAVEL; chariot.position.y = (1 - n.chariot) * TRAVEL;
      const h = Math.max(2.76, JAW.y + (1 - n.levier) * TRAVEL - SPRING.y0); if (h !== wasSpring) coilSpring((wasSpring = h));
      if (n.contact !== wasBlade) {
        wasBlade = n.contact; const k = CONTACT.open * (1 - n.contact), u = (zc - z1 - 0.55) / Lb; bend(high, CONTACT.y + CONTACT.gap, k, 0.22);
        tip.position.set(CONTACT.x, CONTACT.y + CONTACT.gap + (k * (3 * u * u - u * u * u)) / 2, z1 + 0.55); tip.rotation.x = Math.atan((k * (6 * u - 3 * u * u)) / 2 / Lb);
      }
      mats.laiton.roughness = 0.36 + 0.26 * Math.min(1, e * 2); mats.argent.roughness = 0.45 + 0.2 * Math.min(1, e * 2); // out, they face the sun: no burst
      if (e !== wasOut) { wasOut = e; for (const l of LINES) l.m.opacity = l.base * (1 - 0.6 * Math.min(1, e * 1.5)); // seen from afar, light draws the parts, not lines
        lay(CABLES[0]); lay(CABLES[1]); }
      uCoil.uOn.value = n.aimant; uCoil.uT.value = (time * 0.45) % 1; uHeat.value = n.fils; uFlow.value = n.courant;
      light.intensity = 300 * n.fils * n.fils + 40 * n.fils;
      const H = Math.max(n.hiLevier, n.hiChariot, n.hiAimant, n.hiRessort, n.hiContacts, n.hiFils);
      for (const t of TONES) { const own = t.own ? n[t.own] : 0, f = 1 - 0.55 * Math.max(0, H - own); t.m.color.copy(t.base).multiplyScalar(f); t.m.envMapIntensity = t.env * f * (1 + 0.25 * own); if (t.lift) t.m.emissiveIntensity = t.lift * own; }
    },
  };
}

/** The C-shaped wall of a shell, seen from above, extruded upward; `cut`: only the back and the window's end. (second.js) */
export function wall({ x, z, y, r, w, cut = false }) {
  const s = new THREE.Shape(), [x0, x1] = x, Z = z[1];
  s.moveTo(x1, Z); s.lineTo(x0 + r, Z); s.quadraticCurveTo(x0, Z, x0, Z - r);
  if (cut) { s.lineTo(x0, 1); s.lineTo(x0 + w, 1); } else { s.lineTo(x0, -Z + r); s.quadraticCurveTo(x0, -Z, x0 + r, -Z); s.lineTo(x1, -Z); s.lineTo(x1, -Z + w); s.lineTo(x0 + r, -Z + w); s.quadraticCurveTo(x0 + w, -Z + w, x0 + w, -Z + r); }
  s.lineTo(x0 + w, Z - r); s.quadraticCurveTo(x0 + w, Z - w, x0 + r, Z - w); s.lineTo(x1, Z - w); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: y[1] - y[0], bevelEnabled: false, curveSegments: 16 }).rotateX(-Math.PI / 2).translate(0, y[0], 0); // shape y = −z
}
export function lid({ x, z, r, y, cut = false }) {
  const s = new THREE.Shape(), [x0, x1] = x, Z = z[1], b = cut ? 0.6 : -Z;
  s.moveTo(x1, b); s.lineTo(x1, Z); s.lineTo(x0 + r, Z); s.quadraticCurveTo(x0, Z, x0, Z - r); if (cut) s.lineTo(x0, b); else { s.lineTo(x0, -Z + r); s.quadraticCurveTo(x0, -Z, x0 + r, -Z); } s.closePath();
  for (const m of BODY.slots) { if (cut && m > 0) continue; const h = new THREE.Path(), [a, c] = BODY.slot.x, q = BODY.slot.w / 2; h.moveTo(a, -m - q); h.lineTo(a, -m + q); h.lineTo(c, -m + q); h.lineTo(c, -m - q); h.closePath(); s.holes.push(h); }
  return new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.35, bevelSegments: 4, curveSegments: 16 }).rotateX(-Math.PI / 2).translate(0, y, 0);
}

/* ═════════════════════════════ the shell: a plan contour lofted up a profile — flank, long soft shoulder, flat top ═════════════════════════════ */
const JOINT = 11.4, CUTZ = -0.6, TOP = 18, THICK = 0.4, OPEN = 2.15; // OPEN: half the mouth of a slot, narrower than its chamber
/** [inset, y, outward, up] from under the belly to the edge of the flat top. */
const PROFILE = (() => {
  const P = [], y0 = 2.5, y1 = 14.4, H = 2.1, V = TOP - y1, b = 0.3;
  for (let i = 0; i <= 8; i++) { const a = (-1 + i / 8) * (Math.PI / 2); P.push([b + 1.1 * (1 - Math.cos(a)), y0 + 1.1 * Math.sin(a), Math.cos(a), Math.sin(a)]); }
  for (let i = 1; i < 16; i++) { const u = i / 16, d = (-b * Math.PI * Math.sin(2 * Math.PI * u)) / (y1 - y0), q = Math.hypot(1, d); P.push([(b / 2) * (1 + Math.cos(2 * Math.PI * u)), y0 + (y1 - y0) * u, 1 / q, d / q]); }
  for (let i = 0; i <= 18; i++) { const a = (i / 18) * (Math.PI / 2), nx = Math.cos(a) / H, ny = Math.sin(a) / V, q = Math.hypot(nx, ny); P.push([b + H * (1 - Math.cos(a)), y1 + V * Math.sin(a), nx / q, ny / q]); }
  return P;
})();
const arc = (cx, cz, r, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n, c = Math.cos(a), s = Math.sin(a); return [cx + c * r, cz + s * r, c, s]; });
const CONTOUR = (() => {
  const [x0, x1] = BODY.x, Z = BODY.z[1], r = BODY.r, q = 2.6, P = Math.PI;
  const back = [...arc(x0 + r, -Z + r, r, P, 1.5 * P), [JOINT, -Z, 0, -1]];
  return { coque: [[JOINT, Z, 0, 1], ...arc(x0 + r, Z - r, r, P / 2, P), ...back], coupee: [[x0, CUTZ, -1, 0], ...back], facade: [[JOINT + 0.06, -Z, 0, -1], ...arc(x1 - q, -Z + q, q, -P / 2, 0), ...arc(x1 - q, Z - q, q, 0, P / 2), [JOINT + 0.06, Z, 0, 1]] };
})();
function soup(tris) { // [p, n] triples; each triangle turned to face its normals
  const P = new Float32Array(tris.length * 9), N = new Float32Array(tris.length * 9), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(); let k = 0;
  for (const t of tris) { a.fromArray(t[0][0]); b.fromArray(t[1][0]).sub(a); c.fromArray(t[2][0]).sub(a); n.set(0, 0, 0); for (const v of t) n.add(a.fromArray(v[1])); const l = b.cross(c).dot(n) < 0 ? [t[0], t[2], t[1]] : t; for (const v of l) { P.set(v[0], k); N.set(v[1], k); k += 3; } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(tris.length * 6), 2)); return g;
}
/** Outside, inside, and the bright section where the sheet is cut (its two ends). */
function skinOf(C, holes, corner) {
  const at = (c, p, t, s) => { const i = p[0] + t * p[2], y = p[1] - t * p[3]; return [[c[0] - c[2] * i, y, c[1] - c[3] * i], [c[2] * p[2] * s, p[3] * s, c[3] * p[2] * s]]; };
  const loft = (t, s) => { const T = []; for (let i = 0; i < C.length - 1; i++) for (let j = 0; j < PROFILE.length - 1; j++) { const a = at(C[i], PROFILE[j], t, s), b = at(C[i + 1], PROFILE[j], t, s), c = at(C[i], PROFILE[j + 1], t, s), d = at(C[i + 1], PROFILE[j + 1], t, s); T.push([a, b, c], [b, d, c]); } return T; };
  const lidAt = (t, s) => { const e = PROFILE.at(-1), S = new THREE.Shape(); C.forEach((c, i) => { const [p] = at(c, e, 0, 1); S[i ? "lineTo" : "moveTo"](p[0], -p[2]); }); if (corner) S.lineTo(corner[0], -corner[1]); S.closePath(); for (const h of holes) S.holes.push(slotPath(h, 0)); const g = new THREE.ShapeGeometry(S, 8).toNonIndexed().rotateX(-Math.PI / 2), p = g.attributes.position.array, T = []; for (let i = 0; i < p.length; i += 9) T.push([0, 3, 6].map((o) => [[p[i + o], TOP - t, p[i + o + 2]], [0, s, 0]])); return T; };
  const band = []; for (const [c, d] of [[C[0], C[1]], [C.at(-1), C.at(-2)]]) { const n = [c[0] - d[0], 0, c[1] - d[1]], q = Math.hypot(...n), N = n.map((v) => v / q); for (let j = 0; j < PROFILE.length - 1; j++) { const [a] = at(c, PROFILE[j], 0, 1), [b] = at(c, PROFILE[j], THICK, 1), [e] = at(c, PROFILE[j + 1], 0, 1), [f] = at(c, PROFILE[j + 1], THICK, 1); band.push([[a, N], [b, N], [e, N]], [[b, N], [f, N], [e, N]]); } }
  return { out: soup([...loft(0, 1), ...lidAt(0, 1)]), in: soup([...loft(THICK, -1), ...lidAt(THICK, -1)]), band: soup(band) };
}
const slotPath = (z, g, P = new THREE.Path()) => rrect(P, BODY.slot.x[0] - g, -z - OPEN - g, BODY.slot.x[1] + g, -z + OPEN + g, 0.7 + g);

export function buildGrillePain() {
  const group = new THREE.Group(), E = buildEntrailles(); group.add(E.group);
  const paint = solid(0xeae0c8, { rough: 0.34, coat: 0.9, coatRough: 0.16, env: 1 }), chrome = metal(0xcfd2d0, { rough: 0.14, metal: 0.5, env: 2 }), dedans = metal(0x8b8f8e, { rough: 0.5, env: 0.9 }), tranche = solid(0xfff8ea, { rough: 0.6 }), noir = solid(0x1c1f22, { rough: 0.35, coat: 0.6 }), creux = solid(0x050606, { rough: 0.9, env: 0.2 });
  tranche.emissive.setHex(INK); tranche.emissiveIntensity = 0.16;
  const SKINS = [paint, chrome]; for (const m of [paint, chrome, dedans, tranche, noir, creux]) m.userData.finish = false; // enamel: no machining rings
  for (const m of SKINS) m.transparent = true; // always in the same pass: the glass of one sentence must not rebuild a shader
  const coque = new THREE.Group(), coupee = new THREE.Group(), facade = new THREE.Group(), verre = new THREE.Group(), verreF = new THREE.Group(); group.add(coque, coupee, facade); coque.add(verre); facade.add(verreF);
  const veil = glass(INK, { base: 0.004, rim: 0.2, edge: 0.75, spec: 0.5, through: 0.25 }), insides = [];
  const first = (m) => { m.renderOrder = -1; return m; };
  for (const [g, name, holes, corner] of [[coque, "coque", BODY.slots, null], [coupee, "coupee", [BODY.slots[1]], [JOINT, CUTZ]], [facade, "facade", [], null]]) {
    const s = skinOf(CONTOUR[name], holes, corner); first(mesh(g, s.out, paint)); insides.push(mesh(g, s.in, dedans), mesh(g, s.band, tranche));
    if (name !== "coupee") { const v = new THREE.Mesh(s.out, veil); (name === "coque" ? verre : verreF).add(v); asShell(v, 14); }
    if (name === "facade") continue;
    // the chromed plate, its two mouths
    const S = new THREE.Shape(); rrect(S, -11.15, name === "coque" ? -6.05 : -CUTZ, 5.35, 6.05, name === "coque" ? 1 : 0.02); for (const h of holes) S.holes.push(slotPath(h, 0.12)); first(mesh(g, sheet(S, 0.24, 0.1).rotateX(-Math.PI / 2), chrome, 0, TOP - 0.02, 0));
    for (const h of holes) { const l = slotPath(h, 0.2, new THREE.Shape()); l.holes.push(slotPath(h, -0.05)); first(mesh(g, new THREE.ExtrudeGeometry(l, { depth: 1.75, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.12, bevelSegments: 4, curveSegments: 10 }).rotateX(-Math.PI / 2), chrome, 0, TOP - 1.35, 0)); }
    if (name === "coupee") insides.push(mesh(g, box(JOINT + 11.6, THICK, 0.12, 0.02), tranche, (JOINT - 11.6) / 2, TOP - THICK / 2, CUTZ + 0.03));
  }
  // the chromed bead between the shell and the lever's face
  const Z = BODY.z[1], line = PROFILE.map(([i, y]) => new THREE.Vector3(JOINT, y, Z - i)), bead = new THREE.CatmullRomCurve3([...line, ...line.toReversed().map((v) => new THREE.Vector3(JOINT, v.y, -v.z))], false, "centripetal"); first(mesh(facade, new THREE.TubeGeometry(bead, 150, 0.17, 10), chrome));
  // the slit, black, in its frame; the plinth, the feet
  const X = BODY.x[1], sy = [SLIT.y[0] - 0.7, SLIT.y[1] + 0.7]; first(mesh(facade, box(0.5, len(sy), 1.9, 0.22, 4), chrome, X - 0.1, mid(sy), 0)); mesh(facade, box(0.4, len(sy) - 0.55, 1.3, 0.18, 4), creux, X + 0.02, mid(sy), 0);
  const base = rrect(new THREE.Shape(), -12.7, -7.2, 12.7, 7.2, 2.4); mesh(group, new THREE.ExtrudeGeometry(base, { depth: 0.5, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.2, bevelSegments: 3 }).rotateX(-Math.PI / 2), noir, 0, 0.72, 0);
  const feet = bag(group, noir); for (const x of [-10, 10]) for (const z of [-5.4, 5.4]) feet.add(cyl(1.25, 0.9, 0.22, 32, 1.05), x, 0.45, z); feet.end();
  // the dorure knob: a fluted skirt, a domed cap, one black mark; its arc of time
  const knob = new THREE.Group(); knob.position.set(DIAL.at[0], DIAL.at[1], DIAL.at[2]); facade.add(knob);
  const fl = new THREE.Shape(); for (let i = 0; i < 180; i++) { const a = (i / 180) * Math.PI * 2, r = DIAL.r - 0.07 * (1 - Math.cos(a * 30)) * 0.5; fl[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } fl.closePath();
  first(mesh(knob, new THREE.ExtrudeGeometry(fl, { depth: 0.9, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.12, bevelOffset: -0.1, bevelSegments: 3 }).rotateY(Math.PI / 2), chrome, 0.35, 0, 0));
  first(mesh(knob, lathe([[0, 0], [1.42, 0], [1.42, 0.3], [1.1, 0.42], [0, 0.48]], 64, { bevel: 0.06, round: 3 }).rotateZ(-Math.PI / 2), chrome, 1.3, 0, 0)); mesh(knob, cyl(DIAL.r + 0.12, 0.7, 0.1, 64).rotateZ(-Math.PI / 2), noir, 0.05, 0, 0); mesh(knob, box(0.16, 0.95, 0.24, 0.05), noir, 1.72, 0.85, 0);
  const arcG = new THREE.RingGeometry(DIAL.r + 0.42, DIAL.r + 0.85, 64, 1, Math.PI / 2 - DIAL.a1 * DEG, (DIAL.a1 - DIAL.a0) * DEG), ring = new THREE.Mesh(arcG, new THREE.MeshBasicMaterial({ color: VEILLE, side: THREE.DoubleSide, transparent: true })); ring.rotation.y = Math.PI / 2; ring.position.set(X + 0.1, DIAL.at[1], DIAL.at[2]); facade.add(ring);
  // one soft lamp for the inside, on the lever's side: lit with `coupe` or `explode` only, never switched off (intensity)
  const lamp = new THREE.PointLight(0xfff0dc, 0, 0, 2); lamp.position.set(34, 26, 20); group.add(lamp);
  const A = { ...E.A, coque: anchor(coque, 0, 18, 0), bouton: anchor(facade, 15, DIAL.at[1], DIAL.at[2]), fente: anchor(group, -3, 18, 3.7) };
  void SIGNAL; void EXPLODE;
  return {
    group, A, lights: [E.light, lamp],
    update(p, time) {
      E.update(p, time);
      const cut = p.coupe > 0.5, k = explodeOf(p.explode, "coque"), q = explodeOf(p.explode, "facade"), x = p.xray, full = x < 0.01;
      coque.visible = !cut; coupee.visible = cut; facade.visible = !cut || p.explode > 0.02;
      coque.position.y = coupee.position.y = COURSE.coque[1] * k; facade.position.set(COURSE.facade[0] * q, COURSE.facade[1] * q, 0);
      paint.opacity = 1 - 0.9 * x; chrome.opacity = 1 - 0.7 * x; veil.uniforms.uAmount.value = x; verre.visible = verreF.visible = !full;
      for (const m of insides) m.visible = full; for (const g of [coque, facade]) for (const m of g.children) if (m.isMesh) m.castShadow = x < 0.5;
      lamp.intensity = 560 * Math.max(p.coupe, Math.min(1, p.explode * 2));
      knob.rotation.x = -(DIAL.a0 + (DIAL.a1 - DIAL.a0) * p.dore) * DEG; arcG.setDrawRange(Math.floor(64 * (1 - p.dore)) * 6, 64 * 6); ring.visible = p.arc > 0.01; ring.material.opacity = p.arc;
    },
  };
}
