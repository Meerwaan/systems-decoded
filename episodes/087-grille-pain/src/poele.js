// DOSSIER 087 — THE NEXT FILE: a pellet stove lit in a living room, at night. docs/087-decors.md › poele.js
//   buildPoele() → { group, A, lights, update(p, time) }     p   feu 0 → 1     A   vitre reservoir
// THE STOVE  painted steel, rounded corners, a cast door and its glass, louvres, a flue. THE HOPPER is closed, behind and on top, full of
//   pellets, apart from the fire: seen through one clean cut in the right flank. What separates the two is behind the paint: not shown.
// THE FIRE   the little flame of 082/src/feu.js (its slices, its noise), three tongues blown out of the pot. Nothing leaves the glass.
// THE LIGHT  the fire is the lamp: `foyer` lights the box, `sol` throws the door's window on the floor (the only shadow); `lampe`, a reading
//   lamp out of the frame on the right, shows the flank and the pellets. THE ROOM goes on past the chimney breast: windows, a sofa, a chair.
import * as THREE from "three";
import { solid, glow, setGlow, box, cyl, lathe, plate, anchor, edgesOf } from "@kit/build3d.js";
import { matte, put, lamp, planks, plaster, canvasTex, rng, clamp01 } from "../../082-sapin-qui-s-embrase/src/outils.js";
import { POELE as P } from "./plan.js";

/* ───────────────────────────────────────────── the flame (082's recipe) */

function noiseVolume(size) {
  const ease = (t) => t * t * (3 - 2 * t), data = new Uint8Array(size ** 3 * 2);
  for (let c = 0; c < 2; c++) {
    const R = rng(41 + c * 17), lattice = (n) => {
      const g = Float32Array.from({ length: n * n * n }, () => R()), at = (x, y, z) => g[((x % n) * n + (y % n)) * n + (z % n)], l = (p, q, t) => p + (q - p) * t;
      return (u, v, w) => { const x = u * n, y = v * n, z = w * n, a = Math.floor(x), b = Math.floor(y), d = Math.floor(z), i = ease(x - a), j = ease(y - b), k = ease(z - d); return l(l(l(at(a, b, d), at(a, b, d + 1), k), l(at(a, b + 1, d), at(a, b + 1, d + 1), k), j), l(l(at(a + 1, b, d), at(a + 1, b, d + 1), k), l(at(a + 1, b + 1, d), at(a + 1, b + 1, d + 1), k), j), i); };
    }, o1 = lattice(4), o2 = lattice(8), o3 = lattice(16);
    let i = c; for (let z = 0; z < size; z++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++, i += 2) { const u = (x + 0.5) / size, v = (y + 0.5) / size, w = (z + 0.5) / size; data[i] = Math.round(255 * clamp01(0.5 + ((o1(u, v, w) + 0.5 * o2(u, v, w) + 0.25 * o3(u, v, w)) / 1.75 - 0.5) * 2.1)); }
  }
  const t = new THREE.Data3DTexture(data, size, size, size); t.format = THREE.RGFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}
const SLICES = 26;
/** The box that holds the flame: its foot at the group's origin, H high. */
function buildFlame() {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute("position", q.attributes.position);
  g.setAttribute("aI", new THREE.InstancedBufferAttribute(Float32Array.from({ length: SLICES }, (_, i) => i), 1)); g.instanceCount = SLICES;
  const U = { uNoise: { value: noiseVolume(48) }, uTime: { value: 0 }, uH: { value: 20 }, uC: { value: new THREE.Vector3(0, 11, 0) }, uB: { value: new THREE.Vector3(13, 12, 9) } };
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: U, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */ `
      attribute float aI; uniform vec3 uC, uB; uniform float uTime; varying vec3 vP; varying float vDs;
      void main() {
        mat3 R = transpose(mat3(viewMatrix)); vec3 r = R[0], u = R[1], f = -R[2];
        float half_ = dot(abs(f), uB), k = (aI + fract(uTime * 60.0)) / ${SLICES}.0; vDs = 2.0 * half_ / ${SLICES}.0;
        vP = uC + f * (half_ * (1.0 - 2.0 * k)) + r * (position.x * dot(abs(r), uB)) + u * (position.y * dot(abs(u), uB));
        gl_Position = projectionMatrix * viewMatrix * vec4(modelMatrix[3].xyz + vP, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      precision highp float; precision highp sampler3D; uniform sampler3D uNoise; uniform vec3 uC, uB; uniform float uTime, uH; varying vec3 vP; varying float vDs;
      vec3 heat(float T) {
        vec3 c = mix(vec3(0.20, 0.018, 0.003), vec3(0.80, 0.115, 0.014), smoothstep(0.0, 0.3, T)); c = mix(c, vec3(1.12, 0.33, 0.045), smoothstep(0.25, 0.55, T));
        c = mix(c, vec3(1.45, 0.72, 0.16), smoothstep(0.5, 0.78, T)); return mix(c, vec3(1.8, 1.25, 0.5), smoothstep(0.76, 1.0, T));
      }
      vec2 tongue(vec3 p, vec4 k, float ph) { // k: where it stands (x, z), how wide, how high
        float H = uH * k.w, u = p.y / max(H, 0.5); if (u < 0.0 || u > 1.0) return vec2(0.0);
        float t = uTime * 1.15 + ph;
        vec2 w = texture(uNoise, vec3(0.31 + ph, u * 0.15 - t * 0.6, 0.7)).rg - 0.5;
        vec2 q = (p.xz - k.xy * (1.0 - 0.55 * u)) / H - w * 0.42 * u * u - vec2(0.05 * sin(u * 6.0 - t * 10.0) * u, 0.0);
        vec2 n = texture(uNoise, vec3(q.x * 0.62 + ph, u * 0.26 - t * 1.25, q.y * 0.62)).rg - 0.5, m = texture(uNoise, vec3(q.x * 1.7 + 0.4 + ph, u * 0.55 - t * 2.0, q.y * 1.7)).rg - 0.5;
        q.x += (n.g * 0.36 + m.g * 0.14) * u;
        float W = 0.27 * k.z * pow(max(sin(3.1416 * pow(u, 0.5)), 0.0), 1.2) + 0.002, r = length(q) / W + (n.r * 0.8 + m.r * 1.3) * smoothstep(0.08, 0.7, u);
        float body = (1.0 - smoothstep(0.80, 0.99, r)) * mix(0.4, 1.8, smoothstep(0.2, 0.85, r));
        float T = mix(0.30, 1.02, smoothstep(0.04, 0.38, u)) * (1.0 - 0.50 * smoothstep(0.5, 1.0, u)) * (1.0 - 0.45 * smoothstep(0.45, 1.0, r)) + 0.7 * m.r + 0.08;
        return vec2(body * mix(0.05, 0.36, smoothstep(0.03, 0.4, u)) * 17.0 / max(H, 6.0), T);
      }
      void main() {
        if (any(greaterThan(abs(vP - uC), uB))) discard;
        vec2 a = tongue(vP, vec4(0.4, 0.0, 1.15, 1.0), 0.0), b = tongue(vP, vec4(-5.0, 1.0, 1.1, 0.72), 3.7), c = tongue(vP, vec4(5.2, -0.6, 1.1, 0.8), 7.9);
        float d = a.x + b.x + c.x; if (d < 0.002) discard; float T = (a.x * a.y + b.x * b.y + c.x * c.y) / d, o = 1.0 - exp(-d * vDs);
        gl_FragColor = vec4(heat(clamp(T, 0.0, 1.0)) * o, o * mix(0.3, 0.95, smoothstep(0.05, 0.6, T)));
      }`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 6;
  return { mesh, U };
}

/* ───────────────────────────────────────────── shapes */

const rr = (x0, x1, y0, y1, r, S = new THREE.Shape()) => { S.moveTo(x0 + r, y0); S.lineTo(x1 - r, y0); S.quadraticCurveTo(x1, y0, x1, y0 + r); S.lineTo(x1, y1 - r); S.quadraticCurveTo(x1, y1, x1 - r, y1); S.lineTo(x0 + r, y1); S.quadraticCurveTo(x0, y1, x0, y1 - r); S.lineTo(x0, y0 + r); S.quadraticCurveTo(x0, y0, x0 + r, y0); return S; };
const holed = (outer, ...holes) => { outer.holes.push(...holes); return outer; };
const hole = (...a) => rr(...a, new THREE.Path());
const quiet = (m) => { m.castShadow = false; return m; };

/** Cloth: a weave that takes the light, no pattern. */
const weave = (seed, tone, repeat) => canvasTex(256, 256, (g, w, h) => { const R = rng(seed); g.fillStyle = `rgb(${tone.join()})`; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = R() < 0.5 ? "rgba(0,0,0,0.14)" : "rgba(255,240,215,0.10)"; g.fillRect(R() * w, R() * h, 4, 1.6); } }, { repeat });

/* ───────────────────────────────────────────── the living room */

function room(g) {
  const oak = matte(0xffffff, { rough: 0.42, env: 0.7, map: planks(8709, 8, [132, 88, 54], [5, 7]) }), wall = matte(0xb9ab98, { rough: 0.96, map: plaster(8710, [176, 160, 138]) }), trim = matte(0xcfc4b0, { rough: 0.7 }), far = matte(0x6f675c, { rough: 1 });
  put(g, new THREE.PlaneGeometry(1000, 1000).rotateX(-Math.PI / 2), oak, -100, 0, 0);
  // the chimney breast behind the stove: a panelled dado, a rail, a skirting; it ends on the left, and the room goes on behind it
  quiet(put(g, box(360, 270, 30, 0.6), wall, 132, 135, -56)); put(g, box(361, 11, 2, 0.5), trim, 132, 5.5, -40.4); put(g, box(361, 3, 3, 0.9), trim, 132, 92, -40.2);
  for (const [x0, x1] of [[-38, 30], [40, 108], [118, 186]]) { const f = holed(rr(x0, x1, 18, 84, 0.4), hole(x0 + 2.4, x1 - 2.4, 20.4, 81.6, 0.3)); put(g, plate(f, 1.4, { bevel: 0.5, round: 2 }), trim, 0, 0, -41); }
  // far: a wall, three tall windows on the night, a long curtain between each
  quiet(put(g, new THREE.PlaneGeometry(900, 270), far, -350, 135, -330));
  const night = new THREE.ShaderMaterial({ vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying vec2 v; void main() { vec3 c = mix(vec3(0.20, 0.19, 0.18), vec3(0.050, 0.062, 0.078), smoothstep(0.05, 0.85, v.y)); c *= 1.0 - 0.75 * smoothstep(0.02, 0.0, v.y - 0.14 - 0.05 * sin(v.x * 9.0) - 0.03 * sin(v.x * 23.0)); gl_FragColor = vec4(c, 1.0); }" });
  const cloth = matte(0x857a6b, { rough: 1, map: weave(8711, [190, 178, 160], [2, 4]) });
  for (const x of [-450, -330, -210, -90]) {
    put(g, new THREE.PlaneGeometry(74, 180), night, x, 130, -328); for (const dx of [-37, 0, 37]) put(g, box(dx ? 5 : 3, 184, 4, 0.6), trim, x + dx, 130, -326); for (const y of [40, 150, 221]) put(g, box(78, y === 150 ? 3 : 5, 4, 0.6), trim, x, y, -326);
    for (let i = 0; i < 6; i++) put(g, cyl(3.4 + (i % 2), 226, 0.5, 18), cloth, x + 47 + i * 5, 113, -322 + (i % 2) * 3);
  }
  // the sofa under the windows, the armchair nearer, its side to the fire, a throw on its arm
  const linen = matte(0x8f8371, { rough: 1, map: weave(8712, [205, 192, 170], [3, 2]) }), wool = matte(0x7b3a24, { rough: 1, map: weave(8713, [190, 176, 160], [2, 2]) }), leg = matte(0x3a2819, { rough: 0.6 });
  const sofa = new THREE.Group(); sofa.position.set(-270, 0, -262); g.add(sofa); put(sofa, box(230, 24, 88, 7), linen, 0, 26, 0); put(sofa, box(230, 58, 24, 9), linen, 0, 58, -34, -0.12); for (const x of [-55, 55]) put(sofa, box(104, 16, 66, 7), linen, x, 44, 8); for (const x of [-112, 112]) put(sofa, box(20, 40, 90, 8), linen, x, 44, 0);
  const chair = new THREE.Group(); chair.position.set(-128, 0, -118); chair.rotation.y = 0.95; g.add(chair);
  put(chair, box(74, 18, 72, 7), linen, 0, 26, 0); put(chair, box(56, 15, 58, 7), linen, 0, 41, 6); put(chair, box(74, 62, 18, 9), linen, 0, 66, -30, -0.18); for (const x of [-34, 34]) put(chair, box(14, 30, 70, 6.5), linen, x, 46, 2);
  put(chair, box(18, 3, 44, 1.4), wool, 34, 61.5, 8); put(chair, box(3, 26, 44, 1.4), wool, 42.5, 49, 8); for (const x of [-28, 28]) for (const z of [-26, 28]) put(chair, cyl(1.5, 18, 0.3, 16, 2.4), leg, x, 9, z);
  // under the stove, a steel plate; in front of it, a rug with a fringe
  const slab = solid(0x24282b, { rough: 0.35, metal: 0.3, env: 1.3 }); slab.userData.finish = false; put(g, plate(rr(-48, 48, -62, 40, 3), 0.8, { bevel: 0.2 }).rotateX(-Math.PI / 2), slab, 0, 0, 0);
  const rug = matte(0xb7a88c, { rough: 1, map: weave(8714, [206, 192, 166], [9, 5]) }), band = matte(0x6b3b26, { rough: 1, map: weave(8715, [200, 180, 160], [12, 1]) });
  put(g, plate(rr(-130, 90, -215, -88, 2), 1.4, { bevel: 0.6 }).rotateX(-Math.PI / 2), rug, 0, 0, 0); for (const z of [96, 101.5, 202]) put(g, box(219, 0.4, z === 101.5 ? 1.2 : 3.2, 0.15), band, -20, 1.4, z);
}

/* ───────────────────────────────────────────── the stove */

export function buildPoele() {
  const group = new THREE.Group(), stove = new THREE.Group(); group.add(stove); room(group);
  const [y0, y1] = P.door.y, [h0, h1] = P.hopper.y, [z0, z1] = P.hopper.z, X = P.w / 2, Zf = P.d / 2, Y0 = 5, Y1 = P.h - 3;
  const paint = solid(0x737d82, { rough: 0.46, metal: 0.2, env: 1.5 }), cast = solid(0x30363a, { rough: 0.6, metal: 0.3, env: 1.4 }), black = solid(0x0b0d0e, { rough: 0.8, env: 0.4 }), bright = solid(0xd9d6cc, { rough: 0.35, metal: 0.4, env: 1.6 }), sheet = solid(0x9aa1a4, { rough: 0.45, metal: 0.45, env: 1.4 }), brick = solid(0x6f6152, { rough: 0.95, env: 0.2 });
  for (const m of [paint, cast, black, bright, sheet, brick]) m.userData.finish = false;
  const add = (geo, m, x = 0, y = 0, z = 0, line = 0) => { const q = put(stove, geo, m, x, y, z); if (line) q.add(edgesOf(geo, { width: 1.8, opacity: line })); return q; };

  // the body: two rounded front corners, the front around its door, the left flank, the back; the right flank with its cut
  const r = 6; for (const s of [-1, 1]) add(new THREE.CylinderGeometry(r, r, Y1 - Y0, 24, 1, true, s > 0 ? 0 : -Math.PI / 2, Math.PI / 2), paint, s * (X - r), (Y0 + Y1) / 2, Zf - r);
  add(plate(holed(rr(-X + r, X - r, Y0, Y1, 0.1), hole(-P.door.w / 2 - 1, P.door.w / 2 + 1, y0 - 1, y1 + 1, 2)), 1.4, { bevel: 0.05 }), paint, 0, 0, Zf - 1.4);
  add(box(1.4, Y1 - Y0, P.d - r, 0.2), paint, -X + 0.7, (Y0 + Y1) / 2, -r / 2); add(box(P.w, Y1 - Y0, 1.4, 0.2), paint, 0, (Y0 + Y1) / 2, -Zf + 0.7);
  const C = [-z1 - 1.4, -z0 + 0.4, h0 - 3, h1 + 1.2, 2.4]; // the cut, in (−z, y)
  add(plate(holed(rr(-(Zf - r), Zf, Y0, Y1, 0.1), hole(...C)), 1.2, { bevel: 0.05 }).rotateY(Math.PI / 2), paint, X - 1.2, 0, 0);
  add(plate(holed(rr(C[0] - 0.55, C[1] + 0.55, C[2] - 0.55, C[3] + 0.55, 2.9), hole(...C)), 0.5, { bevel: 0.12 }).rotateY(Math.PI / 2), bright, X - 0.35, 0, 0);
  // plinth, top, louvres, the ash door's line
  add(box(P.w - 5, 5, P.d - 5, 0.6), black, 0, 2.6, 0); add(plate(rr(-X - 1.2, X + 1.2, -Zf - 1.4, Zf + 0.6, 6.6), 2.6, { bevel: 0.7, round: 4 }).rotateX(-Math.PI / 2), cast, 0, Y1, 0, 0.35);
  for (let i = 0; i < 4; i++) { add(box(30, 1.1, 0.6, 0.25), black, 0, 80 + i * 3.6, Zf - 0.1); add(box(30.6, 0.7, 1.5, 0.3), cast, 0, 81.2 + i * 3.6, Zf + 0.2); }
  add(box(40, 0.35, 0.3, 0.1), black, 0, 24.5, Zf - 0.05); add(box(40, 0.35, 0.3, 0.1), black, 0, 7.6, Zf - 0.05); add(cyl(1.1, 1.0, 0.2, 28).rotateX(Math.PI / 2), bright, 0, 20.5, Zf + 0.4);
  // the hopper's lid, shut, its bar; the flue
  add(box(43, 1.7, 21, 0.6), cast, 0, P.h + 0.8, (z0 + z1) / 2, 0.5); for (const x of [-7, 7]) add(cyl(0.45, 2, 0.1, 16), bright, x, P.h + 2.4, z1 - 3.4); add(cyl(0.6, 17, 0.2, 20).rotateZ(Math.PI / 2), bright, 0, P.h + 3.5, z1 - 3.4);
  add(cyl(4.4, 250, 0.2, 40), cast, -12, 145, -33); for (const y of [118, 176]) add(cyl(4.8, 2.2, 0.3, 40), cast, -12, y, -33);

  // THE HOPPER: its own box of sheet steel, shut on every side but the cut; its floor slopes to the front; full
  const hx = X - 2.4, zm = (z0 + z1) / 2, hz = z1 - z0; add(box(2 * hx, 1, hz, 0.2), sheet, 0, h1 + 0.2, zm); for (const z of [z0 + 0.4, z1 - 0.4]) add(box(2 * hx, h1 - h0, 0.8, 0.2), sheet, 0, (h0 + h1) / 2, z); const floor = add(box(2 * hx, 1, hz + 1.4, 0.2), sheet, 0, h0 + 2.4, zm); floor.rotation.x = 0.2;
  add(box(2 * hx - 7, 24, hz - 3, 0.5), matte(0x6d4a28), -2, h0 + 16, zm); // the mass behind the first pellets
  const R = rng(8716), wood = matte(0xffffff, { rough: 0.85, env: 0.5 }), PL = new THREE.CapsuleGeometry(0.42, 1.7, 4, 9), im = new THREE.InstancedMesh(PL, wood, 1500), o = new THREE.Object3D(), tint = new THREE.Color(), level = (z) => h1 - 9.5 - 0.16 * (z - z0) + 0.7 * Math.sin(z * 0.9);
  for (let i = 0; i < 1500; i++) {
    const lay = i < 900, z = z0 + 1.6 + R() * (hz - 3.2), top = level(z), low = h0 + 3.6 - 0.2 * (z - zm), y = lay ? low + R() * (top - low) : top - 1.1 * R(), x = lay ? hx - 0.9 - 2.2 * R() * R() : hx - 1 - R() * (2 * hx - 3);
    o.position.set(x, y, z); o.rotation.set(R() * 6.3, R() * 0.7 - 0.35, lay ? R() * 0.8 - 0.4 : 1.2 + R() * 0.7); if (lay) o.rotation.order = "XYZ"; o.updateMatrix(); im.setMatrixAt(i, o.matrix); const k = 0.72 + 0.4 * R(); im.setColorAt(i, tint.setRGB(0.66 * k, 0.44 * k, 0.235 * k));
  }
  im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; stove.add(im);

  // the fire's box: pale fire-brick, grooved; the door, cast, and its glass; the handle
  const zb = -2, zc = (zb + Zf - 1.4) / 2, dz = Zf - 1.4 - zb, wi = P.door.w + 4; add(box(wi, y1 - y0 + 4, 1.4, 0.2), brick, 0, (y0 + y1) / 2, zb); for (const s of [-1, 1]) add(box(1.2, y1 - y0 + 4, dz, 0.2), brick, (s * wi) / 2, (y0 + y1) / 2, zc); add(box(wi, 1.2, dz, 0.2), cast, 0, y0 - 1.2, zc); add(box(wi, 1.2, dz, 0.2), brick, 0, y1 + 1.4, zc);
  for (let i = 0; i < 9; i++) add(box(1.7, y1 - y0 + 2, 0.7, 0.3), brick, -16.4 + i * 4.1, (y0 + y1) / 2, zb + 0.9);
  const D = P.door.w / 2; add(plate(holed(rr(-D - 3.6, D + 3.6, y0 - 3.6, y1 + 3.6, 3.4), hole(-D, D, y0, y1, 2)), 2.4, { bevel: 0.6, round: 4 }), cast, 0, 0, Zf - 0.1, 0.45);
  const pane = solid(0x0a0c0e, { rough: 0.06, env: 1.6, opacity: 0.14 }); pane.depthWrite = false; pane.userData.finish = false; const gl = quiet(add(new THREE.PlaneGeometry(P.door.w + 0.4, y1 - y0 + 0.4), pane, 0, (y0 + y1) / 2, Zf + 0.9)); gl.receiveShadow = false; gl.renderOrder = 9;
  for (const y of [41, 53]) add(cyl(0.5, 2.6, 0.1, 16).rotateX(Math.PI / 2), bright, D + 1.8, y, Zf + 3.4); add(cyl(0.75, 17, 0.25, 24), bright, D + 1.8, 47, Zf + 4.8);
  // the pot: a cast cup with holes, a bed of embers, the flame
  const pot = [0, y0 + 0.2, 10]; add(lathe([[0, 0], [6.4, 0], [8.4, 5], [7.7, 5], [6.6, 3.4], [0, 3.4]], 48, { bevel: 0.15, round: 2 }), cast, ...pot); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; add(new THREE.SphereGeometry(0.42, 10, 8), black, Math.cos(a) * 7.35, pot[1] + 2.4, pot[2] + Math.sin(a) * 7.35); }
  const hot = glow(0xff5b2e, 1.4), bed = new THREE.InstancedMesh(PL, hot, 90); for (let i = 0; i < 90; i++) { const a = R() * 6.283, q = 6.6 * Math.sqrt(R()); o.position.set(pot[0] + Math.cos(a) * q, pot[1] + 3.9 + (1 - q / 7) * 1.4 * R(), pot[2] + Math.sin(a) * q); o.rotation.set(R() * 6, R() * 6, R() * 6); o.updateMatrix(); bed.setMatrixAt(i, o.matrix); const k = 0.25 + R(); bed.setColorAt(i, tint.setRGB(k, k * 0.8, k * 0.6)); } bed.frustumCulled = false; stove.add(bed);
  const F = buildFlame(); F.mesh.position.set(pot[0], pot[1] + 4.4, pot[2]); stove.add(F.mesh);

  const foyer = new THREE.PointLight(0xff8a3c, 0, 62, 2); foyer.position.set(0, 48, 13); stove.add(foyer);
  const sol = lamp(stove, 0xff8a40, [0, 49, 9], 0, { aim: [0, 4, 96], angle: 1.12, soft: 0.7, shadow: 1024, near: 6, far: 420 });
  const lampe = lamp(group, 0xffc48a, [150, 165, 165], 0, { aim: [6, 88, 0], angle: 0.36, soft: 1 });
  const mur = new THREE.PointLight(0xffb27a, 0, 0, 2); mur.position.set(-75, 105, 75); group.add(mur); // what the lit floor gives back to the room
  const loin = new THREE.PointLight(0xffc48a, 0, 0, 2); loin.position.set(-330, 150, -170); group.add(loin); // another lamp, in the far room, out of the frame
  return {
    group, A: { vitre: anchor(stove, 0, 48, Zf + 1), reservoir: anchor(stove, hx, 80, zm) }, lights: [foyer, sol, lampe, mur, loin],
    update(p, time) {
      if (!group.visible) return;
      const f = clamp01(p.feu), beat = 1 + 0.06 * Math.sin(time * 5.1) + 0.045 * Math.sin(time * 8.3 + 1) + 0.03 * Math.sin(time * 13.7 + 2);
      F.U.uTime.value = time; F.U.uH.value = 24 * Math.pow(f, 0.6) * (1 + 0.05 * Math.sin(time * 6.1)); F.mesh.visible = f > 0.01; setGlow(hot, 0.25 + 1.5 * f * beat);
      foyer.intensity = 560 * f * beat; foyer.position.x = 1.4 * Math.sin(time * 3.7); sol.intensity = 15000 * f * beat; mur.intensity = 7000 * f * beat; lampe.intensity = 210000; loin.intensity = 16000;
    },
  };
}
