// DOSSIER 062 — Appel au 112 : THE COUNTRYSIDE (a maquette) and THE CALL CENTRE (docs/062-decors.md › campagne.js,
// journal docs/journal/062-campagne.md).
//
//   buildCampagne() → { group, room, A, update(p, time, px) }
//     group   the countryside, in the scene's frame (the ditch at the origin). ONE ground shader draws the night map in
//             world coordinates (fields and furrows, hedges, woods, roads, the glow of the villages, the farms' yards,
//             the contour lines of the hill), and in it the antenna's zone: a vast blurred disc (signal) that, with
//             `shrink`, collapses to the small fix circle (veille) around the ditch — a circle with a floor of 14 px,
//             never a point. On it: the hill and its lattice mast (glass), three solid panels, a slow red light; the
//             villages' window lights (points of a fixed pixel size); three farms of glass, each with ONE lit window
//             (its Wi-Fi box, ink); two satellites of glass drifting high; the strokes from the phone (a climbing line
//             up to each satellite, arcs out to the farms); the message's flight (a head of light and its trail); the dot.
//     room    the call centre, its OWN frame (plan.js › ROOM): a desk, the big map screen (the same countryside, drawn
//             once on a canvas), the operator of glass seen from behind with his headset. On the map: the zone's
//             blurred disc, then the fix circle that pops on AT ONCE (opacity only: it never shrinks).
//     A       antenna (its top), sats [2], bornes [3], fix, screen (the room's map centre)
//   p = { room, high, zone, shrink, dot, sky, beamSat, beamWifi, send, cell, mapLit, ring }
// No length, distance or radius is ever drawn. Nothing is allocated in update(): it runs sixteen times per frame.
import * as THREE from "three";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { solid, glow, glass, asShell, setGlow, lineMat, edgesOf, box, cyl, placed, mergeGeometries, anchor } from "@kit/build3d.js";
import { makeFigure } from "@kit/figure.js";
import { rng } from "@kit/rng.js";
import { ANTENNA, ZONE, FIX, BORNES, SKY, VILLAGES, WOODS, LAND, TOWN, ROOM, GRASS, ROAD_X } from "./plan.js";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const frac = (x) => x - Math.floor(x);
const mix = (a, b, u) => a + (b - a) * u;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const DEG = Math.PI / 180;
const W = BRAND.W;
const H = BRAND.H;
const INK = new THREE.Color(BRAND.ink);
const SIG = new THREE.Color(BRAND.signal);
const VEI = new THREE.Color(BRAND.veille);

/* ──────────────────────────────────────────────── the layout of the maquette (scene frame, cm) */
const [AX, , AZ] = ANTENNA.at;
const HILL_R = 8000; // the hill: a gaussian of this width, ANTENNA.hill high
const GROUND_Y = -4; // under 025's road (y 0)
const hillY = (x, z) => ANTENNA.hill * Math.exp(-((x - AX) ** 2 + (z - AZ) ** 2) / (HILL_R * HILL_R));
const BASE_Y = GROUND_Y + ANTENNA.hill; // the mast's foot
const TOP_Y = BASE_Y + ANTENNA.mast; // the mast's top
// roads (segments): 025's road continued along z at x 365, lanes to the farms, roads between the villages, the track
// up the hill. The map on the room's screen draws the same list.
const ROADS = [
  [365, -450000, 365, 450000],
  [365, -30000, 95000, -20000], [95000, -20000, 250000, 30000],
  [95000, -20000, 60000, -70000], [60000, -70000, 20000, -120000], [60000, -70000, AX, AZ + 900],
  [20000, -120000, -40000, -260000], [20000, -120000, 160000, -300000],
  [365, 40000, -60000, 40000], [-60000, 40000, -160000, -20000], [-60000, 40000, -95000, 220000],
  [365, -6500, BORNES[0][0], BORNES[0][2]], [BORNES[1][0], BORNES[1][2], -15000, 40000], [365, 17000, BORNES[2][0], BORNES[2][2]],
];
const NR = ROADS.length;
// 025's ground strip as fosse.js lays it (025/route.js › roadGeometry: x ±4500, z −36000…8000, turned 180° and slid
// +ROAD_X): at a man's height the maquette leaves it alone; from above (high → 1) it covers it
const STRIP = [ROAD_X - 4500, -8000, ROAD_X + 4500, 36000];

/* ──────────────────────────────────────────────── a light that has a place
   A camera-facing glow whose radius is its world size, held between a floor and a ceiling in PIXELS (a far antenna
   light stays a light, a near dot never swells). `push` sets it behind its centre along the view. */
function spot(color, size, { min = 3, max = 600, push = 0, k = 1, over = false } = {}) {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: !over, // `over`: drawn over the ground (seen from 5 km up, 30 cm above it is the same depth)
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uK: { value: k }, uSize: { value: size }, uMin: { value: min }, uMax: { value: max }, uPush: { value: push } },
    vertexShader: /* glsl */ `
      uniform float uSize, uMin, uMax, uPush; varying vec2 vQ;
      void main() {
        vQ = position.xy;
        vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        c.z -= uPush;
        vec4 p = projectionMatrix * c;
        float w = max(abs(p.w), 1e-3);
        float r = clamp(uSize * projectionMatrix[1][1] * ${(H / 2).toFixed(1)} / w, uMin, uMax);
        p.xy += position.xy * r * vec2(${(2 / W).toFixed(7)}, ${(2 / H).toFixed(7)}) * p.w;
        gl_Position = p;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uK; varying vec2 vQ;
      void main() {
        float r = clamp(length(vQ), 0.0, 1.0);
        float g = 0.85 * exp(-r * r * 22.0) + 0.3 * pow(1.0 - r, 3.0);
        gl_FragColor = vec4(uColor * g * uK, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  return mesh;
}
const setSpot = (s, k) => { s.material.uniforms.uK.value = k; s.visible = k > 0.004; };

/** A polyline (Line2) through points. */
function poly(points, color, width, o = {}) {
  const geo = new LineGeometry();
  geo.setPositions(points.flat());
  const line = new Line2(geo, lineMat(color, width, o));
  line.computeLineDistances();
  line.frustumCulled = false;
  line.renderOrder = 7;
  return line;
}
const tint = (line, a) => { line.material.opacity = a; line.visible = a > 0.004; };

/** Segments (LineSegments2) from a flat [x,y,z, x,y,z, …] array. */
function segs(flat, color, width, o = {}) {
  const geo = new LineSegmentsGeometry();
  geo.setPositions(flat);
  if (o.colors) geo.setColors(o.colors);
  const line = new LineSegments2(geo, lineMat(color, width, { opacity: o.opacity ?? 0.6, additive: o.additive, vertexColors: !!o.colors }));
  line.frustumCulled = false;
  line.renderOrder = 3;
  return line;
}

/* ──────────────────────────────────────────────── the ground: the night map, the zone, the fix circle */
const vec4s = (rows) => rows.map((r) => new THREE.Vector4(r[0], r[1], r[2] ?? 0, r[3] ?? 0));

function groundUniforms() {
  return {
    ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
    uInk: { value: INK.clone() }, uSig: { value: SIG.clone() }, uVei: { value: VEI.clone() },
    uRoads: { value: vec4s(ROADS) },
    uWoods: { value: vec4s(WOODS.map(([x, , z, r]) => [x, z, r, 0])) },
    uVill: { value: vec4s(VILLAGES.map(([x, , z, r]) => [x, z, r, 0])) },
    uFarms: { value: vec4s(BORNES.map(([x, , z]) => [x, z, 2600, 0])) },
    uHill: { value: new THREE.Vector4(AX, AZ, HILL_R, ANTENNA.hill) },
    uZoneC: { value: new THREE.Vector2(AX, AZ) }, uZoneR: { value: ZONE.r }, uZoneK: { value: 0 }, uZoneV: { value: 0 }, uRingK: { value: 0 },
    uMinPx: { value: 20 }, uGain: { value: 1.8 }, uFogK: { value: 0.55 }, uCut: { value: 1 }, uStrip: { value: new THREE.Vector4(...STRIP) },
  };
}
function groundMat(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms,
    fog: true,
    depthWrite: true,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec3 vW; varying vec3 vN;
      #include <fog_pars_vertex>
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vW = wp.xyz;
        vN = mat3(modelMatrix) * normal;
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #define NR ${NR}
      uniform vec3 uInk, uSig, uVei;
      uniform vec4 uRoads[NR]; uniform vec4 uWoods[3]; uniform vec4 uVill[3]; uniform vec4 uFarms[3]; uniform vec4 uHill;
      uniform vec2 uZoneC; uniform float uZoneR, uZoneK, uZoneV, uRingK, uMinPx, uCut, uGain, uFogK; uniform vec4 uStrip;
      varying vec3 vW; varying vec3 vN;
      #include <fog_pars_fragment>
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float segD(vec2 p, vec4 s) {
        vec2 pa = p - s.xy; vec2 ba = s.zw - s.xy;
        float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1.0), 0.0, 1.0);
        return length(pa - ba * h);
      }
      void main() {
        vec2 p = vW.xz;
        if (uCut > 0.5 && length(cameraPosition) < 10000.0 && p.x > uStrip.x && p.x < uStrip.z && p.y > uStrip.y && p.y < uStrip.w) discard; // 025's ground is there
        float fw = max(max(fwidth(p.x), fwidth(p.y)), 1.0); // centimetres per pixel, here
        // fields: a patchwork turned a little, furrows one way or the other, fading before they get finer than 4 px
        float ca = cos(0.31), sa = sin(0.31);
        vec2 q = vec2(ca * p.x - sa * p.y, sa * p.x + ca * p.y);
        q.x += floor(q.y / 7000.0) * 2900.0; // rows offset: plots, not a chequerboard
        vec2 cell = floor(q / 7000.0); vec2 f = fract(q / 7000.0);
        float h1 = hash(cell), h2 = hash(cell + 17.3);
        float ang = (h1 < 0.5 ? 0.0 : 1.5708) + (h2 - 0.5) * 0.25;
        float per = 420.0 + 320.0 * h2;
        float fur = cos(6.2832 * dot(q, vec2(cos(ang), sin(ang))) / per);
        float vis = 1.0 - smoothstep(0.08, 0.2, fw / per);
        float tone = 0.032 + 0.016 * h2 + 0.014 * fur * vis;
        vec2 e = min(f, 1.0 - f) * 7000.0;
        tone += 0.035 * (1.0 - smoothstep(0.0, max(120.0, fw * 1.3), min(e.x, e.y))); // hedges
        // the farms' yards, the villages' glow
        for (int i = 0; i < 3; i++) {
          float df = length(p - uFarms[i].xy);
          tone += 0.05 * exp(-df * df / (uFarms[i].z * uFarms[i].z));
          float dv = length(p - uVill[i].xy) / uVill[i].z;
          tone += 0.08 * exp(-dv * dv * 2.2) + 0.025 * (1.0 - smoothstep(0.7, 1.0, dv));
        }
        // woods: a dark mass, the crowns as dots (blended away when they get small), a lit lip
        for (int i = 0; i < 3; i++) {
          vec2 d = p - uWoods[i].xy; float r = length(d); float a = atan(d.y, d.x);
          float R = uWoods[i].z * (1.0 + 0.11 * sin(a * 5.0 + float(i) * 2.1) + 0.05 * sin(a * 13.0 + float(i)));
          float soft = max(260.0, fw * 1.2);
          float inside = 1.0 - smoothstep(R - soft, R + soft, r);
          vec2 tc = floor(p / 700.0);
          vec2 tf = fract(p / 700.0) - 0.5 + (vec2(hash(tc), hash(tc + 3.1)) - 0.5) * 0.45;
          float tree = 1.0 - smoothstep(230.0, 230.0 + fw, length(tf) * 700.0);
          float tv = 1.0 - smoothstep(0.08, 0.3, fw / 700.0);
          float wood = 0.006 + mix(0.01, 0.04 * tree, tv);
          tone = mix(tone, wood, inside);
          tone += 0.07 * inside * (1.0 - smoothstep(0.0, max(400.0, fw * 1.8), R - r));
        }
        // roads: at least a pixel wide
        float dr = 1e9;
        for (int i = 0; i < NR; i++) dr = min(dr, segD(p, uRoads[i]));
        float rw = max(330.0, fw * 0.7);
        tone = mix(tone, 0.17, 0.9 * (1.0 - smoothstep(rw, rw + fw * 1.2, dr)));
        // the hill: shaded from the moon side, its contour lines
        vec3 n = normalize(vN); if (n.y < 0.0) n = -n;
        vec3 L = normalize(vec3(-0.5, 0.6, 0.4));
        tone *= (0.3 + 0.7 * max(dot(n, L), 0.0)) / (0.3 + 0.7 * L.y);
        float hy = vW.y + 4.0;
        float hw = max(fwidth(hy), 1.0);
        float c = abs(fract(hy / 320.0) - 0.5) * 320.0;
        tone += 0.05 * (1.0 - smoothstep(hw * 0.6, hw * 1.8, 160.0 - c)) * step(80.0, hy);
        // the ditch from above: a dark point, no more
        tone *= mix(0.25, 1.0, smoothstep(0.0, max(500.0, fw * 3.0), length(p)));
        vec3 col = uInk * tone * uGain;
        // the zone: a vast soft disc (signal) → the fix circle (veille), a sharp lip, never under uMinPx pixels
        float dz = length(p - uZoneC);
        float R = max(uZoneR, uMinPx * fw);
        float soft = mix(0.5, 0.04, uZoneV);
        float k = (1.0 - smoothstep(R * (1.0 - soft), R * 1.01, dz)) * uZoneK;
        vec3 zc = mix(uSig, uVei, uZoneV);
        col = mix(col, col * zc * 2.4 + zc * mix(0.09, 0.05, uZoneV), k);
        float ring = 1.0 - smoothstep(fw * 1.3, fw * 2.6, abs(dz - R));
        col += zc * 1.8 * ring * uZoneK * uRingK;
        gl_FragColor = vec4(col, 1.0);
        #ifdef USE_FOG
          // the maquette's ground holds through the night's air better than the rest: a lighter fog of its own
          float fd = fogDensity * uFogK * vFogDepth;
          gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, 1.0 - exp(-fd * fd));
        #endif
      }`,
  });
}

/* ──────────────────────────────────────────────── the antenna: a lattice mast of glass, three solid panels, a red light */
function makeAntenna() {
  const root = new THREE.Group();
  root.position.set(AX, BASE_Y, AZ);
  const Hm = ANTENNA.mast;
  const leg = (k, y) => {
    const r = mix(170, 70, y / Hm);
    const a = (k / 3) * Math.PI * 2 + (-47 + 90) * DEG;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  };
  const legs = [];
  const braces = [];
  for (let k = 0; k < 3; k++) {
    legs.push(...leg(k, 0), ...leg(k, Hm));
    const STEP = 250;
    for (let y = 0; y < Hm - 1; y += STEP) {
      const y2 = Math.min(Hm, y + STEP);
      braces.push(...leg(k, y), ...leg((k + 1) % 3, y2), ...leg((k + 1) % 3, y), ...leg(k, y2));
      if (y % 750 === 0) braces.push(...leg(k, y), ...leg((k + 1) % 3, y));
    }
  }
  const legLines = segs(legs, BRAND.ink, 2.4, { opacity: 0.85 });
  const braceLines = segs(braces, BRAND.ink, 1.8, { opacity: 0.4 });
  root.add(legLines, braceLines);
  // a lattice drawn denser than ~6 px between braces is a grey bar: the braces fade with the distance
  const mid = V(AX, BASE_Y + Hm / 2, AZ);
  const before = braceLines.onBeforeRender;
  let pxScale = 1600;
  braceLines.onBeforeRender = function (r, s, cam, g, m, gr) {
    const dist = Math.max(1, cam.position.distanceTo(mid));
    m.opacity = 0.4 * smooth(5, 12, (250 * pxScale) / dist);
    before.call(this, r, s, cam, g, m, gr);
  };
  // the panels: solid, three greys (the body, its lighter face, the mounting pipe)
  const body = solid(0x6e757c, { rough: 0.55, metal: 0.2 });
  const face = solid(0xc9cdd1, { rough: 0.45, metal: 0.1 });
  const pipe = solid(0x4a5056, { rough: 0.5, metal: 0.3 });
  const panels = new THREE.Group();
  for (let k = 0; k < ANTENNA.panels; k++) {
    const a = (k / ANTENNA.panels) * Math.PI * 2 + 47 * DEG;
    const g = new THREE.Group();
    g.rotation.y = -a + Math.PI / 2;
    const pb = new THREE.Mesh(box(64, 300, 18, 3), body);
    pb.position.set(0, Hm - 420, 118);
    const pf = new THREE.Mesh(box(58, 290, 4, 1.5), face);
    pf.position.set(0, Hm - 420, 127);
    const pp = new THREE.Mesh(cyl(5, 380, 0.5, 16), pipe);
    pp.position.set(0, Hm - 420, 98);
    const e = edgesOf(pb.geometry, { opacity: 0.6, width: 1.8 });
    e.position.copy(pb.position);
    g.add(pb, pf, pp, e);
    panels.add(g);
  }
  root.add(panels);
  // the platform under the panels, the lightning rod, the cabinet and its fence at the foot
  const ring = [];
  for (let k = 0; k < 3; k++) ring.push(...leg(k, Hm - 120).map((v, i) => (i === 1 ? v : v * 1.9)), ...leg((k + 1) % 3, Hm - 120).map((v, i) => (i === 1 ? v : v * 1.9)));
  ring.push(0, Hm, 0, 0, Hm + 160, 0);
  root.add(segs(ring, BRAND.ink, 2, { opacity: 0.7 }));
  const cab = new THREE.Mesh(box(220, 190, 130, 6), pipe);
  cab.position.set(420, 95, 160);
  const ce = edgesOf(cab.geometry, { opacity: 0.55, width: 1.8 });
  ce.position.copy(cab.position);
  root.add(cab, ce);
  const F = 700;
  const fence = [];
  for (const [x1, z1, x2, z2] of [[-F, -F, F, -F], [F, -F, F, F], [F, F, -F, F], [-F, F, -F, -F]]) {
    const y1 = hillY(AX + x1, AZ + z1) - ANTENNA.hill;
    const y2 = hillY(AX + x2, AZ + z2) - ANTENNA.hill;
    fence.push(x1, y1 + 200, z1, x2, y2 + 200, z2, x1, y1, z1, x1, y1 + 200, z1);
  }
  root.add(segs(fence, BRAND.ink, 1.8, { opacity: 0.35 }));
  // the red light: a core and a long soft trail; it breathes slowly, never blinks
  const red = glow(BRAND.signal, 2.2);
  const core = new THREE.Mesh(new THREE.SphereGeometry(16, 16, 10), red);
  core.position.y = Hm + 175;
  const halo = spot(BRAND.signal, 110, { min: 10, max: 46 });
  halo.position.y = Hm + 175;
  const wide = spot(BRAND.signal, 900, { min: 30, max: 140, push: 60 });
  wide.position.y = Hm + 175;
  root.add(core, halo, wide);
  const top = anchor(root, 0, Hm + 175, 0);
  // where the message touches the antenna: a veille flash on its top
  const flash = spot(BRAND.veille, 260, { min: 10, max: 80 });
  flash.position.y = Hm - 300;
  root.add(flash);
  return {
    root, top,
    set(cell, time, px, touch) {
      pxScale = px;
      const breath = 0.5 + 0.5 * Math.sin((time / 2.8) * Math.PI * 2);
      const k = cell * (0.55 + 0.45 * breath);
      setGlow(red, 0.3 + 2.2 * k);
      setSpot(halo, 1.5 * k);
      setSpot(wide, 0.32 * k);
      setSpot(flash, 1.6 * touch);
    },
  };
}

/* ──────────────────────────────────────────────── a satellite of glass (049's form: a body, a dish, two wings of cells) */
function makeSat(seed) {
  const root = new THREE.Group();
  const mat = glass(BRAND.ink, { base: 0, rim: 0.5, edge: 0.6, spec: 0.3, through: 0.25 });
  const edgeMat = lineMat(BRAND.ink, 1.8, { opacity: 0.75 });
  const geos = [
    box(36, 44, 36, 2),
    placed(cyl(15, 4, 0.6, 32), { pos: [0, -26, 0] }),
    placed(cyl(1.6, 14, 0.2, 12), { pos: [26, 0, 0], rotZ: Math.PI / 2 }),
    placed(cyl(1.6, 14, 0.2, 12), { pos: [-26, 0, 0], rotZ: Math.PI / 2 }),
  ];
  const wing = (s) => placed(box(80, 2, 28, 0.6), { pos: [s * 74, 0, 0], rotX: 32 * DEG });
  geos.push(wing(1), wing(-1));
  const shells = geos.map((geo) => {
    const m = new THREE.Mesh(geo, mat);
    const e = edgesOf(geo);
    e.material = edgeMat;
    m.add(e);
    root.add(m);
    return m;
  });
  asShell(shells, 22);
  // the cells on the wings: three lines across, one along
  const cells = [];
  const c = Math.cos(32 * DEG);
  const sn = Math.sin(32 * DEG);
  for (const s of [1, -1]) {
    for (let i = 1; i < 4; i++) {
      const x = s * (34 + i * 20);
      cells.push(x, 1.2 * c + 14 * sn, -14 * c + 1.2 * sn, x, 1.2 * c - 14 * sn, 14 * c + 1.2 * sn);
    }
    cells.push(s * 34, 1.2 * c, 1.2 * sn, s * 114, 1.2 * c, 1.2 * sn);
  }
  const cellLines = segs(cells, BRAND.ink, 1.8, { opacity: 0.5 });
  root.add(cellLines);
  const spark = spot(BRAND.veille, 9 * SKY.scale, { min: 4, max: 24 });
  spark.position.y = -30;
  const back = spot(BRAND.ink, 60 * SKY.scale, { min: 10, max: 160, push: 40 * SKY.scale });
  root.add(spark, back);
  root.scale.setScalar(SKY.scale);
  void seed;
  return {
    root,
    set(a, live) {
      root.visible = a > 0.004;
      mat.uniforms.uAmount.value = a;
      edgeMat.opacity = 0.75 * a;
      cellLines.material.opacity = 0.5 * a;
      setSpot(spark, a * (0.5 + 1.1 * live));
      setSpot(back, 0.12 * a);
    },
  };
}

/* ──────────────────────────────────────────────── a farm of glass and its lit window (the Wi-Fi box) */
function makeFarm(at, i) {
  const root = new THREE.Group();
  root.position.set(at[0], GROUND_Y, at[2]);
  const toPhone = Math.atan2(GRASS.at[0] - at[0], GRASS.at[2] - at[2]); // the window faces the ditch
  root.rotation.y = toPhone + (i - 1) * 0.35;
  const mat = glass(BRAND.ink, { base: 0, rim: 0.4, edge: 0.55, through: 0.2 });
  const edgeMat = lineMat(BRAND.ink, 1.8, { opacity: 0.55 });
  const gable = (w, h, d, roof) => {
    const s = new THREE.Shape();
    s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(d / 2, h); s.lineTo(0, h + roof); s.lineTo(-d / 2, h); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
    g.translate(0, 0, -w / 2);
    g.rotateY(Math.PI / 2);
    return g;
  };
  const house = gable(1100, 560, 800, 380);
  const barn = placed(gable(1800, 720, 1100, 420), { pos: [-300, 0, -1500], rotY: Math.PI / 2 });
  const meshes = [house, barn].map((geo) => {
    const m = new THREE.Mesh(geo, mat);
    const e = new LineSegments2(new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(geo, 20)), edgeMat);
    e.renderOrder = 2;
    m.add(e);
    root.add(m);
    return m;
  });
  asShell(meshes, 21);
  // the window: on the house's long wall, toward the ditch
  const win = anchor(root, 250, 330, 405);
  const lamp = spot(BRAND.ink, 90, { min: 3.5, max: 14, over: true });
  const answer = spot(BRAND.veille, 220, { min: 6, max: 34, over: true });
  win.add(lamp, answer);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(120, 110), glow(BRAND.ink, 0.9));
  pane.position.set(250, 330, 401);
  root.add(pane);
  return { root, win, lamp, answer };
}

/* ──────────────────────────────────────────────── the map on the call centre's screen (drawn once) */
const MAP = { cx: 40000, cz: -42000, half: 190000 }; // the world window the screen shows (16:9)
function drawMap(cw, ch) {
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const g = canvas.getContext("2d");
  const s = cw / 2 / MAP.half;
  const X = (x) => cw / 2 + (x - MAP.cx) * s;
  const Y = (z) => ch / 2 + (z - MAP.cz) * s;
  const ink = (a) => `rgba(233,228,216,${a})`;
  g.fillStyle = "#06090b";
  g.fillRect(0, 0, cw, ch);
  // fields: the same patchwork, faint
  g.save();
  g.translate(X(0), Y(0));
  g.rotate(-0.31);
  g.strokeStyle = ink(0.06);
  g.lineWidth = 2;
  const cell = 7000 * s;
  for (let i = -60; i <= 60; i++) {
    g.beginPath(); g.moveTo(i * cell, -4000); g.lineTo(i * cell, 4000); g.stroke();
    g.beginPath(); g.moveTo(-4000, i * cell); g.lineTo(4000, i * cell); g.stroke();
  }
  g.restore();
  // woods
  WOODS.forEach(([x, , z, r], i) => {
    g.beginPath();
    for (let k = 0; k <= 96; k++) {
      const a = (k / 96) * Math.PI * 2;
      const R = r * (1 + 0.11 * Math.sin(a * 5 + i * 2.1) + 0.05 * Math.sin(a * 13 + i)) * s;
      const px = X(x) + Math.cos(a) * R;
      const py = Y(z) + Math.sin(a) * R;
      if (k) g.lineTo(px, py); else g.moveTo(px, py);
    }
    g.fillStyle = ink(0.1);
    g.fill();
    g.strokeStyle = ink(0.32);
    g.lineWidth = 3;
    g.stroke();
  });
  // the hill: contour rings around the antenna
  g.strokeStyle = ink(0.16);
  g.lineWidth = 2;
  for (let k = 1; k <= 4; k++) { g.beginPath(); g.arc(X(AX), Y(AZ), k * 2600 * s, 0, Math.PI * 2); g.stroke(); }
  // roads
  g.strokeStyle = ink(0.6);
  g.lineCap = "round";
  ROADS.forEach(([x1, z1, x2, z2], i) => {
    g.lineWidth = i === 0 ? 7 : 5;
    g.beginPath(); g.moveTo(X(x1), Y(z1)); g.lineTo(X(x2), Y(z2)); g.stroke();
  });
  // villages: a glow, little blocks
  const R = rng(62);
  VILLAGES.forEach(([x, , z, r]) => {
    const grad = g.createRadialGradient(X(x), Y(z), 0, X(x), Y(z), r * s * 1.4);
    grad.addColorStop(0, ink(0.22));
    grad.addColorStop(1, ink(0));
    g.fillStyle = grad;
    g.beginPath(); g.arc(X(x), Y(z), r * s * 1.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = ink(0.75);
    for (let k = 0; k < 40; k++) {
      const a = R() * Math.PI * 2;
      const d = Math.sqrt(R()) * r * 0.85;
      g.fillRect(X(x + Math.cos(a) * d) - 4, Y(z + Math.sin(a) * d) - 4, 8, 8);
    }
  });
  // farms
  g.fillStyle = ink(0.85);
  for (const [x, , z] of BORNES) g.fillRect(X(x) - 6, Y(z) - 6, 12, 12);
  // the antenna: a mast mark
  g.strokeStyle = ink(0.95);
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(X(AX) - 12, Y(AZ) + 14); g.lineTo(X(AX), Y(AZ) - 22); g.lineTo(X(AX) + 12, Y(AZ) + 14); g.stroke();
  g.beginPath(); g.moveTo(X(AX) - 8, Y(AZ) + 2); g.lineTo(X(AX) + 8, Y(AZ) + 2); g.stroke();
  // a quiet frame and tiles
  g.strokeStyle = ink(0.05);
  g.lineWidth = 2;
  for (let x = 0; x < cw; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, ch); g.stroke(); }
  for (let y = 0; y < ch; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(cw, y); g.stroke(); }
  g.strokeStyle = ink(0.3);
  g.lineWidth = 3;
  g.strokeRect(12, 12, cw - 24, ch - 24);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ──────────────────────────────────────────────── the call centre */
function makeRoom() {
  const room = new THREE.Group();
  const [sx, sy, sz] = ROOM.screen;
  // the floor: a grid that fades into the dark, no slab
  const grid = [];
  const cols = [];
  const N = 6;
  const STEP = 60;
  for (let i = -N; i <= N; i++) {
    for (const [a, b] of [[[i * STEP, 0, -N * STEP], [i * STEP, 0, N * STEP]], [[-N * STEP, 0, i * STEP], [N * STEP, 0, i * STEP]]]) {
      const n = 8;
      for (let k = 0; k < n; k++) {
        const p = a.map((v, j) => mix(v, b[j], k / n));
        const q = a.map((v, j) => mix(v, b[j], (k + 1) / n));
        grid.push(p[0], 0.2, p[2] - 20, q[0], 0.2, q[2] - 20);
        for (const r of [p, q]) {
          const f = Math.max(0, 1 - Math.hypot(r[0], r[2] - 10) / (N * STEP)) ** 1.5 * 0.2;
          cols.push(f, f, f);
        }
      }
    }
  }
  room.add(segs(grid, BRAND.ink, 1.8, { colors: cols, opacity: 1, additive: true }));
  // the desk and the monitor: glass and fine edges
  const mat = glass(BRAND.ink, { base: 0, rim: 0.35, edge: 0.5, spec: 0.25, through: 0.2 });
  const edgeMat = lineMat(BRAND.ink, 1.8, { opacity: 0.55 });
  const [dx, dy, dz] = ROOM.desk;
  const deskGeos = [
    placed(box(180, 4, 80, 1), { pos: [dx, dy - 2, dz] }),
    placed(box(4, dy - 4, 72, 0.6), { pos: [dx - 86, (dy - 4) / 2, dz] }),
    placed(box(4, dy - 4, 72, 0.6), { pos: [dx + 86, (dy - 4) / 2, dz] }),
    placed(box(ROOM.sw + 6, ROOM.sh + 6, 3, 0.8), { pos: [sx, sy, sz - 1.8] }),
    placed(box(8, sy - ROOM.sh / 2 - dy, 4, 0.4), { pos: [sx, (sy - ROOM.sh / 2 + dy) / 2, sz - 4] }),
    placed(box(36, 1.5, 20, 0.4), { pos: [sx, dy + 0.8, sz - 2] }),
    placed(box(46, 1.6, 15, 0.4), { pos: [dx, dy + 0.8, dz + 22] }), // the keyboard
  ];
  const shells = deskGeos.map((geo) => {
    const m = new THREE.Mesh(geo, mat);
    const e = edgesOf(geo);
    e.material = edgeMat;
    m.add(e);
    room.add(m);
    return m;
  });
  asShell(shells, 24);
  // the screen: the map, lit by mapLit
  const tex = drawMap(2048, 1152);
  const scrMat = new THREE.MeshBasicMaterial({ map: tex, color: 0x000000, fog: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.sw, ROOM.sh), scrMat);
  screen.position.set(sx, sy, sz);
  room.add(screen);
  const spill = spot(BRAND.ink, 120, { min: 20, max: 900, push: 30 });
  spill.position.set(sx, sy, sz - 2);
  room.add(spill);
  // map overlays (in the screen's plane): the zone's blurred disc, the fix circle
  const ms = ROOM.sw / 2 / MAP.half;
  const MX = (x) => sx + (x - MAP.cx) * ms;
  const MY = (z) => sy - (z - MAP.cz) * ms;
  const discMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: SIG.clone() }, uK: { value: 0 }, uR: { value: 1 }, uLo: { value: new THREE.Vector2() }, uHi: { value: new THREE.Vector2() } },
    vertexShader: /* glsl */ `varying vec2 vQ; void main() { vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uK, uR; uniform vec2 uLo, uHi; varying vec2 vQ;
      void main() {
        if (vQ.x < uLo.x || vQ.y < uLo.y || vQ.x > uHi.x || vQ.y > uHi.y) discard; // the screen's edge
        float r = clamp(length(vQ) / uR, 0.0, 1.0);
        float g = 1.0 - smoothstep(0.45, 1.0, r);
        gl_FragColor = vec4(uColor * (0.38 * g + 0.12 * (1.0 - smoothstep(0.85, 1.0, r)) * smoothstep(0.6, 0.9, r)) * uK, 1.0);
      }`,
  });
  const zr = ZONE.r * ms;
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(2 * zr, 2 * zr), discMat);
  disc.position.set(MX(AX), MY(AZ), sz + 0.15);
  disc.renderOrder = 5;
  // the disc must not spill off the screen: its rectangle, in the disc's own coordinates
  discMat.uniforms.uR.value = zr;
  discMat.uniforms.uLo.value.set(sx - ROOM.sw / 2 + 0.6 - disc.position.x, sy - ROOM.sh / 2 + 0.6 - disc.position.y);
  discMat.uniforms.uHi.value.set(sx + ROOM.sw / 2 - 0.6 - disc.position.x, sy + ROOM.sh / 2 - 0.6 - disc.position.y);
  room.add(disc);
  const fixAt = V(MX(FIX.at[0]), MY(FIX.at[2]), sz + 0.3);
  const circle = [];
  for (let k = 0; k <= 72; k++) { const a = (k / 72) * Math.PI * 2; circle.push([fixAt.x + Math.cos(a) * 2.6, fixAt.y + Math.sin(a) * 2.6, fixAt.z]); }
  const ringLine = poly(circle, BRAND.veille, 3.4, { additive: true, hdr: 2.2 });
  const ringFill = new THREE.Mesh(new THREE.CircleGeometry(2.6, 48), glow(BRAND.veille, 0.5, { additive: true }));
  ringFill.position.copy(fixAt);
  ringFill.position.z -= 0.05;
  const ringDot = spot(BRAND.veille, 0.5, { min: 4, max: 9 });
  ringDot.position.copy(fixAt);
  const ringHalo = spot(BRAND.veille, 6, { min: 14, max: 120 });
  ringHalo.position.copy(fixAt);
  room.add(ringLine, ringFill, ringDot, ringHalo);
  // the operator, glass, seated, from behind, with his headset
  const fig = makeFigure({ shell: true, hands: "flat", glassK: 0.9, order: 18 });
  fig.ghost(true);
  const [ox, , oz] = ROOM.you;
  fig.group.position.set(ox + 22, -42, oz);
  fig.group.rotation.y = Math.PI + 8 * DEG;
  const local = new THREE.Vector3();
  for (const s of ["L", "R"]) {
    const k = s === "L" ? 1 : -1;
    fig.leg(s, local.set(k * 11, 50, 44), V(0, 0.2, 1), V(0, -0.4, 1));
  }
  fig.lean(10, 0, 0);
  fig.reach("L", V(17, dy + 46, oz - dz - 20), V(1, -1, 0), { dir: V(0, 0, 1), palm: V(0, -1, 0) });
  fig.reach("R", V(-19, dy + 46, oz - dz - 16), V(-1, -1, 0), { dir: V(0, 0, 1), palm: V(0, -1, 0) });
  room.add(fig.group);
  // the headset: an arch over the head, two cups, the mic boom
  const hs = [];
  for (let k = 0; k <= 20; k++) { const a = Math.PI * (k / 20); hs.push([Math.cos(a) * 11.6, Math.sin(a) * 11.6 + 1, 0]); }
  const arch = poly(hs, BRAND.ink, 2.6, { opacity: 0.85 });
  arch.renderOrder = 3;
  const cupMat = solid(0x5b6168, { rough: 0.5, metal: 0.2 });
  const cupL = new THREE.Mesh(cyl(4, 2.6, 0.4, 24), cupMat);
  cupL.rotation.z = Math.PI / 2;
  cupL.position.set(11.6, 0, 0);
  const cupR = cupL.clone();
  cupR.position.x = -11.6;
  const boom = poly([[11.6, -1, 1], [10, -6, 7], [5, -8, 11]], BRAND.ink, 2, { opacity: 0.8 });
  const headset = new THREE.Group();
  headset.add(arch, cupL, cupR, boom);
  fig.head.add(headset);
  return { room, scrMat, spill, discMat, ringLine, ringFill, ringDot, ringHalo, screen, glassMat: mat, edgeMat };
}

/* ──────────────────────────────────────────────── the countryside */
export function buildCampagne() {
  const group = new THREE.Group();

  // the ground: one disc, cut where 025's strip lies until the camera is high (LAND.near: the ditch's neighbourhood is
  // 025's ground at a man's height), and the hill
  const U = groundUniforms();
  const mat = groundMat(U);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(LAND.r, 192), mat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = GROUND_Y;
  const prof = [];
  for (let i = 0; i <= 48; i++) {
    const r = (i / 48) ** 1.4 * HILL_R * 3;
    prof.push(new THREE.Vector2(Math.max(r, 0.01), hillY(AX + r, AZ) + 1));
  }
  const hill = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), mat);
  hill.position.set(AX, GROUND_Y, AZ);
  group.add(ground, hill);

  // the antenna
  const antenna = makeAntenna();
  group.add(antenna.root);

  // the villages' window lights: points of a fixed pixel size, sown
  const R = rng(1062);
  const pos = [];
  const size = [];
  const kk = [];
  VILLAGES.forEach(([x, , z, r]) => {
    const streets = [R() * Math.PI, R() * Math.PI, R() * Math.PI];
    for (let i = 0; i < 90; i++) {
      let px;
      let pz;
      if (R() < 0.6) {
        const a = streets[i % 3];
        const t = (R() * 2 - 1) * r;
        const off = (R() - 0.5) * 1400;
        px = x + Math.cos(a) * t - Math.sin(a) * off;
        pz = z + Math.sin(a) * t + Math.cos(a) * off;
      } else {
        const a = R() * Math.PI * 2;
        const d = Math.sqrt(R()) * r * 0.9;
        px = x + Math.cos(a) * d;
        pz = z + Math.sin(a) * d;
      }
      pos.push(px, GROUND_Y + 250 + R() * 500, pz);
      size.push(3 + R() * 3.2);
      kk.push(0.35 + R() * 1.1);
    }
  });
  const pg = new THREE.BufferGeometry();
  pg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  pg.setAttribute("aSize", new THREE.Float32BufferAttribute(size, 1));
  pg.setAttribute("aK", new THREE.Float32BufferAttribute(kk, 1));
  const lightsMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, // above the ground: from far up, the same depth blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: INK.clone() }, uK: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute float aSize; attribute float aK; uniform float uK; varying float vK;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = aSize; vK = aK * uK; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; varying float vK;
      void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard; gl_FragColor = vec4(uColor * exp(-r * 3.0) * vK, 1.0); }`,
  });
  const lights = new THREE.Points(pg, lightsMat);
  lights.frustumCulled = false;
  lights.renderOrder = 5;
  group.add(lights);

  // the farms and their lit windows
  const farms = BORNES.map((at, i) => makeFarm(at, i));
  for (const f of farms) group.add(f.root);
  group.updateMatrixWorld(true);
  const farmAt = farms.map((f) => f.win.getWorldPosition(new THREE.Vector3()));

  // the satellites, high
  const sats = SKY.sats.map((at, i) => {
    const s = makeSat(i);
    s.root.position.set(...at);
    s.root.rotation.y = -47 * DEG;
    group.add(s.root);
    return s;
  });
  const drift = V(Math.cos(-47 * DEG), 0, -Math.sin(-47 * DEG)); // across the wide view

  // the phone in the grass: where every stroke leaves from
  const PH = V(GRASS.at[0], GRASS.at[1] + 12, GRASS.at[2]);
  const Z = V(0, 0, 1);
  const NB = 48;
  const beams = sats.map(() => {
    const pts = [];
    for (let k = 0; k <= NB; k++) pts.push([0, 0, k / NB]);
    const line = poly(pts, BRAND.veille, 2.4, { additive: true, hdr: 1.5 });
    const g = new THREE.Group();
    g.position.copy(PH);
    g.add(line);
    group.add(g);
    const head = spot(BRAND.veille, 260, { min: 7, max: 30 });
    const pulse = spot(BRAND.veille, 160, { min: 5, max: 18 });
    group.add(head, pulse);
    return { g, line, head, pulse, dir: new THREE.Vector3(), q: new THREE.Quaternion(), len: 1 };
  });

  // the Wi-Fi: arcs leaving the phone toward each farm
  const arcPts = [];
  for (let k = 0; k <= 24; k++) { const a = (-18 + (36 * k) / 24) * DEG; arcPts.push([Math.cos(a), 0, Math.sin(a)]); }
  const arcs = farmAt.map((f) => {
    const dx = f.x - PH.x;
    const dz = f.z - PH.z;
    const dist = Math.hypot(dx, dz);
    const set = [0, 1, 2].map(() => {
      const line = poly(arcPts, BRAND.veille, 2.6, { additive: true, hdr: 1.5 });
      line.position.set(PH.x, 60, PH.z);
      line.rotation.y = Math.atan2(-dz, dx);
      group.add(line);
      return line;
    });
    return { set, dist };
  });

  // the message's flight: phone → the antenna's top (a bow) → toward the town, in the air
  const topW = V(AX, TOP_Y + 175, AZ);
  const townW = V(TOWN[0], 9000, TOWN[2]);
  const path = [];
  for (let k = 0; k <= 40; k++) {
    const u = k / 40;
    const p = PH.clone().lerp(topW, u);
    p.y += Math.sin(Math.PI * u) * 1500;
    path.push(p);
  }
  for (let k = 1; k <= 40; k++) path.push(topW.clone().lerp(townW, k / 40));
  const cum = new Float32Array(path.length);
  for (let k = 1; k < path.length; k++) cum[k] = cum[k - 1] + path[k].distanceTo(path[k - 1]);
  const L1 = cum[40];
  const L2 = cum[path.length - 1] - L1;
  const flightPts = path.map((p) => [p.x, p.y, p.z]);
  const trails = [[0.22, 5, 2.4], [0.55, 3.4, 1.3], [1, 2.2, 0.6]].map(([f, w, hdr]) => {
    const line = poly(flightPts, BRAND.veille, w, { additive: true, hdr, dashed: true, dashSize: 1, gapSize: 3e7 });
    line.material.dashed = true;
    group.add(line);
    return { line, f };
  });
  const msgHead = spot(BRAND.veille, 500, { min: 9, max: 40 });
  const msgCore = spot(BRAND.veille, 90, { min: 3, max: 10 });
  group.add(msgHead, msgCore);
  const headAt = new THREE.Vector3();
  const along = (d, out) => {
    let k = 1;
    while (k < cum.length - 1 && cum[k] < d) k++;
    const u = clamp01((d - cum[k - 1]) / Math.max(1, cum[k] - cum[k - 1]));
    return out.copy(path[k - 1]).lerp(path[k], u);
  };

  // the dot: the phone's position, a light that has a place, never bigger than a grain
  const fix = anchor(group, FIX.at[0], 30, FIX.at[2]);
  const dot = spot(BRAND.veille, 200, { min: 13, max: 16, over: true }); // its bright core: ≈ 5 px, a grain
  const dotHalo = spot(BRAND.veille, 900, { min: 34, max: 44, over: true });
  fix.add(dot, dotHalo);

  // the call centre
  const R0 = makeRoom();

  const A = { antenna: antenna.top, sats: sats.map((s) => s.root), bornes: farms.map((f) => f.win), fix, screen: anchor(R0.screen, 0, 0, 0) };
  const zoneC = U.uZoneC.value;
  const logR0 = Math.log(ZONE.r);
  const logR1 = Math.log(FIX.r);

  return {
    group, room: R0.room, A,
    update({ room: inRoom = 0, high = 0, zone: zn = 0, shrink = 0, dot: dt = 0, sky = 0, beamSat = 0, beamWifi = 0, send = 0, cell = 1,
      mapLit = 0, ring: rg = 0 } = {}, time = 0, px = 1600) {
      void inRoom;
      /* the ground */
      U.uCut.value = high < 0.98 ? 1 : 0; // fosse.js hides 025's ground at high 1
      // the zone: from the antenna's vast disc down to the fix circle; the ditch always inside
      const s = smooth(0, 1, shrink);
      const R = Math.exp(mix(logR0, logR1, shrink));
      const w = (R - FIX.r) / (ZONE.r - FIX.r);
      zoneC.set(FIX.at[0] + (AX - FIX.at[0]) * w, FIX.at[2] + (AZ - FIX.at[2]) * w);
      U.uZoneR.value = R;
      U.uZoneK.value = zn;
      U.uZoneV.value = smooth(0.5, 0.95, s);
      U.uRingK.value = smooth(0.7, 1, s);

      /* the antenna: its slow red light, the touch of the message */
      const touch = Math.exp(-(((send - 0.45) / 0.05) ** 2)) * (send > 0.001 ? 1 : 0);
      antenna.set(cell, time, px, touch);

      /* the satellites drift slowly across */
      for (let i = 0; i < 2; i++) {
        const sat = sats[i];
        sat.root.position.set(SKY.sats[i][0], SKY.sats[i][1], SKY.sats[i][2]).addScaledVector(drift, (i ? -1 : 1) * 45 * time);
        sat.set(sky, smooth(0.9, 1, beamSat));
      }

      /* the strokes up to the satellites: a line that climbs, a head of light; then pulses coming down */
      for (let i = 0; i < 2; i++) {
        const b = beams[i];
        b.dir.subVectors(sats[i].root.position, PH);
        b.len = b.dir.length();
        b.dir.multiplyScalar(1 / b.len);
        b.q.setFromUnitVectors(Z, b.dir);
        b.g.quaternion.copy(b.q);
        b.g.scale.set(1, 1, b.len);
        const climb = clamp01(beamSat);
        b.line.geometry.instanceCount = Math.ceil(climb * NB);
        tint(b.line, climb > 0.001 ? 0.9 : 0);
        const climbing = climb > 0.001 && climb < 0.999 ? 1 : 0;
        b.head.position.copy(PH).addScaledVector(b.dir, b.len * climb);
        setSpot(b.head, 1.6 * climbing * smooth(0, 0.05, climb));
        const u = frac(time / 1.7 + i * 0.5);
        b.pulse.position.copy(PH).addScaledVector(b.dir, b.len * (1 - u));
        setSpot(b.pulse, smooth(0.95, 1, climb) * 1.2 * Math.sin(Math.PI * u));
      }

      /* the Wi-Fi arcs toward the farms; each window answers in veille when an arc reaches it */
      for (let j = 0; j < 3; j++) {
        const a = arcs[j];
        let hit = 0;
        for (let i = 0; i < 3; i++) {
          const u = frac(time / 1.5 + i / 3 + j * 0.13);
          const r = Math.max(1, u * a.dist);
          const line = a.set[i];
          line.scale.set(r, 1, r);
          tint(line, beamWifi * Math.pow(1 - u, 0.6) * smooth(0, 0.06, u));
          hit = Math.max(hit, Math.exp(-(((u - 0.97) / 0.06) ** 2)));
        }
        const f = farms[j];
        setSpot(f.lamp, 1.15);
        setSpot(f.answer, beamWifi * (0.25 + 1.1 * hit));
      }

      /* the message's flight */
      const flying = send > 0.001 && send < 0.999;
      const dHead = send < 0.45 ? (send / 0.45) * L1 : L1 + ((send - 0.45) / 0.55) * L2;
      const T = Math.min(dHead, send < 0.45 ? 0.45 * L1 : 0.45 * L1 + ((send - 0.45) / 0.55) * 0.12 * L2);
      for (const tr of trails) {
        const m = tr.line.material;
        m.dashSize = Math.max(1, T * tr.f);
        m.dashOffset = -(dHead - T * tr.f);
        tr.line.visible = flying;
      }
      along(dHead, headAt);
      msgHead.position.copy(headAt);
      msgCore.position.copy(headAt);
      setSpot(msgHead, flying ? 1.5 : 0);
      setSpot(msgCore, flying ? 1.2 : 0);

      /* the dot */
      setSpot(dot, 2 * dt);
      setSpot(dotHalo, 0.45 * dt);

      /* the call centre */
      R0.scrMat.color.setScalar(0.04 + 0.96 * mapLit);
      setSpot(R0.spill, 0.1 + 0.25 * mapLit);
      const pop = smooth(0, 0.1, rg); // the circle comes on at once: it never shrinks
      R0.discMat.uniforms.uK.value = zn * mapLit * (1 - smooth(0, 0.4, rg));
      R0.ringLine.visible = pop > 0.004;
      R0.ringLine.material.opacity = pop;
      R0.ringFill.visible = pop > 0.004;
      setGlow(R0.ringFill.material, 0.35 * pop);
      setSpot(R0.ringDot, 1.6 * pop);
      setSpot(R0.ringHalo, 0.35 * pop);
    },
  };
}
