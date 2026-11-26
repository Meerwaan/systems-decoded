// DOSSIER L08 — lentille.js : THE SYSTEM, solid — the lens and everything that makes it, seen close.
//
// API — buildLentille() → { group, lens, mould, scan, pack, bench, A, update(S, time, px) }
//   group   empty: world.js parents the four pieces below where the place wants them (it never re-creates them)
//   lens    the hero lens (S.kind: SOFT, GLASS 1888, PMMA 1949, TORN 1957, GEL Prague), origin at the centre of its
//           rim's plane, axis +y, dome up. world.js puts it on the bench (plan LENS.at) or on the eye's seat (oeil.js
//           A.seat, the axis turned to −x) or on your fingertip (A.fingertip).
//           THE EYE IN THE LENS FRAME: every kind is drawn for the same eye — the apex of the tear film sits at y = SAG
//           (3.60: the soft lens's back apex above its rim, bc 8.6 over d 14). The seat's origin is therefore the tear
//           film's apex moved SAG outward along the axis (world x ≈ −13.24 + 3.60 = −9.64 for the left eye).
//   mould   the hero pair of half-moulds and what is between them (the drop → the liquid → the lens), origin at the
//           base of FC on the pallet, axis +y. In the mould the lens lies HOLLOW UP: FC is the cup (it gives the lens's
//           front), BC the dome that comes down into it (it gives the back). With S.quartz 1, the quartz-and-glass pair.
//   scan    the cuvette of the inspection (salt water) and the lens seen in dark field, origin at the cuvette's base
//   pack    the blister: its cup, the salt water, the lens in it, the aluminium foil, origin at the cup's base
//   bench   what is only on the bench: the sheet of paper (PAPER), the Prague dish (GEL.dish), the 1957 open mould (TORN)
//   A       anchors (Object3D): lensApex, lensEdge, frontFace, backFace, dropTip (the drop's top), ring (the surplus),
//           bubble, edgeMask (QUARTZ: where the light stops), defect (in scan), foil (pack)
//
// NUMBERS READ (FIRST in world.js):
//   set, item, kind
//   cut       0 whole → 1 cut by the plane z = 0 (lens, mould, scan): the z < 0 half stays, the cut face looks at +z
//   explode   0 → 1 (SOFT) the front skin lifts by LENS.lift, the back skin sinks by LENS.lift, the edge ring grows by LENS.ring
//   named     0 · 1 front · 2 back · 3 edge · 4 the centre's thickness (lit veille, the others at 50 %; 4 shows the paper)
//   dry       0 wet → 1 dry (SOFT/TORN: hard, cloudy, SOFT.dry smaller · GEL: milky, hard, smaller) · crack 0 → 1 a crack runs
//   fit       −1 too flat (its edge lifts off the white, a meniscus of tears under it) · 0 it hugs the eye · +1 too steep
//             (it vaults the cornea, a pocket of tears under its centre, the edge digs in — a signal ring where it grips)
//   fc, bc    the half-moulds shown · close 0 BC up (MOULD.bc.up; 16 on the bench) → 0.45 BC touches the drop → 0.9 the
//             liquid has spread to the optic's edge → 1 seated, the surplus out in its ring
//   dose      0 → 0.14 the drop swells at the nozzle · → 0.22 it lets go · → 0.6 it falls (stretched) · → 0.72 it lands ·
//             → 1 it settles in FC as a bulging lens of liquid (hook5: 0.45, in mid-air)
//   bubble    0 → 1 a bubble caught between the shells (signal) · cure 0 → 1 a veille front runs from the centre to the
//             edge, the liquid becomes gel (with uv 1 the cured part glows veille; with a bubble, the lens is born holed)
//   demold    0 → 1 BC lifts with the ring (the lens stays in FC) · heat 0 → 1 BC warmed (warm ink, never signal)
//   swell     0 → 1 in the bath: the lens grows from SOFT.dry to 1 and floats up off FC
//   quartz    1 the quartz-and-glass pair · mask 0 → 1 the UV through, stopped at the chrome ring (the lens cures inside
//             it) · rinse 0 → 1 the liquid left in the mask's shadow is washed away: the edge « drawn by the light »
//   scan      (machines' number) > 0 shows the cuvette too · dark 0 → 1 the dark field: the body black, the edge a ring
//             of veille light · defect 1 a bubble · 2 a dust (both glow signal) · 3 a chipped edge (the ring breaks)
//   blister   0 → 1 the cup, the lens laid in · saline 0 → 1 filled · foil 0 → 0.65 the foil comes down → 1 sealed hot
//             · pierce 0 → 1 the foil holed and the cup cracked (signal)
//   uv        the UV light on the plastic pair (a veille shaft) · bath (machines' number) on ITEM.GEL: water in the dish
// update(S, time, px): sixteen times a frame, no allocation, S and time only.
import * as THREE from "three";
import { solid, glow, setGlow, edgesOf, fatLine, plate, box, lathe } from "@kit/build3d.js";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { SOFT, GLASS1888, PMMA1949, PAPER, GEL, TORN, MOULD, KIND, EYE, LENS, QUARTZ, SET, ITEM } from "./plan.js";

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const ramp = (x, a, b) => clamp01((x - a) / (b - a));
const smooth = (x, a, b) => {
  const u = ramp(x, a, b);
  return u * u * (3 - 2 * u);
};
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const sq = (R, r) => Math.sqrt(Math.max(0, R * R - r * r));
const softMax = (a, b, k) => {
  const h = clamp01(0.5 + (a - b) / (2 * k));
  return b + (a - b) * h + k * h * (1 - h);
};
const VEILLE = new THREE.Color(BRAND.veille);
const SIGNAL = new THREE.Color(BRAND.signal);
const INK = new THREE.Color(BRAND.ink);

/* ───────────────────────────── the eye, in the lens frame ───────────────────────────── */

const R0 = SOFT.d / 2; //                                    7: the soft lens's rim
const SAG = SOFT.bc - sq(SOFT.bc, R0); //                    3.60: its back apex above its rim = the tear film's apex
const TR = EYE.cornea.R + EYE.tear; //                       the tear film over the cornea
const GR = EYE.r + EYE.tear; //                              …over the white
const GC = SAG - (Math.abs(EYE.cornea.apex[0]) + EYE.tear); // the globe's centre (y)
const corneaT = (r) => SAG - (TR - sq(TR, r));
const scleraT = (r) => GC + sq(GR, r);
const eyeT = (r) => softMax(corneaT(r), scleraT(r), 0.5); // the surface a soft lens drapes on (tears, cornea, then white)

/* the soft lens: its back drapes on the eye, a thickness that thins to the edge (DRAWN ×3: plan) */
const tSoft = (r) => SOFT.edge + (SOFT.ct - SOFT.edge) * Math.pow(clamp01(1 - (r / R0) ** 2), 1.1);
const BCF = 10.5; //                                          fit −1: a back curve too flat (the apex on the tears, the edge lifts)
const BCS = 7.8; //                                           fit +1: too steep (the centre vaults, the edge digs in)
const DIG = -0.35;
const SAGS = BCS - sq(BCS, R0);
const backFlat = (r) => SAG - (BCF - sq(BCF, r));
const backSteep = (r) => DIG + SAGS - (BCS - sq(BCS, r));
const backFlex = (r) => eyeT(r) - 0.42 * (r / R0) ** 2; //   wet on the bench, its edge sags and comes back: soft
const RE = 6.25; //                                           the exploded view's edge ring starts here
/* 1888: blown glass on the white, vaulting the cornea (a scleral zone, a corneal dome) */
const RG = GLASS1888.d / 2;
const domeG = (r) => SAG + 0.35 - (7.82 - sq(7.82, r));
const backG = (r) => softMax(domeG(r), scleraT(r) + 0.04, 0.4);
const tG = (r) => 0.35 + (GLASS1888.ct - 0.35) * (1 - (r / RG) ** 2);
/* 1949: plexiglas, small, on the cornea alone */
const RP = PMMA1949.d / 2;
const backP = (r) => SAG - (PMMA1949.bc - sq(PMMA1949.bc, r));
const tP = (r) => 0.12 + (PMMA1949.ct - 0.12) * (1 - (r / RP) ** 2);
/* Prague: a chunky gel disc, its rim at y = 0 */
const RGL = GEL.d / 2;
const backGel = (r) => sq(12, r) - sq(12, RGL);
const tGel = (r) => 0.28 + 0.27 * (1 - (r / RGL) ** 2);

/* ───────────────────────────── the mould, in its frame (FC's base at y = 0) ───────────────────────────── */

const DRY = SOFT.dry; //                                      the lens is drawn at its dry size in the mould
const RL = R0 * DRY; //                                       5.74: the lens's edge = where BC seats on FC
const BM = SOFT.bc * DRY;
const YRIM = 7.0; //                                          the parting line (the lens's edge)
const SAGM = BM - sq(BM, RL);
const tM = (r) => SOFT.edge + (MOULD.gap - SOFT.edge) * clamp01(1 - (r / RL) ** 2);
const yTop = (r) => YRIM - SAGM + (BM - sq(BM, r)); //        the lens's back (hollow up) = BC's underside, seated
const yBot = (r) => yTop(r) - tM(r); //                       the lens's front = FC's inner face
const Y0 = yBot(0); //                                        3.79: the bottom of FC's bowl (the liquid's pivot)
const FLANGE = 8.1; //                                        FC's lip, top
const TIP = FLANGE + 60; //                                   the nozzle's tip, when down (plan ST.dose.tip above the flange)
const RP2 = 4.1; //                                           the settled drop's radius in the bowl
const HP = 1.9; //                                            …its height at the centre (a bulging lens of liquid)
const OFFC = HP - tM(0); //                                   BC's height over seated when its dome touches the drop
const RMID = (RP2 + RL) / 2;
const YRING = 6.77; //                                        the ring of surplus, in FC's trough
const RB = 2.6; //                                            the bubble's radius from the axis
const YB = (yTop(RB) + yBot(RB)) / 2;
/* the quartz-and-glass pair (« une autre méthode »): a gentler cavity, the lens (r = mask) and the liquid past it */
const QR = QUARTZ.d / 2;
const QM = QUARTZ.mask;
const QL = 9.8;
const yQF = (r) => 3.6 + (12 - sq(12, r));
const yQB = (r) => yQF(r) + MOULD.gap;
const QLOW = yQF(QL);
const QTOP = 13.5;

/* ───────────────────────────── profiles → turned solids that the section can cut ───────────────────────────── */

/** A closed profile: `lo` and `up`, [r, y] lists of the same length (paired: the section is drawn between them), and
 *  `arc`, the points that round the outer end (from lo's end to up's end, both excluded). */
const prof = (lo, up, arc = []) => ({ lo, up, arc });

/** A slab between two curves over r0 → r1 (samples denser toward r1), its outer end rounded or flat. */
function slab(lower, upper, r1, { r0 = 0, n = 22, round = true } = {}) {
  const lo = [];
  const up = [];
  for (let i = 0; i <= n; i++) {
    const r = r0 + (r1 - r0) * Math.sin(((i / n) * Math.PI) / 2);
    lo.push([r, lower(r)]);
    up.push([r, Math.max(lower(r), upper(r))]);
  }
  const arc = [];
  if (round) {
    const a = lo[n];
    const b = up[n];
    const cy = (a[1] + b[1]) / 2;
    const h = Math.max(0.004, (b[1] - a[1]) / 2);
    for (let k = 1; k <= 5; k++) {
      const t = -Math.PI / 2 + (k / 6) * Math.PI;
      arc.push([r1 + Math.cos(t) * h, cy + Math.sin(t) * h]);
    }
  }
  return prof(lo, up, arc);
}

/** A thin wall of thickness t along a path of [r, y] points (a moulded part): its two faces, paired. */
function wall(path, t) {
  const lo = [];
  const up = [];
  for (let i = 0; i < path.length; i++) {
    const a = path[Math.max(0, i - 1)];
    const b = path[Math.min(path.length - 1, i + 1)];
    let tx = b[0] - a[0];
    let ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1;
    tx /= l;
    ty /= l;
    lo.push([Math.max(0, path[i][0] + ty * (t / 2)), path[i][1] - tx * (t / 2)]);
    up.push([Math.max(0, path[i][0] - ty * (t / 2)), path[i][1] + tx * (t / 2)]);
  }
  return prof(lo, up);
}

/** A bowl's centre line: the curve f sampled from the axis to r1. */
const along = (f, r1, n = 14, dy = 0) => Array.from({ length: n + 1 }, (_, i) => [(r1 * i) / n, f((r1 * i) / n) + dy]);

const loop = (p) => {
  const pts = [...p.lo, ...p.arc, ...p.up.slice().reverse()];
  if (p.lo[0][0] > 1e-4) pts.push(p.lo[0]);
  return pts.map(([r, y]) => new THREE.Vector2(Math.max(0, r), y));
};
const PHI = [Math.PI / 2, -Math.PI / 2]; // the kept half (z < 0), the half the cut removes (z > 0)
const latheHalf = (p, seg, side) => new THREE.LatheGeometry(loop(p), seg, PHI[side], Math.PI);

function morphLathe(keys, seg, side) {
  const g = latheHalf(keys[0], seg, side);
  if (keys.length > 1) {
    const gs = keys.slice(1).map((k) => latheHalf(k, seg, side));
    g.morphAttributes.position = gs.map((x) => x.attributes.position);
    g.morphAttributes.normal = gs.map((x) => x.attributes.normal);
  }
  return g;
}

/* the section face at z = 0, both sides of the axis: quads between paired points, a fan over the rounded end */
function sectionPos(p) {
  const n = p.lo.length;
  const m = p.arc.length;
  const out = new Float32Array((2 * n + 1 + m) * 6);
  let o = 0;
  const put = (x, y) => {
    out[o++] = x;
    out[o++] = y;
    out[o++] = 0;
  };
  for (const s of [1, -1]) {
    for (const [r, y] of p.lo) put(s * r, y);
    for (const [r, y] of p.up) put(s * r, y);
    put((s * (p.lo[n - 1][0] + p.up[n - 1][0])) / 2, (p.lo[n - 1][1] + p.up[n - 1][1]) / 2);
    for (const [r, y] of p.arc) put(s * r, y);
  }
  return out;
}
function sectionGeo(keys) {
  const n = keys[0].lo.length;
  const m = keys[0].arc.length;
  const V = 2 * n + 1 + m;
  const idx = [];
  for (let s = 0; s < 2; s++) {
    const o = s * V;
    const tri = (a, b, c) => (s === 0 ? idx.push(a, b, c) : idx.push(a, c, b));
    for (let i = 0; i < n - 1; i++) {
      tri(o + i, o + i + 1, o + n + i + 1);
      tri(o + i, o + n + i + 1, o + n + i);
    }
    const chain = [o + n - 1, ...Array.from({ length: m }, (_, k) => o + 2 * n + 1 + k), o + 2 * n - 1];
    for (let k = 0; k < chain.length - 1; k++) tri(o + 2 * n, chain[k], chain[k + 1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(sectionPos(keys[0]), 3));
  const nrm = new Float32Array(V * 6);
  for (let i = 2; i < nrm.length; i += 3) nrm[i] = 1;
  g.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
  g.setIndex(idx);
  if (keys.length > 1) g.morphAttributes.position = keys.slice(1).map((k) => new THREE.BufferAttribute(sectionPos(k), 3));
  return g;
}

/**
 * A turned solid the section can cut: two half-lathes (z < 0 kept, z > 0 removed by the cut), a body and an optional
 * additive skin on the same geometry, the section face at z = 0; `keys` are morph keys (absolute, same counts):
 * `infl[i]` is the weight of keys[i + 1]. `edges`: lines on the corners (a set for the whole, a set for the half).
 */
function turned(keys, { seg = 48, body, rim = null, face = null, edges = null, deform = null, shadow = false }) {
  const g = new THREE.Group();
  const infl = keys.length > 1 ? new Array(keys.length - 1).fill(0) : null;
  const add = (geo, mat, order) => {
    const m = new THREE.Mesh(geo, mat);
    if (infl) {
      m.morphTargetInfluences = infl;
      m.frustumCulled = false;
    }
    m.renderOrder = order;
    m.castShadow = shadow;
    m.receiveShadow = shadow;
    g.add(m);
    return m;
  };
  const geos = [0, 1].map((side) => {
    const geo = morphLathe(keys, seg, side);
    if (deform) deform(geo);
    return geo;
  });
  const gone = [add(geos[1], body, 1)];
  add(geos[0], body, 1);
  if (rim) {
    add(geos[0], rim, 2);
    gone.push(add(geos[1], rim, 2));
  }
  const sec = face ? add(sectionGeo(keys), face, 1) : null;
  let eWhole = null;
  let eHalf = null;
  if (edges) {
    eWhole = new THREE.Group();
    eWhole.add(edgesOf(geos[0], edges), edgesOf(geos[1], edges));
    eHalf = edgesOf(geos[0], edges);
    g.add(eWhole, eHalf);
  }
  let state = -1;
  return {
    g, infl, body, rim, face,
    cut(on) {
      const k = on ? 1 : 0;
      if (k === state) return;
      state = k;
      for (let i = 0; i < gone.length; i++) gone[i].visible = !on;
      if (sec) sec.visible = on;
      if (eWhole) {
        eWhole.visible = !on;
        eHalf.visible = on;
      }
    },
  };
}

/* ───────────────────────────── materials ───────────────────────────── */

const C_GEL = new THREE.Color(0x7f898d);
const C_DRY = new THREE.Color(0xb4b9b6);
const C_MILK = new THREE.Color(0xc6cac5);
const C_LIQ = new THREE.Color(0xa2aba9);
const C_DARK = new THREE.Color(0x07090a);

/** The studio seen in a glossy curve: dark where it faces the eye, bright where it turns away, the softbox up left. */
function rimTexture() {
  const N = 256;
  const c = document.createElement("canvas");
  c.width = c.height = N;
  const g = c.getContext("2d");
  const img = g.createImageData(N, N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const x = ((i + 0.5) / N) * 2 - 1;
      const y = 1 - ((j + 0.5) / N) * 2;
      const d = Math.hypot(x, y);
      let v = 0.01 + 0.75 * Math.pow(smooth(d, 0.7, 0.99), 1.5);
      const bx = Math.max(0, Math.abs(x + 0.42) - 0.16) / 0.14;
      const by = Math.max(0, Math.abs(y - 0.46) - 0.08) / 0.12;
      v += 0.55 * Math.exp(-(bx * bx + by * by) * 2.2);
      v += 0.12 * Math.exp(-((x - 0.5) ** 2 + (y + 0.45) ** 2) / 0.03);
      if (d > 1) v = 0;
      const o = (j * N + i) * 4;
      img.data[o] = img.data[o + 1] = img.data[o + 2] = Math.min(255, Math.round(v * 255));
      img.data[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** A gel or a clear plastic: transparent, varnished, it never writes depth. */
const gel = (color = 0x7f898d, opacity = 0.34, rough = 0.12) => {
  const m = solid(color, { rough, coat: 1, coatRough: 0.08, opacity, env: 0.7 });
  m.depthWrite = false;
  m.userData.depthWrite = false;
  return m;
};
/** A section face: matte, flat, a little lighter than its piece. */
const sect = (color = 0xc3c9cb, opacity = 0.82) => {
  const m = solid(color, { rough: 0.55, opacity, double: true });
  if (opacity < 1) {
    m.depthWrite = false;
    m.userData.depthWrite = false;
  }
  return m;
};
const opaque = (color, rough = 0.55, metal = 0) => solid(color, { rough, metal, double: true });
const glowA = (color, k) => glow(color, k, { additive: true, double: true });

/** The front that sets the liquid (veille), from the axis to the edge: `uCure` 0 → 1, `uUV` the glow of what has set. */
function cureable(mat, U) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vLoc;")
      .replace("#include <project_vertex>", "vLoc = transformed;\n#include <project_vertex>");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vLoc;\nuniform float uCure, uR, uUV, uFront, uHot;\nuniform vec3 uTint;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        {
          float rr = length(vLoc.xz) / max(uR, 1e-3);
          float done = 1.0 - smoothstep(uCure - 0.05, uCure + 0.01, rr);
          float dd = (rr - uCure) / 0.045;
          float front = exp(-dd * dd) * uFront;
          totalEmissiveRadiance += uTint * (done * uUV * uHot + front * 3.0);
        }`,
      );
  };
  mat.customProgramCacheKey = () => "L08-cure";
  return mat;
}

/* a ball of light that has a place (recopied from L07/fibre.js): a white heart, a hue around it */
function makeBall(heart, hue) {
  const H2 = (BRAND.H / 2).toFixed(1);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uHeart: { value: new THREE.Color(heart) }, uHue: { value: new THREE.Color(hue) }, uRadius: { value: 1 }, uMinPx: { value: 0 }, uAmount: { value: 0 } },
      vertexShader: /* glsl */ `
        uniform float uRadius, uMinPx; varying vec2 vUv;
        void main() {
          vUv = position.xy;
          vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float r = max(uRadius, uMinPx * max(1.0, -c.z) / (projectionMatrix[1][1] * ${H2}));
          c.xy += position.xy * r;
          gl_Position = projectionMatrix * c;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uHeart, uHue; uniform float uAmount; varying vec2 vUv;
        void main() {
          float r2 = dot(vUv, vUv);
          float core = exp(-r2 / 0.012);
          float body = 0.42 * exp(-r2 / 0.09);
          float tail = 0.15 / (1.0 + r2 / 0.02) * (1.0 - smoothstep(0.45, 1.0, sqrt(r2)));
          gl_FragColor = vec4((uHeart * (core * 2.4) + uHue * (body + tail)) * uAmount, 1.0);
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 7;
  mesh.visible = false;
  return mesh;
}
const shine = (ball, amount, radius, minPx = 0) => {
  ball.visible = amount > 0.004;
  const u = ball.material.uniforms;
  u.uAmount.value = amount;
  u.uRadius.value = radius;
  u.uMinPx.value = minPx;
};

/** A shaft of light falling on the mould (veille): brightest where it lands, soft at its sides, a few slow rays. */
function shaftMat() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uColor: { value: VEILLE.clone() }, uAmt: { value: 0 }, uTime: { value: 0 }, uFall: { value: 0.35 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying float vF;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vF = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmt, uTime, uFall; varying vec2 vUv; varying float vF;
      void main() {
        if (uAmt < 0.003) discard;
        float f = clamp(vF, 0.0, 1.0);
        float h = clamp(vUv.y, 0.0, 1.0);
        float fade = (1.0 - smoothstep(uFall, 1.0, h)) * smoothstep(0.0, 0.05, h);
        float rays = 0.72 + 0.28 * sin(vUv.x * 6.2832 * 9.0 + uTime * 0.35);
        gl_FragColor = vec4(uColor * (uAmt * 0.17 * fade * f * f * rays), 1.0);
      }`,
  });
}
/** A cylinder of light in two halves (the cut removes the one in front). */
function shaft(r, y0, y1, fall = 0.35) {
  const mat = shaftMat();
  mat.uniforms.uFall.value = fall;
  const g = new THREE.Group();
  const halves = PHI.map((p) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, 48, 1, true, p, Math.PI), mat);
    m.position.y = (y0 + y1) / 2;
    m.renderOrder = 6;
    m.frustumCulled = false;
    g.add(m);
    return m;
  });
  return { g, mat, gone: halves[1] };
}

/* ───────────────────────────── the build ───────────────────────────── */

export function buildLentille() {
  const group = new THREE.Group();
  const TEX = rimTexture();
  const rimOf = (k = 0.55) => {
    const m = new THREE.MeshMatcapMaterial({ matcap: TEX, color: INK.clone().multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    m.userData.k = k;
    return m;
  };
  const cuts = [];
  const T = (keys, o) => {
    const t = turned(keys, o);
    cuts.push(t);
    return t;
  };
  const R = rng(808);
  const A = {
    lensApex: new THREE.Object3D(), lensEdge: new THREE.Object3D(), frontFace: new THREE.Object3D(), backFace: new THREE.Object3D(),
    dropTip: new THREE.Object3D(), ring: new THREE.Object3D(), bubble: new THREE.Object3D(), edgeMask: new THREE.Object3D(),
    defect: new THREE.Object3D(), foil: new THREE.Object3D(),
  };
  const LINE_E = { color: BRAND.ink, width: 1.8, opacity: 0.42 };

  /* ═════════ THE LENS — one group per kind ═════════ */
  const lens = new THREE.Group();
  const kindG = [0, 1, 2, 3, 4].map(() => {
    const g = new THREE.Group();
    lens.add(g);
    return g;
  });

  /* SOFT, in three parts that make it whole (the exploded view): front skin, back skin, edge ring. Morph keys: fit 0
     (it hugs the eye), too flat, too steep, flexed */
  const BACKS = [eyeT, backFlat, backSteep, backFlex];
  const softPart = (name) =>
    BACKS.map((b) => {
      const mid = (r) => b(r) + tSoft(r) / 2;
      const top = (r) => b(r) + tSoft(r);
      if (name === "front") return slab(mid, top, RE, { n: 18, round: false });
      if (name === "back") return slab(b, mid, RE, { n: 18, round: false });
      return slab(b, top, R0, { r0: RE, n: 6 });
    });
  const SP = ["front", "back", "ring"].map((name) => {
    const body = gel();
    const rim = rimOf();
    const face = sect();
    const t = T(softPart(name), { seg: 64, body, rim, face });
    const part = new THREE.Group();
    part.add(t.g);
    kindG[KIND.SOFT].add(part);
    return { t, part, body, rim, face };
  });
  // the tears under a lens that does not fit: a meniscus under the lifted edge (fit −1), a pocket under the vault (fit +1)
  const tearMat = () => ({ body: gel(0x9aa4a8, 0.24), rim: rimOf(0.45), face: sect(0xb7c0c3, 0.5) });
  const menM = tearMat();
  const meniscus = T([slab((r) => eyeT(r) - 0.012, (r) => backFlat(r) - 0.006, R0, { n: 18 })], { seg: 64, ...menM });
  const pocM = tearMat();
  const pocket = T([slab((r) => eyeT(r) - 0.012, (r) => backSteep(r) - 0.006, 6.35, { n: 18 })], { seg: 64, ...pocM });
  kindG[KIND.SOFT].add(meniscus.g, pocket.g);
  // where a too-steep lens grips: a signal ring at its edge
  const gripMat = glowA(BRAND.signal, 1.6);
  const gripY = backSteep(R0) + tSoft(R0) / 2;
  const gripWhole = new THREE.Mesh(new THREE.TorusGeometry(R0 - 0.05, 0.13, 8, 96), gripMat);
  const gripHalf = new THREE.Mesh(new THREE.TorusGeometry(R0 - 0.05, 0.13, 8, 48, Math.PI), gripMat);
  for (const m of [gripWhole, gripHalf]) {
    m.rotation.x = -Math.PI / 2;
    m.position.y = gripY;
    m.renderOrder = 5;
    kindG[KIND.SOFT].add(m);
  }
  // named 4: the centre's thickness, lit on the section
  const thickMat = glowA(BRAND.veille, 1.5);
  const thick = new THREE.Mesh(new THREE.BoxGeometry(1.8, SOFT.ct, 0.02), thickMat);
  thick.position.set(0, SAG + SOFT.ct / 2, 0.015);
  thick.renderOrder = 5;
  kindG[KIND.SOFT].add(thick);
  // « sèche… et cassante »: a crack that runs across the front, from one edge to the other (on the front skin)
  const CR = [];
  {
    const p0 = -2.35;
    const p1 = 0.55;
    const ax = R0 * 0.97 * Math.sin(p0);
    const az = R0 * 0.97 * Math.cos(p0);
    const bx = R0 * 0.97 * Math.sin(p1);
    const bz = R0 * 0.97 * Math.cos(p1);
    const lx = -(bz - az);
    const lz = bx - ax;
    const ll = Math.hypot(lx, lz);
    let jag = 0;
    for (let i = 0; i <= 48; i++) {
      const s = i / 48;
      jag = jag * 0.55 + (R() - 0.5) * 0.7;
      const w = jag * Math.sin(Math.PI * s);
      const x = ax + (bx - ax) * s + (lx / ll) * w;
      const z = az + (bz - az) * s + (lz / ll) * w;
      const r = Math.min(R0 - 0.05, Math.hypot(x, z));
      CR.push([x, eyeT(r) + tSoft(r) + 0.025, z]);
    }
  }
  const crack = fatLine(CR, { color: BRAND.signal, width: 3.6, hdr: 2.2 });
  crack.geometry.instanceCount = 0;
  crack.visible = false;
  const crackHead = makeBall(0xffd2c4, BRAND.signal);
  SP[0].part.add(crack, crackHead);

  /* GLASS 1888, PMMA 1949 */
  const glassT = T([slab(backG, (r) => backG(r) + tG(r), RG, { n: 30 })], { seg: 64, body: gel(0x9ca7ab, 0.34, 0.05), rim: rimOf(1.0), face: sect(0xcad1d3, 0.72) });
  kindG[KIND.GLASS].add(glassT.g);
  const pmmaT = T([slab(backP, (r) => backP(r) + tP(r), RP, { n: 20 })], { seg: 64, body: gel(0x96a0a4, 0.4, 0.06), rim: rimOf(1.0), face: sect(0xc6cdcf, 0.78) });
  kindG[KIND.PMMA].add(pmmaT.g);

  /* TORN 1957: the soft lens with its edge torn — three, four tears, signal */
  const TORN_UP = 5.6; // the 1957 mould stands on the bench: its lens (and the lens's frame for TORN) sits this high
  const NOTCH = [[-0.95, 1.6, 0.12], [-0.3, 1.1, 0.09], [0.62, 1.35, 0.1], [2.45, 1.1, 0.09]];
  const notchAt = (phi) => {
    let n = 0;
    for (const [p, depth, w] of NOTCH) {
      let d = Math.abs(phi - p);
      d = Math.min(d, Math.PI * 2 - d);
      const v = 1 - d / w;
      if (v > 0) n = Math.max(n, v * depth * (0.85 + 0.15 * Math.sin(phi * 97)));
    }
    return n;
  };
  const tear = (geo) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      const r = Math.hypot(x, z);
      if (r < 5.0) continue;
      const c = notchAt(Math.atan2(x, z)) * ramp(r, 5.0, R0);
      if (c <= 0) continue;
      p.setX(i, x * ((r - c) / r));
      p.setZ(i, z * ((r - c) / r));
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  };
  const tornBody = gel();
  const tornRim = rimOf(0.85);
  const tornT = T([slab(eyeT, (r) => eyeT(r) + tSoft(r), R0, { n: 24 })], { seg: 96, body: tornBody, rim: tornRim, face: sect(), deform: tear });
  kindG[KIND.TORN].add(tornT.g);
  const tornLines = new THREE.Group();
  for (const [p, , w] of NOTCH) {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const phi = p - w * 1.15 + (2.3 * w * i) / 10;
      const r = R0 + 0.03 - notchAt(phi);
      pts.push([r * Math.sin(phi), eyeT(r) + tSoft(r) + 0.05, r * Math.cos(phi)]);
    }
    tornLines.add(fatLine(pts, { color: BRAND.signal, width: 3.4, hdr: 1.9 }));
    const tip = makeBall(0xffd2c4, BRAND.signal);
    const rt = R0 - notchAt(p) + 0.1;
    tip.position.set(rt * Math.sin(p), eyeT(rt) + tSoft(rt) + 0.12, rt * Math.cos(p));
    shine(tip, 0.85, 1.1, 6);
    tornLines.add(tip);
  }
  kindG[KIND.TORN].add(tornLines);
  kindG[KIND.TORN].position.y = TORN_UP;

  /* GEL (Prague): dry (base) → wet, flatter (it softens) */
  const gelBody = gel(0xc6cac5, 0.86, 0.5);
  const gelRim = rimOf(0.7);
  const gelFace = sect(0xd0d4cf, 0.9);
  const gelT = T(
    [slab(backGel, (r) => backGel(r) + tGel(r), RGL, { n: 16 }), slab((r) => backGel(r) - 0.3 * (1 - (r / RGL) ** 2), (r) => backGel(r) - 0.3 * (1 - (r / RGL) ** 2) + tGel(r) * 1.1, RGL, { n: 16 })],
    { seg: 64, body: gelBody, rim: gelRim, face: gelFace },
  );
  kindG[KIND.GEL].add(gelT.g);

  lens.add(A.lensApex, A.lensEdge, A.frontFace, A.backFace);

  /* ═════════ THE MOULD — FC, BC, the drop, the liquid, the ring; the quartz pair ═════════ */
  const mould = new THREE.Group();
  const plastic = new THREE.Group();
  mould.add(plastic);
  // FC: the cup (its bowl gives the lens's front), the seat where BC closes, the trough the surplus runs into, the lip;
  // and its skirt down to the pallet. Polystyrene, the darkest grey
  const fcBody = opaque(0x3c4347, 0.5);
  const fcFace = opaque(0x6b7377, 0.7);
  const fcPath = [...along((r) => yBot(r) - MOULD.fc.t / 2, RL), [RL + 0.35, YRIM - 0.4], [RL + 0.9, YRIM - 0.4], [7.4, 6.05], [7.9, 5.95], [10.8, 5.95], [11.2, 6.4], [11.2, FLANGE - 0.4]];
  const fcT = T([wall(fcPath, MOULD.fc.t)], { seg: 64, body: fcBody, face: fcFace, edges: LINE_E, shadow: true });
  const fcSkirt = T([wall([[10.4, 5.6], [10.4, 0]], MOULD.fc.t)], { seg: 64, body: fcBody, face: fcFace, edges: LINE_E, shadow: true });
  const fcG = new THREE.Group();
  fcG.add(fcT.g, fcSkirt.g);
  plastic.add(fcG);
  // BC: the dome (its underside gives the lens's back), its flange over the trough, its skirt up. The middle grey
  const bcBody = opaque(0x555d62, 0.45);
  const bcFace = opaque(0x80888c, 0.7);
  const bcPath = [...along((r) => yTop(r) + MOULD.bc.t / 2, RL), [RL + 0.4, 7.6], [9.7, 7.6], [10.0, 8.1], [10.0, Y0 + MOULD.bc.h - 2]];
  const bcT = T([wall(bcPath, MOULD.bc.t)], { seg: 64, body: bcBody, face: bcFace, edges: LINE_E, shadow: true });
  const bcG = new THREE.Group();
  bcG.add(bcT.g);
  plastic.add(bcG);
  // the liquid: one turned solid, four keys — the lens (base), the drop, the settled drop, half-spread
  const U = { uCure: { value: 0 }, uR: { value: RL }, uUV: { value: 0 }, uFront: { value: 0 }, uHot: { value: 1.1 }, uTint: { value: VEILLE } };
  const liqBody = cureable(gel(0xa2aba9, 0.5, 0.08), U);
  const liqRim = rimOf(0.95);
  const liqFace = cureable(sect(0xd4d8d5, 0.92), U);
  const D = MOULD.drop;
  const liqKeys = [
    slab((r) => yBot(r) - Y0, (r) => yTop(r) - Y0, RL, { n: 22 }),
    slab((r) => D - sq(D, r), (r) => D + sq(D, r), D, { n: 22 }),
    slab((r) => yBot(r) - Y0, (r) => yBot(r) - Y0 + HP * Math.pow(clamp01(1 - (r / RP2) ** 2), 0.55), RP2, { n: 22 }),
    slab((r) => yBot(r) - Y0, (r) => yBot(r) - Y0 + (yTop(r) + OFFC / 2 - yBot(r)) * Math.sqrt(clamp01((RMID - r) / 0.6)), RMID, { n: 22 }),
  ];
  const liqT = T(liqKeys, { seg: 64, body: liqBody, rim: liqRim, face: liqFace });
  const liq = new THREE.Group();
  liq.add(liqT.g);
  liq.position.y = Y0;
  plastic.add(liq);
  // the ring of surplus, in FC's trough (it grows as the liquid comes out), and the film that feeds it
  const ringBody = gel(0xa2aba9, 0.6, 0.1);
  const ringRim = rimOf(0.9);
  const ringFace = sect(0xd4d8d5, 0.92);
  const ringProf = (rho) => {
    const lo = [];
    const up = [];
    for (let i = 0; i <= 12; i++) {
      const a = (Math.PI * i) / 12;
      lo.push([MOULD.ring - rho * Math.cos(a), YRING - rho * Math.sin(a)]);
      up.push([MOULD.ring - rho * Math.cos(a), YRING + rho * Math.sin(a)]);
    }
    return prof(lo, up);
  };
  const ringT = T([ringProf(0.03), ringProf(0.42)], { seg: 64, body: ringBody, rim: ringRim, face: ringFace });
  const ringG = new THREE.Group();
  ringG.add(ringT.g);
  plastic.add(ringG);
  const sheetPath = [[RL + 0.05, 7.12], [RL + 0.9, 7.12], [7.5, 6.55], [8.9, 6.5]];
  const sheetShort = sheetPath.map(([r, y], i) => [sheetPath[0][0] + (r - sheetPath[0][0]) * 0.04, i === 0 ? y : 7.12]);
  const sheetBody = gel(0xa2aba9, 0.5, 0.1);
  const sheetFace = sect(0xd4d8d5, 0.85);
  const sheetT = T([wall(sheetShort, 0.18), wall(sheetPath, 0.18)], { seg: 64, body: sheetBody, rim: rimOf(0.6), face: sheetFace });
  plastic.add(sheetT.g);
  // the bubble: a void in the liquid ringed with signal, a light that has a place; with cure 1, a hole
  const bubbleG = new THREE.Group();
  bubbleG.position.set(RB, YB, 0);
  const voidMat = solid(0x0a0c0d, { rough: 0.9, double: true });
  const bubVoid = new THREE.Mesh(new THREE.CircleGeometry(0.75, 32), voidMat);
  bubVoid.scale.set(1, 0.3, 1);
  bubVoid.position.z = 0.02;
  const bubRingMat = glowA(BRAND.signal, 1.4);
  const bubRing = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.9, 40), bubRingMat);
  bubRing.scale.set(1, 0.32, 1);
  bubRing.position.z = 0.03;
  bubRing.renderOrder = 5;
  const bubBall = makeBall(0xffffff, BRAND.signal);
  bubBall.position.z = 0.4;
  bubbleG.add(bubVoid, bubRing, bubBall);
  plastic.add(bubbleG);
  // the UV light on the plastic pair
  const uvShaft = shaft(9.5, yTop(0) + MOULD.bc.t + 0.3, 66, 0.3);
  plastic.add(uvShaft.g);

  // the quartz-and-glass pair: thick, clear, solid; a chrome ring on the upper half; the light through it
  const quartzG = new THREE.Group();
  mould.add(quartzG);
  const qLow = T([slab(() => 0, (r) => (r <= QL ? yQF(r) : QLOW), QR, { n: 28, round: false })], { seg: 64, body: gel(0xaeb7ba, 0.42, 0.05), rim: rimOf(0.75), face: sect(0xc5ccce, 0.5), edges: LINE_E });
  const qUp = T([slab((r) => (r <= QL ? yQB(r) : QLOW + MOULD.gap), () => QTOP, QR, { n: 28, round: false })], { seg: 64, body: gel(0xc9d0d2, 0.34, 0.04), rim: rimOf(0.75), face: sect(0xd3d9db, 0.42), edges: LINE_E });
  const maskT = T([slab(() => QTOP, () => QTOP + 0.6, QR, { r0: QM, n: 10, round: false })], { seg: 64, body: opaque(0xd2d7d9, 0.22, 0.5), face: opaque(0xe0e4e5, 0.3, 0.4), edges: LINE_E, shadow: true });
  const Uq = { uCure: { value: 0 }, uR: { value: QM }, uUV: { value: 0 }, uFront: { value: 0 }, uHot: { value: 0.9 }, uTint: { value: VEILLE } };
  const qLens = T([slab(yQF, yQB, QM, { n: 20, round: false })], { seg: 64, body: cureable(gel(0xa2aba9, 0.55, 0.08), Uq), rim: rimOf(0.9), face: cureable(sect(0xd4d8d5, 0.92), Uq) });
  const qRimBody = gel(0xa2aba9, 0.5, 0.08);
  const qRimFace = sect(0xd4d8d5, 0.9);
  const qRimRim = rimOf(0.8);
  const qRim = T([slab(yQF, yQB, QL, { r0: QM, n: 10, round: false }), slab(yQF, yQB, QM + 0.03, { r0: QM, n: 10, round: false })], { seg: 64, body: qRimBody, rim: qRimRim, face: qRimFace });
  const qWide = shaft(QR, QTOP + 0.6, 62, 0.5);
  const qCol = shaft(QM - 0.04, yQF(0), QTOP, 0.98);
  quartzG.add(qLow.g, qUp.g, maskT.g, qLens.g, qRim.g, qWide.g, qCol.g);

  mould.add(A.dropTip, A.ring, A.bubble, A.edgeMask);
  A.bubble.position.set(RB, YB, 0);

  /* ═════════ SCAN — the cuvette of salt water, the lens in it, the dark field ═════════ */
  const scan = new THREE.Group();
  const cuvBody = gel(0x9aa3a7, 0.5, 0.08);
  const cuvRim = rimOf(0.8);
  const cuvFace = sect(0xb9c1c4, 0.6);
  const cuvT = T([wall([[0, 0.3], [19.2, 0.3], [19.7, 0.8], [19.7, 7.0]], 0.6)], { seg: 64, body: cuvBody, rim: cuvRim, face: cuvFace });
  const waterBody = gel(0x8fa0a6, 0.16, 0.04);
  const waterRim = rimOf(0.35);
  const waterFace = sect(0xaab4b8, 0.25);
  const waterT = T([slab(() => 0.6, () => 6.2, 19.4, { n: 8, round: false })], { seg: 64, body: waterBody, rim: waterRim, face: waterFace });
  const stopMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false });
  const stop = new THREE.Mesh(new THREE.CircleGeometry(19.6, 64).rotateX(-Math.PI / 2), stopMat);
  stop.position.y = 0.05;
  stop.renderOrder = 0;
  scan.add(stop, cuvT.g, waterT.g);
  const sLens = new THREE.Group();
  sLens.position.y = 0.62 - eyeT(R0) + 0.02;
  const sBody = gel();
  const sRim = rimOf(0.85);
  const sFace = sect();
  const sT = T([slab(eyeT, (r) => eyeT(r) + tSoft(r), R0, { n: 24 })], { seg: 64, body: sBody, rim: sRim, face: sFace });
  sLens.add(sT.g);
  const ringY = eyeT(R0) + tSoft(R0) / 2;
  const darkMat = glowA(BRAND.veille, 2.2);
  const dRing = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.02, 0.13, 8, 128).rotateX(-Math.PI / 2), darkMat);
  const dHalf = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.02, 0.13, 8, 64, Math.PI).rotateX(-Math.PI / 2), darkMat);
  const GAP = 0.42;
  const dBroken = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.02, 0.13, 8, 128, Math.PI * 2 - GAP).rotateX(-Math.PI / 2).rotateY(-2.005), darkMat);
  for (const m of [dRing, dHalf, dBroken]) {
    m.position.y = ringY;
    m.renderOrder = 5;
    sLens.add(m);
  }
  const DEF = [null, [2.1, 0, -1.7], [-2.3, 0, 1.9], [-0.6 * (R0 + 0.02), ringY, 0.8 * (R0 + 0.02)]];
  for (let i = 1; i <= 2; i++) DEF[i][1] = eyeT(Math.hypot(DEF[i][0], DEF[i][2])) + tSoft(Math.hypot(DEF[i][0], DEF[i][2])) + 0.08;
  const defBall = makeBall(0xffcab8, BRAND.signal);
  const dust = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), solid(0x2a2e30, { rough: 0.9 }));
  dust.scale.set(1.3, 0.6, 0.9);
  dust.position.set(DEF[2][0], DEF[2][1] - 0.04, DEF[2][2]);
  sLens.add(defBall, dust, A.defect);
  scan.add(sLens);

  /* ═════════ PACK — the blister ═════════ */
  const pack = new THREE.Group();
  const rrect = (x0, z0, x1, z1, r) => {
    const s = new THREE.Shape();
    s.moveTo(x0 + r, z0);
    s.lineTo(x1 - r, z0);
    s.absarc(x1 - r, z0 + r, r, -Math.PI / 2, 0);
    s.lineTo(x1, z1 - r);
    s.absarc(x1 - r, z1 - r, r, 0, Math.PI / 2);
    s.lineTo(x0 + r, z1);
    s.absarc(x0 + r, z1 - r, r, Math.PI / 2, Math.PI);
    s.lineTo(x0, z0 + r);
    s.absarc(x0 + r, z0 + r, r, Math.PI, Math.PI * 1.5);
    return s;
  };
  const cupMat = solid(0x8a9397, { rough: 0.3, coat: 0.5, opacity: 0.78, double: true });
  cupMat.depthWrite = false;
  cupMat.userData.depthWrite = false;
  const flangeShape = rrect(-14, -13, 21, 13, 3.2);
  const hole = new THREE.Path();
  hole.absarc(0, 0, 10.7, 0, Math.PI * 2, true);
  flangeShape.holes.push(hole);
  const flangeGeo = plate(flangeShape, 0.5, { bevel: 0.15 });
  const flange = new THREE.Mesh(flangeGeo, cupMat);
  flange.rotation.x = -Math.PI / 2;
  flange.position.y = 6.0;
  flange.add(edgesOf(flangeGeo, LINE_E));
  const wellP = wall([[0, 0.25], [6.3, 0.25], [10.45, 6.05]], 0.5);
  const wellGeo = new THREE.LatheGeometry(loop(wellP), 96);
  const well = new THREE.Mesh(wellGeo, cupMat);
  well.add(edgesOf(wellGeo, LINE_E));
  pack.add(flange, well);
  const innerR = (y) => 6.1 + 0.7155 * (y - 0.4) - 0.06;
  const salLo = (r) => (r <= 6.17 ? 0.5 : 0.43 + (r - 6.1) / 0.7155);
  const salBody = gel(0x93a3a9, 0.22, 0.04);
  const salRim = rimOf(0.45);
  const salT = turned([slab(salLo, () => 5.7, innerR(5.7), { n: 14, round: false }), slab(salLo, () => 1.0, innerR(1.0), { n: 14, round: false })], { seg: 64, body: salBody, rim: salRim });
  salT.cut(false);
  pack.add(salT.g);
  const pLens = new THREE.Group();
  pLens.rotation.x = Math.PI;
  const pBody = gel();
  const pRim = rimOf(0.85);
  const pT = turned([slab(eyeT, (r) => eyeT(r) + tSoft(r), R0, { n: 24 })], { seg: 64, body: pBody, rim: pRim });
  pT.cut(false);
  pLens.add(pT.g);
  pack.add(pLens);
  const foilG = new THREE.Group();
  const foilGeo = plate(rrect(-14, -13, 21, 13, 3.2), 0.22, { bevel: 0.08 });
  const foilMat = solid(0xc4c9cb, { rough: 0.3, metal: 0.45, double: true });
  const foilM = new THREE.Mesh(foilGeo, foilMat);
  foilM.rotation.x = -Math.PI / 2;
  foilM.position.y = 6.5;
  foilM.castShadow = true;
  foilM.add(edgesOf(foilGeo, { ...LINE_E, color: 0x1d2226, opacity: 0.5 }));
  const sealMat = solid(0x8b9295, { rough: 0.45, metal: 0.35, opacity: 0, double: true });
  sealMat.depthWrite = false;
  const seal = new THREE.Mesh(new THREE.RingGeometry(11.0, 12.6, 72).rotateX(-Math.PI / 2), sealMat);
  seal.position.y = 6.74;
  // pierced: a torn hole in the foil, the cup cracked down its side (signal)
  const HX = -3.0;
  const HZ = 3.6;
  const holeShape = new THREE.Shape();
  const HOLE = [];
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2;
    const r = 2.6 * (0.7 + 0.55 * R());
    HOLE.push([r * Math.cos(a), r * Math.sin(a)]);
  }
  holeShape.setFromPoints(HOLE.map(([x, y]) => new THREE.Vector2(x, y)));
  const holeM = new THREE.Mesh(new THREE.ShapeGeometry(holeShape).rotateX(-Math.PI / 2), solid(0x050607, { rough: 0.95, double: true }));
  holeM.position.set(HX, 6.76, HZ);
  const holeLine = fatLine([...HOLE, HOLE[0]].map(([x, y]) => [HX + x, 6.79, HZ - y]), { color: BRAND.signal, width: 3.4, hdr: 1.9 });
  const holeBall = makeBall(0xffffff, BRAND.signal);
  holeBall.position.set(HX, 7.3, HZ);
  const pierceG = new THREE.Group();
  pierceG.add(holeM, holeLine, holeBall);
  foilG.add(foilM, seal, pierceG, A.foil);
  A.foil.position.set(0, 6.75, 0);
  pack.add(foilG);
  const CRK = [];
  {
    const dx = -0.53;
    const dz = 0.85;
    let j = 0;
    for (let i = 0; i <= 22; i++) {
      const y = 5.9 - (5.3 * i) / 22;
      const r = 6.3 + (y - 0.25) * (4.15 / 5.8) + 0.32;
      j = j * 0.5 + (R() - 0.5) * 0.6;
      CRK.push([dx * r + dz * j, y, dz * r - dx * j]);
    }
  }
  const cupCrack = fatLine(CRK, { color: BRAND.signal, width: 3.4, hdr: 1.9 });
  pack.add(cupCrack);

  /* ═════════ BENCH — the paper, the Prague dish, the 1957 mould ═════════ */
  const bench = new THREE.Group();
  const YC = LENS.at[1] + SAG + SOFT.ct / 2; // the lens's centre, on the bench
  const paperGeo = box(PAPER.w, PAPER.t, PAPER.l, 0.04, 2);
  const paper = new THREE.Mesh(paperGeo, solid(0xd8d5cc, { rough: 0.92 }));
  paper.position.set(PAPER.at[0], YC, -PAPER.l / 2); // its cut edge in the plane z = 0, level with the lens's centre
  paper.castShadow = true;
  paper.add(edgesOf(paperGeo, { color: 0x1d2226, width: 1.8, opacity: 0.6 }));
  const dish = new THREE.Group();
  dish.position.set(GEL.at[0], 0, GEL.at[2]);
  const dishBody = gel(0xb4bcbf, 0.32, 0.04);
  const dishT = turned([wall([[0, GEL.at[1] - 0.4], [GEL.dish / 2 - 0.4, GEL.at[1] - 0.4], [GEL.dish / 2, GEL.at[1]], [GEL.dish / 2, GEL.at[1] + 3.2]], 0.8)], { seg: 64, body: dishBody, rim: rimOf(0.8), edges: LINE_E });
  dishT.cut(false);
  const dWaterBody = gel(0x93a3a9, 0.2, 0.04);
  const dWater = turned([slab(() => 0, () => 2.6, GEL.dish / 2 - 0.42, { n: 8, round: false })], { seg: 64, body: dWaterBody, rim: rimOf(0.4) });
  dWater.cut(false);
  dWater.g.position.y = GEL.at[1] + 0.02;
  dish.add(dishT.g, dWater.g);
  const torn = new THREE.Group();
  torn.position.set(TORN.at[0], TORN.at[1] + TORN_UP, TORN.at[2]);
  const MR = TORN.mould / 2;
  const lowProf = [[0, -5.5], [MR, -5.5], [MR, 0], [R0 + 0.35, 0], ...along((r) => eyeT(r) - 0.02, R0 + 0.1, 16).reverse()].map(([r, y]) => [r, y]);
  const lowGeo = lathe(lowProf, 96, { bevel: 0.2 });
  const tornLow = new THREE.Mesh(lowGeo, opaque(0x7c8488, 0.45, 0.25));
  tornLow.castShadow = tornLow.receiveShadow = true;
  tornLow.add(edgesOf(lowGeo, LINE_E));
  const lidProf = [...along((r) => eyeT(r) + tSoft(r) + 0.04, R0 + 0.1, 16), [R0 + 0.35, 0.02], [MR, 0.02], [MR, 6], [0, 6]];
  const lidGeo = lathe(lidProf, 96, { bevel: 0.2 });
  const lidMesh = new THREE.Mesh(lidGeo, opaque(0x8d9599, 0.45, 0.25));
  lidMesh.castShadow = lidMesh.receiveShadow = true;
  lidMesh.add(edgesOf(lidGeo, LINE_E));
  lidMesh.position.z = MR;
  const hinge = new THREE.Group();
  hinge.position.z = -MR;
  hinge.add(lidMesh);
  torn.add(tornLow, hinge);
  bench.add(paper, dish, torn);

  /* ═════════ the update ═════════ */
  const P0 = [0, 0, 0];
  return {
    group, lens, mould, scan, pack, bench, A,
    update(S, time, px) {
      const set = Math.round(S.set);
      const item = Math.round(S.item);
      const k = Math.round(S.kind);
      const cut = S.cut > 0.5;
      for (let i = 0; i < cuts.length; i++) cuts[i].cut(cut);
      const minPx = 4;

      /* ── the lens ── */
      for (let i = 0; i < 5; i++) kindG[i].visible = i === k;
      const dry = clamp01(S.dry);
      if (k === KIND.SOFT || k === KIND.TORN) lens.scale.setScalar(1 - (1 - SOFT.dry) * dry);
      else if (k === KIND.GEL) lens.scale.setScalar(0.85 + 0.15 * (1 - dry));
      else lens.scale.setScalar(1);
      if (k === KIND.SOFT) {
        const e1 = ease(ramp(S.explode, 0, 0.8));
        const e2 = ease(ramp(S.explode, 0.1, 0.9));
        const e3 = ease(ramp(S.explode, 0.2, 1));
        SP[0].part.position.y = LENS.lift * e1;
        SP[1].part.position.y = -LENS.lift * e2;
        const rs = 1 + (LENS.ring * e3) / R0;
        SP[2].part.scale.set(rs, 1, rs);
        const flat = clamp01(-S.fit);
        const steep = clamp01(S.fit);
        const nm = Math.round(S.named);
        const flex = set === SET.BANC && S.explode < 0.01 && !cut && nm === 0 ? (1 - dry) * 0.6 * (0.5 + 0.5 * Math.sin(time * 1.85)) : 0;
        for (let i = 0; i < 3; i++) {
          const p = SP[i];
          p.t.infl[0] = flat;
          p.t.infl[1] = steep;
          p.t.infl[2] = flex;
          const lit = nm === i + 1;
          const dim = nm > 0 && !lit ? 0.45 : 1;
          p.body.color.lerpColors(C_GEL, C_DRY, dry);
          p.body.opacity = (0.34 + 0.38 * dry) * dim;
          p.body.roughness = 0.12 + 0.3 * dry;
          p.body.clearcoat = 1 - 0.7 * dry;
          p.body.emissive.copy(VEILLE).multiplyScalar(lit ? 0.3 : 0);
          if (lit) p.rim.color.copy(VEILLE).multiplyScalar(1.5);
          else p.rim.color.copy(INK).multiplyScalar(0.55 * dim * (1 - 0.45 * dry));
          p.face.opacity = 0.82 * dim;
          p.face.emissive.copy(VEILLE).multiplyScalar(lit ? 0.5 : 0);
        }
        const mA = smooth(-S.fit, 0.45, 1);
        meniscus.g.visible = mA > 0.004;
        menM.body.opacity = 0.24 * mA;
        menM.face.opacity = 0.5 * mA;
        menM.rim.color.copy(INK).multiplyScalar(0.45 * mA);
        const pA = smooth(S.fit, 0.45, 1);
        pocket.g.visible = pA > 0.004;
        pocM.body.opacity = 0.24 * pA;
        pocM.face.opacity = 0.5 * pA;
        pocM.rim.color.copy(INK).multiplyScalar(0.45 * pA);
        gripWhole.visible = pA > 0.004 && !cut;
        gripHalf.visible = pA > 0.004 && cut;
        setGlow(gripMat, 1.6 * pA);
        thick.visible = nm === 4 && cut;
        const cr = S.crack * smooth(dry, 0.3, 0.8);
        crack.visible = cr > 0.005;
        const nSeg = Math.min(CR.length - 1, Math.round(cr * (CR.length - 1)));
        crack.geometry.instanceCount = nSeg;
        const hp = CR[nSeg];
        crackHead.position.set(hp[0], hp[1] + 0.05, hp[2]);
        shine(crackHead, cr > 0.005 && cr < 0.995 ? 1.2 : 0, 0.9, 9);
        A.lensApex.position.set(0, SAG + SOFT.ct + LENS.lift * e1, 0);
        A.lensEdge.position.set(R0 * rs + 0.03, eyeT(R0) + 0.03, 0);
        A.frontFace.position.set(-2.5, eyeT(2.9) + tSoft(2.9) + LENS.lift * e1, 1.5);
        A.backFace.position.set(-2.5, eyeT(2.9) - LENS.lift * e2, 1.5);
      } else if (k === KIND.GLASS) {
        A.lensApex.position.set(0, backG(0) + tG(0), 0);
        A.lensEdge.position.set(RG, backG(RG) + 0.2, 0);
        A.frontFace.position.set(-4, backG(4.6) + tG(4.6), 1.5);
        A.backFace.position.set(-4, backG(4.6), 1.5);
      } else if (k === KIND.PMMA) {
        A.lensApex.position.set(0, backP(0) + tP(0), 0);
        A.lensEdge.position.set(RP, backP(RP) + 0.06, 0);
        A.frontFace.position.set(-1.8, backP(2.2) + tP(2.2), 1.0);
        A.backFace.position.set(-1.8, backP(2.2), 1.0);
      } else if (k === KIND.TORN) {
        tornLines.visible = !cut;
        tornBody.color.lerpColors(C_GEL, C_DRY, dry);
        A.lensApex.position.set(0, SAG + SOFT.ct + TORN_UP, 0);
        A.lensEdge.position.set(R0 * Math.sin(-0.95) * 0.8, eyeT(R0) + 0.05 + TORN_UP, R0 * Math.cos(-0.95) * 0.8); // the biggest tear
        A.frontFace.position.set(-2.5, eyeT(2.9) + tSoft(2.9) + TORN_UP, 1.5);
        A.backFace.position.set(-2.5, eyeT(2.9) + TORN_UP, 1.5);
      } else {
        const wet = 1 - dry;
        gelT.infl[0] = wet;
        gelBody.color.lerpColors(C_MILK, C_GEL, wet);
        gelBody.opacity = 0.86 - 0.6 * wet;
        gelBody.roughness = 0.5 - 0.38 * wet;
        gelRim.color.copy(INK).multiplyScalar(0.55 + 0.35 * wet);
        gelFace.color.lerpColors(C_MILK, C_GEL, wet * 0.6);
        A.lensApex.position.set(0, backGel(0) + tGel(0) - 0.3 * wet, 0);
        A.lensEdge.position.set(RGL, 0.15, 0);
        A.frontFace.position.set(-2, backGel(2) + tGel(2), 1);
        A.backFace.position.set(-2, backGel(2), 1);
      }

      /* ── the mould ── */
      const q = S.quartz > 0.5;
      const moved = S.scan > 0.5 || S.dark > 0.01 || S.blister > 0.01;
      const onBench = set === SET.BANC;
      mould.scale.setScalar(onBench ? 3 : 1);
      plastic.visible = !q && !moved;
      quartzG.visible = q;
      fcG.visible = S.fc > 0.5;
      bcG.visible = S.bc > 0.5;
      const c = clamp01(S.close);
      const sp = ramp(c, 0.45, 0.9);
      const up = onBench ? 16 : MOULD.bc.up;
      const off = c < 0.45 ? OFFC + (up - OFFC) * (1 - c / 0.45) * (1 - c / 0.45) : OFFC * (1 - sp);
      const lift = 34 * ease(clamp01(S.demold));
      bcG.position.y = off + lift;
      const uv = clamp01(S.uv);
      const heat = clamp01(S.heat);
      bcBody.emissive.setRGB(INK.r * 0.42 * heat + VEILLE.r * 0.05 * uv, INK.g * 0.36 * heat + VEILLE.g * 0.05 * uv, INK.b * 0.26 * heat + VEILLE.b * 0.05 * uv);
      bcFace.emissive.copy(bcBody.emissive);
      fcBody.emissive.copy(VEILLE).multiplyScalar(0.03 * uv);
      // the drop, then the liquid
      const d = clamp01(S.dose);
      liq.visible = d > 0.01 && !q;
      let wD = 0;
      let wP = 0;
      let wM = 0;
      let sx = 1;
      let sy = 1;
      let py = Y0;
      if (d < 0.6) {
        wD = 1;
        if (d < 0.14) {
          sx = Math.max(0.05, ease(d / 0.14));
          sy = sx * 1.12;
          py = TIP - 2 * D * sy;
        } else if (d < 0.2) {
          const u = (d - 0.14) / 0.06;
          sy = 1.12 + 0.3 * u;
          sx = 1 / Math.sqrt(sy);
          py = TIP - 2 * D * sy - 0.8 * u;
        } else {
          const u = (d - 0.2) / 0.4;
          sy = 1.3 + 0.25 * u;
          sx = 1 / Math.sqrt(sy);
          const c0 = TIP - 0.8 - D * 1.42;
          const c1 = Y0 + D;
          py = Math.max(Y0, c0 - (c0 - c1) * Math.pow(u, 1.6) - D * sy);
        }
      } else if (d < 0.72) {
        const v = (d - 0.6) / 0.12;
        const w = ease(v);
        wD = 1 - w;
        wP = w;
        sy = 1 - 0.3 * Math.sin(Math.PI * v);
        sx = 1 + 0.16 * Math.sin(Math.PI * v);
      } else {
        const v = (d - 0.72) / 0.28;
        const wob = Math.sin(v * Math.PI * 5) * (1 - v) * (1 - v);
        sy = 1 + 0.1 * wob;
        sx = 1 - 0.05 * wob;
        if (sp <= 0) wP = 1;
        else if (sp < 0.5) {
          wP = 1 - 2 * sp;
          wM = 2 * sp;
        } else wM = 2 - 2 * sp;
      }
      liqT.infl[0] = wD;
      liqT.infl[1] = wP;
      liqT.infl[2] = wM;
      const sw = ease(clamp01(S.swell));
      const grow = 1 + (1 / DRY - 1) * sw;
      liq.scale.set(sx * grow, sy * grow, sx * grow);
      liq.position.y = py + 7.5 * sw + 0.25 * Math.sin(time * 1.3) * sw;
      liq.rotation.z = 0.035 * Math.sin(time * 0.9) * sw;
      const cure = clamp01(S.cure);
      U.uCure.value = cure;
      U.uUV.value = uv;
      U.uFront.value = cure > 0.001 && cure < 0.999 ? Math.sqrt(Math.sin(Math.PI * cure)) : 0;
      liqBody.color.lerpColors(C_LIQ, C_GEL, cure);
      liqRim.color.copy(INK).multiplyScalar(0.95 - 0.15 * cure);
      A.dropTip.position.set(0, d < 0.6 ? py + 2 * D * sy : liq.position.y + (wP * HP + wM * (OFFC / 2 + tM(0)) + (1 - wD - wP - wM) * tM(0)) * sy * grow, 0);
      // the surplus: its film, then its ring (it goes up with BC)
      const settled = d >= 0.72;
      const rg = settled ? ramp(c, 0.78, 1) : 0;
      ringT.infl[0] = ease(rg);
      ringG.visible = rg > 0.005 && (S.bc > 0.5 || S.demold < 0.5); // BC gone after the demould: the ring must not float
      ringG.position.y = lift;
      ringBody.emissive.copy(VEILLE).multiplyScalar(0.45 * uv * cure);
      const sheetOn = rg > 0.01 && rg < 0.97 && lift < 0.01;
      sheetT.g.visible = sheetOn;
      sheetT.infl[0] = smooth(rg, 0, 0.7);
      sheetBody.opacity = 0.5 * (1 - smooth(rg, 0.82, 0.97));
      sheetFace.opacity = 0.85 * (1 - smooth(rg, 0.82, 0.97));
      A.ring.position.set(MOULD.ring, YRING + lift, 0);
      // the bubble, then the hole
      const b = clamp01(S.bubble);
      bubbleG.visible = b > 0.01 && settled && sw < 0.01 && !q;
      const holeK = smooth(cure, RB / RL - 0.06, RB / RL + 0.06);
      bubVoid.scale.set(b, 0.3 * b, 1);
      setGlow(bubRingMat, 1.4 * b * (0.6 + 0.7 * holeK));
      shine(bubBall, b * (1 - 0.55 * holeK), 1.7, minPx);
      // the UV
      uvShaft.mat.uniforms.uAmt.value = uv;
      uvShaft.mat.uniforms.uTime.value = time;
      uvShaft.gone.visible = !cut;
      uvShaft.g.visible = uv > 0.003;
      // the quartz pair
      const mk = clamp01(S.mask);
      Uq.uCure.value = mk;
      Uq.uUV.value = mk;
      Uq.uFront.value = mk > 0.001 && mk < 0.999 ? Math.sqrt(Math.sin(Math.PI * mk)) : 0;
      const rn = clamp01(S.rinse);
      qRim.infl[0] = ease(rn);
      const rA = 1 - smooth(rn, 0.6, 1);
      qRim.g.visible = rA > 0.004;
      qRimBody.opacity = 0.5 * rA;
      qRimFace.opacity = 0.9 * rA;
      qRimRim.color.copy(INK).multiplyScalar(0.8 * rA);
      qWide.mat.uniforms.uAmt.value = mk;
      qWide.mat.uniforms.uTime.value = time;
      qCol.mat.uniforms.uAmt.value = 1.5 * mk;
      qCol.mat.uniforms.uTime.value = time;
      qWide.gone.visible = !cut;
      qCol.gone.visible = !cut;
      qWide.g.visible = mk > 0.003;
      qCol.g.visible = mk > 0.003;
      if (q) A.edgeMask.position.set(QM, (yQF(QM) + yQB(QM)) / 2, 0);
      else A.edgeMask.position.set(RL, YRIM - 0.1, 0);

      /* ── the scan ── */
      const dk = clamp01(S.dark);
      scan.visible = S.scan > 0.01 || dk > 0.01;
      sLens.visible = !(S.reject > 0.04); // the reject: only the lens leaves (machines.js flies its copy to the bin)
      if (scan.visible) {
        sBody.color.lerpColors(C_GEL, C_DARK, dk);
        sBody.opacity = 0.34 + 0.56 * dk;
        sBody.clearcoat = 1 - 0.75 * dk;
        sBody.envMapIntensity = 0.7 * (1 - 0.9 * dk);
        stopMat.opacity = dk;
        stop.visible = dk > 0.004;
        sRim.color.copy(INK).multiplyScalar(0.55 - 0.5 * dk);
        sFace.color.lerpColors(C_GEL, C_DARK, dk);
        cuvBody.opacity = 0.5 * (1 - 0.85 * dk);
        cuvRim.color.copy(INK).multiplyScalar(0.8 * (1 - 0.9 * dk));
        cuvFace.opacity = 0.6 * (1 - 0.8 * dk);
        waterBody.opacity = 0.16 * (1 - dk);
        waterRim.color.copy(INK).multiplyScalar(0.35 * (1 - dk));
        waterFace.opacity = 0.25 * (1 - dk);
        const df = Math.round(S.defect);
        setGlow(darkMat, 2.2 * dk);
        dRing.visible = !cut && df !== 3 && dk > 0.004;
        dBroken.visible = !cut && df === 3 && dk > 0.004;
        dHalf.visible = cut && dk > 0.004;
        dust.visible = df === 2;
        const dp = df >= 1 && df <= 3 ? DEF[df] : P0;
        defBall.position.set(dp[0], dp[1] + 0.1, dp[2]);
        A.defect.position.set(dp[0], dp[1], dp[2]);
        shine(defBall, df >= 1 && df <= 3 ? dk * (df === 3 ? 1.6 : 1.45) : 0, df === 3 ? 2.6 : 2.2, 10);
        sLens.position.x = 0.6 * Math.sin(time * 0.31);
        sLens.position.z = 0.4 * Math.cos(time * 0.23);
        sLens.rotation.y = 0.05 * Math.sin(time * 0.17);
      }

      /* ── the blister ── */
      const bl = clamp01(S.blister);
      pack.visible = bl > 0.01;
      if (pack.visible) {
        cupMat.opacity = 0.78 * smooth(bl, 0, 0.35);
        pLens.position.y = 0.52 + SAG + SOFT.ct + (1 - ease(ramp(bl, 0.2, 1))) * 14;
        pLens.visible = bl > 0.2;
        const sa = clamp01(S.saline);
        salT.g.visible = sa > 0.01;
        salT.infl[0] = 1 - ease(sa);
        salBody.opacity = 0.22 * smooth(sa, 0, 0.15);
        salRim.color.copy(INK).multiplyScalar(0.45 * smooth(sa, 0, 0.15));
        const f = clamp01(S.foil);
        foilG.visible = f > 0.01;
        foilG.position.y = (1 - ease(ramp(f, 0, 0.65))) * 16;
        const sl = ramp(f, 0.7, 1);
        sealMat.opacity = sl;
        sealMat.emissive.copy(INK).multiplyScalar(0.25 * Math.sin(Math.PI * sl));
        const pr = clamp01(S.pierce);
        pierceG.visible = pr > 0.01 && f > 0.5;
        holeLine.material.opacity = pr;
        shine(holeBall, pr, 2.4, 10);
        cupCrack.visible = pr > 0.01;
        cupCrack.material.opacity = pr;
      }

      /* ── the bench ── */
      paper.visible = onBench && item === ITEM.LENS && Math.round(S.named) === 4;
      dish.visible = onBench && item === ITEM.GEL;
      if (dish.visible) {
        const wa = clamp01(S.bath);
        dWater.g.visible = wa > 0.01;
        dWater.g.scale.y = Math.max(0.01, ease(wa));
      }
      torn.visible = onBench && item === ITEM.TORN;
      hinge.rotation.x = -1.83 * ease(clamp01(S.demold));
    },
  };
}
