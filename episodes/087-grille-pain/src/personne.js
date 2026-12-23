// DOSSIER 087 — SOMEONE, WHOLE, against the window: an adult just out of bed, 172 cm, a dressing gown (shawl collar, belt), soft trousers,
// thick socks, hair still on end. Seen in profile from behind, never close, the face in the shade. docs/087-decors.md › personne.js
//   buildPersonne() → { group, A, update(p, time) }
//     p   who     0 nobody · 1 reaches for the cutlery drawer (shut) · 2 pushes it shut (the hand follows `tiroir`)
//                 3 beside the toaster, the table knife ahead (HOOK): geste 0 held back → 1 its tip stops short of the bread
//         geste   0 the arm hangs → 1 the hand is over the drawer (who 1); the weight goes with the arm
//         tiroir, sun, room
//     A   main (the right hand) tete
// HOW IT IS MADE: the 080 child's way (080/src/enfant.js), adult measures: one skeleton of 23 bones and, around it, continuous skins —
// gown, trousers, head and neck, hands, socks — each the surface of ONE distance field, drawn once at build time in a rest posture, bent
// by the graphics card. The table knife is seen in act 1 only (who 3), as the mistake: it never touches bread nor toaster, never comes over the slot; none in the drawer. Nothing is allocated in update().
import * as THREE from "three";
import { solid, anchor } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { WHO, DRAWER, DEG } from "./plan.js";

/* ── measures (cm) — facing −z, feet at y 0 ── */
const HIP_Y = 90.5, HIP_X = 9, THIGH = 42, SHIN = 41, UPPER = 29.5, FORE = 26, SHX = 17.4, ANK = 8;
const N = 23, PEL = 0, BEL = 1, CHE = 2, NEC = 3, HEA = 4, THI = 5, SHI = 7, FOO = 9, UPP = 11, FOR = 13, HAN = 15, FA = 17, FB = 19, THU = 21; // [left, right] from 5 on
const HS = 1.62, FS = 1.6; // the hand and the foot are drawn in units of 1.6 cm
const KNUCKLE = 4.9 * HS, PHAL = 2.7 * HS, THUMB0 = [1.8 * HS, 1.4 * HS, 0.4 * HS];
const REST_CURL = [20 * DEG, 42 * DEG], THUMB_REST = new THREE.Vector3(0.5, 0.76, 0.36).normalize();

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const mix = (a, b, u) => a + (b - a) * u;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hyp = Math.hypot;
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);

/* ══ THE SKELETON: a posture (numbers) → 23 matrices ══ */
const posture = () => ({
  hips: V(0, HIP_Y, 0), yaw: 0, pelvis: 0, chest: 0, roll: 0, twist: 0, headPitch: 0, headYaw: 0, headRoll: 0, shrug: 0, protract: 0,
  ankle: [V(), V()], footQ: [new THREE.Quaternion(), new THREE.Quaternion()], knee: [V(), V()],
  wrist: [V(), V()], handQ: [new THREE.Quaternion(), new THREE.Quaternion()], elbow: [V(), V()],
  curlA: REST_CURL[0], curlB: REST_CURL[1], thumb: THUMB_REST.clone(),
});
const eul = new THREE.Euler(), e1 = V(), e2 = V(), e3 = V(), along = V(), side = V(), mid = V(), end = V(), ONE = V(1, 1, 1);
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), basis = new THREE.Matrix4();
const turn = (q, yaw, pitch, roll) => q.setFromEuler(eul.set(pitch, yaw, roll, "YXZ"));

function makeRig() {
  const M = Array.from({ length: N }, () => new THREE.Matrix4());
  const pos = Array.from({ length: N }, () => V()), rot = Array.from({ length: N }, () => new THREE.Quaternion());
  const shoulder = [V(), V()], hip = [V(), V()];
  const child = (b, parent, x, y, z) => pos[b].set(x, y, z).applyQuaternion(rot[parent]).add(pos[parent]);
  // y along the bone, z toward the side its joint points to
  const lay = (b, from, to, pole) => {
    pos[b].copy(from); e2.subVectors(to, from).normalize();
    e3.copy(pole).addScaledVector(e2, -pole.dot(e2)).normalize(); e1.crossVectors(e2, e3);
    rot[b].setFromRotationMatrix(basis.makeBasis(e1, e2, e3));
  };
  const limb = (from, target, a, b, pole, up, low) => {
    const d = clamp(along.subVectors(target, from).length(), Math.abs(a - b) + 1, a + b - 0.12);
    along.normalize();
    const f = (a * a - b * b + d * d) / (2 * d), out = Math.sqrt(Math.max(0, a * a - f * f));
    side.copy(pole).addScaledVector(along, -pole.dot(along)).normalize();
    mid.copy(from).addScaledVector(along, f).addScaledVector(side, out); end.copy(from).addScaledVector(along, d);
    lay(up, from, mid, side); lay(low, mid, end, side);
  };
  return {
    M, pos, rot, shoulder, hip,
    trunk(p) {
      pos[PEL].copy(p.hips); turn(rot[PEL], p.yaw, p.pelvis, p.roll);
      child(BEL, PEL, 0, 10, 0.3); turn(rot[BEL], p.yaw + p.twist * 0.5, (p.pelvis + p.chest) / 2, p.roll * 0.4);
      child(CHE, BEL, 0, 13, 0); turn(rot[CHE], p.yaw + p.twist, p.chest, -p.roll * 0.3);
      child(NEC, CHE, 0, 28.5, 1.4); turn(rot[NEC], p.yaw + p.twist + p.headYaw * 0.45, mix(p.chest, p.headPitch, 0.5), p.headRoll * 0.4);
      child(HEA, NEC, 0, 8, -0.6); turn(rot[HEA], p.yaw + p.headYaw, p.headPitch, p.headRoll);
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1;
        shoulder[i].set(s * (SHX - 0.2 * p.protract), 26.6 + p.shrug, 1.4 - p.protract).applyQuaternion(rot[CHE]).add(pos[CHE]);
        hip[i].set(s * HIP_X, 0, 0).applyQuaternion(rot[PEL]).add(pos[PEL]);
      }
    },
    limbs(p) {
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1;
        limb(hip[i], p.ankle[i], THIGH, SHIN, p.knee[i], THI + i, SHI + i); pos[FOO + i].copy(end); rot[FOO + i].copy(p.footQ[i]);
        limb(shoulder[i], p.wrist[i], UPPER, FORE, p.elbow[i], UPP + i, FOR + i); pos[HAN + i].copy(end); rot[HAN + i].copy(p.handQ[i]);
        child(FA + i, HAN + i, 0, KNUCKLE, 0.1); rot[FA + i].copy(rot[HAN + i]).multiply(qa.setFromAxisAngle(e1.set(1, 0, 0), p.curlA));
        child(FB + i, FA + i, 0, PHAL, 0); rot[FB + i].copy(rot[FA + i]).multiply(qa.setFromAxisAngle(e1.set(1, 0, 0), p.curlB));
        child(THU + i, HAN + i, s * THUMB0[0], THUMB0[1], THUMB0[2]);
        e1.copy(THUMB_REST); e1.x *= s; e2.copy(p.thumb); e2.x *= s;
        rot[THU + i].copy(rot[HAN + i]).multiply(qb.setFromUnitVectors(e1, e2));
      }
      for (let b = 0; b < N; b++) M[b].compose(pos[b], rot[b], ONE);
    },
  };
}
/** The hand's axes: y the way the fingers leave, x the thumb's side (right hand; the left's is −x), z out of the palm. */
function handFrame(q, i, fingers, thumb) {
  e2.copy(fingers).normalize(); e1.copy(thumb).multiplyScalar(i ? 1 : -1);
  e1.addScaledVector(e2, -e1.dot(e2)).normalize(); e3.crossVectors(e1, e2);
  return q.setFromRotationMatrix(basis.makeBasis(e1, e2, e3));
}

/* ══ THE REST POSTURE, and its joints, around which the cloth is drawn ══ */
function restRig() {
  const p = posture(), R = makeRig();
  R.trunk(p);
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1;
    const th = V(s * 0.03, -1, -0.07).normalize(), sh = V(s * 0.01, -1, 0.05).normalize();
    p.ankle[i].copy(R.hip[i]).addScaledVector(th, THIGH).addScaledVector(sh, SHIN); p.knee[i].set(s * 0.2, 0.3, -1);
    const up = V(s * 0.42, -0.86, -0.12).normalize(), fo = V(s * 0.24, -0.82, -0.46).normalize();
    p.wrist[i].copy(R.shoulder[i]).addScaledVector(up, UPPER).addScaledVector(fo, FORE);
    p.elbow[i].copy(up).multiplyScalar(UPPER).addScaledVector(V().subVectors(p.wrist[i], R.shoulder[i]), -0.53);
    handFrame(p.handQ[i], i, fo, V(0, 0.4, -1));
  }
  R.limbs(p);
  return R;
}

/* ══ NOISE, FOLDS ══ */
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const soft = (a) => a * a * a * (a * (a * 6 - 15) + 10);
function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), a = soft(x - X), b = soft(y - Y), c = soft(z - Z);
  return mix(
    mix(mix(hash(X, Y, Z), hash(X + 1, Y, Z), a), mix(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), a), b),
    mix(mix(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), a), mix(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), a), b), c);
}
/** A fold of cloth: a rounded ridge between two sharper valleys. */
const fold = (x, y, z) => { const n = noise(x, y, z) * 2 - 1; return 0.5 - 1.25 * Math.sqrt(n * n + 0.012); };

/* ══ FROM A FIELD TO A SKIN: surface nets on the blocks the surface crosses ══ */
function polygonise(f, lo, hi, h) {
  const B = 5, size = (a) => Math.ceil((hi[a] - lo[a]) / h / B) * B + 1, nx = size(0), ny = size(1), nz = size(2);
  const F = new Float32Array(nx * ny * nz).fill(99), at = (i, j, k) => i + nx * (j + ny * k), half = (B * h) / 2, reach = half * 3 + 0.8;
  const live = [];
  for (let K = 0; K < nz - 1; K += B) for (let J = 0; J < ny - 1; J += B) for (let I = 0; I < nx - 1; I += B) {
    if (Math.abs(f(lo[0] + I * h + half, lo[1] + J * h + half, lo[2] + K * h + half)) > reach) continue;
    live.push(I, J, K);
    for (let k = K; k <= K + B; k++) for (let j = J; j <= J + B; j++) for (let i = I; i <= I + B; i++) { const a = at(i, j, k); if (F[a] === 99) F[a] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h); }
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], index = [], v = new Float64Array(8);
  const cells = (visit) => { for (let b = 0; b < live.length; b += 3) for (let k = live[b + 2]; k < live[b + 2] + B; k++) for (let j = live[b + 1]; j < live[b + 1] + B; j++) for (let i = live[b]; i < live[b] + B; i++) visit(i, j, k); };
  cells((i, j, k) => {
    let m = 0;
    for (let c = 0; c < 8; c++) { v[c] = F[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]; if (v[c] < 0) m |= 1 << c; }
    if (m === 0 || m === 255) return;
    let x = 0, y = 0, z = 0, n = 0;
    for (let c = 0; c < 8; c++) for (let a = 1; a < 8; a <<= 1) {
      if (c & a) continue;
      const d = c | a; if (v[c] < 0 === v[d] < 0) continue;
      const t = v[c] / (v[c] - v[d]); x += (c & 1) + (a === 1 ? t : 0); y += ((c >> 1) & 1) + (a === 2 ? t : 0); z += (c >> 2) + (a === 4 ? t : 0); n++;
    }
    id[at(i, j, k)] = P.length / 3; P.push(lo[0] + (i + x / n) * h, lo[1] + (j + y / n) * h, lo[2] + (k + z / n) * h);
  });
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) index.push(a, c, b, a, d, c); else index.push(a, b, c, a, c, d); };
  cells((i, j, k) => {
    const o = F[at(i, j, k)] < 0;
    if (j && k && o !== F[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !o);
    if (i && k && o !== F[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !o);
    if (i && j && o !== F[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !o);
  });
  // each point brought onto the surface, its normal read in the field: the folds stay crisp
  const pos = new Float32Array(P), nor = new Float32Array(P.length), e = h * 0.45;
  for (let q = 0; q < pos.length; q += 3) {
    let x = pos[q], y = pos[q + 1], z = pos[q + 2], gx = 0, gy = 0, gz = 0, g = 1;
    for (let it = 0; it < 2; it++) {
      gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e); g = hyp(gx, gy, gz) || 1;
      if (it) break;
      const s = clamp((f(x, y, z) * 2 * e) / g, -h * 0.5, h * 0.5) / g; x -= gx * s; y -= gy * s; z -= gz * s;
    }
    pos[q] = x; pos[q + 1] = y; pos[q + 2] = z; nor[q] = gx / g; nor[q + 1] = gy / g; nor[q + 2] = gz / g;
  }
  return { pos, nor, index };
}

/** Where one skin leaves for two bones (the armpit), its weights are spread along the cloth, neighbour to neighbour: raised, the arm draws a
 *  web of folds, it no longer tears the gown open. `where(x, y, z)` 0 → 1 : how freely a point takes its neighbours' weights. */
function relaxed(all, pos, index, where, turns = 90) {
  const n = pos.length / 3, on = [], slot = new Int32Array(n).fill(-1), m = new Float32Array(n);
  for (let q = 0; q < n; q++) { m[q] = where(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]); if (m[q] > 0.01) { slot[q] = on.length; on.push(q); } }
  const near = on.map(() => new Set());
  for (let t = 0; t < index.length; t += 3) for (let a = 0; a < 3; a++) { const i = index[t + a], j = index[t + ((a + 1) % 3)]; if (slot[i] >= 0) near[slot[i]].add(j); if (slot[j] >= 0) near[slot[j]].add(i); }
  const list = near.map((s) => [...s]), next = new Float32Array(on.length * N);
  for (let it = 0; it < turns; it++) {
    for (let k = 0; k < on.length; k++) { const q = on[k], L = list[k]; for (let b = 0; b < N; b++) { let v = 0; for (const j of L) v += all[j * N + b]; next[k * N + b] = mix(all[q * N + b], v / L.length, m[q] * 0.8); } }
    for (let k = 0; k < on.length; k++) for (let b = 0; b < N; b++) all[on[k] * N + b] = next[k * N + b];
  }
}

/** `weigh(x, y, z, W)` fills W[bone] with a distance (small = its own); the skin follows the nearest, softly over `tau` cm. */
function skinned(f, lo, hi, h, weigh, tau, paint, around, relax = null) {
  const { pos, nor, index } = polygonise(f, lo, hi, h), n = pos.length / 3;
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), col = new Float32Array(n * 3), W = new Float64Array(N), c = [1, 1, 1], u = [0, 0], weave = new Float32Array(n * 2);
  const all = new Float32Array(n * N);
  for (let q = 0; q < n; q++) {
    W.fill(1e3); weigh(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2], W);
    let best = 1e3, sum = 0;
    for (let b = 0; b < N; b++) best = Math.min(best, W[b]);
    for (let b = 0; b < N; b++) sum += W[b] = Math.exp(-(W[b] - best) / tau);
    for (let b = 0; b < N; b++) all[q * N + b] = W[b] / sum;
  }
  if (relax) relaxed(all, pos, index, relax);
  for (let q = 0; q < n; q++) {
    const x = pos[q * 3], y = pos[q * 3 + 1], z = pos[q * 3 + 2];
    let sum = 0;
    for (let b = 0; b < N; b++) W[b] = all[q * N + b];
    for (let s = 0; s < 4; s++) { let m = 0; for (let b = 1; b < N; b++) if (W[b] > W[m]) m = b; si[q * 4 + s] = m; sw[q * 4 + s] = Math.max(0, W[m]); sum += sw[q * 4 + s]; W[m] = -1; }
    for (let s = 0; s < 4; s++) sw[q * 4 + s] /= sum;
    // what stands close above the skin shades it (hollows, armpits, hems)
    let ao = 1;
    for (const [d, k] of [[1.1, 0.3], [3.2, 0.17], [7, 0.07]]) ao -= k * clamp((d - around(x + nor[q * 3] * d, y + nor[q * 3 + 1] * d, z + nor[q * 3 + 2] * d)) / d, 0, 1.4);
    ao = clamp(ao, 0.3, 1); c[0] = c[1] = c[2] = 1; u.fill(0); paint(x, y, z, c, u); weave[q * 2] = u[0]; weave[q * 2 + 1] = u[1];
    for (let s = 0; s < 3; s++) col[q * 3 + s] = c[s] * ao;
   
  }
  const g = new THREE.BufferGeometry(), put = (name, a, k) => g.setAttribute(name, new THREE.BufferAttribute(a, k));
  put("position", pos, 3); put("normal", nor, 3); put("color", col, 3); put("skinIndex", si, 4); put("skinWeight", sw, 4); put("aWeave", weave, 2);
  g.setIndex(index);
  return g;
}

/** Smooth table: y → the column c. */
const table = (rows) => (y, c) => {
  let i = 0; while (i < rows.length - 2 && y > rows[i + 1][0]) i++;
  const a = rows[Math.max(0, i - 1)][c], b = rows[i][c], d = rows[i + 1][c], e = rows[Math.min(rows.length - 1, i + 2)][c], t = clamp((y - rows[i][0]) / (rows[i + 1][0] - rows[i][0]));
  return b + 0.5 * t * (d - a + t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a)));
};


/* ══ THE CLOTH, THE SKIN ══ */
function sculpt(R) {
  const seg = (a, b) => { const d = V().subVectors(b, a), L = d.length(); return { a: a.clone(), b: b.clone(), d: d.divideScalar(L), L }; };
  let T = 0; // where along the last segment read
  const far = (s, x, y, z) => { const px = x - s.a.x, py = y - s.a.y, pz = z - s.a.z, t = (px * s.d.x + py * s.d.y + pz * s.d.z) / s.L; T = t; const k = clamp(t) * s.L; return hyp(px - s.d.x * k, py - s.d.y * k, pz - s.d.z * k); };
  const L = [0, 1].map((i) => ({
    s: i ? 1 : -1, up: seg(R.shoulder[i], R.pos[FOR + i]), fo: seg(R.pos[FOR + i], R.pos[HAN + i]), th: seg(R.hip[i], R.pos[SHI + i]), sh: seg(R.pos[SHI + i], R.pos[FOO + i]),
    hand: R.M[HAN + i].clone().invert(), foot: R.M[FOO + i].clone().invert(),
  }));
  const q = V(), gauss = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
  const cone = (X, Y, Z, ax, ay, az, bx, by, bz, r0, r1) => { const dx = bx - ax, dy = by - ay, dz = bz - az, t = clamp(((X - ax) * dx + (Y - ay) * dy + (Z - az) * dz) / (dx * dx + dy * dy + dz * dz)); return hyp(X - ax - dx * t, Y - ay - dy * t, Z - az - dz * t) - mix(r0, r1, t); };

  // — the gown: shoulders, back, belted waist, a skirt that falls in long folds to the knee, wide sleeves, a shawl collar
  const TR = table([[38, 21.4, 17.4, 0.6], [44, 21.2, 17.2, 0.7], [60, 20.6, 16.6, 1.1], [76, 19.6, 15.9, 1.8], [88, 18.6, 15.2, 2.4], [97, 16.6, 13, 1.6], [104, 14.9, 11.5, 0.6], [111, 15.6, 12, 0.2], [121, 17, 12.8, 0.6], [131, 16.8, 11.8, 1.6], [138, 14.4, 9.8, 2.3], [143, 9.4, 8, 2.2], [147, 7.5, 7.1, 1.6], [152, 7.2, 7, 1.2], [156, 7.2, 7, 1.2]]);
  const HEM = 47, BELT = 104;
  let sleeve = 0, onArm = 0, band = 0, tie = 9;
  function top(x, y, z) {
    const yy = clamp(y, 40, 155), rx = TR(yy, 1), rz = TR(yy, 2), cz = TR(yy, 3), Z = z - cz, ax = Math.abs(x);
    let body = (Math.pow(Math.pow(ax / rx, 2.35) + Math.pow(Math.abs(Z) / rz, 2.35), 1 / 2.35) - 1) * Math.min(rx, rz);
    const l = L[x > 0 ? 1 : 0], a = far(l.up, x, y, z), t1 = clamp(T, -0.2, 1), b = far(l.fo, x, y, z), t2 = T;
    const d1 = a - mix(6.3, 5.7, t1), d2 = b - mix(5.6, 6.5, clamp(t2)) - 0.55 * ss(0.68, 0.7, t2);
    sleeve = mix(t1 * UPPER, UPPER + t2 * FORE, clamp(0.5 + (d1 - d2) / 4));
    let arm = smin(d1, d2, 3.4);
    arm = smax(arm, (t2 - 1) * FORE + 1.2, 0.8);
    onArm = body - arm + 0.8;
    band = 0; tie = 9;
    if (body > 9 && arm > 9) return Math.min(body, arm);
    // the sleeve breaks at the elbow; the back pulls from the shoulder blades to the belt
    arm -= fold(sleeve * 0.2 + (x * l.s * 0.1 + z * 0.14) * 1.1, x * 0.07 + (x > 0 ? 7 : 0), y * 0.07) * (0.7 + 1.3 * gauss(sleeve, 29, 9) + 0.6 * gauss(sleeve, 10, 7)) * (1 - ss(46, 47.5, sleeve));
    const h = hyp(x, Z) || 1, cx = x / h, sz = Z / h, skirt = 1 - ss(66, 100, y);
    body -= fold(cx * 2.6 + 5, sz * 2.6, y * 0.012 + 2) * (0.35 + 2.3 * skirt) * (1 - ss(99, 103, y)); // the skirt: long falling folds
    body -= fold(cx * 2.1 + 1, sz * 2.1 + y * 0.03, y * 0.05) * 1.25 * ss(105, 109, y) * (1 - ss(118, 136, y)); // blousing above the belt
    body -= fold(x * 0.05 + y * 0.03, y * 0.09 - ax * 0.05, z * 0.05 + 9) * 0.5 * ss(108, 114, y) * (1 - ss(136, 142, y));
    body -= 1.5 * gauss(y, 111.5, 4.2); // the cloth falls over its belt
    // the belt, its knot in front, its two ends
    const bd = ss(100.6, 101.2, y) * (1 - ss(106.4, 107, y)); body = mix(body, (Math.pow(Math.pow(ax / 15.4, 2.3) + Math.pow(Math.abs(z - 0.6) / 12, 2.3), 1 / 2.3) - 1) * 12 - 0.5, bd * 0.92);
    // the shawl collar: round the neck, down both sides of the V to the belt; the V is cut in, a T-shirt behind it
    const f = z < cz ? 1 : 0, v = ax - mix(0.6, 9.4, clamp((y - 107) / 38)), inV = f * ss(107, 111, y);
    const strip = Math.max(inV * ss(-0.5, 0.2, v) * (1 - ss(5, 5.7, v)), ss(140.6, 141.4, y + (f ? 0 : 1.5)));
    body -= 1.15 * strip * (onArm > 0 ? 0 : 1); body += 1.2 * inV * (1 - ss(-0.7, 0, v));
    let d = smin(body, arm, 6.5);
    const fr = cz - rz - 0.9;
    let t = hyp((x - 3) / 1.25, y - BELT, z - fr) - 2.1; t = Math.min(t, cone(x, y, z, 3, BELT, fr, 6.5, 80, fr - 2.2, 1.3, 1.6), cone(x, y, z, 3, BELT, fr, 0.5, 84, fr - 2.4, 1.3, 1.6));
    tie = Math.min(t, bd > 0.5 && onArm < 0 ? 0 : 9); d = smin(d, t, 0.7);
    d = smax(d, HEM + 1.2 * noise(x * 0.12, 0, z * 0.12) - y, 1); d = smax(d, y - 147 - 0.42 * (z - 1.5), 0.9);
    band = strip > 0.5 && onArm < 0 ? 1 : onArm > 0 && t2 > 0.69 ? 1 : 0;
    return d;
  }
  // — the trousers: loose, a break on the foot
  let leg = 0;
  function pants(x, y, z) {
    const l = L[x > 0 ? 1 : 0], a = far(l.th, x, y, z), t1 = clamp(T), b = far(l.sh, x, y, z), t2 = T;
    const d1 = a - 7.6, d2 = b - mix(7.6, 7.4, clamp(t2));
    leg = mix(t1 * THIGH, THIGH + t2 * SHIN, clamp(0.5 + (d1 - d2) / 5));
    let d = smin(d1, d2, 4);
    if (d > 7) return d;
    d -= fold(leg * 0.13 + x * l.s * 0.07 + z * 0.06, x * 0.07 + (x > 0 ? 11 : 0), z * 0.07) * (0.5 + 1.0 * gauss(leg, 42, 10) + 1.7 * ss(62, 78, leg));
    d -= fold(x * 0.16, z * 0.16, y * 0.02 + 3) * 0.7;
    d = smax(d, y - 64, 2);
    return smax(d, (t2 - 1) * SHIN - 1.8 + 0.12 * z, 0.7);
  }
  // — the socks (thick, ribbed)
  function sock(x, y, z) {
    const l = L[x > 0 ? 1 : 0]; q.set(x, y, z).applyMatrix4(l.foot).multiplyScalar(1 / FS); const X = q.x * l.s, Y = q.y, Z = q.z;
    let d = hyp(X, Y + 2.5, Z - 1.9) - 2.4;
    d = smin(d, cone(X, Y, Z, 0, -1.2, 0.4, -0.9, -3.3, -8.6, 2.4, 1.7), 1.6); d = smin(d, cone(X, Y, Z, 0.3, -2.4, 0.5, 1.3, -3.7, -7.4, 2.2, 1.5), 1.4);
    d = smin(d, hyp((X + 1.2) / 1.3, Y + 3.6, (Z + 9.6) / 1.35) - 1.3, 1.1); d = smin(d, hyp((X - 0.8) / 1.6, Y + 3.8, (Z + 9.0) / 1.2) - 1.1, 1.1);
    const a = far(l.sh, x, y, z) / FS, t = T; d = smin(d, a - 2.6, 1.8);
    if (d < 3) d -= 0.18 * fold(Y * 0.55 + X * 0.1, X * 0.12, Z * 0.16 + 5) * ss(-3.5, 0, Y);
    d = smax(d, -5 - Y, 0.6);
    return smax(d * FS, (1 - t) * SHIN - 14, 0.6);
  }
  // — head and neck: skull, brow, cheekbones, nose, jaw, chin
  const el = (x, y, z, a, b, c) => (hyp(x / a, y / b, z / c) - 1) * Math.min(a, b, c);
  function head(x, y, z) {
    const X = Math.abs(x);
    let d = el(x, y - 161.6, z - 0.6, 7.5, 9.4, 9.6);
    d = smin(d, el(x, y - 156, z + 3.4, 6.1, 8, 6.2), 2.4); // the face
    d = smin(d, el(X - 3.6, y - 156.6, z + 6.0, 2.3, 1.9, 2.4), 2); //  the cheekbones
    d = smin(d, el(X - 2.4, y - 161, z + 8.3, 2.9, 1, 1.2), 1.4); //   the brow
    d = smin(d, cone(X, y, z, 5.4, 154.6, 0, 1.9, 150, -7.4, 1.9, 1.6), 2.4); // the jaw
    d = smin(d, el(x, y - 149.9, z + 8, 1.9, 1.6, 1.5), 1.6); //      the chin
    d = smax(d, -(el(X - 3.1, y - 158.9, z + 10.6, 1.9, 1.3, 1.9)), 1.2); // the eyes' hollows
    d = smin(d, cone(x, y, z, 0, 160.2, -8.9, 0, 155.6, -11.3, 0.75, 1.05), 1.0); d = smin(d, el(X - 1.1, y - 155, z + 9.8, 0.95, 0.75, 1.1), 0.7); // the nose
    d = smin(d, el(x, y - 153, z + 9.1, 2.2, 0.55, 0.9), 0.5); d = smin(d, el(x, y - 151.9, z + 8.9, 1.8, 0.6, 0.9), 0.5); //                         the lips
    const t = clamp((y - 138) / 18); d = smin(d, hyp(x * 1.04, z - mix(3.4, 1.4, t)) - mix(6.4, 5.4, t) + Math.max(0, y - 156), 2);
    d = smin(d, hyp(x, y - 146.4, z + 3.6) - 1.0, 1.6);
    const ex = X - 7.6 - (z - 0.6) * 0.3, ey = y - 157.6, ez = z - 1.0 - ey * 0.2;
    let ear = el(ex, ey, ez, 0.8, 3.3, 2); ear = smax(ear, -el(ex - 0.8, ey - 0.4, ez + 0.25, 0.8, 2.1, 1.15), 0.35); ear = smin(ear, hyp(ex + 0.2, ey + 2.8, ez + 0.6) - 0.65, 0.5);
    return Math.max(smin(d, ear, 0.4), 139 - y);
  }
  // — the hands
  const FX = [1.8, 0.62, -0.56, -1.64], FR = [0.55, 0.57, 0.54, 0.48], FL = [2.5, 2.9, 2.6, 2.0], KN = KNUCKLE / HS, PH = PHAL / HS, T0 = THUMB0.map((v) => v / HS);
  const ca = Math.cos(REST_CURL[0]), sa = Math.sin(REST_CURL[0]), cb = Math.cos(REST_CURL[0] + REST_CURL[1]), sb = Math.sin(REST_CURL[0] + REST_CURL[1]);
  const rod = (X, Y, Z, ax, ay, az, dx, dy, dz, len, r0, r1) => { const t = clamp(((X - ax) * dx + (Y - ay) * dy + (Z - az) * dz) / len); return hyp(X - ax - dx * t * len, Y - ay - dy * t * len, Z - az - dz * t * len) - mix(r0, r1, t); };
  const thumbRod = (X, Y, Z) => rod(X, Y, Z, T0[0], T0[1], T0[2], THUMB_REST.x, THUMB_REST.y, THUMB_REST.z, 3.9, 0.74, 0.5);
  function hand(x, y, z) {
    const l = L[x > 0 ? 1 : 0]; q.set(x, y, z).applyMatrix4(l.hand).multiplyScalar(1 / HS); const X = q.x * l.s, Y = q.y, Z = q.z;
    let d = hyp(Math.max(Math.abs(X - 0.08) - 1.75, 0), Math.max(Math.abs(Y - 2.8) - 1.9, 0), Math.max(Math.abs(Z - 0.05) - 0.1, 0)) - 0.78, f = 9;
    for (let i = 0; i < 4; i++) {
      const y0 = KN - (i === 3 ? 0.4 : 0);
      f = smin(f, smin(rod(X, Y, Z, FX[i], y0, 0.1, 0, ca, sa, PH, FR[i] + 0.05, FR[i]), rod(X, Y, Z, FX[i], y0 + ca * PH, 0.1 + sa * PH, 0, cb, sb, FL[i], FR[i], FR[i] * 0.8), 0.22), 0.1);
    }
    d = smin(d, f, 0.6); d = smin(d, hyp((X - 1.4) / 1.1, (Y - 2) / 1.6, Z - 0.5) - 0.78, 0.7); d = smin(d, thumbRod(X, Y, Z), 0.5);
    return Math.max(smin(d, rod(X, Y, Z, 0, -5, 0, 0, 1, 0, 6.5, 1.7, 1.55), 0.9), -4 - Y) * HS;
  }

  /* whose bone: distances */
  const spine = (y, W, d) => { const pe = 1 - ss(94, 108, y), ch = ss(106, 124, y), g = (w) => d - Math.log(Math.max(w, 1e-4)) * 3; W[PEL] = g(pe); W[BEL] = g(1 - pe - ch); W[CHE] = g(ch); };
  const sheet = (x, y, z) => hyp(Math.max(Math.abs(x) - 8.5, 0), y - clamp(y, 40, 134), z - 0.8) - 9.5;
  const wTop = (x, y, z, W) => {
    const i = x > 0 ? 1 : 0; spine(y, W, sheet(x, y, z));
    W[UPP + i] = far(L[i].up, x, y, z) - 6.2; W[FOR + i] = far(L[i].fo, x, y, z) - 5.6;
    // the skirt goes with the thighs, in front above all: a knee pushes the cloth, it never comes through it
    const free = mix(mix(-4.5, 1.5, ss(-6, 8, z)), 6, ss(54, 92, y)); for (let j = 0; j < 2; j++) W[THI + j] = W[PEL] + free + 0.22 * Math.max(0, (j ? -x : x) + 3);
  };
  const wPants = (x, y, z, W) => { for (let i = 0; i < 2; i++) { W[THI + i] = far(L[i].th, x, y, z) - 8; W[SHI + i] = far(L[i].sh, x, y, z) - 7; } };
  const wSock = (x, y, z, W) => { const i = x > 0 ? 1 : 0; far(L[i].sh, x, y, z); const k = (T - 1) * SHIN; W[SHI + i] = Math.max(0, k + 1); W[FOO + i] = Math.max(0, -k + 0.4); };
  const wHead = (x, y, z, W) => { const Y = y + 0.25 * z; W[CHE] = Math.max(0, Y - 141) * 1.2; W[NEC] = Math.abs(Y - 146.4) * 0.7; W[HEA] = Math.max(0, 152 - Y); };
  const wHand = (x, y, z, W) => {
    const i = x > 0 ? 1 : 0, l = L[i]; q.set(x, y, z).applyMatrix4(l.hand).multiplyScalar(1 / HS); const X = q.x * l.s, Y = q.y, Z = q.z;
    W[FOR + i] = Math.max(0, Y + 0.3); W[HAN + i] = Math.max(0, Y > KN ? (Y - KN) * 1.5 : -Y - 0.3);
    if (Y > KN - 1.1) { W[FA + i] = Math.max(0, rod(0, Y, Z, 0, KN, 0.1, 0, ca, sa, PH, 0.6, 0.6)); W[FB + i] = Math.max(0, rod(0, Y, Z, 0, KN + ca * PH, 0.1 + sa * PH, 0, cb, sb, 2.9, 0.6, 0.6)); }
    const th = thumbRod(X, Y, Z), t = (X - T0[0]) * THUMB_REST.x + (Y - T0[1]) * THUMB_REST.y + (Z - T0[2]) * THUMB_REST.z;
    if (th < 0.45 && t > 0) { W[THU + i] = Math.max(0, th) + Math.max(0, 0.9 - t); W[HAN + i] += Math.min(3, t * 0.9); W[FA + i] += 6; W[FB + i] += 6; }
  };

  /* paint: a tone per piece (collar, cuffs and belt a shade darker), the skin a little redder where it is thin */
  const pTop = (x, y, z, c, u) => { top(x, y, z); const k = tie < 0.45 ? 0.5 : band ? 0.7 : 1; c[0] = k; c[1] = k * (k < 1 ? 1.01 : 1); c[2] = k * (k < 1 ? 1.03 : 1);
    if (onArm > 0) { const l = L[x > 0 ? 1 : 0], g = sleeve < UPPER ? l.up : l.fo; q.set(x - g.a.x, y - g.a.y, z - g.a.z); q.addScaledVector(g.d, -q.dot(g.d)); u[0] = Math.atan2(q.x * l.s, -q.z) * 6.2; } else u[0] = Math.atan2(x, z - 1) * 18;
    u[1] = band || tie < 0.45 || y > 140 ? 0 : 1; };
  const pPants = (x, y, z, c, u) => { pants(x, y, z); u[0] = 0; u[1] = 0; };
  const pSock = () => {};
  const pHead = (x, y, z, c) => {
    const X = Math.abs(x), r = Math.exp(-((hyp(X - 4.6, y - 155.4, z + 6.4) / 2.8) ** 2)) + 0.7 * ss(7.4, 8.4, X) + 0.6 * gauss(hyp(x, y - 152.4, z + 9.6), 0, 1.7);
    const brow = z < -5 ? gauss(y, 161.3 - 0.12 * (X - 3) ** 2, 0.55) * ss(0.9, 1.5, X) * (1 - ss(4.6, 5.6, X)) : 0, beard = 0.22 * ss(155.5, 152, y) * ss(144.5, 148.5, y) * (z < 1 ? 1 : 0);
    const k = (1 - 0.68 * brow) * (1 - beard); c[0] = k; c[1] = k * (1 - 0.13 * r); c[2] = k * (1 - 0.15 * r);
  };
  const pHand = (x, y, z, c) => { const l = L[x > 0 ? 1 : 0]; q.set(x, y, z).applyMatrix4(l.hand).multiplyScalar(1 / HS); const r = ss(4, 5, q.y) * 0.6 + 0.3 * ss(7, 9, q.y); c[1] = 1 - 0.09 * r; c[2] = 1 - 0.11 * r; };

  const all = (x, y, z) => Math.min(top(x, y, z), pants(x, y, z));
  const room = (pts, m) => { const b = new THREE.Box3().setFromPoints(pts).expandByScalar(m); return [b.min.toArray(), b.max.toArray()]; };
  const parts = {
    top: skinned(top, ...room([V(-22, 47, 18), V(22, 147, -19), ...L.flatMap((l) => [l.up.a, l.up.b, l.fo.b])], 9), 0.8, wTop, 2.6, pTop, all, (x, y, z) => 1 - ss(8, 15, hyp(Math.abs(x) - 16.5, (y - 121) * 0.75, z - 1.5))),
    pants: skinned(pants, ...room(L.flatMap((l) => [l.th.a, l.th.b, l.sh.b]), 13), 0.9, wPants, 3, pPants, all),
    head: skinned(head, [-11, 138, -15], [11, 173, 13], 0.44, wHead, 1.8, pHead, head),
  };
  for (let i = 0; i < 2; i++) {
    const c = L[i].fo.b, a = R.pos[FOO + i], only = (f) => (x, y, z) => ((x > 0 ? 1 : 0) === i ? f(x, y, z) : 9);
    parts[`hand${i}`] = skinned(only(hand), [c.x - 14, c.y - 20, c.z - 14], [c.x + 14, c.y + 8, c.z + 10], 0.3, wHand, 0.5, pHand, only(hand));
    parts[`sock${i}`] = skinned(only(sock), [a.x - 8, a.y - 9, a.z - 21], [a.x + 8, a.y + 17, a.z + 11], 0.6, wSock, 1.6, pSock, only(sock));
  }
  return parts;
}

/** Short hair, straight out of bed (drawn on the 080 child's skull, then brought onto this one): a cap on the skull, and locks that leave the whorl of the crown, follow the skull and lift at their tips.
 *  In the head's rest frame. Rigid: it follows the head. */
function hair() {
  const C = V(0, 98.7, 0.3), S = V(7.45, 8.9, 8.95), crown = V(0.16, 0.8, 0.62).normalize(), R = rng(8701);
  // the lowest hair, by the angle round the head (0 the nape, 1 the forehead)
  const line = (a) => (a < 0.3 ? mix(91.4, 92.4, ss(0.1, 0.3, a)) : a < 0.44 ? mix(92.4, 98.4, ss(0.3, 0.42, a)) : a < 0.62 ? mix(98.4, 95.6, ss(0.45, 0.55, a)) : mix(95.6, 102.6, ss(0.62, 0.8, a)));
  const limit = (x, z) => line(Math.abs(Math.atan2(x, z)) / Math.PI);
  const cap = (x, y, z) => smax((hyp((x - C.x) / (S.x + 0.4), (y - C.y) / (S.y + 0.5), (z - C.z) / (S.z + 0.4)) - 1) * 8, limit(x, z) + 0.15 - y, 0.6);
  const base = polygonise(cap, [-10, 88, -11], [10, 110, 12], 0.42);
  const pos = [...base.pos], nor = [...base.nor], col = [], idx = [...base.index];
  const tint = (k, w) => col.push(k * (1 + 0.12 * w), k, k * (1 - 0.12 * w));
  for (let i = 0; i < pos.length; i += 3) { e1.set((pos[i] - C.x) / S.x, (pos[i + 1] - C.y) / S.y, (pos[i + 2] - C.z) / S.z).normalize(); tint(0.85 - 0.55 * ss(0.8, 0.96, e1.dot(crown)), 0); e1.y = Math.max(e1.y, -0.1); e1.normalize(); nor[i] = e1.x; nor[i + 1] = e1.y; nor[i + 2] = e1.z; /* the nape turns to the light: no dark lip */ }
  const p = V(), n = V(), f = V(), b = V(), g = V(), t = V();
  const onto = (v, lift) => { v.multiplyScalar(1 / hyp(v.x / S.x, v.y / S.y, v.z / S.z)); n.set(v.x / (S.x * S.x), v.y / (S.y * S.y), v.z / (S.z * S.z)).normalize(); v.addScaledVector(n, lift); };
  const STEPS = 9, SECT = [[-1, 0], [-0.62, 0.62], [0, 1], [0.62, 0.62], [1, 0]], COUNT = 1500;
  for (let i = 0; i < COUNT; i++) {
    const y = 1 - ((i + 0.5) / COUNT) * 1.75, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y));
    p.set(r * Math.cos(a) * S.x, y * S.y, r * Math.sin(a) * S.z); // the root, round the head's centre
    const front = ss(2, 7, -p.z), low = ss(3, -5, p.y), len = mix(5, 7.4, R()) * mix(1, 0.5, low), w = mix(0.3, 0.8, R()) * mix(1, 0.75, low), up = mix(0.45, 0.95, R()) * mix(1, 0.2, low), flick = (R() < 0.4 ? mix(0.9, 3.2, R()) : mix(0.05, 0.6, R())) * mix(1, 0.25, low);
    const swirl = mix(0.1, 1.0, R()), shade = mix(0.84, 1.2, R()), warm = R(), wob = R() * 6.28, base0 = pos.length / 3;
    if (p.y + C.y < limit(p.x, p.z) + 0.3) continue;
    onto(p, up);
    for (let s = 0; s <= STEPS; s++) {
      const u = s / STEPS;
      // away from the whorl, turning round it, then down (and forward on the brow)
      g.copy(p).normalize(); t.crossVectors(crown, g);
      f.copy(g).sub(crown).normalize().addScaledVector(t, swirl * 1.3); f.x += Math.sin(wob + u * 3) * 0.3; f.y -= 0.75 + 0.4 * ss(2, -4, p.y); f.z -= 0.5 * front;
      onto(p, up + flick * u * u * u); f.addScaledVector(n, -f.dot(n)).normalize();
      const left = clamp((p.y + C.y - limit(p.x, p.z) + 0.5 + 1.1 * warm) / 1.5); // it thins out toward the hairline
      b.crossVectors(f, n);
      const wide = w * Math.pow(clamp(1.04 - u), 0.55) * (0.55 + 0.45 * ss(0, 0.2, u)) * Math.max(0.02, left), thick = 0.42 * wide + 0.05;
      for (const [sx, sy] of SECT) {
        const o = sy * thick - 0.25;
        pos.push(p.x + C.x + b.x * sx * wide + n.x * o, p.y + C.y + b.y * sx * wide + n.y * o, p.z + C.z + b.z * sx * wide + n.z * o);
        g.copy(n).addScaledVector(b, sx * 0.65).normalize(); nor.push(g.x, g.y, g.z); tint(shade * mix(0.78, 1.1, ss(0, 0.6, u)) * mix(1, 0.72, low) * (0.8 + 0.2 * sy), warm - 0.3);
      }
      if (s) for (let k = 0; k < 4; k++) { const A = base0 + (s - 1) * 5 + k, D = A + 5; idx.push(A, D, A + 1, A + 1, D, D + 1); }
      p.addScaledVector(f, (len / STEPS) * ss(0, 0.35, left));
    }
  }
  for (let i = 0; i < pos.length; i += 3) { pos[i] *= 1.045; pos[i + 1] = 161.7 + (pos[i + 1] - C.y) * 1.085; pos[i + 2] = 0.7 + (pos[i + 2] - C.z) * 1.1; }
  const geo = new THREE.BufferGeometry(), put = (name, arr) => geo.setAttribute(name, new THREE.Float32BufferAttribute(arr, 3));
  put("position", pos); put("normal", nor); put("color", col); geo.setIndex(idx);
  return geo;
}


/** Cloth: vertex colours (hollows, collar, belt), a woven grain, small creases, and THE SUN'S EDGE: the window stands behind, on the left
 *  (−x): the nap of the cloth lights up where the surface turns away from us toward it. It is the sun's, it goes with `sun` and `room`. */
function sunMat(name, color, { rough = 0.92, sheen = 0.35, edge = 1, crease = 0.8, double = false } = {}, uSun) {
  const m = solid(color, { rough, metal: 0, coat: 0.0001, env: 0.5, double });
  m.clearcoat = 0; m.sheen = sheen; m.sheenRoughness = 0.55; m.sheenColor.set(0xfff0dc); m.vertexColors = true; m.userData.finish = false;
  m.onBeforeCompile = (s) => {
    s.uniforms.uSunE = uSun;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aWeave; varying vec2 vWeave; varying vec3 vRest;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest = position; vWeave = aWeave;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec2 vWeave; varying vec3 vRest; uniform float uSunE;
      float h3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
      float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float crease(vec3 p) { float a = n3(vec3(p.x * 0.16, p.y * 0.3, p.z * 0.16) + 7.0) * 2.0 - 1.0, b = n3(p * vec3(0.5, 0.7, 0.5)) - 0.5; return 0.5 * (1.0 - sqrt(a * a + 0.01)) + 0.18 * b; }`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n  diffuseColor.rgb *= 0.94 + 0.12 * n3(vRest * vec3(2.6, 3.4, 2.6));
  { float w = max(fwidth(vWeave.x), 1e-4), k = abs(fract(vWeave.x / 5.2) - 0.5) * 5.2; float l = (1.0 - smoothstep(0.42 - w, 0.42 + w, k)) * step(0.5, vWeave.y) * (1.0 - smoothstep(0.5, 1.6, w)); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.42, 0.47, 0.53), l); }`)
      .replace("#include <normal_fragment_maps>", crease ? `#include <normal_fragment_maps>
      { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); float h = crease(vRest), hx = dFdx(h), hy = dFdy(h);
        vec3 r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1); det = abs(det) < 1e-7 ? 1e-7 : det;
        normal = normalize(abs(det) * normal - ${crease.toFixed(2)} * sign(det) * (hx * r1 + hy * r2)); }` : "#include <normal_fragment_maps>")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      { vec3 W = normalize((viewMatrix * vec4(-0.86, 0.42, 0.28, 0.0)).xyz); float nv = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
        float e = pow(1.0 - nv, 2.2) * smoothstep(-0.25, 0.7, dot(normal, W)); totalEmissiveRadiance += vec3(1.0, 0.8, 0.54) * e * uSunE * ${edge.toFixed(2)} * (0.35 + 0.65 * diffuseColor.rgb); }`);
  };
  m.customProgramCacheKey = () => `personne-${name}`;
  return m;
}

/* ══ HOW IT STANDS: hips x y z · yaw · pelvis, chest (degrees, − = leaning forward) · twist · head pitch, yaw, roll ══ */
const POSE = {
  still: [1.2, 90.7, 0.5, 12, 1.5, 1, 0, -10, -8, 1], //   just up, the weight on one leg, looking down at the worktop
  reach: [-0.6, 90.1, -3.4, 17, -3, -7, 5, -19, -12, 3], // the weight has gone with the arm
  open: [0.5, 90.2, 13.5, 11, -1, -5, 3, -22, -4, 2], //      the drawer is out, one step back
  push: [-0.4, 89, 6.5, 15, -7, -17, 6, -20, -2, 3], //   leaning on it
  arme: [0, 89, -1, 4, -5, -13, -4, -22, -6, 0], //       the knife in hand, held back from the smoke
  vers: [0.4, 88.5, -4, 4, -9, -23, 2, -30, -4, -2], //    leaning toward the toaster, the knife ahead
};
const FEET = { 1: [[-9.5, 2.5, 10], [10.5, -4, -8]], 2: [[-9, 21, 10], [10, 6, -7]], 3: [[-10, -3, 10], [10, 5, -10]] }; // ankle x, z, yaw (degrees)

/** Every slow movement comes back to its start at the end of the film: the last frame is the first one. */
const DUR = (typeof window !== "undefined" && window.__EPISODE?.duration) || 62;
const cyc = (rate) => (Math.round((rate * DUR) / (2 * Math.PI)) * 2 * Math.PI) / DUR;
const BREATH = cyc(1.55), SWAY = cyc(0.85), NOD = cyc(0.62), FING = cyc(1.9), TREM = cyc(17), TREM2 = cyc(26);

/** THE TABLE KNIFE (the hook only): an ordinary one, all steel, round-ended. Drawn along +y, its grip at the origin, its tip at GRIP.tip. */
const GRIP = { x: 0.56, y: 0.83, tip: 16.5, at: V(0.2, 6.2, 2.3), m: new THREE.Matrix4() };
{ const k = V(GRIP.x, GRIP.y, 0).normalize(), z = V(0, 0, 1); GRIP.m.makeBasis(V().crossVectors(k, z), k, z).setPosition(GRIP.at); }
function buildKnife() {
  const s = new THREE.Shape(); // the outline: handle, neck, blade (its back straight, its edge a little full), round tip
  s.moveTo(-0.95, -6); s.quadraticCurveTo(0, -6.9, 0.95, -6); s.quadraticCurveTo(0.85, -1, 0.55, 3.4); s.lineTo(0.5, 4.4); s.quadraticCurveTo(1.25, 4.8, 1.3, 6.4); s.quadraticCurveTo(1.35, 12, 1.1, 15); s.quadraticCurveTo(0.8, 16.6, -0.1, 16.5); s.quadraticCurveTo(-0.7, 16.3, -0.75, 15); s.lineTo(-0.7, 5); s.lineTo(-0.5, 4.4); s.lineTo(-0.55, 3.4); s.quadraticCurveTo(-0.85, -1, -0.95, -6);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.14, bevelSegments: 3, curveSegments: 14 }).translate(0, 0, -0.06);
  const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), h = 1 - ss(2.6, 4.6, y); P.setZ(i, P.getZ(i) * mix(0.45, 2.6, h)); }
  g.computeVertexNormals();
  const steel = solid(0xf2f3f2, { rough: 0.26, metal: 0.8, coat: 0.2, env: 3.2 }); steel.userData.finish = false; steel.emissive.set(0x34322c); // the window on the blade
  const m = new THREE.Mesh(g, steel); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.frustumCulled = false;
  return m;
}
/** `who` 3 — THE MISTAKE: beside the toaster, the knife ahead. `geste` 0 held back, at the chest → 1 its tip stops about 5 cm short of the bread. It never touches
 *  bread nor toaster, never comes over the slot. In the kitchen's frame: where they stand, the tip and the direction of the blade at 0 and at 1. */
const HOOK = { at: [-36, WHO.at[1], 54.5], yaw: -25, tip: [V(-9, 33, 22), V(-4, 31, 10.5)], dir: [V(0.2, 0.12, -0.95), V(0.15, -0.3, -0.93)], palm: V(-1, -0.5, 0) };

export function buildPersonne() {
  const group = new THREE.Group(); group.position.set(...WHO.at);
  const REST = restRig(), rig = makeRig(), p = posture(), uSun = { value: 1 };
  const skin = sunMat("skin", 0xb98a6c, { rough: 0.62, sheen: 0.3, edge: 1.5, crease: 0 }, uSun), sock = sunMat("sock", 0xb9b3a5, { edge: 0.8 }, uSun);
  const mats = { top: sunMat("gown", 0x8f897e, { edge: 3.4, double: true }, uSun), pants: sunMat("pants", 0x59636c, { edge: 1.8 }, uSun), head: skin, hand0: skin, hand1: skin, sock0: sock, sock1: sock };
  const hairMat = sunMat("hair", 0x35261c, { rough: 0.9, sheen: 0, edge: 0.07, crease: 0, double: true }, uSun);

  // the bones are not in the scene: their matrices are written by hand, in the group's frame
  const bones = rig.M.map((m) => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; b.matrixWorld = m; return b; });
  const skeleton = new THREE.Skeleton(bones, REST.M.map((m) => m.clone().invert()));
  for (const [name, geo] of Object.entries(sculpt(REST))) {
    const m = new THREE.SkinnedMesh(geo, mats[name]); m.bindMode = THREE.DetachedBindMode; m.bind(skeleton, new THREE.Matrix4());
    m.frustumCulled = false; m.castShadow = m.receiveShadow = true; group.add(m);
  }
  const hairMesh = new THREE.Mesh(hair(), hairMat); hairMesh.castShadow = true; hairMesh.matrixAutoUpdate = false; hairMesh.frustumCulled = false; group.add(hairMesh);
  const headInv = REST.M[HEA].clone().invert();
  // the feet are ON the floor: the soft dark under each sock, longer away from the window (the key's shadow map stops before them)
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,0.85)"); gr.addColorStop(0.45, "rgba(0,0,0,0.42)"); gr.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const dark = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }), under = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(...(i < 2 ? [24, 40] : [120, 62])).rotateX(-Math.PI / 2), dark); m.position.y = 0.25 + i * 0.05; group.add(m); return m; });
  under[2].position.x = 30;

  const knife = buildKnife(); group.add(knife);
  const A = { main: anchor(group, 0, 0, 0), tete: anchor(group, 0, 178, 0) };
  const now = new Float64Array(10), dir = V(), thumb = V(), goal = V(), hang = V(), hangQ = new THREE.Quaternion(), goQ = new THREE.Quaternion(), tip = V(), kd = V(), palm = V(), yawQ = new THREE.Quaternion(), UP = V(0, 1, 0);
  const local = (v, a) => v.set(a[0] + 8 - WHO.at[0], a[1] - WHO.at[1], a[2] - WHO.at[2]), over = local(V(), WHO.hand.over), pull = local(V(), WHO.hand.pull);
  return {
    group, A,
    update(s, time) {
      group.visible = s.who > 0.5;
      if (!group.visible) return;
      uSun.value = clamp(s.sun) * clamp(s.room, 0, 1.2) * (s.who > 2.5 ? 0.12 : 1);
      const three = s.who > 2.5, H = HOOK;
      if (three) { group.position.set(...H.at); group.rotation.y = H.yaw * DEG; } else { group.position.set(...WHO.at); group.rotation.y = 0; }
      const two = s.who > 1.5 && !three, g = clamp(s.geste), body = ss(0, 1, g), k = two ? 1 - clamp(s.tiroir) : three ? 0.4 * body : body, a = three ? POSE.arme : two ? POSE.open : POSE.still, b = three ? POSE.vers : two ? POSE.push : POSE.reach;
      for (let i = 0; i < 10; i++) now[i] = mix(a[i], b[i], k);
      const breath = Math.sin(time * BREATH), sway = Math.sin(time * SWAY), calm = 1 - 0.6 * k;
      p.hips.set(now[0] + 0.8 * calm * sway, now[1] - 0.2 * Math.abs(sway) * calm, now[2] + 0.5 * calm * Math.sin(time * NOD + 1));
      p.yaw = now[3] * DEG; p.pelvis = now[4] * DEG; p.chest = (now[5] + 0.6 * breath) * DEG; p.roll = (-1.1 * calm * sway + 0.8) * DEG; p.twist = now[6] * DEG;
      p.headPitch = (now[7] + 1.6 * calm * Math.sin(time * NOD)) * DEG; p.headYaw = (now[8] + 2.5 * calm * Math.sin(time * NOD + 2)) * DEG; p.headRoll = (now[9] + 0.8 * sway) * DEG;
      p.shrug = 0.25 * breath + 0.8 * k; p.protract = 2.2 * k;
      const F = FEET[three ? 3 : two ? 2 : 1];
      for (let i = 0; i < 2; i++) { p.ankle[i].set(F[i][0], ANK, F[i][1]); turn(p.footQ[i], F[i][2] * DEG, 0, 0); p.knee[i].set((i ? 1 : -1) * 0.16, 0.1, -1); under[i].position.x = F[i][0] + 2; under[i].position.z = F[i][1] - 4; }
      under[2].position.z = (F[0][1] + F[1][1]) / 2;
      rig.trunk(p);
      yawQ.setFromAxisAngle(UP, p.yaw);

      // the arms: the left one hangs; the right one goes
      for (let i = 0; i < 2; i++) {
        const sd = i ? 1 : -1;
        hang.set(sd * 5.4, -53, -3.5 + 0.8 * sway - (i ? 0 : 2.5 * k)).applyQuaternion(yawQ).add(rig.shoulder[i]);
        handFrame(hangQ, i, dir.set(-sd * 0.06, -1, -0.2).applyQuaternion(yawQ), thumb.set(-sd * 0.3, 0, -1).applyQuaternion(yawQ));
        const reach = i ? (two || three ? 1 : body) : 0;
        if (three && i) {
          // the knife leads: its tip and its direction (kitchen's frame), the hand behind it, then the arm
          const q = 0.16 * (Math.sin(time * TREM) + 0.6 * Math.sin(time * TREM2 + 1)); // the hand is not sure of itself
          tip.lerpVectors(H.tip[0], H.tip[1], g); tip.y += q; tip.x += 0.5 * q; tip.sub(group.position).applyAxisAngle(UP, -group.rotation.y);
          kd.lerpVectors(H.dir[0], H.dir[1], g).normalize(); kd.y += 0.02 * q; kd.normalize().applyAxisAngle(UP, -group.rotation.y);
          palm.copy(H.palm).applyAxisAngle(UP, -group.rotation.y); palm.addScaledVector(kd, -palm.dot(kd)).normalize();
          e1.crossVectors(palm, kd); thumb.copy(kd).multiplyScalar(GRIP.x).addScaledVector(e1, -GRIP.y); dir.copy(kd).multiplyScalar(GRIP.y).addScaledVector(e1, GRIP.x);
          handFrame(p.handQ[i], i, dir, thumb);
          p.wrist[i].copy(GRIP.at).applyQuaternion(p.handQ[i]).negate().add(tip).addScaledVector(kd, -GRIP.tip);
        } else if (reach > 0) {
          if (two) { goal.copy(pull); goal.z += s.tiroir * DRAWER.out; dir.set(-0.12, -0.3, -1); thumb.set(-1, 0.1, 0); } else { goal.copy(over); dir.set(-0.1, -0.22, -1); thumb.set(-1, 0.35, 0); }
          handFrame(goQ, i, dir, thumb); goal.addScaledVector(dir.normalize(), two ? -14.5 : -8); if (two) goal.y += 2.5; // from the fingers back to the wrist
          p.wrist[i].copy(hang).lerp(goal, reach); p.wrist[i].z -= 5 * Math.sin(Math.PI * reach); p.handQ[i].copy(hangQ).slerp(goQ, ss(0.1, 0.9, reach));
        } else { p.wrist[i].copy(hang); p.handQ[i].copy(hangQ); }
        p.elbow[i].set(sd * (three && i ? 0.25 : mix(0.3, 0.55, reach)), three && i ? -1 : -0.25, three && i ? 0.5 : 1).applyQuaternion(yawQ);
      }
      const op = two ? 0 : body;
      p.curlA = mix(20 + 3 * Math.sin(time * FING), 9, op) * DEG; p.curlB = mix(38 + 5 * Math.sin(time * FING + 0.7), 20, op) * DEG;
      if (three) { p.curlA = 62 * DEG; p.curlB = 88 * DEG; p.thumb.set(0.34, 0.66, 0.67).normalize(); } else p.thumb.copy(THUMB_REST);
      rig.limbs(p);
      knife.visible = three; if (three) { knife.matrix.multiplyMatrices(rig.M[HAN + 1], GRIP.m); knife.matrixWorldNeedsUpdate = true; }
      hairMesh.matrix.multiplyMatrices(rig.M[HEA], headInv); hairMesh.matrixWorldNeedsUpdate = true;
      A.main.position.set(0, 8, 3).applyMatrix4(rig.M[HAN + 1]); A.tete.position.set(0, 24, 0).applyMatrix4(rig.M[HEA]);
    },
  };
}
