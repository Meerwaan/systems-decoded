// DOSSIER L08 — machines.js : THE MACHINES — the line of the factory, X-ray (place USINE), and on the bench the machines
// of the history: Wichterle's Merkur machine of 1961, the diamond lathe of « trois façons », the two pieces of the dossier.
// Built from the kit's BRICKS (usine.js: xray, makeFurnace as a low UV tunnel, makeVat as the autoclave, makeConveyor;
// postes.js: makeCleanRoom, makeLamp, makeStreaks), set otherwise — never another film's set. The few working ends
// that touch the hero's mould are SOLID (the nozzle's tip, the bell's rim, the heater pad, the camera's objective, the
// sealer's platen); the rest is X-ray. Every station carries a head of EIGHT tools at the pallet's pitch (the whole
// pallet is worked at once, as in the patent): the hero's tool is the solid one.
//
// API — buildMachines() → { line: { group, fog(d) }, bench: { group }, A, update(S, time, px) }
//   line.group   the factory, origin on the floor, the line along +x (plan LINE, ST, ROOM, PALLET, QUARTZ): the injection
//                press, the conveyor and ALL the pallets (the hero's pallet too, with 7 moulds: its 8th slot, HERO.slot, is
//                lentille.js's), the dosing nozzle, the vacuum bell, the UV tunnel under nitrogen, the quartz line and its
//                lamp, the demoulding heater and grippers, the bath, the inspection camera and its side light, the air jet
//                and the reject bin, the gauge, the blister sealer, the autoclave and its trolley, the clean room
//   bench.group  MERKUR (the machine), TRIO (the lathe and the spin mould — the third station, the plastic pair, is
//                lentille.js's mould: machines.js gives it its stand), DOCS (two pages); each shows on its S.item
//   A            anchors (Object3D): nozzleTip, bellRim, uvLamp, quartzMask, heater, bathSurface, camLens (the inspection
//                camera's objective), jet, sealHead, autoclaveDoor, pressMould (where the moulds are made), merkurMould (the
//                front spindle's mould: the liquid's curve), dynamo, latheTool, docPage
//
// NUMBERS READ:
//   USINE along   x of the hero pallet's centre (every pallet rides with it: along + i·PALLET.pitch; they come up a lift
//                 at LINE.from and go down one at LINE.to — the hero's pallet goes on, on its trolley, into the autoclave)
//         queue   0 the hero pallet alone → 1 the line full (each mould in the state of where it stands)
//         press   0 → 1 one cycle: the clamp closes (0 → 0.18), the screw injects, the hot plastic (ink, never signal)
//                 fills the sprue, the runners, the eight cavities (→ 0.42), cools, the screw turns back (→ 0.62), the
//                 mould opens (→ 0.76), the ejector pushes, the robot takes the eight shells (→ 0.86), turns them cup up,
//                 spreads them to the pallet's pitch and lays them on the hero's pallet (→ 0.995)
//         nozzle  0 up → 1 down: the eight needles over the eight front curves (the tip ST.dose.tip above the flange)
//         bell    0 up → 1 the eight bells sealed on the pallet · vac 0 → 1 the air pumped out (ink streaks; none left at 1)
//         uv      0 → 1 the tunnel's tubes on (veille, a light that has a place) · n2 0 → 1 the nitrogen (ink streaks)
//         heat    0 → 1 the heater pads come down on BC (→ 0.4) and warm (ink) · grip 0 → 1 the fingers close and lift BC
//                 by 40 (grip × 40: the same course as lentille.js's demold)
//         bath    0 → 1 the water rises in the tank (pure, never tinted) over the pallet
//         scan    0 → 1 the cameras come down, the raking light on · reject 0 → 1 the puff of air, the lens flies to the bin
//         sample  0 → 1 the gauge swings over the hero's lens
//         seal    0 up → 1 the eight hot platens pressed on the foils (ink heat on the last 18 %)
//         door    0 open → 1 the autoclave shut · steam 0 → 1 the steam inside (ink, dense) and its gauge
//   BANC  merkur 0 the pieces of the construction set laid out → 1 the machine built, piece by piece
//         spin    0 still · > 0.02 the spindles turn (readable speed) · ≥ 1.3 faster (×1.6): speeds by steps, never a
//                 continuous ramp (angle = time × speed would whirl during it)
//         pour    0 → 1 a drop falls in each open mould (→ 0.5), the liquid lies in it (→ 0.75)
//         depth   0 → 1 the liquid's free surface hollows (a paraboloid at constant volume: « plus le moule tourne vite,
//                 plus la courbe se creuse ») — the spin mould of TRIO reads it too · four 0 → 1 the four lenses out
//         diamond 0 → 1 the lathe cuts the dry button from the edge to the centre (the chuck turns with the cut)
//         doc     0 none · 1 US 2 976 576 · 2 US 3 408 429 · docIn 0 → 1 the page slides in · 1 → 2 its line lights (veille)
//   both  set, item (mood: nothing here)
//   ALSO READ (numbers of lentille.js, so that the 7 moulds of the hero's pallet do what the hero does): fc, bc, dose,
//         close, demold, cure, dark, blister, foil · mask (the quartz lamp) · cut (the front Merkur mould in section)
// update(S, time, px): sixteen times a frame, no allocation, S and time only.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { solid, glow, box, cyl, lathe, plate, placed, mergeGeometries, edgesOf, setGlow } from "@kit/build3d.js";
import { xray, makeFurnace, makeVat, makeConveyor } from "@kit/usine.js";
import { makeCleanRoom, makeLamp, makeStreaks } from "@kit/postes.js";
import { LINE, PALLET, HERO, ST, ROOM, QUARTZ, MERKUR, TRIO, DOCS, MOULD, SET, ITEM } from "./plan.js";

const TAU = Math.PI * 2;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;
const bump = (x) => clamp01(4 * x * (1 - x));

const BODY = { rim: 0.2, edge: 0.42, width: 1.9, opacity: 0.74 };
const FRAME = { rim: 0.13, edge: 0.3, width: 1.8, opacity: 0.5 };
const WALL = { rim: 0.06, edge: 0.14, width: 1.8, opacity: 0.3 };
const VEILLE = new THREE.Color(BRAND.veille);

// three greys (the solid pieces): structure dark, machined mid, the hero piece light
const GREY = { dark: 0x41474b, mid: 0x767d81, light: 0xb3b9bc };
const mat = (c, o = {}) => {
  const m = solid(c, { rough: 0.5, metal: 0.32, ...o });
  return m;
};

const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => placed(g, { pos: [x, y, z], rotX: rx, rotY: ry, rotZ: rz });
/** Several pieces as one geometry (one draw), their outlines with them (as postes.js does). */
function bake(geos) {
  const flat = geos.map((g) => {
    const edges = g.userData.edges;
    const n = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(n.attributes)) if (k !== "position" && k !== "normal") n.deleteAttribute(k);
    n.userData = edges ? { edges: edges.index ? edges.toNonIndexed() : edges } : {};
    return n;
  });
  return mergeGeometries(flat);
}
const X = (parent, geo, w = BODY, x = 0, y = 0, z = 0) => {
  const m = xray(geo, w);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
};
/** A solid piece with its fine edges (dark on a light piece, light on a dark one). */
function P(parent, geo, material, x = 0, y = 0, z = 0, edge = 0.5) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  if (edge > 0) {
    const c = material.color;
    const light = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b > 0.3;
    m.add(edgesOf(geo, { color: light ? 0x1d2226 : BRAND.ink, width: 1.8, opacity: edge }));
  }
  parent.add(m);
  return m;
}
/** A tool piece: solid on the hero's tool, X-ray on the seven others. */
const T = (g, geo, hero, material, w = BODY, x = 0, y = 0, z = 0) => (hero ? P(g, geo, material, x, y, z, 0.45) : X(g, geo, w, x, y, z));
/** A cylinder along x / along z (centred). */
const cylX = (r, h, b = 0.6, s = 40) => cyl(r, h, b, s).rotateZ(Math.PI / 2);
const cylZ = (r, h, b = 0.6, s = 40) => cyl(r, h, b, s).rotateX(Math.PI / 2);

/** A flat polar grid (a disc, or a half disc phi0 → phi0 + phiL) at height y: the free surfaces that the shaders bend. */
function polar(R, y, rings = 6, segs = 48, phi0 = 0, phiL = TAU) {
  const pos = [];
  const idx = [];
  const full = phiL >= TAU - 1e-6;
  const cols = full ? segs : segs + 1;
  pos.push(0, y, 0);
  for (let j = 1; j <= rings; j++) {
    const r = (R * j) / rings;
    for (let i = 0; i < cols; i++) {
      const p = phi0 + (phiL * i) / segs;
      pos.push(r * Math.sin(p), y, r * Math.cos(p));
    }
  }
  const id = (j, i) => (j === 0 ? 0 : 1 + (j - 1) * cols + (full ? i % segs : i));
  for (let i = 0; i < segs; i++) idx.push(0, id(1, i), id(1, i + 1));
  for (let j = 1; j < rings; j++) for (let i = 0; i < segs; i++) idx.push(id(j, i), id(j + 1, i), id(j + 1, i + 1), id(j, i), id(j + 1, i + 1), id(j, i + 1));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  for (let i = 0; i < g.attributes.normal.count; i++) g.attributes.normal.setXYZ(i, 0, 1, 0);
  return g;
}
/** A solid material whose vertices above `top` are bent by a uniform (the liquid's curve, the lathe's cut). */
function bent(color, U, pos, nrm, key, o = {}) {
  const m = mat(color, o);
  m.userData.finish = false;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader =
      Object.keys(U).map((k) => `uniform float ${k};`).join("\n") +
      "\n" +
      sh.vertexShader.replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n" + nrm).replace("#include <begin_vertex>", "#include <begin_vertex>\n" + pos);
  };
  m.customProgramCacheKey = () => key;
  return m;
}

/* ───────────────────────────── the pallet's slots ───────────────────────────── */

const SLOTS = [];
let HERO_K = 0;
for (let r = 0; r < PALLET.rows; r++)
  for (let c = 0; c < PALLET.cols; c++) {
    const mx = (c - (PALLET.cols - 1) / 2) * PALLET.gx;
    const mz = (r - (PALLET.rows - 1) / 2) * PALLET.gz;
    if (Math.abs(mx - HERO.slot[0]) < 1 && Math.abs(mz - HERO.slot[2]) < 1) HERO_K = SLOTS.length;
    SLOTS.push([mx, mz]);
  }
const HY = LINE.y + PALLET.t; //          the pallet's top: the moulds' base
const FL = MOULD.fc.h; //                  the front curve's flange (its top above the base)
const X0 = LINE.from + PALLET.w / 2; //    the first place of a pallet on the belt (a lift brings it up before)
const X1 = LINE.to - PALLET.w / 2; //      the last (a lift takes it down after; the hero's goes on to the autoclave)
const LIFT = LINE.y - 30;
const SHELF = [420, 680, 1200]; //   the autoclave trolley's other shelves (the hero's pallet rides at LINE.y)

/* ───────────────────────────── the simple copies (instanced) ───────────────────────────── */

const FC_P = [[0, 0], [8, 0], [8.6, 6.6], [12, 7.2], [12, 8], [7.4, 8], [6, 5.6], [4, 4.3], [2, 3.6], [0, 3.4]];
const BC_P = [[0, 3.65], [3, 4.2], [5.5, 5.6], [7.3, 7.9], [7.6, 8.6], [12, 8.6], [12, 9.2], [6.6, 9.2], [6.6, 16], [5.9, 16], [5.9, 10], [0, 10]];
const LENS_P = [[0, 3.75], [3, 4.05], [5.7, 4.95], [5.8, 5.15], [3, 4.4], [0, 4.1]];

/* ═════════════════════════════ BUILD ═════════════════════════════ */

export function buildMachines() {
  const line = { group: new THREE.Group(), fog: (d) => 0.2 / Math.max(2500, d) };
  const L = line.group;
  const A = {};
  for (const k of ["nozzleTip", "bellRim", "uvLamp", "quartzMask", "heater", "bathSurface", "camLens", "jet", "sealHead", "autoclaveDoor", "pressMould", "merkurMould", "dynamo", "latheTool", "docPage"]) A[k] = new THREE.Object3D();
  const V0 = new THREE.Vector3();
  const V1 = new THREE.Vector3();
  const Q0 = new THREE.Quaternion();
  const QI = new THREE.Quaternion();
  const M0 = new THREE.Matrix4();
  const ONE = new THREE.Vector3(1, 1, 1);
  const ZAX = new THREE.Vector3(0, 0, 1);

  /* — the copies: eight kinds, instanced, a shade under the hero — */
  const CAP = 200;
  const kinds = [
    [lathe(FC_P, 40, { bevel: 0.25 }), mat(0x8a9195, { rough: 0.42 })], //               0 front curve
    [lathe(BC_P, 40, { bevel: 0.25 }), mat(0x9ba1a4, { rough: 0.42 })], //               1 back curve
    [new THREE.SphereGeometry(MOULD.drop, 18, 12), mat(0xc9cfd2, { rough: 0.18, metal: 0.1 })], // 2 the drop
    [lathe(LENS_P, 40), mat(0xc4cacd, { rough: 0.25, metal: 0.1 })], //                  3 a lens on its FC
    [lathe([[0, 0], [20, 0], [20, 10], [18.8, 10], [18.8, 1.2], [0, 1.2]], 40, { bevel: 0.3 }), mat(0x50565a)], // 4 the cuvette
    [lathe([[0, 2], [4, 2.5], [7, 3.4], [7, 3.7], [4, 2.9], [0, 2.4]], 40), mat(0xc4cacd, { rough: 0.25 })], // 5 its lens
    [box(24, 6, 20, 0.8).translate(0, 3, 0), mat(0x5a6064)], //                          6 the blister's cup
    [box(30, 0.3, 26, 0.1).translate(0, 6.2, 0), mat(0xc8ccce, { rough: 0.3, metal: 0.45 })], // 7 its foil
  ];
  const KL = kinds.map(([g, m]) => {
    const im = new THREE.InstancedMesh(g, m, CAP);
    im.frustumCulled = false;
    im.count = 0;
    im.receiveShadow = true;
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    L.add(im);
    return im;
  });
  const KN = new Int32Array(kinds.length);
  const put = (k, x, y, z) => {
    if (KN[k] >= CAP) return;
    V0.set(x, y, z);
    M0.compose(V0, QI, ONE);
    KL[k].setMatrixAt(KN[k]++, M0);
  };

  /* — the pallets: aluminium plates, solid and dark (the moulds light on them, the belt hidden under them), eight nests — */
  const palletGeo = bake([box(PALLET.w, PALLET.t, PALLET.d, 3).translate(0, PALLET.t / 2, 0), ...SLOTS.map(([x, z]) => at(cyl(19, 1.2, 0.3, 32), x, PALLET.t + 0.2, z))]);
  const palletMat = mat(0x3b4145, { rough: 0.62, metal: 0.3 });
  const NPAL = 18;
  const pallets = [];
  for (let i = 0; i < NPAL; i++) {
    const p = P(L, palletGeo, palletMat, 0, 0, 0, 0.45);
    p.castShadow = false;
    p.visible = false;
    pallets.push(p);
  }

  /* — the conveyor, its lifts, the transfer rails to the autoclave — */
  const belt = makeConveyor({ from: LINE.from, to: LINE.to, half: LINE.half, y: LINE.y, pitch: 120, radius: 15, legs: 900, mark: 0, lines: 0.24, gaps: [[ST.bath.x - ST.bath.len / 2 - 20, ST.bath.x + ST.bath.len / 2 + 20]] });
  L.add(belt.group);
  const lifts = [];
  for (const [x0, x1] of [[LINE.from - 600, LINE.from], [LINE.to, LINE.to + 600]]) {
    for (const s of [-1, 1]) {
      lifts.push(at(box(40, LINE.y + 120, 40, 1), x0, (LINE.y + 120) / 2, s * (LINE.half + 40)));
      lifts.push(at(box(40, LINE.y + 120, 40, 1), x1, (LINE.y + 120) / 2, s * (LINE.half + 40)));
      lifts.push(strutBox([x0, 60, s * (LINE.half + 40)], [x1, LINE.y, s * (LINE.half + 40)], 24));
    }
  }
  for (const s of [-1, 1]) lifts.push(at(box(ST.autoclave.x - LINE.to + 400, 24, 30, 1), (LINE.to + ST.autoclave.x - 800) / 2 + 200, LINE.y - 12, s * 300));
  X(L, bake(lifts), FRAME);

  /* ═════ 1 · THE INJECTION PRESS (upstream, off the belt; its axis along x at z 0) ═════ */
  const AX = 1350; //                                  the barrel's axis (y)
  const XP = -1300; //                                 the parting plane (x), closed
  const press = new THREE.Group();
  L.add(press);
  X(press, box(ST.press.len, 850, 900, 3).translate(ST.press.x, 425, 0), FRAME); //                         the bed
  const PLATEN = { rim: 0.14, edge: 0.42, width: 1.9, opacity: 0.6 };
  X(press, bake([box(140, 900, 900, 3).translate(-1500, AX, 0), box(140, 900, 900, 3).translate(-450, AX, 0)]), PLATEN); // fixed and rear platens
  X(press, bake([0, 1].flatMap((a) => [-1, 1].map((s) => cylX(30, 1190, 2, 28).translate(-975, a ? 1720 : 980, s * 380)))), FRAME); // tie bars
  X(press, box(130, 640, 640, 3).translate(XP - 65, AX, 0), BODY); //                                       the mould's fixed half
  X(press, cylX(120, 140, 3).translate(-590, AX, 0), BODY); //                                             the clamp cylinder
  const rod = X(press, cylX(50, 1, 0.2, 32), FRAME);
  const mov = new THREE.Group(); //                    the moving platen and the moving half (open: +300 along x)
  press.add(mov);
  X(mov, bake([box(140, 900, 900, 3).translate(-1100, AX, 0), box(130, 640, 640, 3).translate(XP + 65, AX, 0)]), PLATEN);
  const CAV = []; //                                   the eight cavities on the parting plane (y, z)
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) CAV.push([AX + (r ? 85 : -85), (c - 1.5) * 170]);
  const insert = mat(GREY.light, { rough: 0.3, metal: 0.4 });
  const insGeo = cylX(26, 10, 1, 36);
  for (const [y, z] of CAV) {
    P(press, insGeo, insert, XP - 5, y, z, 0.35);
    P(mov, insGeo, insert, XP + 5, y, z, 0.35);
  }
  // the barrel, its heater bands, the nozzle; the screw inside; the hopper and its pellets; the drive
  X(press, bake([cylX(80, 1500, 3, 48).translate(-2320, AX, 0), cyl(14, 60, 1, 32, 40).rotateZ(-Math.PI / 2).translate(-1600, AX, 0)]), BODY);
  X(press, bake([0, 1, 2, 3, 4, 5].map((k) => cylX(94, 70, 2, 48).translate(-2900 + k * 230, AX, 0))), FRAME);
  const bandGlow = glow(BRAND.ink, 0.12, { additive: true });
  const bands = new THREE.Mesh(bake([0, 1, 2, 3, 4, 5].map((k) => cylX(95.5, 56, 1, 48).translate(-2900 + k * 230, AX, 0))), bandGlow);
  press.add(bands);
  const screw = new THREE.Group();
  screw.position.set(0, AX, 0);
  press.add(screw);
  const screwMat = mat(GREY.mid, { rough: 0.35, metal: 0.45 });
  P(screw, cylX(30, 1250, 2), screwMat, -2325, 0, 0, 0.35);
  {
    const pts = [];
    for (let i = 0; i <= 320; i++) {
      const t = i / 320;
      const a = t * TAU * 11;
      pts.push(new THREE.Vector3(-2950 + t * 1250, Math.cos(a) * 52, Math.sin(a) * 52));
    }
    P(screw, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 640, 9, 6), screwMat, 0, 0, 0, 0);
  }
  X(press, lathe([[72, 0], [72, 70], [240, 540], [250, 600]], 48).translate(-2750, AX + 80, 0), BODY); //   the hopper
  P(press, lathe([[0, 0], [70, 0], [70, 60], [190, 360], [0, 420]], 40, { bevel: 2 }).translate(-2750, AX + 85, 0), mat(GREY.dark, { rough: 0.8 }), 0, 0, 0, 0.3); // the pellets in it
  X(press, bake([box(300, 640, 700, 3).translate(-3150, 1170, 0), cylX(150, 260, 3).translate(-3140, 1700, 0)]), BODY); // the drive
  // the hot plastic: sprue, runners, cavities (glows of warm ink, revealed in order)
  const meltMat = [glow(BRAND.ink, 0, { additive: true }), glow(BRAND.ink, 0, { additive: true }), glow(BRAND.ink, 0, { additive: true }), glow(BRAND.ink, 0, { additive: true })];
  const meltBarrel = new THREE.Mesh(cylX(40, 420, 1, 32).translate(-1870, AX, 0), meltMat[0]);
  const sprue = new THREE.Mesh(cylX(11, 270, 0.5, 20).translate(-1435, AX, 0), meltMat[1]);
  const runners = new THREE.Mesh(bake([box(8, 178, 8, 1).translate(XP, AX, 0), ...[-1, 1].map((s) => box(8, 8, 520, 1).translate(XP, AX + s * 85, 0))]), meltMat[2]);
  const cavities = new THREE.Mesh(bake(CAV.map(([y, z]) => cylX(18, 3, 0.4, 28).translate(XP, y, z))), meltMat[3]);
  press.add(meltBarrel, sprue, runners, cavities);
  // the shells: on the moving half, then in the robot's cups, then on the pallet
  const shellMat = mat(GREY.light, { rough: 0.35 });
  const cupMat = mat(GREY.dark);
  const shells = [];
  const cups = [];
  const fingers = [];
  const fcGeo = lathe(FC_P, 40, { bevel: 0.25 });
  const cupGeo = cyl(8, 10, 0.6, 24);
  const fingerGeo = box(10, 10, 1, 0.3).translate(0, 0, 0.5);
  for (let k = 0; k < 8; k++) {
    shells.push(P(L, fcGeo, shellMat, 0, 0, 0, 0.4));
    cups.push(P(L, cupGeo, cupMat, 0, 0, 0, 0.4));
    fingers.push(X(L, fingerGeo, FRAME));
  }
  // the take-out robot: two portals, a beam along x, a carriage, a telescopic arm, a hub
  {
    const g = [];
    for (const x of [-1250, 2250]) {
      for (const s of [-1, 1]) g.push(at(box(60, 2380, 60, 2), x, 1190, s * 600), at(box(200, 12, 160, 2), x, 6, s * 600));
      g.push(at(box(80, 90, 1260, 2), x, 2390, 0));
    }
    g.push(at(box(3600, 80, 100, 2), 500, 2450, 0));
    X(L, bake(g), FRAME);
  }
  const carriage = X(L, box(170, 110, 170, 3), BODY);
  const arm = X(L, box(50, 1, 50, 1).translate(0, -0.5, 0), BODY);
  const hub = X(L, box(70, 40, 70, 2), BODY);
  A.pressMould.position.set(XP, AX, 0);

  /* ═════ the stations: a portal across the line, a head of eight tools ═════ */
  const portal = (x, beamY, span = 1320) => {
    const g = [];
    for (const s of [-1, 1]) g.push(at(box(70, beamY, 70, 2), x, beamY / 2, (s * span) / 2), at(box(220, 12, 170, 2), x, 6, (s * span) / 2));
    g.push(at(box(130, 110, span + 80, 3), x, beamY + 55, 0));
    return X(L, bake(g), FRAME);
  };
  const head8 = (x, build, plateY) => {
    const head = new THREE.Group();
    head.position.x = x;
    L.add(head);
    for (let k = 0; k < 8; k++) {
      const t = build(k === HERO_K);
      t.position.set(SLOTS[k][0], 0, SLOTS[k][1]);
      head.add(t);
    }
    const zs = [SLOTS[0][1], SLOTS[SLOTS.length - 1][1]];
    X(head, bake([...zs.map((z) => box(1000, 24, 34, 2).translate(0, plateY, z)), ...[-480, 0, 480].map((x) => box(34, 24, Math.abs(zs[1] - zs[0]) + 34, 2).translate(x, plateY + 2, 0))]), FRAME);
    return head;
  };
  /** The portal of a station and the head's slide, long enough to reach through the beam when the head is down. */
  const station = (x, head, downY, plateTop, rise) => {
    const beamY = downY + rise + plateTop + 420;
    portal(x, beamY);
    const len = beamY + 110 - downY - plateTop;
    X(head, box(110, len, 110, 2).translate(0, plateTop + len / 2, 0), FRAME);
    return beamY;
  };
  const HX = HERO.slot[0];
  const HZ = HERO.slot[2];

  /* ═════ 2 · THE DOSING NOZZLES (ST.dose) ═════ */
  const tipDown = HY + FL + ST.dose.tip;
  const needleMat = mat(GREY.light, { rough: 0.3, metal: 0.35 }); // light on the dark: the tip reads
  const valveMat = mat(GREY.dark);
  const doseHead = head8(ST.dose.x, (hero) => {
    const g = new THREE.Group();
    T(g, lathe([[0, 0], [2.6, 0], [3.2, 1.2], [5, 26], [9, 46], [9, 52], [0, 52]], 32, { bevel: 0.3 }), hero, needleMat);
    T(g, cyl(20, 64, 1.5), hero, valveMat, BODY, 0, 84, 0);
    T(g, cyl(8, 22, 0.5), hero, valveMat, FRAME, 0, 127, 0);
    return g;
  }, 150);
  const doseBeam = station(ST.dose.x, doseHead, tipDown, 163, 200);
  X(L, cylZ(78, 560, 3).translate(ST.dose.x, doseBeam + 190, 0), BODY); //           the monomer's tank on the beam
  X(L, cylZ(70, 540, 2).scale(1, 0.55, 1).translate(ST.dose.x, doseBeam + 160, 0), { rim: 0.1, edge: 0.2, width: 1.8, opacity: 0.35 }); // its level
  doseHead.add(A.nozzleTip);
  A.nozzleTip.position.set(HX, 0, HZ);

  /* ═════ 3 · THE VACUUM BELLS (ST.vac) ═════ */
  const rimMat = mat(GREY.dark, { rough: 0.45 });
  const bellProfile = [[40, 0], [40, 72], [34, 97], [20, 110], [9, 114], [0, 114]];
  const vacHead = head8(ST.vac.x, (hero) => {
    const g = new THREE.Group();
    X(g, lathe(bellProfile, 48), { rim: 0.24, edge: 0.5, width: 1.9, opacity: 0.8, spec: 0.35 });
    T(g, lathe([[38.5, 0], [45, 0], [45, 8], [38.5, 8]], 48, { bevel: 0.6 }), hero, rimMat, FRAME);
    X(g, cyl(8, 26, 0.6).translate(0, 125, 0), FRAME);
    return g;
  }, 150);
  station(ST.vac.x, vacHead, HY, 163, 300);
  X(vacHead, cylX(10, 900, 1).translate(0, 140, 0), FRAME);
  X(L, bake([box(320, 260, 260, 3).translate(ST.vac.x + 520, 130, 780), cylX(70, 200, 2).translate(ST.vac.x + 520, 330, 780)]), BODY); // the pump
  vacHead.add(A.bellRim);
  A.bellRim.position.set(HX, 0, HZ);
  const vacAir = makeStreaks({
    count: 72, seed: 11, len: 26, width: 1.6, k: 0.55,
    fill: (i, r) => {
      const [sx, sz] = SLOTS[i % 8];
      const a = r() * TAU;
      const rr = 8 + r() * 26;
      const o = [ST.vac.x + sx + Math.cos(a) * rr, HY + 4 + r() * 50, sz + Math.sin(a) * rr];
      const dx = ST.vac.x + sx - o[0];
      const dy = HY + 118 - o[1];
      const dz = sz - o[2];
      const l = Math.hypot(dx, dy, dz);
      return { o, d: [dx / l, dy / l, dz / l], l1: l, s: [0, 1, 0], l2: 50, speed: 60 + r() * 40 };
    },
  });
  L.add(vacAir.mesh);

  /* ═════ 4 · THE UV TUNNEL, UNDER NITROGEN (ST.uv) ═════ */
  const uvH = ST.uv.h * 0.58;
  const tunnel = makeFurnace({ kind: "lehr", length: ST.uv.len, half: 560, height: uvH, melt: 120, zones: 4, fans: 1, fire: "none", lines: 0.46, rim: 0.12 });
  tunnel.group.position.set(ST.uv.x - ST.uv.len / 2, LINE.y - 120, 0);
  L.add(tunnel.group);
  const tubeY = LINE.y - 120 + uvH - 60;
  const tubeXs = [];
  for (let k = -3; k <= 8; k++) tubeXs.push(ST.uv.x + HX + k * 230);
  X(L, bake(tubeXs.flatMap((x) => [cylZ(7, 1000, 0.5, 20).translate(x, tubeY, 0), box(70, 4, 1010, 0.5).translate(x, tubeY + 22, 0)])), FRAME);
  const tubeMat = glow(BRAND.veille, 0, {});
  const tubes = new THREE.Mesh(bake(tubeXs.map((x) => cylZ(4.6, 980, 0.3, 16).translate(x, tubeY, 0))), tubeMat);
  L.add(tubes);
  const toVeille = (lamp) => {
    lamp.mats[0].uniforms.uColor.value = new THREE.Color(BRAND.veille);
    lamp.mats[1].uniforms.uColor.value = new THREE.Color(BRAND.veille);
    setGlow(lamp.mats[2], 1.9, VEILLE);
    return lamp;
  };
  const washes = [0, 1, 2, 3].map((j) => {
    const w = toVeille(makeLamp({ length: tubeY - 15 - HY, r0: 40, r1: 300, k: 0.13 }));
    w.group.position.set(ST.uv.x - 1050 + j * 700, tubeY - 15, 0);
    L.add(w.group);
    return w;
  });
  const heroUV = toVeille(makeLamp({ length: tubeY - 12 - HY - 16, r0: 7, r1: 34, k: 0.55 }));
  heroUV.group.position.set(ST.uv.x + HX, tubeY - 12, HZ);
  L.add(heroUV.group);
  A.uvLamp.position.set(ST.uv.x + HX, tubeY, HZ);
  const n2 = makeStreaks({
    count: 80, seed: 5, len: 170, width: 3, k: 0.3,
    fill: (i, r) => ({ o: [ST.uv.x - 1450 + r() * 2900, HY + 40 + r() * 230, (r() - 0.5) * 960], d: [-1, 0, 0], l1: 500 + r() * 700, speed: 110 + r() * 60 }),
  });
  L.add(n2.mesh);

  /* ═════ 5 · THE QUARTZ LINE (QUARTZ, beside the tunnel) ═════ */
  {
    const g = [box(1100, 36, 460, 2).translate(QUARTZ.x, QUARTZ.y - 58, QUARTZ.z)];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.push(at(box(30, QUARTZ.y - 76, 30, 1), QUARTZ.x + sx * 510, (QUARTZ.y - 76) / 2, QUARTZ.z + sz * 200));
    g.push(at(box(40, 360, 40, 1), QUARTZ.x + 300, QUARTZ.y + 140, QUARTZ.z - 160), at(box(340, 30, 40, 1), QUARTZ.x + 150, QUARTZ.y + 330, QUARTZ.z - 160));
    g.push(at(box(40, 30, 180, 1), QUARTZ.x, QUARTZ.y + 330, QUARTZ.z - 80));
    X(L, bake(g), FRAME);
    X(L, bake([box(150, 120, 150, 3).translate(QUARTZ.x, QUARTZ.y + 260, QUARTZ.z), cyl(24, 100, 1).translate(QUARTZ.x, QUARTZ.y + 150, QUARTZ.z)]), BODY);
    const qline = makeConveyor({ from: QUARTZ.x - 520, to: QUARTZ.x + 520, half: 60, y: QUARTZ.y, pitch: 32, radius: 4, rails: false, legs: 5000, mark: 0, lines: 0.12 });
    qline.group.position.z = QUARTZ.z;
    L.add(qline.group);
  }
  const quartzLamp = toVeille(makeLamp({ length: 92, r0: 12, r1: 22, k: 0.7 }));
  quartzLamp.group.position.set(QUARTZ.x, QUARTZ.y + 100, QUARTZ.z);
  L.add(quartzLamp.group);
  A.quartzMask.position.set(QUARTZ.x, QUARTZ.y + 12, QUARTZ.z);

  /* ═════ 6 · THE DEMOULDING HEATER AND GRIPPERS (ST.demold) ═════ */
  const padTop = HY + 16.2;
  const heatMats = [];
  const fingerPairs = [];
  const demoldHead = head8(ST.demold.x, (hero) => {
    const g = new THREE.Group();
    T(g, cyl(15, 14, 1.2), hero, mat(GREY.dark), BODY, 0, 7, 0);
    T(g, cyl(6, 66, 0.6), hero, mat(GREY.mid), FRAME, 0, 47, 0);
    for (const s of [-1, 1]) {
      const f = new THREE.Group();
      f.position.set(s * 17, 4, 0);
      T(f, box(4, 18, 9, 0.6).translate(0, -7, 0), hero, mat(GREY.mid), FRAME);
      g.add(f);
      fingerPairs.push([f, s]);
    }
    if (hero) {
      const gm = glow(BRAND.ink, 0, { additive: true });
      heatMats.push(gm);
      const d = new THREE.Mesh(new THREE.CircleGeometry(13, 32).rotateX(Math.PI / 2), gm);
      d.position.y = -0.2;
      g.add(d);
    }
    return g;
  }, 92);
  station(ST.demold.x, demoldHead, padTop, 105, 190);
  demoldHead.add(A.heater);
  A.heater.position.set(HX, 0, HZ);

  /* ═════ 7 · THE BATH (ST.bath): my own tank — the kit's flat vat is a mirror of tin, it would hide the lens ═════ */
  const bx = ST.bath.x;
  const bLen = ST.bath.len;
  const bBot = LINE.y - ST.bath.depth;
  {
    const g = [box(bLen, 20, 1040, 2).translate(bx, bBot - 10, 0)];
    for (const s of [-1, 1]) g.push(box(bLen, 420, 16, 1).translate(bx, bBot + 190, s * 520), box(16, 420, 1040, 1).translate(bx + (s * bLen) / 2, bBot + 190, 0));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.push(box(40, bBot - 20, 40, 1).translate(bx + sx * (bLen / 2 - 60), (bBot - 20) / 2, sz * 480));
    for (const s of [-1, 1]) g.push(box(bLen, 14, 24, 1).translate(bx, LINE.y - 7, s * 300)); // the submerged guide rails
    X(L, bake(g), FRAME);
  }
  const water = X(L, box(bLen - 20, 1, 1020, 0.1).translate(0, 0.5, 0), { rim: 0.05, edge: 0.42, width: 1.8, opacity: 0.3, base: 0.002 });
  water.position.set(bx, bBot, 0);
  A.bathSurface.position.set(bx + HX, bBot, HZ);

  /* ═════ 8 · THE INSPECTION CAMERAS (ST.scan) ═════ */
  const objY = HY + 70;
  const camHead = head8(ST.scan.x, (hero) => {
    const g = new THREE.Group();
    T(g, cyl(13, 40, 1.2), hero, mat(GREY.dark, { rough: 0.35 }), BODY, 0, 20, 0);
    T(g, lathe([[0, 0], [17, 0], [17, 6], [13, 9], [0, 9]], 40, { bevel: 0.5 }), hero, mat(GREY.mid), FRAME, 0, 40, 0);
    T(g, box(64, 92, 64, 2.5), hero, mat(GREY.mid), BODY, 0, 96, 0);
    if (hero) {
      const glint = new THREE.Mesh(new THREE.CircleGeometry(6.5, 32).rotateX(Math.PI / 2), glow(BRAND.ink, 0.55, { additive: true }));
      glint.position.y = -0.2;
      g.add(glint);
    }
    return g;
  }, 150);
  station(ST.scan.x, camHead, objY, 163, 120);
  camHead.add(A.camLens);
  A.camLens.position.set(HX, 0, HZ);
  const rake = makeLamp({ length: 160, r0: 6, r1: 34, k: 0.85 });
  {
    const from = V0.set(ST.scan.x + HX - 150, HY + 62, HZ);
    rake.group.position.copy(from);
    rake.group.quaternion.setFromUnitVectors(V1.set(0, -1, 0), new THREE.Vector3(150, -58, 0).normalize());
    L.add(rake.group);
    X(L, bake([box(46, 46, 70, 2).translate(ST.scan.x + HX - 170, HY + 70, HZ), box(14, 70, 14, 1).translate(ST.scan.x + HX - 170, HY + 12, HZ)]), FRAME);
  }

  /* ═════ 9 · THE AIR JET AND THE REJECT BIN (ST.reject) ═════ */
  const jx = ST.reject.x + HX;
  P(L, cylZ(4, 40, 0.5, 24), mat(GREY.mid, { rough: 0.3 }), jx, HY + 12, HZ - 70, 0.4);
  X(L, bake([box(40, 40, 40, 2).translate(jx, HY + 12, HZ - 110), box(14, HY + 12, 14, 1).translate(jx, (HY + 12) / 2, HZ - 130)]), FRAME);
  A.jet.position.set(jx, HY + 12, HZ - 50);
  const binY = 560;
  {
    const g = [box(360, 14, 320, 2).translate(jx + 20, binY, ST.reject.z)];
    for (const s of [-1, 1]) g.push(box(360, 300, 10, 1).translate(jx + 20, binY + 150, ST.reject.z + s * 160), box(10, 300, 320, 1).translate(jx + 20 + s * 180, binY + 150, ST.reject.z));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.push(box(24, binY, 24, 1).translate(jx + 20 + sx * 160, binY / 2, ST.reject.z + sz * 140));
    X(L, bake(g), BODY);
  }
  const lensGeo = lathe([[0, 0], [4, 0.45], [7, 1.4], [7, 1.75], [4, 0.95], [0, 0.45]], 40);
  const lensMat = mat(0xc4cacd, { rough: 0.25 });
  const flawMat = glow(BRAND.signal, 0.8, { additive: true });
  const flawGeo = new THREE.TorusGeometry(7.4, 0.45, 6, 40).rotateX(Math.PI / 2);
  for (let k = 0; k < 5; k++) {
    const l = P(L, lensGeo, lensMat, jx - 80 + k * 42, binY + 8, ST.reject.z - 60 + ((k * 37) % 120), 0.35);
    l.rotation.set(0.2 * Math.sin(k * 2.1), k, 0.15 * Math.cos(k * 1.3));
    l.add(new THREE.Mesh(flawGeo, flawMat));
  }
  const flying = P(L, lensGeo, lensMat, 0, 0, 0, 0.4);
  const puff = makeStreaks({
    count: 28, seed: 9, len: 120, width: 2.6, k: 0.6,
    fill: (i, r) => {
      const d = [(r() - 0.5) * 0.14, 0.05 + r() * 0.1, 1];
      const l = Math.hypot(...d);
      return { o: [jx + (r() - 0.5) * 8, HY + 12 + (r() - 0.5) * 6, HZ - 48], d: d.map((v) => v / l), l1: 700 + r() * 400, speed: 1000 + r() * 300 };
    },
  });
  L.add(puff.mesh);

  /* ═════ 10 · THE GAUGE (sample): a column beside the line, an arm that swings over the hero's lens ═════ */
  const gauge = new THREE.Group();
  L.add(gauge);
  X(gauge, box(50, HY + 120, 50, 2).translate(0, (HY + 120) / 2, -330), FRAME);
  const gArm = new THREE.Group();
  gArm.position.set(0, HY + 90, -330);
  gauge.add(gArm);
  X(gArm, box(24, 20, 330, 1).translate(0, 0, 165), BODY);
  X(gArm, box(16, 60, 16, 1).translate(0, -30, 330), FRAME);
  P(gArm, new THREE.TorusGeometry(13, 2.2, 10, 48).rotateX(Math.PI / 2), mat(GREY.light, { rough: 0.3 }), 0, -60, 330, 0.4);
  P(gArm, cyl(2.4, 26, 0.3), mat(GREY.mid), 0, -60, 330, 0.3);

  /* ═════ 11 · THE BLISTER SEALER (ST.pack) ═════ */
  const sealTop = HY + 6.4;
  const sealMats = [];
  const sealHead = head8(ST.pack.x, (hero) => {
    const g = new THREE.Group();
    T(g, box(40, 14, 36, 1.2), hero, mat(GREY.dark), BODY, 0, 7, 0);
    T(g, cyl(7, 74, 0.6), hero, mat(GREY.mid), FRAME, 0, 51, 0);
    if (hero) {
      const gm = glow(BRAND.ink, 0, { additive: true });
      sealMats.push(gm);
      const d = new THREE.Mesh(new THREE.PlaneGeometry(37, 33).rotateX(Math.PI / 2), gm);
      d.position.y = -0.2;
      g.add(d);
    }
    return g;
  }, 100);
  station(ST.pack.x, sealHead, sealTop, 113, 160);
  X(L, bake([cylZ(150, 640, 4, 64).translate(ST.pack.x - 760, 1520, 0), cylZ(24, 760, 1).translate(ST.pack.x - 760, 1520, 0)]), BODY); // the foil's reel
  X(L, new THREE.PlaneGeometry(900, 600).rotateX(-Math.PI / 2).rotateZ(-0.62).translate(ST.pack.x - 420, 1240, 0), WALL); // its web
  sealHead.add(A.sealHead);
  A.sealHead.position.set(HX, 0, HZ);

  /* ═════ 12 · THE AUTOCLAVE (ST.autoclave): the kit's drum; its warmth repainted ink — steam is not a threat ═════ */
  const axisY = ST.autoclave.r + 100;
  const clave = makeVat({ shape: "cylinder", length: ST.autoclave.len, radius: ST.autoclave.r, axisY });
  clave.group.position.x = ST.autoclave.x - ST.autoclave.len / 2;
  clave.group.traverse((o) => {
    const u = o.material?.uniforms;
    if (u?.uColor?.value?.isColor && u.uColor.value.getHex() === new THREE.Color(BRAND.signal).getHex()) u.uColor.value = new THREE.Color(BRAND.ink);
  });
  L.add(clave.group);
  A.autoclaveDoor.position.set(ST.autoclave.x - ST.autoclave.len / 2, axisY, 0);
  const trolley = new THREE.Group();
  L.add(trolley);
  {
    const g = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.push(at(box(22, 1130, 22, 1), sx * 620, 150 + 565, sz * 330), at(cylZ(26, 20, 1, 24), sx * 560, 150, sz * 330));
    X(trolley, bake(g), FRAME);
    X(trolley, bake([...SHELF.map((y) => at(box(1260, 10, 690, 1), 0, y, 0)), at(box(1260, 16, 690, 1), 0, LINE.y - 8, 0)]), WALL);
  }
  const PX = ST.autoclave.x + HERO.slot[0]; //  the hero blister on the trolley (c5, 463 → 477)
  const PZ = HERO.slot[2];
  const clEnd = ST.autoclave.x + ST.autoclave.len / 2 - 120;
  /** A run that passes under the hero pallet (|x| < 420, below its top, behind it): the close shots look down through
   *  the X-ray pallet onto it, and a 7 cm streak at 55 cm/s crosses their frame in a few frames (c5, 475,0). */
  const underHero = (f) => {
    for (let k = 0; k <= 24; k++) {
      const t = (k / 24) * f.l1;
      const x = f.o[0] + f.d[0] * t;
      const y = f.o[1] + f.d[1] * t + (k === 24 ? f.l2 : 0);
      const z = f.o[2] + f.d[2] * t;
      if (Math.abs(x - PX) < 420 && y < HY + 10 && z > PZ - 470 && z < PZ + 40) return true;
    }
    return false;
  };
  const steam = makeStreaks({
    count: 150, seed: 21, len: 230, width: 7, k: 0.45,
    fill: (i, r) => {
      const a = r() * TAU;
      const rr = Math.sqrt(r()) * (ST.autoclave.r - 120);
      const s = r() < 0.5 ? -1 : 1;
      const f = { o: [ST.autoclave.x - ST.autoclave.len / 2 + 120 + r() * (ST.autoclave.len - 240), axisY + Math.sin(a) * rr, Math.cos(a) * rr], d: [s, (r() - 0.5) * 0.3, (r() - 0.5) * 0.3], l1: 400 + r() * 600, s: [0, 1, 0], l2: 120, speed: 55 + r() * 60 };
      if (underHero(f)) Object.assign(f, { o: [PX + 420, f.o[1], f.o[2]], d: [1, f.d[1], f.d[2]], l1: Math.min(f.l1, clEnd - PX - 420) }); // the far side
      return f;
    },
  });
  L.add(steam.mesh);
  // …and the steam the close shots see (c5, 463 → 477, the hero's blister on the trolley): the drum's streaks are 7 cm
  // wide over 24 m, never in a frame of 30 cm. Soft veils that rise slowly off the foil, around and in front of the
  // blister (`plume`), and broad ones behind and beside it for the inside shot (`haze`) — never between the close camera
  // (az ≈ 0, +z) and its blister. Each stops under the header's band (the top 19 % of the frame) at the closest pose
  // that sees it (measured over c5's poses): h < 13,5 + 0,58 z in the close shot (d 104 → 58), h < 84 + 0,29 z − x/18
  // (x > 0) in the inside shot (d 420 → 290); behind z −100 the haze sits above the close shot's frame. Driven by `steam`.
  const rise = (a, b) => {
    const l = Math.hypot(a, 1, b);
    return [a / l, 1 / l, b / l];
  };
  /** A veil from (x, y0, z) off the hero's slot, rising `up` cm in two runs (up, then leaning to one side). */
  const veil = (r, x, y0, z, up, speed, len, width) => {
    const d = rise((r() - 0.5) * 0.5, (r() - 0.5) * 0.3);
    const s = rise((r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.5), (r() - 0.5) * 0.4);
    return { o: [PX + x, HY + y0, PZ + z], d, l1: (0.6 * up) / d[1], s, l2: (0.4 * up) / s[1], speed, len, width };
  };
  const plume = makeStreaks({
    count: 30, seed: 47, len: 1, width: 1, minPx: 2, k: 0.2, corner: 4,
    fill: (i, r) => {
      const z = -8 + r() * 32;
      const y0 = 1 + r() * 2;
      const up = 0.8 * (13.5 + 0.58 * z) - y0;
      return veil(r, -34 + r() * 72, y0, z, up, 2.8 + r() * 1.6, (1 + 0.4 * r()) * up, 1.3 + r() * 1.1); // long thin wisps: a wide short one reads as a card
    },
  });
  L.add(plume.mesh);
  const haze = makeStreaks({
    count: 30, seed: 53, len: 1, width: 1, minPx: 2, k: 0.12, corner: 12,
    fill: (i, r) => {
      let x = 0;
      let z = 0;
      if (i < 10) {
        // the inside shot's foreground, beside the blister: beside and behind the close camera, out of its frame
        x = (r() < 0.5 ? -1 : 1) * (60 + r() * 160);
        z = 50 + r() * 120;
        const up = 30 + r() * 25;
        return veil(r, x, r() * 8, z, up, 9 + r() * 5, (0.9 + 0.4 * r()) * up, 4 + r() * 4);
      }
      do {
        x = (r() - 0.5) * 460;
        z = -170 + r() * 210;
      } while (z > -100 && Math.abs(x) < 95);
      const y0 = r() * 12;
      const up = 0.8 * (84 + 0.29 * z - 0.055 * Math.max(x, 0)) - y0;
      return veil(r, x, y0, z, up, 9 + r() * 5, (0.9 + 0.4 * r()) * up, 4 + r() * 4);
    },
  });
  L.add(haze.mesh);

  /* ═════ 13 · THE CLEAN ROOM (ROOM) ═════ */
  const room = makeCleanRoom({ length: ROOM.to - ROOM.from, half: ROOM.half, height: ROOM.h, bay: (ROOM.to - ROOM.from) / 10, flow: "down", streaks: 150, slot: { bottom: LINE.y - 220, top: LINE.y + 470, half: LINE.half + 100 }, work: LINE.y });
  room.group.position.x = ROOM.from;
  L.add(room.group);

  for (const k of ["nozzleTip", "bellRim", "heater", "camLens", "sealHead"]) if (!A[k].parent) L.add(A[k]);
  for (const k of ["uvLamp", "quartzMask", "bathSurface", "jet", "autoclaveDoor", "pressMould"]) L.add(A[k]);

  /* ═════════════════════════════ THE BENCH ═════════════════════════════ */
  const bench = { group: new THREE.Group() };
  const U = { uD: { value: 0 }, uRt: { value: 7 } };
  // the liquid's free surface: y = h0 + uD (r²/R² − ½) on its top (constant volume); R = 5, top at 1.6
  const liqPos = "float rq = dot(position.xz, position.xz) / 25.0; transformed.y += uD * (rq - 0.5) * step(1.595, position.y);";
  const liqTop = bent(0xc9cfd2, U, liqPos, "objectNormal = normalize(vec3(-2.0 * uD * position.x / 25.0, 1.0, -2.0 * uD * position.z / 25.0));", "liqTop", { rough: 0.15, metal: 0.05 });
  const liqSide = bent(0xc9cfd2, U, liqPos, "", "liqSide", { rough: 0.15, metal: 0.05, double: true });
  const BOWL = [[0, 0], [1.5, 0.094], [3, 0.381], [4, 0.686], [5, 1.09], [5, 1.6]];
  const MOULD_P = [[0, 0], [6.3, 0], [6.3, 5.6], [5, 5.6], [5, 0.8 + 1.09], [4, 0.8 + 0.686], [3, 0.8 + 0.381], [1.5, 0.8 + 0.094], [0, 0.8]];
  const mouldGlass = { rim: 0.3, edge: 0.55, width: 1.9, opacity: 0.85, spec: 0.45 };
  /** An open spin mould (glass) with its liquid (solid); half: the section by z = 0, the cut face toward +z. */
  const spinMould = (half) => {
    const g = new THREE.Group();
    const phi0 = half ? Math.PI / 2 : 0;
    const phiL = half ? Math.PI : TAU;
    X(g, new THREE.LatheGeometry(MOULD_P.map(([r, y]) => new THREE.Vector2(r, y)), 48, phi0, phiL), mouldGlass);
    const liq = new THREE.Group();
    liq.position.y = 0.8;
    g.add(liq);
    liq.add(new THREE.Mesh(polar(5, 1.6, 6, 48, phi0, phiL), liqTop));
    liq.add(new THREE.Mesh(new THREE.LatheGeometry(BOWL.map(([r, y]) => new THREE.Vector2(r, y)), 48, phi0, phiL), liqSide));
    if (half) {
      const prof = [...MOULD_P.slice(1), ...MOULD_P.slice(1, -1).reverse().map(([r, y]) => [-r, y])];
      X(g, new THREE.ShapeGeometry(new THREE.Shape(prof.map(([x, y]) => new THREE.Vector2(x, y)))), { rim: 0.1, edge: 0.6, width: 1.9, opacity: 0.6 });
      const face = [[-5, 1.6], [-5, 1.09], [-4, 0.686], [-3, 0.381], [-1.5, 0.094], [0, 0], [1.5, 0.094], [3, 0.381], [4, 0.686], [5, 1.09], [5, 1.6]];
      for (let x = 4; x >= -4; x--) face.push([x, 1.6]);
      liq.add(new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(face.map(([x, y]) => new THREE.Vector2(x, y)))), liqSide));
    }
    return { g, liq };
  };
  const rate = (s) => (s < 0.02 ? 0 : s < 1.3 ? 1 : 1.6);

  /* — MERKUR (RECONSTITUTION): perforated strips (a hole every 10 cm at this scale), nuts, two towers, two bearings,
       four spindles with their pulleys and open moulds, a belt, a bicycle dynamo for a motor — */
  const merkur = new THREE.Group();
  merkur.position.set(...MERKUR.at);
  bench.group.add(merkur);
  const stripMat = mat(0x666d71, { rough: 0.45, metal: 0.4 });
  const stripGeo = {};
  const strip = (n) => {
    if (stripGeo[n]) return stripGeo[n];
    const Lh = ((n - 1) * 10) / 2;
    const s = new THREE.Shape();
    s.moveTo(-Lh, -5);
    s.lineTo(Lh, -5);
    s.absarc(Lh, 0, 5, -Math.PI / 2, Math.PI / 2, false);
    s.lineTo(-Lh, 5);
    s.absarc(-Lh, 0, 5, Math.PI / 2, (3 * Math.PI) / 2, false);
    for (let i = 0; i < n; i++) {
      const h = new THREE.Path();
      h.absarc(-Lh + i * 10, 0, 2, 0, TAU, true);
      s.holes.push(h);
    }
    return (stripGeo[n] = plate(s, 1, { bevel: 0.12, round: 1, curveSegments: 8 }).rotateX(-Math.PI / 2).translate(0, -0.5, 0));
  };
  const pieces = [];
  const piece = (obj, bp, br, fp, fr, hop = 70) => {
    const q = (r) => new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2]));
    pieces.push({ obj, bp: new THREE.Vector3(...bp), bq: q(br), fp: new THREE.Vector3(...fp), fq: q(fr), hop, a: 0, b: 1 });
    merkur.add(obj);
    return obj;
  };
  const stripPiece = (n, bp, br, fp, fr) => {
    const g = new THREE.Group();
    P(g, strip(n), stripMat, 0, 0, 0, 0.4);
    return piece(g, bp, br, fp, fr);
  };
  const H = Math.PI / 2;
  const LS = [0, 0, 0]; //   along x, flat
  const ZS = [0, H, 0]; //   along z, flat
  const VS = [0, 0, H]; //   standing (its length up), its face toward x
  // laid out (merkur 0): strips side by side in the machine's footprint, spindles and dynamo in front
  let fl = 0;
  const flat = () => [0, 0.6, -110 + 15 * fl++];
  for (const z of [-120, 120]) stripPiece(41, [0, 0.6, z], LS, flat(), LS);
  for (const x of [-200, 200]) stripPiece(25, [x, 1.7, 0], ZS, flat(), LS);
  for (const x of [-200, 200]) for (const z of [-120, 120]) stripPiece(25, [x + (x < 0 ? 4 : -4), 127, z], VS, flat(), LS);
  for (const y of [50, 170]) for (const x of [-193, 193]) stripPiece(25, [x, y, 0], ZS, flat(), LS);
  for (const z of [-120, 120]) stripPiece(41, [0, 253, z], LS, flat(), LS);
  for (const y of [51.1, 171.1]) stripPiece(41, [0, y, 40], LS, flat(), LS);
  // the dynamo (a bicycle « bottle »), on its bracket, its roller up at the belt's height; two wires to the mains
  const dynamo = new THREE.Group();
  P(dynamo, lathe([[0, 0], [11, 0], [14, 6], [15, 30], [13, 44], [8, 50], [0, 50]], 40, { bevel: 0.8 }), mat(GREY.dark, { rough: 0.4, coat: 0.4 }), 0, 30, 0, 0.4);
  P(dynamo, cyl(5, 12, 0.5, 24), mat(GREY.light, { rough: 0.6 }), 0, 86, 0, 0.4);
  P(dynamo, cyl(1.4, 10, 0.2, 12), mat(GREY.mid), 0, 77, 0, 0);
  P(dynamo, strip(9), stripMat, 0, 29.5, 0, 0.4);
  {
    const wire = (dz) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-12, 46, dz], [-26, 40, dz], [-38, 12, dz * 3], [-60, 1, dz * 8], [-140, 1, -20 + dz * 12]].map((p) => new THREE.Vector3(...p))), 40, 0.9, 6);
    const wm = mat(0x2c3135, { rough: 0.8 });
    P(dynamo, wire(2), wm, 0, 0, 0, 0);
    P(dynamo, wire(-2), wm, 0, 0, 0, 0);
  }
  dynamo.add(A.dynamo);
  A.dynamo.position.set(0, 86, 0);
  piece(dynamo, [MERKUR.dynamo[0], 0, MERKUR.dynamo[2]], [0, 0, 0], [-200, 15, -150], [0, 0.4, H]);
  stripPiece(4, [-196, 16, MERKUR.dynamo[2]], VS, flat(), LS);
  // the spindles: axle, collars, grooved pulley, the open mould on top (a drop above it, then the liquid)
  const axleMat = mat(GREY.light, { rough: 0.3, metal: 0.45 });
  const pulleyMat = mat(GREY.mid, { rough: 0.4, metal: 0.4 });
  const spX = [];
  for (let s = 0; s < MERKUR.spindles; s++) spX.push((s - (MERKUR.spindles - 1) / 2) * MERKUR.pitch);
  const rotors = [];
  const drops = [];
  const liquids = [];
  let frontWhole = null;
  let frontHalf = null;
  const dropMat = mat(0xc9cfd2, { rough: 0.15 });
  const spinStack = (parent, y0, y1, py, my, withHalf) => {
    const rotor = new THREE.Group();
    parent.add(rotor);
    P(rotor, cyl(1.5, y1 - y0, 0.2, 16), axleMat, 0, (y0 + y1) / 2, 0, 0);
    P(rotor, lathe([[0, -2.4], [13, -2.4], [13, -0.9], [11, 0], [13, 0.9], [13, 2.4], [0, 2.4]], 48, { bevel: 0.3 }), pulleyMat, 0, py, 0, 0.4);
    for (let k = 0; k < 4; k++) P(rotor, cyl(2, 5, 0.2, 12), mat(GREY.dark), Math.cos((k * TAU) / 4) * 7, py, Math.sin((k * TAU) / 4) * 7, 0);
    P(rotor, lathe([[0, -14], [2.4, -14], [4, -6], [8.2, -1.2], [8.2, 0], [0, 0]], 40, { bevel: 0.3 }), pulleyMat, 0, my, 0, 0.4); // the holder under the mould
    P(rotor, cyl(1.2, 2, 0.2, 10), mat(GREY.light), 7.5, my - 0.6, 0, 0); // a mark: the turn reads
    const whole = spinMould(false);
    whole.g.position.y = my;
    rotor.add(whole.g);
    liquids.push(whole.liq);
    let halfM = null;
    if (withHalf) {
      halfM = spinMould(true);
      halfM.g.position.y = my;
      parent.add(halfM.g);
      liquids.push(halfM.liq);
    }
    const drop = P(parent, new THREE.SphereGeometry(1.3, 16, 12), dropMat, 0, my + 40, 0, 0);
    drops.push([drop, my]);
    return { rotor, whole: whole.g, half: halfM ? halfM.g : null };
  };
  for (let s = 0; s < MERKUR.spindles; s++) {
    const g = new THREE.Group();
    for (const y of [54.5, 174.5]) P(g, cyl(3, 3, 0.3, 16), mat(GREY.dark), 0, y, 0, 0);
    const st = spinStack(g, 45, MERKUR.mouldY, 89, MERKUR.mouldY, s === 0);
    rotors.push(st.rotor);
    if (s === 0) {
      frontWhole = st.whole;
      frontHalf = st.half;
      A.merkurMould.position.set(0, MERKUR.mouldY + 0.8 + 1.6, 0);
      g.add(A.merkurMould);
    }
    piece(g, [spX[s], 0, 40], [0, 0, 0], [70, 9, -172 + s * 18], [0, 0, H]);
  }
  // the belt, around the dynamo's roller and the four pulleys
  {
    const y = 89;
    const pts = [[-155.8, y, 70], [-150, y, 75.8], [-120, y, 53.6], [-40, y, 53.6], [40, y, 53.6], [120, y, 53.6], [133.6, y, 40], [120, y, 26.4], [40, y, 26.4], [-40, y, 26.4], [-120, y, 26.4], [-150, y, 64.2]];
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), true, "centripetal");
    const g = new THREE.Group();
    P(g, new THREE.TubeGeometry(curve, 220, 0.9, 6, true), mat(0x2c3135, { rough: 0.85 }), 0, 0, 0, 0);
    piece(g, [0, 0, 0], [0, 0, 0], [40, -88, 165], [0, 0, 0], 40);
  }
  // the nuts, at the joints (they go on last)
  const nutGeo = cyl(2.6, 1.8, 0.25, 6);
  const nutMat = mat(GREY.dark, { rough: 0.4, metal: 0.45 });
  const joints = [];
  for (const x of [-200, 200]) for (const z of [-120, 120]) joints.push([x, 3, z], [x, 254.5, z], [x + (x < 0 ? 7 : -7), 51.6, z], [x + (x < 0 ? 7 : -7), 171.6, z]);
  for (const x of [-185, 185]) for (const y of [52.5, 172.5]) joints.push([x, y, 40]);
  joints.forEach((p, j) => {
    const g = new THREE.Group();
    P(g, nutGeo, nutMat, 0, 0, 0, 0.35);
    piece(g, p, [0, 0, 0], [180 + (j % 6) * 7, 1, 150 + Math.floor(j / 6) * 7], [0, 0, 0], 30);
  });
  // the windows of the assembly, in the order of the list
  {
    const nMain = pieces.length - joints.length;
    pieces.forEach((p, i) => {
      if (i < nMain) {
        p.a = 0.02 + (i / nMain) * 0.66;
        p.b = p.a + 0.2;
      } else {
        p.a = 0.72 + ((i - nMain) / joints.length) * 0.2;
        p.b = p.a + 0.06;
      }
      p.obj.position.copy(p.bp);
      p.obj.quaternion.copy(p.bq);
    });
  }
  // the four lenses of that Christmas, laid in front of the machine
  const fourLens = [];
  for (let s = 0; s < 4; s++) {
    const l = P(merkur, lathe([[0, 0], [3, 0.35], [6, 1.25], [6, 1.5], [3, 0.8], [0, 0.4]], 40), mat(0xc9cfd2, { rough: 0.2 }), 0, 0, 0, 0.4);
    l.visible = false;
    fourLens.push(l);
  }

  /* — TRIO: the diamond lathe, the spin mould, the stand of the plastic pair (lentille.js's mould) — */
  const trio = new THREE.Group();
  bench.group.add(trio);
  const LX = TRIO.lathe[0];
  const LY = TRIO.y;
  const faceX = LX - 14; //                                the button's face (x)
  P(trio, box(160, 20, 50, 1.5), mat(GREY.dark), LX - 20, 10, 0, 0.45);
  P(trio, box(46, LY - 20 + 12, 42, 1.5), mat(GREY.mid), LX - 68, (LY + 12 + 20) / 2, 0, 0.45);
  const chuck = new THREE.Group();
  chuck.position.set(0, LY, 0);
  trio.add(chuck);
  P(chuck, cylX(12, 16, 1, 40), mat(GREY.mid, { rough: 0.35 }), LX - 37, 0, 0, 0.45);
  for (let k = 0; k < 3; k++) {
    const a = (k * TAU) / 3;
    P(chuck, box(6, 4, 3, 0.4), mat(GREY.dark), LX - 30, Math.cos(a) * 9.5, Math.sin(a) * 9.5, 0.4).rotation.x = a;
  }
  const button = new THREE.Group();
  button.position.set(faceX - 6, 0, 0);
  button.rotation.z = -H;
  chuck.add(button);
  {
    const cutPos = "float rr = length(position.xz); float w = smoothstep(uRt - 0.25, uRt + 0.25, rr) * step(5.99, position.y); transformed.y -= w * (0.15 + 1.1 * (1.0 - rr * rr / 49.0));";
    const cutNrm = "{ float rn = length(position.xz); float wn = smoothstep(uRt - 0.25, uRt + 0.25, rn) * step(5.99, position.y); objectNormal = normalize(mix(objectNormal, vec3(-2.2 * position.x / 49.0, 1.0, -2.2 * position.z / 49.0), wn)); }";
    const bt = bent(0xbcc2c5, U, cutPos, cutNrm, "btnTop", { rough: 0.3 });
    const bs = bent(0xbcc2c5, U, cutPos, "", "btnSide", { rough: 0.3 });
    button.add(new THREE.Mesh(polar(7, 6, 10, 56), bt));
    button.add(new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(7, 0), new THREE.Vector2(7, 6)], 56), bs));
    button.add(new THREE.Mesh(polar(7, 0, 2, 56).rotateX(Math.PI), bs));
  }
  const toolPost = new THREE.Group();
  trio.add(toolPost);
  P(toolPost, box(36, 14, 46, 1), mat(GREY.mid), faceX + 12, LY - 26, 22, 0.45);
  P(toolPost, box(10, 12, 34, 0.8), mat(GREY.dark), faceX + 4.5, LY - 2, 19, 0.45);
  P(toolPost, new THREE.OctahedronGeometry(1.6, 0), mat(GREY.light, { rough: 0.1, metal: 0.2 }), faceX + 0.6, LY, 1.4, 0);
  toolPost.add(A.latheTool);
  A.latheTool.position.set(faceX, LY, 0);
  const chipMat = mat(GREY.light, { rough: 0.3 });
  const chips = [];
  for (let k = 0; k < 7; k++) chips.push(P(trio, new THREE.TorusGeometry(1.3, 0.22, 4, 12, Math.PI * 1.4), chipMat, 0, 0, 0, 0));
  // the spin station: a little Merkur column, the same open mould
  const SK = 1.8;
  const spinSt = new THREE.Group();
  spinSt.position.set(TRIO.spin[0], 0, TRIO.spin[2]);
  spinSt.scale.setScalar(SK);
  trio.add(spinSt);
  P(spinSt, strip(5), stripMat, 0, 0.6, 0, 0.4);
  P(spinSt, strip(5), stripMat, 0, 1.7, 0, 0.4).rotation.y = H;
  P(spinSt, strip(4), stripMat, -14, 16.5, 0, 0.4).rotation.z = H;
  for (const y of [8, 26]) P(spinSt, strip(3), stripMat, -7, y, 0, 0.4);
  const trioSpin = spinStack(spinSt, 6, LY / SK, 14, LY / SK, false);
  // the third station's stand (the plastic pair stands on it at TRIO.y)
  P(trio, lathe([[0, 0], [26, 0], [26, 4], [12, 8], [10, LY - 4], [16, LY - 2], [16, LY], [0, LY]], 48, { bevel: 0.6 }), mat(GREY.dark), TRIO.mould[0], 0, TRIO.mould[2], 0.4);

  /* — DOCS: two pieces of the dossier (RECONSTITUTIONS in our type) — */
  const docs = new THREE.Group();
  bench.group.add(docs);
  const pages = [];
  const marks = [];
  for (let d = 0; d < 2; d++) {
    const g = new THREE.Group();
    docs.add(g);
    const m = solid(0xd6d2c6, { rough: 0.9 });
    m.userData.finish = false;
    const hl = pageCanvas(m, d);
    const page = new THREE.Mesh(new THREE.PlaneGeometry(DOCS.page[0], DOCS.page[1]).rotateX(-H), m);
    page.receiveShadow = true;
    g.add(page);
    const mk = glow(BRAND.veille, 0.9, { additive: true, opacity: 0 });
    const band = new THREE.Mesh(new THREE.PlaneGeometry(hl[2] * DOCS.page[0], hl[3] * DOCS.page[1]).rotateX(-H), mk);
    band.position.set((hl[0] - 0.5) * DOCS.page[0], 0.04, (hl[1] - 0.5) * DOCS.page[1]); // hl[1]: from the top of the page (−z)
    g.add(band);
    marks.push(mk);
    pages.push(g);
  }
  docs.add(A.docPage);

  /* ═════════════════════════════ UPDATE ═════════════════════════════ */
  // the kit's blocks take their numbers in an object: one object each, reused (nothing allocated per call)
  const BELT = { amount: 1, roll: 0 };
  const AIR = { amount: 1, air: 0.5, time: 0 };
  const TUN = { amount: 1, glow: 0, time: 0 };
  const CLAVE = { amount: 1, door: 1, pressure: 0 };
  const updateLine = (S, time) => {
    const along = S.along;
    BELT.roll = along;
    belt.set(BELT);
    AIR.time = time;
    room.set(AIR);
    /* — the pallets and their copies — */
    KN.fill(0);
    let np = 0;
    const i0 = Math.ceil((LINE.from - 600 - along) / PALLET.pitch);
    const i1 = Math.max(0, Math.floor((LINE.to + 600 - along) / PALLET.pitch));
    const full = S.queue > 0.5;
    for (let i = i0; i <= i1 && np < NPAL; i++) {
      const hero = i === 0;
      if (!hero && !full) continue;
      const px = along + i * PALLET.pitch;
      let dy = 0;
      if (px < X0) dy = -LIFT * smooth(0, 600, X0 - px);
      else if (px > X1 && !hero) dy = -LIFT * smooth(0, 600, px - X1);
      if (dy < -LIFT + 30) continue;
      const p = pallets[np++];
      p.visible = true;
      p.position.set(px, LINE.y + dy, 0);
      const top = HY + dy;
      for (let k = 0; k < 8; k++) {
        if (hero && k === HERO_K) continue;
        const x = px + SLOTS[k][0];
        const z = SLOTS[k][1];
        if (hero) {
          if (S.blister > 0.01) {
            put(6, x, top, z);
            if (S.foil > 0.5) put(7, x, top, z);
            continue;
          }
          if (S.dark > 0.01) {
            put(4, x, top, z);
            put(5, x, top, z);
            continue;
          }
          if (S.fc > 0.5) put(0, x, top, z);
          if (S.dose > 0.01 && S.close < 0.6) put(2, x, top + ST.dose.tip + FL - Math.min(1, S.dose * 1.6) * (ST.dose.tip + 1.5), z);
          if (S.bc > 0.5) put(1, x, top + (1 - S.close) * MOULD.bc.up + S.demold * 40, z);
          if (S.cure > 0.5 && S.demold > 0.5) put(3, x, top, z);
        } else {
          if (px < X0 - 1) continue;
          if (px < ST.scan.x - 300) put(0, x, top, z);
          if (px >= ST.dose.x - 1 && px < ST.vac.x - 1) put(2, x, top + FL - 1.5, z);
          else if (px >= ST.vac.x - 1 && px < ST.demold.x - 1) put(1, x, top, z);
          else if (px >= ST.demold.x - 1 && px < ST.scan.x - 300) put(3, x, top, z);
          else if (px >= ST.scan.x - 300 && px < ST.pack.x - 1) {
            put(4, x, top, z);
            put(5, x, top, z);
          } else if (px >= ST.pack.x - 1) {
            put(6, x, top, z);
            put(7, x, top, z);
          }
        }
      }
    }
    for (let j = np; j < NPAL; j++) pallets[j].visible = false;
    // the trolley of the autoclave: under the hero's pallet once it has left the line; its other shelves full
    const onTrolley = along > LINE.to - 200;
    trolley.visible = onTrolley;
    if (onTrolley) {
      trolley.position.set(along, 0, 0);
      for (let j = 0; j < SHELF.length; j++) for (let k = 0; k < 8; k++) {
        put(6, along + SLOTS[k][0], SHELF[j] + 5, SLOTS[k][1]);
        put(7, along + SLOTS[k][0], SHELF[j] + 5, SLOTS[k][1]);
      }
    }
    for (let k = 0; k < KL.length; k++) {
      KL[k].count = KN[k];
      KL[k].instanceMatrix.needsUpdate = true;
    }

    /* — the press — */
    const pr = clamp01(S.press);
    const op = 1 - smooth(0, 0.18, pr) + smooth(0.62, 0.76, pr);
    mov.position.x = op * 300;
    const back = -1030 + op * 300;
    rod.scale.x = -660 - back;
    rod.position.set((-660 + back) / 2, AX, 0);
    screw.position.x = 120 * smooth(0.18, 0.4, pr) - 120 * smooth(0.45, 0.62, pr);
    screw.rotation.x = smooth(0.45, 0.62, pr) * TAU * 3;
    const cool = 1 - 0.85 * smooth(0.42, 0.62, pr);
    setGlow(meltMat[0], 0.16 + 0.42 * smooth(0.18, 0.3, pr) * (1 - smooth(0.4, 0.55, pr)), null);
    setGlow(meltMat[1], 1.5 * smooth(0.18, 0.24, pr) * cool * (op < 0.05 ? 1 : 0), null);
    setGlow(meltMat[2], 1.5 * smooth(0.22, 0.3, pr) * cool * (op < 0.05 ? 1 : 0), null);
    setGlow(meltMat[3], 1.7 * smooth(0.28, 0.4, pr) * cool * (op < 0.05 ? 1 : 0), null);
    sprue.visible = runners.visible = cavities.visible = pr > 0.18 && op < 0.05;
    const e = smooth(0.76, 0.8, pr);
    const lift = smooth(0.8, 0.86, pr);
    const tr = smooth(0.86, 0.95, pr);
    const dn = smooth(0.95, 0.99, pr);
    const showShell = pr > 0.6 && pr < 0.995;
    const carry = pr > 0.77 && pr < 0.995;
    const rz = H * (1 - tr);
    const ax = -Math.sin(rz);
    const ay = Math.cos(rz);
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (let k = 0; k < 8; k++) {
      const xA = XP + 300 * op - 6 - 40 * e;
      const yC = CAV[k][0];
      const zC = CAV[k][1];
      const y1 = yC + 800 * lift;
      const x = lerp(xA, along + SLOTS[k][0], tr);
      const z = lerp(zC, SLOTS[k][1], tr);
      const y = lerp(lerp(y1, HY + 300, tr), HY, dn);
      const sh = shells[k];
      sh.visible = showShell;
      sh.position.set(x, y, z);
      sh.rotation.set(0, 0, rz);
      const c = cups[k];
      c.visible = carry;
      c.position.set(x + ax * 10, y + ay * 10, z);
      c.rotation.set(0, 0, rz);
      cx += x / 8;
      cy += y / 8;
      cz += z / 8;
    }
    let hx;
    let hy;
    let hz;
    if (pr < 0.8) {
      hx = XP + 300 - 6 - 40 * e - 60;
      hy = lerp(2150, AX, smooth(0.7, 0.79, pr));
      hz = 0;
    } else {
      hx = cx + ax * 60;
      hy = cy + ay * 60;
      hz = cz;
    }
    hub.position.set(hx, hy, hz);
    carriage.position.set(hx, 2380, 0);
    arm.position.set(hx, 2325, 0);
    arm.scale.y = Math.max(1, 2325 - hy - 20);
    for (let k = 0; k < 8; k++) {
      const f = fingers[k];
      f.visible = carry;
      if (!carry) continue;
      const c = cups[k].position;
      V0.set(c.x - hx, c.y - hy, c.z - hz);
      const len = V0.length();
      f.position.set(hx, hy, hz);
      f.quaternion.setFromUnitVectors(ZAX, V0.multiplyScalar(1 / Math.max(len, 1e-3)));
      f.scale.set(1, 1, Math.max(1, len));
    }

    /* — the stations — */
    doseHead.position.y = tipDown + (1 - S.nozzle) * 200;
    vacHead.position.y = HY + (1 - S.bell) * 300;
    vacAir.set(S.bell > 0.97 ? bump(S.vac) : 0, time);
    TUN.time = time;
    tunnel.set(TUN);
    tubes.visible = S.uv > 0.01;
    setGlow(tubeMat, 1.6 * S.uv, null);
    for (let j = 0; j < washes.length; j++) washes[j].set(S.uv);
    heroUV.set(S.uv);
    n2.set(S.n2, time);
    quartzLamp.set(clamp01(S.mask));
    const hdn = smooth(0, 0.4, S.heat);
    demoldHead.position.y = padTop + (1 - hdn) * 150 + S.grip * 40;
    for (let j = 0; j < heatMats.length; j++) setGlow(heatMats[j], 1.3 * smooth(0.4, 1, S.heat) * (1 - 0.7 * S.grip), null);
    const close = smooth(0, 0.1, S.grip);
    for (let j = 0; j < fingerPairs.length; j++) fingerPairs[j][0].rotation.z = fingerPairs[j][1] * 0.4 * (1 - close);
    water.visible = S.bath > 0.01;
    const wTop = bBot + Math.max(1, S.bath * (HY + 52 - bBot));
    water.scale.y = wTop - bBot;
    A.bathSurface.position.y = wTop;
    camHead.position.y = objY + (1 - smooth(0, 0.5, S.scan)) * 120;
    rake.set(smooth(0.3, 1, S.scan));
    const rj = S.reject;
    puff.set(bump(clamp01(rj * 1.8)), time);
    flying.visible = rj > 0.04;
    if (flying.visible) {
      const u = smooth(0.06, 0.8, rj);
      flying.position.set(lerp(jx, jx + 30, u), lerp(HY + 4, binY + 12, u) + 300 * Math.sin(Math.PI * u), lerp(HZ, ST.reject.z - 20, u));
      flying.rotation.set(u * 9, u * 2, u * 4);
    }
    gauge.visible = S.sample > 0.01;
    if (gauge.visible) {
      gauge.position.set(along + HX, 0, HZ);
      gArm.rotation.y = -(1 - smooth(0, 1, S.sample)) * H;
    }
    sealHead.position.y = sealTop + (1 - S.seal) * 160;
    for (let j = 0; j < sealMats.length; j++) setGlow(sealMats[j], 1.3 * smooth(0.82, 1, S.seal), null);
    CLAVE.door = S.door;
    CLAVE.pressure = 0.8 * S.steam;
    clave.set(CLAVE);
    steam.set(S.steam, time);
    plume.set(S.steam, time);
    haze.set(S.steam, time);
  };

  const updateBench = (S, time, item) => {
    merkur.visible = item === ITEM.MERKUR;
    trio.visible = item === ITEM.TRIO;
    docs.visible = item === ITEM.DOCS && S.doc > 0.5;
    U.uD.value = 1.5 * clamp01(S.depth);
    if (merkur.visible) {
      const m = clamp01(S.merkur);
      for (let i = 0; i < pieces.length; i++) {
        const p = pieces[i];
        const u = smooth(p.a, p.b, m);
        p.obj.position.lerpVectors(p.fp, p.bp, u);
        p.obj.position.y += Math.sin(Math.PI * u) * p.hop;
        p.obj.quaternion.slerpQuaternions(p.fq, p.bq, u);
      }
      const th = time * TAU * 1.2 * rate(S.spin);
      const cut = S.cut > 0.5;
      for (let j = 0; j < rotors.length; j++) rotors[j].rotation.y = th;
      frontWhole.visible = !cut;
      frontHalf.visible = cut;
      const fall = smooth(0, 0.5, S.pour);
      const fill = smooth(0.45, 0.75, S.pour);
      for (let j = 0; j < drops.length; j++) {
        const d = drops[j][0];
        d.visible = S.pour > 0.01 && S.pour < 0.5;
        d.position.y = drops[j][1] + 40 - fall * 38;
      }
      for (let j = 0; j < liquids.length; j++) {
        liquids[j].visible = fill > 0.01;
        liquids[j].scale.y = Math.max(0.01, fill);
      }
      for (let s = 0; s < 4; s++) {
        const l = fourLens[s];
        const u = smooth(s * 0.15, s * 0.15 + 0.45, S.four);
        l.visible = S.four > 0.005;
        l.position.set(lerp(spX[s], spX[s] * 0.8, u), lerp(MERKUR.mouldY + 2.4, 0.4, u) + 70 * Math.sin(Math.PI * u), lerp(40, 175, u));
        l.rotation.set(0, s * 0.7, 0);
      }
    }
    if (trio.visible) {
      const dm = clamp01(S.diamond);
      chuck.rotation.x = dm * TAU * 30;
      U.uRt.value = 7.3 * (1 - dm) - 0.3 * dm;
      const rt = Math.max(0, 7 * (1 - dm));
      toolPost.position.z = rt;
      const cutting = dm > 0.02 && dm < 0.98;
      for (let k = 0; k < chips.length; k++) {
        const c = chips[k];
        c.visible = cutting;
        if (!cutting) continue;
        const a = (time * 0.9 + k / chips.length) % 1;
        c.position.set(faceX + 2 + a * 22, LY + 3 + a * 26 - 40 * a * a, rt + 2 + a * (10 + k * 3));
        c.rotation.set(a * 9 + k, a * 5, k);
        c.scale.setScalar(a < 0.08 ? a / 0.08 : 1);
      }
      trioSpin.rotor.rotation.y = time * TAU * 1.2 * rate(S.spin);
      for (let j = 0; j < drops.length; j++) drops[j][0].visible = false;
      for (let j = 0; j < liquids.length; j++) {
        liquids[j].visible = true;
        liquids[j].scale.y = 1;
      }
    }
    if (docs.visible) {
      const d = S.doc > 1.5 ? 1 : 0;
      const k = clamp01(S.docIn);
      for (let j = 0; j < 2; j++) pages[j].visible = j === d;
      const g = pages[d];
      g.position.set(lerp(-62, 0, smooth(0, 1, k)), DOCS.at[1] + 6 * Math.sin(Math.PI * k) * (1 - k), DOCS.at[2]);
      g.rotation.set(0, lerp(0.32, -0.04, smooth(0, 1, k)), 0);
      marks[d].opacity = 0.5 * clamp01(S.docIn - 1);
      A.docPage.position.copy(g.position);
    }
  };

  return {
    line,
    bench,
    A,
    update(S, time) {
      const set = Math.round(S.set);
      if (set === SET.USINE) updateLine(S, time);
      if (set === SET.BANC) updateBench(S, time, Math.round(S.item));
      else {
        merkur.visible = false;
        trio.visible = false;
        docs.visible = false;
      }
    },
  };
}

/** A bar from p to q, square section t (a brace, a ramp's rail). */
function strutBox(p, q, t) {
  const a = new THREE.Vector3(...p);
  const b = new THREE.Vector3(...q);
  const d = b.clone().sub(a);
  const g = box(t, d.length(), t, 1);
  const m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1));
  return g.applyMatrix4(m);
}

/** The page of a patent, RECONSTITUTED in our type (never a photo): the number, the inventor, a title, two columns of
 *  lines, ONE line put forward, a stamp « RECONSTITUTION ». Returns where the line put forward stands [u, v, w, h]
 *  (v from the top of the page). */
function pageCanvas(material, which) {
  const hl = which ? [0.3, 0.6, 0.42, 0.022] : [0.3, 0.47, 0.42, 0.022];
  if (typeof document === "undefined") return hl;
  const W = 840;
  const Hc = Math.round((W * DOCS.page[1]) / DOCS.page[0]);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = Hc;
  const g = c.getContext("2d");
  g.fillStyle = "#ece7db";
  g.fillRect(0, 0, W, Hc);
  const ink = "#23292d";
  const soft = "#6f767a";
  g.fillStyle = ink;
  g.textAlign = "center";
  g.font = "600 30px 'JetBrains Mono', monospace";
  g.fillText(which ? "BREVET · ÉTATS-UNIS" : "BREVET · ÉTATS-UNIS", W / 2, 90);
  g.font = "700 96px 'Barlow Condensed', 'Arial Narrow', sans-serif";
  g.fillText(which ? "3 408 429" : "2 976 576", W / 2, 200);
  g.font = "500 30px 'JetBrains Mono', monospace";
  g.fillText(which ? "O. WICHTERLE" : "O. WICHTERLE · D. LÍM", W / 2, 258);
  g.font = "700 44px 'Barlow Condensed', 'Arial Narrow', sans-serif";
  g.fillText(which ? "MOULAGE PAR CENTRIFUGATION" : "GELS HYDROPHILES", W / 2, 330);
  g.fillRect(90, 362, W - 180, 4);
  // two columns of lines (a seeded rhythm: no randomness)
  const col = (x0, y0, n, wcol) => {
    for (let i = 0; i < n; i++) {
      const w = wcol * (0.72 + 0.28 * Math.abs(Math.sin(i * 1.7 + x0)));
      g.fillStyle = soft;
      g.fillRect(x0, y0 + i * 30, i % 9 === 8 ? w * 0.5 : w, 9);
    }
  };
  const top = 410;
  col(90, top, which ? 24 : 34, 300);
  if (which) {
    // a small figure: the open mould that turns, its liquid's curve, the arrow of the turn
    g.strokeStyle = ink;
    g.lineWidth = 5;
    const fx = 610;
    const fy = 560;
    g.beginPath();
    g.moveTo(fx - 110, fy - 60);
    g.lineTo(fx - 110, fy + 40);
    g.quadraticCurveTo(fx, fy + 90, fx + 110, fy + 40);
    g.lineTo(fx + 110, fy - 60);
    g.stroke();
    g.beginPath();
    g.moveTo(fx - 104, fy - 10);
    g.quadraticCurveTo(fx, fy + 70, fx + 104, fy - 10);
    g.stroke();
    g.beginPath();
    g.moveTo(fx, fy + 70);
    g.lineTo(fx, fy + 190);
    g.stroke();
    g.beginPath();
    g.ellipse(fx, fy + 150, 60, 16, 0, 0.2, Math.PI * 1.7);
    g.stroke();
    col(460, top + 330, 24, 300);
    col(90, top + 740, 10, 300);
  } else col(460, top, 34, 300);
  // the line put forward (its band lights in veille on the bench)
  g.fillStyle = ink;
  g.fillRect(hl[0] * W - (hl[2] * W) / 2, hl[1] * Hc - 6, hl[2] * W, 12);
  // the stamp
  g.save();
  g.translate(W - 190, Hc - 170);
  g.rotate(-0.21);
  g.strokeStyle = "#3b4246";
  g.lineWidth = 5;
  g.beginPath();
  g.arc(0, 0, 112, 0, TAU);
  g.stroke();
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(0, 0, 96, 0, TAU);
  g.stroke();
  g.fillStyle = "#3b4246";
  g.font = "700 25px 'JetBrains Mono', monospace";
  g.textAlign = "center";
  g.fillText("RECONSTITUTION", 0, 9);
  g.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  material.map = tex;
  material.color.set(0xffffff).multiplyScalar(0.86);
  material.needsUpdate = true;
  return hl;
}
