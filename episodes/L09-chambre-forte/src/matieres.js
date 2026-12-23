// DOSSIER L09 — MATTER, shared by every set so that the film is made of ONE world: painted, brushed, poured, sawn — never glass wire, never self-lit.
// Finished by the architect: import, do not edit (a missing matter is made in your own file with `matiere`). All are lit PBR materials with a surface
// (grain, clouds, pores) drawn in the solid itself, in centimetres: no UV, no texture to load, it fades out before it gets finer than a pixel.
import * as THREE from "three";
import { solid, box, cyl, lathe, plate, anchor } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { PETROLE } from "./plan.js";
export { rng, box, cyl, lathe, plate, anchor, solid };

const NOISE = /* glsl */ `
  varying vec3 vMat;
  uniform float uCell, uCloud, uGrain, uPore, uRough, uWet; uniform vec3 uFil, uTeinte;
  float mH(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float mN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(mH(i), mH(i + vec3(1,0,0)), f.x), mix(mH(i + vec3(0,1,0)), mH(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(mH(i + vec3(0,0,1)), mH(i + vec3(1,0,1)), f.x), mix(mH(i + vec3(0,1,1)), mH(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float matG = 0.0;
  const mat3 matR = mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6); // the grain is turned: a flat face never cuts it along its lattice (no squares)`;

/**
 * A matter. `o`: rough, metal, coat, env (as `solid`) and its surface —
 *   cell  the size of a grain (cm) · cloud 0–0.5 slow stains, eight cells wide · grain 0–0.6 the grain itself · pore 0–1 small dark holes
 *   fil   [x, y, z] stretches the grain along an axis (brushed steel: [0.04, 1, 1] runs along x) · rugo how much the grain moves the roughness
 *   wet   0–1 darker, smoother in patches (rain) · teinte [r, g, b] what the stains pull toward
 */
export function matiere(color, o = {}) {
  const m = solid(color, { rough: 0.8, env: 1, ...o });
  if (o.map) m.map = o.map;
  if (o.emissive != null) { m.emissive.set(o.emissive); m.emissiveIntensity = o.force ?? 1; }
  m.userData.finish = false;
  const u = (m.userData.u = {
    uCell: { value: o.cell ?? 1.2 }, uCloud: { value: o.cloud ?? 0.12 }, uGrain: { value: o.grain ?? 0.12 }, uPore: { value: o.pore ?? 0 }, uRough: { value: o.rugo ?? 0.25 },
    uWet: { value: o.wet ?? 0 }, uFil: { value: new THREE.Vector3(...(o.fil ?? [1, 1, 1])) }, uTeinte: { value: new THREE.Vector3(...(o.teinte ?? [1, 1, 1])) },
  });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMat;").replace("#include <begin_vertex>", `#include <begin_vertex>
      vMat = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
      #ifdef USE_INSTANCING
        vMat = (instanceMatrix * vec4(position, 1.0)).xyz;
      #endif`);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\n${NOISE}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      { vec3 q = matR * (vMat * uFil / uCell); vec3 w3 = fwidth(q); float w = max(w3.x, max(w3.y, w3.z)); float fine = 1.0 - smoothstep(0.3, 1.1, w), coarse = 1.0 - smoothstep(0.3, 1.1, w * 0.12);
        float c0 = coarse > 0.01 ? mN(q * 0.12 + 3.7) - 0.5 : 0.0, g1 = fine > 0.01 ? (mN(q) - 0.5) * 0.62 + (mN(q * 2.6 + 11.0) - 0.5) * 0.38 : 0.0;
        matG = c0 * uCloud * 2.0 * coarse + g1 * uGrain * 2.0 * fine;
        diffuseColor.rgb *= max(0.05, 1.0 + matG); diffuseColor.rgb *= mix(vec3(1.0), uTeinte, clamp(0.5 - c0 * 2.0, 0.0, 1.0) * coarse);
        if (uPore > 0.0 && fine > 0.01) diffuseColor.rgb *= 1.0 - 0.55 * uPore * fine * smoothstep(0.74, 0.84, mN(q * 0.8 + 29.0));
        if (uWet > 0.0) diffuseColor.rgb *= 1.0 - 0.45 * uWet; }`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
      roughnessFactor = clamp(roughnessFactor + matG * uRough - uWet * 0.55 * smoothstep(0.35, 0.65, mN(matR * vMat / uCell * 0.05)), 0.05, 1.0);`);
  };
  m.customProgramCacheKey = () => "L09-matiere";
  return m;
}

/* ── the hero's ── */
export const email = (color = PETROLE, o = {}) => matiere(color, { rough: 0.36, metal: 0.05, coat: 0.55, coatRough: 0.22, cell: 3, cloud: 0.05, grain: 0.02, rugo: 0.1, ...o }); //      satin enamel
export const acier = (o = {}) => matiere(0xb9bcbd, { rough: 0.34, metal: 0.86, env: 1.25, cell: 0.5, cloud: 0.05, grain: 0.2, rugo: 0.5, fil: [0.03, 1, 1], ...o }); //                         brushed, along x (turn `fil`)
export const poli = (o = {}) => matiere(0xd4d6d6, { rough: 0.16, metal: 0.94, env: 1.5, cell: 0.4, cloud: 0.03, grain: 0.04, rugo: 0.12, ...o }); //                                            the bolts
export const laiton = (o = {}) => matiere(0xc79a4b, { rough: 0.27, metal: 0.88, env: 1.3, cell: 0.6, cloud: 0.08, grain: 0.06, rugo: 0.25, ...o });
export const acierSombre = (o = {}) => matiere(0x4d5356, { rough: 0.5, metal: 0.7, env: 1, cell: 0.8, cloud: 0.14, grain: 0.12, ...o }); //                                                      the works, forged parts
/* ── what is poured, dug, built ── */
export const beton = (color = 0xb3aea4, o = {}) => matiere(color, { rough: 0.9, cell: 1.6, cloud: 0.16, grain: 0.13, pore: 0.7, rugo: 0.1, ...o });
export const betonCoupe = (color = 0xa39c8f, o = {}) => matiere(color, { rough: 0.95, cell: 2.6, cloud: 0.1, grain: 0.55, pore: 0.3, teinte: [0.82, 0.8, 0.78], ...o }); //                      a sawn section: its stones show
export const platre = (color = 0xd9d2c4, o = {}) => matiere(color, { rough: 0.95, cell: 4, cloud: 0.08, grain: 0.05, ...o }); //                                                                    plaster, painted fronts
export const pierre = (color = 0x9b8b72, o = {}) => matiere(color, { rough: 0.92, cell: 3.5, cloud: 0.3, grain: 0.22, pore: 0.4, teinte: [0.8, 0.78, 0.72], ...o });
export const terre = (color = 0x6e523a, o = {}) => matiere(color, { rough: 1, cell: 5, cloud: 0.4, grain: 0.5, pore: 0.5, teinte: [0.72, 0.66, 0.6], ...o });
export const bitume = (color = 0x45474a, o = {}) => matiere(color, { rough: 0.88, cell: 0.9, cloud: 0.2, grain: 0.35, ...o }); //                                                                  `wet: 1` for London
/* ── the rest ── */
export const bois = (color = 0x7a5433, o = {}) => matiere(color, { rough: 0.62, cell: 0.9, cloud: 0.3, grain: 0.32, fil: [0.05, 1, 1], teinte: [0.78, 0.7, 0.62], ...o }); //                      its grain along x
export const tissu = (color, o = {}) => matiere(color, { rough: 0.96, env: 0.6, cell: 0.35, cloud: 0.1, grain: 0.22, ...o });
export const peint = (color, o = {}) => matiere(color, { rough: 0.55, coat: 0.15, cell: 3, cloud: 0.05, grain: 0.02, ...o }); //                                                                    painted metal, plastic
export const papier = (color = 0xece4d2, o = {}) => matiere(color, { rough: 0.95, cell: 0.6, cloud: 0.04, grain: 0.05, ...o });
/** Tempered glass seen as glass: a green edge, a reflection. Never a glow. */
export const verre = (o = {}) => { const m = new THREE.MeshPhysicalMaterial({ color: o.color ?? 0xa8d8cc, roughness: 0.06, metalness: 0, transparent: true, opacity: o.opacity ?? 0.34, envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: 0.04, depthWrite: false }); m.userData.finish = false; return m; };
/** What really emits: an ember, a lamp's bulb, a lit window. `k` above 1 blooms. One per shot. */
export const lueur = (color, k = 1.6) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false }); m.userData.base = new THREE.Color(color); m.userData.regle = (v) => m.color.copy(m.userData.base).multiplyScalar(v); return m; };

/* ── tools ── */
export function mesh(to, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = m.receiveShadow = !!mat.isMeshStandardMaterial && !mat.transparent; to.add(m); return m;
}
/** A box given by its bounds: bloc(to, mat, [x0, x1], [y0, y1], [z0, z1], bevel). */
export const bloc = (to, mat, X, Y, Z, r = 0) => mesh(to, r ? box(X[1] - X[0], Y[1] - Y[0], Z[1] - Z[0], r, 2) : new THREE.BoxGeometry(X[1] - X[0], Y[1] - Y[0], Z[1] - Z[0]), mat, (X[0] + X[1]) / 2, (Y[0] + Y[1]) / 2, (Z[0] + Z[1]) / 2);
const UP = new THREE.Vector3(0, 1, 0), dv = new THREE.Vector3();
/** A rod between two points. */
export function barre(to, mat, a, b, r, seg = 16) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = mesh(to, new THREE.CylinderGeometry(r, r, A.distanceTo(B), seg), mat); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, dv.subVectors(B, A).normalize()); return m; }
/** Everything under `g` fades together: 1 there → 0 gone (invisible). Its materials must be its own. */
export function fondu(g) {
  const mats = new Set(); g.traverse((o) => { for (const m of [o.material].flat()) if (m && !m.transparent) mats.add(m); });
  let was = 1;
  return (a) => { if (a === was) return; was = a; g.visible = a > 0.01; for (const m of mats) { const t = a < 0.995; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = a; m.depthWrite = !t || a > 0.5; } };
}
/** A drawn texture (front of a banknote, a page of contract, a label). No real brand, no readable name. */
export function toile(w, h, draw, repeat) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; }
