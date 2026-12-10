// DOSSIER 071 — the mechanism: the steam's path and what cuts the current (docs/071-decors.md « controle.js »).
// Solid, metal and moulded plastic at TRUE SCALE (plan.js), one maquette (the principle's section, ×8).
//   · THE STEAM CONDUIT: a clear plastic tube from its mouth high in the cuve (above MAX), through the wall (a grommet),
//     down the handle's column into the controller, where its nozzle blows on the disc; a vent duct lets the steam out.
//     `jet`: a veille head runs down it (0 → 1), then a continuous filet streams and hits the disc (an impact halo);
//     at ≈ 0.15 only wisps that waver near the top and never arrive.
//   · THE CONTROLLER (CONTROLLER.box) under the handle's foot: a grey moulded housing, its top pierced over the disc —
//     solid in the exploded view, glass with `inside`. In it, solid: THE DISC (a snap-action bimetal, Ø 1.9, domed up, in
//     its seat ring on a bridge), the push-rod under it, the trip lever on its pivot posts (its tip leaves by the +x wall
//     toward the rocker), the moving contact blade lifted by the lever's finger off the fixed contact, the return spring.
//     `disc` 0 → 1: the dome flips (the curve inverts: read in profile), the rod goes down, the lever swings, the contacts
//     open. `litDisc`: the disc tints veille, its rim glows, a halo under it.
//   · THE ELEMENT: a tube brazed in a ring under the plate, its two ends bent out to terminals toward the controller.
//     `hot`: dark metal → glowing signal (emissive ≤ 2.5).
//   · THE SAFETY (« une deuxième pièce »): a stamped cup pressed under the plate, a small bimetal pastille (Ø 1.3, not a
//     disc on a seat: never mistaken for THE disc), its pin, its own contact pair beside it (a bronze blade on a ceramic
//     block, a fixed bracket from the cup). `trip`: the pastille snaps, the blade drops, the gap opens. `litSafety`: veille.
//   · THE WIRES (WIRES) and `current`: wide veille dashes running on dark wires, ≤ 1/7 of their period per frame.
//     Only with `inside`; in the exploded view only the floor's own wire stays (the others would stretch).
//   · THE SECTION (`section`): the disc ×8 cut in half, its two metals (SECTION.layers: the top one warmer, it lengthens
//     more), its seat and its rod. Born from the real disc (its exploded place, ×1/8), it slides to SECTION.at growing;
//     its front half fades (the cut opens). `warm` bulges it, `disc` flips it and drives the rod down.
//
//   buildControle() → { group, A, update(p, time, px) }
//   p: { inside, jet, disc, warm, trip, current, hot, rocker, explode, section, litDisc, litSafety, room, mood }
//   A: anchors { disc, conduitTop, conduitMid, controller, contacts, element, safety, section }
// Nothing allocated in update; everything from `time` and `p`.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { solid, glass, asShell, anchor, cyl, box, plate, lathe, makePart, addMesh, setPartOpacity, edgesOf } from "@kit/build3d.js";
import { CONDUIT, DISC, CONTROLLER, ELEMENT, SAFETY, WIRES, SECTION, EXPLODE, explodeOf } from "./plan.js";

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const V = (p) => new THREE.Vector3(p[0], p[1], p[2]);

const VEILLE = new THREE.Color(BRAND.veille);
const EL_COLD = new THREE.Color(0x80858b);
const EL_HOT = new THREE.Color(0x3a2620);
/** A group whose meshes join a part's matters (it fades and casts with it), for what moves inside a part. */
const sub = (part) => {
  const o = new THREE.Group();
  o.userData.part = part.userData.part;
  return o;
};
const SIGNAL = new THREE.Color(BRAND.signal);
const BRAND_INK = new THREE.Color(BRAND.ink);

/* ── the mechanism's own cotes, read from plan.js ── */
const BX = CONTROLLER.box;
const WALL_T = 0.22; //                              the housing's moulded wall
const DT = 0.06; //                                   the disc's thickness (drawn: a real one is 0.3 mm)
const ROD_R = 0.1;
const ROD_BOT = CONTROLLER.rod[1][1]; //               3.0: the lever's left end
const PIVOT = [11.22, 3.32, 0]; //                     the lever turns here (a fifth of the way along it)
const LEV_L = [CONTROLLER.lever[0][0] - PIVOT[0], CONTROLLER.lever[0][1] - PIVOT[1]]; // left end, pivot frame
const LEV_R = [CONTROLLER.lever[1][0] - PIVOT[0], CONTROLLER.lever[1][1] - PIVOT[1]]; // right end (the rocker's)
const DOME = DISC.dome * 1.6; //                       the dome drawn a little deeper than the plan's, so its flip reads in profile
const ROD_TRAVEL = 2 * DOME; //                        the dome's centre goes from +dome to −dome
const LEV_TURN = ROD_TRAVEL / Math.hypot(LEV_L[0], LEV_L[1]); // ≈ 0.25 rad: the lever's swing at disc 1
const CT = CONTROLLER.contacts; //                     the controller's contact pair (fixed stud under, blade over)
const BLADE_ROOT = [9.4, 3.47, CT[2]]; //              the moving blade's root post
const FINGER_X = 12.95; //                              where the lever's finger lifts the blade
const SAFE_DIR = (() => {
  const dx = SAFETY.contacts[0] - SAFETY.at[0], dz = SAFETY.contacts[2] - SAFETY.at[2];
  const l = Math.hypot(dx, dz);
  return [dx / l, dz / l];
})();

/** A lit solid whose top/bottom faces bend into a dome: y += uDome·(1 − r²/R²), the normals tilted to match.
 *  `U` holds shared uniform objects (several meshes flip together). The kit's finish chains after it. */
function domed(color, U, o = {}) {
  const mat = solid(color, o);
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uDome = U.dome;
    sh.uniforms.uR2 = U.r2;
    sh.vertexShader =
      "uniform float uDome; uniform float uR2;\n" +
      sh.vertexShader
        .replace(
          "#include <beginnormal_vertex>",
          `#include <beginnormal_vertex>
          float kD = 2.0 * uDome / max(uR2, 1e-4);
          objectNormal = normalize(vec3(objectNormal.x + kD * position.x * objectNormal.y, objectNormal.y, objectNormal.z + kD * position.z * objectNormal.y));`,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          transformed.y += uDome * (1.0 - min(dot(position.xz, position.xz) / max(uR2, 1e-4), 1.0));`,
        );
  };
  mat.customProgramCacheKey = () => "sd071-dome";
  return mat;
}

/** One layer of a disc as a lathe [y0, y1] × [0, R], finely ringed so it can bend; part of a turn if asked. */
function layerGeo(R, y0, y1, phiStart = 0, phiLength = TAU, rings = 14, segs = 64) {
  const pts = [];
  for (let i = 0; i <= rings; i++) pts.push(new THREE.Vector2((R * i) / rings, y0));
  pts.push(new THREE.Vector2(R, y1));
  for (let i = rings; i >= 0; i--) pts.push(new THREE.Vector2((R * i) / rings, y1));
  pts[0].x = 0.0001;
  pts[pts.length - 1].x = 0.0001;
  return new THREE.LatheGeometry(pts, segs, phiStart, phiLength);
}

/** The cut face of a half disc: the cross-section across the diameter, in the plane z = 0, facing +z. */
function cutGeo(R, y0, y1) {
  return new THREE.PlaneGeometry(2 * R, y1 - y0, 64, 1).translate(0, (y0 + y1) / 2, 0);
}

/** A radial glow drawn facing the camera (a light that has a place: a bright core, a soft tail). Size in cm. */
function haloMat(color, size, power = 2.2) {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uK: { value: 0 }, uSize: { value: size }, uPow: { value: power } },
    vertexShader: /* glsl */ `
      uniform float uSize; varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        mv.xy += position.xy * uSize;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uK, uPow; varying vec2 vUv;
      void main() {
        float r = clamp(length(vUv), 0.0, 1.0);
        float a = pow(clamp(1.0 - r, 0.0, 1.0), uPow) * uK;
        if (a < 0.002) discard;
        gl_FragColor = vec4(uColor * a, 1.0);
      }`,
  });
  return mat;
}
const halo = (parent, color, size, pos, power) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloMat(color, size, power));
  m.position.set(...pos);
  m.renderOrder = 6;
  m.frustumCulled = false;
  parent.add(m);
  return m;
};

/** Dashes running along a tube (TubeGeometry: uv.x runs along its length). `uStart`: where this tube begins on the
 *  circuit (cm), so the dashes run on across joints. Shared `uT`, `uK` objects: one circuit, one flow. */
function dashMat(shared, len, start) {
  return new THREE.ShaderMaterial({
    uniforms: { uT: shared.t, uK: shared.k, uColor: { value: VEILLE.clone() }, uLen: { value: len }, uStart: { value: start }, uPeriod: { value: 0.9 }, uSpeed: { value: 2.4 } },
    vertexShader: /* glsl */ `
      varying float vS;
      void main() { vS = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uT, uK, uLen, uStart, uPeriod, uSpeed; varying float vS;
      void main() {
        float s = vS * uLen + uStart;
        float ph = fract((s - uT * uSpeed) / uPeriod);
        float on = smoothstep(0.0, 0.07, ph) * (1.0 - smoothstep(0.46, 0.53, ph));
        float a = on * uK;
        if (a < 0.01) discard;
        gl_FragColor = vec4(uColor * (0.35 + 1.75 * on), a); // current sets their opacity, not a dimmer green (retouche 09/12)
      }`,
    transparent: true,
    depthWrite: false,
  });
}

/** The steam inside the conduit: a head that runs down (uJet), a streaming filet behind it, wisps when it is weak. */
function jetMat(len) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uJet: { value: 0 }, uK: { value: 1 }, uLen: { value: len }, uColor: { value: VEILLE.clone() } },
    vertexShader: /* glsl */ `
      varying float vS; varying float vF;
      void main() {
        vS = uv.x;
        vec3 n = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vF = abs(dot(n, normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uT, uJet, uK, uLen; varying float vS; varying float vF;
      void main() {
        float head = uJet * 1.03;
        float soft = mix(0.16, 0.035, smoothstep(0.2, 0.6, uJet));        // a weak jet has no front, only a fading wisp
        float body = 1.0 - smoothstep(head - soft, head, vS);
        float d = vS * uLen;
        float streak = 0.62 + 0.38 * smoothstep(0.25, 0.6, fract((d - uT * 4.2) / 1.6)) * (1.0 - smoothstep(0.75, 0.95, fract((d - uT * 4.2) / 1.6)));
        float wisp = 0.75 + 0.75 * (0.5 + 0.5 * sin(uT * 1.9 - d * 1.4)) * (0.6 + 0.4 * sin(uT * 1.3 + d * 0.7));
        float flow = mix(wisp, streak, smoothstep(0.3, 0.6, uJet));
        float lead = exp(-pow((vS - head) * uLen / 0.8, 2.0)) * (1.0 - smoothstep(0.93, 1.0, uJet)) * smoothstep(0.25, 0.45, uJet);
        float a = (body * flow + lead * 1.1) * uK * (0.55 + 0.45 * vF);
        if (a < 0.01) discard;
        gl_FragColor = vec4(uColor * a * 1.9, 1.0);
      }`,
  });
}

export function buildControle() {
  const group = new THREE.Group();
  const g = { body: new THREE.Group(), floor: new THREE.Group(), controller: new THREE.Group() };
  Object.values(g).forEach((x) => group.add(x));

  /* ── matters: three greys, moulded plastic and lightly metallic steel; each fading part its own ── */
  const P = {
    conduit: makePart("conduit"),
    ctrl: makePart("controller"),
    housing: makePart("housing"),
    floor: makePart("floor"),
    wires: makePart("wires"),
  };
  g.body.add(P.conduit);
  g.controller.add(P.ctrl, P.housing);
  g.floor.add(P.floor);
  group.add(P.wires);

  const tubeMat = solid(0xeef1ef, { rough: 0.22, coat: 0.7, opacity: 0.8 }); // (retouche 09/12) 0.42: it did not read in its glass column
  tubeMat.depthWrite = tubeMat.userData.depthWrite = false;
  tubeMat.emissive.set(0x3c403e); // a faint light of its own: in the dim glass column it read as a dark line
  tubeMat.userData.finish = false;
  const grommetMat = solid(0x34383d, { rough: 0.55 });
  // dark gunmetal (retouche 09/12): the exploded heart reads plein et métallique, its bright disc against it, not a pale box
  const housingMat = solid(0x464b52, { rough: 0.32, metal: 0.6, coat: 0.4 });
  const plasticDark = solid(0x3a3e43, { rough: 0.5 });
  const leverMat = solid(0x8d9297, { rough: 0.42, coat: 0.3 });
  const steel = solid(0xb7bcc1, { rough: 0.3, metal: 0.45 });
  const silver = solid(0xe4e2da, { rough: 0.22, metal: 0.5 });
  const bronze = solid(0xb08d5e, { rough: 0.3, metal: 0.45 });
  const ceramic = solid(0xd7d2c6, { rough: 0.6 });
  const wireMat = solid(0x26292d, { rough: 0.6 });
  const floorWireMat = solid(0x26292d, { rough: 0.6 });
  for (const m of [plasticDark, leverMat, ceramic, wireMat, floorWireMat, grommetMat]) m.userData.finish = false; // moulded: no machining rings
  const elementMat = solid(0x80858b, { rough: 0.4, metal: 0.4 });
  const cupMat = solid(0xa4a9ae, { rough: 0.34, metal: 0.45 });

  /* ═════════════ THE STEAM CONDUIT (rides with the body) ═════════════ */
  const curve = new THREE.CatmullRomCurve3(CONDUIT.path.map(V), false, "centripetal", 0.5);
  const conduitLen = curve.getLength();
  addMesh(P.conduit, new THREE.TubeGeometry(curve, 96, CONDUIT.r, 16), tubeMat, { edges: false });
  // its mouth, high in the cuve: a flared inlet facing the steam
  const mouth = addMesh(P.conduit, cyl(CONDUIT.r * 1.05, 0.7, 0.06, 32, CONDUIT.r * 1.9), steel, { pos: [CONDUIT.path[0][0] - 0.25, CONDUIT.path[0][1] + 0.12, 0], edges: false });
  mouth.rotation.z = 80 * DEG;
  // the grommet where it crosses the cuve's wall (BODY r ≈ 7.2 at y 22.2)
  const grom = addMesh(P.conduit, new THREE.TorusGeometry(CONDUIT.r + 0.14, 0.14, 10, 28), grommetMat, { pos: [7.25, 22.22, 0], edges: false });
  grom.rotation.set(0, 90 * DEG, 0);
  // the jet inside
  const jetM = jetMat(conduitLen);
  const jetTube = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, CONDUIT.r * 0.62, 10), jetM);
  jetTube.renderOrder = 5;
  g.body.add(jetTube);

  /* ═════════════ THE CONTROLLER ═════════════ */
  const cx = (BX.x0 + BX.x1) / 2, cz = (BX.z0 + BX.z1) / 2;
  const W = BX.x1 - BX.x0, H = BX.y1 - BX.y0, D = BX.z1 - BX.z0;
  // the housing, solid: floor, four walls, a top pierced over the disc
  const top = new THREE.Shape([new THREE.Vector2(BX.x0, BX.z0), new THREE.Vector2(BX.x1, BX.z0), new THREE.Vector2(BX.x1, BX.z1), new THREE.Vector2(BX.x0, BX.z1)]);
  const hole = new THREE.Path();
  hole.absarc(DISC.at[0], DISC.at[2], DISC.r + 0.32, 0, TAU, true);
  top.holes.push(hole);
  // its top is a cover that lifts off last in the exploded view (EXPLODE.cover): the disc and the lever show inside
  const cover = sub(P.housing);
  P.housing.add(cover);
  addMesh(cover, plate(top, WALL_T, { bevel: 0.05 }).rotateX(Math.PI / 2).translate(0, BX.y1, 0), housingMat, { edgeOpacity: 0.7 });
  addMesh(P.housing, box(W, WALL_T, D, 0.06), housingMat, { pos: [cx, BX.y0 + WALL_T / 2, cz] });
  addMesh(P.housing, box(W, H, WALL_T, 0.06), housingMat, { pos: [cx, BX.y0 + H / 2, BX.z0 + WALL_T / 2] });
  addMesh(P.housing, box(W, H, WALL_T, 0.06), housingMat, { pos: [cx, BX.y0 + H / 2, BX.z1 - WALL_T / 2] });
  addMesh(P.housing, box(WALL_T, H, D, 0.06), housingMat, { pos: [BX.x0 + WALL_T / 2, BX.y0 + H / 2, cz] });
  addMesh(P.housing, box(WALL_T, H, D, 0.06), housingMat, { pos: [BX.x1 - WALL_T / 2, BX.y0 + H / 2, cz] });
  // the same housing in glass (X-ray): a shell and thin edges
  const hGeo = box(W, H, D, 0.12);
  const hGlassMat = glass(BRAND.ink, { base: 0, rim: 0.34, power: 2.6, edge: 0.5, spec: 0.35, through: 0.25 });
  const hGlass = new THREE.Mesh(hGeo, hGlassMat);
  hGlass.position.set(cx, BX.y0 + H / 2, cz);
  asShell(hGlass, 18);
  g.controller.add(hGlass);
  const hEdges = edgesOf(hGeo, { color: BRAND.ink, width: 1.8, opacity: 0.5 });
  hGlass.add(hEdges);

  // the seat: a ring that holds the disc's rim, on a bridge across the housing (the rod passes through it)
  const SEAT_Y = DISC.at[1] - DT / 2;
  addMesh(P.ctrl, lathe([[DISC.r - 0.1, SEAT_Y - 0.26], [DISC.r + 0.28, SEAT_Y - 0.26], [DISC.r + 0.28, SEAT_Y - 0.04], [DISC.r + 0.06, SEAT_Y + 0.02], [DISC.r - 0.1, SEAT_Y]], 64, { bevel: 0.03 }), plasticDark, { pos: [DISC.at[0], 0, DISC.at[2]] });
  addMesh(P.ctrl, box(0.7, 0.22, D - 2 * WALL_T, 0.05), plasticDark, { pos: [DISC.at[0], SEAT_Y - 0.37, cz] });
  // the nozzle at the conduit's end (fixed in the housing's top, under the conduit's last bend)
  const NOZ = CONDUIT.path[CONDUIT.path.length - 1];
  addMesh(P.ctrl, cyl(CONDUIT.r + 0.08, 0.4, 0.05, 32, CONDUIT.r + 0.14), leverMat, { pos: [NOZ[0], NOZ[1] + 0.1, NOZ[2]], edges: false });
  // the vent duct: from the seat's side out to the vent
  const ventCurve = new THREE.CatmullRomCurve3([V([DISC.at[0] + DISC.r + 0.2, SEAT_Y + 0.25, 0.55]), V([11.9, 4.0, 1.2]), V(CONDUIT.vent)]);
  // the vent: the steam that has touched the disc leaves the housing by three slots in its front wall, by the vent
  void ventCurve;
  for (let i = -1; i <= 1; i++) addMesh(P.housing, box(0.9, 0.14, 0.06, 0.03), plasticDark, { pos: [CONDUIT.vent[0], CONDUIT.vent[1] + i * 0.32, BX.z1 + 0.005], edges: false });

  // THE DISC: a snap-action bimetal, domed up; its dome flips (uDome +dome → −dome)
  const discU = { dome: { value: DOME }, r2: { value: DISC.r * DISC.r } };
  const discMat = domed(0xd9dde0, discU, { rough: 0.24, metal: 0.45 });
  const disc = addMesh(P.ctrl, layerGeo(DISC.r, -DT / 2, DT / 2, 0, TAU, 12, 72), discMat, { pos: DISC.at, edges: false });
  // its rim's glow (« sa tranche ») and the halo under it
  const rimGlowMat = new THREE.MeshBasicMaterial({ color: VEILLE.clone().multiplyScalar(2.2), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const rimGlow = new THREE.Mesh(new THREE.TorusGeometry(DISC.r + 0.01, 0.045, 8, 64), rimGlowMat);
  rimGlow.rotation.x = 90 * DEG;
  rimGlow.position.set(...DISC.at);
  rimGlow.renderOrder = 6;
  g.controller.add(rimGlow);
  // the light pool it stands on once out (the DA: a dark solid on a halo), ink; it gives way to the veille halo on « le cœur »
  // a flat pool on the worktop under its exploded place (not a glow around it: the box stays dark, its edges clear)
  const poolMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(BRAND.ink) }, uK: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform vec3 uColor; uniform float uK; varying vec2 vUv;
      void main() { float r = length(vUv); float a = pow(clamp(1.0 - r, 0.0, 1.0), 1.8) * uK; if (a < 0.002) discard; gl_FragColor = vec4(uColor * a, 1.0); }`,
  });
  const poolHalo = new THREE.Mesh(new THREE.PlaneGeometry(13, 13).rotateX(-Math.PI / 2), poolMat);
  poolHalo.position.set(cx + EXPLODE.controller.d[0], 0.08, cz + EXPLODE.controller.d[2]);
  poolHalo.renderOrder = 3;
  group.add(poolHalo);
  const discHalo = halo(g.controller, BRAND.veille, 2.6, [DISC.at[0], DISC.at[1] - 0.25, DISC.at[2]], 2.4);
  // the steam's last centimetre (nozzle → disc) and its impact
  const impactMat = new THREE.MeshBasicMaterial({ color: VEILLE.clone().multiplyScalar(1.6), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const IMP_H = NOZ[1] - (DISC.at[1] + DOME);
  const impact = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, IMP_H, 16, 1, true), impactMat);
  impact.position.set((NOZ[0] + DISC.at[0]) / 2, DISC.at[1] + DOME + IMP_H / 2, 0);
  impact.renderOrder = 5;
  g.controller.add(impact);
  const impactHalo = halo(g.controller, BRAND.veille, 1.1, [DISC.at[0], DISC.at[1] + DOME + 0.08, DISC.at[2]], 3.0);

  // the push-rod
  const ROD_TOP0 = DISC.at[1] + DOME - DT / 2;
  const rodLen = ROD_TOP0 - ROD_BOT;
  const rod = addMesh(P.ctrl, cyl(ROD_R, rodLen, 0.03, 20), steel, { pos: [DISC.at[0], (ROD_TOP0 + ROD_BOT) / 2, DISC.at[2]], edges: false });

  // the trip lever, on its pin between two posts; its tip leaves by the +x wall toward the rocker
  const lever = sub(P.ctrl);
  lever.position.set(...PIVOT);
  P.ctrl.add(lever);
  const levAng = Math.atan2(LEV_R[1] - LEV_L[1], LEV_R[0] - LEV_L[0]);
  const levLen = Math.hypot(LEV_R[0] - LEV_L[0], LEV_R[1] - LEV_L[1]);
  const bar = addMesh(lever, box(levLen, 0.24, 0.55, 0.06), leverMat, { pos: [(LEV_L[0] + LEV_R[0]) / 2, (LEV_L[1] + LEV_R[1]) / 2, 0] });
  bar.rotation.z = levAng;
  // a cup under the rod's foot, the pivot pin
  addMesh(lever, cyl(0.2, 0.12, 0.03, 20), leverMat, { pos: [LEV_L[0], LEV_L[1] + 0.12, 0], edges: false });
  const pin = addMesh(lever, cyl(0.11, 1.4, 0.02, 16), steel, { edges: false });
  pin.rotation.x = 90 * DEG;
  // the finger that lifts the contact blade: down from the bar, then sideways under the blade (−z)
  const fx = FINGER_X - PIVOT[0];
  const fyBar = LEV_L[1] + (fx - LEV_L[0]) * Math.tan(levAng);
  const FINGER_TOP = BLADE_ROOT[1] - 0.04; // just under the blade's underside at rest
  addMesh(lever, box(0.16, fyBar - (FINGER_TOP - PIVOT[1]) + 0.1, 0.16, 0.03), leverMat, { pos: [fx, (fyBar + FINGER_TOP - PIVOT[1]) / 2 - 0.05, -0.2], edges: false });
  const fing = addMesh(lever, cyl(0.07, Math.abs(CT[2]) + 0.35, 0.02, 12), leverMat, { pos: [fx, FINGER_TOP - PIVOT[1] - 0.07, CT[2] / 2 - 0.1], edges: false });
  fing.rotation.x = 90 * DEG;
  // the pivot posts
  for (const z of [-0.5, 0.5]) addMesh(P.ctrl, box(0.36, PIVOT[1] - BX.y0 - WALL_T + 0.15, 0.16, 0.04), plasticDark, { pos: [PIVOT[0], (PIVOT[1] + BX.y0 + WALL_T) / 2 + 0.05, z * 1.12] });

  // the return spring, from the housing's floor to the lever's right arm (it stretches when the lever swings up)
  const SPX = 13.7;
  const spBase = BX.y0 + WALL_T;
  const spTop0 = PIVOT[1] + LEV_L[1] + (SPX - PIVOT[0] - LEV_L[0]) * Math.tan(levAng) - 0.12;
  const helix = [];
  for (let i = 0; i <= 120; i++) {
    const u = i / 120, a = u * 7 * TAU;
    helix.push(new THREE.Vector3(Math.cos(a) * 0.17, u, Math.sin(a) * 0.17));
  }
  const spring = addMesh(P.ctrl, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix), 240, 0.032, 6), steel, { pos: [SPX, spBase, 0.0], edges: false });
  spring.scale.y = spTop0 - spBase;

  // the contacts: a fixed stud (wired) and the bronze blade that rests on it, each with its silver button
  addMesh(P.ctrl, box(0.36, CT[1] - BX.y0 - WALL_T - 0.08, 0.36, 0.05), plasticDark, { pos: [CT[0], (CT[1] + BX.y0 + WALL_T - 0.08) / 2, CT[2]] });
  addMesh(P.ctrl, cyl(0.19, 0.1, 0.03, 24), silver, { pos: [CT[0], CT[1] - 0.04, CT[2]], edges: false });
  addMesh(P.ctrl, box(0.34, BLADE_ROOT[1] - BX.y0 - WALL_T, 0.4, 0.05), plasticDark, { pos: [BLADE_ROOT[0], (BLADE_ROOT[1] + BX.y0 + WALL_T) / 2 - 0.06, BLADE_ROOT[2]] });
  const blade = sub(P.ctrl);
  blade.position.set(...BLADE_ROOT);
  P.ctrl.add(blade);
  const BL = FINGER_X - BLADE_ROOT[0] + 0.35;
  addMesh(blade, box(BL, 0.07, 0.42, 0.02), bronze, { pos: [BL / 2, 0, 0], edgeOpacity: 0.5 });
  addMesh(blade, cyl(0.19, 0.1, 0.03, 24), silver, { pos: [CT[0] - BLADE_ROOT[0], -0.1, 0], edges: false });

  /* ═════════════ THE FLOOR: element, safety ═════════════ */
  // the element: from one terminal, around (the long way, away from the handle), back to the other
  const elPts = [V(ELEMENT.terminals[0]), V([5.95, ELEMENT.y - 0.05, ELEMENT.terminals[0][2] - 0.08])];
  const a0 = Math.acos(ELEMENT.terminals[0][2] / ELEMENT.r) + 6 * DEG; // ≈ 107° (z −1 side)
  const a1 = Math.acos(ELEMENT.terminals[1][2] / ELEMENT.r) + TAU - 6 * DEG; // ≈ 433°
  for (let i = 0; i <= 44; i++) {
    const a = a0 + ((a1 - a0) * i) / 44;
    elPts.push(new THREE.Vector3(Math.sin(a) * ELEMENT.r, ELEMENT.y, Math.cos(a) * ELEMENT.r));
  }
  elPts.push(V([5.95, ELEMENT.y - 0.05, ELEMENT.terminals[1][2] + 0.08]), V(ELEMENT.terminals[1]));
  const elCurve = new THREE.CatmullRomCurve3(elPts, false, "centripetal", 0.5);
  addMesh(P.floor, new THREE.TubeGeometry(elCurve, 220, ELEMENT.tube, 14), elementMat, { edges: false });
  // the terminals: a steel pin and a nut at each end
  for (const t of ELEMENT.terminals) {
    const tp = addMesh(P.floor, cyl(0.12, 0.7, 0.03, 16), steel, { pos: [t[0] + 0.3, t[1], t[2]], edges: false });
    tp.rotation.z = 90 * DEG;
    const nut = addMesh(P.floor, cyl(0.24, 0.18, 0.03, 6), steel, { pos: [t[0] + 0.05, t[1], t[2]], edgeOpacity: 0.4 });
    nut.rotation.z = 90 * DEG;
  }

  // THE SAFETY: a stamped cup pressed under the plate (its flange against it), the pastille at its mouth, the pin
  const S = SAFETY.at;
  const PLATE_Y = 4.8;
  const CUP_H = PLATE_Y - (S[1] - 0.42);
  addMesh(P.floor, lathe([[0, PLATE_Y - 0.02], [SAFETY.r + 0.28, PLATE_Y - 0.02], [SAFETY.r + 0.28, PLATE_Y - 0.14], [SAFETY.r, PLATE_Y - 0.16], [SAFETY.r - 0.04, PLATE_Y - CUP_H], [SAFETY.r - 0.16, PLATE_Y - CUP_H], [SAFETY.r - 0.16, PLATE_Y - CUP_H + 0.1], [0.01, PLATE_Y - CUP_H + 0.1]], 48, { bevel: 0.03 }), cupMat, { pos: [S[0], 0, S[2]], edgeOpacity: 0.55 });
  const pastU = { dome: { value: 0.1 }, r2: { value: (SAFETY.r - 0.2) * (SAFETY.r - 0.2) } };
  const pastMat = domed(0xd2d6d9, pastU, { rough: 0.26, metal: 0.45 });
  const PAST_Y = PLATE_Y - CUP_H - 0.02;
  const past = addMesh(P.floor, layerGeo(SAFETY.r - 0.2, -0.03, 0.03, 0, TAU, 8, 48), pastMat, { pos: [S[0], PAST_Y, S[2]], edges: false });
  past.rotation.x = Math.PI; // its dome hangs down: it snaps down onto the pin
  const SPIN_Y0 = PAST_Y - 0.1 - 0.17;
  const spin = addMesh(P.floor, cyl(0.07, 0.34, 0.02, 12), steel, { pos: [S[0], SPIN_Y0, S[2]], edges: false });
  // the ceramic block behind the cup (toward the axis), the bronze blade from it under the pin out to the contacts
  const SB = [S[0] - SAFE_DIR[0] * 0.95, SPIN_Y0 - 0.25, S[2] - SAFE_DIR[1] * 0.95];
  const sYaw = Math.atan2(-SAFE_DIR[1], SAFE_DIR[0]); // rotation about y that sends local +x along SAFE_DIR
  const block = addMesh(P.floor, box(0.55, 0.42, 0.6, 0.06), ceramic, { pos: [SB[0] - SAFE_DIR[0] * 0.2, SB[1] + 0.05, SB[2] - SAFE_DIR[1] * 0.2] });
  block.rotation.y = sYaw;
  // a strap from the block up to the plate (the block hangs from it)
  addMesh(P.floor, box(0.12, PLATE_Y - SB[1] - 0.2, 0.4, 0.03), cupMat, { pos: [SB[0] - SAFE_DIR[0] * 0.45, (PLATE_Y + SB[1] + 0.2) / 2, SB[2] - SAFE_DIR[1] * 0.45], edges: false }).rotation.y = sYaw;
  const sBlade = sub(P.floor);
  sBlade.position.set(SB[0], SB[1] + 0.06, SB[2]);
  sBlade.rotation.y = sYaw;
  P.floor.add(sBlade);
  const SL = Math.hypot(SAFETY.contacts[0] - SB[0], SAFETY.contacts[2] - SB[2]) + 0.3;
  addMesh(sBlade, box(SL, 0.06, 0.34, 0.02), bronze, { pos: [SL / 2, 0, 0], edgeOpacity: 0.5 });
  const SCX = SL - 0.3; // the moving contact, on top of the blade's end
  addMesh(sBlade, cyl(0.15, 0.08, 0.02, 20), silver, { pos: [SCX, 0.07, 0], edges: false });
  // the fixed contact: a bracket from the cup's flange, out and down, its button facing down onto the blade
  const FCY = SB[1] + 0.06 + 0.07 + 0.08;
  const fc = [SB[0] + SAFE_DIR[0] * SCX, FCY, SB[2] + SAFE_DIR[1] * SCX];
  addMesh(P.floor, cyl(0.15, 0.08, 0.02, 20), silver, { pos: [fc[0], fc[1], fc[2]], edges: false });
  const bracketMat = solid(0x7d6646, { rough: 0.55, metal: 0.2 });
  bracketMat.userData.finish = false;
  const brk = addMesh(P.floor, box(0.5, 0.08, 0.36, 0.02), bracketMat, { pos: [fc[0] + SAFE_DIR[0] * 0.12, fc[1] + 0.08, fc[2] + SAFE_DIR[1] * 0.12], edges: false });
  brk.rotation.y = sYaw;
  const brkUp = addMesh(P.floor, box(0.08, PLATE_Y - fc[1] - 0.14, 0.36, 0.02), bracketMat, { pos: [fc[0] + SAFE_DIR[0] * 0.38, (PLATE_Y + fc[1]) / 2 + 0.03, fc[2] + SAFE_DIR[1] * 0.38], edges: false });
  brkUp.rotation.y = sYaw;
  const safeRimMat = new THREE.MeshBasicMaterial({ color: VEILLE.clone().multiplyScalar(2.2), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const safeRim = new THREE.Mesh(new THREE.TorusGeometry(SAFETY.r + 0.02, 0.05, 8, 48), safeRimMat);
  safeRim.rotation.x = 90 * DEG;
  safeRim.position.set(S[0], PLATE_Y - CUP_H + 0.02, S[2]);
  safeRim.renderOrder = 6;
  g.floor.add(safeRim);
  const safeHalo = halo(g.floor, BRAND.veille, 1.6, [S[0], S[1] - 0.45, S[2]], 2.6);
  // the spark where its contacts part (« Il lâche »): read from `trip` 0.02 → 0.6, it swells over two frames and dies
  const spark = halo(g.floor, BRAND.ink, 0.9, [SAFETY.contacts[0], SAFETY.contacts[1] + 0.05, SAFETY.contacts[2]], 2.8);
  const sparkSize = spark.material.uniforms.uSize;

  /* ═════════════ THE WIRES and the current ═════════════ */
  const flow = { t: { value: 0 }, k: { value: 0 } };
  const wireMeshes = [];
  let start = 0;
  WIRES.forEach((pts, i) => {
    const c = new THREE.CatmullRomCurve3(pts.map(V), false, "centripetal", 0.5);
    const L = c.getLength();
    const parent = i === 2 ? P.floor : P.wires; // the floor's own wire rides with it; the others span two groups
    addMesh(parent, new THREE.TubeGeometry(c, 40, 0.1, 8), i === 2 ? floorWireMat : wireMat, { edges: false });
    const dash = new THREE.Mesh(new THREE.TubeGeometry(c, 80, 0.135, 8), dashMat(flow, L, start));
    dash.renderOrder = 4;
    (i === 2 ? g.floor : group).add(dash);
    wireMeshes.push(dash);
    start += L;
  });

  /* ═════════════ THE SECTION ×8 (the principle) ═════════════ */
  const K = SECTION.scale;
  const SR = DISC.r * K; //       7.6
  const LT = 0.85; //              each metal's band, drawn thick enough to read
  const sec = new THREE.Group();
  group.add(sec);
  const secU = { dome: { value: DISC.dome * K }, r2: { value: SR * SR } };
  const topMat = domed(SECTION.layers.top, secU, { rough: 0.32, metal: 0.4 });
  const botMat = domed(SECTION.layers.bottom, secU, { rough: 0.3, metal: 0.45 });
  const topMatF = domed(SECTION.layers.top, secU, { rough: 0.32, metal: 0.4, opacity: 0.999 });
  const botMatF = domed(SECTION.layers.bottom, secU, { rough: 0.3, metal: 0.45, opacity: 0.999 });
  const SP = { back: makePart("secBack"), front: makePart("secFront"), seat: makePart("secSeat") };
  Object.values(SP).forEach((x) => sec.add(x));
  const topLayer = sub(SP.back), topLayerF = sub(SP.front);
  SP.back.add(topLayer);
  SP.front.add(topLayerF);
  // the back half and its cut face (the cut faces the camera of VIEW.section: the group turns to az −24)
  addMesh(topLayer, layerGeo(SR, 0, LT, Math.PI / 2, Math.PI, 16, 48), topMat, { edges: false });
  addMesh(topLayer, cutGeo(SR, 0, LT), topMat, { edges: false });
  addMesh(SP.back, layerGeo(SR, -LT, 0, Math.PI / 2, Math.PI, 16, 48), botMat, { edges: false });
  addMesh(SP.back, cutGeo(SR, -LT, 0), botMat, { edges: false });
  // the front half (it fades: the cut opens)
  addMesh(topLayerF, layerGeo(SR, 0, LT, -Math.PI / 2, Math.PI, 16, 48), topMatF, { edges: false });
  addMesh(SP.front, layerGeo(SR, -LT, 0, -Math.PI / 2, Math.PI, 16, 48), botMatF, { edges: false });
  // the bond between the two metals: a thin dark line on the cut, so the two bands read as two
  const bondMat = domed(0x1d2024, secU, { rough: 0.6 });
  addMesh(SP.back, cutGeo(SR, -0.035, 0.035).translate(0, 0, 0.01), bondMat, { edges: false });
  // its seat (a ring under the rim, cut) and its rod (under the centre), its guide
  const seatProf = [[SR - 0.35, -LT - 0.15], [SR + 1.2, -LT - 0.15], [SR + 1.2, -LT - 1.9], [SR - 0.35, -LT - 1.9]];
  const seatHalf = new THREE.LatheGeometry(seatProf.concat([seatProf[0]]).map(([r, y]) => new THREE.Vector2(r, y)), 48, Math.PI / 2, Math.PI);
  const seatMat = solid(0x3a3e43, { rough: 0.5, double: true });
  addMesh(SP.seat, seatHalf, seatMat, { edges: false });
  for (const sgn of [-1, 1]) {
    const cap = new THREE.PlaneGeometry(1.55, 1.75).translate(sgn * (SR + 0.425), -LT - 1.025, 0.002);
    addMesh(SP.seat, cap, seatMat, { edges: false });
  }
  const SROD_R = 0.75, SROD_L = 6;
  const secSteel = solid(0xb7bcc1, { rough: 0.3, metal: 0.45 });
  // the kit's machining rings would turn the rod into a bolt and the metals into wood: the maquette stays bare
  for (const m of [topMat, botMat, topMatF, botMatF, bondMat, seatMat, secSteel]) m.userData.finish = false;
  const sRod = addMesh(SP.seat, cyl(SROD_R, SROD_L, 0.12, 40), secSteel, { pos: [0, 0, 0] });
  const guide = addMesh(SP.seat, cyl(SROD_R + 0.55, 1.2, 0.1, 40), seatMat, { pos: [0, -LT - 5.2, 0] });
  void guide;

  /* ── anchors ── */
  const A = {
    disc: anchor(g.controller, ...DISC.at),
    conduitTop: anchor(g.body, ...CONDUIT.path[1]),
    conduitMid: anchor(g.body, 9.46, 14, 0),
    controller: anchor(g.controller, cx, BX.y1, cz),
    contacts: anchor(g.controller, ...CT),
    element: anchor(g.floor, -ELEMENT.r, ELEMENT.y, 0),
    safety: anchor(g.floor, ...SAFETY.at),
    section: anchor(sec, 0, LT + 0.4, 0),
  };

  const parts = [P.conduit, P.ctrl, P.housing, P.floor, P.wires];
  const dCtrl = EXPLODE.controller.d;

  return {
    group,
    A,
    update(p, time) {
      /* ── the exploded view: each group on its own cascade (plan.js) ── */
      const eb = explodeOf(p.explode, "body"), ef = explodeOf(p.explode, "floor"), ec = explodeOf(p.explode, "controller");
      g.body.position.set(EXPLODE.body.d[0] * eb, EXPLODE.body.d[1] * eb, EXPLODE.body.d[2] * eb);
      g.floor.position.set(EXPLODE.floor.d[0] * ef, EXPLODE.floor.d[1] * ef, EXPLODE.floor.d[2] * ef);
      g.controller.position.set(dCtrl[0] * ec, dCtrl[1] * ec, dCtrl[2] * ec);
      const eo = explodeOf(p.explode, "cover");
      cover.position.set(EXPLODE.cover.d[0] * eo, EXPLODE.cover.d[1] * eo, EXPLODE.cover.d[2] * eo);

      /* ── who is seen: inside (X-ray) or the exploded view; the section takes over from the kettle ── */
      const out = p.explode > 0.01;
      const seen = p.inside > 0.01 || out;
      const fade = 1 - smooth(0.12, 0.55, p.section);
      const shown = seen ? fade : 0;
      setPartOpacity(P.conduit, shown);
      setPartOpacity(P.ctrl, shown);
      setPartOpacity(P.floor, shown);
      setPartOpacity(P.wires, out ? 0 : shown * smooth(0.01, 0.3, p.inside));
      // the housing: solid in the exploded view without X-ray, glass with it
      setPartOpacity(P.housing, out ? (1 - smooth(0.05, 0.6, p.inside)) * fade : 0);
      hGlassMat.uniforms.uAmount.value = seen ? p.inside * fade : 0;
      hGlass.visible = hGlassMat.uniforms.uAmount.value > 0.004;
      hEdges.material.opacity = 0.5 * hGlassMat.uniforms.uAmount.value;
      const vis = shown > 0.004;
      g.body.visible = g.floor.visible = g.controller.visible = vis;

      /* ── the jet ── */
      const jet = clamp01(p.jet);
      jetM.uniforms.uT.value = time;
      jetM.uniforms.uJet.value = jet;
      jetM.uniforms.uK.value = shown;
      jetTube.visible = vis && jet > 0.01;
      const hit = smooth(0.95, 1.0, jet) * shown;
      const breathe = 0.85 + 0.15 * Math.sin(time * 2.2);
      impactMat.opacity = 0.6 * hit;
      impact.visible = hit > 0.01;
      impactHalo.material.uniforms.uK.value = 0.75 * hit * breathe;
      impactHalo.visible = hit > 0.01;

      /* ── THE DISC, the rod, the lever, the contacts, the spring ── */
      const dk = clamp01(p.disc);
      discU.dome.value = DOME * (1 - 2 * dk);
      disc.visible = p.section < 0.02; // the section IS the disc, lifted out
      const drop = ROD_TRAVEL * dk;
      rod.position.y = (ROD_TOP0 + ROD_BOT) / 2 - drop;
      rod.scale.y = 1;
      const th = LEV_TURN * dk;
      lever.rotation.z = th;
      const lift = (FINGER_X - PIVOT[0]) * Math.sin(th);
      blade.rotation.z = Math.atan2(lift, FINGER_X - BLADE_ROOT[0]);
      const spTop = spTop0 + (SPX - PIVOT[0]) * Math.sin(th);
      spring.scale.y = spTop - spBase;
      const lit = clamp01(p.litDisc) * shown;
      discMat.emissive.copy(VEILLE).multiplyScalar(0.14 * lit);
      rimGlowMat.opacity = lit;
      rimGlow.visible = lit > 0.01 && disc.visible;
      discHalo.material.uniforms.uK.value = 0.95 * lit;
      discHalo.visible = lit > 0.01;
      const pool = 0.6 * ec * (1 - smooth(0.05, 0.6, p.inside)) * (1 - clamp01(p.litDisc)) * fade * (seen ? 1 : 0);
      poolHalo.material.uniforms.uK.value = pool;
      const ci = (0.8 * pool) / 0.6; // out of its housing the disc catches the light first (0 on « le cœur »: litDisc takes over)
      discMat.emissive.r += BRAND_INK.r * ci; discMat.emissive.g += BRAND_INK.g * ci; discMat.emissive.b += BRAND_INK.b * ci;
      poolHalo.visible = pool > 0.005;

      /* ── the element and the safety ── */
      const hot = clamp01(p.hot);
      const glowK = 1.6 * smooth(0.25, 1.0, hot); // the plate above glows too (bouilloire.js): together they stay under 3
      elementMat.emissive.copy(SIGNAL).multiplyScalar(glowK);
      elementMat.color.copy(EL_COLD).lerp(EL_HOT, hot);
      cupMat.emissive.copy(SIGNAL).multiplyScalar(0.22 * hot);
      const tk = clamp01(p.trip);
      const tm = smooth(0, 0.15, tk); // the snap is done by trip 0.15: the rest of the number is the spark's life
      pastU.dome.value = 0.1 * (1 - 2 * tm);
      spin.position.y = SPIN_Y0 - 0.2 * tm;
      sBlade.rotation.z = -0.19 * tm; // its end drops: the gap opens under the fixed button
      const ls = clamp01(p.litSafety) * shown;
      pastMat.emissive.copy(VEILLE).multiplyScalar(0.3 * ls);
      safeRimMat.opacity = ls;
      safeRim.visible = ls > 0.01;
      safeHalo.material.uniforms.uK.value = 0.85 * ls;
      safeHalo.visible = ls > 0.01;
      const su = (tk - 0.02) / 0.58;
      const sk = su > 0 && su < 1 ? smooth(0, 0.25, su) * (1 - smooth(0.25, 1, su)) * shown : 0;
      spark.material.uniforms.uK.value = 2.2 * sk;
      sparkSize.value = 0.9 * (0.5 + 1.1 * Math.sqrt(clamp01(su)));
      spark.visible = sk > 0.005;

      /* ── the current ── */
      flow.t.value = time;
      flow.k.value = clamp01(p.current) * smooth(0.01, 0.4, p.inside) * fade;
      for (let i = 0; i < wireMeshes.length; i++) wireMeshes[i].visible = flow.k.value > 0.02 && (i === 2 || !out) && vis;

      /* ── the section: born from the real disc (its exploded place), grows to ×8 at SECTION.at ── */
      const s = clamp01(p.section);
      sec.visible = s > 0.02;
      if (sec.visible) {
        const u = easeInOut(s);
        const x0 = DISC.at[0] + dCtrl[0] * ec, y0 = DISC.at[1] + dCtrl[1] * ec, z0 = DISC.at[2] + dCtrl[2] * ec;
        sec.position.set(x0 + (SECTION.at[0] - x0) * u, y0 + (SECTION.at[1] - y0) * u, z0 + (SECTION.at[2] - z0) * u);
        sec.scale.setScalar(1 / K + (1 - 1 / K) * u);
        sec.rotation.y = -24 * DEG * u;
        setPartOpacity(SP.front, 1 - smooth(0.5, 0.85, s));
        setPartOpacity(SP.seat, smooth(0.35, 0.8, s));
        const w = clamp01(p.warm);
        const d0 = DISC.dome * K * (1 + 0.75 * w);
        secU.dome.value = d0 * (1 - dk) - DISC.dome * K * dk;
        const ext = 1 + 0.035 * w * (1 - dk) + 0.035 * dk; // the top metal lengthens more
        topLayer.scale.set(ext, 1, ext);
        topLayerF.scale.set(ext, 1, ext);
        // the rod under the centre follows the disc's underside
        const under = secU.dome.value - LT;
        sRod.position.y = under - SROD_L / 2 - 0.02;
      }
      void parts;
      void p.room;
      void p.mood;
      void p.rocker;
    },
  };
}
