// DOSSIER L09 — THE LIGHT OF EACH PLACE. Finished by the architect: import nothing from here in a set; a set EXPORTS its light as plain numbers (below) and tunes it.
// A place is lit once, like a real one: a sun (or a street lamp, a window) that casts, a sky, a counter-light, what the metal reflects, a backdrop. Nothing
// is black: the backdrop is a gradient, darker at the top so that the header reads.
//   { ciel:      { haut, milieu, bas, sol },                 the backdrop: zenith, ≈ 15° up, horizon, under the horizon
//     brume:     { color, density },                         exponential; 0.0002 on a set 20 m wide is already a lot
//     soleil:    { az, el, color, force, doux, ombre: { at: [x, y, z], r } },   where it STANDS (same angles as the camera) · doux: half-angle in degrees (0.5 sun, 3 window, 6 neon ceiling) · the square its shadows cover
//     ambiance:  { ciel, sol, force },                       what falls from everywhere
//     contre, appoint: { az, el, color, force },             the counter-light, the fill — no shadow
//     reflets:   { force, panneaux: [[az, el, w, h, color, k], …] },   what polished steel sees: the gradient, plus bright panels (degrees; k their power)
//     lampes:    [{ at, color, force, portee }] (≤ 2),       point lamps · projecteur: { at, vers, angle, doux, color, force }   one spot, it casts
//     expo, contraste, vignette, bloom, sature }
// `lumiere(N, time)` of a set returns that object, the SAME one each time (change its numbers, never make a new one, never add or remove a lamp on the way).
import * as THREE from "three";
import { DEG, mix, clamp01 } from "./plan.js";

const NUIT = new THREE.Color(0x000000);
const dirOf = (az, el, out = new THREE.Vector3()) => out.set(Math.sin(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), Math.cos(az * DEG) * Math.cos(el * DEG));
const SKY = { v: "varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }",
  f: `varying vec3 vD; uniform vec3 uH, uM, uB, uS; uniform float uK;
  void main() { float e = asin(clamp(normalize(vD).y, -1.0, 1.0)) * 57.2958; vec3 c = e > 15.0 ? mix(uM, uH, smoothstep(15.0, 62.0, e)) : mix(uB, uM, smoothstep(0.0, 15.0, e)); c = mix(uS, c, smoothstep(-3.0, 0.5, e)); gl_FragColor = vec4(c * uK, 1.0); }` };
const skyMat = () => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uH: { value: new THREE.Color() }, uM: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uS: { value: new THREE.Color() }, uK: { value: 1 } }, vertexShader: SKY.v, fragmentShader: SKY.f });

export function createLumiere(stage) {
  const { scene, renderer, lights, grade, bloomPass } = stage;
  stage.keySize = 0; // the softness of each sun is ours: the sixteen instants of the shutter walk over its disc
  const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 32), skyMat()); dome.frustumCulled = false; dome.renderOrder = -1000; scene.add(dome);
  const lampes = [0, 1].map(() => { const l = new THREE.PointLight(0xffffff, 0, 0, 2); l.visible = false; scene.add(l); return l; });
  const spot = new THREE.SpotLight(0xffffff, 0, 0, 0.5, 0.6, 2); spot.visible = false; spot.castShadow = true; spot.shadow.mapSize.setScalar(1024); spot.shadow.bias = -0.0006; spot.shadow.normalBias = 0.6; scene.add(spot, spot.target);
  const disc = Array.from({ length: 16 }, (_, i) => [Math.sqrt((i + 0.5) / 16) * Math.cos(i * 2.399963), Math.sqrt((i + 0.5) / 16) * Math.sin(i * 2.399963)]);
  const envs = new Map(), D = new THREE.Vector3(), U = new THREE.Vector3(), V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);

  /** What the metal of this place reflects: its own sky, and the panels of light it says. */
  function envOf(L) {
    const key = L.reflets; if (envs.has(key)) return envs.get(key);
    const room = new THREE.Scene(), m = skyMat(); setSky(m.uniforms, L.ciel, 1);
    // in the cube camera's own frame the dome is an ordinary sphere
    m.vertexShader = "varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
    room.add(new THREE.Mesh(new THREE.SphereGeometry(40, 48, 32), m));
    for (const [az, el, w, h, color, k] of key.panneaux ?? []) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(2 * 10 * Math.tan((w / 2) * DEG), 2 * 10 * Math.tan((h / 2) * DEG)), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
      p.position.copy(dirOf(az, el)).multiplyScalar(10); p.lookAt(0, 0, 0); room.add(p);
    }
    const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(room, 0.02).texture; g.dispose(); envs.set(key, t); return t;
  }
  function setSky(u, c, k) { u.uH.value.set(c.haut); u.uM.value.set(c.milieu); u.uB.value.set(c.bas); u.uS.value.set(c.sol); u.uK.value = k; }
  const side = (light, o, at) => { if (!o) { light.intensity = 0; return; } light.color.set(o.color); light.intensity = o.force; light.target.position.set(...at); light.position.copy(dirOf(o.az, o.el, D)).multiplyScalar(1000).add(light.target.position); light.target.updateMatrixWorld(); };

  let k = 0, last = NaN;
  return {
    prepare: (list) => list.forEach((L) => envOf(L)),
    /** Every sample. `grave` 0 → 1 the colours leave · `noir` 0 → 1 the picture goes dark (never `kind: "dip"`: the exposure is written here). */
    set(L, time, { grave = 0, noir = 0 } = {}) {
      k = time < last - 1e-9 ? 0 : k + 1; last = time;
      const { key, hemi, rim, fill } = lights, s = L.soleil, o = s.ombre, r = o.r;
      setSky(dome.material.uniforms, L.ciel, 1);
      scene.fog.color.set(L.brume?.color ?? L.ciel.bas); scene.fog.density = L.brume?.density ?? 0;
      scene.environment = envOf(L); scene.environmentIntensity = L.reflets.force;
      dirOf(s.az, s.el, D); U.crossVectors(Y, D).normalize(); V.crossVectors(D, U);
      const [du, dv] = disc[(k * 7) % 16], reach = r * 4, w = reach * Math.tan((s.doux ?? 1) * DEG);
      key.color.set(s.color); key.intensity = s.force; key.target.position.set(...o.at);
      key.position.copy(key.target.position).addScaledVector(D, reach).addScaledVector(U, du * w).addScaledVector(V, dv * w); key.target.updateMatrixWorld();
      const c = key.shadow.camera;
      if (c.right !== r) { Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: r * 0.5, far: r * 8 }); c.updateProjectionMatrix(); }
      key.shadow.normalBias = r * 0.0016; key.shadow.bias = -0.0003;
      hemi.color.set(L.ambiance.ciel); hemi.groundColor.set(L.ambiance.sol); hemi.intensity = L.ambiance.force;
      side(rim, L.contre, o.at); side(fill, L.appoint, o.at);
      lampes.forEach((l, i) => { const p = L.lampes?.[i]; l.visible = !!p; if (!p) return; l.position.set(...p.at); l.color.set(p.color); l.intensity = p.force * 1e4; l.distance = p.portee ?? 0; }); // `force`: ≈ the light it gives at one metre
      const j = L.projecteur; spot.visible = !!j;
      if (j) { spot.position.set(...j.at); spot.target.position.set(...j.vers); spot.target.updateMatrixWorld(); spot.angle = (j.angle ?? 30) * DEG; spot.penumbra = j.doux ?? 0.6; spot.color.set(j.color); spot.intensity = j.force * 1e4; }
      renderer.toneMappingExposure = (L.expo ?? 1) * (1 - clamp01(noir));
      grade.contrast = L.contraste ?? 1.1; grade.vignette = L.vignette ?? 0.14; grade.saturation = mix(L.sature ?? 1.02, 0.5, clamp01(grave)); grade.gelAmount = 0;
      bloomPass.strength = L.bloom ?? 0.35;
    },
  };
}
