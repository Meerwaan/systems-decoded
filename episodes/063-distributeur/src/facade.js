// DOSSIER 063 — Distributeur : THE CASH MACHINE in the wall — its FAÇADE (solid) that bursts, and its SAFE (X-ray)
// with the four cassette slots.
// Brief: docs/063-decors.md § facade.js. Journal: docs/journal/063-facade.md. plan.js coordinates (world frame).
//
//   buildFacade() → { group, A, update(p, time, px) }
//   group   world coordinates (no transform of its own)
//   A       anchors (Object3D): fascia (its centre, on its face) · screen · cash (the notes' slot) · hood · safe (the
//           safe's centre) · slot0 … slot3 (each cassette's CENTRE in the safe: world.js parents the cassettes there) ·
//           blast (where the flash lives, just behind the fascia)
//   p = { shell, burst, flash, vault }
//     shell   the X-ray of the machine's head (the dispenser over the safe, its rollers and belts) (0–1)
//     burst   the façade: 0 whole · 0 → 0.08 it CRACKS (its seams open, the flash shows through them) · 0.08 it goes:
//             12 plates of sheet steel (folded lips), the hood, 12 keys and the screen's glass fly toward +z in a fan,
//             tumbling (ballistic, in seconds: s = (burst − 0.08) × 2) · ≈ 0.5 everything down on the pavement, sliding,
//             laid flat · 1 at rest, the frame bent, a black hole onto the inside. No memory: the acts replay 0 → 1
//     flash   the blast's light: a heart behind the fascia (core + long signal tail) that shows through the seams, then
//             through the hole; two signal point lights (in the cavity; at the hole once the plates are gone) light the
//             fragments from behind and the pavement; sparks thrown with the plates. Never a veil (0–1)
//     vault   the safe seen through: 0 hidden (and the slots with it) · 1 X-ray, the cassettes solid inside
//
// Three greys on the machine (frame/hood dark, plates mid, keys/bezel/lips light), metal ≤ 0.5, ink edges. Generic:
// no logo, no text, no digit. The attack exists by its result only: nothing here says what caused it.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { solid, glass, asShell, lineMat, edgesOf, box, cyl, plate, fatLine } from "@kit/build3d.js";
import { FASCIA, SAFE, SLOTS } from "./plan.js";

const INK = new THREE.Color(BRAND.ink);
const SIGNAL = new THREE.Color(BRAND.signal);
const HOT = new THREE.Color(1, 0.42, 0.16);
const RES = new THREE.Vector2(BRAND.W, BRAND.H);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const at = (parent, x, y, z) => {
  const o = new THREE.Object3D();
  o.position.set(x, y, z);
  parent.add(o);
  return o;
};

/* ───────────────────────────── the machine's greys ───────────────────────────── */
const DARK = 0x3a4047; //  the frame, the hood (the heavy sheet)
const MID = 0x848c96; //   the plates of the front
const LIGHT = 0xb4bac1; // keys, bezel, lips, the slot's shutter
const tole = (c, o = {}) => solid(c, { rough: 0.5, metal: 0.35, ...o });
/** A mesh with its ink edges (fine, light on dark). */
function piece(geo, mat, { edge = 0.6, width = 1.8 } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  if (edge > 0) m.add(edgesOf(geo, { color: BRAND.ink, width, opacity: edge }));
  return m;
}

/* ───────────────────────────── a light that has a place (L06 terrain.js → makeGlow) ───────────────────────────── */
const QUAD = new THREE.PlaneGeometry(1, 1);
function makeGlow({ core = [1, 0.86, 0.72], tail = SIGNAL, size = 100, minPx = 12, k = 1.6 } = {}) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uCore: { value: new THREE.Color(...core).multiplyScalar(k) }, uTail: { value: new THREE.Color(tail).multiplyScalar(k * 0.7) },
      uSize: { value: size }, uMinPx: { value: minPx }, uPx: { value: 1500 }, uAmount: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uSize, uMinPx, uPx; varying vec2 vQ;
      void main() {
        vQ = position.xy * 2.0;
        vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float s = max(uSize, uMinPx * max(-mv.z, 1.0) / max(uPx, 1.0));
        mv.xy += position.xy * s;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uCore, uTail; uniform float uAmount; varying vec2 vQ;
      void main() {
        if (uAmount < 0.003) discard;
        float r2 = clamp(dot(vQ, vQ), 0.0, 1.0);
        float r = sqrt(r2);
        vec3 c = uCore * exp(-r2 * 70.0) + uTail * (0.55 * exp(-r * 6.5) + 0.12 * exp(-r * 2.2)) * (1.0 - r2);
        gl_FragColor = vec4(c * uAmount, 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const mesh = new THREE.Mesh(QUAD, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 8;
  return { mesh, u: mat.uniforms };
}

/* ───────────────────────────── the blast's sparks (015 rafale.js → makeSparks, one burst instead of a loop) ───────────────────────────── */
// Each spark leaves the hole at its own delay after the launch (uS: seconds since the plates went), flies, falls,
// dies; streaks drawn along their way, never under 2 px. Nothing loops: the burst replays when `burst` does.
function makeSparks(count, seed) {
  const rand = rng(seed);
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const dir = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 4); // speed (cm/s), half-length (cm), delay (s), width (cm)
  const d = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    d.set((rand() - 0.5) * 1.6, (rand() - 0.3) * 0.9, 0.5 + rand()).normalize();
    dir.set([d.x, d.y, d.z], i * 3);
    seeds.set([260 + rand() * 520, 3 + rand() * 7, rand() * 0.35, 0.5 + rand() * 0.8], i * 4);
  }
  geo.setAttribute("aDir", new THREE.InstancedBufferAttribute(dir, 3));
  geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 4));
  geo.instanceCount = count;
  const uniforms = { uAt: { value: new THREE.Vector3() }, uS: { value: -1 }, uAmount: { value: 0 }, uScale: { value: 2200 }, uRes: { value: RES }, uColor: { value: HOT.clone().multiplyScalar(2.2) } };
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      fog: false,
      vertexShader: /* glsl */ `
        uniform float uS, uScale; uniform vec2 uRes; uniform vec3 uAt; attribute vec3 aDir; attribute vec4 aSeed; varying vec2 vQ; varying float vA;
        void main() {
          float t = uS - aSeed.z;
          float life = clamp(t / 0.9, 0.0, 1.0);
          vQ = position.xy;
          vA = (t > 0.0 ? 1.0 : 0.0) * pow(1.0 - life, 1.6) * smoothstep(0.0, 0.04, t);
          if (vA < 0.002) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          float tt = 0.9 * (1.0 - exp(-t * 2.2)) / 2.2 * 2.2; // slows in the air
          vec3 v = aDir * aSeed.x;
          vec3 c = uAt + v * tt + vec3(0.0, -260.0 * t * t, 0.0);
          c.y = max(1.0, c.y);
          vec3 way = normalize(v * exp(-t * 2.2) + vec3(0.0, -520.0 * t, 0.0) + vec3(0.0, 0.0, 1e-3));
          float h = aSeed.y * mix(1.0, 0.4, life);
          vec4 a = projectionMatrix * modelViewMatrix * vec4(c - way * h, 1.0);
          vec4 b = projectionMatrix * modelViewMatrix * vec4(c + way * h, 1.0);
          if (a.w < 1.0 || b.w < 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          vec2 run = (b.xy / b.w - a.xy / a.w) * uRes;
          float len = length(run);
          run = len > 1e-4 ? run / len : vec2(1.0, 0.0);
          vec4 p = position.x < 0.0 ? a : b;
          float wide = max(2.0, aSeed.w * uScale / p.w);
          p.xy += vec2(-run.y, run.x) * position.y * (wide / uRes) * p.w;
          gl_Position = p;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uAmount; varying vec2 vQ; varying float vA;
        void main() {
          if (uAmount < 0.003) discard;
          float a = (1.0 - vQ.y * vQ.y) * pow(clamp(1.0 - abs(vQ.x), 0.0, 1.0), 1.3);
          gl_FragColor = vec4(uColor * a * vA * uAmount, 1.0);
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 7;
  return { mesh, uniforms };
}

/* ───────────────────────────── the safe's glass: what the lens comes close to fades (station.js → uNear) ───────────────────────────── */
// Aimed at the hero slot (VIEW.slot, VIEW.climax) the lens sits just above the safe's top wall, which it sees edge-on,
// huge: its glass lit a milky band over the top of the frame. A per-fragment fade can't tell it from VIEW.vault (same
// fragment distances), so the whole shell fades with the LENS's distance to the box: gone under `near` cm, whole at
// near + 50 (VIEW.vault and SAFE0–2 sit ≥ 150 cm off: untouched). The ink edges and rails stay and draw the safe in close.
// Discarded, not dimmed, so the shell's depth hold masks nothing. Patched BEFORE asShell (its hold and veil clone it).
// The lens is taken into the mesh's own frame (the site may be moved): `half` is the box's half size, centred on it.
function nearFade(mat, half, near = 95) {
  mat.uniforms.uNear = { value: near };
  mat.uniforms.uSafeH = { value: new THREE.Vector3(...half) };
  mat.vertexShader = mat.vertexShader
    .replace("varying vec3 vN;", "varying vec3 vN; varying vec3 vCamL;")
    .replace("void main() {", "void main() {\n        vCamL = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;");
  mat.fragmentShader = mat.fragmentShader
    .replace("varying vec3 vN;", "uniform float uNear; uniform vec3 uSafeH; varying vec3 vN; varying vec3 vCamL;")
    .replace("if (uAmount < 0.003) discard;", "if (uAmount < 0.003) discard;\n        float nearK = smoothstep(uNear, uNear + 50.0, length(max(abs(vCamL) - uSafeH, 0.0)));\n        if (nearK < 0.01) discard;")
    .replace("gl_FragColor = vec4(uColor * light", "gl_FragColor = vec4(uColor * light * nearK");
  return mat;
}

/* ───────────────────────────── the flight of one fragment ───────────────────────────── */
const G = 981; // cm/s²: true gravity — the film's slow motion is the acts' business (burst's speed), not the physics'
const SPIN = 0.12; //  seconds over which a fragment's spin builds up
const spun = (s) => (s * s) / (s + SPIN); // the angle turned after s seconds, per unit of spin
const LAUNCH = 0.08; // burst at which the plates leave
const SECS = 2; //       seconds of flight per unit of burst
/** A flyer: its object, where it sits, how it cracks, how it leaves, where it lands. All numbers, no allocation later. */
function flyer(obj, { home, rot = [0, 0, 0], crack, v, w, rest = 1.2, slide = 0.25 }) {
  obj.position.set(...home);
  obj.rotation.set(...rot);
  // when does it touch the pavement? y(t) = y0 + vy t − G t²/2 = rest
  const y0 = home[1] + crack[1];
  const T = (v[1] + Math.sqrt(v[1] * v[1] + 2 * G * Math.max(0, y0 - rest))) / G;
  const aT = spun(T);
  const rT = [rot[0] + w[0] * aT, rot[1] + w[1] * aT, rot[2] + w[2] * aT];
  // lying flat: x on (π/2 + kπ), y on kπ, z free (Euler XYZ: the plate's normal ends vertical)
  const flatX = Math.PI / 2 + Math.round((rT[0] - Math.PI / 2) / Math.PI) * Math.PI;
  const flatY = Math.round(rT[1] / Math.PI) * Math.PI;
  return { obj, home, rot, crack, v, w, rest, slide, T, rT, flat: [flatX, flatY, rT[2]] };
}
function fly(f, b) {
  const k = smooth(0, LAUNCH, b);
  const o = f.obj;
  if (b <= LAUNCH) {
    o.position.set(f.home[0] + f.crack[0] * k, f.home[1] + f.crack[1] * k, f.home[2] + f.crack[2] * k);
    o.rotation.set(f.rot[0] + 0.03 * k * f.w[0], f.rot[1] + 0.03 * k * f.w[1], f.rot[2] + 0.02 * k * f.w[2]);
    return;
  }
  const s = (b - LAUNCH) * SECS;
  const x0 = f.home[0] + f.crack[0];
  const y0 = f.home[1] + f.crack[1];
  const z0 = f.home[2] + f.crack[2];
  if (s < f.T) {
    // the spin builds up over the first tenth of a second: on the first frames the plates still show the machine
    const a = spun(s);
    o.position.set(x0 + f.v[0] * s, y0 + f.v[1] * s - 0.5 * G * s * s, z0 + f.v[2] * s);
    o.rotation.set(f.rot[0] + f.w[0] * a, f.rot[1] + f.w[1] * a, f.rot[2] + f.w[2] * a);
    return;
  }
  // down: it slides on (a quarter of its speed, braking) and lays itself flat
  const u = s - f.T;
  const g = f.slide * (1 - Math.exp(-u * 5)) / 5;
  o.position.set(x0 + f.v[0] * (f.T + g), f.rest, z0 + f.v[2] * (f.T + g));
  const e = smooth(0, 0.3, u);
  o.rotation.set(f.rT[0] + (f.flat[0] - f.rT[0]) * e, f.rT[1] + (f.flat[1] - f.rT[1]) * e, f.rT[2] + f.w[2] * 0.05 * (1 - Math.exp(-u * 6)));
}

export function buildFacade() {
  const group = new THREE.Group();
  const rand = rng(63);
  const { w: FW, y0: FY0, y1: FY1, depth: FD } = FASCIA;
  const BLAST = [0, FASCIA.cashY + 6, -6];

  /* ── the frame: four bars of heavy sheet (the bars bend at the burst) ── */
  const frameM = tole(DARK);
  const BAR = 6; // the frame's width on the face
  const frame = {};
  const bar = (name, w, h, pivot, off) => {
    const g = new THREE.Group();
    g.position.set(...pivot);
    const m = piece(box(w, h, FD, 0.6), frameM, { edge: 0.55 });
    m.position.set(...off);
    g.add(m);
    group.add(g);
    frame[name] = g;
  };
  // pivots on the wall (z 0): the top bar hinges on its bottom-back edge, the sides on their foot
  bar("top", FW, BAR, [0, FY1 - BAR, 0], [0, BAR / 2, FD / 2]);
  bar("bottom", FW, BAR, [0, FY0, 0], [0, BAR / 2, FD / 2]);
  bar("left", BAR, FY1 - FY0 - 2 * BAR, [-FW / 2 + BAR / 2, FY0 + BAR, 0], [0, (FY1 - FY0 - 2 * BAR) / 2, FD / 2]);
  bar("right", BAR, FY1 - FY0 - 2 * BAR, [FW / 2 - BAR / 2, FY0 + BAR, 0], [0, (FY1 - FY0 - 2 * BAR) / 2, FD / 2]);

  /* ── the cavity behind the front: a dark box lining, open toward +z and toward the safe ── */
  const IX0 = -FW / 2 + BAR;
  const IX1 = FW / 2 - BAR;
  const IY0 = FY0 + BAR;
  const IY1 = FY1 - BAR;
  const cavM = solid(0x0b0d0f, { rough: 0.9, double: true });
  const cav = new THREE.Group();
  const cw = IX1 - IX0;
  const ch = IY1 - IY0;
  const CZ0 = -SAFE.wall; // the lining runs from the plates back into the wall's hole
  const cd = FD - 3 - CZ0;
  for (const [w, h, d, x, y] of [
    [cw, 1, cd, 0, IY0],
    [cw, 1, cd, 0, IY1],
    [1, ch, cd, IX0, (IY0 + IY1) / 2],
    [1, ch, cd, IX1, (IY0 + IY1) / 2],
  ]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cavM);
    m.position.set(x, y, CZ0 + cd / 2);
    m.receiveShadow = true;
    cav.add(m);
  }
  group.add(cav);

  /* ── the front: 12 plates, a 3 × 4 grid with shifted corners and toothed seams (an exact tiling) ── */
  const T = 2.4; // plate thickness
  const COLS = 3;
  const ROWS = 4;
  const xs = [IX0, -10, 11, IX1];
  const ys = [IY0, 92, 122, 141, IY1]; // seams between the cash slot / keypad / card slot / screen
  const Vx = [];
  for (let i = 0; i <= COLS; i++) {
    Vx.push([]);
    for (let j = 0; j <= ROWS; j++) {
      const inner = i > 0 && i < COLS && j > 0 && j < ROWS;
      const jx = i > 0 && i < COLS ? (rand() - 0.5) * 7 : 0;
      const jy = j > 0 && j < ROWS ? (rand() - 0.5) * 5 : 0;
      Vx[i].push([xs[i] + (inner || (i > 0 && i < COLS) ? jx : 0), ys[j] + jy]);
    }
  }
  const tooth = (a, b, onBorder) => {
    // a seam's middle point, pushed sideways: a torn edge, not a cut
    if (onBorder) return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const nx = -(b[1] - a[1]);
    const ny = b[0] - a[0];
    const l = Math.hypot(nx, ny) || 1;
    const o = (rand() - 0.5) * 6;
    return [(a[0] + b[0]) / 2 + (nx / l) * o, (a[1] + b[1]) / 2 + (ny / l) * o];
  };
  const H = []; // horizontal seams: H[i][j] between V[i][j] and V[i+1][j]
  const E = []; // vertical seams: E[i][j] between V[i][j] and V[i][j+1]
  for (let i = 0; i <= COLS; i++) {
    H.push([]);
    E.push([]);
    for (let j = 0; j <= ROWS; j++) {
      if (i < COLS) H[i].push(tooth(Vx[i][j], Vx[i + 1][j], j === 0 || j === ROWS));
      if (j < ROWS) E[i].push(tooth(Vx[i][j], Vx[i][j + 1], i === 0 || i === COLS));
    }
  }
  const plateM = tole(MID);
  const lightM = tole(LIGHT, { rough: 0.42 });
  const slotM = solid(0x07090a, { rough: 0.8 });
  const flyers = [];
  const cx0 = BLAST[0];
  const cy0 = BLAST[1];
  for (let i = 0; i < COLS; i++) {
    for (let j = 0; j < ROWS; j++) {
      const poly = [Vx[i][j], H[i][j], Vx[i + 1][j], E[i + 1][j], Vx[i + 1][j + 1], H[i][j + 1], Vx[i][j + 1], E[i][j]];
      let cx = 0;
      let cy = 0;
      for (const p of poly) {
        cx += p[0] / poly.length;
        cy += p[1] / poly.length;
      }
      const g = new THREE.Group();
      const geo = plate(poly.map(([x, y]) => [x - cx, y - cy]), T, { bevel: 0.35 });
      g.add(piece(geo, plateM, { edge: 0.5 }));
      // the folded lip: the plate's bottom edge bent back into the machine (sheet steel, not a tile)
      const [a, b] = [Vx[i][j], Vx[i + 1][j]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const lip = piece(box(len - 1, 0.9, 4.5, 0.2), plateM, { edge: 0.4 });
      lip.position.set((a[0] + b[0]) / 2 - cx, (a[1] + b[1]) / 2 - cy + 0.45, -2.25);
      lip.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
      g.add(lip);
      // the furniture each plate carries (in the plate's frame: its front face is z = T)
      const local = (x, y, z) => [x - cx, y - cy, z];
      if (j === 0 && i === 1) {
        // the cash slot: a dark mouth, its light lip, its shutter
        const mouth = new THREE.Mesh(new THREE.BoxGeometry(30, 3.2, 0.6), slotM);
        mouth.position.set(...local(0, FASCIA.cashY - 6, T + 0.1));
        const lipS = piece(box(36, 6.5, 2.2, 0.5), lightM, { edge: 0.45 });
        lipS.position.set(...local(0, FASCIA.cashY - 6, T + 1));
        lipS.scale.set(1, 1, 1);
        const shutter = piece(box(30, 3, 0.6, 0.15), tole(0x3b4148), { edge: 0.35 });
        shutter.position.set(...local(0, FASCIA.cashY - 5.2, T + 1.6));
        g.add(lipS, mouth, shutter);
      }
      if (j === 1 && i === 1) {
        // the keypad's tray (the keys fly on their own)
        const tray = piece(box(22, 17, 1.6, 0.5), tole(0x434a52), { edge: 0.45 });
        tray.position.set(...local(0, FASCIA.keypadY - 2, T + 0.6));
        g.add(tray);
      }
      if (j === 2 && i === 2) {
        // the card slot: a light bezel, a dark slit
        const bez = piece(box(13, 6, 3, 0.6), lightM, { edge: 0.45 });
        bez.position.set(...local(17, FASCIA.cardY + 4, T + 1.3));
        const slit = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.9, 0.4), slotM);
        slit.position.set(...local(17, FASCIA.cardY + 4, T + 2.9));
        g.add(bez, slit);
      }
      if (j === 3) {
        // the screen's bezel, split over the three top plates (each keeps its share of the light frame)
        const bx0 = Math.max(-19, Vx[i][j][0]);
        const bx1 = Math.min(19, Vx[i + 1][j][0]);
        if (bx1 > bx0) {
          const bz = piece(box(bx1 - bx0, 29, 1.4, 0.4), lightM, { edge: 0.4 });
          bz.position.set(...local((bx0 + bx1) / 2, FASCIA.screenY + 4, T + 0.5));
          g.add(bz);
        }
      }
      group.add(g);
      // the fan: away from the blast, mostly toward the lens (+z), a little up; the heavy ones slower
      const dx = cx - cx0;
      const dy = cy - cy0;
      const r = Math.hypot(dx, dy) || 1;
      const sp = 190 + rand() * 130;
      const v = [(dx / r) * sp * 0.5, (dy / r) * sp * 0.3 + 80 + rand() * 70, sp];
      const spin = 1.4 + rand() * 1.8;
      flyers.push(flyer(g, {
        home: [cx, cy, FD - T],
        crack: [(dx / r) * 0.9, (dy / r) * 0.7, 1.3 + rand() * 0.8],
        v,
        w: [-(dy / r) * spin - 0.9, (dx / r) * spin, (rand() - 0.5) * 2.4],
        rest: 2.2,
        slide: 0.3,
      }));
    }
  }

  /* ── the screen: dark glass, a very low ink glow; it bursts into light shards ── */
  const SW = 30;
  const SH = 22;
  const screenM = solid(0x0d1215, { rough: 0.25, metal: 0.1, env: 0.6 });
  screenM.emissive = INK.clone().multiplyScalar(0.035);
  const screen = new THREE.Mesh(new THREE.BoxGeometry(SW, SH, 0.5), screenM);
  screen.position.set(0, FASCIA.screenY + 4, FD + 1.4);
  group.add(screen);
  const shardM = solid(0xd6dde2, { rough: 0.12, metal: 0, env: 1.8 });
  shardM.emissive = INK.clone().multiplyScalar(0.06);
  for (let n = 0; n < 16; n++) {
    const gx = (n % 4) / 4;
    const gy = Math.floor(n / 4) / 4;
    const x = -SW / 2 + SW * (gx + 0.125) + (rand() - 0.5) * 3;
    const y = FASCIA.screenY + 4 - SH / 2 + SH * (gy + 0.125) + (rand() - 0.5) * 2;
    const s = 2.6 + rand() * 3;
    const tri = [[-s * 0.6, -s * 0.4], [s * (0.5 + rand() * 0.3), -s * 0.5 * rand()], [s * 0.2 * (rand() - 0.5), s * (0.5 + rand() * 0.4)]];
    const m = piece(plate(tri, 0.4, { bevel: 0.08 }), shardM, { edge: 0.5 });
    group.add(m);
    const dx = x - cx0;
    const dy = y - cy0;
    const r = Math.hypot(dx, dy) || 1;
    const sp = 300 + rand() * 220;
    flyers.push(flyer(m, {
      home: [x, y, FD + 1.5],
      rot: [0, 0, rand() * 6],
      crack: [(dx / r) * 0.4, (dy / r) * 0.3, 0.8],
      v: [(dx / r) * sp * 0.5 + (rand() - 0.5) * 120, (dy / r) * sp * 0.25 + 60 + rand() * 120, sp],
      w: [(rand() - 0.5) * 18, (rand() - 0.5) * 18, (rand() - 0.5) * 10],
      rest: 0.3,
      slide: 0.15,
    }));
  }

  /* ── the keys: twelve light caps, no digit, that fly ── */
  const keyGeo = box(4.2, 3.2, 1.6, 0.45);
  for (let n = 0; n < 12; n++) {
    const c = n % 3;
    const row = Math.floor(n / 3);
    const x = (c - 1) * 5.6;
    const y = FASCIA.keypadY + 3.6 - row * 4.2;
    const m = piece(keyGeo, lightM, { edge: 0.45 });
    group.add(m);
    const sp = 220 + rand() * 160;
    flyers.push(flyer(m, {
      home: [x, y, FD + 1.8],
      crack: [0, 0, 0.6],
      v: [x * 6 + (rand() - 0.5) * 140, 40 + rand() * 150, sp],
      w: [(rand() - 0.5) * 16, (rand() - 0.5) * 16, (rand() - 0.5) * 12],
      rest: 0.8,
      slide: 0.2,
    }));
  }

  /* ── the hood: a canopy over the front (the glare shield), torn off and thrown up ── */
  const hood = new THREE.Group();
  const HD = 24; // how far it juts out
  const HW = FW + 6;
  const hoodM = tole(DARK);
  const roof = piece(box(HW, 2, HD, 0.4), hoodM, { edge: 0.55 });
  roof.position.set(0, FASCIA.hood - 3, HD / 2);
  roof.rotation.x = 0.12;
  hood.add(roof);
  for (const sx of [-1, 1]) {
    const cheek = piece(plate([[0, 0], [HD, FASCIA.hood - 8], [0, FASCIA.hood - 3]], 1.4, { bevel: 0.25 }), hoodM, { edge: 0.5 });
    cheek.rotation.y = -Math.PI / 2;
    cheek.position.set(sx * (HW / 2 - 0.7) - 0.7, -2, 0);
    hood.add(cheek);
  }
  const hoodLip = piece(box(HW, 3, 1.2, 0.3), lightM, { edge: 0.4 });
  hoodLip.position.set(0, FASCIA.hood - 4.5, HD + 0.4);
  hood.add(hoodLip);
  group.add(hood);
  flyers.push(flyer(hood, {
    home: [0, FY1 - 1, 0],
    crack: [0, 1.4, 0.8],
    v: [-60, 330, 240],
    w: [-3.2, 0.8, 1.1],
    rest: 3,
    slide: 0.2,
  }));

  /* ── the safe: X-ray, thick walls, wider than the front; its door at the back; four rails ── */
  const sw = SAFE.x1 - SAFE.x0;
  const sh = SAFE.y1 - SAFE.y0;
  const sd = SAFE.z1 - SAFE.z0;
  const scx = (SAFE.x0 + SAFE.x1) / 2;
  const scy = (SAFE.y0 + SAFE.y1) / 2;
  const scz = (SAFE.z0 + SAFE.z1) / 2;
  const safeGlass = nearFade(glass(INK, { base: 0.004, rim: 0.3, power: 2.6, edge: 0.5, spec: 0.35, through: 0.3 }), [sw / 2, sh / 2, sd / 2]);
  const safeIn = nearFade(glass(INK, { base: 0.002, rim: 0.16, power: 2.6, edge: 0.25, through: 0 }), [sw / 2, sh / 2, sd / 2]);
  const shellOut = new THREE.Mesh(box(sw, sh, sd, 2.5), safeGlass);
  shellOut.position.set(scx, scy, scz);
  const shellIn = new THREE.Mesh(box(sw - 2 * SAFE.wall, sh - 2 * SAFE.wall, sd - 2 * SAFE.wall, 1), safeIn);
  shellIn.position.copy(shellOut.position);
  group.add(shellIn, shellOut);
  asShell(shellIn, 18);
  asShell(shellOut, 20);
  const safeLines = [];
  const safeEdge = edgesOf(box(sw, sh, sd, 2.5), { color: BRAND.ink, width: 2, opacity: 0.5 });
  safeEdge.position.copy(shellOut.position);
  group.add(safeEdge);
  safeLines.push([safeEdge.material, 0.5]);
  // the door at the back (−z): its leaf, two hinges, the handle wheel and its bolts
  const door = new THREE.Group();
  door.position.set(scx, scy, SAFE.z0 - 0.2);
  const leaf = edgesOf(new THREE.BoxGeometry(sw - 16, sh - 16, 1.5), { color: BRAND.ink, width: 2, opacity: 0.45 });
  door.add(leaf);
  safeLines.push([leaf.material, 0.45]);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(8, 1.1, 10, 40), glass(INK, { rim: 0.5, edge: 0.6 }));
  wheel.position.set(18, 0, -2);
  door.add(wheel);
  const spokes = [];
  for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI) / 3;
    spokes.push([18 + Math.cos(a) * 8, Math.sin(a) * 8, -2], [18 - Math.cos(a) * 8, -Math.sin(a) * 8, -2]);
  }
  for (let k = 0; k < 3; k++) {
    const l = fatLine([spokes[2 * k], spokes[2 * k + 1]], { width: 1.8, opacity: 0.45 });
    door.add(l);
    safeLines.push([l.material, 0.45]);
  }
  for (const hy of [-28, 28]) {
    const hinge = edgesOf(cyl(2.2, 12, 0.3, 20), { color: BRAND.ink, width: 2, opacity: 0.5 });
    hinge.position.set(-sw / 2 + 4, hy, -1);
    door.add(hinge);
    safeLines.push([hinge.material, 0.5]);
  }
  group.add(door);
  // the rails: each cassette rides on two, along z
  for (const [x, y, z] of SLOTS) {
    for (const sx of [-1, 1]) {
      const l = fatLine([[x + sx * 10.5, y - 8.4, SAFE.z0 + SAFE.wall + 2], [x + sx * 10.5, y - 8.4, SAFE.z1 - SAFE.wall - 1]], { width: 2, opacity: 0.4 });
      group.add(l);
      safeLines.push([l.material, 0.4]);
    }
    void z;
  }

  /* ── the head: the dispenser over the safe — glass, its rollers and its belts in lines ── */
  const headM = glass(INK, { base: 0.003, rim: 0.2, power: 2.8, edge: 0.35, through: 0.2 });
  const HY0 = SAFE.y1 + 1;
  const HY1 = FY1 - 6;
  const head = new THREE.Mesh(box(80, HY1 - HY0, 70, 2), headM);
  head.position.set(0, (HY0 + HY1) / 2, -30 - 35 - 2);
  group.add(head);
  asShell(head, 20);
  const headLines = [];
  for (const [ry, rz] of [[HY0 + 10, -88], [HY0 + 24, -62], [HY0 + 12, -40], [HY0 + 30, -40]]) {
    const roll = edgesOf(cyl(3.2, 64, 0.3, 28), { color: BRAND.ink, width: 1.8, opacity: 0.4 });
    roll.rotation.z = Math.PI / 2;
    roll.position.set(0, ry, rz);
    group.add(roll);
    headLines.push([roll.material, 0.4]);
  }
  // the belt path: up from the top cassette, over the rollers, forward and down to the cash slot
  for (const bx of [-12, 12]) {
    const belt = fatLine([
      [bx, SLOTS[0][1] + 9, -84], [bx, HY0 + 7, -91], [bx, HY0 + 27, -62], [bx, HY0 + 33, -40], [bx, HY0 + 9, -37], [bx, FASCIA.cashY - 4, -14], [bx, FASCIA.cashY - 6, FD - 3],
    ], { width: 2, opacity: 0.42 });
    group.add(belt);
    headLines.push([belt.material, 0.42]);
  }

  /* ── the blast: its light, two point lights, its sparks ── */
  const heart = makeGlow({ size: 60, minPx: 20, k: 1.4 });
  heart.mesh.position.set(...BLAST);
  const mouth = makeGlow({ core: [1, 0.8, 0.62], size: 150, minPx: 34, k: 1.2 });
  mouth.mesh.position.set(0, FASCIA.cashY + 14, 1);
  group.add(heart.mesh, mouth.mesh);
  const inner = new THREE.PointLight(BRAND.signal, 0, 0, 2);
  inner.position.set(BLAST[0], BLAST[1], BLAST[2] + 4);
  const out = new THREE.PointLight(BRAND.signal, 0, 0, 2);
  out.position.set(0, FASCIA.cashY + 10, FD + 26);
  group.add(inner, out);
  const sparks = makeSparks(90, 631);
  sparks.uniforms.uAt.value.set(0, FASCIA.cashY + 12, FD - 2);
  group.add(sparks.mesh);

  const A = {
    fascia: at(group, 0, (FY0 + FY1) / 2, FD),
    screen: at(group, 0, FASCIA.screenY, FD),
    cash: at(group, 0, FASCIA.cashY, FD),
    hood: at(group, 0, FY1 + FASCIA.hood / 2, FD),
    safe: at(group, scx, scy, scz),
    blast: at(group, ...BLAST),
    slot0: at(group, ...SLOTS[0]),
    slot1: at(group, ...SLOTS[1]),
    slot2: at(group, ...SLOTS[2]),
    slot3: at(group, ...SLOTS[3]),
  };
  const slots = [A.slot0, A.slot1, A.slot2, A.slot3];

  return {
    group, A,
    update(p, time, px) {
      const b = clamp01(p.burst);
      const fl = clamp01(p.flash);
      for (const f of flyers) fly(f, b);
      // the screen whole until the launch, then its shards (they sit in its place until then, hidden)
      screen.visible = b <= LAUNCH;
      for (let n = 12; n < 28; n++) flyers[n].obj.visible = b > LAUNCH;
      // the frame bends: the top bar thrown outward on its hinge, the sides splayed a little
      const bend = smooth(LAUNCH, LAUNCH + 0.1, b);
      frame.top.rotation.x = -0.55 * bend;
      frame.left.rotation.z = 0.07 * bend;
      frame.left.rotation.x = -0.12 * bend;
      frame.right.rotation.z = -0.05 * bend;
      frame.right.rotation.x = -0.09 * bend;
      frame.bottom.rotation.x = -0.15 * bend;
      // the light: through the seams while it cracks, then out of the hole, dying to a glow that stays
      const open = smooth(LAUNCH - 0.02, LAUNCH + 0.04, b);
      const crack = smooth(0.005, LAUNCH, b);
      const breath = 0.92 + 0.08 * Math.sin(time * 1.7);
      const fade = 1 - 0.55 * smooth(0.25, 0.9, b);
      heart.u.uAmount.value = fl * (0.35 + 0.65 * Math.max(crack, open)) * fade * breath;
      heart.u.uPx.value = px;
      mouth.u.uAmount.value = fl * open * 0.4 * fade * breath;
      mouth.u.uPx.value = px;
      inner.intensity = 4.5e4 * fl * fade * breath;
      out.intensity = 1.6e5 * fl * open * fade * breath;
      inner.visible = inner.intensity > 1;
      out.visible = out.intensity > 1;
      sparks.uniforms.uS.value = b > LAUNCH ? (b - LAUNCH) * SECS : -1;
      sparks.uniforms.uAmount.value = fl;
      sparks.uniforms.uScale.value = px;
      sparks.mesh.visible = b > LAUNCH && b < LAUNCH + 0.7;
      // the safe and the head, X-ray
      const v = clamp01(p.vault);
      shellOut.material.uniforms.uAmount.value = v;
      shellIn.material.uniforms.uAmount.value = v;
      wheel.material.uniforms.uAmount.value = v;
      for (const [m, o] of safeLines) m.opacity = o * v;
      for (const s of slots) s.visible = v > 0.01;
      door.visible = v > 0.01;
      const h = clamp01(p.shell) * v;
      headM.uniforms.uAmount.value = h;
      for (const [m, o] of headLines) m.opacity = o * h;
    },
  };
}
