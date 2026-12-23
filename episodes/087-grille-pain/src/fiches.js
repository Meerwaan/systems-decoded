// DOSSIER 087 — THE CORDS, THE PLUGS, THE SOCKETS (both toasters). docs/087-decors.md › fiches.js
//   buildFiches() → { group, A, update(p, time) }
//     p   plugA plugB  0 in the wall · 0.1 the cord is taut, the plug still holds · 0.4 straight out, its two pins seen · 1 lying on the worktop
//         second (B is there or not) · courant2 (the current in B's cord: lit from the toaster up to this fraction of the cord)
//     A   ficheA ficheB (they follow the plug) priseA priseB
// NOBODY HOLDS IT: the gesture is told by the cord. It lies on the wood, slack → it straightens, the plug leans → the plug comes at once →
// the cord drops, the plug falls, tips once and stays, its pins toward us.
// THE CORD is a clamped cubic B-spline of eight points (it stays inside their hull: never under the worktop), RINGS × SIDES vertices
// written in place. Nothing is allocated once it is built.
import * as THREE from "three";
import { solid, box, cyl, lathe, plate, anchor } from "@kit/build3d.js";
import { SOCKETS, CORDS, PLUG_OUT } from "./plan.js";

const RINGS = 84, SIDES = 12, CTRL = 8;
const clamp01 = (x) => Math.min(1, Math.max(0, x)), smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a, b, k) => a + (b - a) * k;

/** The weight of every control point at every ring, once and for all. */
const BASIS = (() => {
  const K = [0, 0, 0, 0, 1, 2, 3, 4, 5, 5, 5, 5], W = new Float32Array((RINGS + 1) * CTRL);
  const b = (i, d, t) => {
    if (!d) return (t >= K[i] && t < K[i + 1]) || (t === 5 && K[i + 1] === 5 && K[i] < 5) ? 1 : 0;
    const l = K[i + d] - K[i], r = K[i + d + 1] - K[i + 1];
    return (l ? ((t - K[i]) / l) * b(i, d - 1, t) : 0) + (r ? ((K[i + d + 1] - t) / r) * b(i + 1, d - 1, t) : 0);
  };
  for (let j = 0; j <= RINGS; j++) for (let i = 0; i < CTRL; i++) W[j * CTRL + i] = b(i, 3, (5 * j) / RINGS);
  return W;
})();

function cable(radius, mat) {
  const n = (RINGS + 1) * (SIDES + 1), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), along = new Float32Array(n), idx = [], C = new Float32Array((RINGS + 1) * 3);
  for (let i = 0; i <= RINGS; i++) for (let j = 0; j <= SIDES; j++) {
    along[i * (SIDES + 1) + j] = i / RINGS;
    if (i < RINGS && j < SIDES) { const a = i * (SIDES + 1) + j, c = a + SIDES + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); }
  }
  const g = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage), Q = new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute("position", P); g.setAttribute("normal", Q); g.setAttribute("aAlong", new THREE.BufferAttribute(along, 1)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  const co = Array.from({ length: SIDES + 1 }, (_, j) => Math.cos((j / SIDES) * Math.PI * 2)), si = Array.from({ length: SIDES + 1 }, (_, j) => Math.sin((j / SIDES) * Math.PI * 2));
  return { mesh, draw(c) {
    for (let i = 0; i <= RINGS; i++) { let x = 0, y = 0, z = 0; for (let k = 0; k < CTRL; k++) { const w = BASIS[i * CTRL + k]; x += w * c[k * 3]; y += w * c[k * 3 + 1]; z += w * c[k * 3 + 2]; } C[i * 3] = x; C[i * 3 + 1] = y; C[i * 3 + 2] = z; }
    let nx = 0, ny = 1, nz = 0; // carried from ring to ring: the cord never twists
    for (let i = 0, v = 0; i <= RINGS; i++) {
      const a = Math.max(0, i - 1) * 3, b = Math.min(RINGS, i + 1) * 3; let tx = C[b] - C[a], ty = C[b + 1] - C[a + 1], tz = C[b + 2] - C[a + 2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      const d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz; const m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m;
      const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx;
      for (let j = 0; j <= SIDES; j++, v += 3) { const X = co[j] * nx + si[j] * bx, Y = co[j] * ny + si[j] * by, Z = co[j] * nz + si[j] * bz; nor[v] = X; nor[v + 1] = Y; nor[v + 2] = Z; pos[v] = C[i * 3] + X * radius; pos[v + 1] = C[i * 3 + 1] + Y * radius; pos[v + 2] = C[i * 3 + 2] + Z * radius; }
    }
    P.needsUpdate = Q.needsUpdate = true;
  } };
}

/** The cord's rubber; the current in it: wide slow dashes running to the toaster, up to `uCur` of its length. */
function rubber(tone) {
  const m = solid(tone, { rough: 0.42, env: 1.3 }), U = { uCur: { value: 0 }, uT: { value: 0 } }; m.userData.finish = false;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aAlong; varying float vAlong;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAlong = aAlong;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uCur, uT; varying float vAlong;").replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      { float lit = step(0.004, uCur) * (1.0 - smoothstep(uCur - 0.02, uCur + 0.004, vAlong)), d = fract(vAlong * 8.0 + uT * 0.6), e = (vAlong - uCur) / 0.035;
        float dash = smoothstep(0.0, 0.16, d) * (1.0 - smoothstep(0.5, 0.74, d)), tip = exp(-e * e) * step(uCur, 0.985);
        totalEmissiveRadiance += vec3(1.0, 0.1, 0.027) * lit * (0.55 + 0.55 * dash + 1.2 * tip); }`);
  };
  m.customProgramCacheKey = () => "087-cord";
  return { m, U };
}

const rr = (w, h, r, S = new THREE.Shape(), cx = 0, cy = 0) => {
  const x = cx - w / 2, y = cy - h / 2, q = 0.4477 * r; S.moveTo(x + r, y); S.lineTo(x + w - r, y); S.bezierCurveTo(x + w - q, y, x + w, y + q, x + w, y + r); S.lineTo(x + w, y + h - r); S.bezierCurveTo(x + w, y + h - q, x + w - q, y + h, x + w - r, y + h);
  S.lineTo(x + r, y + h); S.bezierCurveTo(x + q, y + h, x, y + h - q, x, y + h - r); S.lineTo(x, y + r); S.bezierCurveTo(x, y + q, x + q, y, x + r, y); return S;
};
const disc = (r, S = new THREE.Path(), x = 0, y = 0) => { S.absarc(x, y, r, 0, Math.PI * 2, true); return S; };
const toZ = (g) => g.rotateX(Math.PI / 2); // a turned piece, its axis brought on +z
const SEAT = 0.16, REAR = 7.1, R = 1.86; //  the plug's face from the wall · its length, to the cord · its radius

function line(name, tone, body) {
  const g = new THREE.Group(), S = SOCKETS[name], F = CORDS[name], O = PLUG_OUT[name], ox = F[0] - 12.4;
  const white = solid(0xe9e5db, { rough: 0.38, coat: 0.35 }), well = solid(0xc9c4b8, { rough: 0.5, double: true }), hole = solid(0x08090a, { rough: 0.9, env: 0.1 });
  const skin = solid(body, { rough: 0.4, env: 1.4 }), pin = solid(0xd9dcda, { rough: 0.2, metal: 0.5, env: 1.9 }), cord = rubber(tone);
  for (const m of [white, well, hole, skin, pin]) m.userData.finish = false;
  const add = (to, geo, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; to.add(q); return q; };

  // the socket: a frame, the insert in it (a hair of shadow between them), the round well, two holes, the earth pin above them
  const wall = new THREE.Group(); wall.position.set(...S); g.add(wall);
  const frame = rr(8.6, 8.6, 0.9); frame.holes.push(rr(6.05, 6.05, 0.45, new THREE.Path())); add(wall, plate(frame, 1.0, { bevel: 0.22, round: 3 }), white);
  add(wall, box(6.4, 6.4, 0.5, 0.1), hole, 0, 0, 0.25);
  const insert = rr(5.86, 5.86, 0.4); insert.holes.push(disc(2.08)); add(wall, plate(insert, 0.72, { bevel: 0.14, round: 3, curveSegments: 48 }), white, 0, 0, 0.52);
  add(wall, toZ(new THREE.CylinderGeometry(2.09, 2.0, 1.12, 56, 1, true)), well, 0, 0, 0.62); add(wall, toZ(cyl(2.05, 0.1, 0.02, 48)), well, 0, 0, 0.52);
  for (const x of [-0.95, 0.95]) add(wall, toZ(cyl(0.33, 0.06, 0.02, 24)), hole, x, 0, 0.57);
  add(wall, toZ(lathe([[0, 0], [0.24, 0], [0.24, 1.0], [0.12, 1.2], [0, 1.2]], 20, { bevel: 0.05 })), pin, 0, 1.02, 0.5);

  // the plug: its face at z 0, the pins on −z, moulded in one piece with its grip and the ribbed sleeve that holds the cord
  const plug = new THREE.Group(); plug.rotation.order = "YXZ"; g.add(plug);
  add(plug, toZ(lathe([[0, 0], [R, 0], [R, 1.35], [1.5, 1.85], [1.12, 2.6], [1.02, 4.3], [0.72, 4.75], [0, 4.75]], 64, { bevel: 0.16, round: 3 })), skin);
  add(plug, box(3.0, 1.5, 2.7, 0.55, 5), skin, 0, 0, 3.05); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) add(plug, box(0.16, 1.1, 0.24, 0.07), skin, s * 1.52, 0, 2.25 + i * 0.52);
  const sleeve = [[0, 0]]; for (let i = 0; i < 5; i++) { const r = 0.74 - i * 0.055; sleeve.push([r, i * 0.5], [r, i * 0.5 + 0.32], [r - 0.2, i * 0.5 + 0.34], [r - 0.2, i * 0.5 + 0.49]); } sleeve.push([0.4, 2.55], [0, 2.55]);
  add(plug, toZ(lathe(sleeve, 28, { crease: 40 })), skin, 0, 0, 4.6);
  for (const x of [-0.95, 0.95]) { add(plug, toZ(lathe([[0, -1.95], [0.13, -1.93], [0.25, -1.75], [0.25, 0.1], [0, 0.1]], 24, { crease: 50 })), pin, x, 0, 0); add(plug, toZ(cyl(0.38, 0.08, 0.03, 24)), pin, x, 0, -0.02); }
  add(plug, toZ(cyl(0.36, 0.06, 0.02, 24)), pin, 0, 1.02, -0.01); add(plug, toZ(cyl(0.27, 0.06, 0.02, 24)), hole, 0, 1.02, -0.03);
  for (const s of [-1, 1]) add(plug, box(0.75, 0.1, 1.0, 0.04), pin, 0, s * (R - 0.01), 0.56); // the earth clips on its edge
  // where the cord leaves the toaster
  add(g, toZ(lathe([[0, -0.6], [0.8, -0.6], [0.7, 0], [0.55, 1.4], [0.4, 1.7], [0, 1.7]], 28, { bevel: 0.08 })).rotateY(Math.PI), skin, F[0], F[1], F[2]);

  const rope = cable(CORDS.r, cord.m); g.add(rope.mesh);
  // four shapes of the cord, its four middle points ([x, y, z] × 4)
  const y = 0.4, REST = [F[0] + 6, y, -12, F[0] + 10, y, -17, S[0] + 7, y, -21, S[0] + 2.4, 5, -18], OUT = [F[0] + 6, y, -14, F[0] + 10, y, -21, F[0] + 11, y, -10, S[0] + 5, 9, -10.6], DOWN = [ox + 15, y, -16, ox + 22.5, y, -21, ox + 28.5, y, -12, ox + 31.2, y, 0];
  const c = new Float32Array(CTRL * 3); let last = -1;
  c[0] = F[0]; c[1] = F[1]; c[2] = F[2] - 1; c[3] = F[0]; c[4] = F[1] - 0.7; c[5] = F[2] - 4;
  return { g, plug: anchor(plug, 0, 2.4, 1), wall: anchor(g, S[0], S[1] + 5, S[2]), set(k, cur, time) {
    cord.U.uCur.value = cur; cord.U.uT.value = time;
    if (k === last) return; last = k;
    const a = smooth(0, 0.1, k), p = clamp01((k - 0.1) / 0.3), l = clamp01((k - 0.4) / 0.6), u = smooth(0, 0.85, l), side = 1 - (1 - l) ** 2.2;
    const y4 = S[1] - 1.2, h = l < 0.7 ? 1 - (l / 0.7) ** 2 : 0.07 * Math.sin((Math.PI * (l - 0.7)) / 0.3), rest = R + 0.06;
    plug.position.set(mix(S[0], O[0], side), l ? rest + (y4 - rest) * h : S[1] - 1.2 * p * p, mix(S[2] + SEAT + 9 * p, O[2], l));
    const rx = mix(0.09 * a * (1 - p) + 0.24 * p, 0.17, u), ry = 2.4 * u; plug.rotation.set(rx, ry, 0.5 * u);
    const ax = Math.sin(ry) * Math.cos(rx), ay = -Math.sin(rx), az = Math.cos(ry) * Math.cos(rx), E = plug.position;
    c[21] = E.x + ax * REAR; c[22] = Math.max(y, E.y + ay * REAR); c[23] = E.z + az * REAR; c[18] = E.x + ax * (REAR + 4); c[19] = Math.max(y, E.y + ay * (REAR + 4)); c[20] = E.z + az * (REAR + 4);
    const whip = 3 * Math.sin(Math.PI * l) + 1.6 * Math.sin(Math.PI * p);
    for (let i = 0; i < 4; i++) for (let q = 0; q < 3; q++) { // slack → taut → dropped → lying
      const j = i * 3 + q, t = (i + 1.4) / 6.4, taut = mix(c[q], c[21 + q], t) - (q === 1 ? 0.8 * Math.sin(Math.PI * t) : 0);
      c[6 + j] = Math.max(q === 1 ? y : -1e3, mix(mix(mix(REST[j], taut, a), OUT[j], p), DOWN[j], u) + (q === 1 ? whip * Math.sin(Math.PI * t) : 0));
    }
    c[4] = mix(F[1] - 0.7, mix(F[1], c[22], 0.12), a * (1 - p)); // it lifts where it leaves the toaster, when it pulls
    rope.draw(c);
  } };
}

export function buildFiches() {
  const group = new THREE.Group(), A = line("A", 0x34393d, 0x2b2f33), B = line("B", 0x4b423b, 0x36312d); group.add(A.g, B.g);
  return { group, A: { ficheA: A.plug, ficheB: B.plug, priseA: A.wall, priseB: B.wall }, update(p, time = 0) { A.set(p.plugA, 0, time); B.g.visible = p.second > 0.5; if (B.g.visible) B.set(p.plugB, p.courant2, time); } };
}
