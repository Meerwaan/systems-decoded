// DOSSIER 080 — THE CHILD: 4–5 years, 108 cm, whole, dressed (sweatshirt, jersey trousers, socks), short tousled hair.
//   buildEnfant() → { group, A, update(p, time, px) }
//     group   at the origin of the laundry room, never moved      A   head chest hands (they follow)
//     p       kid pull grip tremble door
// HOW HE IS MADE: one skeleton of 23 bones and, around it, continuous skins — sweatshirt, trousers, head and neck, hands, socks —
// each the surface of ONE distance field (smooth unions, folds, hems), drawn once at build time (surface nets) in a REST posture
// half-way between crouching and standing, then bent by the graphics card. No tube ends in a tube: a shoulder is cloth that turns.
// The hair is a cap plus some hundreds of locks that leave the crown's whorl. Nothing is allocated in update().
import * as THREE from "three";
import { solid, anchor } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { HANDLE, DOOR, DEG } from "./plan.js";

/* ── measures (cm) ── */
const HIP_Y = 50, HIP_X = 5, THIGH = 22.8, SHIN = 22.3, UPPER = 17.2, FORE = 15.2, SHX = 10.2;
const N = 23, PEL = 0, BEL = 1, CHE = 2, NEC = 3, HEA = 4, THI = 5, SHI = 7, FOO = 9, UPP = 11, FOR = 13, HAN = 15, FA = 17, FB = 19, THU = 21; // [left, right] from 5 on
const KNUCKLE = 4.7, PHAL = 2.3, THUMB0 = [1.9, 1.3, 0.5];
const REST_CURL = [20 * DEG, 50 * DEG], THUMB_REST = new THREE.Vector3(0.5, 0.72, 0.42).normalize();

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
      child(BEL, PEL, 0, 7, 0.5); turn(rot[BEL], p.yaw + p.twist * 0.5, (p.pelvis + p.chest) / 2, p.roll * 0.4);
      child(CHE, BEL, 0, 9, 0); turn(rot[CHE], p.yaw + p.twist, p.chest, -p.roll * 0.3);
      child(NEC, CHE, 0, 18.5, 0.7); turn(rot[NEC], p.yaw + p.twist + p.headYaw * 0.45, mix(p.chest, p.headPitch, 0.5), p.headRoll * 0.4);
      child(HEA, NEC, 0, 4.5, -0.7); turn(rot[HEA], p.yaw + p.headYaw, p.headPitch, p.headRoll);
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1;
        shoulder[i].set(s * (SHX - 0.25 * p.protract), 16 + p.shrug, 0.3 - p.protract).applyQuaternion(rot[CHE]).add(pos[CHE]);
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
    const th = V(s * 0.12, -0.64, -0.76).normalize(), sh = V(s * 0.02, -0.99, 0.12).normalize();
    p.ankle[i].copy(R.hip[i]).addScaledVector(th, THIGH).addScaledVector(sh, SHIN); p.knee[i].set(s * 0.2, 0.3, -1);
    const up = V(s * 0.42, -0.68, -0.6).normalize(), fo = V(s * 0.04, -0.4, -0.91).normalize();
    p.wrist[i].copy(R.shoulder[i]).addScaledVector(up, UPPER).addScaledVector(fo, FORE);
    p.elbow[i].copy(up).multiplyScalar(UPPER).addScaledVector(V().subVectors(p.wrist[i], R.shoulder[i]), -0.53);
    handFrame(p.handQ[i], i, fo, V(0, 1, 0));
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

/** `weigh(x, y, z, W)` fills W[bone] with a distance (small = its own); the skin follows the nearest, softly over `tau` cm. */
function skinned(f, lo, hi, h, weigh, tau, paint, around) {
  const { pos, nor, index } = polygonise(f, lo, hi, h), n = pos.length / 3;
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), col = new Float32Array(n * 3), cloth = new Float32Array(n * 4), W = new Float64Array(N), c = [1, 1, 1], u = [9, 9, 9, 9];
  for (let q = 0; q < n; q++) {
    const x = pos[q * 3], y = pos[q * 3 + 1], z = pos[q * 3 + 2];
    W.fill(1e3); weigh(x, y, z, W);
    let best = 1e3, sum = 0;
    for (let b = 0; b < N; b++) best = Math.min(best, W[b]);
    for (let b = 0; b < N; b++) W[b] = Math.exp(-(W[b] - best) / tau);
    for (let s = 0; s < 4; s++) { let m = 0; for (let b = 1; b < N; b++) if (W[b] > W[m]) m = b; si[q * 4 + s] = m; sw[q * 4 + s] = Math.max(0, W[m]); sum += sw[q * 4 + s]; W[m] = -1; }
    for (let s = 0; s < 4; s++) sw[q * 4 + s] /= sum;
    // what stands close above the skin shades it (hollows, armpits, hems)
    let ao = 1;
    for (const [d, k] of [[0.7, 0.3], [2, 0.16], [4.5, 0.06]]) ao -= k * clamp((d - around(x + nor[q * 3] * d, y + nor[q * 3 + 1] * d, z + nor[q * 3 + 2] * d)) / d, 0, 1.4);
    ao = clamp(ao, 0.3, 1); c[0] = c[1] = c[2] = 1; u.fill(9); paint(x, y, z, c, u);
    for (let s = 0; s < 3; s++) col[q * 3 + s] = c[s] * ao;
    for (let s = 0; s < 4; s++) cloth[q * 4 + s] = u[s];
  }
  const g = new THREE.BufferGeometry(), put = (name, a, k) => g.setAttribute(name, new THREE.BufferAttribute(a, k));
  put("position", pos, 3); put("normal", nor, 3); put("color", col, 3); put("skinIndex", si, 4); put("skinWeight", sw, 4); put("aCloth", cloth, 4);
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

  // — the sweatshirt: chest, round belly, shoulders and sleeves in one cloth
  const TR = table([[46, 10.2, 9.9, 1.1], [51, 10.3, 9.8, 0.9], [57, 10.2, 9.3, -0.2], [63, 9.9, 8.9, -0.4], [69, 9.9, 8.5, 0.2], [75, 9.9, 8.1, 0.8], [79, 9.2, 7.3, 1.1], [82.5, 7.3, 6, 1.1], [85, 5.2, 4.9, 0.9], [87, 4.5, 4.6, 0.6], [92, 4.4, 4.6, 0.4]]);
  const HEM = 48.2, NECK = 86.6;
  let sleeve = 0, onArm = 0;
  function top(x, y, z) {
    const yy = clamp(y, 46, 92), rx = TR(yy, 1), rz = TR(yy, 2), cz = TR(yy, 3);
    let body = (Math.pow(Math.pow(Math.abs(x) / rx, 2.3) + Math.pow(Math.abs(z - cz) / rz, 2.3), 1 / 2.3) - 1) * Math.min(rx, rz);
    const l = L[x > 0 ? 1 : 0], a = far(l.up, x, y, z), t1 = clamp(T, -0.2, 1), b = far(l.fo, x, y, z), t2 = T;
    const d1 = a - mix(4.25, 3.55, t1), d2 = b - (mix(3.5, 3.25, clamp(t2)) - 1.0 * ss(0.8, 0.88, t2));
    sleeve = mix(t1 * UPPER, UPPER + t2 * FORE, clamp(0.5 + (d1 - d2) / 3));
    let arm = smin(d1, d2, 2.2);
    onArm = body - arm + 0.5; // the armhole: > 0 on the sleeve
    if (body > 6 && arm > 6) return Math.min(body, arm);
    // folds: across the sleeve (deep at the elbow and above the cuff), across the small of the back, out of the armpits
    arm -= fold(sleeve * 0.36 + (x * l.s * 0.12 + z * 0.16) * 1.6, x * 0.13 + (x > 0 ? 7 : 0), y * 0.12) * (0.5 + 0.75 * gauss(sleeve, 17, 5) + 0.7 * ss(21, 27, sleeve)) * (1 - ss(28.3, 29.3, sleeve));
    body -= fold(x * 0.1 + 3, y * 0.27 + Math.abs(x) * 0.13 + 0.8 * noise(x * 0.1, y * 0.1, 4), z * 0.07) * (0.38 + 1.05 * gauss(y, 56, 6) + 0.8 * gauss(Math.abs(x), 8, 4.5) * gauss(y, 74, 8)) * (1 - ss(80, 84, y)) * ss(49.5, 52, y);
    body -= 0.35 * fold(x * 0.17 - y * 0.12, y * 0.15 + 9, z * 0.12) * (1 - ss(78, 83, y)) * ss(51, 54, y);
    body -= 0.45 * gauss(y, 53, 2.4); // the cloth falls over its own ribbed hem
    body += 0.5 * (1 - ss(49.6, 51, y));
    body -= 0.9 * (1 - ss(51, 58, y)) * ss(3, -3, z); // room for the thighs in front
    body -= 0.32 * ss(84.9, 85.3, y); // the ribbed neck
    let d = smin(body, arm, 4.5);
    d = smax(d, HEM + 0.5 * noise(x * 0.2, 0, z * 0.2) - y, 0.5); d = smax(d, y - NECK - 0.06 * (z - 0.6), 0.5);
    return smax(d, (t2 - 1) * FORE + 0.6, 0.4);
  }
  // — the trousers: seat, thighs, knees, gathered at the ankles
  let leg = 0;
  function pants(x, y, z) {
    const waist = Math.max((hyp(x / 9.2, (z - 0.6) / 7.9) - 1) * 7.9, Math.abs(y - 50.5) - 3.5);
    const l = L[x > 0 ? 1 : 0], o = L[x > 0 ? 0 : 1], ax = Math.abs(x);
    const a = far(l.th, x, y, z), t1 = clamp(T), b = far(l.sh, x, y, z), t2 = T;
    const calf = z - (l.sh.a.z + l.sh.d.z * l.sh.L * clamp(t2));
    const d1 = a - mix(6.7, 5.0, ss(0, 1, t1)), d2 = b - (mix(5.0, 4.5, clamp(t2)) + 0.25 * clamp(calf / 4, -1, 1) * gauss(t2, 0.35, 0.25) - 1.35 * ss(0.78, 0.85, t2));
    leg = mix(t1 * THIGH, THIGH + t2 * SHIN, clamp(0.5 + (d1 - d2) / 4));
    let legs = smin(d1, d2, 2.6);
    legs = smin(legs, far(o.th, x, y, z) - mix(6.7, 5.0, ss(0, 1, clamp(T))), 1.2);
    let d = smin(smin(waist, hyp(ax - 4.3, y - 48.4, z - 3.0) - 6.7, 4), legs, 2.6);
    if (d > 6) return d;
    d -= fold(leg * 0.27 + x * l.s * 0.14 + z * 0.1, x * 0.12 + (x > 0 ? 11 : 0), y * 0.06 + z * 0.09) * (0.5 + 0.9 * gauss(leg, 22, 6) * ss(-4, 2, z - l.sh.a.z) + 0.95 * ss(28, 37, leg) + 0.7 * gauss(leg, 3, 6)) * (1 - ss(39.2, 40, leg)) * (0.35 + 0.65 * ss(0.5, 4, ax));
    d = smax(d, y - 54, 1.5);
    return smax(d, (t2 - 1) * SHIN + 2.6, 0.4);
  }
  // — the socks
  const cone = (X, Y, Z, ax, ay, az, bx, by, bz, r0, r1) => { const dx = bx - ax, dy = by - ay, dz = bz - az, t = clamp(((X - ax) * dx + (Y - ay) * dy + (Z - az) * dz) / (dx * dx + dy * dy + dz * dz)); return hyp(X - ax - dx * t, Y - ay - dy * t, Z - az - dz * t) - mix(r0, r1, t); };
  function sock(x, y, z) {
    const l = L[x > 0 ? 1 : 0]; q.set(x, y, z).applyMatrix4(l.foot); const X = q.x * l.s, Y = q.y, Z = q.z; // X > 0: the little toe's side
    let d = hyp(X, Y + 2.5, Z - 1.9) - 2.75;
    d = smin(d, cone(X, Y, Z, 0, -1.2, 0.4, -1.2, -3.2, -8.6, 2.7, 1.95), 1.6); d = smin(d, cone(X, Y, Z, 0.3, -2.4, 0.5, 1.5, -3.5, -7.2, 2.4, 1.7), 1.4);
    d = smin(d, hyp((X + 1.5) / 1.35, Y + 3.5, (Z + 9.7) / 1.35) - 1.4, 1.1); d = smin(d, hyp((X - 0.9) / 1.6, Y + 3.7, (Z + 9.1) / 1.2) - 1.2, 1.1);
    const a = far(l.sh, x, y, z), t = T; d = smin(d, a - 2.85, 1.8);
    if (d < 3) d -= 0.2 * fold(Y * 0.55 + X * 0.1, X * 0.12, Z * 0.16 + 5) * ss(-3.5, 0, Y) + 0.05 * fold(Z * 0.5, X * 0.3, 2);
    d = smax(d, -5.15 - Y, 0.7);
    return smax(d, (1 - t) * SHIN - 7.5, 0.4);
  }
  // — head and neck
  const el = (x, y, z, a, b, c) => (hyp(x / a, y / b, z / c) - 1) * Math.min(a, b, c);
  function head(x, y, z) {
    const X = Math.abs(x);
    let d = el(x, y - 98.6, z - 0.2, 7.25, 8.7, 8.7);
    d = smin(d, el(x, y - 94.4, z + 2.6, 6.2, 6.1, 5.9), 2); d = smin(d, hyp(X - 3.3, y - 93.2, z + 4.3) - 3.1, 2.2);
    d = smin(d, hyp(x, y - 90, z + 6.3) - 1.7, 2.2); d = smin(d, el(x, y - 94.7, z + 9.1, 0.95, 0.9, 1.2), 1.4); d = smin(d, el(x, y - 97, z + 8.1, 0.6, 2, 1), 1.4);
    d = smax(d, -(hyp(X - 2.9, y - 96.7, z + 10.4) - 1.8), 1.6); d = smin(d, el(x, y - 91.9, z + 8.0, 1.7, 0.75, 0.8), 0.7);
    const t = clamp((y - 82) / 10); d = smin(d, hyp(x, z - mix(1.6, 0.4, t)) - mix(4.0, 3.75, t) + Math.max(0, y - 93), 1.6);
    // the ear: a shell, its hollow, its lobe
    const ex = X - 7.5 - (z - 0.2) * 0.32, ey = y - 96, ez = z - 0.7 - ey * 0.18;
    let ear = el(ex, ey, ez, 0.75, 3.0, 1.85); ear = smax(ear, -el(ex - 0.75, ey - 0.35, ez + 0.25, 0.75, 1.9, 1.05), 0.35); ear = smin(ear, hyp(ex + 0.2, ey + 2.5, ez + 0.6) - 0.65, 0.5);
    return Math.max(smin(d, ear, 0.35), 82 - y);
  }
  // — the hands: plump palm, four fingers, a thumb
  const FX = [1.88, 0.66, -0.58, -1.72], FR = [0.66, 0.68, 0.65, 0.58], FL = [2.1, 2.4, 2.15, 1.6];
  const ca = Math.cos(REST_CURL[0]), sa = Math.sin(REST_CURL[0]), cb = Math.cos(REST_CURL[0] + REST_CURL[1]), sb = Math.sin(REST_CURL[0] + REST_CURL[1]);
  const rod = (X, Y, Z, ax, ay, az, dx, dy, dz, len, r0, r1) => { const t = clamp(((X - ax) * dx + (Y - ay) * dy + (Z - az) * dz) / len); return hyp(X - ax - dx * t * len, Y - ay - dy * t * len, Z - az - dz * t * len) - mix(r0, r1, t); };
  const thumbRod = (X, Y, Z) => rod(X, Y, Z, THUMB0[0], THUMB0[1], THUMB0[2], THUMB_REST.x, THUMB_REST.y, THUMB_REST.z, 3.5, 0.82, 0.6);
  function hand(x, y, z) {
    const l = L[x > 0 ? 1 : 0]; q.set(x, y, z).applyMatrix4(l.hand); const X = q.x * l.s, Y = q.y, Z = q.z;
    let d = hyp(Math.max(Math.abs(X - 0.1) - 1.7, 0), Math.max(Math.abs(Y - 2.7) - 1.7, 0), Math.max(Math.abs(Z - 0.05) - 0.15, 0)) - 0.95, f = 9;
    for (let i = 0; i < 4; i++) {
      const y0 = KNUCKLE - (i === 3 ? 0.35 : 0);
      f = smin(f, smin(rod(X, Y, Z, FX[i], y0, 0.1, 0, ca, sa, PHAL, FR[i] + 0.04, FR[i]), rod(X, Y, Z, FX[i], y0 + ca * PHAL, 0.1 + sa * PHAL, 0, cb, sb, FL[i], FR[i], FR[i] * 0.8), 0.25), 0.12);
    }
    d = smin(d, f, 0.7); d = smin(d, hyp((X - 1.5) / 1.1, (Y - 1.9) / 1.5, Z - 0.6) - 0.85, 0.7); d = smin(d, thumbRod(X, Y, Z), 0.5);
    return Math.max(smin(d, rod(X, Y, Z, 0, -5, 0, 0, 1, 0, 6.5, 1.95, 1.75), 0.9), -4 - Y);
  }

  /* whose bone: distances */
  const spine = (y, W, d) => { const pe = 1 - ss(50, 60, y), ch = ss(58, 70, y), g = (w) => d - Math.log(Math.max(w, 1e-4)) * 1.8; W[PEL] = g(pe); W[BEL] = g(1 - pe - ch); W[CHE] = g(ch); };
  const sheet = (x, y, z) => hyp(Math.max(Math.abs(x) - 4.3, 0), y - clamp(y, 51, 78), z - 0.5) - 5.6;
  const wTop = (x, y, z, W) => {
    const i = x > 0 ? 1 : 0; spine(y, W, sheet(x, y, z));
    W[UPP + i] = far(L[i].up, x, y, z) - 3.7; W[FOR + i] = far(L[i].fo, x, y, z) - 3.2; W[THI + i] = far(L[i].th, x, y, z) - 3.4 + 2.4 * ss(-2, 4, z);
  };
  const wPants = (x, y, z, W) => { spine(y, W, sheet(x, y, z)); W[BEL] += 4; W[PEL] -= 7 * ss(47.5, 52.5, y); for (let i = 0; i < 2; i++) { W[THI + i] = far(L[i].th, x, y, z) - 6; W[SHI + i] = far(L[i].sh, x, y, z) - 4.6; } };
  const wSock = (x, y, z, W) => { const i = x > 0 ? 1 : 0; far(L[i].sh, x, y, z); const k = (T - 1) * SHIN; W[SHI + i] = Math.max(0, k + 0.6); W[FOO + i] = Math.max(0, -k + 0.2); };
  const wHead = (x, y, z, W) => { const Y = y + 0.25 * z; W[CHE] = Math.max(0, Y - 83) * 1.4; W[NEC] = Math.abs(Y - 86.4) * 0.8; W[HEA] = Math.max(0, 90.4 - Y); };
  const wHand = (x, y, z, W) => {
    const i = x > 0 ? 1 : 0, l = L[i]; q.set(x, y, z).applyMatrix4(l.hand); const X = q.x * l.s, Y = q.y, Z = q.z;
    W[FOR + i] = Math.max(0, Y + 0.3); W[HAN + i] = Math.max(0, Y > KNUCKLE ? (Y - KNUCKLE) * 1.5 : -Y - 0.3);
    if (Y > 3.6) { W[FA + i] = Math.max(0, rod(0, Y, Z, 0, KNUCKLE, 0.1, 0, ca, sa, PHAL, 0.6, 0.6)); W[FB + i] = Math.max(0, rod(0, Y, Z, 0, KNUCKLE + ca * PHAL, 0.1 + sa * PHAL, 0, cb, sb, 2.4, 0.6, 0.6)); }
    const th = thumbRod(X, Y, Z), t = (X - THUMB0[0]) * THUMB_REST.x + (Y - THUMB0[1]) * THUMB_REST.y + (Z - THUMB0[2]) * THUMB_REST.z;
    if (th < 0.45 && t > 0) { W[THU + i] = Math.max(0, th) + Math.max(0, 0.9 - t); W[HAN + i] += Math.min(3, t * 0.9); W[FA + i] += 6; W[FB + i] += 6; }
  };

  /* paint: colour, and aCloth = (cm along the limb, height or middle seam, armhole, side seam) */
  const pTop = (x, y, z, c, u) => { top(x, y, z); u[0] = sleeve; u[1] = y; u[2] = onArm; u[3] = onArm > 0 ? 9 : z - 0.6; };
  const pPants = (x, y, z, c, u) => { pants(x, y, z); const l = L[1]; u[0] = leg; u[1] = y; u[2] = leg > 6 ? 9 : x; u[3] = Math.abs(x) < 4 ? 9 : z - (leg < THIGH ? l.th.a.z + l.th.d.z * leg : l.sh.a.z + l.sh.d.z * (leg - THIGH)); };
  const pSock = (x, y, z, c) => { const l = L[x > 0 ? 1 : 0]; q.set(x, y, z).applyMatrix4(l.foot); const k = Math.max(1 - ss(-9.4, -8.6, q.z), ss(1.6, 2.4, q.z) * (1 - ss(-1.6, -0.6, q.y))); c[0] = mix(1, 0.42, k); c[1] = mix(1, 0.5, k); c[2] = mix(1, 0.6, k); };
  const pHead = (x, y, z, c) => { const r = Math.exp(-((hyp(Math.abs(x) - 4.6, y - 93.4, z + 5.6) / 2.6) ** 2)) + 0.8 * ss(7.2, 8.4, Math.abs(x)); c[1] = 1 - 0.14 * r; c[2] = 1 - 0.16 * r; };
  const pHand = (x, y, z, c) => { const l = L[x > 0 ? 1 : 0]; q.set(x, y, z).applyMatrix4(l.hand); const r = ss(4, 5, q.y) * 0.6 + 0.3 * ss(6.5, 8, q.y); c[1] = 1 - 0.1 * r; c[2] = 1 - 0.12 * r; };

  const all = (x, y, z) => Math.min(top(x, y, z), pants(x, y, z));
  const room = (pts, m) => { const b = new THREE.Box3().setFromPoints(pts).expandByScalar(m); return [b.min.toArray(), b.max.toArray()]; };
  const parts = {
    top: skinned(top, ...room([R.hip[0], R.hip[1], V(0, 84, 0), V(0, 60, 9), V(0, 60, -9), ...L.flatMap((l) => [l.up.a, l.up.b, l.fo.b])], 6), 0.5, wTop, 1.5, pTop, all),
    pants: skinned(pants, ...room([V(0, 52, 5), ...L.flatMap((l) => [l.th.a, l.th.b, l.sh.b])], 8), 0.52, wPants, 1.7, pPants, all),
    head: skinned(head, [-10, 81, -12], [10, 109, 11], 0.36, wHead, 1.2, pHead, head),
  };
  for (let i = 0; i < 2; i++) {
    const c = L[i].fo.b, a = R.pos[FOO + i], only = (f) => (x, y, z) => ((x > 0 ? 1 : 0) === i ? f(x, y, z) : 9);
    parts[`hand${i}`] = skinned(only(hand), [c.x - 5, c.y - 9, c.z - 9.5], [c.x + 5, c.y + 5.5, c.z + 5], 0.17, wHand, 0.3, pHand, only(hand));
    parts[`sock${i}`] = skinned(only(sock), [a.x - 5, a.y - 6, a.z - 13], [a.x + 5, a.y + 9, a.z + 7], 0.34, wSock, 0.9, pSock, only(sock));
  }
  return parts;
}

/** Short hair, tousled: a cap on the skull, and locks that leave the whorl of the crown, follow the skull and lift at their tips.
 *  In the head's rest frame. Rigid: it follows the head. */
function hair() {
  const C = V(0, 98.7, 0.3), S = V(7.45, 8.9, 8.95), crown = V(0.16, 0.8, 0.62).normalize(), R = rng(80);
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
  const STEPS = 9, SECT = [[-1, 0], [-0.62, 0.62], [0, 1], [0.62, 0.62], [1, 0]], COUNT = 1700;
  for (let i = 0; i < COUNT; i++) {
    const y = 1 - ((i + 0.5) / COUNT) * 1.75, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y));
    p.set(r * Math.cos(a) * S.x, y * S.y, r * Math.sin(a) * S.z); // the root, round the head's centre
    const front = ss(2, 7, -p.z), low = ss(3, -5, p.y), len = mix(5, 7.4, R()) * mix(1, 0.5, low), w = mix(0.3, 0.8, R()) * mix(1, 0.75, low), up = mix(0.45, 0.95, R()) * mix(1, 0.2, low), flick = (R() < 0.32 ? mix(0.7, 1.9, R()) : mix(0.05, 0.6, R())) * mix(1, 0.25, low);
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
  const geo = new THREE.BufferGeometry(), put = (name, arr) => geo.setAttribute(name, new THREE.Float32BufferAttribute(arr, 3));
  put("position", pos); put("normal", nor); put("color", col); geo.setIndex(idx);
  return geo;
}

/** Cloth: vertex colours (hollows), a soft sheen at the edges, seams and stripes drawn from aCloth (cm on the garment). */
function clothMat(name, color, sheen, chunk = "") {
  const m = solid(color, { rough: 0.92, metal: 0, coat: 0.0001, env: 0.5 });
  m.clearcoat = 0; m.sheen = sheen; m.sheenRoughness = 0.55; m.sheenColor.set(0xfff0dc); m.vertexColors = true; m.userData.finish = false;
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aCloth; varying vec4 vCloth; varying vec3 vRest;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvCloth = aCloth; vRest = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec4 vCloth; varying vec3 vRest;
      float h3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
      float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float crease(vec3 p) { float a = n3(vec3(p.x * 0.28, p.y * 0.62, p.z * 0.3) + 7.0) * 2.0 - 1.0, b = n3(p * vec3(0.9, 1.3, 0.9)) - 0.5; return 0.34 * (1.0 - sqrt(a * a + 0.01)) + 0.12 * b; }
      float lineAt(float d, float w) { float a = max(fwidth(d), 1e-4); return (1.0 - smoothstep(w - a * 0.5, w + a, abs(d))) * clamp(w * 2.0 / a, 0.0, 1.0); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${chunk}\n  diffuseColor.rgb *= 0.93 + 0.14 * n3(vRest * vec3(5.0, 7.0, 5.0));`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); float h = crease(vRest), hx = dFdx(h), hy = dFdy(h);
        vec3 r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1); det = abs(det) < 1e-7 ? 1e-7 : det;
        normal = normalize(abs(det) * normal - 0.8 * sign(det) * (hx * r1 + hy * r2)); }`);
  };
  m.customProgramCacheKey = () => `enfant-${name}`;
  return m;
}
const TOP_LOOK = `
  { bool arm = vCloth.z > 0.0; float s = arm ? vCloth.x + 2.6 : 82.0 - vCloth.y;
    float per = 3.4, k = abs(fract(s / per) - 0.5) * per, w = max(fwidth(s), 1e-4);
    float stripe = (1.0 - smoothstep(0.5 - w * 0.6, 0.5 + w * 0.6, k)) * (arm ? step(0.0, s) * step(vCloth.x, 27.6) : step(1.2, s) * step(51.6, vCloth.y));
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.22, 0.29, 0.37), stripe);
    float rib = arm ? step(28.9, vCloth.x) : max(step(vCloth.y, 50.4), step(85.0, vCloth.y));
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.2, 0.27, 0.36), rib);
    float seam = max(0.55 * lineAt(vCloth.z, 0.08), max(lineAt(vCloth.w, 0.07), arm ? lineAt(vCloth.x - 28.8, 0.08) : lineAt(vCloth.y - 50.5, 0.08)));
    diffuseColor.rgb *= 1.0 - 0.5 * seam; }`;
const PANTS_LOOK = `
  { float seam = max(lineAt(vCloth.w, 0.08), max(lineAt(vCloth.z, 0.08), lineAt(vCloth.x - 39.6, 0.08)));
    diffuseColor.rgb *= (1.0 - 0.42 * seam) * (1.0 - 0.18 * step(39.6, vCloth.x)); }`;

/* ══ HOW HE STANDS: hips x y z · yaw · pelvis, chest (degrees, + = he leans back) · roll · twist · head pitch, yaw, roll · shoulders up, drawn forward ══ */
const POSE = {
  idle: [28.5, 43, 64, 13, -3, -12, 0, 0, -16, -4, 0, 0, 0.8], // hands on the handle, no effort
  tug: [27, 30, 57, 14, 13, 17, 4, -2, -2, -7, 3, 0.9, 1.8], // `pull` 0.4
  strain: [29.5, 26, 60, 17, 26, 32, 8, -5, 9, -9, 7, 1.8, 2.8], // `pull` 1: his whole weight
  wait: [35, 49.6, 79, 24, 1, -2, 0, 0, -13, -3, 0, -0.3, 0],
};
const FEET = { // ankle x y z, pitch (toes up), yaw — pulling, one foot is set against the machine, under the door
  idle: [[19, 5.15, 55, 0, 12], [33, 5.15, 63, 0, -6]], pull: [[13.5, 13.5, 36.1, 78, 0], [31, 5.15, 50.5, 0, -14]], wait: [[29.5, 5.15, 77.5, 0, 28], [40.2, 5.15, 80.8, 0, 10]],
};

/** Every slow movement comes back to its start at the end of the film: the last frame is the first one. */
const DUR = (typeof window !== "undefined" && window.__EPISODE?.duration) || 60;
const cyc = (rate) => (Math.round((rate * DUR) / (2 * Math.PI)) * 2 * Math.PI) / DUR;
const TUG = DUR / Math.round(DUR / 1.2), W07 = cyc(0.7), W08 = cyc(0.8), W09 = cyc(0.9), W115 = cyc(1.15), W17 = cyc(1.7), W19 = cyc(1.9), W21 = cyc(2.1), W26 = cyc(2.62);

export function buildEnfant() {
  const group = new THREE.Group(), REST = restRig(), rig = makeRig(), p = posture();
  const skinMat = solid(0xd9a588, { rough: 0.62, metal: 0, coat: 0.0001, env: 0.6 });
  skinMat.clearcoat = 0; skinMat.sheen = 0.35; skinMat.sheenRoughness = 0.5; skinMat.sheenColor.set(0xffb08a); skinMat.vertexColors = true; skinMat.userData.finish = false;
  const hairMat = solid(0x4a3223, { rough: 0.78, metal: 0, env: 0.3, double: true }); hairMat.vertexColors = true; hairMat.userData.finish = false;
  const socks = clothMat("sock", 0xcfcabd, 0.3);
  const mats = { top: clothMat("top", 0xd8d2c4, 0.35, TOP_LOOK), pants: clothMat("pants", 0x44566a, 0.4, PANTS_LOOK), head: skinMat, hand0: skinMat, hand1: skinMat, sock0: socks, sock1: socks };

  // the bones are not in the scene: their matrices are written by hand
  const bones = rig.M.map((m) => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; b.matrixWorld = m; return b; });
  const skeleton = new THREE.Skeleton(bones, REST.M.map((m) => m.clone().invert()));
  for (const [name, geo] of Object.entries(sculpt(REST))) {
    const m = new THREE.SkinnedMesh(geo, mats[name]); m.bindMode = THREE.DetachedBindMode; m.bind(skeleton, new THREE.Matrix4());
    m.frustumCulled = false; m.castShadow = m.receiveShadow = true; group.add(m);
  }
  const hairMesh = new THREE.Mesh(hair(), hairMat); hairMesh.castShadow = true; /* it receives none: the shadow of a lock on the next one was a black hole at the nape */ hairMesh.matrixAutoUpdate = false; hairMesh.frustumCulled = false; group.add(hairMesh);
  const headInv = REST.M[HEA].clone().invert();

  const A = { head: anchor(group, 0, 0, 0), chest: anchor(group, 0, 0, 0), hands: anchor(group, 0, 0, 0) };
  const now = new Float64Array(13), bar = V(), dir = V(), thumb = V(), hangQ = new THREE.Quaternion(), hang = V(), gripAt = V(), move = V(), offs = V();
  const THUMB_ON = V(0.12, 0.72, 0.68).normalize(), THUMB_OFF = V(0.42, 0.85, 0.3).normalize(), yawQ = new THREE.Quaternion(), UP = V(0, 1, 0);
  const blend = (a, b, u) => { for (let i = 0; i < 13; i++) now[i] = mix(a[i], b[i], u); };
  return {
    group, A,
    update(s, time) {
      group.visible = s.kid > 0.5;
      if (!group.visible) return;
      const w = 1 - clamp(s.grip), pull = clamp(s.pull) * (1 - ss(0, 0.35, w));
      // the tug: every 1.2 s he throws his weight back, then gives a little
      const c = time / TUG - Math.floor(time / TUG), jerk = ss(0, 0.22, c) * (1 - ss(0.32, 1, c)), eff = pull * (0.86 + 0.14 * jerk), deep = ss(0, 0.4, pull), set = ss(0.2, 0.36, pull); // set: the foot goes up against the machine
      const body = ss(0.12, 0.95, w), shake = s.tremble * (1 - ss(0, 0.15, w));
      if (pull < 0.4) blend(POSE.idle, POSE.tug, deep); else blend(POSE.tug, POSE.strain, clamp((eff - 0.344) / 0.656));
      for (let i = 0; i < 13; i++) now[i] = mix(now[i], POSE.wait[i], body);
      const alive = 1 - deep, sway = Math.sin(time * W115), breath = Math.sin(time * W21);
      p.hips.set(now[0] + alive * 0.7 * sway, now[1] - 0.25 * alive * Math.abs(sway) - 0.5 * jerk * pull, now[2] + 1.7 * jerk * pull);
      p.yaw = (now[3] + alive * 1.5 * Math.sin(time * W08)) * DEG; p.pelvis = (now[4] + 2.5 * jerk * pull) * DEG; p.chest = (now[5] + 4 * jerk * pull + 0.7 * breath * alive) * DEG;
      p.roll = (now[6] - alive * 1.6 * sway + pull * 1.6 * Math.sin(time * W26)) * DEG; p.twist = (now[7] + pull * 2 * Math.sin(time * W26 + 1)) * DEG;
      p.headPitch = (now[8] - 5 * jerk * pull + alive * 2 * Math.sin(time * W09 + 1)) * DEG; p.headYaw = (now[9] + (2 + 4 * body) * Math.sin(time * W07 + 0.6)) * DEG; p.headRoll = (now[10] + 2.5 * Math.sin(time * W17) * (0.4 + pull)) * DEG;
      p.shrug = now[11] + 0.5 * jerk * pull + 0.12 * breath * alive + 0.12 * shake * Math.sin(time * 71); p.protract = now[12];

      // the handle, where the door has it
      const a = s.door * DEG, lx = HANDLE.at[0] - DOOR.hingeX, lz = HANDLE.at[2] + 0.35 - DOOR.centre[2];
      bar.set(DOOR.hingeX + lx * Math.cos(a) - lz * Math.sin(a), HANDLE.at[1], DOOR.centre[2] + lx * Math.sin(a) + lz * Math.cos(a));
      const k = s.tremble * (0.65 + 0.35 * Math.sin(time * 5.3) * Math.sin(time * 3.1 + 1));
      bar.x += k * 0.12 * Math.sin(time * 71); bar.y += k * 0.1 * Math.sin(time * 61 + 2); bar.z += k * 0.24 * (0.5 + 0.5 * Math.sin(time * 53) * Math.sin(time * 19));

      // the feet: planted; he steps back one after the other
      for (let i = 0; i < 2; i++) {
        const st = i ? ss(0.45, 0.88, w) : ss(0.04, 0.5, w), F = FEET.idle[i], P = FEET.pull[i], W = FEET.wait[i];
        const at = (k) => mix(mix(F[k], P[k], set), W[k], st);
        p.ankle[i].set(at(0), at(1) + Math.sin(Math.PI * st) * 4.5 + (i ? 1.5 : 4) * Math.sin(Math.PI * set) * (1 - st), at(2)); turn(p.footQ[i], at(4) * DEG, at(3) * DEG, 0);
        p.knee[i].set((i ? 1 : -1) * mix(0.55 * set + 0.12, 0.1, body), 0.35, -1).applyAxisAngle(UP, p.yaw);
      }
      // his arms are as long as they are: the trunk goes no further back than they let it
      const hold = 1 - ss(0.1, 0.3, w);
      for (let it = 0; it < 3; it++) {
        rig.trunk(p);
        if (hold <= 0) break;
        move.set(0, 0, 0);
        for (let i = 0; i < 2; i++) { gripAt.copy(bar); gripAt.y += i ? 3 : -3; dir.subVectors(gripAt, rig.shoulder[i]); const over = dir.length() - (UPPER + FORE + 4.6); if (over > 0) move.addScaledVector(dir.normalize(), over * 0.6); }
        p.hips.addScaledVector(move, hold);
      }
      rig.trunk(p);
      const open = ss(0, 0.14, w), go = ss(0.1, 0.72, w), rest = ss(0.4, 0.9, w);
      p.curlA = mix(mix(3, -6, open), 20 + 4 * Math.sin(time * W19), rest) * DEG; p.curlB = mix(mix(93, 14, open), 30 + 9 * Math.sin(time * W19 + 0.7), rest) * DEG;
      p.thumb.copy(THUMB_ON).lerp(THUMB_OFF, open).normalize();
      yawQ.setFromAxisAngle(UP, p.yaw);
      for (let i = 0; i < 2; i++) {
        const sd = i ? 1 : -1;
        gripAt.copy(bar); gripAt.y += i ? 3 : -3;
        dir.subVectors(gripAt, rig.shoulder[i]); dir.y *= 0.55; dir.normalize();
        handFrame(p.handQ[i], i, dir, UP);
        p.wrist[i].copy(gripAt).sub(offs.set(0, 5.35 - 1.5 * open, 2.25 - 1.0 * open).applyQuaternion(p.handQ[i]));
        // let go: the hands come back and hang, fingers half closed
        hang.set(sd * (SHX + 3.6), -30.6, -2.5 + 0.6 * Math.sin(time * W115 + i)).applyQuaternion(yawQ).add(rig.shoulder[i]); hang.x -= sd * SHX * 0.8; // from the joint, not from the spine
        handFrame(hangQ, i, dir.set(-sd * 0.1, -1, -0.16).applyQuaternion(yawQ), thumb.set(-sd * 0.25, 0, -1).applyQuaternion(yawQ));
        p.wrist[i].lerp(hang, go); p.wrist[i].y += 5 * Math.sin(Math.PI * go); p.handQ[i].slerp(hangQ, go);
        p.elbow[i].set(sd * mix(0.75, 0.35, go), mix(-0.8, -0.15, go), mix(0.15, 1, go)).applyQuaternion(yawQ);
      }
      rig.limbs(p);
      hairMesh.matrix.multiplyMatrices(rig.M[HEA], headInv); hairMesh.matrixWorldNeedsUpdate = true;
      A.head.position.set(0, 9, 0).applyMatrix4(rig.M[HEA]); A.chest.position.set(0, 8, 0).applyMatrix4(rig.M[CHE]); A.hands.position.copy(bar); A.hands.position.z += 2;
    },
  };
}
