// DOSSIER 072 — Feu rouge : THE VEHICLES — your car (067's hero, imported as is and wrapped), the car that comes up
// behind the cyclist (the same body, a second instance, painted dark slate), and YOU on a city bike. Brief:
// docs/072-decors.md › vehicules.js; journal: docs/journal/072-vehicules.md.
//
//   buildVehicules() → { group, A, update(S, time, px) }
//     group   added to the scene by world.js at the origin, never moved: the CROSSROADS' frame (plan.js). 067's car
//             frame is ours (nose −z, +x its right): its root sits in our lane at z = 100·drive − CAR.nose.
//     A       anchors (Object3D, they follow what they mark): nose, grille, hubFR, hubFL (your car's front wheels),
//             floor (under your car's floor, between the axles), roof, head (your head at the wheel), lampR (your
//             right headlamp), nose2, floor2 (the second car), bike (the bike's centre), hubF (its front hub), rims
//             (its front rim's bottom), rider (the cyclist's chest), riderHead
//     update  sixteen times a frame, nothing allocated. Reads ONLY:
//               drive   your car's nose, metres before the stop line (negative: past it); the wheels turn by the
//                       distance driven (067's own rule)
//               car     your car shown (0–1)
//               brake   your brake lights and calipers (0–1)
//               drive2  the second car's nose, metres before the stop line; car2: shown (0–1)
//               ride    the bike's front tyre contact, metres before the stop line; the wheels turn by the distance;
//                       the cranks turn only while the rider pedals (the last metre is a coast: freewheel)
//               bike    the cyclist and the bike shown (0–1)
//               foot    the cyclist puts the right foot down on the road (0 riding → 1 stopped, foot down)
//               xray    the cars' bodies: 0 PAINTED SOLID → 1 glass (067's own `xray`), the bike's frame paint too
//               metal   what the loop « feels »: the cars' sheet-metal shells and the bike's few metal parts (rims,
//                       chain, cranks, hubs) lit veille — the car's huge, the bike's tiny (0–1)
//               ghost   the people (you at the wheel, the second driver, the cyclist) turn to glass silhouettes (0–1)
// Headlamps are always on (night): each car throws a real SpotLight (its pool on the asphalt ahead; the second car's
// casts shadows: the cyclist lit from behind), two faint beams and two small projector cores; all off under `xray`.
//
// NIGHT: 067's paint and glass mirror a dusk street (its skyEnv / streetEnv). Every material of both cars that has an
// envMap gets THIS file's night street instead (nightEnv: a slate zenith, the city's glow on the horizon, façades with
// a few warm windows, the street lamps' warm-white points, the dry asphalt and its pools).
// THE PEOPLE: 067's driver gets materials of its own (067 keeps fading its orphaned ones), shown with the car solid
// too; `ghost` crossfades every person to a glass twin (asShell). THE METAL: 067's X-ray shell turns veille and fills
// (the shell that hugs the whole body), and a solid floor pan stays under the glass and lights up.
import * as THREE from "three";
import { solid, glow, glass, asShell, box, anchor, mergeGeometries } from "@kit/build3d.js";
import { makeContact } from "@kit/atmo.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { buildVoiture } from "../../067-freinage-urgence/src/voiture.js";
import { CAR, BIKE, LAMPS } from "./plan.js";

const INK = 0xe9e4d8, VEILLE = 0x5cffb0;
const INK_C = new THREE.Color(INK), VEILLE_C = new THREE.Color(VEILLE);
const DEG = Math.PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const mix = (a, b, u) => a + (b - a) * u;
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const g2 = (x, s) => Math.exp(-((x / s) ** 2));
const hash = (i, j) => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/* ═══════════════════════════════ THE NIGHT STREET (what the varnish mirrors) ═══════════════════════════════ */
let NIGHT = null;
function nightEnv() {
  if (NIGHT) return NIGHT;
  const W = 512, H = 256;
  const data = new Uint16Array(W * H * 4);
  const P0 = V(0, 90, 350); // where the cars mostly stand
  const lamps = LAMPS.map((l) => V(l.foot[0] + l.arm, l.h - 20, l.foot[2]).sub(P0).normalize());
  const pools = LAMPS.map((l) => [l.foot[0] + l.arm, l.foot[2]]);
  const c3 = [0, 0, 0];
  for (let j = 0; j < H; j++) {
    const th = ((j + 0.5) / H - 0.5) * Math.PI;
    for (let i = 0; i < W; i++) {
      const ph = ((i + 0.5) / W - 0.5) * 2 * Math.PI;
      const x = Math.cos(th) * Math.cos(ph), y = Math.sin(th), z = Math.cos(th) * Math.sin(ph);
      if (y >= 0) {
        // the sky: a slate zenith, the city's warm glow low on the horizon
        const t = smooth(0, 0.45, y);
        c3[0] = mix(0.05, 0.006, t);
        c3[1] = mix(0.044, 0.008, t);
        c3[2] = mix(0.04, 0.013, t);
        // the façades on both sides of the street, with their windows (a few lit, warm)
        const ax = Math.abs(x);
        const bld = smooth(0.42, 0.6, ax) * (1 - smooth(0.34, 0.5, y));
        if (bld > 0) {
          const u = (z / Math.max(ax, 0.05)) * 3.2, v = (y / Math.max(ax, 0.05)) * 5.5;
          const cu = Math.floor(u), cv = Math.floor(v);
          const fu = u - cu, fv = v - cv;
          const inWin = v > 0.6 && fu > 0.22 && fu < 0.74 && fv > 0.28 && fv < 0.72;
          const lit = inWin && hash(cu + (x > 0 ? 50 : 0), cv) > 0.74;
          const f = lit ? [0.62, 0.46, 0.28] : inWin ? [0.018, 0.02, 0.024] : [0.012, 0.0115, 0.011];
          for (let k = 0; k < 3; k++) c3[k] = mix(c3[k], f[k], bld);
        }
        // the street lamps: a small warm-white core and a soft glow round it
        for (const d of lamps) {
          const c = x * d.x + y * d.y + z * d.z;
          if (c < 0.99) continue;
          const core = 5 * smooth(0.99955, 0.9999, c) + 0.22 * c ** 700;
          c3[0] += core;
          c3[1] += core * 0.93;
          c3[2] += core * 0.82;
        }
      } else {
        // the dry asphalt, and the lamps' pools on it
        const s = P0.y / -y;
        const gx = P0.x + x * s, gz = P0.z + z * s;
        let p = 0;
        for (const [px, pz] of pools) p += g2(Math.hypot(gx - px, gz - pz), 420);
        const far = smooth(0.0, 0.25, -y);
        c3[0] = 0.009 + 0.05 * p * far;
        c3[1] = 0.0088 + 0.046 * p * far;
        c3[2] = 0.0085 + 0.04 * p * far;
      }
      const o = (j * W + i) * 4;
      for (let k = 0; k < 3; k++) data[o + k] = THREE.DataUtils.toHalfFloat(c3[k]);
      data[o + 3] = THREE.DataUtils.toHalfFloat(1);
    }
  }
  NIGHT = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  NIGHT.mapping = THREE.EquirectangularReflectionMapping;
  NIGHT.colorSpace = THREE.LinearSRGBColorSpace;
  NIGHT.magFilter = NIGHT.minFilter = THREE.LinearFilter;
  NIGHT.needsUpdate = true;
  return NIGHT;
}

/* ═══════════════════════════════ small shared helpers ═══════════════════════════════ */
let DOT = null;
function dotTexture() {
  if (DOT) return DOT;
  const N = 64, d = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const r = Math.hypot(i + 0.5 - N / 2, j + 0.5 - N / 2) / (N / 2);
      d.set([255, 255, 255, Math.round(255 * clamp01(1 - r) ** 2.4)], (j * N + i) * 4);
    }
  DOT = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  DOT.magFilter = DOT.minFilter = THREE.LinearFilter;
  DOT.needsUpdate = true;
  return DOT;
}
/** A soft additive point of light (a lamp's core): `k` > 1 lets the bloom take it. */
function core(color, size, k) {
  const m = new THREE.SpriteMaterial({ map: dotTexture(), color: new THREE.Color(color).multiplyScalar(k), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  m.userData.base = 1;
  const sp = new THREE.Sprite(m);
  sp.scale.setScalar(size);
  sp.renderOrder = 4;
  return sp;
}
/** Fade solid materials (their own: nothing shared with a piece that stays). Invisible at 0: nothing drawn. */
function fade(mats, a) {
  for (const m of mats) {
    m.visible = a > 0.004;
    const op = (m.userData.base ?? 1) * a;
    if (m.opacity === op) continue;
    m.opacity = op;
    const tr = !!m.userData.transparent || a < 0.999;
    if (m.transparent !== tr) {
      m.transparent = tr;
      m.needsUpdate = true;
    }
    m.depthWrite = (m.userData.depthWrite ?? true) && a > 0.55;
  }
}
/** The glass of a person (kit/figure.js's dosage): a crisp lip, a soft rim, a little of the far side. */
const personGlass = () => glass(INK, { base: 0, rim: 0.34, power: 2.2, edge: 0.55, spec: 0.35, through: 0.2 });
/** Give every mesh under `root` a glass twin (same geometry, child of the mesh: it follows every pose). */
function glassTwins(meshes, mat, order) {
  const twins = meshes.map((m) => {
    const t = new THREE.Mesh(m.geometry, mat);
    t.frustumCulled = false;
    m.add(t);
    return t;
  });
  asShell(twins, order);
  mat.uniforms.uAmount.value = 0;
  return twins;
}

/** A beam of headlamp in the air: an open cone, apex at the lamp, brightest on its axis and near the lamp. */
function beamMat() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uAmount: { value: 0 }, uColor: { value: new THREE.Color(0xfff1dc) } },
    vertexShader: /* glsl */ `
      varying float vS; varying float vF;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        vF = abs(dot(n, normalize(-mv.xyz)));
        vS = 1.0 - uv.y;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uAmount; uniform vec3 uColor; varying float vS; varying float vF;
      void main() {
        float s = clamp(vS, 0.0, 1.0);
        // nothing in the first metre: a beam crossing a wheel or a back right behind the lamp was a white blot
        float k = pow(clamp(vF, 0.0, 1.0), 2.0) * pow(1.0 - s, 2.2) * smoothstep(0.1, 0.4, s);
        gl_FragColor = vec4(uColor * k * uAmount, 1.0);
      }`,
  });
}

/* ═══════════════════════════════ THE CARS: 067's hero, wrapped for the night ═══════════════════════════════ */
function carState() {
  return { drive: 0, dive: 0, lamps: 0, clamp: 0, spray: 0, xray: 0, driver: 1, pedalMark: 0, warn: 0, screen: 0, toggle: 1, headlamps: 1, explode: 0 };
}
const BEAM = { intensity: 30000, cone: 0.02 }; // cone 0: no beams in the air, only their light

function wrapCar(parent, { paint = null, shadows = false, power = BEAM.intensity } = {}) {
  const car = buildVoiture({ role: "hero" });
  parent.add(car.root);
  car.root.updateMatrixWorld(true);
  const env = nightEnv();

  // what we need from inside: the paint, the skin's X-ray shell, the driver, the lamps' places, the inner lights
  let paintMat = null, shellMat = null;
  const skinGeos = new Set();
  const halos = [];
  const lamps = [];
  car.root.traverse((o) => {
    if (o.isMesh && Array.isArray(o.material) && o.material.length === 4 && o.material[0] !== o.material[2]) {
      paintMat = paintMat ?? o.material[0];
      skinGeos.add(o.geometry);
    }
    if (o.isSprite) {
      const p = o.getWorldPosition(V());
      if (p.z < -150) halos.push(p);
    }
    if (o.isLight) lamps.push(o);
  });
  car.root.traverse((o) => {
    if (!shellMat && o.isMesh && o.userData.shell === undefined && o.material?.isShaderMaterial && o.material.uniforms?.uAmount && skinGeos.has(o.geometry)) shellMat = o.material;
  });
  if (paint !== null && paintMat) {
    paintMat.color.setHex(paint);
    paintMat.userData.c0?.copy(paintMat.color);
    paintMat.userData.g0?.setScalar(0.2126 * paintMat.color.r + 0.7152 * paintMat.color.g + 0.0722 * paintMat.color.b);
  }

  // the driver: materials of our own (067 keeps fading its originals, now unused), a glass twin for `ghost`
  const driverGroup = car.A.head.parent.parent;
  const clones = new Map();
  const people = [];
  driverGroup.traverse((o) => {
    if (!o.isMesh) return;
    let c = clones.get(o.material);
    if (!c) {
      c = o.material.clone();
      c.userData.base = o.material.userData.base ?? 1;
      c.opacity = c.userData.base;
      c.transparent = !!c.userData.transparent;
      clones.set(o.material, c);
    }
    o.material = c;
    people.push(o);
  });
  const driverMats = [...clones.values()];
  const driverGlass = personGlass();
  glassTwins(people, driverGlass, 10);

  // the night: every mirror of this car mirrors the night street
  car.root.traverse((o) => {
    if (!o.material) return;
    for (const m of [o.material].flat()) if (m && m.envMap) m.envMap = env;
  });

  // a rig in the crossroads' frame that follows the car (dive stays 0 in this film): the lights are never hidden with
  // the car (a light that comes and goes changes every shader), only dimmed
  const rig = new THREE.Group();
  parent.add(rig);
  for (const l of lamps) {
    const p = l.getWorldPosition(V());
    l.removeFromParent();
    l.position.copy(p);
    rig.add(l);
  }
  const lampPos = halos.length === 2 ? halos.sort((a, b) => a.x - b.x) : [V(-66, 66, CAR.nose + 8), V(66, 66, CAR.nose + 8)];
  const spot = new THREE.SpotLight(0xfff2e2, 0, 3400, 0.6, 0.75, 1.3);
  spot.position.set(0, 66, CAR.nose - 4);
  spot.target.position.set(0, 0, CAR.nose - 520);
  rig.add(spot, spot.target);
  spot.castShadow = shadows;
  if (shadows) {
    spot.shadow.mapSize.setScalar(1024);
    spot.shadow.camera.near = 10;
    spot.shadow.camera.far = 3000;
    spot.shadow.bias = -0.0006;
    spot.shadow.radius = 3;
  }
  const cores = [], beams = [];
  const bm = beamMat();
  for (const p of lampPos) {
    const c = core(0xfff3e4, 11, 1.7);
    c.position.copy(p).add(V(0, 0, -2));
    rig.add(c);
    cores.push(c);
    const halo = core(0xfff3e4, 22, 0.12);
    halo.position.copy(c.position);
    rig.add(halo);
    cores.push(halo);
    const L = 720;
    const geo = new THREE.ConeGeometry(165, L, 40, 1, true).translate(0, -L / 2, 0);
    const beam = new THREE.Mesh(geo, bm);
    beam.position.copy(p);
    beam.quaternion.setFromUnitVectors(V(0, -1, 0), V(p.x * 0.15, -p.y, -L).normalize());
    beam.renderOrder = 5;
    beam.frustumCulled = false;
    rig.add(beam);
    beams.push(beam);
  }

  // THE METAL the loop feels: a floor pan (with its rails and cross members) that stays solid under the glass
  const panMat = solid(0x6c6f73, { rough: 0.5, metal: 0.4 });
  panMat.envMap = env;
  panMat.emissive = VEILLE_C.clone();
  panMat.emissiveIntensity = 0;
  const pan = new THREE.Group();
  const putPan = (geo, x, y, z) => {
    const m = new THREE.Mesh(geo, panMat);
    m.position.set(x, y, z);
    m.castShadow = true;
    pan.add(m);
  };
  putPan(box(168, 2.4, 372, 0.8), 0, 20.5, 0);
  for (const s of [-1, 1]) putPan(box(11, 7, 330, 1.2), s * 79, 23, 0);
  for (const z of [-100, 0, 110]) putPan(box(150, 4, 9, 1), 0, 23, z);
  car.body.add(pan);
  const shellRim = shellMat ? shellMat.uniforms.uRim.value : 0;

  const s = carState();
  return {
    car, rig,
    A: { floor: anchor(car.body, 0, 14, 0), lampR: anchor(rig, lampPos[1].x, lampPos[1].y, lampPos[1].z) },
    update(shown, drive, brake, xray, metal, ghost, time, px) {
      s.drive = drive;
      s.lamps = brake;
      s.clamp = brake;
      s.xray = xray;
      s.headlamps = 1 - xray;
      car.update(s, time, px);
      const on = shown > 0.02;
      car.root.visible = on;
      rig.position.z = car.root.position.z;
      // the people: shown with the car solid too; `ghost` turns them to glass
      driverGroup.visible = on;
      fade(driverMats, 1 - ghost);
      driverGlass.uniforms.uAmount.value = on ? ghost : 0;
      // the headlamps
      const hd = on ? 1 - xray : 0;
      spot.intensity = power * hd;
      for (const c of cores) c.visible = hd > 0.01;
      bm.uniforms.uAmount.value = BEAM.cone * hd;
      for (const b of beams) b.visible = hd > 0.01;
      for (const l of lamps) if (!on) l.intensity = 0;
      // the metal: the X-ray shell turns veille and fills, the floor pan stays and lights up
      if (shellMat) {
        shellMat.uniforms.uColor.value.copy(INK_C).lerp(VEILLE_C, metal);
        shellMat.uniforms.uBase.value = 0.014 * metal;
        shellMat.uniforms.uRim.value = shellRim + 0.05 * metal;
        shellMat.uniforms.uGain.value = 1 - 0.5 * metal; // veille is bright: the shell reads as one volume, it does not burn
      }
      pan.visible = on && xray > 0.02;
      panMat.emissiveIntensity = 0.9 * metal;
    },
  };
}

/* ═══════════════════════════════ THE CYCLIST: sculpting helpers (067/personnages.js's idiom) ═══════════════════════════════ */
function warp(geo, fn) {
  geo.deleteAttribute("uv");
  geo.deleteAttribute("normal");
  geo = mergeVertices(geo, 1e-4);
  const p = geo.attributes.position, v = V(), n = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    n.copy(v);
    fn(v, n);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}
/** A limb along +y from 0 to len (rounded ends), r0 at the root, r1 at the end; `folds` creases the cloth. */
function limbGeo(r0, r1, len, { bulge = 0, at = 0.3, folds = 0, rad = 20 } = {}) {
  const pts = [];
  for (let i = 0; i <= 5; i++) {
    const a = (-Math.PI / 2) * (1 - i / 5);
    pts.push(new THREE.Vector2(Math.max(0.01, r0 * Math.cos(a)), r0 * 0.75 * Math.sin(a)));
  }
  for (let i = 1; i < 14; i++) {
    const u = i / 14;
    pts.push(new THREE.Vector2(mix(r0, r1, u) * (1 + bulge * g2(u - at, 0.28)), u * len));
  }
  for (let i = 0; i <= 5; i++) {
    const a = (Math.PI / 2) * (i / 5);
    pts.push(new THREE.Vector2(Math.max(0.01, r1 * Math.cos(a)), len + r1 * 0.75 * Math.sin(a)));
  }
  return warp(new THREE.LatheGeometry(pts, rad), (v) => {
    if (!folds) return;
    const th = Math.atan2(v.z, v.x), u = clamp01(v.y / len);
    const f = folds * (0.6 * Math.sin(3 * th + 7 * u) + 0.4 * Math.sin(5 * th - 11 * u + 1)) * Math.sin(Math.PI * u);
    v.x *= 1 + f;
    v.z *= 1 + f;
  });
}
function put(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function ball(parent, mat, p, rx, ry = rx, rz = rx, seg = 24) {
  const m = put(parent, new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), mat);
  m.position.copy(p);
  m.scale.set(rx, ry, rz);
  return m;
}
const _a = V(), _al = V(), _p = V(), _t = V();
/** Two bones from `from` toward `target` (no allocation): the middle joint bent toward `pole`, and the end. */
function bend(from, target, a, b, pole, mid, end) {
  _a.subVectors(target, from);
  const d = Math.min(a + b - 0.4, Math.max(Math.abs(a - b) + 0.5, _a.length()));
  _al.copy(_a).normalize();
  const foot = (a * a - b * b + d * d) / (2 * d);
  const out = Math.sqrt(Math.max(0, a * a - foot * foot));
  _p.copy(pole).addScaledVector(_al, -pole.dot(_al)).normalize();
  mid.copy(from).addScaledVector(_al, foot).addScaledVector(_p, out);
  end.copy(from).addScaledVector(_al, d);
}
/** Lay a +y mesh from a toward b. */
function lay(mesh, a, b) {
  mesh.position.copy(a);
  _t.subVectors(b, a).normalize();
  mesh.quaternion.setFromUnitVectors(UP, _t);
}
function limb(parent, mat, a, b, r0, r1, o) {
  const m = put(parent, limbGeo(r0, r1, a.distanceTo(b), o), mat);
  lay(m, a, b);
  return m;
}
/** A shoe along −z, its origin at the ankle, the sole flat at y = −drop. */
function shoeGeo(L, W, H, heel, drop) {
  return warp(new THREE.SphereGeometry(1, 32, 20), (v, n) => {
    const front = clamp01(-n.z);
    let y = n.y;
    if (y > 0) y *= 1 - 0.62 * front ** 1.4;
    y = Math.max(y, -0.5);
    const x = n.x * (n.z > 0 ? 1 - 0.2 * n.z : 1 - 0.14 * front * front);
    v.set((x * W) / 2, ((y + 0.5) / 1.5) * H - drop, (n.z * L) / 2 - (L / 2 - heel));
  });
}
/** A head facing −z: a fuller skull behind, a narrower jaw, a nose, a brow (no drawn eyes). */
function headShape(v, n, w, h, d) {
  const front = clamp01(-n.z * 1.3);
  let x = n.x, z = n.z;
  const y = n.y;
  if (y < 0) {
    x *= 1 - 0.3 * y * y;
    if (z > 0) z *= 1 + 0.38 * y;
  }
  if (z > 0 && y > -0.15) z *= 1.05;
  if (z < 0) z *= 0.9;
  v.set(x * w, y * h, z * d);
  v.z -= front * 2.0 * g2(n.x, 0.13) * g2(n.y + 0.2, 0.17);
  v.z -= front * 0.7 * g2(n.y - 0.14, 0.07) * g2(n.x, 0.5);
  v.z -= front * 0.8 * g2(n.x, 0.28) * g2(n.y + 0.84, 0.13);
  return v;
}
/** A tube through points (a CatmullRom), for bent pieces: the fork's blades, the bar, the chain. */
function bentTube(points, r, closed = false, seg = 48, radial = 10) {
  const c = new THREE.CatmullRomCurve3(points, closed, "centripetal");
  return new THREE.TubeGeometry(c, seg, r, radial, closed);
}
function rod(parent, mat, a, b, r0, r1 = r0, seg = 14) {
  const len = a.distanceTo(b);
  const g = new THREE.CylinderGeometry(r1, r0, len, seg, 1, false).translate(0, len / 2, 0);
  const m = put(parent, g, mat);
  lay(m, a, b);
  return m;
}

/* ═══════════════════════════════ THE BIKE: a city bike, solid and painted ═══════════════════════════════ */
// The bike's frame: the front tyre's contact at the origin, riding toward −z, +x the rider's right.
const R = BIKE.r;
const HUB_F = V(0, R, 0), HUB_R = V(0, R, BIKE.wheelbase);
const BB = V(0, 27, 61);
const ST_DIR = V(0, Math.sin(73 * DEG), Math.cos(73 * DEG)); // the seat tube leans back
const ST_TOP = BB.clone().addScaledVector(ST_DIR, 54);
const ST_JOIN = BB.clone().addScaledVector(ST_DIR, 49);
const HEAD_DIR = V(0, Math.sin(70 * DEG), Math.cos(70 * DEG));
const HB = V(0, 63, 15.6), HT = HB.clone().addScaledVector(HEAD_DIR, 18);
const CRANK = 17;
const CRANK0 = -0.4; // at the stop: the right pedal down and back, the left one up and forward, ready to push
const GEAR = 2.6; // wheel turns per crank turn
const GRIP = 27; // the grips' half spacing
const TILT = 12 * DEG; // the bike leans onto the foot put down
const HIP = V(0, 104, 88);
const LEG = { thigh: 45, shin: 44 };

function buildBike(env) {
  const bike = new THREE.Group();
  bike.name = "bike";
  const paintMats = [], metalMats = [], paintMeshes = [];
  const pm = (m) => (paintMats.push(m), m);
  const mm = (m) => {
    m.envMap = env;
    m.emissive = VEILLE_C.clone();
    m.emissiveIntensity = 0;
    metalMats.push(m);
    return m;
  };
  const frameMat = pm(solid(0xd7cfbc, { rough: 0.34, metal: 0.1, coat: 0.6, coatRough: 0.15, env: 0.8 }));
  frameMat.envMap = env;
  const darkMat = pm(solid(0x2a2c2f, { rough: 0.45, metal: 0.2, coat: 0.3, env: 0.6 })); // fenders, headset, rack
  darkMat.envMap = env;
  const blackMat = pm(solid(0x161718, { rough: 0.7 })); // grips, saddle, pedals
  const tyreMat = pm(solid(0x1c1d1e, { rough: 0.75 }));
  const wallMat = pm(solid(0x9a8467, { rough: 0.7 })); // the tan sidewall: the wheel's circle reads on the asphalt
  const alloyMat = pm(solid(0xb9b8b3, { rough: 0.3, metal: 0.45, env: 1 })); // seat post, bar, stem (alloy, not lit)
  alloyMat.envMap = env;
  const rimMat = mm(solid(0xcfcdc6, { rough: 0.26, metal: 0.5, env: 1.1 }));
  const spokeMat = mm(solid(0xd8d6d0, { rough: 0.3, metal: 0.5, env: 1.1 }));
  const hubMat = mm(solid(0xaeaca6, { rough: 0.3, metal: 0.5 }));
  const chainMat = mm(solid(0x7a7c80, { rough: 0.4, metal: 0.5 }));
  const ringMat = mm(solid(0xc4c2bb, { rough: 0.28, metal: 0.5 }));
  const crankMat = mm(solid(0xbdbbb5, { rough: 0.3, metal: 0.5 }));
  const reg = (m) => (paintMats.includes(m.material) && paintMeshes.push(m), m);
  const P = (parent, geo, mat, x, y, z) => reg(put(parent, geo, mat, x, y, z));
  const T = (parent, mat, a, b, r0, r1, seg) => reg(rod(parent, mat, a, b, r0, r1, seg));

  /* the frame: a classic diamond, cream lacquer */
  T(bike, frameMat, HB, HT, 2.1, 2.1, 20); // head tube
  T(bike, frameMat, HT.clone().add(V(0, -2.4, 0.4)), ST_JOIN, 1.55, 1.45); // top tube
  T(bike, frameMat, HB.clone().add(V(0, 2.6, 0.6)), BB, 1.9, 1.75); // down tube
  T(bike, frameMat, BB, ST_TOP, 1.6, 1.6); // seat tube
  P(bike, new THREE.SphereGeometry(2.4, 16, 12), frameMat, BB.x, BB.y, BB.z); // the shell
  P(bike, new THREE.CylinderGeometry(2.3, 2.3, 7.5, 18).rotateZ(Math.PI / 2), frameMat, BB.x, BB.y, BB.z);
  for (const s of [-1, 1]) {
    T(bike, frameMat, ST_JOIN.clone().add(V(s * 1.6, 0, 0)), HUB_R.clone().add(V(s * 5.6, 1, -0.5)), 0.95, 0.8); // seat stays
    T(bike, frameMat, BB.clone().add(V(s * 3, 0, 1.5)), HUB_R.clone().add(V(s * 5.6, 0, -0.5)), 1.05, 0.85); // chain stays
    P(bike, box(1.2, 4.6, 4.2, 0.4), frameMat, s * 5.7, R, BIKE.wheelbase); // the dropout
  }
  // the fork: a crown, two raked blades down to the front hub
  const crown = P(bike, box(13, 3, 5, 1), frameMat, 0, HB.y - 1.6, HB.z - 0.4);
  crown.rotation.x = -20 * DEG;
  for (const s of [-1, 1]) {
    reg(put(bike, bentTube([V(s * 5.2, 61.5, 15.0), V(s * 5.4, 51, 11.2), V(s * 5.5, 42, 6.4), V(s * 5.6, R + 0.5, 0)], 1.2, false, 32, 10), frameMat));
    P(bike, box(1.2, 4.2, 4, 0.4), frameMat, s * 5.6, R, 0);
  }
  // the headset, the stem, the swept-back city bar and its grips
  T(bike, darkMat, HT, HT.clone().addScaledVector(HEAD_DIR, 3), 2.3, 2.3, 18);
  const stemTop = V(0, 95.5, 17.5);
  T(bike, alloyMat, HT.clone().addScaledVector(HEAD_DIR, 3), V(0, 89, 25.2), 1.45, 1.45);
  T(bike, alloyMat, V(0, 89, 25.2), stemTop, 1.5, 1.4);
  const barPts = [V(-GRIP - 4, 101.5, 42), V(-GRIP + 2, 101, 35.5), V(-16, 98.6, 23.5), V(-6, 96.2, 18), V(0, 95.8, 17.4)];
  const bar = [...barPts, ...barPts.slice(0, 4).reverse().map((p) => V(-p.x, p.y, p.z))];
  reg(put(bike, bentTube(bar, 1.1, false, 80, 10), alloyMat));
  P(bike, new THREE.SphereGeometry(1.9, 14, 10), alloyMat, stemTop.x, stemTop.y, stemTop.z);
  const grips = [];
  for (const s of [-1, 1]) {
    const a = V(s * (GRIP - 1.5), 101.1, 36.8), b = V(s * (GRIP + 5), 101.6, 43);
    T(bike, blackMat, a, b, 1.7, 1.7, 14);
    grips.push(a.clone().lerp(b, 0.45));
    // the brake lever
    T(bike, darkMat, V(s * (GRIP - 3.5), 102.2, 34.5), V(s * (GRIP + 3), 101.4, 31), 0.55, 0.45, 8);
  }
  // the bell on the left of the bar
  P(bike, new THREE.SphereGeometry(1.9, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), alloyMat, -12, 99.2, 21.5);
  // the seat post and the sprung saddle (wide at the back, a narrow nose)
  const postTop = BB.clone().addScaledVector(ST_DIR, 72);
  T(bike, alloyMat, ST_TOP, postTop, 1.35, 1.35);
  const saddle = P(bike, warp(new THREE.SphereGeometry(1, 36, 18), (v, n) => {
    const z = n.z;
    const w = mix(3.4, 10.5, smooth(-1, 0.75, z));
    v.set(n.x * w, n.y * (n.y > 0 ? 3.6 : 2.0) - 0.4 * z * z, z * 13);
  }), blackMat, postTop.x, postTop.y + 3.6, postTop.z + 2);
  saddle.rotation.x = 3 * DEG;
  for (const s of [-1, 1]) T(bike, darkMat, V(s * 4, postTop.y + 1, postTop.z + 6), V(s * 4.5, postTop.y - 3, postTop.z + 7.5), 1.1, 1.1, 10); // the springs
  // the fenders (a band over each wheel) and their stays
  const fender = (hub, phi0, phi1) => {
    const g = new THREE.CylinderGeometry(R + 3.4, R + 3.4, 5.6, 48, 1, true, phi0 + Math.PI / 2, phi1 - phi0).rotateZ(Math.PI / 2);
    const m = P(bike, g, darkMat, hub.x, hub.y, hub.z);
    m.material = darkMat;
    const end = V(0, Math.cos(phi1), -Math.sin(phi1)).multiplyScalar(R + 3.2).add(hub);
    for (const s of [-1, 1]) T(bike, darkMat, hub.clone().add(V(s * 5.5, 0, 0)), end.clone().add(V(s * 2.6, 0, 0)), 0.4, 0.4, 6);
  };
  darkMat.side = THREE.DoubleSide;
  fender(HUB_F, -70 * DEG, 118 * DEG);
  fender(HUB_R, -128 * DEG, 62 * DEG);
  // the rear rack: two rails and their cross bars over the rear fender, struts down to the dropouts
  const rackY = R + 41;
  for (const s of [-1, 1]) {
    T(bike, darkMat, V(s * 8, rackY, 80), V(s * 8, rackY, 132), 0.65, 0.65, 8);
    T(bike, darkMat, V(s * 8, rackY, 130), HUB_R.clone().add(V(s * 6.2, 1, 0)), 0.6, 0.6, 8);
    T(bike, darkMat, V(s * 8, rackY, 82), ST_JOIN.clone().add(V(s * 2.2, -1, 2.5)), 0.5, 0.5, 8);
  }
  for (const z of [92, 106, 120, 131]) T(bike, darkMat, V(-8, rackY, z), V(8, rackY, z), 0.5, 0.5, 8);
  // the front lamp on the fork crown (it lights, small: warm white) and the rear reflector (unlit)
  const lampG = new THREE.Group();
  lampG.position.set(0, 58, 10.5);
  bike.add(lampG);
  P(lampG, new THREE.CylinderGeometry(2.6, 2.2, 5, 18).rotateX(Math.PI / 2), darkMat, 0, 0, 0);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(2.2, 20).rotateY(Math.PI), glow(INK, 1.6));
  lens.position.set(0, 0, -2.6);
  lampG.add(lens);
  const lampCore = core(0xfff3e4, 9, 0.5);
  lampCore.position.set(0, 0, -3.5);
  lampG.add(lampCore);
  P(bike, box(7, 3, 1.2, 0.4), darkMat, 0, rackY - 2, 133);

  /* the wheels: tyre (tan sidewall), alloy rim, 32 crossed spokes, the hub with its flanges */
  const spokes = [];
  for (let i = 0; i < 32; i++) {
    const side = i % 2 ? 1 : -1;
    const a = (i * 2 * Math.PI) / 32;
    const lead = (Math.floor(i / 2) % 2 ? 1 : -1) * 0.55;
    const h = V(side * 3.4, 3.1 * Math.cos(a + lead), 3.1 * Math.sin(a + lead));
    const r = V(side * 0.4, 29.4 * Math.cos(a), 29.4 * Math.sin(a));
    const len = h.distanceTo(r);
    const g = new THREE.CylinderGeometry(0.33, 0.33, len, 5, 1).translate(0, len / 2, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(UP, r.clone().sub(h).normalize());
    g.applyQuaternion(q).translate(h.x, h.y, h.z);
    spokes.push(g);
  }
  const spokeGeo = mergeGeometries(spokes);
  const tyreGeo = new THREE.TorusGeometry(R - 2.0, 2.0, 14, 72).rotateY(Math.PI / 2);
  const wallGeo = new THREE.TorusGeometry(R - 3.4, 1.7, 10, 72).rotateY(Math.PI / 2);
  const rimGeo = new THREE.TorusGeometry(29.9, 1.15, 8, 72).rotateY(Math.PI / 2).scale(1.35, 1, 1);
  const wheels = [];
  for (const hub of [HUB_F, HUB_R]) {
    const w = new THREE.Group();
    w.position.copy(hub);
    bike.add(w);
    const spin = new THREE.Group();
    w.add(spin);
    reg(put(spin, tyreGeo, tyreMat));
    reg(put(spin, wallGeo, wallMat));
    put(spin, rimGeo, rimMat);
    put(spin, spokeGeo, spokeMat);
    put(spin, new THREE.CylinderGeometry(1.9, 1.9, 9.5, 18).rotateZ(Math.PI / 2), hubMat);
    for (const s of [-1, 1]) put(spin, new THREE.CylinderGeometry(3.6, 3.6, 0.6, 24).rotateZ(Math.PI / 2), hubMat, s * 3.4, 0, 0);
    put(w, new THREE.CylinderGeometry(0.7, 0.7, 13, 10).rotateZ(Math.PI / 2), hubMat); // the axle (does not turn)
    wheels.push({ w, spin });
  }

  /* the drive: chainring and crank on the right, the cog, the chain, the left crank; pedals stay level */
  const CX = 6.6;
  const cranks = new THREE.Group();
  cranks.position.copy(BB);
  bike.add(cranks);
  put(cranks, new THREE.TorusGeometry(9.6, 0.75, 8, 64).rotateY(Math.PI / 2).scale(0.6, 1, 1), ringMat, CX, 0, 0);
  for (let k = 0; k < 5; k++) {
    const arm = put(cranks, box(0.6, 8.6, 1.6, 0.25), ringMat, CX, 0, 0);
    arm.rotation.x = (k * 2 * Math.PI) / 5;
    arm.geometry = arm.geometry.clone().translate(0, 4.3, 0);
  }
  put(cranks, new THREE.CylinderGeometry(1.2, 1.2, 2 * CX + 5, 14).rotateZ(Math.PI / 2), crankMat);
  const pedals = [];
  for (const s of [1, -1]) {
    const arm = put(cranks, box(1.7, CRANK + 3, 2.6, 0.6), crankMat, s * (CX + 2), (-s * CRANK) / 2, 0);
    arm.rotation.x = 0;
    const pg = new THREE.Group();
    pg.position.set(s * (CX + 5.5), -s * CRANK, 0);
    cranks.add(pg);
    reg(put(pg, box(9, 2.2, 7, 0.5), blackMat, s * 3.5, 0, 0));
    put(pg, new THREE.CylinderGeometry(0.6, 0.6, 9, 8).rotateZ(Math.PI / 2), crankMat, s * 3, 0, 0);
    pedals.push(pg);
  }
  // the cog on the rear hub, the chain round both
  const cog = put(bike, new THREE.CylinderGeometry(3.9, 3.9, 0.6, 28).rotateZ(Math.PI / 2), ringMat, CX, R, BIKE.wheelbase);
  cog.castShadow = false;
  const chainPts = [];
  for (let k = 0; k <= 12; k++) {
    const f = (k / 12) * Math.PI;
    chainPts.push(V(CX, BB.y + 10 * Math.cos(f), BB.z - 10 * Math.sin(f)));
  }
  for (let k = 0; k <= 8; k++) {
    const f = Math.PI + (k / 8) * Math.PI;
    chainPts.push(V(CX, R + 4.1 * Math.cos(f), BIKE.wheelbase - 4.1 * Math.sin(f)));
  }
  put(bike, bentTube(chainPts, 0.48, true, 160, 6), chainMat);

  return { bike, wheels, cranks, pedals, grips, lampG, paintMats, metalMats, paintMeshes, spokeMat };
}

/* ═══════════════════════════════ YOU, on the bike: a slate jacket, a light helmet, no drawn face ═══════════════════════════════ */
function buildRider(parent, grips) {
  const rider = new THREE.Group();
  rider.name = "rider";
  parent.add(rider);
  const P = (c, o = {}) => {
    const m = solid(c, { rough: 0.8, env: 0.45, ...o });
    m.userData.finish = false;
    return m;
  };
  const jacket = P(0x434a53, { rough: 0.74 });
  const seam = P(0x2a2e33, { rough: 0.7 });
  const trousers = P(0x26292d, { rough: 0.86 });
  const skin = P(0xc49f87, { rough: 0.52, env: 0.5 });
  const glove = P(0x1d1e20, { rough: 0.6 });
  const helmet = P(0xefede8, { rough: 0.3, coat: 0.7, coatRough: 0.12, env: 0.8 });
  helmet.envMap = nightEnv();
  const vent = P(0x1a1b1c, { rough: 0.6 });
  const shoe = P(0x1e1d1c, { rough: 0.45, coat: 0.3 });
  const sole = P(0x6a665f, { rough: 0.9 });
  const band = P(0xb8b4aa, { rough: 0.35, coat: 0.5 }); // the reflective band across the back (it catches the headlamps)
  const mats = [jacket, seam, trousers, skin, glove, helmet, vent, shoe, sole, band];

  // the pelvis on the saddle
  ball(rider, trousers, HIP.clone().add(V(0, -1, 0.5)), 16.5, 10, 14);
  // the trunk: the driver's jacket profile, leaning forward toward the bar
  const trunk = new THREE.Group();
  trunk.position.copy(HIP).add(V(0, 0, 1));
  trunk.rotation.x = -22 * DEG;
  rider.add(trunk);
  const JK = [[0.1, -4], [14.6, -3.6], [15.8, 0], [15.6, 8], [14.9, 17], [15.3, 27], [16.8, 36], [18.0, 42], [17.6, 46.5], [14.5, 50], [9.5, 52.2], [6.8, 53.2], [0.1, 53.6]];
  const prof = new THREE.SplineCurve(JK.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(56);
  const shape = (v) => {
    const th = Math.atan2(v.z, v.x);
    const f = 0.022 * Math.sin(7 * th + 0.25 * v.y) * g2(v.y - 3, 7) + 0.012 * Math.sin(4 * th - 0.4 * v.y) * g2(v.y - 30, 6);
    v.x *= 1 + f;
    v.z *= (v.z < 0 ? 0.66 : 0.76) * (1 + f);
  };
  put(trunk, warp(new THREE.LatheGeometry(prof, 48), shape), jacket);
  const zip = prof.filter((p) => p.y > -3 && p.y < 49.5).map((p) => new THREE.Vector2(p.x * 1.012, p.y));
  put(trunk, warp(new THREE.LatheGeometry(zip, 2, Math.PI - 0.022, 0.044), shape), seam);
  const backBand = prof.filter((p) => p.y > 24 && p.y < 28).map((p) => new THREE.Vector2(p.x * 1.014, p.y));
  put(trunk, warp(new THREE.LatheGeometry(backBand, 24, -0.9, 1.8), shape), band);
  const collar = put(trunk, new THREE.TorusGeometry(7.6, 2.4, 12, 36).rotateX(Math.PI / 2), jacket, 0, 51.4, -0.4);
  collar.rotation.x = 0.22;
  trunk.updateMatrix();

  // the arms: shoulders → elbows (down and out) → the gloved hands closed on the grips
  const mid = V(), end = V();
  for (const [k, s] of [[0, -1], [1, 1]]) {
    const S = V(s * 17.2, 45.6, 0.8).applyMatrix4(trunk.matrix);
    ball(trunk, jacket, V(s * 16.4, 45, 0.8), 6.4, 6.8, 6.6);
    const g = grips[k];
    const W = g.clone().add(V(-s * 0.5, 2.2, 5.2));
    bend(S, W, 31, 27, V(s * 0.6, -1, 0.3), mid, end);
    const E = mid.clone(), Wr = end.clone();
    const back = E.clone().sub(Wr).normalize();
    const cuff = Wr.clone().addScaledVector(back, 3.4);
    limb(rider, jacket, S, E, 5.6, 4.8, { folds: 0.03, bulge: 0.04 });
    ball(rider, jacket, E, 4.8);
    limb(rider, jacket, E, cuff, 4.7, 4.2, { folds: 0.03 });
    limb(rider, glove, cuff.clone().addScaledVector(back, 2), g.clone().add(V(0, 1.4, 1.5)), 2.6, 2.4);
    const fist = ball(rider, glove, g.clone().add(V(0, 0.9, 0.4)), 5.0, 3.9, 4.3);
    fist.rotation.y = s * 0.5;
    ball(rider, glove, g.clone().add(V(-s * 2.6, 2.6, 2.2)), 1.5, 1.4, 2.6); // the thumb over the grip
  }

  // the neck, the head (no drawn eyes), ears, the helmet with its vents, the strap
  const nb = V(0, 51, -1.5).applyMatrix4(trunk.matrix);
  const hc = nb.clone().add(V(0, 15.5, -6.5));
  limb(rider, skin, nb, hc.clone().add(V(0, -5, 1.5)), 5.4, 5.0);
  const head = new THREE.Group();
  head.position.copy(hc);
  head.rotation.x = 0.14; // looking up at the light
  rider.add(head);
  const W2 = 7.6, H2 = 11.2, D2 = 10;
  put(head, warp(new THREE.SphereGeometry(1, 44, 30), (v, n) => headShape(v, n, W2, H2, D2)), skin);
  for (const s of [-1, 1]) {
    const ear = ball(head, skin, V(s * W2 * 0.97, -0.9, 0.9), 1.1, 3.0, 1.9, 14);
    ear.rotation.y = s * 0.3;
  }
  const shell = new THREE.Group();
  shell.position.set(0, 3.2, 1.2);
  shell.rotation.x = -0.12;
  head.add(shell);
  put(shell, warp(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, 1.72), (v, n) => {
    const back = clamp01(n.z);
    v.set(n.x * 10.6 * (1 - 0.12 * back * back), n.y * 9.6, n.z * (n.z > 0 ? 14.2 : 12.4));
    v.y -= 1.6 * back * back * clamp01(1 - n.y * 2);
  }), helmet);
  // its dark lower edge (the shell's rim), and five long vents over the top: a helmet, never a head of hair
  put(shell, warp(new THREE.SphereGeometry(1, 48, 3, 0, Math.PI * 2, 1.5, 0.24), (v, n) => {
    const back = clamp01(n.z);
    v.set(n.x * 10.9 * (1 - 0.12 * back * back), n.y * 9.9, n.z * (n.z > 0 ? 14.5 : 12.7));
    v.y -= 1.6 * back * back * clamp01(1 - n.y * 2);
  }), vent).material = vent;
  for (const x of [-6.6, -3.3, 0, 3.3, 6.6]) {
    const top = 9.6 * Math.sqrt(Math.max(0, 1 - (x / 10.6) ** 2));
    const vnt = put(shell, box(2.3, 1.6, 12 - Math.abs(x) * 0.5, 0.5), vent, x, top - 0.45, 1.0);
    vnt.rotation.x = 0.1;
    vnt.rotation.z = -x * 0.07;
  }
  for (const s of [-1, 1]) {
    const strap = rod(head, vent, V(s * 7.9, -1.5, 1.5), V(s * 5.6, -10.5, -2.5), 0.35, 0.35, 6);
    strap.castShadow = false;
  }

  // the legs: built once, laid every frame by the pedals (no allocation)
  const legs = [];
  for (const s of [1, -1]) {
    const thigh = put(rider, limbGeo(7.6, 5.6, LEG.thigh, { bulge: 0.05, folds: 0.025, at: 0.25 }), trousers);
    const knee = ball(rider, trousers, V(), 5.6);
    const shin = put(rider, limbGeo(5.2, 4.8, LEG.shin + 1.5, { folds: 0.02 }), trousers);
    const foot = new THREE.Group();
    rider.add(foot);
    put(foot, shoeGeo(27, 10, 8.6, 6, 8), shoe);
    put(foot, shoeGeo(27.7, 10.7, 2.4, 6.35, 8.15), sole);
    legs.push({ s, hip: V(s * 9, HIP.y, HIP.z + 1), thigh, knee, shin, foot, kneeP: V(), ankle: V(), target: V() });
  }

  const meshes = [];
  rider.traverse((o) => o.isMesh && meshes.push(o));
  return { rider, trunk, head, legs, mats, meshes };
}

/* ═══════════════════════════════ ALL TOGETHER ═══════════════════════════════ */
export function buildVehicules() {
  const group = new THREE.Group();
  group.name = "vehicules";
  const env = nightEnv();
  const you = wrapCar(group, { shadows: false });
  const other = wrapCar(group, { paint: 0x464b51, shadows: true, power: 0.6 * BEAM.intensity }); // it stops close behind the bike: dimmer

  // the bike and its rider; the contact shadows stay level on the road (a group that only follows the bike)
  const B = buildBike(env);
  const bikeRoot = new THREE.Group();
  bikeRoot.add(B.bike);
  group.add(bikeRoot);
  const ground = new THREE.Group();
  group.add(ground);
  for (const [z, w, l, a] of [[0, 7, 22, 0.55], [BIKE.wheelbase, 7, 22, 0.55], [BIKE.wheelbase / 2, 34, 150, 0.32]]) {
    const c = makeContact({ amount: a });
    c.scale.set(w, l, 1);
    c.position.set(0, 0.35, z);
    ground.add(c);
  }
  const footShadow = makeContact({ amount: 0 });
  footShadow.scale.set(14, 26, 1);
  ground.add(footShadow);
  const Rd = buildRider(B.bike, B.grips);

  // the glass twins: the people's (ghost) and the bike paint's (xray); metal parts stay solid
  const riderGlass = personGlass();
  glassTwins(Rd.meshes, riderGlass, 10);
  const bikeGlass = glass(INK, { base: 0, rim: 0.3, power: 2.2, edge: 0.5, spec: 0.3, through: 0.15 });
  glassTwins(B.paintMeshes, bikeGlass, 14);

  const A = {
    nose: you.car.A.nose, grille: you.car.A.grille, hubFR: you.car.A.hubFR, hubFL: you.car.A.hubFL,
    floor: you.A.floor, roof: you.car.A.roof, head: you.car.A.head, lampR: you.A.lampR,
    nose2: other.car.A.nose, floor2: other.A.floor,
    bike: anchor(B.bike, 0, R + 30, BIKE.wheelbase / 2), hubF: anchor(B.wheels[0].w, 0, 0, 0), rims: anchor(B.bike, 0, 4, 0),
    rider: anchor(Rd.trunk, 0, 32, -9), riderHead: anchor(Rd.head, 0, 0, 0),
  };

  const legPole = V();
  return {
    group, A,
    update(S, time, px) {
      const xray = clamp01(S.xray), metal = clamp01(S.metal), ghost = clamp01(S.ghost);
      you.update(S.car, S.drive, S.brake, xray, metal, ghost, time, px);
      other.update(S.car2, S.drive2, 0, xray, metal, ghost, time, px);

      /* the bike */
      const on = S.bike > 0.02;
      bikeRoot.visible = on;
      ground.visible = on;
      riderGlass.uniforms.uAmount.value = on ? ghost : 0;
      bikeGlass.uniforms.uAmount.value = on ? xray : 0;
      if (!on) return;
      const z = 100 * S.ride;
      const f = smooth(0, 1, clamp01(S.foot));
      const tilt = TILT * f;
      bikeRoot.position.set(BIKE.x, 0, z);
      B.bike.rotation.z = -tilt;
      ground.position.set(BIKE.x, 0, z);
      // the wheels turn by the distance; the cranks only while pedalling (the last metre is a coast)
      const spin = (100 * S.ride) / R;
      for (const w of B.wheels) w.spin.rotation.x = spin;
      const coast = BIKE.stop + 1;
      const beta = CRANK0 + (100 * (Math.max(S.ride, coast) - coast)) / (R * GEAR);
      B.cranks.rotation.x = beta;
      for (const p of B.pedals) p.rotation.x = -beta;
      // the legs: each ankle over its pedal; the right one leaves it for the road as `foot` comes
      const cb = Math.cos(beta), sb = Math.sin(beta);
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      for (const L of Rd.legs) {
        const s = L.s;
        // the pedal spindle (the cranks' frame turned by beta), the ankle above and behind it
        const py = BB.y - s * CRANK * cb, pz = BB.z - s * CRANK * sb;
        L.target.set(s * (CX_PEDAL + 1), py + 8.5, pz + 8.5);
        let pitch = 0;
        if (s > 0 && f > 0) {
          // the toe on the road beside the bike (in the crossroads' frame), brought into the leaning bike's frame
          const gx = 29, gy = 12.5, gz = 74;
          const lx = gx * ct - gy * st, ly = gx * st + gy * ct;
          const arc = Math.sin(Math.PI * f) * 7;
          L.target.set(mix(L.target.x, lx, f) + arc * 0.6, mix(L.target.y, ly, f) + arc, mix(L.target.z, gz, f));
          pitch = -0.42 * f;
        }
        legPole.set(s * 0.18, 0.25, -1);
        bend(L.hip, L.target, LEG.thigh, LEG.shin, legPole, L.kneeP, L.ankle);
        lay(L.thigh, L.hip, L.kneeP);
        L.knee.position.copy(L.kneeP);
        lay(L.shin, L.kneeP, L.ankle);
        L.foot.position.copy(L.ankle);
        L.foot.rotation.set(pitch, s * 0.06 * (1 + 2 * f * (s > 0 ? 1 : 0)), s > 0 ? -tilt * 0.8 * f : 0);
      }
      footShadow.material.uniforms.uAmount.value = 0.5 * f;
      footShadow.position.set(29 - 2, 0.4, 74 - 8);
      // xray: the bike's paint to glass; ghost: the rider to glass; metal: the few metal parts lit veille
      fade(B.paintMats, 1 - xray);
      fade(Rd.mats, 1 - ghost);
      for (const m of B.metalMats) m.emissiveIntensity = (m === B.spokeMat ? 0.6 : 1.2) * metal;
      B.lampG.visible = xray < 0.5;
    },
  };
}
const CX_PEDAL = 6.6 + 5.5 + 2.5; // where the foot stands across the pedal (x)
