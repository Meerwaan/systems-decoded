// DOSSIER 067 — Freinage d'urgence : THE TWO PEOPLE of the film, sculpted, solid and painted (no capsule dummy, no toy).
// Journal: docs/journal/067-personnages.md.
//
//   makeDriver({ seat, foot, wheel, tilt, rim }) → { group, head, mats }
//     YOU at the wheel, built straight in the car's frame (nose −z, +x your right): an adult in a slate jacket, dark
//     trousers, leather shoes; a neck, a head with short hair and ears, no drawn eyes; both hands closed on the rim
//     (fingers wrapped round it, the thumb over it); the right foot flat on the floor AWAY from the pedal. `group` sits
//     at the cabin's origin (identity); `head` is the head's centre (the anchor A.head). `mats`: solid() materials,
//     faded by voiture.js (fadeMats) with `driver`.
//   makeChild({ coat }) → { kid, mats, pose(dist, step) }
//     The pedestrian, about 7 years old, 1.15 m to the hood's crown, built facing −x, feet at the origin: an A-line
//     raincoat in `coat` (a lit varnish, not a glow), its hood up over a real face left in the hood's shadow (no eyes,
//     no hole), real small hands, trousers into rubber boots of his size. `pose` runs it by the distance run (one
//     stride = KID.stride: no foot slides). `mats` are created at opacity 0.999 so rue.js can fade and flatten them.
import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { solid } from "@kit/build3d.js";

const DEG = Math.PI / 180;
const UP = new THREE.Vector3(0, 1, 0);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const mix = (a, b, u) => a + (b - a) * u;
const g2 = (x, s) => Math.exp(-((x / s) ** 2));
const ss = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Move every vertex (fn(v, n): v to edit, n its first position), the seams welded first, then light it again. */
function warp(geo, fn) {
  geo.deleteAttribute("uv");
  geo.deleteAttribute("normal");
  geo = mergeVertices(geo, 1e-4);
  const p = geo.attributes.position, v = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    n.copy(v);
    fn(v, n);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Fabric, skin, leather: matt-ish, low environment, never the kit's machining grain. */
function paint(color, o = {}) {
  const m = solid(color, { rough: 0.8, env: 0.45, ...o });
  m.userData.finish = false;
  return m;
}

function put(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/** A soft limb along +y from 0 to len: r0 → r1, a muscle's bulge, round ends (flattened by cap0 / cap1), cloth folds. */
function limbGeo(r0, r1, len, { bulge = 0, at = 0.3, folds = 0, rad = 24, cap0 = 0.75, cap1 = 0.75 } = {}) {
  const pts = [];
  for (let i = 0; i <= 6; i++) {
    const a = (-Math.PI / 2) * (1 - i / 6);
    pts.push(new THREE.Vector2(Math.max(0.01, r0 * Math.cos(a)), r0 * cap0 * Math.sin(a)));
  }
  const N = 18;
  for (let i = 1; i < N; i++) {
    const u = i / N;
    pts.push(new THREE.Vector2(mix(r0, r1, u) * (1 + bulge * g2(u - at, 0.28)), u * len));
  }
  for (let i = 0; i <= 6; i++) {
    const a = (Math.PI / 2) * (i / 6);
    pts.push(new THREE.Vector2(Math.max(0.01, r1 * Math.cos(a)), len + r1 * cap1 * Math.sin(a)));
  }
  return warp(new THREE.LatheGeometry(pts, rad), (v) => {
    if (!folds) return;
    const th = Math.atan2(v.z, v.x), u = clamp01(v.y / len);
    const f = folds * (0.6 * Math.sin(3 * th + 7 * u) + 0.4 * Math.sin(5 * th - 11 * u + 1)) * Math.sin(Math.PI * u);
    v.x *= 1 + f;
    v.z *= 1 + f;
  });
}

/** A limb laid from a to b (in parent's frame). */
function limb(parent, mat, a, b, r0, r1, o) {
  const m = put(parent, limbGeo(r0, r1, a.distanceTo(b), o), mat);
  m.position.copy(a);
  m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  return m;
}

/** An ellipsoid. */
function ball(parent, mat, p, rx, ry = rx, rz = rx, seg = 28) {
  const m = put(parent, new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), mat);
  m.position.copy(p);
  m.scale.set(rx, ry, rz);
  return m;
}

/** Two bones from `from` toward `target`: where the middle joint goes (bent toward `pole`), and where the end lands. */
function bend(from, target, a, b, pole) {
  const d = Math.min(a + b - 0.5, Math.max(Math.abs(a - b) + 0.5, from.distanceTo(target)));
  const along = target.clone().sub(from).normalize();
  const foot = (a * a - b * b + d * d) / (2 * d);
  const out = Math.sqrt(Math.max(0, a * a - foot * foot));
  const p = pole.clone().addScaledVector(along, -pole.dot(along)).normalize();
  return { mid: from.clone().addScaledVector(along, foot).addScaledVector(p, out), end: from.clone().addScaledVector(along, d) };
}

/** A shoe or a boot's foot along −z, its origin at the ankle: an egg rounder at the toe, the toe lower than the instep,
 *  the sole flat at y = −drop, the heel `heel` behind the ankle. */
function shoeGeo(L, W, H, heel, drop) {
  return warp(new THREE.SphereGeometry(1, 40, 24), (v, n) => {
    const front = clamp01(-n.z);
    let y = n.y;
    if (y > 0) y *= 1 - 0.62 * front ** 1.4;
    y = Math.max(y, -0.5);
    const x = n.x * (n.z > 0 ? 1 - 0.2 * n.z : 1 - 0.14 * front * front);
    v.set((x * W) / 2, ((y + 0.5) / 1.5) * H - drop, (n.z * L) / 2 - (L / 2 - heel));
  });
}

/** A head facing −z (half sizes w, h, d): a fuller skull behind, a narrower jaw, a nose, a brow, a chin; `o` doses
 *  the features (a child: a small nose, round cheeks, no sockets). n is a direction (a point of the unit sphere). */
function headShape(v, n, w, h, d, o) {
  const front = clamp01(-n.z * 1.3);
  let x = n.x, y = n.y, z = n.z;
  if (y < 0) {
    const q = -y;
    x *= 1 - o.jaw * q * q;
    if (z > 0) z *= 1 - 0.38 * q;
  }
  if (z > 0 && y > -0.15) z *= 1.05;
  if (z < 0) z *= 0.9;
  v.set(x * w, y * h, z * d);
  v.z -= front * o.nose * g2(n.x, 0.13) * g2(n.y + 0.2, 0.17);
  v.z -= front * o.brow * g2(n.y - 0.14, 0.07) * g2(n.x, 0.5);
  v.z += front * o.socket * g2(Math.abs(n.x) - 0.33, 0.12) * g2(n.y - 0.03, 0.08);
  v.z -= front * o.chin * g2(n.x, 0.28) * g2(n.y + 0.84, 0.13);
  v.x *= 1 + o.cheeks * front * g2(n.y + 0.35, 0.25);
  return v;
}

/* ═══════════════════════════════════════════════════════════════ YOU, at the wheel */

export function makeDriver({ seat, foot, wheel, tilt, rim = 18.5 }) {
  const jacket = paint(0x8b9198, { rough: 0.76 });
  const seam = paint(0x55595f, { rough: 0.7 });
  const trousers = paint(0x4a4e55, { rough: 0.86, env: 0.35 });
  const shirt = paint(0xd6cfc1, { rough: 0.72 });
  const skin = paint(0xc49f87, { rough: 0.52, env: 0.5 });
  const hair = paint(0x2b2420, { rough: 0.62, env: 0.5 });
  const leather = paint(0x1f1d1c, { rough: 0.34, coat: 0.35, coatRough: 0.3, env: 0.6 });
  const soleMat = paint(0x6a665f, { rough: 0.9 });
  const mats = [jacket, seam, trousers, shirt, skin, hair, leather, soleMat];
  const group = new THREE.Group();
  const sx = seat[0];

  // the trunk: a jacket over the shoulders, leaning back into the seat (the back fuller than the chest)
  const trunk = new THREE.Group();
  trunk.position.set(sx, seat[1], seat[2] + 3);
  trunk.rotation.x = 11 * DEG;
  group.add(trunk);
  const JK = [[0.1, -4], [14.6, -3.6], [15.8, 0], [15.6, 8], [14.9, 17], [15.3, 27], [16.8, 36], [18.0, 42], [17.6, 46.5], [14.5, 50], [9.5, 52.2], [6.8, 53.2], [0.1, 53.6]];
  const prof = new THREE.SplineCurve(JK.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(64);
  const shape = (v) => {
    const th = Math.atan2(v.z, v.x);
    const f = 0.022 * Math.sin(7 * th + 0.25 * v.y) * g2(v.y - 3, 7) + 0.012 * Math.sin(4 * th - 0.4 * v.y) * g2(v.y - 30, 6);
    v.x *= 1 + f;
    v.z *= (v.z < 0 ? 0.66 : 0.76) * (1 + f);
  };
  put(trunk, warp(new THREE.LatheGeometry(prof, 56), shape), jacket);
  // the zip line down the front (−z), the collar round the neck, the shirt's V under it
  const front = prof.filter((p) => p.y > -3 && p.y < 49.5).map((p) => new THREE.Vector2(p.x * 1.012, p.y));
  put(trunk, warp(new THREE.LatheGeometry(front, 2, Math.PI - 0.022, 0.044), shape), seam);
  const collar = put(trunk, new THREE.TorusGeometry(7.6, 2.2, 12, 40).rotateX(Math.PI / 2), jacket, 0, 51.4, -0.4);
  collar.rotation.x = 0.22;
  collar.scale.set(1, 1, 0.92);
  const vee = put(trunk, new THREE.ConeGeometry(3.0, 6.6, 16).rotateZ(Math.PI), shirt, 0, 49.4, -8.6);
  vee.rotation.x = 0.55;
  vee.scale.set(1, 1, 0.32);

  // the hips sunk in the cushion
  ball(group, trousers, V(sx, seat[1] + 1.5, seat[2] + 4), 17.5, 9.5, 14);

  // the legs: knees up under the wheel, the right foot flat on the floor, far from the pedal
  const legs = [
    [1, V(foot[0], foot[1] + 8, foot[2] + 8), -8 * DEG],
    [-1, V(sx - 17, foot[1] + 8, foot[2] - 4), 10 * DEG],
  ];
  for (const [s, ankle, yaw] of legs) {
    const hip = V(sx + s * 9, seat[1] + 1.5, seat[2] + 2);
    const { mid: knee, end } = bend(hip, ankle, 45, 44, V(s * 0.25, 1, 0));
    limb(group, trousers, hip, knee, 7.6, 5.6, { bulge: 0.05, folds: 0.025, at: 0.25 });
    ball(group, trousers, knee, 5.6);
    limb(group, trousers, knee, end.clone().addScaledVector(UP, 1.5), 5.2, 4.9, { folds: 0.02, cap1: 0.2 });
    const shoe = new THREE.Group();
    shoe.position.copy(end);
    shoe.rotation.y = yaw;
    group.add(shoe);
    put(shoe, shoeGeo(28, 10, 8.8, 6, 8), leather);
    put(shoe, shoeGeo(28.7, 10.7, 2.4, 6.35, 8.15), soleMat);
  }

  // the arms: shoulders → elbows (down and out) → the hands closed on the rim
  group.updateMatrixWorld(true);
  const wf = new THREE.Group(); // the steering wheel's own frame (voiture.js: WHEEL_C, rotation.x = tilt)
  wf.position.set(...wheel);
  wf.rotation.x = tilt;
  group.add(wf);
  wf.updateMatrix();
  const basis = new THREE.Matrix4();
  for (const s of [-1, 1]) {
    const S = trunk.localToWorld(V(s * 17.2, 45.6, 0.8));
    ball(trunk, jacket, V(s * 16.4, 45, 0.8), 6.4, 6.8, 6.6);
    // the hand, in the wheel's frame: P on the rim, R outward, T along it, N toward you
    const phi = s < 0 ? 170 * DEG : 10 * DEG;
    const R = V(Math.cos(phi), Math.sin(phi), 0), T = V(-Math.sin(phi), Math.cos(phi), 0), N = V(0, 0, 1);
    const P = R.clone().multiplyScalar(rim);
    const upT = T.clone().multiplyScalar(Math.sign(Math.cos(phi))); // toward the top of the wheel: the index, the thumb
    const ring = basis.makeBasis(R, N, R.clone().cross(N));
    const q = new THREE.Quaternion().setFromRotationMatrix(ring);
    for (const [o, k] of [[-2.85, 0.86], [-0.95, 0.94], [0.95, 0.94], [2.85, 0.86]]) {
      const at = P.clone().addScaledVector(T, o * Math.sign(Math.cos(phi)));
      const f = put(wf, new THREE.TorusGeometry(2.85, 0.92 * k, 10, 20, 205 * DEG).rotateZ(-175 * DEG), skin);
      f.position.copy(at);
      f.quaternion.copy(q);
      const a = -175 * DEG;
      ball(wf, skin, at.clone().addScaledVector(R, 2.85 * Math.cos(a)).addScaledVector(N, 2.85 * Math.sin(a)), 0.92 * k, 0.92 * k, 0.92 * k, 14);
    }
    const Np = N.clone().addScaledVector(R, -0.35).normalize(), Rp = R.clone().addScaledVector(N, 0.35).normalize();
    const palmC = P.clone().addScaledVector(R, 3.3).addScaledVector(N, 2.9);
    const palm = ball(wf, skin, palmC, 4.2, 4.8, 1.9);
    palm.quaternion.setFromRotationMatrix(basis.makeBasis(T, Np, Rp));
    const tb = P.clone().addScaledVector(N, 2.9).addScaledVector(upT, 3.4).addScaledVector(R, 1.2);
    limb(wf, skin, tb, P.clone().addScaledVector(N, 2.3).addScaledVector(upT, 2.4).addScaledVector(R, -2.6), 1.2, 1.0);
    const W = P.clone().addScaledVector(R, 3.0).addScaledVector(N, 7.6).applyMatrix4(wf.matrix);
    const palmG = palmC.clone().applyMatrix4(wf.matrix);
    const { mid: E, end: Wr } = bend(S, W, 31, 27, V(s * 0.55, -1, 0.35));
    const back = E.clone().sub(Wr).normalize();
    const cuff = Wr.clone().addScaledVector(back, 3.6);
    limb(group, jacket, S, E, 5.6, 4.8, { folds: 0.03, bulge: 0.04 });
    ball(group, jacket, E, 4.8);
    limb(group, jacket, E, cuff, 4.7, 4.1, { folds: 0.03, cap1: 0.2 });
    limb(group, skin, cuff.clone().addScaledVector(back, 2), palmG, 2.55, 2.35);
  }

  // the neck and the head (no drawn eyes): short hair, ears, a nose, a brow
  const nb = trunk.localToWorld(V(0, 51, -1.5));
  const hc = nb.clone().add(V(0, 16, -7));
  limb(group, skin, nb, hc.clone().add(V(0, -5, 1.5)), 5.4, 5.0);
  const head = new THREE.Group();
  head.position.copy(hc);
  head.rotation.x = -0.05;
  group.add(head);
  const W2 = 7.6, H2 = 11.2, D2 = 10;
  const ADULT = { jaw: 0.3, nose: 2.0, brow: 0.7, socket: 0.55, chin: 0.8, cheeks: 0 };
  put(head, warp(new THREE.SphereGeometry(1, 56, 40), (v, n) => headShape(v, n, W2, H2, D2, ADULT)), skin);
  for (const s of [-1, 1]) {
    const ear = ball(head, skin, V(s * W2 * 0.97, -0.9, 0.9), 1.1, 3.0, 1.9, 18);
    ear.rotation.y = s * 0.3;
  }
  // the hair: a cap of the same skull, tilted back (low at the nape, the hairline high on the brow), a little volume
  put(head, warp(new THREE.SphereGeometry(1, 48, 28, 0, Math.PI * 2, 0, 1.8).rotateX(0.62), (v, n) => {
    headShape(v, n, W2, H2, D2, ADULT);
    const lift = 1.055 + 0.05 * clamp01(n.y) + 0.01 * Math.sin(11 * Math.atan2(n.x, n.z) + 6 * n.y);
    v.multiplyScalar(lift);
  }), hair);

  return { group, head, mats };
}

/* ═══════════════════════════════════════════════════════════════ THE CHILD */

/** One stride (cm): one step, half a cycle of the run. */
const STRIDE = 70;

export function makeChild({ coat: coatColor, stride = STRIDE }) {
  const O = { opacity: 0.999 };
  const coat = paint(new THREE.Color(coatColor).multiplyScalar(0.86), { rough: 0.4, coat: 0.6, coatRough: 0.22, env: 0.6, ...O });
  const lining = paint(0x5a2416, { rough: 0.85, ...O });
  lining.side = THREE.BackSide;
  const trousers = paint(0x5d636b, { rough: 0.86, ...O });
  const rubber = paint(0x2c3034, { rough: 0.32, coat: 0.5, coatRough: 0.2, env: 0.6, ...O });
  const soleMat = paint(0x77736c, { rough: 0.9, ...O });
  const skin = paint(0xc9a28a, { rough: 0.55, env: 0.5, ...O });
  const faceSkin = paint(0x9f7b66, { rough: 0.6, env: 0.35, ...O }); // in the hood's shadow: darker than the hands
  const hair = paint(0x3a2a21, { rough: 0.6, ...O });
  const zip = paint(0x2a2422, { rough: 0.6, ...O });
  const mats = [coat, lining, trousers, rubber, soleMat, skin, faceSkin, hair, zip];

  const kid = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = 55;
  kid.add(hips);
  const upper = new THREE.Group();
  hips.add(upper);

  // the coat: an A-line lathe (hem 45 cm off the ground, shoulders at 89), its folds, flattened front to back
  const prof = new THREE.SplineCurve([[0.1, -10], [13.4, -9.8], [13.9, -8.3], [13.4, -3], [12.7, 3], [12.2, 10], [11.9, 16], [12.2, 23], [12.1, 28], [11.3, 32.4], [9.2, 35.6], [6.6, 38.0], [5.6, 39.4], [0.1, 40.2]].map(([r, y]) => new THREE.Vector2(r, y))).getPoints(60);
  const fold = (v) => {
    const th = Math.atan2(v.z, v.x);
    const f = 0.06 * ss(10, -9.5, v.y) * Math.sin(6 * th + 1.6 * Math.sin(2 * th + 0.6)) + 0.014 * Math.sin(11 * th + 1.3) * ss(4, -9, v.y) + 0.02 * g2(v.y - 21, 4) * Math.sin(9 * th);
    v.x *= 1 + f;
    v.z *= 1 + f;
  };
  const coatGeo = (k, phi0, phiLen, pts = prof) => warp(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p.x * k, p.y)), 64, phi0, phiLen), fold).scale(0.78, 1, 1);
  put(upper, coatGeo(1, 0, Math.PI * 2), coat);
  put(upper, warp(new THREE.TorusGeometry(13.55, 0.75, 8, 64).rotateX(Math.PI / 2).translate(0, -9.4, 0), fold).scale(0.78, 1, 1), coat); // the hem
  put(upper, coatGeo(1.03, 1.5 * Math.PI - 0.035, 0.07, prof.filter((p) => p.y > -9.5 && p.y < 38.5)), zip); // the zip
  for (const s of [-1, 1]) {
    const flap = put(upper, new THREE.BoxGeometry(1.2, 2.4, 6.0), coat, -9.0, 2.6, s * 6.4);
    flap.rotation.set(0, s * 0.42, s * -0.08);
  }
  put(upper, limbGeo(3.3, 3.2, 8), skin, 0, 37, 0); // the neck
  put(upper, new THREE.TorusGeometry(6.4, 2.0, 12, 36).rotateX(Math.PI / 2), coat, 0.3, 38.9, 0).scale.set(0.86, 1, 1); // the collar

  // the hood up: a shell open toward −x round a real face; its lining shows inside; a rolled rim and a peak frame the
  // face, which stays in the hood's shadow
  const hood = new THREE.Group();
  hood.position.set(-0.6, 49.4, 0);
  upper.add(hood);
  const OPEN = 1.05, HX = 11, HY = 11.4, HZ = 8.8;
  const drape = (v, n) => {
    if (n.y < 0) { // the lower half widens and its back falls onto the collar
      const q = -n.y;
      v.z *= 1 + 0.12 * q;
      v.x *= 1 + 0.08 * q * (n.x > 0 ? 1.6 : 0.4);
      v.y -= 0.2 * q * q * Math.max(0, n.x + 0.3);
    }
    if (n.x < -0.4 && n.y > 0.25) v.x -= 0.15 * (n.y - 0.25) * Math.min(1, (-n.x - 0.4) / 0.35); // the peak
    v.addScaledVector(n, 0.04 * g2(n.z, 0.1) * clamp01(n.x + 0.6) * (n.y > -0.2 || n.x > 0 ? 1 : 0)); // the seam
    v.multiplyScalar(1 + 0.018 * Math.sin(5 * Math.atan2(n.z, n.y) + 2 * n.x));
    v.x *= HX;
    v.y *= HY;
    v.z *= HZ;
  };
  const shell = (k) => warp(new THREE.SphereGeometry(1, 56, 32, 0, Math.PI * 2, OPEN, Math.PI - OPEN).rotateZ(Math.PI / 2), (v, n) => (drape(v, n), v.multiplyScalar(k)));
  put(hood, shell(1), coat);
  put(hood, shell(0.94), lining);
  put(hood, warp(new THREE.TorusGeometry(Math.sin(OPEN), 0.12, 10, 56).rotateY(Math.PI / 2).translate(-Math.cos(OPEN), 0, 0), drape), coat);
  // the face: a child's (round cheeks, a small nose, no eyes), set a little back in the hood, a fringe under the peak
  const face = new THREE.Group();
  face.position.set(1.0, -0.5, 0);
  face.rotation.y = Math.PI / 2; // built facing −z: turned to face −x
  hood.add(face);
  const CHILD = { jaw: 0.16, nose: 0.8, brow: 0.15, socket: 0, chin: 0.3, cheeks: 0.06 };
  const FW = 7.0, FH = 10, FD = 8.6;
  put(face, warp(new THREE.SphereGeometry(1, 48, 34), (v, n) => headShape(v, n, FW, FH, FD, CHILD)), faceSkin);
  put(face, warp(new THREE.SphereGeometry(1, 40, 18, 0, Math.PI * 2, 0, 1.0).rotateX(-0.31), (v, n) => {
    headShape(v, n, FW, FH, FD, CHILD);
    v.multiplyScalar(1.045 + 0.012 * Math.sin(17 * Math.atan2(n.x, n.y)));
  }), hair);

  // the arms: shoulder → elbow → hand. Sleeves a little wide, creased, a rolled cuff, the lining's dark inside
  const arm = (s) => {
    const sh = new THREE.Group();
    sh.position.set(0, 34, s * 10.6);
    upper.add(sh);
    ball(sh, coat, V(0, -0.6, 0), 4.6, 4.6, 4.1, 22);
    limb(sh, coat, V(0, 0, 0), V(0, -18, 0), 4.3, 3.9, { folds: 0.035 });
    const el = new THREE.Group();
    el.position.y = -18;
    sh.add(el);
    ball(el, coat, V(), 3.9, 3.9, 3.9, 20);
    limb(el, coat, V(0, 0, 0), V(0, -13.4, 0), 3.9, 4.25, { folds: 0.03, cap1: 0.12 });
    put(el, new THREE.TorusGeometry(4.15, 0.55, 8, 28).rotateX(Math.PI / 2), coat, 0, -13.3, 0);
    put(el, new THREE.CircleGeometry(3.8, 20).rotateX(Math.PI / 2), zip, 0, -13.5, 0);
    // the hand, loosely closed, palm toward the body: wrist, palm, four curled fingers, the thumb in front
    const hand = new THREE.Group();
    hand.position.y = -14;
    hand.rotation.z = -0.15;
    el.add(hand);
    limb(hand, skin, V(0, 1.6, 0), V(0, -2.2, 0), 1.6, 1.55);
    ball(hand, skin, V(-0.1, -4.4, 0), 2.5, 3.2, 1.3, 20);
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Group();
      f.position.set(-1.65 + i * 1.1, -7.0, 0);
      f.rotation.x = s * 0.8;
      hand.add(f);
      put(f, new THREE.CapsuleGeometry(0.6, 2.1 - 0.25 * Math.abs(i - 1), 4, 10), skin, 0, -1.6, 0);
    }
    const th = put(hand, new THREE.CapsuleGeometry(0.68, 2.0, 4, 10), skin, -2.3, -4.2, -s * 0.7);
    th.rotation.z = 0.5;
    return { sh, el };
  };
  const armP = arm(1), armN = arm(-1);

  // the legs: hip → knee → boot (trousers tucked into rubber boots of his size, a lighter sole)
  const leg = (s) => {
    const hip = new THREE.Group();
    hip.position.set(0, -2, s * 5.6);
    hips.add(hip);
    limb(hip, trousers, V(0, 1, 0), V(0, -23, 0), 5.1, 4.1, { bulge: 0.04, folds: 0.03 });
    const knee = new THREE.Group();
    knee.position.y = -23;
    hip.add(knee);
    ball(knee, trousers, V(), 4.1, 4.1, 4.1, 20);
    limb(knee, trousers, V(0, 0, 0), V(0, -9, 0), 3.9, 3.7);
    const shaft = [[3.7, -27], [4.25, -24], [4.35, -18], [4.5, -12], [4.75, -7.2]].map(([r, y]) => new THREE.Vector2(r, y));
    put(knee, new THREE.LatheGeometry(shaft, 28), rubber);
    put(knee, new THREE.TorusGeometry(4.75, 0.5, 8, 28).rotateX(Math.PI / 2), rubber, 0, -7.2, 0);
    put(knee, new THREE.RingGeometry(3.5, 4.8, 28).rotateX(-Math.PI / 2), zip, 0, -7.5, 0);
    const boot = new THREE.Group();
    boot.position.y = -24;
    knee.add(boot);
    put(boot, shoeGeo(19.5, 8.2, 9, 5, 6.6).rotateY(Math.PI / 2), rubber);
    put(boot, shoeGeo(20, 8.8, 2.6, 5.25, 6.75).rotateY(Math.PI / 2), soleMat);
    return { hip, knee };
  };
  const legP = leg(1), legN = leg(-1);

  function pose(dist, step) {
    const ph = (Math.PI * dist) / stride; // one stride = one step: half a cycle
    const s = Math.sin(ph), c = Math.cos(ph);
    hips.position.y = 55 + step * (2.4 * Math.abs(s) - 1.6);
    upper.rotation.z = 0.2 * step; // the lean into the run (top toward −x)
    upper.rotation.y = 0.14 * s * step; //  the shoulders turn against the hips
    hood.rotation.z = -0.12 * step; //      the head stays up, looking where it runs
    legP.hip.rotation.z = -step * (0.12 + 0.6 * s); // higher in front than behind
    legN.hip.rotation.z = -step * (0.12 - 0.6 * s);
    legP.knee.rotation.z = step * (0.2 + 1.25 * Math.max(0, c));
    legN.knee.rotation.z = step * (0.2 + 1.25 * Math.max(0, -c));
    armP.sh.rotation.z = 0.75 * s * step;
    armN.sh.rotation.z = -0.75 * s * step;
    armP.sh.rotation.x = -0.05 - 0.07 * step;
    armN.sh.rotation.x = 0.05 + 0.07 * step;
    armP.el.rotation.z = -(0.2 + step * (0.95 + 0.35 * Math.max(0, -s))); // the elbow closes as the arm comes forward
    armN.el.rotation.z = -(0.2 + step * (0.95 + 0.35 * Math.max(0, s)));
  }
  return { kid, mats, pose };
}
