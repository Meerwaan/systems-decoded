// DOSSIER 078 — THE CAR: 067's hero imported AS IS and wrapped (its file is online: never touched), plus what moves: the
// two wipers on the glass, their motor and linkage under the cowl, the cowl panel, the water on the windscreen, the wiper
// stalk and your right hand. Brief: docs/078-decors.md › voiture.js; journal docs/journal/078-voiture.md.
//
//   buildVoiture({ env }) → { root, body, A, update(p, time, px) }
//     root    added to the scene by world.js: 067's root, at z = −exit (plan.js frame at exit 0)
//     body    067's body (the CAR's frame): world.js parents capteur.js's group to it
//     env     lavage.js's panorama (null: 067's own street stays) — every material of the car that has an envMap takes it,
//             and the water samples it (a procedural bay when null)
//     A       067's anchors + pivotL, pivotR (the wipers' pivots), bladeL, bladeR (the blades' middles, they follow),
//             motor (the wiper motor), stalk (its ring), thumb (your thumb's tip), screenMid (the glass's middle, outside)
//     update  sixteen times a frame, nothing allocated. Reads ONLY:
//               exit xray cowl driver wipe motor wet flood stalk thumb jets foam bay
//
// THE GLASS IS MEASURED, NOT ASSUMED: at build, 067's skin is sampled by rays along the glass's normal into a height map
// (a, b: cm across x and up the glass from SCREEN.bottom; n: cm along N). The real windscreen crowns 6 cm toward the
// pillars: the blades are re-bent onto it every frame (a real blade flexes), the water is a skin lifted 2.2 mm off the
// real triangles. The pivots sit on the cowl strip between the bonnet's edge and the glass (the plan's points were on
// the bonnet: journal).
// THE WATER (one shader, the image of the film): beads (cells, a lens each: the bright exit bent through them, a dark rim),
// rivulets running down, a sheet with flowing ripples (`flood` 1: « noient »), the wet veil that dulls the outside, foam
// sliding down — and behind each blade its arc wiped clear, re-wetting with the time since the blade passed (computed from
// `wipe` exactly: the blade's own law), the bead of water it pushes ahead of it. Below ~3 px a bead fades into its average.
// Three colours: veille marks only what changes state — the motor (`motor`) and the AUTO notch on the stalk's ring (`stalk`).
import * as THREE from "three";
import { solid, glow, glass, asShell, box, lathe, anchor, setGlow } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { buildVoiture as build067 } from "../../067-freinage-urgence/src/voiture.js";
import { SCREEN, U, RAKE, WIPER } from "./plan.js";

const DEG = Math.PI / 180;
const VEILLE = 0x5cffb0, INK = 0xe9e4d8;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const mix = (a, b, u) => a + (b - a) * u;
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/* ═══════════════════ the glass's frame G: origin SCREEN.bottom, x = a (the car's x), y = n (N), z = b (U) ═══════════════════ */
const B0 = SCREEN.bottom;
/** The glass's OUTWARD normal (up and forward: what RAKE maps local +y to). plan.js's N is its opposite (journal). */
const NO = [0, U[2], -U[1]];
const fromG = (a, n, b) => [a, B0[1] + n * NO[1] + b * U[1], B0[2] + n * NO[2] + b * U[2]];
const toG = (x, y, z) => { const dy = y - B0[1], dz = z - B0[2]; return [x, dy * NO[1] + dz * NO[2], dy * U[1] + dz * U[2]]; };

/** The wipers (measured on 067's skin; plan.js differs, journal › À changer ailleurs). a, b in G; arm, blade in cm. */
const WIP = [
  { piv: [8, 5.6], arm: WIPER.arm[0], blade: WIPER.blade[0], sweep: 64 * DEG }, // the driver's
  { piv: [68, 5.0], arm: WIPER.arm[1], blade: WIPER.blade[1], sweep: 70 * DEG }, // the passenger's
];
const TH0 = 6 * DEG; //         parked: the blades rest on the cowl's lip, a little up the glass
const LIFT = 0.15; //           the rubber's foot over the glass (the water skin is at 0.22: the blade's footprint is masked)
/** The blades' angle (radians, from parked along −a, toward +b) for a wipe phase in cycles. */
const angleOf = (w, i) => TH0 + WIP[i].sweep * 0.5 * (1 - Math.cos(2 * Math.PI * w));

/** The stalk on the column's right: its root on the column's shroud (067's column: hub [−38, 95, −28.4], axis [0, .42, .91]). */
const STK = { base: V(-35, 91.2, -36.6), dir: V(1, 0.06, -0.18).normalize(), ring: [12.4, 14.8], len: 16.2, auto: 38 * DEG };

/* ═══════════════════════════════ the height map of 067's skin over the windscreen ═══════════════════════════════ */
const HM = { a0: -96, da: 3, na: 65, b0: -18, db: 2.5, nb: 45 };
function surveySkin(pieces, glassMat) {
  // the skin's triangles round the windscreen, the cowl and the bonnet (body frame), sorted by what they are
  const all = [], water = [], waterN = [], waterKind = [];
  const pa = V(), pb = V(), pc = V(), e1 = V(), e2 = V(), fn = V(), na = V();
  for (const mesh of pieces) {
    const g = mesh.geometry, P = g.attributes.position, NR = g.attributes.normal, I = g.index;
    const groups = g.groups.length ? g.groups : [{ start: 0, count: I ? I.count : P.count, materialIndex: 0 }];
    const isBonnet = mesh.userData.piece === "bonnet", isBody = mesh.userData.piece === "body";
    for (const gr of groups) {
      const glassy = [mesh.material].flat()[gr.materialIndex] === glassMat;
      for (let k = gr.start; k < gr.start + gr.count; k += 3) {
        const ix = [I ? I.getX(k) : k, I ? I.getX(k + 1) : k + 1, I ? I.getX(k + 2) : k + 2];
        pa.fromBufferAttribute(P, ix[0]); pb.fromBufferAttribute(P, ix[1]); pc.fromBufferAttribute(P, ix[2]);
        const cx = (pa.x + pb.x + pc.x) / 3, cy = (pa.y + pb.y + pc.y) / 3, cz = (pa.z + pb.z + pc.z) / 3;
        if (cz < -215 || cz > -28 || cy < 70 || Math.abs(cx) > 99) continue;
        fn.crossVectors(e1.subVectors(pb, pa), e2.subVectors(pc, pa)).normalize();
        const up = fn.y >= 0 ? 1 : -1; // outward: up (the skin's top is all we sample)
        if (cz > -125) all.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z, pc.x, pc.y, pc.z);
        const dN = up * (fn.y * NO[1] + fn.z * NO[2]);
        let kind = -1;
        if (isBody && glassy && dN > 0.45 && Math.abs(cx) < 84 && cz > -110 && cz < -38) kind = 1; //     the windscreen
        else if (isBonnet && !glassy && up * fn.y > 0.8 && cz < -107) kind = 0; //                        the bonnet's top
        else if (isBody && !glassy && up * fn.y > 0.55 && cz > -110 && cz < -100 && Math.abs(cx) < 80) kind = 0; // the cowl strip
        if (kind < 0) continue;
        for (const j of [0, 1, 2]) {
          const p = j === 0 ? pa : j === 1 ? pb : pc;
          na.fromBufferAttribute(NR, ix[j]);
          if (na.dot(fn) * up < 0) na.negate();
          if (na.dot(fn) < 0) na.copy(fn).multiplyScalar(up);
          water.push(p.x + na.x * 0.22, p.y + na.y * 0.22, p.z + na.z * 0.22);
          waterN.push(na.x, na.y, na.z);
          waterKind.push(kind);
        }
      }
    }
  }
  // the height map: rays along −N onto the skin
  const sub = new THREE.BufferGeometry();
  sub.setAttribute("position", new THREE.Float32BufferAttribute(all, 3));
  const probe = new THREE.Mesh(sub, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  probe.updateMatrixWorld(true);
  const rc = new THREE.Raycaster(), o = V(), d = V(0, -NO[1], -NO[2]), hits = [];
  const h = new Float32Array(HM.na * HM.nb).fill(NaN);
  for (let j = 0; j < HM.nb; j++) for (let i = 0; i < HM.na; i++) {
    const a = HM.a0 + i * HM.da, b = HM.b0 + j * HM.db;
    o.set(...fromG(a, 40, b));
    rc.set(o, d);
    hits.length = 0;
    probe.raycast(rc, hits);
    let best = Infinity;
    for (const x of hits) best = Math.min(best, x.distance);
    if (best < 200) h[j * HM.na + i] = 40 - best;
  }
  // holes (past the pillars, over the roof): the nearest sample of the same column, then of the same row
  for (let i = 0; i < HM.na; i++) for (let j = 0; j < HM.nb; j++) if (Number.isNaN(h[j * HM.na + i])) {
    for (let k = 1; k < HM.nb; k++) {
      const u = h[Math.max(0, j - k) * HM.na + i], v = h[Math.min(HM.nb - 1, j + k) * HM.na + i];
      if (!Number.isNaN(u)) { h[j * HM.na + i] = u; break; }
      if (!Number.isNaN(v)) { h[j * HM.na + i] = v; break; }
    }
  }
  for (let j = 0; j < HM.nb; j++) for (let i = 0; i < HM.na; i++) if (Number.isNaN(h[j * HM.na + i])) {
    for (let k = 1; k < HM.na; k++) {
      const u = h[j * HM.na + Math.max(0, i - k)], v = h[j * HM.na + Math.min(HM.na - 1, i + k)];
      if (!Number.isNaN(u)) { h[j * HM.na + i] = u; break; }
      if (!Number.isNaN(v)) { h[j * HM.na + i] = v; break; }
    }
  }
  for (let k = 0; k < h.length; k++) if (Number.isNaN(h[k])) h[k] = 0;
  sub.dispose();
  const H = (a, b) => {
    const fa = (a - HM.a0) / HM.da, fb = (b - HM.b0) / HM.db;
    const ia = Math.min(HM.na - 2, Math.max(0, Math.floor(fa))), ib = Math.min(HM.nb - 2, Math.max(0, Math.floor(fb)));
    const ta = clamp01(fa - ia), tb = clamp01(fb - ib), r0 = ib * HM.na + ia, r1 = r0 + HM.na;
    return mix(mix(h[r0], h[r0 + 1], ta), mix(h[r1], h[r1 + 1], ta), tb);
  };
  return { H, water, waterN, waterKind };
}

/* ═══════════════════════════════ THE WATER (a skin over the glass, the cowl and the bonnet) ═══════════════════════════════ */
const WATER_VS = /* glsl */ `
  attribute vec2 aP; attribute float aKind;
  varying vec2 vP; varying float vKind; varying vec3 vWN; varying vec3 vWP;
  void main() {
    vP = aP; vKind = aKind;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWP = wp.xyz;
    vWN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`;
const WATER_FS = /* glsl */ `
  uniform float uTime, uWet, uFlood, uFoam, uJets, uBay, uAmount, uPhase, uTh0, uHasEnv;
  uniform vec4 uPiv, uRad; uniform vec2 uSweep;
  uniform vec3 uTa, uTb, uSun;
  uniform sampler2D uEnv;
  varying vec2 vP; varying float vKind; varying vec3 vWN; varying vec3 vWP;
  float h12(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  vec2 h22(vec2 p) { float n = h12(p); return vec2(n, h12(p + n + 17.17)); }
  float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(h12(i), h12(i + vec2(1.0, 0.0)), u.x), mix(h12(i + vec2(0.0, 1.0)), h12(i + vec2(1.0, 1.0)), u.x), u.y); }
  vec3 envAt(vec3 d) {
    d = normalize(d);
    if (uHasEnv > 0.5) {
      vec2 uv = vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31830989 + 0.5);
      return min(texture2D(uEnv, uv).rgb, vec3(24.0));
    }
    // no panorama: a bay — dark walls, white tube rows high on both sides, the open exit ahead (−z), the low sun
    vec3 c = vec3(0.035, 0.04, 0.045) + vec3(0.09) * smoothstep(-0.3, 0.7, d.y);
    float ex = smoothstep(0.8, 0.96, -d.z) * smoothstep(-0.3, 0.0, d.y) * (1.0 - smoothstep(0.3, 0.5, d.y));
    c += vec3(2.2, 2.05, 1.85) * ex;
    float side = smoothstep(0.55, 0.85, abs(d.x)) * smoothstep(0.2, 0.32, d.y) * (1.0 - smoothstep(0.42, 0.55, d.y));
    c += vec3(2.4) * side;
    c += vec3(14.0, 12.0, 9.5) * pow(clamp(dot(d, uSun), 0.0, 1.0), 600.0);
    return c;
  }
  // cycles since blade i last passed this point (99: it never sweeps it); dPhi: the angle from the blade now
  float ageOf(vec2 piv, float r0, float r1, float sw, out float rr, out float dPhi) {
    vec2 q = vP - piv; rr = length(q);
    float phi = atan(q.y, -q.x) - uTh0;
    float th = sw * 0.5 * (1.0 - cos(6.2831853 * uPhase));
    dPhi = phi - th;
    if (rr < r0 - 0.3 || rr > r1 + 0.3 || phi < -0.03 || phi > sw + 0.03) return 99.0;
    float c = clamp(1.0 - 2.0 * clamp(phi, 0.0, sw) / sw, -1.0, 1.0);
    float w0 = acos(c) * 0.15915494;
    float f = fract(uPhase), n = floor(uPhase);
    float last = f >= 1.0 - w0 ? n + 1.0 - w0 : (f >= w0 ? n + w0 : n - w0);
    return max(uPhase - last, 0.0);
  }
  void main() {
    if (uAmount < 0.003) discard;
    bool onGlass = vKind > 0.5;
    float fw = length(fwidth(vP)); // cm per pixel
    // ── the wipers: how long since each blade passed (re-wetting), the bead pushed ahead, the blade's own footprint
    float age = 99.0, ridge = 0.0, foot = 0.0;
    float dir = sin(6.2831853 * uPhase);
    for (int i = 0; i < 2; i++) {
      vec2 piv = i == 0 ? uPiv.xy : uPiv.zw; float r0 = i == 0 ? uRad.x : uRad.z, r1 = i == 0 ? uRad.y : uRad.w;
      float sw = i == 0 ? uSweep.x : uSweep.y;
      float rr, dPhi;
      float a = ageOf(piv, r0, r1, sw, rr, dPhi);
      float inR = smoothstep(r0 - 0.4, r0 + 0.4, rr) * (1.0 - smoothstep(r1 - 0.4, r1 + 0.4, rr));
      if (a < 90.0) age = min(age, mix(99.0, a, inR));
      float s = dPhi * rr * sign(dir);            // cm ahead of the blade along its motion
      foot = max(foot, inR * (1.0 - smoothstep(0.55, 0.95, abs(dPhi * rr))));
      // retouche 15/12: the bead read as white dashes (thinner than a pixel, the tubes in it): widened with the pixel, softer
      float rw = 0.9 + 6.0 * fw * fw;
      ridge = max(ridge, inR * exp(-((s - 1.6) * (s - 1.6)) / rw) * sqrt(0.9 / rw) * smoothstep(0.05, 0.35, abs(dir)));
    }
    if (!onGlass) { age = 99.0; ridge = 0.0; foot = 0.0; }
    float rate = 0.45 + 2.6 * uFlood + 1.6 * uJets;   // how fast a wiped arc wets again (per cycle)
    float rewet = clamp(age * rate, 0.0, 1.0);
    // ── beads: one per cell, a lens each
    float cell = onGlass ? 1.15 : 0.95;
    vec2 cp = vP / cell, ci = floor(cp);
    vec2 dn = vec2(0.0); float cover = 0.0, rim = 0.0;
    float dens = onGlass ? uWet : min(1.0, uWet * 1.25 + 0.15 * uFlood);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 c = ci + vec2(float(i), float(j));
      vec2 hh = h22(c);
      if (hh.y > dens) continue;
      if (h12(c + 3.1) > rewet) continue;
      float r = onGlass ? mix(0.13, 0.52, hh.x * hh.x) : mix(0.1, 0.34, hh.x);
      vec2 ce = (c + 0.2 + 0.6 * h22(c + 9.7)) * cell;
      if (onGlass) ce.y -= uFlood * 6.0 * fract(uTime * (0.15 + 0.5 * hh.x) + hh.y) * step(0.7, hh.x); // the big ones slide
      vec2 d = (vP - ce) / r;
      float l2 = dot(d, d);
      if (l2 < 1.0) { cover = 1.0; dn = d; rim = l2; }
    }
    float detail = 1.0 - smoothstep(0.1, 0.32, fw);  // beads under ~3 px melt into their average
    // ── rivulets running down the glass, the sheet and its ripples
    float riv = 0.0; vec2 rivS = vec2(0.0);
    if (onGlass) {
      float col = floor(vP.x / 2.4); float hc = h12(vec2(col, 7.0));
      float xc = (col + 0.2 + 0.6 * hc) * 2.4 + sin(vP.y * 0.21 + hc * 20.0) * 0.55;
      float wv = 0.16 + 0.26 * hc;
      float dx = (vP.x - xc) / wv;
      float on = step(hc, 0.12 + 0.62 * uFlood) * smoothstep(1.0, 0.6, abs(dx)) * rewet;
      float run = smoothstep(0.35, 0.95, fract((vP.y + uTime * (16.0 + 22.0 * hc)) / (5.0 + 9.0 * hc)));
      riv = on * (0.8 + 0.2 * run) * clamp(uFlood * 1.6 + 0.15, 0.0, 1.0); // retouche 15/12: a pulse, not dashes
      rivS = vec2(dx * 0.9, 0.25 * run) * on;
    }
    float sheet = smoothstep(0.35, 1.0, uFlood) * (onGlass ? 1.0 : 0.6) * mix(0.25, 1.0, rewet);
    vec2 rp = vec2(vP.x * 0.16, (vP.y + uTime * 32.0) * 0.09);
    vec2 sheetS = vec2(vnoise(rp + vec2(0.5, 0.0)) - vnoise(rp - vec2(0.5, 0.0)), vnoise(rp + vec2(0.0, 0.5)) - vnoise(rp - vec2(0.0, 0.5))) * 0.32 * sheet;
    // ── foam (retouche 15/12: heaps → a thin lather): long lanes sliding down, fine streaks and small bubbles in them
    float slide = vP.y + uTime * 5.0;
    float lane = vnoise(vec2(vP.x * 0.2, slide * 0.03)) * 0.7 + vnoise(vec2(vP.x * 0.6, slide * 0.08) + 4.0) * 0.3;
    float foam = smoothstep(0.66 - 0.2 * uFoam, 0.86 - 0.2 * uFoam, lane) * step(0.02, uFoam) * (onGlass ? mix(0.1, 1.0, rewet) : 0.6);
    float fstreak = smoothstep(0.4, 0.85, vnoise(vec2(vP.x * 1.7, slide * 0.1)));
    float fbub = 0.0;
    if (foam > 0.0) {
      vec2 bp = vec2(vP.x, slide) / 0.8, bi = floor(bp);
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        vec2 c = bi + vec2(float(i), float(j)), hb = h22(c + 31.0);
        if (hb.y > 0.7) continue;
        float l = length(bp - (c + 0.25 + 0.5 * h22(c + 5.3))) / mix(0.12, 0.42, hb.x);
        fbub = max(fbub, smoothstep(1.0, 0.85, l) * (0.3 + 0.7 * smoothstep(0.5, 0.9, l))); // a bright rim, a clear middle
      }
    }
    float bubD = 1.0 - smoothstep(0.06, 0.2, fw);
    // ── shading: what the water mirrors and what it bends, from either side of the glass
    vec3 Nw = normalize(vWN);
    vec3 Vw = normalize(cameraPosition - vWP);
    float sideK = dot(Nw, Vw) < 0.0 ? -1.0 : 1.0;
    vec2 slope = dn * 0.95 * cover * detail + rivS + sheetS + vec2(0.0, -0.8) * ridge;
    vec3 n = normalize(Nw + slope.x * uTa + slope.y * uTb) * sideK;
    float cv = clamp(dot(n, Vw), 0.0, 1.0);
    float F = 0.02 + 0.98 * pow(1.0 - cv, 5.0);
    // retouche 15/12: capped harder (2.2 → 0.9, and what is seen THROUGH the water too): the bright band of light the
    // glass mirrors, broken by every bead, ran as a dotted white line across the windscreen (4.6 · 8.0 · 41.5)
    vec3 refl = min(envAt(reflect(-Vw, n)), vec3(0.9)); // a tube mirrored in a bead is a point, never a white rope
    vec3 rd = refract(-Vw, n, 0.75);
    if (dot(rd, rd) < 1e-4) rd = reflect(-Vw, n);
    vec3 refr = min(envAt(rd), vec3(1.3));
    vec3 col = vec3(0.0); float al = 0.0;
    // the wet veil: wet glass scatters the light that comes through it (the outside dulls where it is wet)
    float veil = clamp(0.3 * uWet + 0.6 * uFlood, 0.0, 0.75) * mix(0.08, 1.0, rewet) * (onGlass ? 1.0 : 0.35);
    vec3 haze = envAt(-Vw * 0.6 + Nw * sideK * 0.4) * 0.35 + vec3(0.03);
    col = haze; al = veil * 0.5;
    // the sheet and the rivulets: moving mirrors
    float aw = max(sheet * 0.45, riv * 0.75);
    col = mix(col, min(refl, vec3(1.1)) * (0.15 + 1.1 * F) + min(refr, vec3(1.5)) * 0.2, aw); al = al + aw * (1.0 - al);
    // the beads: a lens (the bright outside, bent), a dark rim, the tubes' glint
    float ab = cover * detail * (0.5 + 0.4 * rim);
    vec3 bead = refr * 0.6 + refl * (0.18 + 1.3 * F);
    bead *= 1.0 - 0.72 * smoothstep(0.5, 1.0, rim);
    bead = min(bead, vec3(0.62)); // retouche 15/12: under the bloom: a row of beads on a mirrored light band glowed as white dots
    col = mix(col, bead, ab); al = al + ab * (1.0 - al);
    // far away: the beads' average, a fine sheen
    float avgB = dens * rewet * 0.28 * (1.0 - detail);
    col = mix(col, refl * (0.4 + 1.2 * F) + refr * 0.25, avgB); al = al + avgB * (1.0 - al);
    // the bead of water the blade pushes
    float ar = ridge * clamp(uWet + uFlood, 0.0, 1.0) * 0.35;
    col = mix(col, min(refl, vec3(0.75)) * (0.3 + 0.8 * F) + min(refr, vec3(0.75)) * 0.25, ar); al = al + ar * (1.0 - al); // the tubes SEEN THROUGH it were the dots
    // foam
    float af = foam * (0.16 + 0.24 * fstreak + mix(0.12, 0.45 * fbub, bubD)); // translucent: the glass reads through
    vec3 fc = vec3(0.94, 0.97, 1.0) * (0.55 + 0.5 * uBay) + min(refl, vec3(0.8)) * 0.12;
    col = mix(col, fc, af); al = al + af * (1.0 - al);
    al *= 1.0 - foot * 0.92;
    col = min(col, vec3(0.8)); // retouche 15/12: no water glows past the bloom (the dotted white rows: rivulets crossing a mirrored band)
    col *= mix(0.55, 1.0, uBay);
    gl_FragColor = vec4(col, clamp(al, 0.0, 0.96) * uAmount);
  }`;

function waterMat(env) {
  const u = {
    uTime: { value: 0 }, uWet: { value: 0.6 }, uFlood: { value: 0.25 }, uFoam: { value: 0 }, uJets: { value: 0 }, uBay: { value: 1 },
    uAmount: { value: 1 }, uPhase: { value: 0 }, uTh0: { value: TH0 }, uHasEnv: { value: env ? 1 : 0 },
    uPiv: { value: new THREE.Vector4(WIP[0].piv[0], WIP[0].piv[1], WIP[1].piv[0], WIP[1].piv[1]) },
    uRad: { value: new THREE.Vector4(WIP[0].arm - WIP[0].blade / 2, WIP[0].arm + WIP[0].blade / 2, WIP[1].arm - WIP[1].blade / 2, WIP[1].arm + WIP[1].blade / 2) },
    uSweep: { value: new THREE.Vector2(WIP[0].sweep, WIP[1].sweep) },
    uTa: { value: V(1, 0, 0) }, uTb: { value: V(0, U[1], U[2]) }, uSun: { value: V(0.24, 0.14, -0.96).normalize() },
    uEnv: { value: env },
  };
  const m = new THREE.ShaderMaterial({
    uniforms: u, vertexShader: WATER_VS, fragmentShader: WATER_FS,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
  });
  return m;
}

/* ═══════════════════════════════ a strip along x (a blade's rubber, its spine and spoiler), re-bent each frame ═══════════════════════════════ */
function strip(profile, L, segs) {
  const np = profile.length, pos = [], idx = [];
  for (let s = 0; s <= segs; s++) {
    const u = s / segs, x = (u - 0.5) * L;
    const end = Math.min(u, 1 - u) * L; // the ends are rounded off over their last 0.8 cm
    const k = 0.55 + 0.45 * Math.sqrt(clamp01(end / 0.8));
    for (const [z, y] of profile) pos.push(x, y * k, z * k);
  }
  for (let s = 0; s < segs; s++) for (let i = 0; i < np; i++) {
    const a = s * np + i, b = s * np + ((i + 1) % np), c = a + np, d = b + np;
    idx.push(a, c, b, b, c, d);
  }
  // the end caps: a fan to the section's middle
  for (const s of [0, segs]) {
    const c = pos.length / 3;
    let my = 0, mz = 0;
    for (const [z, y] of profile) { my += y; mz += z; }
    pos.push((s / segs - 0.5) * L, (my / np) * 0.55, (mz / np) * 0.55);
    for (let i = 0; i < np; i++) {
      const a = s * np + i, b = s * np + ((i + 1) % np);
      if (s === 0) idx.push(c, b, a); else idx.push(c, a, b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const base = Float32Array.from(g.attributes.position.array), baseN = Float32Array.from(g.attributes.normal.array);
  g.attributes.position.setUsage(THREE.DynamicDrawUsage);
  g.attributes.normal.setUsage(THREE.DynamicDrawUsage);
  return { g, base, baseN };
}
/** Lay a strip (built along x, y up, z across) on the glass along a blade at angle th, re-bent onto the height map. */
function layStrip(st, i, th, H) {
  const { piv, arm } = WIP[i];
  const c = Math.cos(th), s = Math.sin(th);
  const dA = -c, dB = s, qA = -s, qB = -c; // radial; across (a proper rotation of the strip's frame)
  const P = st.g.attributes.position.array, NN = st.g.attributes.normal.array, b0 = st.base, n0 = st.baseN;
  for (let k = 0; k < P.length; k += 3) {
    const r = arm + b0[k], z = b0[k + 2];
    const a = piv[0] + dA * r + qA * z, b = piv[1] + dB * r + qB * z;
    P[k] = a; P[k + 1] = H(a, b) + LIFT + b0[k + 1]; P[k + 2] = b;
    const nx = n0[k], ny = n0[k + 1], nz = n0[k + 2];
    NN[k] = dA * nx + qA * nz; NN[k + 1] = ny; NN[k + 2] = dB * nx + qB * nz;
  }
  st.g.attributes.position.needsUpdate = true;
  st.g.attributes.normal.needsUpdate = true;
}
// the blade's sections (z across, y up, cm): the rubber lip, then the steel spine and the aero spoiler over it
const RUBBER = [[-0.07, 0], [0.07, 0], [0.13, 0.28], [0.3, 0.4], [0.3, 0.56], [-0.3, 0.56], [-0.3, 0.4], [-0.13, 0.28]];
const SPOILER = [[0.55, 0.5], [0.95, 0.62], [1.02, 0.8], [0.55, 1.05], [-0.1, 1.62], [-0.55, 1.6], [-0.85, 1.12], [-0.92, 0.62], [-0.5, 0.5]];
const SPINE = [[0.5, 0.55], [0.5, 0.66], [-0.5, 0.66], [-0.5, 0.55]];

/* ═══════════════════════════════ a hand that is a hand (074's idiom: palm, mounds, twelve phalanges, nails) ═══════════════════════════════ */
const BALL = new THREE.SphereGeometry(1, 20, 14);
const NAIL = new THREE.SphereGeometry(1, 16, 10);
function phalanx(L, r0, r1, flat = 0.84) {
  const pts = [];
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(r0 * Math.sin(a) + 1e-4, -0.75 * r0 * Math.cos(a))); }
  pts.push(new THREE.Vector2(mix(r0, r1, 0.5) * 1.02, L * 0.5));
  for (let i = 0; i <= 7; i++) { const a = Math.PI / 2 + (i / 7) * Math.PI / 2; pts.push(new THREE.Vector2(r1 * Math.sin(a) + 1e-4, L - r1 * Math.cos(a))); }
  return new THREE.LatheGeometry(pts, 18).scale(1, 1, flat);
}
const PALM = (() => {
  const g = new THREE.SphereGeometry(1, 40, 28), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const sx = Math.sign(x) * Math.abs(x) ** 0.6, sy = Math.sign(y) * Math.abs(y) ** 0.75;
    let yy = 4.8 + 4.6 * sy;
    if (sy > 0) yy -= 0.9 * sy * clamp01(-sx);
    const u = clamp01(yy / 9.4);
    const w = mix(2.7, 3.65, smooth(0.05, 0.75, u));
    let zz = z * mix(1.3, 1.05, u);
    if (z > 0) zz -= 0.45 * (1 - x * x) * (1 - sy * sy);
    p.setXYZ(i, 0.3 + w * sx, yy, zz);
  }
  g.computeVertexNormals();
  return g;
})();
// [x, y of the knuckle, the three phalanges, the radius at the knuckle]: index, middle, ring, little (+x the thumb's side)
const FING = [[2.45, 8.7, [4.5, 2.6, 2.0], 0.8], [0.7, 9.0, [4.9, 2.9, 2.1], 0.82], [-1.05, 8.75, [4.5, 2.7, 2.0], 0.77], [-2.65, 8.05, [3.6, 2.15, 1.8], 0.67]];
const SPLAY = [0.05, 0, -0.06, -0.12];
// round the stalk's shaft (it lies across the proximal phalanges, at hand y ≈ 10.1, z ≈ 3.6): cumulative flexions (degrees)
const GRIP = [[42, 122, 192], [46, 128, 198], [52, 134, 200], [60, 140, 198]];
const XAX = V(1, 0, 0), THX = V(0.6, 0, 0.8).normalize();
const _bx = V(), _by = V(), _bz = V(), _bm = new THREE.Matrix4(), _hd = V();
function place(me, a, b, xRef) {
  _by.subVectors(b, a).normalize();
  _bx.copy(xRef).addScaledVector(_by, -xRef.dot(_by));
  if (_bx.lengthSq() < 1e-6) _bx.set(_by.y, -_by.x, 0);
  _bx.normalize();
  _bz.crossVectors(_bx, _by);
  _bm.makeBasis(_bx, _by, _bz);
  me.quaternion.setFromRotationMatrix(_bm);
  me.position.copy(a);
}
function live(parent, geo, m) {
  const me = new THREE.Mesh(geo, m);
  me.castShadow = true; me.receiveShadow = true;
  parent.add(me);
  return me;
}
function ball(parent, m, rx, ry = rx, rz = rx) {
  const me = live(parent, BALL, m);
  me.scale.set(rx, ry, rz);
  return me;
}
function mottle(seed) {
  const n = 128, cv = document.createElement("canvas");
  cv.width = cv.height = n;
  const g = cv.getContext("2d"), img = g.createImageData(n, n), r = rng(seed);
  for (let i = 0; i < n * n; i++) {
    const v = 236 + (r() - 0.5) * 18;
    img.data[i * 4] = v; img.data[i * 4 + 1] = v * 0.985; img.data[i * 4 + 2] = v * 0.97; img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}
/** Your right hand: the palm under the stalk, the fingers round its shaft, the thumb on the ring. */
function makeHand(parent, skin, nailM) {
  const g = new THREE.Group(); parent.add(g);
  live(g, PALM, skin);
  const thenar = ball(g, skin, 1.9, 3.1, 1.45); thenar.position.set(2.5, 3.5, 0.45); thenar.rotation.z = -0.4;
  ball(g, skin, 1.5, 3.2, 1.2).position.set(-2.4, 3.9, 0.35);
  ball(g, skin, 2.75, 2.2, 1.85);
  for (let n = 0; n < 4; n++) {
    const [x, y, L, r] = FING[n];
    const rs = [r, r * 0.9, r * 0.81, r * 0.72];
    const p = [V(x, y, 0.15), V(), V(), V()];
    const kn0 = ball(g, skin, r * 1.04, r * 0.95, r * 0.9); kn0.position.set(x, y + 0.2, -0.35);
    for (let i = 0; i < 3; i++) {
      const c = GRIP[n][i] * DEG;
      _hd.set(SPLAY[n] * Math.cos(c), Math.cos(c), Math.sin(c)).normalize();
      p[i + 1].copy(p[i]).addScaledVector(_hd, L[i]);
      const ph = live(g, phalanx(L[i], rs[i], rs[i + 1]), skin);
      place(ph, p[i], p[i + 1], XAX);
      if (i > 0) { const kn = ball(g, skin, rs[i] * 1.06, rs[i] * 0.98, rs[i] * 0.93); kn.position.copy(p[i]); kn.quaternion.copy(ph.quaternion); }
      if (i === 2) {
        const nail = new THREE.Mesh(NAIL, nailM);
        nail.scale.set(rs[3] * 0.78, L[2] * 0.42, 0.18);
        nail.position.set(0, L[2] - L[2] * 0.42 + 0.15, -rs[3] * 0.84 + 0.04);
        ph.add(nail);
      }
    }
  }
  // the thumb: three phalanges re-aimed every frame at its tip on the ring
  const TL = [4.0, 3.0, 2.5], tr = [1.15, 1.0, 0.9, 0.8];
  const T = [V(2.8, 2.4, 0.05), V(), V(), V()];
  const th = TL.map((l, i) => live(g, phalanx(l, tr[i], tr[i + 1], 0.86), skin));
  const tn = new THREE.Mesh(NAIL, nailM);
  tn.scale.set(0.66, 1.1, 0.18); tn.position.set(0, TL[2] - 0.9, -0.72);
  th[2].add(tn);
  const tip = anchor(g, 0, 0, 0);
  const _m = V(), _o = V();
  return {
    g, tip,
    /** Aim the thumb's tip at `to` (hand coordinates): two joints bent out toward +x and away from the palm. */
    aim(to) {
      T[3].copy(to);
      _m.lerpVectors(T[0], T[3], 0.45).add(_o.set(0.9, 0, -0.5));
      T[1].copy(T[0]).addScaledVector(_hd.subVectors(_m, T[0]).normalize(), TL[0]);
      T[2].copy(T[3]).addScaledVector(_hd.subVectors(T[1], T[3]).normalize(), TL[2]);
      for (let i = 0; i < 3; i++) place(th[i], T[i], T[i + 1], THX);
      tip.position.copy(T[3]);
    },
  };
}

/* ═══════════════════════════════════════════════ the car ═══════════════════════════════════════════════ */
export function buildVoiture({ env = null } = {}) {
  const car = build067({ role: "hero" });
  const { root, body } = car;
  root.updateMatrixWorld(true);
  if (env) root.traverse((o) => { for (const m of [o.material].flat()) if (m && m.envMap) m.envMap = env; });
  const S067 = { drive: -2.35, dive: 0, lamps: 0, clamp: 0, spray: 0, xray: 0, driver: 1, pedalMark: 0, warn: 0, screen: 0, toggle: 1, headlamps: 0, explode: 0, seen: 0 };

  // ── what we take from 067: its skin pieces (the glass's material is the body's second), and what we hide or replace
  const pieces = [];
  root.traverse((o) => {
    if (o.isMesh && Array.isArray(o.material) && o.material.length === 4 && o.material[0] !== o.material[2] && o.material[1].visible !== false) pieces.push(o);
  });
  const bodyPiece = pieces.find((m) => m.parent === body) ?? pieces[pieces.length - 1];
  bodyPiece.userData.piece = "body";
  for (const m of pieces) if (m !== bodyPiece && m.geometry.groups.length === 1) m.userData.piece = "bonnet";
  const _w = V(), _bb = new THREE.Box3(), _sz = V();
  const near = (o, x, y, z, e) => { o.getWorldPosition(_w); return Math.abs(_w.x - x) < e && Math.abs(_w.y - y) < e && Math.abs(_w.z - z) < e; };
  const sizeOf = (o) => { o.geometry.computeBoundingBox(); return o.geometry.boundingBox.getSize(_sz); };
  let dash = null, scuttle = null, bulkhead = null;
  body.traverse((o) => {
    if (!o.isMesh || Array.isArray(o.material)) return;
    const s = sizeOf(o);
    if (o.parent === body && s.x > 50 && s.y < 1.5 && s.z < 2 && near(o, 8, 102, -102.7, 36)) o.visible = false; // 067's fixed wipers
    else if (near(o, 0, 125, -36, 1) && s.x < 5) o.visible = false; //                     067's mirror (capteur.js makes the real one)
    else if (near(o, 0, 121, -34, 1) && s.x > 20 && s.x < 28) o.visible = false;
    else if (near(o, 0, 84, -92, 1) && s.x > 160) dash = o;
    else if (near(o, 0, 90, -108, 1) && s.x > 160 && s.y < 12) scuttle = o;
    else if (near(o, 0, 60, -110, 1) && s.x > 150 && s.y > 50) bulkhead = o;
  });
  // the 067's grille badge (black oval + chrome ring + diamond, a 3-mesh group) and its plates' pseudo-characters: hidden,
  // so the car reads as « a white car », not « the 067's car »
  const badges = [];
  root.traverse((o) => {
    if (o.isMesh && o.material && !Array.isArray(o.material) && o.material.map && o.geometry.type === "PlaneGeometry") {
      const s = sizeOf(o);
      if (s.x > 45 && s.x < 56 && s.y > 8 && s.y < 12) o.visible = false; // the plate's printed face (the blank plate stays)
    }
    const k = o.children;
    if (o.isGroup && k.length === 3 && k.every((c) => c.isMesh && !Array.isArray(c.material))) {
      const s = sizeOf(k[0]);
      if (s.x > 14 && s.x < 17 && s.y > 7 && s.y < 9.5) badges.push(o);
    }
  });
  // retouche 15/12: the group itself is in 067's skinMeshes (every child of `cover`), re-shown by its update whenever
  // the X-ray moves: its three meshes are hidden instead
  for (const b of badges) for (const c of b.children) c.visible = false;
  if (!badges.length) console.warn("078 voiture: 067's grille badge not found");
  const { H, water, waterN, waterKind } = surveySkin(pieces, bodyPiece.material[1]);
  // retouche 15/12: the bay's tube rows mirrored in the windscreen's outer face read as dotted white dashes: the glass's
  // reflection is capped, as in the beads (onBeforeCompile chained: kit/lib/finish.js may patch it after us)
  {
    const gm = bodyPiece.material[1], prior = gm.onBeforeCompile, key = gm.customProgramCacheKey.bind(gm);
    gm.onBeforeCompile = function (shader, renderer) {
      prior?.call(this, shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace("#include <lights_fragment_end>",
        "#if defined( RE_IndirectSpecular )\nradiance = min(radiance, vec3(1.0));\n#ifdef USE_CLEARCOAT\nclearcoatRadiance = min(clearcoatRadiance, vec3(1.0));\n#endif\n#endif\n#include <lights_fragment_end>");
    };
    gm.customProgramCacheKey = () => `${key()}|cap-env`;
    gm.needsUpdate = true;
  }

  const gF = new THREE.Group(); // the glass's frame
  gF.position.set(...B0);
  gF.rotation.x = RAKE;
  body.add(gF);

  /* ── the water ── */
  const wGeo = new THREE.BufferGeometry();
  wGeo.setAttribute("position", new THREE.Float32BufferAttribute(water, 3));
  wGeo.setAttribute("normal", new THREE.Float32BufferAttribute(waterN, 3));
  const aP = new Float32Array((water.length / 3) * 2);
  for (let k = 0, j = 0; k < water.length; k += 3, j += 2) { const g = toG(water[k], water[k + 1], water[k + 2]); aP[j] = g[0]; aP[j + 1] = g[2]; }
  wGeo.setAttribute("aP", new THREE.BufferAttribute(aP, 2));
  wGeo.setAttribute("aKind", new THREE.Float32BufferAttribute(waterKind, 1));
  const wMat = waterMat(env);
  const wMesh = new THREE.Mesh(wGeo, wMat);
  wMesh.renderOrder = 6;
  wMesh.frustumCulled = false;
  body.add(wMesh);
  const wu = wMat.uniforms;

  /* ── the cowl panel (the black grille under the glass's foot) and its X-ray twin ── */
  const slots = (() => {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 64;
    const g = cv.getContext("2d");
    g.fillStyle = "#3a3c3f"; g.fillRect(0, 0, 512, 64);
    g.fillStyle = "#0c0d0e";
    for (let x = 6; x < 506; x += 9) g.fillRect(x, 18, 5, 30);
    g.fillStyle = "#4a4c50"; g.fillRect(0, 0, 512, 4); g.fillRect(0, 60, 512, 4);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  })();
  const cowlGeo = (() => {
    const na = 75, nb = 7, pos = [], uv = [], idx = [];
    for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) {
      const a = -74 + (148 * i) / (na - 1), b = 1.2 + (9.2 * j) / (nb - 1);
      const lip = j === 0 ? -0.35 : 0;
      pos.push(...fromG(a, H(a, b) + 0.42 + lip, b));
      uv.push(i / (na - 1) * 6, j / (nb - 1));
    }
    for (let j = 0; j < nb - 1; j++) for (let i = 0; i < na - 1; i++) { const a = j * na + i; idx.push(a, a + 1, a + na, a + 1, a + na + 1, a + na); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  })();
  slots.wrapS = THREE.RepeatWrapping;
  const cowlMat = solid(0xffffff, { rough: 0.62, env: 0.5, double: true });
  cowlMat.map = slots; cowlMat.userData.finish = false;
  const cowlMesh = new THREE.Mesh(cowlGeo, cowlMat); cowlMesh.receiveShadow = true; body.add(cowlMesh);
  const shellM = glass(INK, { base: 0, rim: 0.32, power: 2.2, edge: 0.45, spec: 0.35, through: 0.2 });
  const twin = (mesh) => { const t = new THREE.Mesh(mesh.geometry, shellM); t.position.copy(mesh.position); t.quaternion.copy(mesh.quaternion); t.scale.copy(mesh.scale); t.frustumCulled = false; mesh.parent.add(t); asShell(t, 20); return t; };
  const twins = [twin(cowlMesh)];
  // 067's scuttle box and bulkhead (between the cabin and the motor) and the dashboard's middle: own matter, a glass twin
  const fading = [{ mesh: cowlMesh, mat: cowlMat, xr: true }];
  for (const m of [scuttle, bulkhead]) if (m) { m.material = m.material.clone(); fading.push({ mesh: m, mat: m.material, xr: true }); twins.push(twin(m)); }
  if (dash) {
    dash.visible = false;
    const dm = dash.material, mid = dm.clone();
    const cab = dash.parent;
    const put = (w, x, mat) => { const m = new THREE.Mesh(box(w, 26, 30, 6), mat); m.position.set(x, 84, -92); m.castShadow = m.receiveShadow = true; cab.add(m); return m; };
    put(67, -49.5, dm); put(33, 66.5, dm);
    const midMesh = put(66, 17, mid);
    fading.push({ mesh: midMesh, mat: mid, xr: false });
    twins.push(twin(midMesh));
  }
  for (const f of fading) { f.mat.userData.base = f.mat.opacity; }

  /* ── the wipers: pivot, spring-loaded arm, the blade (rubber, steel spine, aero spoiler) ── */
  // retouche 15/12: the bay's tube rows, mirrored sharp in the blades' spoiler and spine, ran along them as dotted white
  // dashes (4.6 · 8.0 · 41.5): satin, not varnish — the tubes melt into one soft sheen
  const armM = solid(0x3d4044, { rough: 0.42, metal: 0.35, coat: 0.4, coatRough: 0.4 });
  const capM = solid(0x1b1c1e, { rough: 0.5, coat: 0.4 });
  const nutM = solid(0x8c8f94, { rough: 0.3, metal: 0.5 });
  const spoilM = solid(0x3a3d41, { rough: 0.5, coat: 0.3, coatRough: 0.45 });
  const rubM = solid(0x141517, { rough: 0.7 });
  const spineM = solid(0x6f7277, { rough: 0.55, metal: 0.3 });
  const adM = solid(0x45484c, { rough: 0.4, metal: 0.3 });
  // retouche 3 du 15/12: seen from OUTSIDE on the dark glass (the climax) the satin read as a thin grey line — `shine` turns
  // the arms, spine, spoiler and adapter to pale brushed steel, its coat catching the station's light along the edge; 0
  // everywhere else (0.04 · 8.0: the blade stays dark against the bright glass)
  const SHINE = [[armM, 0x989ca2, 0.42, 0.45], [spoilM, 0x8c9096, 0.44, 0.4], [spineM, 0xa4a8ad, 0.4, 0.5], [adM, 0x93979c, 0.42, 0.45], [capM, 0x8e9297, 0.32, 0.55]]
    .map(([m, hex, rough, metal]) => ({ m, c0: m.color.clone(), c1: new THREE.Color(hex), r0: m.roughness, r1: rough, k0: m.metalness, k1: metal, e0: m.envMapIntensity, q0: m.clearcoat ?? 0, g0: m.clearcoatRoughness ?? 0 }));
  let shownShine = -1;
  const wipers = WIP.map((w, i) => {
    const pn = H(w.piv[0], w.piv[1]);
    const pivot = new THREE.Group(); pivot.position.set(w.piv[0], pn, w.piv[1]); gF.add(pivot);
    const sweep = new THREE.Group(); pivot.add(sweep);
    // the pivot's tower and its cap, the nut
    const tower = new THREE.Mesh(lathe([[0, -1], [2.2, -1], [2.2, -0.4], [1.7, 0.2], [1.6, 1.2], [0, 1.2]], 32, { bevel: 0.2 }), capM); tower.castShadow = true; pivot.add(tower);
    const nut = new THREE.Mesh(lathe([[0, 1.1], [1.05, 1.1], [1.05, 1.9], [0, 2.05]], 6), nutM); nut.castShadow = true; pivot.add(nut);
    // the arm: its head over the pivot (the spring housing), the rod, the hook, all tilted toward the blade's height
    const tilt = new THREE.Group(); tilt.position.y = 2.6; sweep.add(tilt);
    const head = new THREE.Mesh(box(11, 2.4, 3.0, 0.7), armM); head.position.set(-4.0, 0, 0); head.castShadow = true; tilt.add(head);
    const cap = new THREE.Mesh(box(3.6, 1.2, 3.2, 0.5), armM); cap.position.set(0.4, 0.6, 0); tilt.add(cap);
    const spring = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 8, 12).rotateZ(Math.PI / 2), nutM); spring.position.set(-8, -1.1, 0); tilt.add(spring);
    const rodL = w.arm - 9.5;
    const rod = new THREE.Mesh(box(rodL, 1.25, 1.55, 0.45), armM); rod.position.set(-9.5 - rodL / 2, -0.1, 0); rod.castShadow = true; tilt.add(rod);
    const hook = new THREE.Mesh(box(3.2, 1.0, 1.4, 0.4), armM); hook.position.set(-w.arm + 0.4, -0.5, 0); tilt.add(hook);
    // the blade's adapter (where the hook takes it), at the blade's middle: it rides with the blade
    const ad = new THREE.Mesh(box(4.2, 1.1, 1.7, 0.45), adM); ad.castShadow = true; sweep.add(ad);
    const rubber = strip(RUBBER, w.blade, 40), spoiler = strip(SPOILER, w.blade - 0.6, 40), spine = strip(SPINE, w.blade - 0.2, 40);
    const meshes = [[rubber, rubM], [spine, spineM], [spoiler, spoilM]].map(([st, m]) => {
      const me = new THREE.Mesh(st.g, m); me.frustumCulled = false; me.castShadow = true; gF.add(me); return me;
    });
    return { pivot, sweep, tilt, ad, strips: [rubber, spine, spoiler], meshes, pn };
  });

  /* ── the motor and its linkage, under the cowl (seen when the cowl and the dashboard's middle turn to glass) ── */
  const motM = solid(0x6a6d72, { rough: 0.42, metal: 0.45 });
  const boxM = solid(0x3f4246, { rough: 0.55, metal: 0.3 });
  const linkM = solid(0x9a9da2, { rough: 0.3, metal: 0.5 });
  const MP = toG(...WIPER.motor); // [a, n, b] of the motor
  const LN = -7.6; //                 the linkage's plane (n), under the pivots
  const motor = new THREE.Group(); motor.position.set(MP[0], MP[1] - 2.4, MP[2]); gF.add(motor);
  const can = new THREE.Mesh(lathe([[0, -7], [3.3, -7], [3.6, -6.4], [3.6, 2.5], [3.9, 2.8], [3.9, 3.6], [0, 3.6]], 40, { bevel: 0.2 }).rotateZ(Math.PI / 2), motM);
  can.position.set(-4, -1.2, 0); can.castShadow = true; motor.add(can);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(3.72, 3.72, 0.9, 40, 1, true).rotateZ(Math.PI / 2), glow(VEILLE, 1));
  band.position.set(-1.6, -1.2, 0); motor.add(band);
  const gear = new THREE.Mesh(box(8.5, 5.2, 9, 1.2), boxM); gear.position.set(2.2, 0.2, 0); gear.castShadow = true; motor.add(gear);
  const crankC = V(MP[0] + 2.2, LN, MP[2]);
  const crank = new THREE.Group(); crank.position.copy(crankC); gF.add(crank);
  const CR = 3.4;
  const crankArm = new THREE.Mesh(box(CR + 2, 0.9, 1.8, 0.4), linkM); crankArm.position.x = CR / 2; crank.add(crankArm);
  crank.add(new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.6, 16), linkM));
  const LV = 4.6; // the pivots' levers
  const levers = WIP.map((w) => {
    const g = new THREE.Group(); g.position.set(w.piv[0], LN, w.piv[1]); gF.add(g);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, Math.max(1, H(w.piv[0], w.piv[1]) - LN), 12), linkM);
    shaft.position.y = (H(w.piv[0], w.piv[1]) - LN) / 2; g.add(shaft);
    const lv = new THREE.Mesh(box(LV + 1.6, 0.8, 1.6, 0.35), linkM); lv.position.x = LV / 2; g.add(lv);
    return g;
  });
  const rodGeo = new THREE.CylinderGeometry(0.55, 0.55, 1, 10);
  const rods = [0, 1].map(() => { const r = new THREE.Mesh(rodGeo, linkM); r.castShadow = true; gF.add(r); return r; });
  const _p0 = V(), _p1 = V(), _dv = V(), YAX = V(0, 1, 0);
  const setRod = (r, a, b) => { _dv.subVectors(b, a); const l = _dv.length(); r.position.lerpVectors(a, b, 0.5); r.scale.set(1, Math.max(0.01, l), 1); r.quaternion.setFromUnitVectors(YAX, _dv.multiplyScalar(1 / Math.max(l, 1e-4))); };
  const motorParts = [motor, crank, ...levers, ...rods];

  /* ── the water the blades throw at the top of their stroke (the climax) ── */
  const NDROP = 22;
  // retouche 15/12: THE white dotted dashes of 1.9 · 4.6 · 8.0 · 41.5 were these: opaque drops, stretched by their speed,
  // mirroring the tubes at 1.6, leaving in a row off the blade. Now clear water: dim, see-through, born a few cm out
  const dropM = new THREE.MeshStandardMaterial({ color: 0xc9d3d8, roughness: 0.12, metalness: 0, envMapIntensity: 0.45, transparent: true, opacity: 0.3, depthWrite: false });
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), dropM, NDROP * 2);
  drops.frustumCulled = false; drops.castShadow = false;
  gF.add(drops);
  const r0 = rng(78);
  const DROPS = Array.from({ length: NDROP * 2 }, (_, k) => ({ i: k < NDROP ? 0 : 1, u: r0(), o: r0() * 0.22, v: 150 + 190 * r0(), up: 50 + 110 * r0(), side: (r0() - 0.5) * 40, rad: 0.22 + 0.2 * r0() }));
  const GRAV = V(0, -981 * NO[1], -981 * U[1]); // gravity in the glass's frame (a, n, b)
  const _dm = new THREE.Matrix4(), _dq = new THREE.Quaternion(), _ds = V(), _dp = V(), _vel = V();

  /* ── the stalk (lever, knurled ring with its AUTO notch, end cap) on the column's shroud ── */
  const stalkG = new THREE.Group();
  stalkG.position.copy(STK.base);
  stalkG.quaternion.setFromUnitVectors(XAX, STK.dir);
  body.add(stalkG);
  const stalkM = solid(0x1d1e20, { rough: 0.45, coat: 0.35, coatRough: 0.3 });
  const ringM = solid(0x34363a, { rough: 0.5 });
  const shroud = new THREE.Mesh(box(7.6, 6.4, 9, 2.6), solid(0x232527, { rough: 0.6 }));
  shroud.position.set(-38, 90.6, -37.8); shroud.rotation.x = -24.8 * DEG; shroud.castShadow = true; body.add(shroud);
  const lv = (pts) => lathe(pts.map(([r, y]) => [r, y]), 40, { bevel: 0.12 }).rotateZ(-Math.PI / 2);
  const shaft = new THREE.Mesh(lv([[0, -1], [1.7, -1], [1.6, 1.2], [1.2, 3.5], [1.08, 11.8], [1.0, 12.35], [0, 12.35]]), stalkM);
  shaft.castShadow = true; stalkG.add(shaft);
  const ring = new THREE.Group(); stalkG.add(ring);
  const ringBody = new THREE.Mesh(lv([[0, 12.4], [1.25, 12.4], [1.36, 12.6], [1.36, 14.6], [1.25, 14.8], [0, 14.8]]), ringM); ring.add(ringBody);
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * Math.PI * 2;
    const rib = new THREE.Mesh(box(1.7, 0.24, 0.26, 0.08), ringM);
    rib.position.set(13.6, Math.cos(a) * 1.38, Math.sin(a) * 1.38); rib.rotation.x = a; ring.add(rib);
  }
  const notchM = glow(VEILLE, 1.6);
  const notch = new THREE.Mesh(box(1.5, 0.3, 0.42, 0.1), notchM); notch.position.set(13.6, 1.5, 0); ring.add(notch);
  const capS = new THREE.Mesh(lv([[0, 14.85], [1.12, 14.85], [1.18, 15.4], [0.95, 16.0], [0.5, 16.25], [0, 16.3]]), stalkM); stalkG.add(capS);
  const index = new THREE.Mesh(box(0.9, 0.28, 0.3, 0.08), solid(0xcfcac0, { rough: 0.5 })); index.position.set(11.7, 1.12, 0); stalkG.add(index);
  // a second stalk on the left (the indicators): context, still
  const stalk2 = new THREE.Group(); stalk2.position.set(-41, 91.2, -36.6); stalk2.quaternion.setFromUnitVectors(XAX, V(-1, 0.06, -0.18).normalize()); body.add(stalk2);
  stalk2.add(new THREE.Mesh(lv([[0, -1], [1.6, -1], [1.5, 1.2], [1.1, 3.5], [1.0, 13.4], [0.8, 14.2], [0, 14.4]]), stalkM));

  /* ── your right hand on the stalk (thumb 1), and 067's right hand on the rim hidden then ── */
  const skinMap = mottle(7);
  const skinM = new THREE.MeshPhysicalMaterial({ color: 0xb07c64, roughness: 0.62, sheen: 0.14, sheenColor: new THREE.Color(0xc89a86), sheenRoughness: 0.6, clearcoat: 0.12, clearcoatRoughness: 0.45, envMapIntensity: 0.45 });
  skinM.map = skinMap; skinM.userData.finish = false;
  const nailM = new THREE.MeshPhysicalMaterial({ color: 0xc9a08e, roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.3, envMapIntensity: 0.4 });
  const sleeveM = solid(0x8b9198, { rough: 0.78 });
  const handRoot = new THREE.Group(); body.add(handRoot);
  const hand = makeHand(handRoot, skinM, nailM);
  // the hand's frame: x along the stalk (the thumb toward its tip), y the fingers (forward, a little up), z the palm (up)
  const HX = STK.dir.clone(), HY = V(0, 0.35, -0.94);
  HY.addScaledVector(HX, -HY.dot(HX)).normalize();
  const HZ = V().crossVectors(HX, HY);
  const SAX = V(0, 10.1, 3.6); // the stalk's axis in hand coordinates (it lies across the proximal phalanges)
  const handAt = STK.base.clone().addScaledVector(STK.dir, 9.55).addScaledVector(HY, -SAX.y).addScaledVector(HZ, -SAX.z);
  handRoot.position.copy(handAt);
  handRoot.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(HX, HY, HZ));
  const forearm = new THREE.Mesh(lathe([[0, -24], [4.4, -24], [4.5, -11], [4.0, -9.6], [0, -9.4]], 28), sleeveM);
  forearm.rotation.x = 0.12; forearm.castShadow = true; handRoot.add(forearm);
  const wrist = new THREE.Mesh(lathe([[0, -10.2], [2.9, -10.2], [2.75, -4], [2.5, 0.6], [0, 1.4]], 28), skinM);
  wrist.scale.z = 0.78; wrist.rotation.x = 0.06; handRoot.add(wrist);
  const _ring = V(), _tip = V();
  // 067's right hand and forearm skin near the right grip (the rim at 10°: world [−19.8, 92.9, −29.4])
  const driverG = car.A.head.parent?.parent;
  // 067 shows you only under its X-ray: here you are solid, on materials of our own (072's idiom), faded by `driver`
  const driverMats = [];
  if (driverG) {
    const clones = new Map();
    driverG.traverse((o) => {
      if (!o.isMesh) return;
      let c = clones.get(o.material);
      if (!c) {
        c = o.material.clone(); c.userData.base = o.material.userData.base ?? 1; c.opacity = c.userData.base; c.transparent = c.opacity < 1;
        // the skin: the same as your hand on the stalk (warmer, mottled, matte): 067's read as a toy's at 70 cm
        if (c.color && c.color.r > c.color.b * 1.12) { c.color.setHex(0xb88a72); c.roughness = 0.6; c.map = skinMap; }
        clones.set(o.material, c);
      }
      o.material = c;
    });
    driverMats.push(...clones.values());
  }
  let shownDriver = -1;
  const rimHand = [];
  if (driverG) {
    const RG = V(-19.8, 92.9, -29.4), c = V();
    driverG.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.computeBoundingSphere();
      c.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld);
      const col = o.material.color;
      const isSkin = col && col.r > col.b * 1.12;
      if (c.distanceTo(RG) < (isSkin ? 11 : 9) && c.x > -32) rimHand.push(o);
    });
  }

  /* ── anchors ── */
  const midG = 40, mid = fromG(0, H(0, midG) + 0.5, midG);
  const A = {
    ...car.A,
    pivotL: anchor(wipers[0].pivot, 0, 2, 0), pivotR: anchor(wipers[1].pivot, 0, 2, 0),
    bladeL: anchor(wipers[0].ad, 0, 0, 0), bladeR: anchor(wipers[1].ad, 0, 0, 0),
    motor: anchor(motor, 0, 0, 0), stalk: anchor(ring, 13.6, 0, 0), thumb: hand.tip,
    screenMid: anchor(body, mid[0], mid[1], mid[2]),
  };

  let shownThumb = -1;
  return {
    root, body, A,
    update(p, time = 0, px = 1000) {
      S067.drive = (-p.exit - 235) / 100; S067.xray = p.xray; S067.driver = p.driver;
      car.update(S067, time, px);
      const dv = clamp01(p.driver);
      if (driverG) {
        driverG.visible = dv > 0.01;
        if (dv !== shownDriver) {
          shownDriver = dv;
          for (const m of driverMats) { m.opacity = m.userData.base * dv; m.transparent = m.opacity < 0.999; m.depthWrite = m.opacity > 0.5; }
        }
      }
      const xr = clamp01(p.xray), cw = clamp01(p.cowl);

      // the wipers: each re-bent onto the glass at its angle
      for (let i = 0; i < 2; i++) {
        const w = WIP[i], wp = wipers[i], th = angleOf(p.wipe, i);
        wp.sweep.rotation.y = th;
        for (const st of wp.strips) layStrip(st, i, th, H);
        const ta = w.piv[0] - Math.cos(th) * w.arm, tb = w.piv[1] + Math.sin(th) * w.arm;
        const top = H(ta, tb) + LIFT + 1.62;
        wp.ad.position.set(-w.arm, top + 0.45 - wp.pn, 0);
        const yt = top + 1.15 - (wp.pn + 2.6);
        wp.tilt.rotation.z = Math.asin(Math.max(-0.5, Math.min(0.5, -yt / w.arm)));
      }
      const sh = clamp01(p.shine ?? 0);
      if (sh !== shownShine) {
        shownShine = sh;
        for (const s of SHINE) {
          s.m.color.lerpColors(s.c0, s.c1, sh);
          s.m.roughness = s.r0 + (s.r1 - s.r0) * sh; s.m.metalness = s.k0 + (s.k1 - s.k0) * sh;
          s.m.envMapIntensity = s.e0;
          if ("clearcoat" in s.m) { s.m.clearcoat = s.q0 + (0.3 - s.q0) * sh; s.m.clearcoatRoughness = s.g0 + (0.42 - s.g0) * sh; } // 15/12 orchestrateur : vernis 0,5 → 0,3, point chaud trop blanc au brouillon 2
        }
      }
      // the linkage: the crank turns once a cycle, the levers follow the pivots
      const cr = 2 * Math.PI * p.wipe;
      crank.rotation.y = -cr;
      _p0.set(crankC.x + Math.cos(cr) * CR, LN + 0.9, crankC.z + Math.sin(cr) * CR);
      for (let i = 0; i < 2; i++) levers[i].rotation.y = angleOf(p.wipe, i) - Math.PI / 2;
      const l0 = angleOf(p.wipe, 0) - Math.PI / 2;
      _p1.set(WIP[0].piv[0] + Math.cos(l0) * LV, LN + 0.9, WIP[0].piv[1] - Math.sin(l0) * LV);
      setRod(rods[0], _p0, _p1);
      const l1 = angleOf(p.wipe, 1) - Math.PI / 2;
      _dp.set(WIP[1].piv[0] + Math.cos(l1) * LV, LN + 0.9, WIP[1].piv[1] - Math.sin(l1) * LV);
      setRod(rods[1], _p1, _dp);
      const seeIn = cw > 0.02 || xr > 0.3;
      for (const m of motorParts) m.visible = seeIn;
      setGlow(band.material, 0.15 + 1.9 * clamp01(p.motor));
      band.visible = seeIn && p.motor > 0.01;
      motM.emissive.setHex(VEILLE); motM.emissiveIntensity = 0.18 * clamp01(p.motor);

      // the cowl, the scuttle, the bulkhead, the dashboard's middle: solid → X-ray
      for (const f of fading) {
        const o = (1 - cw) * (f.xr ? 1 - xr : 1);
        f.mat.opacity = f.mat.userData.base * o;
        f.mat.transparent = o < 0.999;
        f.mat.depthWrite = o > 0.5;
        f.mesh.visible = o > 0.004;
      }
      shellM.uniforms.uAmount.value = Math.max(cw, 0.6 * xr);

      // the water
      wu.uTime.value = time; wu.uWet.value = clamp01(p.wet); wu.uFlood.value = clamp01(p.flood); wu.uFoam.value = clamp01(p.foam);
      wu.uJets.value = clamp01(p.jets); wu.uBay.value = clamp01(p.bay); wu.uPhase.value = p.wipe; wu.uAmount.value = 1 - 0.75 * xr;
      wMesh.visible = (p.wet > 0.005 || p.flood > 0.005 || p.foam > 0.005) && xr < 0.99;

      // the water thrown off at the top of the stroke
      const sp = clamp01((p.flood - 0.6) / 0.3) * (1 - xr); // retouche 15/12: only under the jets' flood (was from 0.35)
      for (let k = 0; k < DROPS.length; k++) {
        const d = DROPS[k], w = WIP[d.i];
        const ph = 2 * p.wipe + d.o, m = Math.floor(ph), t = ((ph - m) / 2) * 1.15;
        let s = 0;
        if (sp > 0.01 && (m & 1) === 1 && t < 0.42) {
          const wb = (m - d.o) / 2, thb = angleOf(wb, d.i);
          const r = w.arm - w.blade / 2 + d.u * w.blade;
          const a0 = w.piv[0] - Math.cos(thb) * r, b0 = w.piv[1] + Math.sin(thb) * r;
          _vel.set(Math.sin(thb) * d.v + Math.cos(thb) * d.side, d.up, Math.cos(thb) * d.v - Math.sin(thb) * d.side);
          _dp.set(a0, H(a0, b0) + 1.2, b0).addScaledVector(_vel, t).addScaledVector(GRAV, 0.5 * t * t);
          _vel.addScaledVector(GRAV, t);
          const vl = _vel.length();
          s = d.rad * sp * smooth(0.02, 0.08, t) * (1 - smooth(0.26, 0.42, t)); // never a row along the blade
          _dq.setFromUnitVectors(YAX, _vel.multiplyScalar(1 / Math.max(vl, 1e-3)));
          _ds.set(s, s * Math.max(1, (vl * 0.007) / Math.max(2 * d.rad, 0.1)), s);
        }
        if (s <= 0.001) { _dp.set(0, -500, 0); _ds.set(0.001, 0.001, 0.001); _dq.identity(); }
        _dm.compose(_dp, _dq, _ds);
        drops.setMatrixAt(k, _dm);
      }
      drops.instanceMatrix.needsUpdate = true;
      drops.visible = sp > 0.01;

      // the stalk's ring, notch by notch (OFF 0 … AUTO 1), its AUTO notch alive in veille
      const sv = clamp01(p.stalk) * 2, n0 = Math.floor(Math.min(sv, 1.999)), fr = sv - n0;
      const step = n0 + smooth(0.25, 0.75, fr);
      ring.rotation.x = (step / 2) * STK.auto;
      setGlow(notchM, 0.25 + 1.45 * smooth(0.85, 1, p.stalk));

      // your right hand: there (thumb 1) or 067's still on the rim
      const th = clamp01(p.thumb), on = th > 0.02 && p.driver > 0.02;
      if ((on ? 1 : 0) !== shownThumb) {
        shownThumb = on ? 1 : 0;
        handRoot.visible = on;
        for (const o of rimHand) o.visible = !on;
      }
      if (on) {
        handRoot.position.copy(handAt).addScaledVector(HY, -7 * (1 - th));
        // the thumb's tip on the ring's ribs, turning with it (hand coordinates: the ring's top, rotated about the stalk)
        const ra = ring.rotation.x - 0.35, rr = 1.36 + 0.95;
        _ring.set(4.05, SAX.y - Math.sin(ra) * rr, SAX.z + Math.cos(ra) * rr);
        hand.aim(_tip.copy(_ring));
      }
    },
  };
}
