// DOSSIER L09 — PEOPLE, whole, dressed, without a face. ONE maker for every set. docs/L09-decors.md › gens.js · docs/journal/L09-gens.md
//   makePersonne({ habit, seed, taille }) → { group, A: { tete, dos, mainG, mainD }, pose(P), habit(name) }
//       175 cm × taille, standing at the origin, looking toward +z (+x is its LEFT). pose(P) puts every joint: a pure function of P, no memory.
//       seed 0 (or none): the reference body, exactly 175 cm; any other: ± 6 cm, the build, the hair, the skin, the colours. taille < 0.9: a child (a bigger head).
//   habit    "client" · "capuche" (hood up, balaclava) · "costume" · "vigile" · "police" · "ouvrier" · "soudeur" · "masque" (1876: a leg of long drawers over the head) · "bourgeois" (1876, nightshirt) ·
//            "banquier" · "terrassier" (bare arms, dust) · "bijoutier" · "retraite" · "chaud" (what the heat watcher sees: boite.js · infra)
//   POSES    named postures (plain objects) · mele(a, b, k) between two · marche(phase, { pas, balance }) a walk (phase 1 = two steps; the planted foot does not slip if the group moves 4 × pas cm per phase: 136) ·
//            travail(phase) both hands working ahead at chest height · creuse(phase) crouched, digging · vie(P, time, seed) the same posture, breathing
//   P        { h: hips' height, x, z: hips' drift, tronc: [pitch, roll, turn], tete: [pitch, turn], mainG, mainD: [x, y, z] what the hand holds, piedG, piedD: [x, y, z] (ankles), coude: 1 elbows out }   cm, degrees
//            and, if one says so: bassin [pitch, roll, turn] added to the hips · poingG, poingD 0 open → 1 fist · pointeG, pointeD the foot's pitch (toes down; null: found from the ankle's height)
//   makeElephant() → { group, A: { dos }, pose(k) }   k 0 → 1 its weight goes from one side to the other, an ear beats, the trunk swings; 3 m at the shoulder; stands at the origin, looking toward +z
// HOW: each garment is ONE surface, the skin of a distance field (sleeves melt into the back, folds are carved in it), meshed once per habit, then bent on the graphics card by 31 bones.
//   One mesh, one matter, one draw call per person; three finenesses, picked by the distance; built the first time someone is SEEN (nothing at load); shared by all who wear the same.
import * as THREE from "three";
import { DEG, mix } from "./plan.js";
import { matiere, rng } from "./matieres.js";

/* ═════════ POSTURES ═════════ */
const REPOS = { h: 90, x: 0, z: 0, tronc: [2, 0, 0], tete: [4, 0], bassin: [0, 0, 0], mainG: [26, 79, 6], mainD: [-26, 79, 6], piedG: [10, 8, 0], piedD: [-10, 8, 1], coude: 0.3, poingG: 0.22, poingD: 0.22, pointeG: null, pointeD: null };
const P = (o) => ({ ...REPOS, ...o });
export const POSES = {
  debout: P({ x: 1, tronc: [2, 0.5, 2], tete: [5, 3], bassin: [0, -1.5, 0], piedD: [-11, 8, 4], mainD: [-26, 79, 8] }),
  bras: P({ tronc: [0, 0, 0], mainG: [9, 112, 30], mainD: [-9, 110, 31], poingG: 0.6, poingD: 0.6 }), //                                arms held in front
  ouvre: P({ h: 89, tronc: [7, 0, 9], tete: [8, -4], mainD: [-19, 146, 50], mainG: [15, 116, 33], piedD: [-9, 8, 9], piedG: [11, 8, -7], poingD: 0.55, poingG: 0.5, coude: 0.4 }), // one hand at a small door
  penche: P({ h: 85, z: -7, tronc: [36, 0, 0], tete: [14, 0], mainD: [-17, 88, 50], mainG: [16, 87, 48], piedG: [13, 8, 5], piedD: [-12, 8, -9], poingG: 0.15, poingD: 0.15 }), // bent over a table, a hole
  assis: P({ h: 48, z: -2, tronc: [5, 0, 0], tete: [6, 0], mainG: [12, 61, 34], mainD: [-12, 61, 34], piedG: [11, 8, 42], piedD: [-11, 8, 40] }),
  attache: P({ h: 48, z: -2, tronc: [11, 0, 0], tete: [20, 0], mainG: [5, 60, -26], mainD: [-5, 58, -27], piedG: [7, 8, 38], piedD: [-7, 8, 37], poingG: 0.7, poingD: 0.7, coude: 0.9 }), // seated, hands behind the chair
  porte: P({ tronc: [-7, 0, 0], tete: [6, 0], mainG: [19, 96, 31], mainD: [-19, 96, 31], poingG: 0.7, poingD: 0.7, piedG: [11, 8, 4], piedD: [-11, 8, -3] }), //                   carrying a crate against the belly
  rampe: P({ h: 38, tronc: [74, 0, 4], tete: [-56, 0], mainG: [17, 4, 66], mainD: [-17, 4, 50], piedG: [12, 9, -45], piedD: [-12, 9, -26], pointeG: 95, pointeD: 88, poingG: 0.1, poingD: 0.1, coude: 0.6 }),
  crie: P({ tronc: [-5, 0, 0], tete: [-8, 0], mainG: [12, 166, 0], mainD: [-12, 166, 0], coude: 1.3, poingG: 0.45, poingD: 0.45, piedG: [12, 8, 3], piedD: [-12, 8, -4] }), // hands to the head: a client who finds it empty
  saute: P({ h: 74, z: -6, tronc: [28, 0, 6], tete: [-6, 0], mainG: [34, 118, 40], mainD: [-30, 128, 34], piedG: [12, 34, 26], piedD: [-11, 14, -20], pointeG: 10, pointeD: 48, coude: 0.8, poingG: 0.2, poingD: 0.2 }), // over the sill, gone
};
export function mele(a, b, k) {
  const o = {};
  for (const n in a) { const u = a[n], v = b[n] ?? u; o[n] = Array.isArray(u) ? u.map((w, i) => mix(w, v[i], k)) : u == null || v == null ? (k < 0.5 ? a[n] ?? null : b[n] ?? null) : mix(u, v, k); }
  return o;
}
const frac = (x) => x - Math.floor(x), S01 = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const APPUI = 0.58; // the share of a cycle a foot stays on the ground
/** One foot of the walk: u 0 the heel strikes ahead → APPUI the toes leave → 1. Writes [ankle y, ankle z, pitch]. */
function foulee(u, pas, o) {
  const v = 4 * pas, deb = 0.5 * v * APPUI, pose = (t, out) => { // t in the stance: the sole does not slide
    const z = deb - v * t, f = t < 0.09 ? -17 * (1 - S01(0, 0.09, t)) : 50 * S01(0.3, APPUI, t) ** 1.25, r = f * DEG, c = Math.cos(r), s = Math.sin(r);
    if (f < 0) { out[0] = 8 * c - 5 * s; out[1] = z - 5 + 8 * s + 5 * c; } else { out[0] = 1 + 7 * c + 11 * s; out[1] = z + 11 + 7 * s - 11 * c; } out[2] = f; return out;
  };
  if (u < APPUI) return pose(u, o);
  const t = (u - APPUI) / (1 - APPUI), [y0, z0] = pose(APPUI - 1e-6, o), a = y0, b = z0, [y1, z1] = pose(0, o), T = 1 - APPUI, m0 = -v * T * 0.55, m1 = -v * T * 0.35, t2 = t * t, t3 = t2 * t;
  o[1] = (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * z1 + (t3 - t2) * m1;
  o[0] = mix(a, y1, S01(0.1, 1, t)) + 5.5 * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (1 - t); o[2] = mix(50, -17, S01(0.02, 0.85, t)); return o;
}
export function marche(f, { pas = 34, balance = 18 } = {}) {
  const u = frac(f), g = foulee(u, pas, [0, 0, 0]), d = foulee(frac(u + 0.5), pas, [0, 0, 0]), c = Math.cos(2 * Math.PI * u), k = pas / 34, r = 2 * Math.PI * (u - 0.29);
  return P({
    h: 87.9 - 1.6 * k * Math.cos(4 * Math.PI * (u - 0.04)), x: 1.9 * Math.cos(r), tronc: [4 + 2 * k, 1.3 * Math.cos(r), 5 * c * k], bassin: [0, -2.4 * Math.cos(r), -8 * c * k], tete: [1, -4 * c * k],
    piedG: [8.5, g[0], g[1]], piedD: [-8.5, d[0], d[1]], pointeG: g[2], pointeD: d[2],
    mainG: [26 - 3 * Math.max(0, -c), 79 + 4 * k * Math.max(0, -c) + 1.5 * Math.abs(c), 7 - balance * 1.15 * c], mainD: [-26 + 3 * Math.max(0, c), 79 + 4 * k * Math.max(0, c) + 1.5 * Math.abs(c), 7 + balance * 1.15 * c],
  });
}
export const travail = (f) => { const s = Math.sin(f * 6.2832), c = Math.cos(f * 6.2832); return P({ h: 88, tronc: [13 + 1.5 * s, 1.5 * s, 6 * s], tete: [12, -3 * s], mainD: [-13, 118 + 5 * s, 47 + 4 * c], mainG: [14, 107 + 1.5 * c, 42 + 2 * s], piedG: [12, 8, 11], piedD: [-12, 8, -9], poingG: 0.9, poingD: 0.95 }); };
/** On the knees, in a gut 90 cm high: the back flat, the head up, one arm ahead (all of it under 84 cm). */
export const creuse = (f) => { const s = Math.sin(f * 6.2832), c = Math.cos(f * 6.2832); return P({ h: 37 + c, z: -8 + 3 * s, tronc: [75 + 3 * s, 0, 8 * s], tete: [-56, -4 * s], mainD: [-14, 34 + 9 * c, 71 + 9 * s], mainG: [13, 16 + 5 * c, 60 - 5 * s], piedG: [12, 9, -31], piedD: [-12, 9, -42], pointeG: 86, pointeD: 92, poingG: 0.95, poingD: 0.95, coude: 0.9 }); };
/** Someone who waits is never a statue: breath, weight, head. */
export function vie(p, time, seed = 0) { const a = time * 1.5 + seed * 2.1, b = time * 0.62 + seed * 1.3, s = Math.sin(b); return { ...p, x: p.x + 1.1 * s, h: p.h - 0.25 * Math.abs(s), tronc: [p.tronc[0] + 0.7 * Math.sin(a), p.tronc[1] - 0.8 * s, p.tronc[2] + 1.2 * Math.sin(b * 0.7)], tete: [p.tete[0] + 1.6 * Math.sin(b * 0.9 + 1), p.tete[1] + 5 * Math.sin(b * 0.53 + seed)] }; }

/* ═════════ SMALL MATHS ═════════ */
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { abs, min, max, hypot: hyp, exp, sqrt, sin, cos, atan2, PI } = Math;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), ss = S01, gauss = (x, c, w) => exp(-(((x - c) / w) ** 2));
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; }, smax = (a, b, k) => -smin(-a, -b, k);
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const soft = (a) => a * a * a * (a * (a * 6 - 15) + 10);
function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), a = soft(x - X), b = soft(y - Y), c = soft(z - Z);
  return mix(mix(mix(hash(X, Y, Z), hash(X + 1, Y, Z), a), mix(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), a), b), mix(mix(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), a), mix(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), a), b), c);
}
/** A fold of cloth: a rounded ridge between two sharper valleys. */
const fold = (x, y, z) => { const n = noise(x, y, z) * 2 - 1; return 0.5 - 1.25 * sqrt(n * n + 0.012); };
const el = (x, y, z, a, b, c) => (hyp(x / a, y / b, z / c) - 1) * min(a, b, c);
const cone = (X, Y, Z, ax, ay, az, bx, by, bz, r0, r1) => { const dx = bx - ax, dy = by - ay, dz = bz - az, t = clamp(((X - ax) * dx + (Y - ay) * dy + (Z - az) * dz) / (dx * dx + dy * dy + dz * dz)); return hyp(X - ax - dx * t, Y - ay - dy * t, Z - az - dz * t) - mix(r0, r1, t); };
const pave = (x, y, z, a, b, c, r) => { const X = abs(x) - a + r, Y = abs(y) - b + r, Z = abs(z) - c + r; return hyp(max(X, 0), max(Y, 0), max(Z, 0)) + min(max(X, Y, Z), 0) - r; };
/** Smooth table: y → the column c. */
const table = (rows) => (y, c) => {
  let i = 0; while (i < rows.length - 2 && y > rows[i + 1][0]) i++;
  const a = rows[max(0, i - 1)][c], b = rows[i][c], d = rows[i + 1][c], e = rows[min(rows.length - 1, i + 2)][c], t = clamp((y - rows[i][0]) / (rows[i + 1][0] - rows[i][0]));
  return b + 0.5 * t * (d - a + t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a)));
};

/* ═════════ THE SKELETON (cm), looking toward +z. Side 0: its left (+x), side 1: its right ═════════ */
const N = 31, PEL = 0, BEL = 1, CHE = 2, NEC = 3, HEA = 4, THI = 5, SHI = 7, FOO = 9, TOE = 11, UPP = 13, FOR = 15, HAN = 17, FA = 19, FB = 21, THU = 23, ELB = 25, KNE = 27, HPM = 29;
const DH = 1.5, HIP_X = 9, THIGH = 42, SHIN = 41.9, UPPER = 29.5, FORE = 26, GRIP = 8.6, SHX = 16.6, SHY = 22.8, HS = 1.62, KNUCKLE = 4.9 * HS, PHAL = 2.7 * HS, THUMB0 = [1.8 * HS, 1.4 * HS, 0.4 * HS];
const REST_CURL = [20 * DEG, 40 * DEG], THUMB_REST = V(0.5, 0.76, 0.36).normalize(), ONE = V(1, 1, 1), ZERO = [0, 0, 0];
const REST = P({ tronc: ZERO, tete: ZERO, mainG: [38, 86, 16], mainD: [-38, 86, 16], piedG: [10.5, 8, 0], piedD: [-10.5, 8, 0], pointeG: 0, pointeD: 0, coude: 0.3, poingG: 0, poingD: 0 });

const eul = new THREE.Euler(), e1 = V(), e2 = V(), e3 = V(), al = V(), sd = V(), md = V(), en = V(), tg = V(), pole = V(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), basis = new THREE.Matrix4(), hx = V(1, 0, 0);
const turn = (q, yaw, pitch, roll) => q.setFromEuler(eul.set(pitch * DEG, yaw * DEG, roll * DEG, "YXZ"));
function squelette() {
  const pos = Array.from({ length: N }, () => V()), rot = Array.from({ length: N }, () => new THREE.Quaternion()), M = Array.from({ length: N }, () => new THREE.Matrix4()), sho = [V(), V()], hip = [V(), V()];
  let ref = null; // the rest rotations, inverted: the half-way bones turn between two of them
  const child = (b, parent, x, y, z) => pos[b].set(x, y, z).applyQuaternion(rot[parent]).add(pos[parent]);
  const lay = (b, from, to) => { pos[b].copy(from); e2.subVectors(to, from).normalize(); e3.copy(sd).addScaledVector(e2, -sd.dot(e2)).normalize(); e1.crossVectors(e2, e3); rot[b].setFromRotationMatrix(basis.makeBasis(e1, e2, e3)); };
  const limb = (from, target, a, b) => { // → md the joint, en the end, sd the side it points to (in: pole)
    const d = clamp(al.subVectors(target, from).length(), abs(a - b) + 4, a + b - 0.12); al.normalize(); const f = (a * a - b * b + d * d) / (2 * d);
    sd.copy(pole).addScaledVector(al, -pole.dot(al)).normalize(); md.copy(from).addScaledVector(al, f).addScaledVector(sd, sqrt(max(0, a * a - f * f))); en.copy(from).addScaledVector(al, d);
  };
  const moitie = (b, at, up, low) => { pos[b].copy(at); if (!ref) { rot[b].identity(); return; } qa.multiplyQuaternions(rot[up], ref[up]); qb.multiplyQuaternions(rot[low], ref[low]); rot[b].copy(qa.slerp(qb, 0.5)); };
  /** `t` the size a seed gives: hands and feet land where P says, whatever it is. `gros` the head of a child. */
  function dresse(p, t = 1, gros = 1) {
    const [pi, ro, ya] = p.tronc, ba = p.bassin ?? ZERO, pied = [p.piedG, p.piedD], main = [p.mainG, p.mainD], pointe = [p.pointeG, p.pointeD], poing = [p.poingG ?? 0.35, p.poingD ?? 0.35], out = p.coude ?? 0.3;
    let h = p.h + DH; // the hips never stand higher than the legs reach
    for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, dx = p.x + s * HIP_X - pied[i][0] / t, dz = p.z - pied[i][2] / t, r = 83.75 ** 2 - dx * dx - dz * dz; if (r > 900) h = min(h, pied[i][1] / t + sqrt(r)); }
    const yb = 0.3 * ya + ba[2]; pos[PEL].set(p.x, h, p.z); turn(rot[PEL], yb, 0.5 * pi + ba[0], 0.3 * ro + ba[1]);
    child(BEL, PEL, 0, 10.2, -0.3); turn(rot[BEL], 0.6 * ya + 0.5 * ba[2], 0.8 * pi + 0.4 * ba[0], 0.7 * ro);
    child(CHE, BEL, 0, 13.3, 0); turn(rot[CHE], ya, 1.12 * pi, 1.15 * ro);
    child(NEC, CHE, 0, 31, -1.6); turn(rot[NEC], ya + 0.45 * p.tete[1], 1.06 * pi + 0.5 * p.tete[0], 0.6 * ro);
    child(HEA, NEC, 0, 7.2, 0.8); turn(rot[HEA], ya + p.tete[1], pi + p.tete[0], 0.2 * ro);
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, m = -s;
      // — the leg
      hip[i].set(s * HIP_X, 0, 0).applyQuaternion(rot[PEL]).add(pos[PEL]); tg.set(pied[i][0] / t, pied[i][1] / t, pied[i][2] / t);
      qc.setFromAxisAngle(ONE.set(0, 1, 0), (yb * 0.6 + s * 7) * DEG); pole.set(s * 0.06, 0.1, 1).applyQuaternion(qc); limb(hip[i], tg, THIGH, SHIN);
      lay(THI + i, hip[i], md); lay(SHI + i, md, en); pos[KNE + i].copy(md); moitie(KNE + i, md, THI + i, SHI + i); moitie(HPM + i, hip[i], PEL, THI + i);
      const f = pointe[i] ?? (en.y > 9 ? Math.asin(clamp((en.y - 8.5) / 14, 0, 0.8)) / DEG : 0); pos[FOO + i].copy(en); turn(rot[FOO + i], yb * 0.6 + s * 7, f, 0);
      child(TOE + i, FOO + i, s * 0.6, -6.4, 10.4); rot[TOE + i].copy(rot[FOO + i]).multiply(qa.setFromAxisAngle(hx, -clamp(f, 0, 55) * DEG * (1 - ss(3, 7, pos[TOE + i].y))));
      // — the arm: the shoulder rises and comes forward with it, the hand goes on from the forearm
      tg.set(main[i][0] / t, main[i][1] / t, main[i][2] / t); sho[i].set(s * SHX, SHY, -1.4).applyQuaternion(rot[CHE]).add(pos[CHE]); al.subVectors(tg, sho[i]).normalize();
      const up = al.dot(e1.set(0, 1, 0).applyQuaternion(rot[CHE])), av = al.dot(e1.set(0, 0, 1).applyQuaternion(rot[CHE]));
      sho[i].set(s * (SHX - 1.8 * ss(0, 1, up)), SHY + 5.5 * ss(-0.3, 0.95, up), -1.4 + 2.8 * max(0, av)).applyQuaternion(rot[CHE]).add(pos[CHE]);
      qc.setFromAxisAngle(ONE.set(0, 1, 0), ya * DEG); pole.set(s * (0.12 + out), -1, -0.85).applyQuaternion(qc); limb(sho[i], tg, UPPER, FORE + GRIP);
      e2.subVectors(en, md).normalize(); en.copy(md).addScaledVector(e2, FORE); lay(UPP + i, sho[i], md); lay(FOR + i, md, en); moitie(ELB + i, md, UPP + i, FOR + i);
      e2.subVectors(en, md).normalize(); e3.set(-s, -0.4, -0.3).applyQuaternion(qc); e3.addScaledVector(e2, -e3.dot(e2)).normalize(); e1.crossVectors(e2, e3); pos[HAN + i].copy(en); rot[HAN + i].setFromRotationMatrix(basis.makeBasis(e1, e2, e3));
      const k = poing[i], w = ref ? 1 : 0;
      child(FA + i, HAN + i, 0, KNUCKLE, 0.1); rot[FA + i].copy(rot[HAN + i]).multiply(qa.setFromAxisAngle(hx, w ? mix(10, 78, k) * DEG : REST_CURL[0]));
      child(FB + i, FA + i, 0, PHAL, 0); rot[FB + i].copy(rot[FA + i]).multiply(qa.setFromAxisAngle(hx, w ? mix(16, 98, k) * DEG : REST_CURL[1]));
      child(THU + i, HAN + i, m * THUMB0[0], THUMB0[1], THUMB0[2]); e1.copy(THUMB_REST); if (w) e1.lerp(e3.set(0.12, 0.7, 0.72), ss(0.3, 1, k)).normalize(); e1.x *= m; e2.copy(THUMB_REST); e2.x *= m; rot[THU + i].copy(rot[HAN + i]).multiply(qb.setFromUnitVectors(e2, e1));
    }
    ONE.set(1, 1, 1); for (let b = 0; b < N; b++) M[b].compose(pos[b], rot[b], b === HEA && gros !== 1 ? ONE.setScalar(gros) : ONE.set(1, 1, 1)); ONE.set(1, 1, 1);
  }
  return { pos, rot, M, sho, hip, dresse, reference(r) { ref = r; } };
}

/* ═════════ FROM A FIELD TO A SKIN: surface nets on the blocks the surface crosses ═════════ */
function polygonise(f, lo, hi, h) {
  const B = 5, size = (a) => Math.ceil((hi[a] - lo[a]) / h / B) * B + 1, nx = size(0), ny = size(1), nz = size(2);
  const F = new Float32Array(nx * ny * nz).fill(99), at = (i, j, k) => i + nx * (j + ny * k), half = (B * h) / 2, reach = half * 3 + 0.8, live = [];
  for (let K = 0; K < nz - 1; K += B) for (let J = 0; J < ny - 1; J += B) for (let I = 0; I < nx - 1; I += B) {
    if (abs(f(lo[0] + I * h + half, lo[1] + J * h + half, lo[2] + K * h + half)) > reach) continue;
    live.push(I, J, K); for (let k = K; k <= K + B; k++) for (let j = J; j <= J + B; j++) for (let i = I; i <= I + B; i++) { const a = at(i, j, k); if (F[a] === 99) F[a] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h); }
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), Q = [], index = [], v = new Float64Array(8);
  const cells = (visit) => { for (let b = 0; b < live.length; b += 3) for (let k = live[b + 2]; k < live[b + 2] + B; k++) for (let j = live[b + 1]; j < live[b + 1] + B; j++) for (let i = live[b]; i < live[b] + B; i++) visit(i, j, k); };
  cells((i, j, k) => {
    let m = 0; for (let c = 0; c < 8; c++) { v[c] = F[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]; if (v[c] < 0) m |= 1 << c; }
    if (m === 0 || m === 255) return; let x = 0, y = 0, z = 0, n = 0;
    for (let c = 0; c < 8; c++) for (let a = 1; a < 8; a <<= 1) { if (c & a) continue; const d = c | a; if (v[c] < 0 === v[d] < 0) continue; const t = v[c] / (v[c] - v[d]); x += (c & 1) + (a === 1 ? t : 0); y += ((c >> 1) & 1) + (a === 2 ? t : 0); z += (c >> 2) + (a === 4 ? t : 0); n++; }
    id[at(i, j, k)] = Q.length / 3; Q.push(lo[0] + (i + x / n) * h, lo[1] + (j + y / n) * h, lo[2] + (k + z / n) * h);
  });
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) index.push(a, c, b, a, d, c); else index.push(a, b, c, a, c, d); };
  cells((i, j, k) => {
    const o = F[at(i, j, k)] < 0;
    if (j && k && o !== F[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !o);
    if (i && k && o !== F[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !o);
    if (i && j && o !== F[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !o);
  });
  const pos = new Float32Array(Q), nor = new Float32Array(Q.length), e = h * 0.45; // each point brought onto the surface, its normal read in the field: the folds stay crisp, even coarse
  for (let q = 0; q < pos.length; q += 3) {
    let x = pos[q], y = pos[q + 1], z = pos[q + 2], gx = 0, gy = 0, gz = 0, g = 1;
    for (let it = 0; it < 2; it++) { gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e); g = hyp(gx, gy, gz) || 1; if (it) break; const s = clamp((f(x, y, z) * 2 * e) / g, -h * 0.5, h * 0.5) / g; x -= gx * s; y -= gy * s; z -= gz * s; }
    pos[q] = x; pos[q + 1] = y; pos[q + 2] = z; if (g < 1e-5 || g === 1 && gx === 0 && gz === 0) { gy = g = 1; gx = gz = 0; } nor[q] = gx / g; nor[q + 1] = gy / g; nor[q + 2] = gz / g;
  }
  return { pos, nor, index };
}
/** Where one skin leaves for two bones (the armpit) its weights spread along the cloth, neighbour to neighbour: a raised arm draws a web of folds, it does not tear the coat. */
function detend(all, nb, pos, index, where, turns) {
  const n = pos.length / 3, on = [], slot = new Int32Array(n).fill(-1), m = new Float32Array(n);
  for (let q = 0; q < n; q++) { m[q] = where(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]); if (m[q] > 0.01) { slot[q] = on.length; on.push(q); } }
  const near = on.map(() => new Set()); for (let t = 0; t < index.length; t += 3) for (let a = 0; a < 3; a++) { const i = index[t + a], j = index[t + ((a + 1) % 3)]; if (slot[i] >= 0) near[slot[i]].add(j); if (slot[j] >= 0) near[slot[j]].add(i); }
  const list = near.map((s) => [...s]), next = new Float32Array(on.length * nb);
  for (let it = 0; it < turns; it++) {
    for (let k = 0; k < on.length; k++) { const q = on[k], L = list[k]; for (let b = 0; b < nb; b++) { let v = 0; for (const j of L) v += all[j * nb + b]; next[k * nb + b] = mix(all[q * nb + b], v / L.length, m[q] * 0.8); } }
    for (let k = 0; k < on.length; k++) for (let b = 0; b < nb; b++) all[on[k] * nb + b] = next[k * nb + b];
  }
}
/** What a field says of the point it was last asked about: its zone (ZONE), its tone. */
let zn = 0, tn = 1;
/** `poids(x, y, z, W)` writes the share of each bone; `autour` the fields that may shade it (hollows, armpits, hems). */
function peau(f, [lo, hi], h, poids, autour, { nb = N, relax = null, tours = 40, ao = [[1.1, 0.3], [3.2, 0.17], [7, 0.07]] } = {}) {
  const { pos, nor, index } = polygonise(f, lo, hi, h), n = pos.length / 3, all = new Float32Array(n * nb), W = new Float64Array(nb), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), zone = new Uint8Array(n), tone = new Float32Array(n);
  for (let q = 0; q < n; q++) { W.fill(0); poids(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2], W); let s = 0; for (let b = 0; b < nb; b++) s += W[b]; for (let b = 0; b < nb; b++) all[q * nb + b] = W[b] / (s || 1); }
  if (relax) detend(all, nb, pos, index, relax, Math.round(tours / (h * h)));
  for (let q = 0; q < n; q++) {
    const x = pos[q * 3], y = pos[q * 3 + 1], z = pos[q * 3 + 2]; let sum = 0; for (let b = 0; b < nb; b++) W[b] = all[q * nb + b];
    for (let s = 0; s < 4; s++) { let m = 0; for (let b = 1; b < nb; b++) if (W[b] > W[m]) m = b; si[q * 4 + s] = m; sw[q * 4 + s] = max(0, W[m]); sum += sw[q * 4 + s]; W[m] = -1; }
    for (let s = 0; s < 4; s++) sw[q * 4 + s] /= sum;
    let o = 1; for (const [d, k] of ao) o -= k * clamp((d - autour(x + nor[q * 3] * d, y + nor[q * 3 + 1] * d, z + nor[q * 3 + 2] * d)) / d, 0, 1.4);
    zn = 0; tn = 1; f(x, y, z); zone[q] = zn; tone[q] = tn * clamp(o, 0.3, 1);
  }
  return { pos, nor, index, si, sw, zone, tone };
}
function assemble(list) { // several skins, one geometry
  let n = 0, m = 0; for (const s of list) { n += s.zone.length; m += s.index.length; }
  const o = { pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), si: new Uint16Array(n * 4), sw: new Float32Array(n * 4), zone: new Uint8Array(n), tone: new Float32Array(n), index: new Uint32Array(m) }; let a = 0, b = 0;
  for (const s of list) { o.pos.set(s.pos, a * 3); o.nor.set(s.nor, a * 3); o.si.set(s.si, a * 4); o.sw.set(s.sw, a * 4); o.zone.set(s.zone, a); o.tone.set(s.tone, a); for (let i = 0; i < s.index.length; i++) o.index[b + i] = s.index[i] + a; a += s.zone.length; b += s.index.length; }
  return o;
}
function geometrie(o, mat) {
  const g = new THREE.BufferGeometry(), put = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(a, k)), n = o.zone.length, m = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { m[i * 2] = mat[o.zone[i]][0]; m[i * 2 + 1] = mat[o.zone[i]][1]; }
  put("position", o.pos, 3); put("normal", o.nor, 3); put("skinIndex", o.si, 4); put("skinWeight", o.sw, 4); put("aMat", m, 2); g.setIndex(new THREE.BufferAttribute(o.index, 1)); g.userData = { zone: o.zone, tone: o.tone }; return g;
}

/* ═════════ THE ZONES: a colour each (the habit's), a roughness, how much it is cloth ═════════ */
const HAUT = 0, COL = 1, CHEMISE = 2, ACCENT = 3, BAS = 4, SOULIER = 5, SEMELLE = 6, PEAU = 7, CHEVEUX = 8, COIFFE = 9, BORD = 10, BANDE = 11, NOIR = 12, CUIR = 13;
const ZONE = [[0.94, 1], [0.92, 0.9], [0.86, 0.7], [0.7, 0.4], [0.95, 1], [0.5, 0.3], [0.8, 0.25], [0.62, 0.12], [0.72, 0.3], [0.8, 0.5], [0.7, 0.4], [0.45, 0.2], [0.97, 0.5], [0.62, 0.5]];

/* ═════════ THE CUTS. Shape only; the colours are below. y in cm, on the reference body ═════════ */
// hem the bottom · am ample · jupe the flare under the hips · sl the sleeve's end along the arm (55.5 the wrist) · rs a wider sleeve · bord the ribbed band · col the collar · vy the bottom of its V · plis how much it creases
const COUPES = {
  blouson: { hem: 86, am: 1.6, jupe: 0, sl: 54.5, rs: 0.5, bord: 6, poignet: 5, col: "chemise", zip: 1, plis: 1.1, poches: 1 },
  uniforme: { hem: 88, am: 1.3, jupe: 0, sl: 54.5, rs: 0.3, bord: 5, poignet: 4, col: "montant", zip: 1, plis: 0.9, poches: 2, ceinture: 1 },
  chantier: { hem: 80, am: 1.8, jupe: 0.02, sl: 54, rs: 0.7, bord: 0, poignet: 4, col: "chemise", zip: 1, plis: 1.1, poches: 2, bandes: 1 },
  tablier: { hem: 82, am: 1.4, jupe: 0.02, sl: 54.5, rs: 0.6, bord: 0, poignet: 3, col: "chemise", zip: 0, plis: 1, tablier: 1 },
  sweat: { hem: 84, am: 2.4, jupe: 0, sl: 54.5, rs: 1, bord: 6, poignet: 5.5, col: "capuche", plis: 1.35, kangourou: 1 },
  veste: { hem: 77, am: 1.0, jupe: 0.05, sl: 54, rs: 0.35, bord: 0, poignet: 0, col: "revers", vy: 113, plis: 0.62, fente: 1, boutons: [110, 101], poches: 3 },
  redingote: { hem: 56, am: 1.0, jupe: 0.13, sl: 54, rs: 0.3, bord: 0, poignet: 0, col: "revers", vy: 122, plis: 0.7, fente: 1, boutons: [118, 109, 100], ventre: 5 },
  gilet: { hem: 90, am: 0.6, jupe: 0, sl: 53.5, rs: 0.8, bord: 0, poignet: 4, col: "revers", vy: 121, plis: 0.8, boutons: [117, 111, 105, 99], gilet: 1, ventre: 1.5 },
  parka: { hem: 74, am: 2.4, jupe: 0.05, sl: 54, rs: 0.9, bord: 0, poignet: 3, col: "chemise", zip: 1, plis: 1.2, poches: 3, ventre: 3 },
  tee: { hem: 86, am: 1.0, jupe: 0, sl: 18, rs: 0.9, bord: 0, poignet: 0, col: "rond", plis: 1.15 },
  nuit: { hem: 34, am: 2.1, jupe: 0.06, sl: 53, rs: 1.6, bord: 0, poignet: 4, col: "officier", plis: 1.5, longs: 1 },
  lisse: { hem: 87, am: 0.7, jupe: 0, sl: 54.5, rs: 0, bord: 0, poignet: 0, col: "rond", plis: 0.35, sansPoignet: 1 },
  manteau: { hem: 50, am: 2.8, jupe: 0.1, sl: 54, rs: 1.1, bord: 0, poignet: 0, col: "revers", vy: 126, plis: 1.3, fente: 1, boutons: [120, 110, 100], longs: 0.6 },
};
const HABITS = {
  client: { haut: "blouson", tete: "nue", pal: [[0xa08a68, 0x46505c], [0x7f8b8c, 0x3d4148], [0x75665a, 0x4a5058], [0xb9ad98, 0x5b5348]], cheveux: ["court", "long", "chignon", "court"] },
  capuche: { haut: "sweat", tete: "cagoule", coiffe: "capuche", pal: [[0x666c74, 0x414852], [0x6a5f54, 0x33383f], [0x46505f, 0x41444a], [0x5b6156, 0x383b40]], chemise: 0x1b1d20, accent: 0xcfc9bb },
  costume: { haut: "veste", tete: "nue", pal: [[0x4a515e, 0x444b57], [0x6a665f, 0x625e57], [0x38404e, 0x343b48]], chemise: 0xcfcabf, accent: 0x7b3b34, cheveux: ["court", "chignon", "court", "gris"] },
  vigile: { haut: "uniforme", tete: "nue", coiffe: "casquette", pal: [[0x4b525c, 0x363b43], [0x454b52, 0x34383e]], accent: 0x6d7376, coif: 0x3a4049, cheveux: ["court"] },
  police: { haut: "uniforme", tete: "nue", coiffe: "kepi", pal: [[0x363e4c, 0x2f343d]], accent: 0x72777a, coif: 0x2e3541, cheveux: ["court", "chignon"] },
  ouvrier: { haut: "chantier", tete: "nue", coiffe: "casque", pal: [[0x8f835c, 0x57606a], [0x87857a, 0x4d545c], [0x8f7a56, 0x505058]], accent: 0x6c6f70, coif: 0xbdb59f, bande: 0xc4c4ba, cheveux: ["court"] },
  soudeur: { haut: "tablier", tete: "nue", coiffe: "soudeur", pal: [[0x6b7681, 0x4b525b]], coif: 0x3b3f43, cuir: 0x786350, cheveux: ["court"] },
  masque: { haut: "manteau", tete: "cagoule", coiffe: "calecon", pal: [[0x5d4c3c, 0x433b34], [0x4a4a4c, 0x3b3936], [0x6d5b43, 0x3f3a35], [0x524539, 0x4a443c]], chemise: 0xb5a68c, accent: 0x8a7a5a, coif: 0x8b8272 },
  bourgeois: { haut: "nuit", tete: "nue", pal: [[0xb8ae98, 0xaaa18c], [0xa5a49c, 0x9a958a], [0xb3a280, 0xa3977c], [0x98a0a4, 0x9a9384]], coif: 0xb9ad94, accent: 0xd8d0be, soulier: 0x6d4a3a, cheveux: ["nuit", "chignon", "gris", "nuit", "long", "chignon", "court"], coiffes: ["nuit", null, null, "nuit", null, null, null] },
  banquier: { haut: "redingote", tete: "nue", coiffe: "melon", pal: [[0x453f3a, 0x6a6257], [0x3b3f45, 0x57534c]], chemise: 0xcdc6b6, accent: 0x6e3a30, coif: 0x2e2a27, cheveux: ["gris"] },
  terrassier: { haut: "tee", tete: "nue", pal: [[0xb9ae98, 0x5f6068], [0x7d8a90, 0x5d564b], [0xa5866a, 0x4e545c], [0x8f8f84, 0x57504a]], coif: 0x6d4a3a, sale: 1, cheveux: ["court", "bonnet", "court"], coiffes: [null, "bonnet", null] },
  bijoutier: { haut: "gilet", tete: "nue", pal: [[0x5d5148, 0x4a4844]], chemise: 0xc9c2b1, accent: 0x7a6a3c, cheveux: ["gris"] },
  retraite: { haut: "parka", tete: "nue", coiffe: "plate", pal: [[0x8d8270, 0x66615a], [0x6f7a84, 0x5e5a53]], accent: 0x6c6658, coif: 0x7b7466, cheveux: ["gris"], voute: 7 },
  chaud: { haut: "lisse", tete: "nue", pal: [[0, 0]], cheveux: ["court"] },
};
const POIL = [0x3a2a20, 0x1f1a17, 0x6d4f35, 0x8c7350, 0x54382a], TEINT = [0xc39a7c, 0xa87c5e, 0xd0a98c, 0x8a6248, 0xb98d6f];

/* ═════════ THE CLOTH, THE SKIN: every field, on the rest posture ═════════ */
let corps = null, REF = null;
function sculpteur() {
  if (corps) return corps;
  const R = squelette(); R.dresse(REST); REF = { inv: R.M.map((m) => m.clone().invert()), rot: R.rot.map((q) => q.clone().invert()) };
  const seg = (a, b) => { const d = V().subVectors(b, a), L = d.length(); return { a: a.clone(), b: b.clone(), d: d.divideScalar(L), L }; };
  let T = 0; const far = (s, x, y, z) => { const px = x - s.a.x, py = y - s.a.y, pz = z - s.a.z, t = (px * s.d.x + py * s.d.y + pz * s.d.z) / s.L; T = t; const k = clamp(t) * s.L; return hyp(px - s.d.x * k, py - s.d.y * k, pz - s.d.z * k); };
  const L = [0, 1].map((i) => ({ s: i ? -1 : 1, m: i ? 1 : -1, up: seg(R.sho[i], R.pos[FOR + i]), fo: seg(R.pos[FOR + i], R.pos[HAN + i]), th: seg(R.hip[i], R.pos[SHI + i]), sh: seg(R.pos[SHI + i], R.pos[FOO + i]), hand: REF.inv[HAN + i], foot: REF.inv[FOO + i] }));
  const q = V(), sideOf = (x) => L[x > 0 ? 0 : 1];
  //                 y    rx    rz    cz (+ forward)
  const TR = table([[30, 17.4, 13.2, -0.6], [70, 17.6, 13.2, -0.8], [84, 18.0, 13.5, -1.2], [92, 17.7, 13.0, -0.9], [100, 16.8, 12.1, 0], [107, 16.2, 11.8, 0.4], [115, 16.5, 12.0, 0.3], [125, 17.0, 12.2, -0.2], [131, 16.4, 11.3, -0.9], [137, 13.6, 9.7, -1.6], [142, 9.8, 8.3, -1.9], [147, 7.6, 7.2, -1.5], [152, 7.1, 6.9, -0.9], [158, 7.1, 6.9, -0.9]]);

  // — THE TOP: trunk, two sleeves, one cloth; then its collar, its hem, its pockets
  let K = null, onArm = 0, manche = 0;
  let GX = 0, GZ = 0, GC = 0; const gabarit = (yy, low, slim) => { GX = TR(yy, 1) + slim + low * K.jupe; GZ = TR(yy, 2) + slim * 0.9 + low * K.jupe * 0.85; GC = TR(yy, 3); if (K.ventre) { const g = gauss(yy, 102, 15); GZ += K.ventre * 0.62 * g; GC += K.ventre * 0.55 * g; GX += K.ventre * 0.3 * g; } };
  const devant = (y) => { gabarit(y, max(0, 92 - y), K.am * (1 - ss(134, 145, y))); return GC + GZ; }; // the front of the cloth, on the axis
  function haut(x, y, z) {
    const yy = clamp(y, 30, 157), ax = abs(x), l = sideOf(x), av = z > TR(yy, 3) ? 1 : 0, low = max(0, 92 - yy), slim = K.am * (1 - ss(134, 145, yy)); zn = HAUT; tn = 1;
    gabarit(yy, low, slim); const rx = GX, rz = GZ, cz = GC;
    const Z = z - cz; let body = (Math.pow(Math.pow(ax / rx, 2.35) + Math.pow(abs(Z) / rz, 2.35), 1 / 2.35) - 1) * min(rx, rz);
    const a = far(l.up, x, y, z), t1 = clamp(T, -0.2, 1), b = far(l.fo, x, y, z), t2 = T, court = K.sl < UPPER;
    const d1 = a - mix(5.7, 5.4, t1) - K.rs * mix(0.6, 1, t1), d2 = b - mix(5.5, 4.4, clamp(t2)) - K.rs * 1.1; manche = mix(t1 * UPPER, UPPER + t2 * FORE, clamp(0.5 + (d1 - d2) / 4));
    let arm = court ? smax(d1, t1 * UPPER - K.sl, 0.7) : smax(smin(d1, d2, 3.2), t2 * FORE + UPPER - K.sl, 0.8); onArm = body - arm;
    if (body > 9 && arm > 9) return min(body, arm);
    // folds: the elbow breaks, the upper arm twists, the back pulls from the shoulder blades, the front falls from the chest
    const pf = K.plis, u = manche, cuff = K.poignet ? ss(K.sl - K.poignet - 0.5, K.sl - K.poignet, u) : 0;
    arm -= fold(u * 0.2 + (x * l.s * 0.1 - z * 0.14) * 1.2, x * 0.07 + (x > 0 ? 7 : 0), y * 0.07) * pf * (0.55 + 1.25 * gauss(u, UPPER, 8) + 0.3 * gauss(u, 10, 6) + 0.9 * gauss(u, K.sl - K.poignet - 5, 5)) * (1 - cuff);
    if (cuff) arm += 0.75 * cuff - 0.13 * cuff * sin(atan2(x - l.fo.a.x, z - l.fo.a.z) * 26);
    const hh = hyp(x, Z) || 1, cx = x / hh, sz = Z / hh, sk = 1 - ss(72, 104, y);
    body -= fold(cx * 2.7 + 5, sz * 2.7, y * 0.012 + 2) * (0.25 + (K.longs ? 2.4 * K.longs : 0.7)) * pf * (K.longs ? 1 - ss(118, 136, y) : sk) * (K.hem < 70 || K.longs ? 1 : 0.6);
    body -= fold(cx * 1.9 + 1, sz * 1.9 + y * 0.03, y * 0.045) * 0.5 * pf * ss(92, 100, y) * (1 - ss(114, 134, y));
    body -= fold(ax * 0.085 + y * 0.05, x * 0.02 + 3, z * 0.05 + 9) * 0.42 * pf * ss(106, 114, y) * (1 - ss(137, 143, y));
    if (!av) body += 0.7 * gauss(x, 0, 3) * ss(98, 106, y) * (1 - ss(126, 136, y)); // the hollow of the spine
    if (K.bord) { const g = 1 - ss(K.hem + K.bord - 0.4, K.hem + K.bord + 0.2, y); body -= 1.5 * gauss(y, K.hem + K.bord + 4, 4.2) * pf; body += g * (0.15 - 0.16 * sin(atan2(x, Z) * 52)); if (g > 0.5 && onArm < 0) { zn = COL; } }
    const F = onArm < 0 && av; // the front of the trunk
    // seams
    body += 0.28 * gauss(y, 132.5 - (av ? 2 : 0), 0.35) * (onArm < 1 ? 1 : 0) * (K.poches === 2 ? 1 : 0);
    if (K.zip && F && y < 146) { body -= 0.4 * (1 - ss(2.0, 2.5, ax)); body += 0.6 * (1 - ss(0.3, 1.1, ax)); if (ax < 0.7) { zn = ACCENT; tn = 0.75; } }
    if (K.poches === 2 && F) { const p = max(abs(ax - 8.4) - 4.6, abs(y - 126 + (ax - 8) * 0.06) - 2.3); body -= 0.6 * (1 - ss(-0.5, 0.2, p)); const p2 = max(abs(ax - 8.4) - 4.9, abs(y - 119) - 7); body -= 0.3 * (1 - ss(-0.4, 0.2, p2)); }
    if (K.poches === 1 && F) body += 0.5 * gauss(ax - 11.5 + (y - 98) * 0.28, 0, 0.5) * ss(91, 92, y) * (1 - ss(106, 107, y));
    if (K.poches === 3 && av) { const p = max(abs(ax - 10.5) - 5.4, abs(y - 95) - 1.9); body -= 0.55 * (1 - ss(-0.5, 0.2, p)); }
    if (K.kangourou && F) { const p = max(ax - 8 - (107 - y) * 0.42, abs(y - 99) - 8.4); body -= 0.75 * (1 - ss(-0.6, 0.3, p)) + 0.35 * gauss(p, -0.6, 0.6); }
    if (K.fente && !av) body += 1.2 * gauss(x, 0, 0.5) * (1 - ss(94, 98, y));
    if (K.fente && av) { const ed = x - 1.8; body -= 0.45 * ss(-0.3, 0.2, ed) * (1 - ss(5, 9, ed)) * (y < K.vy ? 1 : 0); }
    // the V, the shirt and the tie in it, the lapels; the back collar
    if (K.vy) {
      const v = ax - mix(0.4, 7.6, clamp((y - K.vy) / (144 - K.vy))), inV = av * ss(K.vy - 0.8, K.vy + 1, y) * (y < 150 ? 1 : 0), wl = mix(1.6, 6.4, ss(K.vy, 133, y)) * (1 - 0.55 * ss(136, 137.2, y)) + 1.6 * ss(137, 138.5, y), lap = inV * ss(-0.6, 0.5, v) * (1 - ss(wl - 0.9, wl + 0.6, v));
      const dos = av || K.gilet ? 0 : ss(140.8, 142.4, y); body -= 1.05 * max(lap, dos * 0.9); body += 2.6 * inV * (1 - ss(-0.7, 0, v));
      if (inV > 0.5 && v < -0.5) zn = CHEMISE; else if ((lap > 0.5 || dos > 0.5) && onArm < 0) { zn = COL; }
    }
    if (K.gilet && onArm > -0.4) zn = CHEMISE;
    let d = smin(body, arm, court ? 5 : 7);
    if (K.gilet) d += 0.35 * gauss(onArm, 0, 0.8);
    if (cuff > 0.5 && onArm > 0 && K.bord) zn = COL;
    if (K.bandes) { const by = onArm > 0 ? min(abs(u - 38) - 2.4, abs(u - 14) - 2.4) : min(abs(y - 104) - 2.6, abs(y - 118) - 2.6); if (by < 0) { zn = BANDE; } d -= 0.22 * (1 - ss(-0.3, 0.2, by)); }
    // hem, neckline
    d = smax(d, K.hem + 0.9 * noise(x * 0.12, 0, z * 0.12) + (K.fente && av ? 3 * gauss(x, 0, 4) : 0) - y, 0.9); if (y < K.hem + 1.4 && !K.bord) tn *= 0.86;
    if (K.col === "rond") { const n = 143.4 - 0.34 * (z + 1.5) * (z > -1.5 ? 1 : 0.45); d = smax(d, y - n, 0.6); if (y > n - 2.2 && onArm < 0) { d -= 0.18; zn = COL; } } else d = smax(d, y - 148 + 0.25 * (z + 1.5), 0.9);
    if (K.ceinture && y < 102 && onArm < 2) { // the duty belt and what hangs on it: pouches, a radio
      let c = smax((Math.pow(Math.pow(ax / 18.9, 2.4) + Math.pow(abs(z + 0.4) / 14.1, 2.4), 1 / 2.4) - 1) * 14, abs(y - 91.5) - 2.5, 0.6); c = min(c, pave(x + 17.8, y - 89, z + 3, 2.4, 5.4, 3.6, 0.9), pave(x - 17.6, y - 90, z - 3.5, 2.2, 4, 3, 0.9), pave(x - 17.8, y - 92.6, z + 4.5, 1.8, 5.6, 2.6, 0.7), cone(x, y, z, 18.2, 98, -5.6, 18.4, 105, -5.8, 0.55, 0.4));
      if (c < d) { zn = CUIR; tn = 1; } d = min(d, c);
    }
    if (K.col === "officier" && onArm < 0 && av && y > 116) d -= 0.4 * (1 - ss(-0.4, 0.2, ax - 1.7));
    return d;
  }
  /** What stands off the cloth, thin: the collar, the knot of the tie, the buttons, the strings of the hood. */
  let EP = 0.6; // half its thickness: never thinner than the mesh can hold
  function col(x, y, z) {
    const cn = z + 1.3 - (y - 146) * 0.14, an = abs(atan2(x, cn)), rc = hyp(x, cn), leaf = K.col === "chemise"; let d = 9; zn = COL; tn = 1;
    if (leaf || K.vy) {
      const top = mix(150.4, 152.4, ss(0.4, 2.4, an)) - (leaf ? 0 : 0.9), r0 = (leaf ? 7.9 : 7.5) + (top - y) * (leaf ? 0.4 : 0.14), bas = mix(leaf ? 141.6 : 144.6, leaf ? 146.2 : 147.6, ss(0.35, 1.3, an));
      d = abs(rc - r0) - EP; d = smax(d, y - top, 0.5); d = smax(d, bas - y, 0.5); d = smax(d, (0.18 + (top - y) * 0.024 - an) * 7, 0.5); if (!leaf) { zn = CHEMISE; const n = min(el(x, y - 146.6, z - 7.2, 1.9, 2.3, 1.5), 9); if (n < d) zn = ACCENT; d = min(d, n); }
      if (K.vy && z > 0 && y < 150) { gabarit(y, 0, K.am * (1 - ss(134, 145, y))); const b = (Math.pow(Math.pow(abs(x) / GX, 2.35) + Math.pow(max(0, z - GC) / GZ, 2.35), 1 / 2.35) - 1) * min(GX, GZ), v = abs(x) - mix(0.4, 7.6, clamp((y - K.vy) / (144 - K.vy))); let p = smax(abs(b + 1.4) - 0.8, v - 1.2, 0.3); p = smax(p, K.vy - 1.5 - y, 0.3); p = smax(p, y - 147.5, 0.3); if (p < d) zn = CHEMISE; d = min(d, p); let c = smax(abs(b + 0.8) - 0.75, abs(x) - 1.5 - 0.035 * (140 - y), 0.5); c = smax(smax(c, y - 146, 0.3), K.vy - 1.5 - y, 0.3); if (c < d) { zn = ACCENT; tn = 1; } d = min(d, c); }
    } else if (K.col === "montant" || K.col === "officier") { const nu = K.col === "officier", top = mix(nu ? 148.6 : 148.8, nu ? 150.4 : 150.6, ss(0.4, 2.4, an)); d = abs(rc - (nu ? 7.5 : 8.2) - (top - y) * 0.12) - EP; d = smax(d, y - top, 0.5); d = smax(d, 142 - y, 0.5); d = smax(d, (0.1 - an) * 7, 0.4); }
    if (z > 4) { for (const by of K.boutons ?? (nuit ? NUIT : [])) if (abs(y - by) < 3) { const n = el(x, y - by, z - devant(by) - (K.fente ? 0.5 : 0.35), 0.95, 0.95, 0.8 + EP * 0.5); if (n < d) { zn = ACCENT; tn = 0.8; } d = min(d, n); }
      if (K.col === "capuche" && y > 118) { let c = 9; for (let i = 0; i < 4; i++) { const y0 = 146 - i * 6, y1 = y0 - 6; c = min(c, cone(abs(x), y, z, 3.1 + i * 0.25, y0, devant(y0) + 0.5, 3.35 + i * 0.25, y1, devant(y1) + 0.5, EP * 0.85, EP * 0.85)); } c = min(c, cone(abs(x), y, z, 4.1, 122, devant(122) + 0.5, 4.1, 120, devant(120) + 0.5, EP * 1.15, EP * 1.15)); if (c < d) { zn = ACCENT; tn = 1; } d = min(d, c); } }
    return d;
  }
  const NUIT = [142, 134, 126, 119]; let nuit = false;
  /** The welder's apron: one sheet of leather in front, its strap round the neck. */
  let EPT = 0.85;
  function tablier(x, y, z) { const w = mix(15.5, 8.6, ss(110, 130, y)), rx = 20.2, rz = 16.5 + max(0, 98 - y) * 0.085, d0 = (hyp(x / rx, (z + 0.6) / rz) - 1) * rz - fold(x * 0.09 + 3, y * 0.012, z * 0.05) * 0.9 * (1 - ss(96, 118, y)); let d = abs(d0) - EPT; d = smax(d, abs(x) - w, 0.7); d = smax(d, max(44 - y, y - 131), 0.7); d = smax(d, 2 - z, 0.5); d = min(d, cone(abs(x), y, z, 8, 129, 13.8, 8.6, 147.5, 0.4, 0.8, 0.8)); zn = CUIR; tn = 1; return d; }

  // — THE TROUSERS: seat, two legs, the break on the shoe
  let AB = 0; // ample
  function bas(x, y, z) {
    const l = sideOf(x), a = far(l.th, x, y, z), t1 = clamp(T), b = far(l.sh, x, y, z), t2 = T; zn = BAS; tn = 1;
    const d1 = a - mix(8.9, 6.7, t1) - AB, d2 = b - mix(6.6, 5.6, clamp(t2)) - AB - 0.8 * gauss(t2, 0.3, 0.2); const u = mix(t1 * THIGH, THIGH + t2 * SHIN, clamp(0.5 + (d1 - d2) / 5));
    let d = smin(d1, d2, 4); d = smin(d, el(x, y - 94, z + 0.8, 16.6 + AB, 13, 11.9 + AB), 5); d = smin(d, el(abs(x) - 7.6, y - 88, z + 6.2, 8.6, 9.5, 7.4), 4); if (d > 7) return d;
    d -= fold(u * 0.13 + x * l.s * 0.07 - z * 0.06, x * 0.07 + (x > 0 ? 11 : 0), z * 0.07) * (0.55 + 1.1 * gauss(u, 42, 9) + 0.6 * gauss(u, 6, 7) + 1.9 * ss(66, 79, u)); d -= fold(x * 0.16, z * 0.16, y * 0.02 + 3) * 0.55;
    d += 2.6 * ss(K.hem + 0.5, K.hem + 5, y); d = smax(d, y - min(100, K.hem + 9), 1.5); d = smax(d, (t2 - 1) * SHIN - 3.4 - 0.16 * z, 0.7); if (t2 * SHIN > 36) tn = 0.92; return d;
  }
  // — THE SHOES: an upper, a welt, a sole and its heel; the toe of the boot is round
  let BOTTE = 0;
  function soulier(x, y, z) {
    const l = sideOf(x); q.set(x, y, z).applyMatrix4(l.foot); const X = q.x * l.s, Y = q.y, Z = q.z, ty = -8 + 1.9; zn = SOULIER; tn = 1;
    let d = hyp(X * 1.1, Z + 1.6) - 4.6; d = smax(d, Y - (BOTTE ? 9 : 1.4), 1); d = smin(d, cone(X, Y, Z, 0, -3.2, -1, 0.5, -4.6, 9, 4.5, 3.5), 2.4); d = smin(d, el(X - 0.6, Y + 5.2, Z - 13.4, 4.7, 3.1, 7), 2); d = smin(d, el(X, Y + 4.6, Z + 3.2, 4.1, 5, 4.4), 1.5);
    d -= 0.25 * fold(X * 0.12, Y * 0.3, Z * 0.35) * gauss(Z, 8.5, 3.5); d = smax(d, ty - Y, 0.4);
    if (abs(X) < 1.5 && Z > 2.5 && Z < 9 && Y > -4) { d -= 0.22 * max(0, sin(Z * 2.6)); tn = 0.72; } // laces
    const t = clamp((Z + 4) / 18), out = hyp(X - 0.7 * sin(t * PI) - 0.2, Z + 4 - t * 18) - mix(3.9, 4.9, ss(0, 0.65, t)) + 1.1 * ss(0.78, 1, t);
    let s = smax(out, abs(Y + 7) - 1.05, 0.5); if (BOTTE) s = smax(s, -max(abs(Z - 2.2) - 2, Y + 7.2), 0.3); if (s < d) { zn = SEMELLE; } return min(d, s);
  }
  // — BARE ARMS (the diggers)
  function bras(x, y, z) { const l = sideOf(x), a = far(l.up, x, y, z), t1 = clamp(T), b = far(l.fo, x, y, z), t2 = T; zn = PEAU; tn = 1; let d = a - mix(5.2, 4.3, t1) - 0.5 * gauss(t1, 0.45, 0.25); d = smin(d, b - mix(4.5, 2.75, ss(0.1, 1, t2)) - 0.45 * gauss(t2, 0.25, 0.18), 2); d = smax(d, 12 - (t1 >= 1 ? 40 : t1 * UPPER), 0.6); return smax(d, (t2 - 1) * FORE - 1.5, 0.6); }

  // — THE HEAD: a right shape (skull, brow, cheekbones, nose, jaw, ears, nape), nothing drawn on it: no eye, no mouth
  let cagoule = 0;
  function tete(X0, Y0, Z0) {
    const x = X0, y = Y0 - 3.2, z = -Z0, X = abs(x); zn = cagoule ? NOIR : PEAU; tn = 1;
    let d = el(x, y - 161.6, z - 0.6, 7.5, 9.4, 9.6); d = smin(d, el(x, y - 156, z + 3.4, 6.1, 8, 6.2), 2.4); d = smin(d, el(X - 3.4, y - 156.4, z + 5.6, 2.5, 2.3, 2.6), 3.4); d = smin(d, el(x, y - 160.2, z + 3.6, 6.3, 5.6, 6.1), 3.5); d = smax(d, -el(X - 3.1, y - 159, z + 12.2, 2.3, 1.7, 2.6), 2.4);
    d = smin(d, cone(X, y, z, 5.4, 154.6, 0, 1.9, 150, -7.2, 1.9, 1.6), 2.4); d = smin(d, el(x, y - 149.9, z + 7.8, 1.9, 1.6, 1.5), 1.8);
    d = smin(d, cone(x, y, z, 0, 160.4, -8.7, 0, 155.8, -10.5, 0.85, 1.15), 1.8);
    const t = clamp((y - 138) / 18); d = smin(d, hyp(x * 1.04, z - mix(3.4, 1.4, t)) - mix(6.4, 5.5, t) + max(0, y - 156), 2.2);
    if (quoi === "calecon") d += 1.5; else if (cagoule) { d -= 0.5; d -= 0.55 * fold(y * 0.2, atan2(x, z) * 0.9, 3) * (1 - ss(150, 157, y)) + 0.2 * fold(x * 0.2, y * 0.25, z * 0.2); } if (!cagoule) {
      const ex = X - 7.6 - (z - 0.6) * 0.3, ey = y - 157.6, ez = z - 1.0 - ey * 0.2; let ear = el(ex, ey, ez, 0.85, 3.3, 2); ear = smax(ear, -el(ex - 0.8, ey - 0.4, ez + 0.25, 0.8, 2.1, 1.15), 0.35); ear = smin(ear, hyp(ex + 0.2, ey + 2.8, ez + 0.6) - 0.65, 0.5); d = smin(d, ear, 0.5);
      tn = 1 - 0.14 * ss(155, 151, y) * (z < 0 ? 1 : 0); // the shade under the brow, a shaved jaw
    }
    return max(d, 138 - y);
  }
  // — HAIR: a mass, combed; the locks are carved in it
  let coupe = "court";
  function cheveux(X0, Y0, Z0) {
    const x = X0, y = Y0 - 164.8, z = Z0, a = abs(atan2(x, -z)) / PI; zn = CHEVEUX; tn = 1; // a: 0 the nape → 1 the brow
    const c = coupe, lng = c === "long"; // the lowest hair, round the head
    const line = lng ? (a < 0.62 ? -17.5 + 3 * a : mix(-15.6, 5.6, ss(0.62, 0.74, a))) : a < 0.3 ? mix(-9.2, -8, a / 0.3) : a < 0.44 ? mix(-8, -1.4, ss(0.3, 0.42, a)) : a < 0.63 ? mix(-1.4, -4.6, ss(0.45, 0.55, a)) : mix(-4.6, 4.8, ss(0.62, 0.8, a));
    const th = atan2(x, z + 1), fl = c === "chignon" ? noise(th * 1.1, y * 0.1 + z * 0.22, 4) * 0.5 + noise(x * 0.9, 2, 7) * 0.5 : noise(th * 5.2 + y * 0.05, y * 0.09, hyp(x, z) * 0.12) * 0.62 + noise(th * 11 + 3, y * 0.13 + 5, 1) * 0.38;
    let r = c === "chignon" ? 0.7 : lng ? 1.5 : c === "gris" ? 0.75 : 1.25; if (!lng && c !== "chignon") r *= 0.55 + 0.45 * ss(-9, -2, y); r += 0.55 * ss(3, 8, y) * (c === "court" ? 1 : 0.4);
    let d = el(x, y + 0.2, z + 0.7, 7.5 + r, 9.35 + r, 9.6 + r); if (lng) d = smin(d, smax((hyp(x / (8.7 + 0.1 * max(0, -y)), (z + 2.8) / 8.4) - 1) * 8, y - 1.5, 4), 2.5);
    d -= (fl - 0.5) * (c === "chignon" ? 0.55 : 1.15); if (c === "gris") d = smax(d, y - 3.4 + 4 * ss(0.4, 0.8, a), 1.4);
    if (lng) { d = smax(d, z - mix(3.2, 9.5, ss(2, 6, y)), 1.2); d = smax(d, -(hyp(x * 1.05, z - 6.5, 1.4 * max(0, y - 1)) - 7.2), 0.8); }
    d = smax(d, line + 0.8 * noise(th * 9, 3, 2) - y, 0.6); if (c === "chignon") d = smin(d, el(x, y - 0.6, z + 11.6, 4.4, 4.1, 3.4) - 0.5 * noise(atan2(x, y) * 1.6 + hyp(x, y) * 1.1, 1, 2), 0.8);
    if (quoi && quoi !== "soudeur") d += 1.9 * ss(1.5, 5, y - 0.1 * z); tn = 0.72 + 0.55 * fl; return d;
  }

  // — WHAT THE HEAD WEARS
  let quoi = null;
  function coiffe(x, Y, z) {
    const y = Y - 164.8, ax = abs(x), an = atan2(x, z); zn = COIFFE; tn = 1; let d = 9;
    if (quoi === "capuche") { // a hood up: it stands off the face, falls on the back
      let o = el(x, y - 0.6, z + 2.2, 10.9, 12.6, 13.2); o = smin(o, el(x, y - 4.5, z + 11, 5, 6, 5), 7); o = smin(o, cone(x, y, z, 0, -8, -2.8, 0, -18.5, -3.4, 10.4, 13), 5);
      o -= fold(an * 0.9 + 2, y * 0.11, z * 0.06) * 0.55 * (0.5 + ss(3, -9, z)) + fold(x * 0.09, y * 0.13 - z * 0.06, 4) * 0.9 * ss(-4, -14, y);
      const cav = smin(el(x, y + 0.4, z - 0.3, 9.4, 11, 11.2), (hyp(x / 8.2, (y + 0.8) / 10.4) - 1) * 8.2 + (z < 0 ? 9 : 0), 1); const bord = z - 8.9 - 0.2 * y + 0.03 * x * x; o -= 0.45 * gauss(bord, -1.3, 1.1);
      d = smax(o, -cav, 0.9); d = smax(d, bord, 0.8); d = smax(d, -21 - y + 0.12 * z, 0.8); zn = HAUT; tn = mix(0.45, 1, ss(-0.2, 1.4, cav)); return d;
    }
    if (quoi === "calecon") { // a leg of long woollen drawers pulled over the head: snug and round on top, knitted in ribs, it falls on the shoulders; its ankle, a ribbed cuff, hangs beside the ear; two holes cut out
      let o = el(x, y + 0.6, z + 0.2, 8.9, 10.9, 10.8); const w = ss(-3, -21, y); o = smin(o, (hyp(x / mix(9.0, 15.2, w), (z + 0.4) / mix(10, 12.4, w)) - 1) * mix(9, 13, w) + max(0, y - 1) * 0.9, 3);
      o -= fold(an * 1.15 + 1, y * 0.035, 2) * mix(0.3, 2.4, w) + fold(x * 0.1, y * 0.17 + ax * 0.06, z * 0.1 + 6) * mix(1.1, 0.5, w); o += 0.12 * sin(an * 30) * ss(9, 5, y);
      const f = min(cone(x, y, z, 3, 7.6, -3, 11.6, 7.8, -3.4, 4.4, 3.6), cone(x, y, z, 11.6, 7.8, -3.4, 14.6, 0, -2.6, 3.6, 3.1), cone(x, y, z, 14.6, 0, -2.6, 15.4, -7.5, -1.6, 3.1, 3.3)) - 0.6 * fold(y * 0.2, x * 0.1, z * 0.2); o = smin(o, f, 2.2); if (x > 11 && y < -2 && y > -13) { zn = BORD; o -= 0.25 * sin(y * 4.4) + 0.2; }
      const ox = (ax - 3.7) / 2.0, oy = (y + 1.4 + 0.12 * (ax - 3.7)) / 1.7, tr = hyp(ox, oy); if (z > 4) { o += 1.3 * (1 - ss(0.8, 1.1, tr)); o -= 0.35 * gauss(tr, 1.3, 0.2); }
      d = smax(o, -20.5 - 1.4 * noise(an * 1.5, 1, 1) - y, 0.7); if (z > 4 && tr < 0.98) { zn = NOIR; tn = 0.2; } if (y < -18.6 && zn !== BORD) tn *= 0.8; return d;
    }
    if (quoi === "casque") { // a hard hat: shell, rib, brim
      d = el(x, y - 2.8, z + 0.2, 10.4, 10.2, 12.2); d -= 0.55 * (1 - ss(1.3, 2, ax)) * ss(4, 8, y) + 0.3 * (1 - ss(0.8, 1.3, abs(ax - 4.6))) * ss(4, 8, y); d = smax(d, 2.4 - y, 0.5); const e = hyp(x / 11.4, (z - 0.6) / (z > 0 ? 15.8 : 13.4)) - 1; const b = smax(e * 11.4, abs(y - 2.7 + 0.05 * max(0, z)) - 0.5, 0.4); d = smin(d, b, 0.8); const s = smax(el(x, y - 1.4, z + 0.3, 9, 9, 10.6), -(y + 1) - 2, 0.4); if (s < d) { zn = NOIR; } return min(d, smax(s, y - 2, 0.3)); }
    if (quoi === "casquette") { d = el(x, y - 2.2, z + 0.4, 8.95, 9.4, 10.9) - 0.18 * gauss((an * 6) / PI - Math.round((an * 6) / PI), 0, 0.05); d = smax(d, 2.6 - 0.13 * z - y, 0.6); const v = smax(smax((hyp(x / 7.8, (z - 8.5) / 9.4) - 1) * 7.8, 7 - z, 0.4), abs(y - 4.1 + 0.035 * x * x + 0.16 * (z - 9)) - 0.6, 0.5); if (v < d) zn = BORD; return min(d, v, hyp(x, y - 11.8, z + 0.6) - 0.8); }
    if (quoi === "kepi") { const e = y - 5.4 - 0.12 * z; d = smax((hyp(x / 8.95, (z + 0.2) / 10.8) - 1) * 9, abs(y - 4 - 0.1 * z) - 2.3, 0.6); const c = smax(el(x, e - 2.2, z - 0.2, 12.4, 3.1, 14.2), -(e - 0.2), 0.5) - 0.15 * fold(an * 1.3, 2, y * 0.2); const v = smax(smax((hyp(x / 7.9, (z - 8) / 7.2) - 1) * 7.6, 7.6 - z, 0.3), abs(y - 3.2 + 0.03 * x * x + 0.5 * (z - 10)) - 0.6, 0.4); zn = min(v, d) < c ? BORD : COIFFE; return min(smin(d, c, 0.4), v); }
    if (quoi === "melon") { d = el(x, y - 3.4, z + 0.2, 9.4, 10.6, 11.4); d = smax(d, 2.6 - y, 0.5); const e = (hyp(x / 13.2, z / 15) - 1) * 13.2, b = smax(e, abs(y - 3 - 0.018 * x * x + 0.006 * z * z) - 0.55, 0.5); if (y < 5.8 && y > 3.4 && d < b) zn = BORD; return min(d - (y < 5.8 && y > 3.2 ? 0.2 : 0), b); }
    if (quoi === "plate") { const e = y - 5.4 + 0.1 * z; d = el(x, e, z - 0.8, 10.6, 3.9, 13) - 0.3 * fold(x * 0.12, y * 0.2, z * 0.1); d = smin(d, smax((hyp(x / 8.8, (z + 0.6) / 10.7) - 1) * 9, abs(y - 3.4 + 0.08 * z) - 1.7, 0.5), 1); const v = smax(smax((hyp(x / 7.6, (z - 7) / 8.4) - 1) * 7.6, 7 - z, 0.3), abs(y - 3.4 + 0.03 * x * x + 0.32 * (z - 10)) - 0.45, 0.3); return min(d, v); }
    if (quoi === "bonnet") { d = el(x, y - 0.8, z + 0.6, 8.7, 10.6, 10.8) - 0.16 * sin(an * 34) * (1 - ss(6, 10.5, y)); const b = 1 - ss(4.6, 5.2, y - 0.1 * z); d -= 0.6 * b; if (b > 0.5) zn = BORD; return smax(d, 0.4 + 0.12 * z - y, 0.6); }
    if (quoi === "nuit") { d = el(x, y - 1.2, z + 0.6, 8.7, 10, 10.7); d = smin(d, cone(x, y, z, 0.5, 8, -2, -7, 14.5, -7, 6.4, 3.4), 3.5); d = smin(d, cone(x, y, z, -7, 14.5, -7, -13.5, 5, -9.5, 3.3, 1.2), 1.6); d -= fold(y * 0.18, an * 0.8, 3) * 0.7; const p = hyp(x + 14, y - 3, z + 9.8) - 2.1 - 0.3 * noise(x, y, z), b = 1 - ss(4.2, 4.8, y); d -= 0.5 * b; d = smax(d, 0.8 + 0.12 * z - y, 0.6); if (b > 0.5 || p < d) zn = BORD; return min(d, p); }
    if (quoi === "soudeur") { // the welding mask, down: a curved shield, a dark window; the headband
      const r = hyp(x / 11.2, (z - 1) / 13) - 1; d = abs(r) * 11.6 - 0.75; d = smax(d, 2.6 - z, 0.4); d = smax(d, abs(y + 2.6 - 0.02 * x * x) - 13.4 + 0.03 * x * x, 1.4); const w = max(ax - 5.2, abs(y - 0.6) - 2.6); d -= 0.5 * (1 - ss(0.7, 1.6, w)); if (z > 6 && w < 0) { d += 0.55 * (1 - ss(-0.5, 0, w)); zn = NOIR; tn = 0.3; } const b = smax(abs((hyp(x / 8.9, (z + 0.2) / 10.8) - 1) * 9) - 0.35, abs(y - 5.2 + 0.08 * z) - 1.3, 0.3); if (b < d) zn = BORD; return min(d, b); }
    return d;
  }

  // — THE HANDS: a palm, four fingers, a thumb
  const FX = [1.95, 0.68, -0.6, -1.8], FR = [0.5, 0.52, 0.5, 0.44], FL = [2.5, 2.9, 2.6, 2.0], KN = KNUCKLE / HS, PH = PHAL / HS, T0 = THUMB0.map((v) => v / HS), ca = cos(REST_CURL[0]), sa = sin(REST_CURL[0]), cb = cos(REST_CURL[0] + REST_CURL[1]), sb = sin(REST_CURL[0] + REST_CURL[1]);
  const rod = (X, Y, Z, ax, ay, az, dx, dy, dz, len, r0, r1) => { const t = clamp(((X - ax) * dx + (Y - ay) * dy + (Z - az) * dz) / len); return hyp(X - ax - dx * t * len, Y - ay - dy * t * len, Z - az - dz * t * len) - mix(r0, r1, t); }, thumb = (X, Y, Z) => rod(X, Y, Z, T0[0], T0[1], T0[2], THUMB_REST.x, THUMB_REST.y, THUMB_REST.z, 3.9, 0.74, 0.5);
  let gros = 0, manchette = 0;
  function main(x, y, z) {
    const l = sideOf(x); q.set(x, y, z).applyMatrix4(l.hand).multiplyScalar(1 / HS); const X = q.x * l.m, Y = q.y, Z = q.z; zn = PEAU; tn = 1;
    let d = hyp(max(abs(X - 0.08) - 1.75, 0), max(abs(Y - 2.8) - 1.9, 0), max(abs(Z - 0.05) - 0.1, 0)) - 0.78, f = 9;
    for (let i = 0; i < 4; i++) { const y0 = KN - (i === 3 ? 0.4 : 0); f = smin(f, smin(rod(X, Y, Z, FX[i], y0, 0.1, 0, ca, sa, PH, FR[i] + 0.05, FR[i]), rod(X, Y, Z, FX[i], y0 + ca * PH, 0.1 + sa * PH, 0, cb, sb, FL[i], FR[i], FR[i] * 0.78), 0.22), 0.06); }
    d = smin(d, f, 0.6); d = smin(d, hyp((X - 1.4) / 1.1, (Y - 2) / 1.6, Z - 0.5) - 0.78, 0.7); d = smin(d, thumb(X, Y, Z), 0.5); d = max(smin(d, rod(X, Y, Z, 0, -5, 0, 0, 1, 0, 6.5, 1.7, 1.55), 0.9), -3 - Y) * HS - gros; if (manchette) { const b = far(l.fo, x, y, z), c = smax(b - 4.0, abs(T * FORE + UPPER - 54.4) - 1.7, 0.6); if (c < d) zn = CHEMISE; d = min(d, c); } return d;
  }

  /* whose bone: shares */
  const bump = (x, w) => max(0, 1 - abs(x) / w);
  const membre = (W, u, U, w, up, midb, low, k) => { const m = bump(u - U, w), e = u < U ? 1 : 0; W[midb] += m * k; W[up] += (1 - m) * e * k; W[low] += (1 - m) * (1 - e) * k; };
  const pHaut = (x, y, z, W) => {
    const i = x > 0 ? 0 : 1, l = L[i]; haut(x, y, z); const k = ss(-3.2, 4.2, onArm); far(l.up, x, y, z); const t = T; far(l.fo, x, y, z); const u = t < 1 ? t * UPPER : UPPER + max(0, T) * FORE;
    membre(W, u, UPPER, 7, UPP + i, ELB + i, FOR + i, k);
    const pe = 1 - ss(94, 108, y), ch = ss(106, 125, y), t0 = 1 - k, side = ss(-3.5, 3.5, x), low = ss(94, 78, y) * 0.86 * mix(0.75, 1, ss(-4, 8, z)); // the skirt goes with the thighs, in front above all
    W[CHE] += ch * t0; W[BEL] += (1 - pe - ch) * t0; const kn = ss(56, 40, y) * 0.6, p = pe * t0; W[PEL] += p * (1 - low); for (let j = 0; j < 2; j++) { const s = (j ? 1 - side : side) * p * low; W[HPM + j] += s * ss(76, 92, y); W[THI + j] += s * (1 - ss(76, 92, y)) * (1 - kn); W[SHI + j] += s * (1 - ss(76, 92, y)) * kn; }
  };
  const pBas = (x, y, z, W) => { const i = x > 0 ? 0 : 1, l = L[i]; far(l.th, x, y, z); const t = T; far(l.sh, x, y, z); const u = t < 1 ? t * THIGH : THIGH + max(0, T) * SHIN, s = ss(-2.6, 2.6, x), pe = ss(84, 98, y - 0.12 * z), hm = bump(y - 0.12 * z - 87, 11) * (1 - pe); W[PEL] += pe; for (let j = 0; j < 2; j++) { const k = (j ? 1 - s : s) * (1 - pe); W[HPM + j] += k * hm; if (j === i) membre(W, u, THIGH, 9, THI + j, KNE + j, SHI + j, k * (1 - hm)); else W[THI + j] += k * (1 - hm); } };
  const pPied = (x, y, z, W) => { const i = x > 0 ? 0 : 1; q.set(x, y, z).applyMatrix4(L[i].foot); const t = ss(8.6, 12, q.z), s = BOTTE ? ss(1, 7, q.y) : 0; W[TOE + i] = t; W[FOO + i] = (1 - t) * (1 - s); W[SHI + i] = s; };
  const pTete = (x, y, z, W) => { const Y = y - 0.25 * z, h = ss(148.5, 156, Y), c = 1 - ss(143, 149, Y); W[HEA] = h; W[CHE] = c; W[NEC] = 1 - h - c; };
  const pCoiffe = (x, y, z, W) => { if (quoi !== "capuche" && quoi !== "calecon") { W[HEA] = 1; return; } const h = ss(147, 157, y - 0.2 * z), c = 1 - ss(142, 151, y); W[HEA] = h; W[CHE] = c * (1 - h); W[NEC] = max(0, 1 - W[HEA] - W[CHE]); };
  const pCheveux = (x, y, z, W) => { const h = coupe === "long" ? ss(144, 156, y) : 1; W[HEA] = h; W[NEC] = 1 - h; };
  const pMain = (x, y, z, W) => {
    const i = x > 0 ? 0 : 1, l = L[i]; q.set(x, y, z).applyMatrix4(l.hand).multiplyScalar(1 / HS); const X = q.x * l.m, Y = q.y, Z = q.z, D = (v) => exp(-v / 0.3);
    const w = { h: Y > KN ? (Y - KN) * 1.5 : max(0, -Y - 0.3), f: max(0, Y + 0.3), a: 99, b: 99, t: 99 }; if (Y > KN - 1.1) { w.a = max(0, rod(0, Y, Z, 0, KN, 0.1, 0, ca, sa, PH, 0.6, 0.6)); w.b = max(0, rod(0, Y, Z, 0, KN + ca * PH, 0.1 + sa * PH, 0, cb, sb, 2.9, 0.6, 0.6)); }
    const th = thumb(X, Y, Z), t = (X - T0[0]) * THUMB_REST.x + (Y - T0[1]) * THUMB_REST.y + (Z - T0[2]) * THUMB_REST.z; if (th < 0.45 && t > 0) { w.t = max(0, th) + max(0, 0.9 - t); w.h += min(3, t * 0.9); w.a += 6; w.b += 6; }
    W[HAN + i] = D(w.h); W[FOR + i] = D(w.f); W[FA + i] = D(w.a); W[FB + i] = D(w.b); W[THU + i] = D(w.t);
  };
  const boite = (pts, m) => { const b = new THREE.Box3().setFromPoints(pts).expandByScalar(m); return [b.min.toArray(), b.max.toArray()]; }, deux = (f) => [0, 1].map((i) => ({ i, f: (x, y, z) => ((x > 0 ? 0 : 1) === i ? f(x, y, z) : 9) }));
  const cache = new Map(), once = (key, make) => { let v = cache.get(key); if (!v) cache.set(key, (v = make())); return v; };
  const FIN = [1.2, 2.05, 3.2]; // the three finenesses

  return (corps = {
    /** The whole body of one habit, one fineness: its skins, assembled. `mode`: { haut, tete, coiffe, cheveux } */
    corps(mode, fin) {
      const k = FIN[fin], c = COUPES[mode.haut], sleeves = L.flatMap((l) => [l.up.a, l.up.b, l.fo.b]), list = [], nom = `${mode.haut}|${fin}`;
      const use = () => { K = c; AB = mode.haut === "nuit" ? 0.6 : mode.haut === "chantier" || mode.haut === "tablier" ? 1 : mode.haut === "sweat" ? 0.7 : 0.35; BOTTE = ["tee", "chantier", "tablier", "manteau", "redingote", "uniforme"].includes(mode.haut) ? 1 : 0; cagoule = mode.tete === "cagoule" ? 1 : 0; manchette = c.poignet === 0 && c.sl > UPPER && !c.sansPoignet ? 1 : 0; quoi = mode.coiffe; coupe = mode.cheveux ?? "court"; gros = [0, 0.18, 0.42][fin]; }; use();
      const habits = c.tablier ? (x, y, z) => min(haut(x, y, z), bas(x, y, z), tablier(x, y, z)) : (x, y, z) => min(haut(x, y, z), bas(x, y, z)), epaule = (x, y, z) => 1 - ss(9, 17, hyp(abs(x) - 16.5, (y - 124) * 0.75, z + 1.2));
      nuit = c.col === "officier"; EP = [0.62, 0.74, 1.1][fin]; EPT = [0.85, 1.1, 1.7][fin];
      list.push(once(`h${nom}`, () => peau(haut, boite([V(-23, c.hem, -20), V(23, 148, 20), ...sleeves], 8), [1.4, 2.5, 4.1][fin], pHaut, habits, { relax: epaule })));
      if (c.col !== "rond") list.push(once(`k${nom}`, () => peau(col, [[-13, (c.boutons?.at(-1) ?? (nuit ? 119 : c.col === "capuche" ? 120 : 141)) - 3, -14.5], [13, 155, 24]], [0.7, 0.92, 1.7][fin], (x, y, z, W) => { const p = 1 - ss(94, 108, y), h = ss(106, 125, y), n = 0.4 * ss(145, 151, y); W[PEL] = p; W[BEL] = 1 - p - h; W[CHE] = h * (1 - n); W[NEC] = h * n; }, (x, y, z) => min(col(x, y, z), haut(x, y, z)))));
      if (c.tablier) list.push(once(`t${nom}`, () => peau(tablier, [[-19, 42, -4], [19, 150, 24]], [1.1, 1.7, 2.8][fin], (x, y, z, W) => { const p = 1 - ss(94, 108, y), h = ss(106, 125, y), low = ss(96, 80, y), s = ss(-6, 6, x); W[CHE] = h; W[BEL] = 1 - p - h; W[PEL] = p * (1 - low); W[THI] = p * low * s; W[THI + 1] = p * low * (1 - s); }, habits)));
      list.push(once(`b${AB}|${c.hem}|${fin}`, () => peau(bas, boite([V(0, 90, -5), ...L.flatMap((l) => [l.th.a, l.th.b, l.sh.b])], 13.5), 1.4 * k, pBas, habits)));
      for (const { i, f } of deux(soulier)) { const a = R.pos[FOO + i]; list.push(once(`s${BOTTE}|${i}|${fin}`, () => peau(f, [[a.x - 9, a.y - 10, a.z - 10], [a.x + 9, a.y + 12, a.z + 24]], 0.92 * min(k, 2), pPied, (x, y, z) => min(f(x, y, z), bas(x, y, z))))); }
      for (const { i, f } of deux(main)) { const a = L[i].fo.b; list.push(once(`m${i}|${manchette}|${fin}`, () => peau(f, [[a.x - 15, a.y - 21, a.z - 12], [a.x + 15, a.y + 8, a.z + 17]], [0.52, 0.95, 1.6][fin], pMain, f, { ao: [[1.1, 0.25], [2.6, 0.15]] }))); if (K.sl < UPPER) list.push(once(`a${i}|${fin}`, () => { const g = (x, y, z) => ((x > 0 ? 0 : 1) === i ? bras(x, y, z) : 9); return peau(g, boite([L[i].up.a, L[i].up.b, L[i].fo.b], 8), 1.15 * k, (x, y, z, W) => { far(L[i].up, x, y, z); const t = T; far(L[i].fo, x, y, z); membre(W, t < 1 ? t * UPPER : UPPER + max(0, T) * FORE, UPPER, 7, UPP + i, ELB + i, FOR + i, 1); }, (x, y, z) => min(bras(x, y, z), haut(x, y, z))); })); }
      const autour = (x, y, z) => { let d = min(tete(x, y, z), haut(x, y, z)); if (quoi) d = min(d, coiffe(x, y, z)); return d; };
      list.push(once(`t${mode.tete}|${quoi}|${nom}`, () => peau(tete, [[-11, 141, -13], [11, 178, 15]], 0.75 * min(k, 2.2), pTete, autour)));
      if (mode.cheveux) list.push(once(`c${coupe}|${quoi}|${fin}`, () => peau(cheveux, [[-13, 145, -18], [13, 180, 15]], [0.8, 1.25, 2][fin], pCheveux, quoi ? (x, y, z) => min(cheveux(x, y, z), coiffe(x, y, z)) : cheveux)));
      if (quoi) list.push(once(`o${quoi}|${fin}`, () => peau(coiffe, [[-19, 141, -23], [19, 184, 22]], quoi === "calecon" && fin === 1 ? 1.1 : 0.78 * k, pCoiffe, autour)));
      return assemble(list);
    },
  });
}

/* ═════════ THE MATTER: cloth, skin, leather in one (a colour a vertex); it creases in the light ═════════ */
const PLI = /* glsl */ `
  varying vec2 vZone;
  float pli(vec3 p) { float a = mN(vec3(p.x * 0.17, p.y * 0.2, p.z * 0.17) + 7.0) * 2.0 - 1.0, b = mN(p * vec3(0.5, 0.7, 0.5)) - 0.5; return 0.5 * (1.0 - sqrt(a * a + 0.01)) + 0.18 * b; }`;
function etoffe(cle, creux, o = {}) {
  const m = matiere(0xffffff, { rough: 0.9, env: 0.7, cell: 0.35, cloud: 0.1, grain: 0.17, ...o }), base = m.onBeforeCompile; m.vertexColors = true;
  m.onBeforeCompile = (s) => {
    base(s); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aMat; varying vec2 vZone;").replace("#include <begin_vertex>", "vZone = aMat;\n#include <begin_vertex>");
    s.fragmentShader = s.fragmentShader.replace("float matG = 0.0;", `float matG = 0.0;\n${PLI}`).replace("g1 * uGrain", "g1 * uGrain * (0.15 + 0.85 * vZone.y)")
      .replace("#include <metalnessmap_fragment>", "roughnessFactor = clamp(roughnessFactor * vZone.x / 0.9, 0.05, 1.0);\n#include <metalnessmap_fragment>")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      normal = dot(normal, normal) > 0.25 ? normal : normalize(vViewPosition); // the edge of a thin collar: two faces, no normal between them
      { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); float h = ${o.repli ?? "pli(vMat)"}, hx = dFdx(h), hy = dFdy(h); vec3 r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1); det = abs(det) < 1e-7 ? 1e-7 : det;
        vec3 nn = abs(det) * normal - ${creux.toFixed(2)} * vZone.y * sign(det) * (hx * r1 + hy * r2); float ln = length(nn); if (ln > 1e-9) normal = nn / ln; }`);
  };
  m.customProgramCacheKey = () => `L09-gens-${cle}`; return m;
}
/** What the heat watcher sees: the head, the hands, the heart white-hot, the clothes warm, the shoes nearly cold; the edges cool. Never a flat orange. */
const chaleur = () => new THREE.ShaderMaterial({
  vertexShader: `#include <common>
  #include <skinning_pars_vertex>
  attribute vec2 aMat; varying vec3 vN, vV, vR; varying float vP;
  void main() {
    #include <beginnormal_vertex>
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <begin_vertex>
    #include <skinning_vertex>
    vR = position; vP = aMat.y < 0.2 ? 1.0 : 0.0; vec4 p = modelViewMatrix * vec4(transformed, 1.0); vN = normalize(normalMatrix * objectNormal); vV = -p.xyz; gl_Position = projectionMatrix * p; }`,
  fragmentShader: `varying vec3 vN, vV, vR; varying float vP;
  float h3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
  void main() { float f = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), y = vR.y, x = abs(vR.x);
    float t = 0.24 + 0.13 * smoothstep(16.0, 78.0, y) + 0.42 * exp(-pow((y - 124.0) / 19.0, 2.0) - pow(x / 10.5, 2.0)) - 0.10 * smoothstep(15.0, 30.0, x) * step(90.0, y) - 0.14 * smoothstep(16.0, 5.0, y);
    t += 0.14 * smoothstep(9.0, 0.0, abs(y - 88.0)) * smoothstep(9.0, 2.0, x); t = mix(t, 0.97, vP * step(140.0, y)); t = mix(t, 0.80, vP * step(y, 140.0)); if (y > 168.0) t -= 0.22;
    t += 0.24 * (n3(vR * vec3(0.10, 0.075, 0.10)) - 0.5) + 0.05 * (n3(vR * 0.35) - 0.5); t *= 0.34 + 0.70 * smoothstep(0.05, 0.95, f);
    vec3 c = mix(vec3(0.05, 0.007, 0.014), vec3(0.30, 0.028, 0.02), smoothstep(0.08, 0.28, t)); c = mix(c, vec3(0.80, 0.12, 0.035), smoothstep(0.26, 0.46, t)); c = mix(c, vec3(1.05, 0.42, 0.10), smoothstep(0.46, 0.66, t)); c = mix(c, vec3(1.15, 0.80, 0.34), smoothstep(0.64, 0.82, t)); c = mix(c, vec3(1.25, 1.08, 0.72), smoothstep(0.74, 0.98, t));
    gl_FragColor = vec4(c, 1.0); }`,
});

/* ═════════ SOMEONE ═════════ */
/** Three finenesses of one body; the renderer asks for one when it is about to draw it: that is when it is made. */
class Paliers extends THREE.Object3D {
  constructor(mailles, seuils, fabrique) { super(); this.isLOD = true; this.autoUpdate = true; this.mailles = mailles; this.seuils = seuils; this.fabrique = fabrique; this.fait = mailles.map(() => false); this.add(...mailles); mailles.forEach((m, i) => (m.visible = i === 1)); }
  update(camera) {
    const e = this.matrixWorld.elements, c = camera.matrixWorld.elements, s = hyp(e[4], e[5], e[6]) || 1, d = hyp(e[12] - c[12], e[13] + 110 * s - c[13], e[14] - c[14]) * (camera.fov ? Math.tan((camera.fov * DEG) / 2) / 0.32 : 1); // seen through the lens: a long lens brings it nearer
    let n = 0; while (n < this.seuils.length && d > this.seuils[n]) n++;
    if (!this.fait[n]) { this.fait[n] = true; this.mailles[n].geometry = this.fabrique(n); }
    for (let i = 0; i < this.mailles.length; i++) this.mailles[i].visible = i === n;
  }
}
const VIDE = () => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(9), 3)); return g; };
const formes = new Map(), TON = new THREE.Color(), HSL = { h: 0, s: 0, l: 0 };
function couleurs(geo, pal) { const { zone, tone } = geo.userData, c = new Float32Array(zone.length * 3), lin = pal.map((v) => TON.set(v).toArray()); for (let i = 0; i < zone.length; i++) { const p = lin[zone[i]], t = tone[i]; c[i * 3] = p[0] * t; c[i * 3 + 1] = p[1] * t; c[i * 3 + 2] = p[2] * t; } const g = new THREE.BufferGeometry(); for (const n in geo.attributes) g.setAttribute(n, geo.attributes[n]); g.setIndex(geo.index); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; }

export function makePersonne({ habit = "client", seed = 0, taille = 1 } = {}) {
  const group = new THREE.Group(), dedans = new THREE.Group(); group.add(dedans);
  const H = HABITS[habit] ?? HABITS.client, Q = rng(7919 * (seed + 1) + habit.length * 131 + habit.charCodeAt(0)), pick = (l) => l[seed % l.length], v = seed ? () => Q() * 2 - 1 : () => 0;
  const t = 1 + 0.034 * v(), large = 1 + 0.05 * v(), enfant = taille < 0.9, voute = (H.voute ?? 0) + (seed ? 2 * Q() : 0); dedans.scale.set(taille * t * large, taille * t, taille * t * large);
  const [ch, cb] = pick(H.pal), nuance = (c, k = 0.05) => { TON.set(c).getHSL(HSL); return TON.setHSL(HSL.h + 0.012 * v(), clamp(HSL.s * (1 + 0.15 * v())), clamp(HSL.l * (1 + k * 1.6 * v()))).getHex(); }, fonce = (c, k) => TON.set(c).multiplyScalar(k).getHex();
  const poil = pick(H.cheveux ?? [null]), cHaut = nuance(ch), cBas = nuance(cb), pal = [];
  pal[HAUT] = cHaut; pal[COL] = habit === "bourgeois" ? fonce(cHaut, 0.94) : fonce(cHaut, 0.72); pal[CHEMISE] = H.chemise ?? 0xd9d3c6; pal[ACCENT] = H.accent ?? 0x55585a; pal[BAS] = cBas; pal[SOULIER] = H.soulier ?? (H.sale ? 0x7a6247 : 0x3a322c); pal[SEMELLE] = habit === "client" || habit === "capuche" ? 0xb9b4a8 : 0x24211f; pal[PEAU] = seed ? pick(TEINT) : TEINT[0];
  pal[CHEVEUX] = poil === "gris" ? 0xb4b0a6 : seed ? pick(POIL) : POIL[0]; pal[COIFFE] = H.coif ?? 0x33373c; pal[BORD] = fonce(pal[COIFFE], habit === "masque" ? 0.78 : 0.62); pal[BANDE] = H.bande ?? 0xd9d8cc; pal[NOIR] = 0x1a1c1f; pal[CUIR] = H.cuir ?? 0x25272a;
  const mode = { haut: H.haut, tete: H.tete, coiffe: H.coiffes ? pick(H.coiffes) : H.coiffe ?? null, cheveux: poil === "nuit" || poil === "bonnet" ? "court" : poil }, cle = JSON.stringify(mode);
  const chaud = habit === "chaud", mat = chaud ? chaleur() : etoffe("corps", 0.42), rig = squelette(), os = rig.M.map((m) => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; b.matrixWorld = m; return b; });
  const sk = new THREE.Skeleton(os, os.map(() => new THREE.Matrix4())), ID = new THREE.Matrix4();
  const mailles = [0, 1, 2].map(() => { const m = new THREE.SkinnedMesh(VIDE(), mat); m.bindMode = THREE.DetachedBindMode; m.bind(sk, ID); m.boundingSphere = new THREE.Sphere(V(0, 85, 0), 150); m.castShadow = m.receiveShadow = !chaud; m.userData.gens = true; return m; });
  let pret = false; const deb = { ...POSES.debout }; let cur = deb;
  const A = { tete: new THREE.Object3D(), dos: new THREE.Object3D(), mainG: new THREE.Object3D(), mainD: new THREE.Object3D() }; dedans.add(A.tete, A.dos, A.mainG, A.mainD);
  const reference = () => { if (pret) return; pret = true; sculpteur(); sk.boneInverses.forEach((m, i) => m.copy(REF.inv[i])); rig.reference(REF.rot); };
  dedans.add(new Paliers(mailles, [360, 1150], (n) => { const S = sculpteur(); const k = `${cle}|${n}`; let g = formes.get(k); if (!g) formes.set(k, (g = geometrie(S.corps(mode, n), ZONE))); return couleurs(g, pal); }));
  const courbe = voute ? { tronc: [0, 0, 0], tete: [0, 0] } : null;
  function pose(p) {
    reference(); cur = p;
    if (courbe) { const [a, b, c] = p.tronc, w = voute * max(0, 1 - abs(a) / 40); courbe.tronc[0] = a + w; courbe.tronc[1] = b; courbe.tronc[2] = c; courbe.tete[0] = p.tete[0] - w * 0.5; courbe.tete[1] = p.tete[1]; const o = Object.assign(tampon, p); o.tronc = courbe.tronc; o.tete = courbe.tete; rig.dresse(o, t, enfant ? 1.24 : 1); } else rig.dresse(p, t, enfant ? 1.24 : 1);
    A.tete.position.set(0, 28, 0).applyMatrix4(rig.M[HEA]); A.dos.position.set(0, 14, -13).applyMatrix4(rig.M[CHE]); A.mainG.position.set(0, GRIP, 1.5).applyMatrix4(rig.M[HAN]); A.mainD.position.set(0, GRIP, 1.5).applyMatrix4(rig.M[HAN + 1]);
  }
  const tampon = { ...REPOS }; pose(cur);
  return { group, A, pose, habit() {} };
}

/* ═════════ THE ELEPHANT: an African one, 3 m at the shoulder. The same way: one skin on a few bones ═════════ */
export function makeElephant() {
  const group = new THREE.Group(), A = { dos: new THREE.Object3D() }; A.dos.position.set(0, 300, 40); group.add(A.dos);
  const B = { corps: 0, tete: 1, t: [2, 3, 4, 5], oG: 6, oD: 7, queue: 8, j: [9, 10, 11, 12], oG2: 13, oD2: 14 }, NB = 15, M = Array.from({ length: NB }, () => new THREE.Matrix4()), piv = [[0, 200, 0], [0, 240, 120], [0, 212, 214], [0, 150, 240], [0, 92, 246], [0, 48, 240], [40, 255, 132], [-40, 255, 132], [0, 236, -148], [38, 0, 80], [-38, 0, 80], [39, 0, -92], [-39, 0, -92], [92, 250, 112], [-92, 250, 112]];
  const os = M.map((m) => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; b.matrixWorld = m; return b; }), sk = new THREE.Skeleton(os, M.map(() => new THREE.Matrix4()));
  const mat = etoffe("elephant", 1.7, { rough: 0.94, env: 0.6, cell: 5, cloud: 0.16, grain: 0.16, teinte: [0.9, 0.84, 0.76], repli: "(min(abs(mN(matR * vMat * 0.12) - 0.5), abs(mN(vMat.zxy * 0.10 + matR * vMat * 0.06 + 9.0) - 0.5)) * 1.4 + 0.45 * abs(mN(matR * vMat * 0.31) - 0.5)) * (1.0 - smoothstep(0.25, 0.9, fwidth(vMat.y)))" });
  const maille = new THREE.SkinnedMesh(VIDE(), mat); maille.bindMode = THREE.DetachedBindMode; maille.bind(sk, new THREE.Matrix4()); maille.boundingSphere = new THREE.Sphere(V(0, 165, 40), 330); maille.castShadow = maille.receiveShadow = true;
  group.add(new Paliers([maille], [], () => couleurs(geometrie(elephant(B, NB), [[0.92, 1], [0.42, 0.05], [0.7, 0.15], [0.25, 0], [0.9, 0.4], [0.9, 0.45]]), [0x85817c, 0xc9bd9f, 0xa79e8d, 0x120f0d, 0x4b443d, 0x7f7873])));
  const q = new THREE.Quaternion(), e = new THREE.Euler(), p = V(), o = V(), U = V(1, 1, 1), T0 = new THREE.Matrix4(), T1 = new THREE.Matrix4();
  /** Bone b turns about its pivot, on its parent. */
  const tourne = (b, parent, rx, ry, rz, dx = 0, dy = 0, dz = 0) => { p.set(...piv[b]); T0.compose(o.set(p.x + dx, p.y + dy, p.z + dz), q.setFromEuler(e.set(rx * DEG, ry * DEG, rz * DEG)), U); T1.makeTranslation(-p.x, -p.y, -p.z); T0.multiply(T1); if (parent == null) M[b].copy(T0); else M[b].multiplyMatrices(M[parent], T0); };
  function pose(k) {
    const s = 2 * k - 1, w = PI * k, bat = sin(w * 2) ** 2, sw = cos(w * 1.0); // s −1 → 1 the weight's side; the ear beats on the way
    tourne(0, null, 0, 0, 0.9 * s, 7 * s, -1.2 * abs(s), 0); tourne(1, 0, 3 + 2.5 * sw, 5 * s, -1.5 * s);
    tourne(2, 1, 3 * sw, 0, -5 * s); tourne(3, 2, 4 * sw, 0, -6 * s); tourne(4, 3, 5 * sw, 0, -7 * s); tourne(5, 4, 9 * sw, 0, -7 * s);
    tourne(6, 1, 0, -24 * bat, 0); tourne(13, 6, 0, -15 * bat, 0); tourne(7, 1, 0, 6 + 10 * bat, 0); tourne(14, 7, 0, 8 * bat, 0); tourne(8, 0, 0, 0, 16 * s);
    for (let i = 0; i < 4; i++) tourne(9 + i, null, 0, 0, -2.2 * s);
  }
  pose(0); return { group, A, pose };
}
function elephant(B, NB) {
  const TRONC = [[0, 228, 206, 27], [0, 196, 228, 22], [0, 160, 239, 17.5], [0, 120, 245, 14.2], [0, 82, 245, 11.6], [0, 50, 239, 9.8], [0, 30, 244, 8.8], [0, 22, 258, 7.6], [0, 27, 268, 6.6]];
  let U = 0; const trompe = (x, y, z) => { let d = 999, L = 0; for (let i = 0; i < TRONC.length - 1; i++) { const a = TRONC[i], b = TRONC[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l2 = dx * dx + dy * dy + dz * dz, t = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / l2), v = hyp(x - a[0] - dx * t, y - a[1] - dy * t, z - a[2] - dz * t) - mix(a[3], b[3], t); if (v < d) { d = v; U = L + t * sqrt(l2); } L += sqrt(l2); } return d; };
  const JB = [[38, 80, 1], [39, -92, 0]];
  function corps(x, y, z) {
    const X = abs(x); zn = 0; tn = 1;
    let d = el(x, y - 196, z + 12, 74, 80, 132); d = smin(d, el(x, y - 214, z - 74, 62, 86, 60), 34); d = smin(d, el(x, y - 214, z + 96, 64, 80, 58), 34); d = smin(d, el(x, y - 158, z + 8, 58, 56, 104), 30); // barrel, shoulder, rump, belly
    d = smin(d, cone(x, y, z, 0, 236, 92, 0, 250, 150, 60, 47), 26);
    let h = el(x, y - 252, z - 168, 42, 54, 46); h = smin(h, el(X - 15, y - 284, z - 168, 25, 24, 32), 16); h = smin(h, el(X - 25, y - 238, z - 186, 17, 26, 26), 14); h = smin(h, cone(x, y, z, 0, 206, 176, 0, 178, 206, 19, 9), 12); d = smin(d, h, 16); // skull: two domes, the temples, the lower lip
    let t = trompe(x, y, z); const u = U; t -= 0.9 * sin(u * 0.62 + 0.8 * noise(x * 0.1, u * 0.05, 2)) * ss(18, 60, u) + 0.35 * sin(u * 1.5); d = smin(d, t, 13);
    d = smin(d, cone(X, y, z, 17, 214, 200, 23, 196, 220, 12, 9.4), 6); // the sockets of the tusks
    for (const [lx, lz, av] of JB) { // legs: columns; the front ones straight, the hind ones with a knee and a hock
      let l = av ? min(cone(X, y, z, 34, 205, 76, lx, 108, lz + 3, 36, 23.5), cone(X, y, z, lx, 108, lz + 3, lx, 34, lz - 2, 23.5, 19.5)) : min(cone(X, y, z, 34, 200, -96, lx, 118, lz + 16, 42, 25), cone(X, y, z, lx, 118, lz + 16, lx, 58, lz - 6, 25, 18.8), cone(X, y, z, lx, 58, lz - 6, lx, 30, lz, 18.8, 19.6));
      l = smin(l, cone(X, y, z, lx, 22, lz + 2, lx, 8, lz + 5, 21.5, 25.5), 10); l -= (av ? 1.7 : 1.4) * fold(y * 0.075, X * 0.02 + z * 0.018, lz) * ss(205, 130, y) * ss(16, 34, y); d = smin(d, l, av ? 17 : 22);
    }
    d -= 2.6 * fold(x * 0.018 + 3, y * 0.028, z * 0.03) * ss(120, 150, y) * (z < 130 ? 1 : 0.3) + 1.2 * fold(y * 0.05 + z * 0.03, X * 0.03, z * 0.05 + 7); d -= 2.2 * fold(z * 0.06 + y * 0.012, X * 0.012, 5) * gauss(z, 122, 26) * ss(150, 180, y); // slack skin, the pleats of the neck
    d = smax(d, -y, 2); for (const [lx, lz] of JB) for (let i = -2; i <= 2; i++) { const an = i * 0.44 + 0.08, n = el((X - lx - sin(an) * 24.6) * cos(an), y - 6.4, z - lz - 5 - cos(an) * 24.8, 5, 6, 3.4); if (n < d) { zn = 2; d = n; } } // toenails
    const oy = el(X - 39.4, y - 246, z - 198, 3, 3.2, 3.5); if (oy < d) { zn = 3; d = oy; } else if (el(X - 39, y - 246, z - 198, 7, 6.5, 8) < 0) tn = 0.66; // the eye, in its wrinkles
    if (y < 40) tn *= 0.86 + 0.14 * ss(6, 40, y); return d;
  }
  const arc = new THREE.CatmullRomCurve3([V(20, 208, 206), V(26, 177, 228), V(31, 153, 256), V(32, 142, 288), V(29, 146, 314)]).getPoints(14), D = arc.map((p, i) => [p.x, p.y, p.z, 6.7 * sqrt(1 - i / 14.6)]);
  const defense = (x, y, z) => { const X = abs(x); zn = 1; tn = 1; let d = 99; for (let i = 0; i < 14; i++) d = min(d, cone(X, y, z, ...D[i].slice(0, 3), ...D[i + 1].slice(0, 3), D[i][3], D[i + 1][3])); tn = 0.82 + 0.18 * ss(222, 262, z); return d; };
  const queue = (x, y, z) => { zn = 0; tn = 1; let d = min(cone(x, y, z, 0, 238, -146, 0, 206, -166, 9, 6.5), cone(x, y, z, 0, 206, -166, 0, 128, -170, 6.5, 3.4)); const t = el(x, y - 110, z + 170, 3.6, 24, 6.4) + 1.1 * noise(x * 0.8, y * 0.05, z * 0.8); if (t < d) { zn = 4; tn = 0.7; } return min(d, t); };
  const pCorps = (x, y, z, W) => {
    const i = x > 0 ? 0 : 1; trompe(x, y, z); const u = U, tr = ss(20, 4, trompe(x, y, z) + 6) * (z > 196 ? 1 : 0), h = ss(104, 150, z - 0.15 * (y - 240)) * ss(150, 185, y + (z > 196 ? 60 : 0)), s = [30, 95, 150, 196].map((a, k) => ss(a - 24, a + 24, u) * (1 - (k < 3 ? ss([95, 150, 196][k] - 24, [95, 150, 196][k] + 24, u) : 0)));
    const t = tr * ss(6, 54, u); for (let k = 0; k < 4; k++) W[B.t[k]] = t * s[k]; const rest = 1 - t; W[B.tete] = rest * h; const lg = rest * (1 - h) * ss(170, 70, y); W[B.j[z > 0 ? i : 2 + i]] = lg; W[B.corps] = rest * (1 - h) - lg;
  };
  const autour = (x, y, z) => min(corps(x, y, z), defense(x, y, z)), O = { nb: NB, ao: [[5, 0.26], [15, 0.2], [34, 0.12]] }, list = [
    peau(corps, [[-92, -4, -178], [92, 322, 284]], 4.1, pCorps, autour, { ...O, relax: (x, y, z) => ss(60, 130, y) * (z < 190 ? 0.9 : 0.3), tours: 260 }), peau(defense, [[-42, 136, 196], [42, 216, 338]], 2.4, (x, y, z, W) => (W[B.tete] = 1), autour, O), peau(queue, [[-12, 78, -180], [12, 250, -134]], 2.3, (x, y, z, W) => { const k = ss(240, 215, y); W[B.queue] = k; W[B.corps] = 1 - k; }, (x, y, z) => min(queue(x, y, z), corps(x, y, z)), O),
  ];
  /* the ears: Africa's outline, thin, fanned, their edge turned over; veins in relief. One sheet with two faces */
  const BORDS = table([[0, 40, 0], [0.12, 84, 10], [0.28, 118, 20], [0.45, 126, 26], [0.62, 104, 25], [0.8, 74, 14], [0.92, 38, 4], [1, 12, 0]]);
  for (const s of [1, -1]) {
    const nu = 30, nv = 44, pos = [], nor = [], index = [], zone = [], tone = [], si = [], sw = [], at = (u, v, out) => { // v 0 the top of the hinge → 1 its bottom
      const w = BORDS(v, 1), hy = 292 - 92 * v, r = u * w, fan = -0.74 + 0.48 * v, cy = hy - r * (0.05 + 0.62 * v) + 20 * u * (1 - v) * (1 - u * 0.7), k = 16 * sin(u * 2.2) * sin(PI * clamp(v * 1.05)), rip = 3.4 * sin(v * 17 + u * 2) * u * u + 1.6 * fold(u * 2.2, v * 5, 3);
      return out.set(s * (38 + r * cos(fan) + k * 0.4), cy - 20 * u * v, 132 + r * sin(fan) + k + rip + (u > 0.86 ? -(u - 0.86) * 60 * (1 - v) : 0)); };
    const a = V(), b = V(), c = V(), n = V(), n1 = V(), add = (face) => { const base = pos.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; at(u, v, a); at(min(1, u + 0.01), v, b).sub(at(max(0, u - 0.01), v, c)); n.copy(b); at(u, min(1, v + 0.01), b).sub(at(u, max(0, v - 0.01), c)); n.cross(b).normalize().multiplyScalar(-s); if (n.z < 0) n.negate(); const th = mix(3.2, 0.9, u) * (i === nu ? 0 : 1); n1.copy(n).multiplyScalar(face); pos.push(a.x + n1.x * th, a.y + n1.y * th, a.z + n1.z * th); nor.push(n1.x, n1.y, n1.z); zone.push(5); tone.push((face > 0 ? 1.02 : 0.86) * mix(0.62, 1, ss(0, 0.2, u)) * (0.94 + 0.12 * noise(u * 9, v * 14, 1))); const e = s > 0 ? B.oG : B.oD, e2 = s > 0 ? B.oG2 : B.oD2, k0 = ss(0, 0.16, u), k2 = ss(0.3, 0.75, u); si.push(B.tete, e, e2, 0); sw.push(1 - k0, k0 * (1 - k2), k0 * k2, 0); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = base + j * (nu + 1) + i, r = p + nu + 1; if (face * s > 0) index.push(p, r, p + 1, p + 1, r, r + 1); else index.push(p, p + 1, r, p + 1, r + 1, r); } };
    add(1); add(-1); list.push({ pos, nor, index, zone, tone, si, sw });
  }
  return assemble(list);
}
