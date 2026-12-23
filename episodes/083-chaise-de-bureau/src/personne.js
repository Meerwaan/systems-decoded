// DOSSIER 083 — THE SITTER: someone whole, dressed, on that chair. docs/083-decors.md › personne.js
//   buildPersonne() → { group, A, update(p, time, px) }        A: anchors tete, menton, cul (what sits)
//   reads    descente (assiseY: the hips) · elan −0.35 → 1 the body is late on the seat: hips off the foam, arms thrown up, shoulders at the ears, hood and hair later still,
//            heels off the floor · debout 1 standing just in front of the seat → 0 seated · personne 0 nobody → 1 · xray 1 glass, whole · geste 1 the right hand at the lever · agrippe 1 both hands fixed on the edge of the desk
// HOW: each garment is ONE surface, sculpted at load as a distance field (limbs melt into the trunk, folds are carved in it), meshed once, then carried by a skeleton on the GPU.
// The feet stay on the floor (on their toes when the seat is high), the hands on the desk but for a fall: that is what bends the arms and lifts the knees.
import * as THREE from "three";
import { assiseY, MAINS, BUREAU, mix, clamp01, smooth } from "./plan.js";
import { matte, rng, tube, put } from "./outils.js";
import { glass } from "@kit/build3d.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { ceil, abs, sin, cos, sqrt, min, max, exp, floor, PI, hypot, atan2 } = Math;

/* ───────────── bones: 0–8 the trunk, then nine a side, then the half-way bones of the joints that bend (they keep the cloth's volume) */
const B = { bassin: 0, reins: 1, dos: 2, cou: 3, tete: 4, capuche: 5, meches: 6, pointes: 7, cordon: 8 };
const S = (k, i) => 9 + k * 9 + i; // side k (0 left, 1 right): 0 clavicle, 1 upper arm, 2 forearm, 3 hand, 4 fingers, 5 thigh, 6 shin, 7 foot, 8 toes
const MID = []; for (const k of [0, 1]) MID.push([S(k, 0), S(k, 1)], [S(k, 1), S(k, 2)], [B.bassin, S(k, 5)], [S(k, 5), S(k, 6)]);
const NB = 27 + MID.length;
const ARM = [28, 25.5], LEG = [44.5, 42.5];

/* ───────────── the pose: every joint, from the numbers of the state. No allocation. */
function makePose() {
  const J = { P: V(), S1: V(), C7: V(), H: V(), sh: [V(), V()], el: [V(), V()], wr: [V(), V()], hd: [V(), V()], hu: [V(), V()], fd: [V(), V()], hip: [V(), V()], kn: [V(), V()], an: [V(), V()], ball: [V(), V()], armRef: [V(), V()], legRef: [V(), V()], T0: V(), T1: V(), headY: V(), turn: V(0, 0, 1), hair: 0, hood: 0 };
  const u = V(), pole = V(), up = V(0, 1, 0);
  const bend = (from, to, l1, l2, lean, out, ref) => {
    u.subVectors(to, from); const d = min(l1 + l2 - 0.5, max(6, u.length())); u.normalize();
    const f = (l1 * l1 - l2 * l2 + d * d) / (2 * d); ref.copy(lean).addScaledVector(u, -lean.dot(u)).normalize();
    out.copy(from).addScaledVector(u, f).addScaledVector(ref, sqrt(max(0, l1 * l1 - f * f)));
  };
  return (p, time) => {
    const ag = p.agrippe ?? 0, low = ag * smooth(0.15, 0.95, p.descente), e = p.elan, kick = max(0, e), a = kick * (1 - 0.8 * ag), b = max(0, -e) / 0.35, st = p.debout, seat = assiseY(p.descente), g = p.geste * (1 - st), rise = sin(PI * clamp01(st));
    const br = sin(time * 1.7) * 0.18, life = sin(time * 0.9 + 0.6) * 0.012;
    const yS = seat + 9 + 3 * a + 6.5 * p.leve - 1.8 * b;
    J.P.set(0, mix(yS, 93, smooth(0, 1, st)), mix(6 - 1.5 * a, -21, smooth(-0.1, 0.8, st)));
    const l0 = -0.04 + 0.08 * ag + 0.1 * low - 0.14 * a + 0.1 * b + 0.5 * rise, l1 = 0.2 + 0.08 * ag + 0.3 * low - 0.34 * a + 0.16 * b + 0.42 * rise - 0.12 * st, ro = 0.035 * a + 0.17 * g + life;
    J.T0.set(sin(ro * 0.6), cos(l0), -sin(l0)).normalize(); J.T1.set(sin(ro), cos(l1), -sin(l1)).normalize();
    J.S1.copy(J.P).addScaledVector(J.T0, 20); J.C7.copy(J.S1).addScaledVector(J.T1, 31);
    // the head: tucked between the shoulders by the fall, then nodding when the seat stops
    const hl = 0.3 - 0.14 * a + 0.3 * b + 0.3 * rise; J.H.copy(J.C7); J.H.x += sin(ro * 0.4) * 14; J.H.y += (15.2 - 1.8 * a - 0.8 * b) * cos(hl * 0.5); J.H.z -= 15 * sin(hl);
    J.headY.set(-life * 1.5 - 0.05 * a, 1, 0.02 + 0.2 * a - 0.34 * b - 0.2 * rise);
    J.turn.set(-0.5 * ag, 0, 1); // holding on, the head turns away from the lens (three quarters back)
    J.hair = a * a * (1.5 - 0.5 * a) - 0.3 * b; J.hood = a * (0.4 + 0.6 * a) - 0.35 * b;
    for (let k = 0; k < 2; k++) {
      const s = k ? 1 : -1, sh = J.sh[k], wr = J.wr[k];
      const shrug = 3 * ag + 5.4 * a - 2.6 * b + 1.6 * p.descente + br - (k ? 3.5 * g : 0);
      sh.copy(J.S1).addScaledVector(J.T1, 24.5); sh.x += s * (17.3 - 1.2 * a); sh.y += shrug - s * sin(ro) * 9; sh.z -= 1.5 + 1.5 * b;
      // the hands: on the mouse and the keys; thrown up and open by the fall (the left one, on the lens's side, higher)
      const m = k ? MAINS.souris : MAINS.clavier, L = kick * (1.25 - 0.25 * kick) * (1 - ag);
      wr.set(m[0] + (k ? 0.8 : -1.5) + s * (k ? 15 : 25) * L, m[1] + 2.4 + (k ? 25 : 32) * L, m[2] + 8.2 + (k ? 9 : 8) * L);
      J.hd[k].set(-s * 0.1 + s * 0.4 * L, -0.12 + (k ? 1.1 : 1.5) * L, -1); J.hu[k].set(s * 0.12, 1, 0.1 + 0.6 * L);
      if (ag > 0) { // holding on to the edge of the desk: the knuckles never move, the wrist hangs lower and lower under them, back of the hand to us
        const up1 = 0.72 * low - 0.12; u.set(-s * 0.08, up1, -sqrt(1 - up1 * up1)); J.hd[k].lerp(u, ag); u.multiplyScalar(-8.4); u.x += s * 23; u.y += BUREAU.top + 1.9; u.z += BUREAU.z0 - 0.5; wr.lerp(u, ag); J.hu[k].lerp(u.set(s * 0.15, 1 - 0.45 * low, 0.1 + 0.75 * low), ag);
      }
      if (st > 0) { const q = smooth(0, 0.8, st); wr.x = mix(wr.x, s * 25, q); wr.y = mix(wr.y, J.P.y + 1 + 4 * rise, q); wr.z = mix(wr.z, J.P.z - 8 - 10 * rise, q); J.hd[k].lerp(u.set(-s * 0.05, -1, -0.45), q); J.hu[k].lerp(u.set(s, 0.1, 0.1), q); }
      if (k && g > 0) { // round the armrest, by the outside, down to the lever
        const i = 1 - g, ex = 39.5, ey = seat + 1.5, ez = 4; wr.set(i * i * wr.x + 2 * i * g * 55 + g * g * ex, i * i * wr.y + 2 * i * g * (seat + 34) + g * g * ey, i * i * wr.z + 2 * i * g * -16 + g * g * ez);
        J.hd[k].lerp(u.set(-0.55, -0.8, -0.12), g); J.hu[k].lerp(u.set(0.8, -0.55, 0), g);
      }
      J.fd[k].copy(J.hd[k]).normalize().addScaledVector(J.hu[k], -0.22 + 0.5 * L - 0.95 * low);
      pole.set(s * (0.5 + 0.7 * p.descente + 0.15 * a), -1, 0.25 + 0.3 * st); if (ag > 0) pole.lerp(u.set(s * (0.6 + 0.5 * low), -1 + 1.35 * low, 0.35), ag); if (k) pole.lerp(u.set(0.75, -0.1, 0.8), g);
      bend(sh, wr, ARM[0], ARM[1], pole, J.el[k], J.armRef[k]);
      // the legs: the toes never leave their place, the heels do
      const ph = min(1.1, 0.62 * smooth(0.5, 0, p.descente) * (1 - st) + 0.5 * kick + 0.35 * rise * (k ? 1 : 0.6)), ball = J.ball[k];
      ball.set(s * 17 + s * 2 * kick, 2.6 + (k ? 13 : 21) * kick, -47 + (k ? 0 : 3) - (k ? 6 : 12) * kick); J.an[k].set(s * 15.6 + s * 2 * kick, ball.y + 7.4 * cos(ph) + 11 * sin(ph), ball.z + 11 * cos(ph) - 7.4 * sin(ph));
      J.hip[k].copy(J.P); J.hip[k].x += s * 9; J.hip[k].y -= 0.8;
      pole.set(s * (0.28 + 0.4 * a), 1, -0.7); bend(J.hip[k], J.an[k], LEG[0], LEG[1], pole, J.kn[k], J.legRef[k]);
    }
    return J;
  };
}

/* ───────────── the skeleton that follows a pose */
function makeRig(group) {
  const bones = Array.from({ length: NB }, () => { const b = new THREE.Bone(); group.add(b); return b; });
  const X = V(), Y = V(), Z = V(), M = new THREE.Matrix4(), t = V(), zed = V(0, 0, 1), up = V(0, 1, 0), flat = [V(-0.13, 0, -1).normalize(), V(0.13, 0, -1).normalize()], E = new THREE.Euler(), Q = new THREE.Quaternion();
  const lay = (i, at, dir, ref) => { Y.copy(dir).normalize(); X.crossVectors(Y, ref).normalize(); Z.crossVectors(X, Y); M.makeBasis(X, Y, Z); bones[i].quaternion.setFromRotationMatrix(M); bones[i].position.copy(at); };
  const pose = (J) => {
    lay(B.bassin, J.P, J.T0, zed); lay(B.reins, J.S1, t.addVectors(J.T0, J.T1), zed); lay(B.dos, J.S1, J.T1, zed);
    lay(B.cou, J.C7, t.subVectors(J.H, J.C7), zed); lay(B.tete, J.H, J.headY, J.turn);
    // what is late: the hood lifts off the back, the hair opens like a bell, the cords fly
    const h = J.hood, w = J.hair;
    lay(B.capuche, t.copy(J.C7).addScaledVector(J.T1, 3.8 * h).setZ(J.C7.z + 1.5 * h), J.T1, zed); bones[B.capuche].quaternion.multiply(Q.setFromEuler(E.set(-0.42 * h, 0, 0)));
    for (const [i, k] of LATE) { bones[i].position.copy(J.H); bones[i].quaternion.copy(bones[B.tete].quaternion); bones[i].position.y += w * 5.2 * k; bones[i].position.z += w * 1.6 * k; bones[i].scale.set(1 + 0.34 * w * k, 1 - 0.1 * w * k, 1 + 0.26 * w * k); }
    lay(B.cordon, t.copy(J.C7).addScaledVector(J.T1, -3), J.T1, zed); bones[B.cordon].quaternion.multiply(Q.setFromEuler(E.set(0.3 * h, 0, 0)));
    for (let k = 0; k < 2; k++) {
      lay(S(k, 0), J.sh[k], J.T1, zed); lay(S(k, 1), J.sh[k], t.subVectors(J.el[k], J.sh[k]), J.armRef[k]); lay(S(k, 2), J.el[k], t.subVectors(J.wr[k], J.el[k]), J.armRef[k]);
      lay(S(k, 3), J.wr[k], J.hd[k], J.hu[k]); t.copy(J.wr[k]).addScaledVector(J.hd[k].normalize(), 8.4); lay(S(k, 4), t, J.fd[k], J.hu[k]);
      lay(S(k, 5), J.hip[k], t.subVectors(J.kn[k], J.hip[k]), J.legRef[k]); lay(S(k, 6), J.kn[k], t.subVectors(J.an[k], J.kn[k]), J.legRef[k]);
      lay(S(k, 7), J.an[k], t.subVectors(J.ball[k], J.an[k]), up); lay(S(k, 8), J.ball[k], flat[k], up);
    }
    for (let i = 0; i < MID.length; i++) { const [a, b] = MID[i]; bones[27 + i].position.copy(bones[b].position); bones[27 + i].quaternion.slerpQuaternions(bones[a].quaternion, bones[b].quaternion, 0.5); }
  };
  return { bones, pose };
}
const LATE = [[B.meches, 0.42], [B.pointes, 1]];

/* ───────────── sculpting: distance fields, a mesh drawn round them, folds */
const PERM = (() => { const r = rng(83), a = new Float32Array(4096); for (let i = 0; i < 4096; i++) a[i] = r() * 2 - 1; return a; })();
const hsh = (x, y, z) => PERM[((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) & 4095];
function noise(x, y, z) {
  const i = floor(x), j = floor(y), k = floor(z); let a = x - i, b = y - j, c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
  const l = (p, q, t) => p + (q - p) * t;
  return l(l(l(hsh(i, j, k), hsh(i + 1, j, k), a), l(hsh(i, j + 1, k), hsh(i + 1, j + 1, k), a), b), l(l(hsh(i, j, k + 1), hsh(i + 1, j, k + 1), a), l(hsh(i, j + 1, k + 1), hsh(i + 1, j + 1, k + 1), a), b), c);
}
const smin = (a, b, k) => { const h = max(0, k - abs(a - b)) / k; return min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const ell = (x, y, z, a, b, c) => { const q = hypot(x / a, y / b, z / c), n = hypot(x / (a * a), y / (b * b), z / (c * c)); return n < 1e-6 ? -min(a, b, c) : (q * (q - 1)) / n; };
/** Broad ridges, soft valleys: how thick cloth folds. 0 in the valley → 1 on the ridge. */
const fold = (u) => { const q = sin(PI * u); return (sqrt(q * q + 0.18) - 0.424) / 0.662; };
/** The small creases between the big ones; they come and go. */
const fine = (x, y, z) => sin(PI * ((y + 0.5 * x + 0.7 * z) / 6 + 1.3 * noise(x * 0.07, y * 0.07 + 20, z * 0.07))) ** 2 * (0.5 + 0.5 * noise(x * 0.06 + 30, y * 0.06, z * 0.06)) + 0.25;
const bell = (x, w) => exp(-(x * x) / (w * w));
const sst = smooth;
let T = 0, D = 0, QX = 0, QY = 0, QZ = 0; // what `seg` found: 0–1 along the bone (not clamped), distance to the axis, unit vector off the axis
function seg(x, y, z, a, b) {
  const bx = b.x - a.x, by = b.y - a.y, bz = b.z - a.z, px = x - a.x, py = y - a.y, pz = z - a.z; T = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz);
  const h = T < 0 ? 0 : T > 1 ? 1 : T; QX = px - bx * h; QY = py - by * h; QZ = pz - bz * h; D = hypot(QX, QY, QZ); const n = D || 1; QX /= n; QY /= n; QZ /= n; return h;
}
/** The surface f = 0 inside a box, cells of `c` cm (surface nets, then each point pulled onto the true surface; normals from the field: the folds are finer than the mesh). */
function sculpt(f, lo, hi, c) {
  const nx = Math.ceil((hi[0] - lo[0]) / c) + 1, ny = Math.ceil((hi[1] - lo[1]) / c) + 1, nz = Math.ceil((hi[2] - lo[2]) / c) + 1, F = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k), K = 4;
  for (let k = 0; k < nz; k += K) for (let j = 0; j < ny; j += K) for (let i = 0; i < nx; i += K) {
    const far = f(lo[0] + (i + 1.5) * c, lo[1] + (j + 1.5) * c, lo[2] + (k + 1.5) * c), skip = abs(far) > c * 5.2 + 1;
    for (let w = k; w < min(nz, k + K); w++) for (let v = j; v < min(ny, j + K); v++) for (let u = i; u < min(nx, i + K); u++) F[id(u, v, w)] = skip ? far : f(lo[0] + u * c, lo[1] + v * c, lo[2] + w * c);
  }
  const at = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let n = 0, sx = 0, sy = 0, sz = 0;
    for (let e = 0; e < 12; e++) {
      const ax = e >> 2, q = e & 1, r = (e >> 1) & 1, i0 = i + (ax === 0 ? 0 : q), j0 = j + (ax === 1 ? 0 : ax === 0 ? q : r), k0 = k + (ax === 2 ? 0 : r), a = F[id(i0, j0, k0)], b = F[id(i0 + (ax === 0), j0 + (ax === 1), k0 + (ax === 2))];
      if (a < 0 === b < 0) continue; const t = a / (a - b); n++; sx += i0 + (ax === 0 ? t : 0); sy += j0 + (ax === 1 ? t : 0); sz += k0 + (ax === 2 ? t : 0);
    }
    if (n) { at[id(i, j, k)] = P.length / 3; P.push(lo[0] + (sx / n) * c, lo[1] + (sy / n) * c, lo[2] + (sz / n) * c); }
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = F[id(i, j, k)] < 0;
    for (let ax = 0; ax < 3; ax++) {
      if (a === F[id(i + (ax === 0), j + (ax === 1), k + (ax === 2))] < 0) continue;
      const g = (u, v) => at[ax === 0 ? id(i, j - u, k - v) : ax === 1 ? id(i - v, j, k - u) : id(i - u, j - v, k)], q = [g(0, 0), g(1, 0), g(1, 1), g(0, 1)];
      if (a) I.push(q[0], q[1], q[2], q[0], q[2], q[3]); else I.push(q[0], q[2], q[1], q[0], q[3], q[2]);
    }
  }
  const N = new Float32Array(P.length), h = 0.16;
  for (let v = 0; v < P.length; v += 3) for (let it = 0; it < 2; it++) {
    const x = P[v], y = P[v + 1], z = P[v + 2], gx = (f(x + h, y, z) - f(x - h, y, z)) / (2 * h), gy = (f(x, y + h, z) - f(x, y - h, z)) / (2 * h), gz = (f(x, y, z + h) - f(x, y, z - h)) / (2 * h), n2 = max(0.2, gx * gx + gy * gy + gz * gz), n = sqrt(n2);
    if (it === 1) { N[v] = gx / n; N[v + 1] = gy / n; N[v + 2] = gz / n; }
    const s = max(-0.6 * c, min(0.6 * c, f(x, y, z) / n)) / n; P[v] -= gx * s; P[v + 1] -= gy * s; P[v + 2] -= gz * s;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(N, 3)); geo.setIndex(I); return geo;
}
/** Colour and bones, point by point. `col(x, y, z, out)`; `wts(x, y, z, put)` with put(bone, weight). */
function dress(geo, col, wts) {
  const p = geo.attributes.position, n = p.count, C = new Float32Array(n * 3), SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4), W = new Float32Array(NB), c = new THREE.Color(), add = (b, w) => { W[b] += w; };
  for (let i = 0; i < n; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); col(x, y, z, c, i); C[3 * i] = c.r; C[3 * i + 1] = c.g; C[3 * i + 2] = c.b;
    W.fill(0); wts(x, y, z, add, i); let s = 0; for (let b = 0; b < 27; b++) s += W[b]; for (let b = 0; b < 27; b++) W[b] /= s || 1;
    for (let m = 0; m < MID.length; m++) { const [a, b] = MID[m], w = min(W[a], W[b]); W[27 + m] = 2 * w; W[a] -= w; W[b] -= w; }
    let t = 0; for (let q = 0; q < 4; q++) { let best = 0; for (let b = 1; b < NB; b++) if (W[b] > W[best]) best = b; SI[4 * i + q] = best; SW[4 * i + q] = W[best]; t += W[best]; W[best] = 0; } for (let q = 0; q < 4; q++) SW[4 * i + q] /= t || 1;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(C, 3)); geo.setAttribute("skinIndex", new THREE.BufferAttribute(SI, 4)); geo.setAttribute("skinWeight", new THREE.BufferAttribute(SW, 4)); return geo;
}
/** Several indexed geometries as one (position, normal, colour); each keeps `tag` in `from`. */
function join(list) {
  let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), I = new Uint32Array(ni), from = new Uint16Array(nv); let v = 0, i = 0;
  list.forEach((g, t) => { P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); from.fill(t, v, v + g.attributes.position.count); for (let q = 0; q < g.index.count; q++) I[i++] = g.index.getX(q) + v; v += g.attributes.position.count; });
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(P, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(N, 3)); geo.setIndex(new THREE.BufferAttribute(I, 1)); return { geo, from };
}
/** A skin of rings: `ring(u, v, out)`, u along, v round (closed). */
function loft(nu, nv, ring) {
  const P = [], I = [], o = V(); for (let i = 0; i <= nu; i++) for (let j = 0; j < nv; j++) { ring(i / nu, j / nv, o); P.push(o.x, o.y, o.z); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * nv + j, b = i * nv + ((j + 1) % nv), c = a + nv, d = b + nv; I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

/** Bones by nearness: each bone a capsule, the weight melts over `soft` cm where two are as near. */
function near(list, soft) {
  const d = new Float32Array(list.length);
  return (x, y, z, add) => { let m = 1e9; list.forEach(([, a, b, r], i) => { seg(x, y, z, a, b); d[i] = D - r; m = min(m, d[i]); }); list.forEach(([b], i) => { const w = exp(-(d[i] - m) / soft); if (w > 0.004) add(b, w); }); };
}

const COL = { sweat: new THREE.Color(0xd3c9b4), creux: new THREE.Color(0x8d8069), jean: new THREE.Color(0x6e7c89), jeanUse: new THREE.Color(0x9ba7b0), jeanCreux: new THREE.Color(0x39424b), peau: new THREE.Color(0xc08f6c), levre: new THREE.Color(0xa0604c), poil: new THREE.Color(0x1e1612), poilClair: new THREE.Color(0x6b4226), semelle: new THREE.Color(0xe9e2d2), tige: new THREE.Color(0xcdc6b7), bout: new THREE.Color(0x4a4a49), chaussette: new THREE.Color(0xd6cfbf) };

/* ───────────── the garments, in the rest pose */
function sewSweat(J) {
  const ax = V().subVectors(J.C7, J.P), L = ax.length(); ax.divideScalar(L); const ny = ax.y, nz = ax.z, o1 = V().subVectors(J.S1, J.P), t1 = o1.dot(ax) / L, off = o1.z * ny - o1.y * nz; // how far the small of the back is off the straight line
  const K = [[-0.09, 16.6, 12.6], [-0.02, 18.6, 14.2], [0.12, 19.2, 14.4], [0.35, 18, 13], [0.62, 18.4, 12.6], [0.8, 17.8, 11.6], [0.92, 13, 10], [1.02, 8.4, 8], [1.12, 6.6, 6.6]];
  const at = (t, q) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const u = sst(K[i][0], K[i + 1][0], t); return mix(K[i][q], K[i + 1][q], u); };
  const trap = [0, 1].map((k) => V(J.C7.x + (k ? 5 : -5), J.C7.y - 1.5, J.C7.z + 1));
  const inner = J.armRef; let crease = 1;
  const f = (x, y, z) => {
    crease = 1;
    const py = y - J.P.y, pz = z - J.P.z, t = (py * ny + pz * nz) / L, zc = pz * ny - py * nz - (off * t * (1 - t)) / (t1 * (1 - t1)), w = at(t, 1), d0 = at(t, 2), q = hypot(x / w, zc / d0), ph = atan2(x, -zc); // ph 0 the belly
    let d = (q - 1) * (d0 + (w - d0) * min(1, abs(x) / w)) * 0.92;
    if (t < 0.75 && d < 6) {
      const nn = noise(x * 0.075, y * 0.09, z * 0.075), n2 = noise(x * 0.05 + 7, y * 0.06, z * 0.05);
      const pile = bell(t - 0.12, 0.15) * (1.15 + 0.9 * n2), f1 = fold(y / 6.8 + 0.5 * sst(-0.5, 0.5, sin(ph * 1.5 + 0.7)) + 1.5 * nn); // the cloth piles up on the lap
      const drag = 0.42 * bell(t - 0.5, 0.24) * sst(0.1, 0.9, abs(sin(ph))) * (0.7 + 0.8 * n2), f2 = fold((y * 0.7 + abs(x) * 0.5 + z * 0.7) / 9.5 + 0.7 * nn); // and pulls from the armpits
      d -= pile * (f1 - 0.6) + drag * (f2 - 0.6) + 0.35 * (fine(x, y, z) - 0.5); crease = min(1, 1 - (0.9 * pile * (1 - f1) + 0.8 * drag * (1 - f2)));
      if (ph * ph < 0.7 && t < 0.42 && t > 0.05) { const m = sst(11.5, 10.7, abs(x) + 6 * max(0, t - 0.25)) * sst(0.42, 0.4, t) * sst(0.05, 0.07, t); d -= 0.55 * m; }
    }
    if (t < 0.05) { const g = bell(t + 0.005, 0.012); d += 0.55 * g; crease = min(crease, 1 - 0.5 * g); }
    d = smax(d, (-0.075 - t) * L, 1.2); d = smax(d, (t - 1.02) * L, 1);
    for (let k = 0; k < 2; k++) {
      const s = k ? 1 : -1, sh = J.sh[k], el = J.el[k], wr = J.wr[k], rf = inner[k];
      let h = seg(x, y, z, trap[k], sh), c = D - mix(5.4, 6.8, h); d = smin(d, c, 6);
      h = seg(x, y, z, sh, el); if (D < 16) {
        const s1 = T * ARM[0], cp = -(QX * rf.x + QY * rf.y + QZ * rf.z), n = noise(x * 0.085 + 3 * s, y * 0.085, z * 0.085), sd = QX * s * 0.8 + QZ * 0.4, a = (0.5 * sst(-2, 8, s1) + 1.1 * bell(s1 - ARM[0], 8) * (0.3 + 0.7 * max(0, cp))) * (0.85 + 0.9 * n), u = fold(s1 / 7.4 + 0.5 * sst(-0.7, 0.7, sd) + 0.25 * cp + 1.4 * n);
        c = D - mix(7, 5.9, h) - a * (u - 0.55) - 0.3 * (fine(x, y, z) - 0.5); crease = mix(crease, 1 - a * 0.95 * (1 - u), sst(2.6, -1, c - d)); d = smin(d, c, 4.2);
      }
      h = seg(x, y, z, el, wr); if (D < 14) {
        const s2 = T * ARM[1], cp = -(QX * rf.x + QY * rf.y + QZ * rf.z), n = noise(x * 0.1, y * 0.1 + 5 * s, z * 0.1), sd = QX * s * 0.7 + QY * 0.6, a = (1.05 * bell(s2, 7) * (0.25 + 0.75 * max(0, cp)) + 0.95 * sst(5, 19, s2) * sst(25.5, 22.5, s2)) * (0.9 + 0.8 * n), u = fold(s2 / 6 + 0.5 * sst(-0.6, 0.6, sd) + 1.5 * n);
        c = D - mix(5.9, 5.1, h) - a * (u - 0.5) - 0.3 * (fine(x, y, z) - 0.5); crease = mix(crease, 1 - a * 0.9 * (1 - u), sst(2, -1, c - d));
        const cuff = max(D - (4 + 0.25 * sst(25, 27, s2)), abs(s2 - 26.8) - 3.4); c = smax(c, s2 - 24.2, 1.4); if (s2 > 23.2 && s2 < 24.6 && cuff < 1) crease = min(crease, 0.62);
        d = smin(d, smin(c, cuff - 0.35, 0.8), T < 0.3 ? 2.6 : 1);
      }
    }
    return d;
  };
  const lo = [-46, J.P.y - 9, -46], hi = [46, J.C7.y + 8, 24], geo = sculpt(f, lo, hi, 0.85);
  const w = near([[B.bassin, V(0, J.P.y - 6, J.P.z), V(0, J.P.y + 6, J.P.z), 15], [B.reins, V(0, J.P.y + 10, J.P.z), V(0, J.S1.y + 3, J.S1.z), 15], [B.dos, V(0, J.S1.y + 9, J.S1.z - 1), J.C7, 14.5],
    ...[0, 1].flatMap((k) => [[S(k, 0), V(J.sh[k].x * 0.45, J.sh[k].y + 2, J.sh[k].z), J.sh[k], 7.5], [S(k, 1), J.sh[k], J.el[k], 7.5], [S(k, 2), J.el[k], J.wr[k], 6.5]])], 2.4);
  return dress(geo, (x, y, z, c) => { f(x, y, z); c.copy(COL.creux).lerp(COL.sweat, clamp01(0.12 + 0.88 * crease)); }, w);
}
function sewHood(J) {
  const O = J.C7; let crease = 1;
  const f = (x, y0, z0) => {
    const y1 = y0 - O.y, z1 = z0 - O.z, y = y1 * 0.97 - z1 * 0.2, z = z1 * 0.97 + y1 * 0.2; // tilted: high on the nape, low on the throat
    const r = hypot(x / 1.08, z - 0.3), ph = atan2(x, z), back = 0.5 + 0.5 * cos(ph), n = noise(x * 0.13, y * 0.13 + 9, z * 0.13);
    let d = hypot((r - 8.9 - 0.8 * back) * 1.12, (y - 0.4 - 2.4 * back) * 0.72) - 3 - 0.9 * back; // the rolled collar
    const sag = ell(x, y + 4.5, z - 9.5, 13.2 - 0.32 * max(0, -y - 4), 11, 5.8); d = smin(d, sag, 4.5); // the bag, hanging on the back
    d = smax(d, -ell(x, y - 7.5, z - 7.2, 8, 8.4, 5.2), 1.6); // its mouth
    d = smax(d, -(hypot(x, z + 0.6) - 6.2), 0.8);
    const u = fold(hypot(x * 0.8, y - 6) / 5.6 + 1.1 * n), a = 0.95 * back * sst(3, -1, y) + 0.4; d -= a * (u - 0.55); crease = 1 - 0.8 * a * (1 - u);
    if (z > 3) { const g = bell(x, 0.35); d += 0.35 * g; crease = min(crease, 1 - 0.45 * g); }
    return d;
  };
  const geo = sculpt(f, [-17, O.y - 20, O.z - 15], [17, O.y + 11, O.z + 19], 0.8);
  return dress(geo, (x, y, z, c) => { f(x, y, z); c.copy(COL.creux).lerp(COL.sweat, clamp01(0.1 + 0.9 * crease)); if (y > O.y - 1 && hypot(x, z - O.z) < 9) c.multiplyScalar(0.8); }, (x, y, z, add) => { const b = sst(-9, 4, z - O.z); add(B.capuche, 0.15 + b); add(B.dos, 1 - b); });
}
function sewJean(J) {
  let crease = 1, use = 0;
  const f = (x, y, z) => {
    crease = 1; use = 0; const py = y - J.P.y, pz = z - J.P.z;
    let d = ell(x, py - 1, pz - 0.5, 17, 13, 12.4);
    for (let k = 0; k < 2; k++) {
      const s = k ? 1 : -1, hp = J.hip[k], kn = J.kn[k], an = J.an[k], rf = J.legRef[k];
      let h = seg(x, y, z, hp, kn), c; if (D < 18) {
        const s1 = T * LEG[0], cp = QX * rf.x + QY * rf.y + QZ * rf.z, n = noise(x * 0.075, y * 0.075 + 11 * s, z * 0.075), a = (0.95 * bell(s1 - 9, 9) * max(0, cp + 0.3) + 1.15 * bell(s1 - LEG[0] + 2, 8) * max(0, 0.3 - cp) + 0.24) * (0.9 + 0.8 * n), u = fold(s1 / 7.6 + 0.55 * QX * s + 0.3 * cp + n * 1.5);
        c = D - mix(9.7, 7.3, h) - a * (u - 0.55); { const k1 = sst(2.6, -1, c - d); crease = mix(crease, 1 - 0.85 * a * (1 - u), k1); use = mix(use, sst(0.2, 1, cp) * (0.4 + 0.6 * bell(s1 - 30, 14)), k1); } d = smin(d, c, 4);
        const sd = QX * s; if (sd > 0.5) { const e = (QX * rf.y * 0 + cp); const g = bell(e * D, 0.4) * 0.5; d += 0.28 * g; crease = min(crease, 1 - 0.7 * g); }
      }
      h = seg(x, y, z, kn, an); if (D < 15) {
        const s2 = T * LEG[1], cp = QX * rf.x + QY * rf.y + QZ * rf.z, n = noise(x * 0.085 + 5, y * 0.085, z * 0.085 + 4 * s), a = (1.1 * bell(s2 - 2, 8) * max(0, 0.3 - cp) + 1.05 * sst(20, 39, s2) + 0.28) * (0.9 + 0.8 * n), u = fold(s2 / 6.6 + 0.5 * sst(-0.7, 0.7, QX * s + 0.5 * cp) + n * 1.6);
        c = D - mix(7.3, 6.2, sst(0, 0.75, h)) - 0.7 * bell(s2 - 14, 11) * max(0, -cp) - a * (u - 0.5); const hem = s2 - 43.6; c = smax(c, hem, 0.7);
        { const k1 = sst(2, -1, c - d); crease = mix(crease, min(1, 1 - 0.75 * a * (1 - u)) - 0.28 * bell(s2 - 41.2, 0.7), k1); use = mix(use, sst(0.2, 1, cp) * bell(s2 - 2, 10), k1); } d = smin(d, c, 2.4);
      }
    }
    return d;
  };
  const geo = sculpt(f, [-36, 3, -62], [36, J.P.y + 15, 24], 1);
  const w = near([[B.bassin, V(-6, J.P.y + 3, J.P.z), V(6, J.P.y + 3, J.P.z), 11.5], ...[0, 1].flatMap((k) => [[S(k, 5), J.hip[k], J.kn[k], 8.5], [S(k, 6), J.kn[k], J.an[k], 7]])], 2.2);
  return dress(geo, (x, y, z, c) => { f(x, y, z); c.copy(COL.jean).lerp(COL.jeanUse, 0.75 * use).lerp(COL.jeanCreux, clamp01(0.95 * (1 - crease))); }, w);
}
/** The head's frame at rest: the axes of its bone. */
function headFrame(J) { const Y = J.headY.clone().normalize(), X = V().crossVectors(Y, V(0, 0, 1)).normalize(), Z = V().crossVectors(X, Y); return { X, Y, Z, O: J.H }; }
function into(fr, g) { const { X, Y, Z, O } = fr; return (x, y, z) => { const a = x - O.x, b = y - O.y, c = z - O.z; return g(a * X.x + b * X.y + c * X.z, a * Y.x + b * Y.y + c * Y.z, a * Z.x + b * Z.y + c * Z.z); }; }
const skull = (x, y, z) => ell(x, y - 2.2, z - 1.6, 7.5, 8.9, 9.2);
function sewHead(J, fr) {
  const neckA = V(0, J.C7.y - 5, J.C7.z + 0.4);
  const face = (x, y, z) => { // looks toward −z
    const ax = abs(x); let d = smin(skull(x, y, z), ell(x, y + 3.6, z + 2.6, 6.1, 8.4, 6.6), 3);
    d = smin(d, ell(x, y + 9.4, z + 6.4, 3, 2.3, 2.6), 3.2); d = smin(d, ell(ax - 3.9, y + 2.6, z + 5.6, 2.3, 2.1, 2.4), 2.4);
    d = smin(d, ell(x, y - 1.7, z + 7.5, 4.6, 1.2, 1.5), 1.6); d = smax(d, -(hypot(ax - 3.1, (y + 0.5) * 1.25, z + 10.2) - 2), 1.6); d = smin(d, ell(ax - 3.1, y + 0.6, z + 6.75, 1.55, 1.25, 1.35), 0.5);
    const t = clamp01((0.6 - y) / 4.6); d = smin(d, hypot(x * 1.15, y - 0.6 + 4.6 * t, z + 8.1 + 2.7 * t) - 0.75 - 0.45 * t, 1); d = smin(d, hypot(ax - 0.95, (y + 4.4) * 1.1, z + 9.4) - 0.72, 0.7);
    d = smin(d, ell(x, y + 6.5, z + 8.3, 2, 0.62, 0.95), 0.5); d = smin(d, ell(x, y + 7.75, z + 8.05, 1.7, 0.72, 0.95), 0.5); return d;
  }, fl = into(fr, face);
  const f = (x, y, z) => { seg(x, y, z, neckA, V0.set(J.H.x, J.H.y - 5, J.H.z + 2)); return smin(fl(x, y, z), D - 5.5, 2.6); }, V0 = V();
  const geo = sculpt(f, [-9, J.C7.y - 5, J.H.z - 13], [9, J.H.y + 13, max(J.C7.z + 7, J.H.z + 12)], 0.5);
  const paint = V(), q = into(fr, (x, y, z) => { paint.set(x, y, z); return 0; });
  return dress(geo, (x, y, z, c) => {
    q(x, y, z); const ax = abs(paint.x), py = paint.y, fz = paint.z; c.copy(COL.peau); if (fz > -5) return;
    c.lerp(COL.levre, 0.75 * sst(2.2, 1.6, ax) * bell(py + 7.1, 1.1)); c.lerp(COL.poil, 0.85 * bell(py - 1.9 + 0.25 * abs(ax - 3), 0.55) * sst(1, 1.5, ax) * sst(5.2, 4.4, ax)); c.lerp(COL.poil, 0.8 * bell(py + 1.35 - 0.12 * (ax - 3.1) ** 2, 0.3) * sst(1.6, 1.1, abs(ax - 3.1)));
  }, (x, y, z, add) => { const h = sst(J.C7.y + 2, J.H.y - 5, y); add(B.tete, h); add(B.cou, (1 - h) * sst(J.C7.y - 4, J.C7.y + 3, y) + 0.001); add(B.dos, sst(J.C7.y + 2, J.C7.y - 4, y)); });
}
/** The hair: a mass, combed, and locks laid over it from the crown, each with its own length. */
function sewHair(J, fr) {
  const mass = (x, y, z) => {
    let d = ell(x, y - 2.9, z - 2.1, 9, 10, 10.6); d = smin(d, ell(x, y + 7.5, z - 4.6, 10.6, 13.4, 7.8), 5);
    d = smax(d, -ell(x, y + 6.8, z + 12.2, 6.9, 12.2, 11.6), 1.4); // the face, open
    return smax(d, -(y + 18.5), 3);
  };
  const comb = (x, y, z) => { const d = mass(x, y, z); if (abs(d) > 3) return d; const th = atan2(x, z - 1), n = noise(x * 0.2, y * 0.09, z * 0.2); return d - 0.5 * (fold(th * 3.6 + 0.09 * y + 1.6 * n) - 0.55) - 0.15 * fold(th * 9 + n * 3); };
  const back = (x, y, z, o) => o.copy(fr.O).addScaledVector(fr.X, x).addScaledVector(fr.Y, y).addScaledVector(fr.Z, z);
  const base = sculpt(into(fr, comb), [-14, J.H.y - 22, J.H.z - 13], [14, J.H.y + 16, J.H.z + 16], 0.72);
  const r = rng(831), parts = [base], tone = [0.35], g = V(), p = V(), dir = V(), pt = V(), grad = (q, o) => { const h = 0.2; return o.set(mass(q.x + h, q.y, q.z) - mass(q.x - h, q.y, q.z), mass(q.x, q.y + h, q.z) - mass(q.x, q.y - h, q.z), mass(q.x, q.y, q.z + h) - mass(q.x, q.y, q.z - h)).normalize(); };
  const N = 140;
  for (let i = 0; i < N; i++) {
    const th = ((i * 0.618034) % 1) * 2 * PI - PI, front = abs(th) > 2.25, el = front ? 0.95 + 0.35 * r() : 0.1 + 1.15 * r() ** 0.8; // th 0 the nape, ±π the brow
    p.set(sin(th) * cos(el) * 9.5, 2.9 + sin(el) * 10.2, 2.1 + cos(th) * cos(el) * 11); const end = front ? 1.8 - 2.6 * r() - (th < 0 ? 4 : 1) * sst(2.95, 2.3, abs(th)) : -13.5 - 7 * r(), lift = 0.1 + 0.6 * r(), sw = (r() - 0.5) * 1.1, turn = r() * 6, w0 = 0.8 + 0.75 * r(), pts = [];
    for (let q = 0; q < 24; q++) {
      grad(p, g); p.addScaledVector(g, -(mass(p.x, p.y, p.z) - lift)); pts.push([p.clone(), g.clone()]); if (p.y < end) break;
      dir.set(front ? -1.05 : 0, -1, front ? -0.3 : 0).addScaledVector(g, -dir.dot(g)); dir.normalize(); pt.crossVectors(g, dir); p.addScaledVector(dir, 1.55).addScaledVector(pt, sw * sin(q * 0.62 + turn));
    }
    if (pts.length < 4) continue; const n = pts.length - 1;
    parts.push(loft(ceil(n * 1.4), 6, (u, v, o) => {
      const x = u * n, i0 = min(n - 1, floor(x)), t = x - i0, a = pts[i0], b = pts[i0 + 1], wd = w0 * sqrt(max(0, sin(PI * min(1, 0.12 + u * 0.88)))) * (1 - 0.35 * u) + 0.03; p.lerpVectors(a[0], b[0], t); g.lerpVectors(a[1], b[1], t); dir.subVectors(b[0], a[0]).normalize(); pt.crossVectors(dir, g).normalize();
      const an = v * 2 * PI; p.addScaledVector(pt, cos(an) * wd).addScaledVector(g, sin(an) * wd * 0.42 + (u > 0.75 ? (u - 0.75) * lift * 3 : 0)); back(p.x, p.y, p.z, o);
    })); tone.push(0.15 + 0.85 * r());
  }
  const { geo, from } = join(parts), loc = V(), q = into(fr, (x, y, z) => { loc.set(x, y, z); return 0; });
  return dress(geo, (x, y, z, c, i) => { q(x, y, z); c.copy(COL.poil).lerp(COL.poilClair, tone[from[i]]); c.multiplyScalar(0.62 + 0.38 * sst(-20, 4, loc.y) + (from[i] ? 0.1 : -0.12)); }, (x, y, z, add) => { q(x, y, z); const h = sst(-3.5, 5, loc.y), t = sst(-7, -17, loc.y); add(B.tete, h + 1e-4); add(B.meches, (1 - h) * (1 - t)); add(B.pointes, (1 - h) * t); });
}
function sewHand(J, k) {
  const s = k ? 1 : -1, F = J.hd[k].clone().normalize(), X = V().crossVectors(F, J.hu[k]).normalize(), U = V().crossVectors(X, F), O = J.wr[k], q = V(), a = V(), b = V(); // X toward the right hand's little finger
  const loc = (x, y, z) => { q.set(x - O.x, y - O.y, z - O.z); return q.set(q.dot(X) * s, q.dot(U), q.dot(F)); }; // x: + the little finger, y the back of the hand, z the fingers
  const len = [4.1, 4.7, 4.5, 3.5];
  const f = (x, y, z) => {
    loc(x, y, z); const px = q.x, py = q.y, pz = q.z; let d = ell(px, py + 0.25 * bell(px, 3), pz - 5.2, 3.9 + 0.05 * pz, 1.7, 5.4); d = smin(d, ell(px, py, pz + 0.5, 2.6, 1.9, 4), 2);
    for (let i = 0; i < 4; i++) { const x0 = -2.75 + 1.78 * i, l = len[i]; a.set(x0 * 0.96, 0.25, 8.3); b.set(x0 * 1.02, -0.1, 8.3 + l); let h = seg(px, py, pz, a, b), c = D - 0.92 + 0.06 * h; a.set(x0 * 0.98, -1.25, 8 + l * 1.72); h = seg(px, py, pz, b, a); c = smin(c, D - 0.84 + 0.12 * h, 0.35); d = smin(d, c, i ? 0.42 : 0.5); }
    a.set(-2.6, -0.5, 2.6); b.set(-4.5, -1, 6.2); let h = seg(px, py, pz, a, b), c = D - 1.35 + 0.25 * h; a.set(-4.1, -1.35, 9); h = seg(px, py, pz, b, a); c = smin(c, D - 1.02 + 0.14 * h, 0.4); return smin(d, c, 1.2);
  };
  const m = 20, geo = sculpt(f, [O.x - 9, O.y - 8, O.z - m], [O.x + 9, O.y + 7, O.z + 5], 0.42);
  return dress(geo, (x, y, z, c) => { loc(x, y, z); c.copy(COL.peau).lerp(COL.levre, 0.22 * sst(12, 17, q.z)); }, (x, y, z, add) => { loc(x, y, z); const t = sst(7.6, 10, q.z) * sst(-3.6, -3, q.x + 0.2 * max(0, q.z - 10)); add(S(k, 4), t); add(S(k, 3), 1 - t + 1e-4); });
}
function sewShoe(J, k) {
  const s = k ? 1 : -1, F = V(s * 0.13, 0, -1).normalize(), X = V(-F.z, 0, F.x), O = J.ball[k].clone().addScaledVector(F, -18.5).setY(0), E = [[0, 0.1], [0.6, 2.2], [2.5, 3.5], [8, 3.5], [13, 4], [19, 4.9], [23, 4.5], [26.3, 2.9], [27.6, 1.5], [28.2, 0.1]];
  const wd = (l) => { let i = 0; while (i < E.length - 2 && l > E[i + 1][0]) i++; return mix(E[i][1], E[i + 1][1], clamp01((l - E[i][0]) / (E[i + 1][0] - E[i][0]))); }, spr = (l) => 1.5 * sst(20, 29, l) ** 1.5;
  const H = [[0, 5], [1.6, 8.8], [5, 8.9], [9, 9], [12, 8.2], [16, 6], [20, 4.4], [24, 3.7], [26.6, 2.6], [28.2, 0.4]], ht = (l) => { let i = 0; while (i < H.length - 2 && l > H[i + 1][0]) i++; return mix(H[i][1], H[i + 1][1], sst(H[i][0], H[i + 1][0], l)); };
  const go = (x, y, l, o) => o.copy(O).addScaledVector(X, x + 0.5 * s * sst(6, 20, l) * 0).addScaledVector(F, l).setY(y), L = (u) => 28.2 * (0.5 - 0.5 * cos(PI * u)), pw = (c, e) => Math.sign(c) * abs(c) ** e;
  const sole = loft(44, 28, (u, v, o) => { const l = L(u), a = v * 2 * PI, w = wd(l) + 0.35 * sst(0, 2, l) * sst(28.2, 27, l); go(w * pw(cos(a), 0.55), spr(l) + 1.45 + 1.4 * pw(sin(a), 0.5), l, o); });
  const upper = loft(44, 36, (u, v, o) => { const l = 0.5 + 0.965 * L(u), a = v * 2 * PI, w = wd(l) * 0.96, h = ht(l), c = cos(a), n = sin(a); go(w * pw(c, 0.72) * (1 - 0.42 * max(0, n) * sst(20, 8, l)), spr(l) + 2 + (n > 0 ? (h - 2) * n ** 0.72 : n), l, o); });
  const laces = Array.from({ length: 5 }, (_, i) => { const l = 11.4 + i * 1.75, y = ht(l) + spr(l); return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(go(-2.5, y - 1.15, l + 0.3, V()), go(0, y + 0.95, l, V()), go(2.5, y - 1.15, l + 0.3, V())), 10, 0.36, 6); });
  const sock = loft(6, 20, (u, v, o) => { const a = v * 2 * PI, h = u * 15; o.copy(J.an[k]).lerp(J.kn[k], h / 42 - 0.06); o.x += cos(a) * 4.1; o.z += sin(a) * 4.4; });
  const { geo, from } = join([sole, upper, sock, ...laces]);
  return dress(geo, (x, y, z, c, i) => { const l = (x - O.x) * F.x + (z - O.z) * F.z, t = from[i]; if (t === 1) { c.copy(COL.tige).lerp(COL.bout, max(sst(3.6, 3.2, l) * 0.9, sst(0.35, 0.2, abs(l - 13 - 0.35 * y)) * sst(11, 12, l) * 0)); if (l > 9.6 && l < 20 && y > ht(l) + spr(l) - 0.9) c.multiplyScalar(0.55); } else c.copy(t === 2 ? COL.chaussette : COL.semelle).multiplyScalar(t === 0 && y < 0.7 + spr(l) ? 0.6 : 1); },
    (x, y, z, add, i) => { const l = (x - O.x) * F.x + (z - O.z) * F.z, t = sst(16.4, 20.4, l), n = from[i] === 2 ? sst(9, 14, y) : 0; add(S(k, 6), n); add(S(k, 8), (1 - n) * t); add(S(k, 7), (1 - n) * (1 - t) + 1e-4); });
}
/** The headset, solid, on the head's bone: hoop, forks, cups, cushions. */
function headset(bone) {
  const g = new THREE.Group(); bone.add(g); const coque = matte(0x4b5054, { rough: 0.38, env: 1.2 }), mousse = matte(0x2b2c2d, { rough: 0.9 }), filet = matte(0xe6dfd0, { rough: 0.4, env: 1 });
  // the bone's X points to the sitter's… whichever: the headset is symmetrical
  const arc = []; for (let i = 0; i <= 28; i++) { const a = PI * (i / 28); arc.push(V(cos(a) * 10.1, 2.4 + sin(a) * 11.5, 1.2)); }
  const hoop = put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc), 60, 0.85, 14), coque); hoop.geometry.scale(1, 1, 1.75); hoop.geometry.translate(0, 0, -0.9);
  const pad = put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc.slice(7, 22).map((v) => v.clone().multiplyScalar(0.955))), 30, 1, 12), mousse); pad.geometry.scale(1, 1, 1.5); pad.geometry.translate(0, 0, -0.6);
  for (const s of [-1, 1]) {
    const c = new THREE.Group(); c.position.set(s * 9.7, -0.9, 1.2); c.rotation.z = -s * Math.PI / 2 - s * 0.06; g.add(c);
    const turn = (p, m) => put(c, new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 44), m).scale.set(1.16, 1, 0.94); // the lathe's axis is out of the ear
    turn([[0, -1.6], [3.4, -1.6], [4.6, -1.2], [4.95, -0.2], [4.7, 0.8], [4.2, 1.1]], mousse); turn([[4.4, 0.6], [4.75, 0.9], [4.8, 1.7], [4.4, 2.5], [3.5, 3], [0, 3.1]], coque); turn([[3.95, 2.75], [3.98, 3.15], [3.2, 3.35], [3, 3]], filet);
  }
  g.userData.coque = coque; return g;
}

export function buildPersonne() {
  const group = new THREE.Group(), pose = makePose(), rig = makeRig(group), { bones } = rig;
  // the pose the body is sculpted in: seated, the seat half-way, the hands on the desk
  const J = pose({ descente: 0.55, elan: 0, leve: 0, debout: 0, geste: 0 }, 0); rig.pose(J); group.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones), fr = headFrame(J), id = new THREE.Matrix4();
  const hold = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 3 });
  // glass that follows the skeleton: the kit's, with the bones in its vertex shader
  const verre = glass(0xe9e4d8, { base: 0.006, rim: 0.13, power: 2.6, edge: 0.4 });
  verre.vertexShader = /* glsl */ `
    #include <common>
    #include <skinning_pars_vertex>
    varying vec3 vN; varying vec3 vV;
    void main() {
      #include <beginnormal_vertex>
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      vec3 transformed = position;
      #include <skinning_vertex>
      vec4 mv = modelViewMatrix * vec4(transformed, 1.0); vN = normalize(normalMatrix * objectNormal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv;
    }`;
  const voile = verre.clone(); Object.assign(voile.uniforms, { uAmount: verre.uniforms.uAmount, uBase: { value: 0.004 }, uRim: { value: 0.05 }, uEdge: { value: 0.05 } }); // the hair: a hundred locks, each with its lip, would blaze
  const solids = [], holds = [], ghosts = [];
  const skin = (geo, mat, { ghost = verre } = {}) => {
    const mk = (m, order) => { const o = new THREE.SkinnedMesh(geo, m); o.bind(skeleton, id); o.frustumCulled = false; o.renderOrder = order; group.add(o); return o; };
    mat.vertexColors = true; const o = mk(mat, 0); o.castShadow = o.receiveShadow = true; solids.push(o);
    const h = mk(hold, 18); h.visible = false; h.userData.ghost = !!ghost; holds.push(h); if (ghost) { const v = mk(ghost, 20); v.visible = false; ghosts.push(v); }
  };
  const peau = matte(0xffffff, { rough: 0.55, env: 0.6 }), cuir = matte(0xffffff, { rough: 0.62, env: 0.7 });
  skin(sewSweat(J), matte(0xffffff, { rough: 0.95 })); skin(sewHood(J), matte(0xffffff, { rough: 0.95 })); skin(sewJean(J), matte(0xffffff, { rough: 0.92 }));
  skin(sewHead(J, fr), peau); skin(sewHair(J, fr), matte(0xffffff, { rough: 0.6, env: 0.7 }), { ghost: voile });
  for (const k of [0, 1]) { skin(sewHand(J, k), peau); skin(sewShoe(J, k), cuir); }
  // the cords of the hood
  const cords = [-1, 1].map((s) => { const y = J.C7.y, z = J.C7.z; return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(s * 3.4, y - 1, z - 11), V(s * 4.2, y - 5, z - 14), V(s * 4.8, y - 11, z - 14.6), V(s * 4.6, y - 17 - s, z - 14.2)]), 18, 0.42, 7); });
  skin(dress(join(cords).geo, (x, y, z, c) => c.copy(COL.creux).multiplyScalar(y < J.C7.y - 15 ? 0.5 : 0.85), (x, y, z, add) => { const t = sst(J.C7.y - 1, J.C7.y - 9, y); add(B.cordon, t + 1e-3); add(B.dos, 1 - t); }), matte(0xffffff), { ghost: null });
  const casque = headset(bones[B.tete]);
  const mats = new Set(solids.map((o) => o.material)); casque.traverse((o) => { if (o.material) mats.add(o.material); });
  const at = () => { const o = new THREE.Object3D(); group.add(o); return o; }, A = { tete: at(), menton: at(), cul: at() };
  let was = 1;
  const show = (a, g) => { // solid `a`, glass `g`: a depth-only pass first, so that nothing of the inside is ever seen through either
    group.visible = a > 0.01 || g > 0.01; if (!group.visible) return;
    const thin = a < 0.995; verre.uniforms.uAmount.value = g;
    for (const o of solids) { o.visible = a > 0.01; o.castShadow = a > 0.5; o.renderOrder = thin ? 19 : 0; } casque.visible = a > 0.01;
    for (const o of holds) o.visible = thin && (a > 0.01 || o.userData.ghost); for (const o of ghosts) o.visible = g > 0.01;
    if (a !== was) { was = a; for (const m of mats) { if (m.transparent !== thin) { m.transparent = thin; m.needsUpdate = true; } m.opacity = a; } }
  };
  return {
    group, A,
    update(p, time) {
      const n = p.personne; show(n * (1 - p.xray), n * p.xray); if (!group.visible) return;
      { const k = time < 6.36 ? p.agrippe : 0, c = casque.userData.coque; c.roughness = 0.38 + 0.47 * k; c.envMapIntensity = 1.2 - 0.9 * k; c.color.setHex(0x4b5054).multiplyScalar(1 - 0.72 * k); } // the hook only: bent over the desk, the cup would throw the screen's light back at the lens
      pose(p, time); rig.pose(J);
      A.tete.position.copy(J.H); A.menton.position.set(J.H.x, J.H.y - 10, J.H.z - 8); A.cul.position.set(0, J.P.y - 9, J.P.z);
    },
  };
}
