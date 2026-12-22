// DOSSIER 082 — THE NEXT FILE (083): an office chair, three quarters, in a home office at night, its gas tube lit under the seat. No burst, no figure.
//   buildChaise() → { group, A, update(p, time) }     reads   tube 0 → 0.5 the gas tube lights, 0.5 → 1 it lifts the seat (at 0 the seat is LOW) · spin (radians, the seat turns on it)
//   the desk lamp stands at DESK_LAMP: salon.js puts a light of the rig in it
import * as THREE from "three";
import { matte, put, box, cyl, tube, planks, plaster, shadeMat, halos, AMBER } from "./outils.js";

export const DESK_LAMP = [96, 116, -126];

export function buildChaise() {
  const g = new THREE.Group(), top = new THREE.Group(); g.add(top);
  const cloth = matte(0xb9b6aa, { rough: 0.95 }), seam = matte(0x33383a, { rough: 0.8 }), frame = matte(0x4b5154, { rough: 0.36, metal: 0.25, env: 1.7 }), steel = matte(0xc9c4b8, { rough: 0.25, metal: 0.5, env: 1.4 }), gas = matte(0xb8c2ba, { rough: 0.3, metal: 0.4, env: 1.2 }), oak = matte(0xffffff, { rough: 0.5, map: planks(8, 3, [140, 92, 54], [1, 1]) }), dark = matte(0x2a2420, { rough: 0.6 }), trim = matte(0xcbc1ae, { rough: 0.6 });
  gas.emissive.setHex(0x5cffb0);
  // the room: parquet, wall, a desk and its lamp, a shelf
  put(g, new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), matte(0xffffff, { rough: 0.5, map: planks(33, 8, [124, 82, 50], [3.4, 9.4]) }));
  const wall = matte(0xffffff, { rough: 0.98, map: plaster(21, [150, 128, 100]) }); // the lamp's pool on the wall, painted: the chair stands out on it
  wall.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vWp;").replace("#include <begin_vertex>", "#include <begin_vertex>\n vWp = position.xy + vec2(0.0, 210.0);"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vWp;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n { vec2 q = (vWp - vec2(74.0, 96.0)) / vec2(150.0, 110.0); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.62, 0.30) * 0.85 * exp(-dot(q, q)); }"); }; wall.customProgramCacheKey = () => "mur083";
  put(g, new THREE.PlaneGeometry(1100, 420), wall, 0, 210, -175).receiveShadow = false; put(g, box(1100, 14, 3, 0.8), trim, 0, 7, -173);
  put(g, box(210, 4, 70, 0.8), oak, 20, 74, -132); for (const x of [-78, 118]) for (const z of [-160, -104]) put(g, box(5, 72, 5, 0.6), dark, x, 36, z);
  put(g, box(74, 44, 3, 1), dark, 34, 104, -146); put(g, box(68, 38, 0.6, 0.4), matte(0x14181a, { rough: 0.2, env: 1.3 }), 34, 104, -144.2); put(g, box(6, 10, 4, 0.8), dark, 34, 80, -148); put(g, box(26, 1.4, 16, 0.6), dark, 34, 76.8, -146);
  put(g, box(170, 3, 24, 0.6), oak, 30, 168, -162); [0x7a4a2c, 0x4a4238, 0xa9997c, 0x39444a, 0x8c7a56, 0x5d2c1c].forEach((c, i) => { for (let k = 0; k < 3; k++) put(g, box(4 + ((i + k) % 3), 21 + ((i * 5 + k * 3) % 8), 17, 0.5), matte(c, { rough: 0.85 }), -36 + i * 19 + k * 5.6, 181 + ((i * 5 + k * 3) % 8) / 2, -162); });
  const [lx, ly, lz] = DESK_LAMP; put(g, cyl(9, 2, 0.6, 40), steel, lx, 77, lz); tube(g, steel, [lx, 77, lz], [lx, ly - 8, lz], 0.9); put(g, new THREE.CylinderGeometry(8, 15, 19, 56, 1, true), shadeMat(), lx, ly, lz); g.add(halos([[lx, ly - 2, lz + 4, 120]], AMBER, 0.16));
  // the base: five feet and their castors
  for (let i = 0; i < 5; i++) {
    const a = i * 1.2566 + 0.3, x = Math.sin(a), z = Math.cos(a); tube(g, frame, [x * 3, 14, z * 3], [x * 31, 8.4, z * 31], 2.3);
    for (const s of [-1, 1]) put(g, cyl(3.7, 2.2, 0.7, 32), frame, x * 32 + z * s * 1.9, 3.7, z * 32 - x * s * 1.9, 0, a, Math.PI / 2); put(g, cyl(2.6, 5, 0.6, 24), frame, x * 32, 7.4, z * 32);
  }
  // THE TUBE: a dark sleeve, the bright cylinder that slides in it, its ring
  put(g, cyl(4.8, 5, 0.8, 40), frame, 0, 13, 0); put(g, cyl(3.4, 17, 0.4, 48), frame, 0, 20, 0); put(g, cyl(3.8, 1.6, 0.3, 48), steel, 0, 28.6, 0); const rod = put(g, cyl(2.35, 19, 0.2, 48), gas, 0, 38, 0);
  // the mechanism, the seat, the back, the arms
  put(top, box(24, 5, 27, 1.6), frame, 0, 48, -2); tube(top, steel, [9, 48, 4], [31, 47, 6], 0.7); put(top, box(7, 1.6, 3.4, 0.7), frame, 33, 47, 6.2);
  put(top, box(51, 2.6, 49, 1.2), seam, 0, 51.4, 0); put(top, box(50, 7.5, 48, 3.6), cloth, 0, 56, 0); put(top, box(49, 6, 9, 3), cloth, 0, 54.8, 21.5, 0.35);
  // a cushion: a sphere squared off (fine enough to bend without a crease), hollowed for the shoulders, pushed out at the loins
  const pillow = (w, h, d) => { const q = new THREE.SphereGeometry(1, 96, 72), p = q.attributes.position, f = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e); for (let i = 0; i < p.count; i++) { const m = Math.max(1e-6, Math.hypot(p.getX(i), p.getY(i))), z = p.getZ(i), r = Math.sqrt(Math.max(0, 1 - z * z)), c = p.getX(i) / m, s = p.getY(i) / m, k = Math.pow(r, 0.3), x = f(c, 0.45) * k * w / 2, y = f(s, 0.45) * k * h / 2; p.setXYZ(i, x, y, f(z, 0.6) * d / 2 + 0.008 * x * x + 2.6 * Math.exp(-Math.pow((y + h * 0.24) / 13, 2))); } q.computeVertexNormals(); return q; };
  put(top, pillow(50, 61, 5), frame, 0, 92, -28, -0.1); put(top, pillow(46, 57, 7.5), cloth, 0, 92, -24.4, -0.1);
  tube(top, frame, [0, 48, -14], [0, 56, -31], 2.6); tube(top, frame, [0, 56, -31], [0, 88, -31], 2.6);
  for (const q of [-1, 1]) { put(top, box(7.5, 3, 27, 1.4), frame, q * 30, 74, -1); tube(top, frame, [q * 30, 73, -3], [q * 30, 54, -4], 1.9); tube(top, frame, [q * 30, 53, -4], [q * 12, 49, -4], 1.7); }
  const at = new THREE.Object3D(); at.position.set(0, 38, 0); g.add(at);
  return { group: g, A: { tube: at }, update(p) { const k = Math.min(1, Math.max(0, p.tube * 2 - 1)), y = -9 * (1 - k); gas.emissiveIntensity = 0.85 * Math.min(1, p.tube * 2); top.rotation.y = p.spin; top.position.y = y; rod.position.y = 38 + y; } };
}
