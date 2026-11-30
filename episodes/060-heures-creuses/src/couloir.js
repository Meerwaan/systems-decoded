// DOSSIER 060 — Heures creuses : THE PLACE, seen like an X-ray (HOME, 016's own origin — plan.js).
//
//   buildCouloir() → { group, A, wall, update(P, time, px) }
//   group  016's wall and consumer unit (imported as they are, never edited: what does not serve is hidden once, at
//          build time), the couloir on the +z side (its far wall, its ceiling, the grid of 016's floor), the placard
//          round the board and the Linky with its glass door open at 110°, the bathroom behind the wall (its far wall
//          just behind the tank), the water heater hung high on it — a tank of glass, its two domed ends, its straps,
//          its two water pipes and their safety group, its cover (solid, dark), and inside, solid, the element (a
//          hairpin) and the thermostat's sleeve, the water a breath of glass — and the 20 A line: a sleeve of glass and
//          two solid conductors, much thicker than the command wires, from the contactor's lower terminals down into
//          the wall, along under the board, up to the ceiling, across the bathroom, down the far wall to the cover.
//   A      board, tank, element, cover, line (the middle of the 20 A line), placard
//   wall   016's buildWall() result, as it is
//   P      shell tank hot convect power scan mood   (world.js · FIRST says what each one means)
//
// The X-ray stays quiet: every glass and every line of the place follows shell^1.7 (at the hook's 0.55, about a third)
// — 016's wall is driven by its own numbers, then its glass and lines are dosed again after its update. Nothing of the
// place is white: the element is the only colour (signal: a heat code, a tight halo, never incandescent white), the
// light the element throws on the tank's own glass is what draws the lower tank, so its top stays in the dark.
// Shell orders (asShell): bathroom far wall 9 · the water 11 · the tank 13 · the line's sleeve 16 · 016's board 18 ·
// 016's in-wall 24 · 016's wall 30 · the placard 34 · the couloir 36. Glows and the line's conductors are under 9.
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { solid, glass, asShell, box, cyl, lathe, placed, anchor, lineMat, makePart, addMesh, setPartOpacity, mergeGeometries } from "@kit/build3d.js";
import { buildWall } from "../../016-disjoncteur/src/wall.js";
import { WALL, BOARD, MODULE, ROW, SLOT, slotX, TANK, ELEMENT, LINE20, PLACARD, COULOIR, SCAN } from "./plan.js";

const INK = new THREE.Color(BRAND.ink);
const SIGNAL = new THREE.Color(BRAND.signal);
const GREY = new THREE.Color(0x7a8187);
const EMBER = new THREE.Color(BRAND.signal).multiplyScalar(0.5); // the element's own colour once hot (the light is its emissive)
const DEG = Math.PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};

/** The bathroom's far wall: right behind the tank, where the 20 A line comes down (plan.js BATH says −190: see the journal). */
const FAR = TANK.at[2] - TANK.r - 4; // −140
const HY = BOARD.rowY - MODULE.h / 2; // the row's base (016)
const FACE = 0.5 + MODULE.d; // the plane of the modules' faces

/* ───────────────────────────────────────────────────────────── lines */

/**
 * A family of fine lines, additive, each end with its own brightness (0–1): a long line fades into the dark at its
 * ends instead of stopping short. `segs`: [[a, b, ka, kb], …].
 */
function lineFamily(segs, width, opacity) {
  const pos = [];
  const col = [];
  for (const [a, b, ka = 1, kb = 1] of segs) {
    pos.push(...a, ...b);
    col.push(INK.r * ka, INK.g * ka, INK.b * ka, INK.r * kb, INK.g * kb, INK.b * kb);
  }
  const geo = new LineSegmentsGeometry().setPositions(pos);
  geo.setColors(col);
  const mesh = new LineSegments2(geo, lineMat(0xffffff, width, { opacity, additive: true, vertexColors: true }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return mesh;
}
/** A long straight line cut in pieces whose brightness fades over `fade` cm at both ends. */
function fadingRun(a, b, fade, list) {
  const A = V(...a);
  const B = V(...b);
  const L = A.distanceTo(B);
  const f = Math.min(fade, L / 2) / L;
  const at = (u) => A.clone().lerp(B, u).toArray();
  list.push([at(0), at(f * 0.5), 0, 0.45], [at(f * 0.5), at(f), 0.45, 1], [at(f), at(1 - f), 1, 1], [at(1 - f), at(1 - f * 0.5), 1, 0.45], [at(1 - f * 0.5), at(1), 0.45, 0]);
}
/** The 12 edges of a box between two corners. */
function boxEdges(x0, y0, z0, x1, y1, z1, list, k = 1) {
  const c = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
  for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) list.push([c[i], c[j], k, k]);
}
function rectZ(x0, y0, x1, y1, z, list, k = 1) {
  const c = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
  for (let i = 0; i < 4; i++) list.push([c[i], c[(i + 1) % 4], k, k]);
}
function ringY(cx, cy, cz, r, list, k = 1, n = 64) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI;
    const b = ((i + 1) / n) * 2 * Math.PI;
    list.push([[cx + r * Math.cos(a), cy, cz + r * Math.sin(a)], [cx + r * Math.cos(b), cy, cz + r * Math.sin(b)], k, k]);
  }
}

/* ───────────────────────────────────────────────────────────── materials */

/**
 * The tank's glass: a shell (rim + lip) in ink, and the element's light caught by the same glass — warm where it is
 * near the element, nothing at the top. It is what draws the tank from inside at the hook while the top of the frame
 * stays black. Compatible with asShell (uAmount, uGain, uBase; `through`).
 */
function tankGlass(heart, topFrom, topTo) {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: INK.clone() }, uWarmC: { value: SIGNAL.clone() }, uHeart: { value: heart.clone() },
      uBase: { value: 0.002 }, uRim: { value: 0.34 }, uPower: { value: 2.4 }, uEdge: { value: 0.3 }, uSpec: { value: 0 },
      uAmount: { value: 1 }, uWarm: { value: 0 }, uGain: { value: 1 }, uTop: { value: new THREE.Vector2(topFrom, topTo) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying vec3 vL;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        vL = position;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor, uWarmC, uHeart; uniform vec2 uTop; uniform float uBase, uRim, uPower, uEdge, uAmount, uWarm, uGain;
      varying vec3 vN; varying vec3 vV; varying vec3 vL;
      void main() {
        if (uAmount + uWarm < 0.003) discard;
        float facing = dot(normalize(vN), normalize(vV));
        float g = clamp(1.0 - abs(facing), 0.0, 1.0);
        float shape = uBase + uRim * pow(g, uPower) + uEdge * smoothstep(0.6, 0.97, g);
        vec3 d = vL - uHeart;
        d.y *= 0.62; // the light reaches further along the element than across it
        float near = exp(-dot(d, d) / 430.0);
        float warm = near * uWarm;
        float top = 1.0 - 0.55 * smoothstep(uTop.x, uTop.y, vL.y); // its top sinks into the dark (the header, the top slot are there)
        vec3 col = uColor * shape * uAmount * top * (1.0 - 0.7 * min(1.0, warm)) + uWarmC * shape * warm * 1.15;
        gl_FragColor = vec4(col * uGain, 1.0);
      }`,
  });
  mat.userData.through = 0.25;
  return mat;
}

/** A ball of light with no edge, brightest where it faces the eye (016's softGlow): a light that has a place. */
const softGlow = (power = 2.2) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(0, 0, 0) }, uPower: { value: power } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uPower; varying vec3 vN; varying vec3 vV;
      void main() {
        float f = pow(clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), uPower);
        gl_FragColor = vec4(uColor * f, 1.0);
      }`,
  });

/** The water rising off the element: slow ripples climbing an open cone round it (no particles: nothing flickers). */
function convectMaterial(height) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uColor: { value: SIGNAL.clone() }, uTime: { value: 0 }, uAmount: { value: 0 }, uH: { value: height } },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vUv = uv; vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uTime, uAmount, uH;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() {
        if (uAmount < 0.003) discard;
        float y = vUv.y * uH;
        float th = vUv.x * 6.28318;
        // a ripple every 7 cm, climbing at 4 cm/s, its line wavering round the cone
        float ph = y / 7.0 - uTime * 0.55 + 0.45 * sin(th * 3.0 + y * 0.11 + uTime * 0.4) + 0.25 * sin(th * 5.0 - y * 0.07);
        float s = 0.5 + 0.5 * sin(6.28318 * ph);
        float w = clamp(fwidth(ph) * 6.28318, 1e-3, 1.0);
        float band = mix(0.35 + 0.65 * pow(clamp(s, 0.0, 1.0), 2.2), 0.5, smoothstep(0.4, 1.2, w));
        float side = pow(clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 1.6);
        float fade = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.6, 1.0, vUv.y));
        gl_FragColor = vec4(uColor * band * (0.12 + 0.88 * side) * fade * uAmount, 1.0);
      }`,
  });
}

/**
 * The 20 A line's conductors: a dark sleeve (ink, dim, round under the light) until the current reaches them; behind
 * the thick head the line stays lit, its current running in long dashes at a fixed speed (a seventh of a period per
 * frame at most). Past `uSFar` (the bathroom end) it leaves with the tank.
 */
function lineMaterial(len) {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uInk: { value: INK }, uLen: { value: len }, uHead: { value: -10 }, uFlow: { value: 0 }, uPeriod: { value: 9 },
      uAlpha: { value: 1 }, uTank: { value: 1 }, uSFar: { value: len }, uTrail: { value: 0.62 },
    },
    vertexShader: /* glsl */ `
      uniform float uLen;
      varying float vS; varying vec3 vN; varying vec3 vP;
      void main() {
        vS = uv.x * uLen;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vP = mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk; uniform float uHead, uFlow, uPeriod, uAlpha, uTank, uSFar, uTrail;
      varying float vS; varying vec3 vN; varying vec3 vP;
      void main() {
        float a = uAlpha * (vS > uSFar ? uTank : 1.0);
        if (a < 0.003) discard;
        float facing = clamp(dot(normalize(vN), normalize(-vP)), 0.0, 1.0);
        vec3 col = uInk * (0.045 + 0.17 * pow(facing, 1.5));
        float lit = 1.0 - smoothstep(uHead - 7.0, uHead, vS);
        float q = (vS - uFlow) / uPeriod;
        float w = clamp(fwidth(q), 1e-4, 1.0);
        float dash = 1.0 - smoothstep(0.27 - w, 0.27 + w, abs(fract(q) - 0.5));
        dash = mix(dash, 0.55, smoothstep(0.3, 0.65, w));
        float far = 0.38 + 0.62 * smoothstep(70.0, 170.0, -vP.z); // near the lens the lit line stays quieter: it runs behind the hook's cards
        col += uInk * uTrail * far * (0.6 + 0.4 * dash) * lit * (0.5 + 0.5 * facing);
        float head = exp(-pow((vS - uHead + 3.0) / 4.0, 2.0));
        col += uInk * 1.25 * head * (0.55 + 0.45 * facing);
        gl_FragColor = vec4(col, a);
      }`,
  });
}
/** The line's own light: a tube brightest where it faces the eye, nothing at its rim, lit behind the head. */
function lineHalo(len) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uInk: { value: INK }, uLen: { value: len }, uHead: { value: -10 }, uAmount: { value: 0 }, uTank: { value: 1 }, uSFar: { value: len } },
    vertexShader: /* glsl */ `
      uniform float uLen;
      varying float vS; varying vec3 vN; varying vec3 vP;
      void main() {
        vS = uv.x * uLen;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vP = mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk; uniform float uHead, uAmount, uTank, uSFar;
      varying float vS; varying vec3 vN; varying vec3 vP;
      void main() {
        float a = uAmount * (vS > uSFar ? uTank : 1.0) * smoothstep(70.0, 220.0, -vP.z); // a glow seen from afar; near the lens it would be a veil
        if (a < 0.003) discard;
        float f = pow(clamp(dot(normalize(vN), normalize(-vP)), 0.0, 1.0), 2.6);
        float lit = 1.0 - smoothstep(uHead - 7.0, uHead, vS);
        float head = exp(-pow((vS - uHead + 3.0) / 6.0, 2.0));
        gl_FragColor = vec4(uInk * f * (lit + 2.0 * head) * a, 1.0);
      }`,
  });
}

/** The light that runs over the row: a bright outline round ONE module's face, a breath of light on it and round it. */
function scanMaterial(halfW, halfH) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: INK }, uHalf: { value: new THREE.Vector2(halfW, halfH) }, uAmount: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform vec2 uHalf; uniform float uAmount; varying vec2 vP;
      float sdBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
      void main() {
        if (uAmount < 0.003) discard;
        float d = sdBox(vP, uHalf, 0.3);
        float w = max(fwidth(d), 1e-3);
        float frame = 1.0 - smoothstep(0.08, 0.08 + 1.5 * w, abs(d - 0.12));
        float fill = (1.0 - smoothstep(-w, w, d)) * 0.16;
        float round = exp(-max(d, 0.0) / 0.8) * 0.28 * smoothstep(-w, w, d);
        gl_FragColor = vec4(uColor * (1.3 * frame + fill + round) * uAmount, 1.0);
      }`,
  });
}

/* ───────────────────────────────────────────────────────────── a path with rounded corners */

function roundedPath(pts, radius) {
  const path = new THREE.CurvePath();
  let prev = V(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) {
    const a = V(...pts[i - 1]);
    const b = V(...pts[i]);
    const c = V(...pts[i + 1]);
    const r = Math.min(radius, prev.distanceTo(b) * 0.9, b.distanceTo(c) * 0.45);
    const p0 = b.clone().addScaledVector(a.sub(b).normalize(), r);
    const p1 = b.clone().addScaledVector(c.clone().sub(b).normalize(), r);
    if (prev.distanceTo(p0) > 1e-3) path.add(new THREE.LineCurve3(prev, p0));
    path.add(new THREE.QuadraticBezierCurve3(p0, b, p1));
    prev = p1;
  }
  path.add(new THREE.LineCurve3(prev, V(...pts[pts.length - 1])));
  return path;
}

/* ───────────────────────────────────────────────────────────── the place */

export function buildCouloir() {
  const group = new THREE.Group();
  group.name = "couloir";
  const A = {};
  const own = []; // every glass and every line of this file the X-ray drives: { mat, k, glass, night }

  /* ═════════════ 1 · 016's wall and board, imported as they are ═════════════ */

  const wall = buildWall();
  group.add(wall.group);
  const WP = { shell: 1, you: 0, kettle: 0, heater: 0, hotwire: 0, char: 0, fault: 0, dark: 0, others: 1, diff: 0, load: 0 };
  const fx = wall.fx;
  // hidden once: the room's things on the right (socket, strip, leads, sideboard, kettle, heater, you) and 016's
  // circuit (its phase, neutral, their halos, the conduit, the smoke and the short circuit) — our contactor is not
  // 016's breaker. Kept: the wall and its frame, the unit's box, the rail, the differential, breakers 3–8, the
  // neutral bar, the grid. 016's own lines of the unit are replaced (its window stopped in the middle of slot −1).
  const gone = new Set([fx.phase, fx.neutral, fx.conduit, fx.smoke, ...fx.steam, ...fx.halos.map((h) => h.mat)]);
  const box3 = new THREE.Box3();
  wall.group.updateMatrixWorld(true);
  const onTheRight = (o) => {
    box3.setFromObject(o);
    return !box3.isEmpty() && box3.min.x > -100;
  };
  const isBoard = (o) => {
    box3.setFromObject(o);
    return box3.max.x - box3.min.x < 60 && Math.abs((box3.min.x + box3.max.x) / 2 - BOARD.at[0]) < 6;
  };
  const wallGlass = []; // { mat, k }
  const wallLines = []; // { mat, base, k }
  for (const child of [...wall.group.children]) {
    if (child === fx.floor.group || child === wall.you.group) continue;
    if (child.name === "others" || child.name === "diff") continue;
    if (child.name === "fittings") {
      for (const m of child.children) {
        if (onTheRight(m)) { m.visible = false; continue; }
        // 016's rail (x −196.5 → −163.5) stops at x ≈ −191: at the hook, nothing dark between the contactor and its pool
        const s = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3());
        if (s.x > 30 && s.y < 4) { m.scale.x = 27.5 / 33; m.position.x += 2.75; }
      }
      continue;
    }
    if (gone.has(child.material) || child === fx.kettlePool.mesh || child === fx.elementHalo) {
      child.visible = false;
      continue;
    }
    if (child === fx.flare.mesh || child === fx.sparks.points || child === fx.diffHalo) continue; // their numbers keep them out
    if (onTheRight(child)) {
      child.visible = false;
      continue;
    }
    if (child.isLineSegments2) {
      if (isBoard(child)) child.visible = false; // redrawn below
      else wallLines.push({ mat: child.material, base: child.material.opacity, k: 0.85 });
    } else if (child.material?.uniforms?.uAmount) {
      // the unit's box, the wall's slab (a faint rim), the studs and rails inside the wall
      const k = isBoard(child) ? 0.75 : child.material.uniforms.uRim.value < 0.1 ? 1 : 0.6;
      wallGlass.push({ mat: child.material, k });
    }
  }

  // the unit's box, drawn again: its edges, its cover and the window the faces of the row show through — from the
  // contactor (slot −1) to the last breaker
  {
    const [BX, BY] = BOARD.at;
    const x0 = BX - BOARD.w / 2;
    const x1 = BX + BOARD.w / 2;
    const y0 = BY - BOARD.h / 2;
    const y1 = BY + BOARD.h / 2;
    const strong = [];
    boxEdges(x0, y0, 0, x1, y1, BOARD.d, strong);
    const fine = [];
    rectZ(x0 + 1.6, y0 + 1.6, x1 - 1.6, y1 - 1.6, BOARD.front, fine);
    rectZ(slotX(SLOT.cjn) - MODULE.w / 2 - 0.5, HY + 1.8, slotX(ROW.last) + MODULE.w / 2 + 0.5, HY + 6.7, BOARD.front, fine);
    const s = lineFamily(strong, 2.0, 0.55);
    const f = lineFamily(fine, 1.8, 0.34);
    group.add(s, f);
    own.push({ mat: s.material, k: 1 }, { mat: f.material, k: 1 });
  }

  /* ═════════════ 2 · THE COULOIR (+z): its far wall, its ceiling — the grid is 016's floor ═════════════ */

  {
    const Z = COULOIR.depth;
    const H = COULOIR.h;
    const pane = new THREE.Mesh(box(COULOIR.x1 - COULOIR.x0 + 160, H, 1.5, 0.2), glass(BRAND.ink, { base: 0, rim: 0.05, power: 4, through: 0.15 }));
    pane.position.set((COULOIR.x0 + COULOIR.x1) / 2, H / 2, Z + 0.75);
    asShell(pane, 36);
    group.add(pane);
    own.push({ mat: pane.material, k: 1, glass: true, night: true });
    const faint = [];
    fadingRun([COULOIR.x0 - 120, 0.3, Z], [COULOIR.x1 + 40, 0.3, Z], 110, faint); // where the far wall meets the floor
    fadingRun([COULOIR.x0 - 120, H, Z], [COULOIR.x1 + 40, H, Z], 110, faint); //    …and the ceiling
    fadingRun([COULOIR.x0 - 120, 9, Z - 0.4], [COULOIR.x1 + 40, 9, Z - 0.4], 110, faint); // its skirting
    fadingRun([COULOIR.x0 - 120, H, 0.2], [COULOIR.x0, H, 0.2], 100, faint); // 016's wall-top line, carried on to the left
    const lines = lineFamily(faint, 1.8, 0.26);
    group.add(lines);
    own.push({ mat: lines.material, k: 1, night: true });
  }

  /* ═════════════ 3 · THE PLACARD round the board and the Linky, its door open ═════════════ */

  {
    const { x0, x1, y1, depth } = PLACARD;
    const T = 1.8; // its boards
    const set = [];
    const wood = glass(BRAND.ink, { base: 0, rim: 0.1, power: 4.5, edge: 0.1, through: 0.12 });
    set.push(placed(box(T, y1, depth, 0.2), { pos: [x0 + T / 2, y1 / 2, depth / 2] }));
    set.push(placed(box(T, y1, depth, 0.2), { pos: [x1 - T / 2, y1 / 2, depth / 2] }));
    set.push(placed(box(x1 - x0, T, depth, 0.2), { pos: [(x0 + x1) / 2, y1 - T / 2, depth / 2] }));
    set.push(placed(box(x1 - x0 - 2 * T, 7, T, 0.2), { pos: [(x0 + x1) / 2, 3.5, depth - T / 2] })); // its plinth
    const carcass = new THREE.Mesh(mergeGeometries(set), wood);
    asShell(carcass, 34);
    group.add(carcass);
    own.push({ mat: wood, k: 1, glass: true, night: true });
    const fine = [];
    rectZ(x0, 0, x1, y1, depth, fine); // the opening
    rectZ(x0 + T, 7, x1 - T, y1 - T, depth, fine, 0.55); // …its inner frame
    const faint = [];
    for (const x of [x0, x1]) faint.push([[x, y1, depth], [x, y1, 0], 1, 0.25]); // the sides, back to the wall
    faint.push([[x0, y1, 0], [x1, y1, 0], 0.25, 0.25]);

    // the door: glass, hinged on the left, open 110° into the couloir; its handle near the free edge
    const { hinge, w, open } = PLACARD.door;
    const door = new THREE.Group();
    door.position.set(...hinge);
    door.rotation.y = -open * DEG;
    const leafGlass = glass(BRAND.ink, { base: 0, rim: 0.12, power: 4.5, edge: 0.12, through: 0.12 });
    const leaf = new THREE.Mesh(box(w, y1 - 1, 2.2, 0.3), leafGlass);
    leaf.position.set(w / 2, (y1 - 1) / 2, -1.1);
    asShell(leaf, 34);
    door.add(leaf);
    own.push({ mat: leafGlass, k: 1, glass: true, night: true });
    const doorLines = [];
    rectZ(0, 0.5, w, y1 - 0.5, 0, doorLines);
    rectZ(6, 8, w - 6, y1 - 8, 0.05, doorLines, 0.4); // a moulding
    doorLines.push([[w - 6, 104, 0.6], [w - 6, 118, 0.6], 1, 1], [[w - 6, 104, 0.6], [w - 6, 104, 0], 1, 1], [[w - 6, 118, 0.6], [w - 6, 118, 0], 1, 1]); // the handle
    const dl = lineFamily(doorLines, 1.8, 0.34);
    door.add(dl);
    group.add(door);
    const fl = lineFamily(fine, 1.8, 0.36);
    const ff = lineFamily(faint, 1.8, 0.22);
    group.add(fl, ff);
    own.push({ mat: dl.material, k: 1, night: true }, { mat: fl.material, k: 1, night: true }, { mat: ff.material, k: 1, night: true });
    A.placard = anchor(group, (x0 + x1) / 2, y1, depth);
  }

  /* ═════════════ 4 · THE BATHROOM behind the wall: its far wall, its floor line, its ceiling ═════════════ */

  {
    const pane = new THREE.Mesh(box(300, WALL.h, 1.5, 0.2), glass(BRAND.ink, { base: 0, rim: 0.06, power: 4, through: 0.15 }));
    pane.position.set(TANK.at[0], WALL.h / 2, FAR - 0.75);
    asShell(pane, 9);
    group.add(pane);
    own.push({ mat: pane.material, k: 1, glass: true });
    const faint = [];
    fadingRun([TANK.at[0] - 150, 0.3, FAR], [TANK.at[0] + 150, 0.3, FAR], 90, faint);
    fadingRun([TANK.at[0] - 150, WALL.h, FAR], [TANK.at[0] + 150, WALL.h, FAR], 90, faint);
    fadingRun([TANK.at[0] - 150, 120, FAR + 0.3], [TANK.at[0] + 150, 120, FAR + 0.3], 70, faint); // the tiles' top
    const lines = lineFamily(faint, 1.8, 0.24);
    group.add(lines);
    own.push({ mat: lines.material, k: 1 });
  }

  /* ═════════════ 5 · THE WATER HEATER (75 L, wall-hung): glass, and solid inside what the story needs ═════════════ */

  const [TX, TY, TZ] = TANK.at;
  const R = TANK.r;
  const H = TANK.h;
  const DOME = 8;
  const heater = new THREE.Group();
  heater.name = "couloir-tank";
  group.add(heater);
  const heart = V(ELEMENT.from[0], ELEMENT.from[1] + ELEMENT.len * 0.5, ELEMENT.from[2]);
  // the tank: a cylinder and its two domed ends (a lathe), its two straps to the wall, its two water pipes, the safety group
  const profile = (r, h, dome, y0) => {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * (Math.PI / 2);
      pts.push([Math.max(0.05, r * Math.sin(a)), y0 + dome * (1 - Math.cos(a))]);
    }
    for (let i = 10; i >= 0; i--) {
      const a = (i / 10) * (Math.PI / 2);
      pts.push([Math.max(0.05, r * Math.sin(a)), y0 + h - dome * (1 - Math.cos(a))]);
    }
    return pts;
  };
  const shellGeo = [placed(lathe(profile(R, H, DOME, 0), 72), { pos: [TX, TY, TZ] })];
  for (const y of [TY + 18, TY + H - 14]) shellGeo.push(placed(box(30, 3.2, 4, 0.3), { pos: [TX, y, (FAR + TZ - R) / 2] })); // the straps
  const pipe = (x, toWall) => {
    const pts = [V(TX + x, TY + 3, TZ + 4), V(TX + x, TY - 22, TZ + 4), V(TX + x, TY - 30, TZ + 1), V(TX + x, TY - 32, FAR + 6), V(TX + x, TY - 32, FAR + 0.5)];
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), 48, 1.15, 12);
  };
  shellGeo.push(pipe(-13), pipe(13));
  shellGeo.push(placed(box(4.2, 7.5, 4.2, 0.6), { pos: [TX + 13, TY - 18, TZ + 4] })); // the safety group, on the cold pipe
  shellGeo.push(placed(cyl(0.7, 4.5, 0.15, 16), { pos: [TX + 15.8, TY - 16, TZ + 4], rotZ: Math.PI / 2 })); // …its lever
  const tankMat = tankGlass(heart, TY + H * 0.45, TY + H + 2);
  const tankShell = new THREE.Mesh(mergeGeometries(shellGeo.map((g) => (g.index ? g.toNonIndexed() : g)).map((g) => {
    g.deleteAttribute("uv");
    return g;
  })), tankMat);
  asShell(tankShell, 13);
  heater.add(tankShell);
  // the water: a breath of glass just inside
  const waterMat = glass(BRAND.ink, { base: 0, rim: 0.05, power: 2, through: 0 });
  const water = new THREE.Mesh(placed(lathe(profile(R - 0.8, H - 1.6, DOME - 0.6, 0.8), 64), { pos: [TX, TY, TZ] }), waterMat);
  asShell(water, 11);
  heater.add(water);
  const tankLineList = [];
  ringY(TX, TY + DOME, TZ, R + 0.05, tankLineList); // where the domes meet the cylinder
  ringY(TX, TY + H - DOME, TZ, R + 0.05, tankLineList);
  ringY(TX, TY - TANK.cover, TZ, R * 0.55 + 0.05, tankLineList, 0.6, 48);
  const tankLines = lineFamily(tankLineList, 1.8, 0.4);
  heater.add(tankLines);

  // solid: the cover underneath (dark), its knob; the element's flange; the element (a hairpin) and the thermostat's sleeve
  const solids = makePart("couloir-tank-solids");
  heater.add(solids);
  const coverMat = solid(0x3a4147, { rough: 0.58, metal: 0.15 });
  coverMat.userData.finish = false;
  const thermoMat = solid(0x50575d, { rough: 0.5, metal: 0.3 });
  thermoMat.userData.finish = false;
  addMesh(solids, cyl(R * 0.55, TANK.cover, 0.5, 40), coverMat, { pos: [TX, TY - TANK.cover / 2, TZ], edgeOpacity: 0.5 });
  addMesh(solids, cyl(2.0, 1.2, 0.3, 24), solid(0x9aa0a4, { rough: 0.5 }), { pos: [TX, TY - TANK.cover / 2, TZ + R * 0.55 + 0.4], rot: [Math.PI / 2, 0, 0], edgeOpacity: 0.4 }); // the knob
  addMesh(solids, cyl(5.2, 1.6, 0.25, 40), solid(0x596168, { rough: 0.5, metal: 0.35 }), { pos: [TX, TY + 0.9, TZ], edgeOpacity: 0.45 }); // the flange
  const across = V(0.5, 0, 0.866); // the hairpin's legs side by side, seen from the couloir (the camera's −x, +z)
  const E0 = V(...ELEMENT.from);
  const legs = [];
  const SP = 1.7; // half the gap between the legs
  const top = ELEMENT.len - SP;
  for (let i = 0; i <= 4; i++) legs.push(E0.clone().addScaledVector(across, -SP).setY(E0.y + 1.2 + ((top - 1.2) * i) / 4));
  for (let i = 1; i < 12; i++) {
    const a = Math.PI * (i / 12);
    legs.push(E0.clone().addScaledVector(across, -SP * Math.cos(a)).setY(E0.y + top + SP * Math.sin(a)));
  }
  for (let i = 4; i >= 0; i--) legs.push(E0.clone().addScaledVector(across, SP).setY(E0.y + 1.2 + ((top - 1.2) * i) / 4));
  const elementMat = solid(GREY, { rough: 0.45, metal: 0.25 });
  elementMat.emissive = SIGNAL.clone();
  elementMat.emissiveIntensity = 0;
  addMesh(solids, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(legs, false, "centripetal"), 140, 0.9, 16), elementMat, { edges: false });
  addMesh(solids, cyl(0.75, ELEMENT.thermoLen, 0.2, 20), thermoMat, { pos: [ELEMENT.thermo[0], ELEMENT.thermo[1] + ELEMENT.thermoLen / 2, ELEMENT.thermo[2]], edges: false });
  // its light: a tight halo (never a veil), and the water rising off it
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), softGlow(1.8));
  halo.scale.set(4.4, ELEMENT.len * 0.56, 4.4);
  halo.position.copy(heart);
  halo.renderOrder = 4;
  heater.add(halo);
  const plumeH = H - 12;
  const plumeMat = convectMaterial(plumeH);
  const plume = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.62, 3.2, plumeH, 40, 1, true).translate(0, plumeH / 2, 0), plumeMat);
  plume.position.set(TX, TY + 6, TZ);
  plume.renderOrder = 5;
  heater.add(plume);

  A.tank = anchor(group, TX, TY + H / 2, TZ);
  A.element = anchor(group, heart.x, heart.y, heart.z);
  A.cover = anchor(group, TX, TY - TANK.cover, TZ);

  /* ═════════════ 6 · THE 20 A LINE: a sleeve of glass, two solid conductors ═════════════ */

  const path = roundedPath(LINE20, 5);
  path.arcLengthDivisions = 4000;
  const LEN = path.getLength();
  const N = Math.ceil(LEN / 0.8);
  const pts = path.getSpacedPoints(N);
  // two conductors side by side, offset along a frame carried down the path (it never flips)
  const side = V(1, 0, 0);
  const tan = V();
  const offs = [[], []];
  for (let i = 0; i <= N; i++) {
    tan.copy(pts[Math.min(N, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize();
    side.addScaledVector(tan, -side.dot(tan)).normalize();
    offs[0].push(pts[i].clone().addScaledVector(side, -0.62));
    offs[1].push(pts[i].clone().addScaledVector(side, 0.62));
  }
  const lineMat20 = lineMaterial(LEN);
  for (const o of offs) {
    const curve = new THREE.CatmullRomCurve3(o, false, "centripetal");
    curve.arcLengthDivisions = 4000;
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, N, 0.5, 12), lineMat20);
    mesh.frustumCulled = false;
    mesh.renderOrder = 1;
    group.add(mesh);
  }
  const sleeveMat = glass(BRAND.ink, { base: 0, rim: 0.24, power: 2.4, edge: 0.12, through: 0 });
  const sleeve = new THREE.Mesh(new THREE.TubeGeometry(path, N, 1.55, 16), sleeveMat);
  sleeve.frustumCulled = false;
  asShell(sleeve, 16);
  group.add(sleeve);
  const glowMat = lineHalo(LEN);
  const glowTube = new THREE.Mesh(new THREE.TubeGeometry(path, N, 3.4, 14), glowMat);
  glowTube.frustumCulled = false;
  glowTube.renderOrder = 4;
  group.add(glowTube);
  // where the line enters the bathroom's far wall: from there on it is the tank's
  let sFar = LEN;
  {
    const far = V(...(LINE20.find((p) => p[2] <= FAR + 4) ?? LINE20[LINE20.length - 1])); // its first point on the far wall
    let best = Infinity;
    for (let i = 0; i <= N; i++) {
      const d = pts[i].distanceTo(far);
      if (d < best) {
        best = d;
        sFar = (i / N) * LEN;
      }
    }
  }
  lineMat20.uniforms.uSFar.value = glowMat.uniforms.uSFar.value = sFar;
  A.line = anchor(group, ...path.getPointAt(0.5).toArray());

  /* ═════════════ 7 · THE SCAN: a light that runs over the row, one device at a time ═════════════ */

  // the stops, from the right end of the row to the contactor: breakers 8 … 3, the 2 A (model.js), the differential, the contactor
  const STOPS = [];
  for (let s = SCAN.from; s >= 2; s--) STOPS.push({ x: slotX(s), w: MODULE.w });
  STOPS.push({ x: (slotX(ROW.diff[0]) + slotX(ROW.diff[1])) / 2, w: 2 * MODULE.w });
  STOPS.push({ x: slotX(SCAN.to), w: MODULE.w });
  const scanMats = STOPS.map(({ x, w }) => {
    const mat = scanMaterial(w / 2 - 0.08, MODULE.h / 2 - 0.25);
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(w + 3.4, MODULE.h + 3.4), mat);
    quad.position.set(x, HY + MODULE.h / 2, FACE + 0.12);
    quad.renderOrder = 6;
    group.add(quad);
    return mat;
  });
  const scanLevel = new Float32Array(STOPS.length);

  A.board = anchor(group, BOARD.at[0], BOARD.at[1], BOARD.at[2] + BOARD.front);

  /* ═════════════ every frame ═════════════ */

  const ownBase = own.map(({ mat, glass: g }) => (g ? mat.uniforms.uAmount.value : mat.opacity));
  const tankLineBase = tankLines.material.opacity;

  function update(P, time, px) {
    const shell = clamp01(P.shell);
    const X = Math.pow(shell, 1.7); // the X-ray: quiet until the place is wanted whole
    const X3 = shell * shell * shell; // the big glass near the subject (the tank, the line's sleeve): darker still
    const body = smooth(0, 0.4, shell); // the solids of the place
    const night = 1 - 0.2 * clamp01(P.mood);

    // 016's wall, by its own numbers, then its glass and lines dosed again
    WP.shell = shell;
    wall.update(WP, time, px);
    for (let i = 0; i < wallGlass.length; i++) wallGlass[i].mat.uniforms.uAmount.value = X * wallGlass[i].k;
    for (let i = 0; i < wallLines.length; i++) wallLines[i].mat.opacity = wallLines[i].base * X * wallLines[i].k;
    fx.floor.grid.uAmount.value = 0.2 * X * night;
    for (let i = 0; i < own.length; i++) {
      const o = own[i];
      const v = ownBase[i] * X * o.k * (o.night ? night : 1);
      if (o.glass) o.mat.uniforms.uAmount.value = v;
      else o.mat.opacity = v;
    }

    // the water heater
    const show = clamp01(P.tank) * body;
    const hot = clamp01(P.hot);
    heater.visible = show > 0.004;
    tankMat.uniforms.uAmount.value = X3 * show;
    tankMat.uniforms.uWarm.value = Math.sqrt(hot) * show * (0.45 + 0.55 * X);
    waterMat.uniforms.uAmount.value = X3 * show;
    tankLines.material.opacity = tankLineBase * X3 * show;
    setPartOpacity(solids, show);
    elementMat.color.copy(GREY).lerp(EMBER, smooth(0, 0.6, hot));
    elementMat.emissiveIntensity = 1.55 * hot;
    halo.material.uniforms.uColor.value.copy(SIGNAL).multiplyScalar(0.32 * hot * show);
    halo.visible = hot * show > 0.002;
    plumeMat.uniforms.uTime.value = time;
    plumeMat.uniforms.uAmount.value = 0.16 * clamp01(P.convect) * (0.35 + 0.65 * hot) * show;
    plume.visible = plumeMat.uniforms.uAmount.value > 0.003;

    // the 20 A line: its head runs from the contactor to the element, the line stays lit behind it
    const power = clamp01(P.power);
    const head = -6 + power * (LEN + 12);
    const lu = lineMat20.uniforms;
    lu.uHead.value = head;
    lu.uFlow.value = time * 12; // 12 cm/s for 9 cm dashes: a twentieth of a period per frame
    lu.uAlpha.value = body;
    lu.uTank.value = clamp01(P.tank);
    sleeveMat.uniforms.uAmount.value = X3;
    const gu = glowMat.uniforms;
    gu.uHead.value = head;
    gu.uAmount.value = 0.11 * body * smooth(0, 0.04, power);
    gu.uTank.value = clamp01(P.tank);
    glowTube.visible = gu.uAmount.value > 0.003;

    // the scan: it dwells on a device, then hops to the next (the one it leaves fading as the next lights)
    const k = clamp01(P.scan) * (STOPS.length - 1);
    const i0 = Math.min(STOPS.length - 1, Math.floor(k));
    const hop = smooth(0.72, 1, k - i0);
    const on = smooth(0, 0.06, clamp01(P.scan) * 20) * body;
    for (let j = 0; j < STOPS.length; j++) scanLevel[j] = 0;
    scanLevel[i0] = 1 - (i0 < STOPS.length - 1 ? hop : 0);
    if (i0 < STOPS.length - 1) scanLevel[i0 + 1] = hop;
    for (let j = 0; j < STOPS.length; j++) scanMats[j].uniforms.uAmount.value = 0.9 * scanLevel[j] * on;
  }

  return { group, A, wall, update };
}
