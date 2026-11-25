// DOSSIER 054 — Démolition : THE DRESSING of the site (docs/recette-decorateur.md, journal docs/journal/054-habillage.md).
// The life the place had, in ink only, X-ray glass and lines drawn at least two pixels wide — never on the system
// (model.js) nor in front of it, never a light (the quarter is evacuated: every window is dark), never a sky:
//   1. THE FLATS — inside levels 1 to 27 the partitions of the homes (« relogement des 220 foyers », mairie de Loos):
//      the party walls, the room walls, the corridor and its doors. Seen through the windows on the close shots only
//      (they melt away before a storey is 60 px tall). They leave with `gut` (« on vide la tour »): the bare grid stays.
//   2. THE BALCONIES of the bar — a stack on each outer flat of the main front (away from the hero column and the
//      riser: no balcony line ever crosses the system), one on every flat of the back: the face of a housing tower.
//   3. THE EVACUATED QUARTER — rows of small houses inside the 200 m circle, nobody home, kept out of every line of
//      sight from the barrier to the tower and off the firing cable: « des centaines d'habitants sont partis ».
// 1 and 2 come down with the tower: the fall map is tour.js's own (`crush` / `fallMap`, same constants), recomputed here
// from plan.js. If tour.js changes FRONT, BOW or RATIO, change them here too.
// Everything is a function of the state and of `time`; update() is called sixteen times a frame: no allocation in it.
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { glass, asShell, mergeGeometries, lineMat } from "@kit/build3d.js";
import { TOWER, PILE, PERIMETER, CABLE, NEIGHBOURS } from "./plan.js";

const INK = new THREE.Color(BRAND.ink);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/* ───────────────────────────────────────── the fall map — a copy of tour.js's (crush / fallMap) */
const S = TOWER.storey; //               330
const NL = TOWER.levels; //              28
const NS = NL + 1; //                    29 storeys
const ROOFS = TOWER.top - TOWER.roof; // 260
const sOf = (k) => (k < NL ? S : ROOFS);
const RATIO = PILE.h / TOWER.top;
const FRONT = 4;
const BOW = 0.08;
const HW = TOWER.w / 2;
const HD = TOWER.d / 2;
const Y = new Float32Array(NS + 1);
const H = new Float32Array(NS);
const SX = new Float32Array(NS);
const F = new Float32Array(NS);
function crush(fall) {
  const n = fall * (NS + FRONT + 0.4);
  Y[0] = 0;
  for (let k = 0; k < NS; k++) {
    const c = clamp01((n - k) / FRONT);
    H[k] = sOf(k) * (1 - (1 - RATIO) * c);
    Y[k + 1] = Y[k] + H[k];
    SX[k] = 1 - BOW * 4 * c * (1 - c) + 0.1 * smooth(0.6, 1, c);
    F[k] = 1 - smooth(0.7, 0.97, c);
  }
}
crush(0);
const f1 = (x) => x.toFixed(1);
const MAP = /* glsl */ `
  uniform float uY[${NS + 1}]; uniform float uH[${NS}]; uniform float uS[${NS}];
  vec2 fallMap(float y0) {
    float k = clamp(floor(y0 / ${f1(S)}), 0.0, ${f1(NL)});
    float s = k > ${f1(NL - 0.5)} ? ${f1(ROOFS)} : ${f1(S)};
    int i = int(k);
    float phi = clamp((y0 - k * ${f1(S)}) / s, 0.0, 1.0);
    float t = clamp(k + phi - 0.5, 0.0, ${f1(NL)});
    int a = int(floor(t));
    int b = min(a + 1, ${NL});
    return vec2(uY[i] + phi * uH[i], mix(uS[a], uS[b], t - floor(t)));
  }`;

/* ───────────────────────────────────────── drawn glass: quads whose borders are drawn in the shader */
/**
 * Every piece of the flats and the balconies is an upright quad that carries its own coordinates (`aQ`: along it and
 * up it, in cm, and its size), which of its four borders to draw (`aB`: left, right, bottom, top) and what it is
 * (`aK`: its storey, its kind — 0 flats, 1 balcony —, how bright its borders, how bright its fill). The borders are hair lines two pixels wide; the
 * whole family melts away before its storeys get too small to draw (`show`), and a quad seen edge-on draws nothing.
 */
function drawnGlass() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uY: { value: Y }, uH: { value: H }, uS: { value: SX }, uF: { value: F },
      uInk: { value: INK }, uAmount: { value: 1 }, uFlats: { value: 1 }, uBalc: { value: 1 },
    },
    vertexShader: /* glsl */ `
      attribute vec4 aQ; attribute vec4 aB; attribute vec4 aK;
      varying vec4 vQ; varying vec4 vB; varying vec4 vK; varying vec3 vN; varying vec3 vV; varying vec2 vClip;
      ${MAP}
      void main() {
        vec2 m = fallMap(position.y);
        vec4 mv = modelViewMatrix * vec4(position.x * m.y, m.x, position.z * m.y, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        vQ = aQ; vB = aB; vK = aK;
        gl_Position = projectionMatrix * mv;
        vClip = gl_Position.yw;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk; uniform float uAmount, uFlats, uBalc; uniform float uF[${NS}];
      varying vec4 vQ; varying vec4 vB; varying vec4 vK; varying vec3 vN; varying vec3 vV; varying vec2 vClip;
      float hair(float d, float fw) { return 1.0 - smoothstep(fw * 0.55, fw * 1.55, d); }
      void main() {
        int k = int(clamp(vK.x + 0.5, 0.0, ${f1(NL)}));
        float flats = 1.0 - step(0.5, vK.y);
        float a = uAmount * uF[k] * mix(uBalc, uFlats, flats);
        if (a < 0.003) discard;
        float fu = max(fwidth(vQ.x), 1e-3); float fv = max(fwidth(vQ.y), 1e-3);
        float storeyPx = ${f1(S)} / fv; // how tall a storey is on screen, in pixels
        float show = mix(smoothstep(18.0, 40.0, storeyPx), smoothstep(60.0, 120.0, storeyPx), flats);
        float facing = abs(dot(normalize(vN), normalize(vV)));
        float lines = max(max(vB.x * hair(vQ.x, fu), vB.y * hair(vQ.z - vQ.x, fu)),
                          max(vB.z * hair(vQ.y, fv), vB.w * hair(vQ.w - vQ.y, fv)));
        float light = (vK.z * lines + vK.w) * show * smoothstep(0.08, 0.26, facing);
        float sy = 0.5 + 0.5 * vClip.x / max(vClip.y, 1e-3); // 0 at the bottom of the screen, 1 at the top
        light *= 1.0 - 0.7 * smoothstep(0.76, 0.84, sy); //      under the header, it melts into the dark (as the tower)
        gl_FragColor = vec4(uInk * light * a, 1.0);
      }`,
  });
}

/** Collects upright quads: from `p0`, `U` cm along the horizontal unit `dir`, `V` cm up. */
function quads() {
  const P = [], N = [], Q = [], B = [], K = [];
  const add = (p0, dir, U, V, borders, k, kind, strength, fill) => {
    const [x, y, z] = p0;
    const [dx, dz] = dir;
    const c = [[0, 0], [U, 0], [U, V], [0, 0], [U, V], [0, V]];
    for (const [u, v] of c) {
      P.push(x + dx * u, y + v, z + dz * u);
      N.push(dz, 0, -dx);
      Q.push(u, v, U, V);
      B.push(...borders);
      K.push(k, kind, strength, fill);
    }
  };
  const geometry = () => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute("aQ", new THREE.Float32BufferAttribute(Q, 4));
    g.setAttribute("aB", new THREE.Float32BufferAttribute(B, 4));
    g.setAttribute("aK", new THREE.Float32BufferAttribute(K, 4));
    return g;
  };
  return { add, geometry };
}

/* ───────────────────────────────────────── 1 · the flats, 2 · the balconies */
const FLATS = [-1125, -375, 375, 1125]; // four flats a side, 7.5 m wide (≈ 8 a storey × 27 storeys ≈ 220 homes)
const CORRIDOR = 100; //                   the corridor walls, either side of the axis
const INNER = HD - 22; //                  the fronts' inner face
const WALL = S - TOWER.slab; //            floor to the slab above, 305
const DOOR = { w: 90, h: 210 };
const BALC = { w: 360, d: 120, slab: 16, rail: 100 };

function buildTower() {
  const q = quads();
  const X = [1, 0];
  const Z = [0, 1];
  for (let k = 2; k < NL; k++) { // from level 2: the first storey above the hero column stays out of its close shots
    const y = k * S;
    for (const s of [1, -1]) {
      // the party walls between the flats: their corridor end is the line that gives the flats their depth
      for (const x of [-750, 0, 750]) q.add([x, y, s * CORRIDOR], [0, s], INNER - CORRIDOR, WALL, [1, 0, 0, 0], k, 0, 0.56, 0.03);
      // a room wall in each flat, from the corridor to the middle of the flat
      for (const x of FLATS) q.add([x, y, s * CORRIDOR], [0, s], 340, WALL, [1, 1, 0, 0], k, 0, 0.4, 0.03);
      // the corridor wall and the flats' doors (a gap, its lintel)
      const doors = FLATS.map((c) => c - 170);
      let x0 = -HW + 30;
      for (const [i, d] of doors.entries()) {
        q.add([x0, y, s * CORRIDOR], X, d - DOOR.w / 2 - x0, WALL, [i ? 1 : 0, 1, 0, 0], k, 0, 0.48, 0.03); // the jambs
        q.add([d - DOOR.w / 2, y + DOOR.h, s * CORRIDOR], X, DOOR.w, WALL - DOOR.h, [0, 0, 1, 0], k, 0, 0.48, 0.03);
        x0 = d + DOOR.w / 2;
      }
      q.add([x0, y, s * CORRIDOR], X, HW - 30 - x0, WALL, [1, 0, 0, 0], k, 0, 0.48, 0.03);
    }
    // the balconies: the outer flats of the main front (+z), every flat of the back (−z, seen through the tower: fainter)
    const fronts = [[1, -1125, 0.6, 0.09], [1, 1125, 0.6, 0.09], ...FLATS.map((c) => [-1, c, 0.3, 0.035])];
    for (const [s, c, st, fill] of fronts) {
      const x0 = c - BALC.w / 2;
      const z = s * (HD + BALC.d);
      q.add([x0, y - BALC.slab, z], X, BALC.w, BALC.slab, [1, 1, 1, 0], k, 1, st, fill);//            the slab's edge
      q.add([x0, y, z], X, BALC.w, BALC.rail, [0, 0, 0, 1], k, 1, st, fill);//                        the parapet and its rail
      for (const xe of [x0, x0 + BALC.w]) {
        q.add([xe, y - BALC.slab, s * HD], Z.map((v) => v * s), BALC.d, BALC.slab + BALC.rail, [0, 1, 1, 1], k, 1, st * 0.8, fill * 0.5);
      }
    }
  }
  const mat = drawnGlass();
  const mesh = new THREE.Mesh(q.geometry(), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 30; // before the tower's shell (38–40): seen through its glass, never hidden by it
  return { mesh, mat };
}

/* ───────────────────────────────────────── 3 · the evacuated quarter */
const HOUSE = { w: 800, d: 1000, wall: 560, ridge: 860 };
const ROWS = [5600, 8100, 10600, 13100, 15600, 17800]; // the streets of houses, along x, on both sides of your line of sight
const EYE = [0, 20975]; //                                 where the barrier shots stand (x, z): no house inside their frame

/** Distance from (x, z) to the firing cable on the ground. */
function toCable(x, z) {
  let best = Infinity;
  for (let i = 0; i + 1 < CABLE.length; i++) {
    const [ax, , az] = CABLE[i];
    const [bx, , bz] = CABLE[i + 1];
    const dx = bx - ax, dz = bz - az;
    const t = clamp01(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
    best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return best;
}

function buildQuarter() {
  // a pavilion: a gabled prism, its ridge along x (its front on the street)
  const shape = new THREE.Shape();
  shape.moveTo(-HOUSE.d / 2, 0);
  shape.lineTo(HOUSE.d / 2, 0);
  shape.lineTo(HOUSE.d / 2, HOUSE.wall);
  shape.lineTo(0, HOUSE.ridge);
  shape.lineTo(-HOUSE.d / 2, HOUSE.wall);
  shape.closePath();
  const proto = new THREE.ExtrudeGeometry(shape, { depth: HOUSE.w, bevelEnabled: false });
  proto.deleteAttribute("uv");
  proto.rotateY(Math.PI / 2); // the profile in z-y, extruded along x
  proto.translate(-HOUSE.w / 2, 0, 0);
  const protoEdges = new THREE.EdgesGeometry(proto, 28);
  const shells = [];
  const segs = [];
  const r = PERIMETER.r - 1200;
  for (const [i, z] of ROWS.entries()) {
    for (const side of [-1, 1]) {
      for (let j = 0; j < 30; j++) {
        const x = side * (4800 + j * 1150 + (i % 2) * 400);
        if (Math.hypot(x, z) > r || x > 9500) break; // on the right, the circle shot puts them under TikTok's buttons
        if (Math.abs(x) < 0.3 * (EYE[1] - z) + 1500) continue; //   inside the barrier shots' frame
        if (toCable(x, z) < 2600) continue; //                       on the cable
        if (NEIGHBOURS.some((n) => x > n.x0 - 1500 && x < n.x1 + 1500 && z < n.z1 + 2500)) continue;
        const m = new THREE.Matrix4().makeTranslation(x, 0, z + 700 * ((j + i) % 2)); // a little out of line, like a street
        shells.push(proto.clone().applyMatrix4(m));
        const e = protoEdges.attributes.position;
        const v = new THREE.Vector3();
        for (let n = 0; n < e.count; n++) {
          v.fromBufferAttribute(e, n).applyMatrix4(m);
          segs.push(v.x, v.y, v.z);
        }
      }
    }
  }
  const mat = glass(BRAND.ink, { base: 0.003, rim: 0.05, power: 2.6, edge: 0.08, through: 0.12 });
  const mesh = new THREE.Mesh(mergeGeometries(shells), mat);
  mesh.frustumCulled = false;
  asShell(mesh, 24);
  const lmat = lineMat(BRAND.ink, 1.8, { opacity: 0.3 });
  const lines = new LineSegments2(new LineSegmentsGeometry().setPositions(segs), lmat);
  lines.frustumCulled = false;
  lines.renderOrder = 25;
  return { mesh, mat, lines, lmat, count: shells.length };
}

/* ───────────────────────────────────────── the dressing */
export function dressDemolition() {
  const group = new THREE.Group();
  group.name = "habillage";
  const tower = buildTower();
  const quarter = buildQuarter();
  group.add(tower.mesh, quarter.mesh, quarter.lines);
  const u = tower.mat.uniforms;
  return {
    group,
    houses: quarter.count,
    /**
     * S: the world's state (world.js) — `shell` the X-ray (everything steps back with it), `fall` the tower's fall (the
     * flats and balconies come down with it), `gut` the flats emptied, `town` the quarter around.
     */
    update(S, time, px) {
      void time; void px;
      const shell = clamp01(S.shell ?? 1);
      group.visible = shell > 0.003;
      if (!group.visible) return;
      crush(clamp01(S.fall ?? 0));
      u.uAmount.value = shell;
      u.uFlats.value = 1 - smooth(0, 0.85, S.gut ?? 0);
      u.uBalc.value = 1;
      const town = shell * clamp01(S.town ?? 1);
      quarter.mesh.visible = quarter.lines.visible = town > 0.003;
      quarter.mat.uniforms.uAmount.value = town;
      quarter.lmat.opacity = quarter.lmat.userData.base * town;
    },
  };
}
