// DOSSIER 073 — Le siphon : THE BATHROOM'S LIFE (the decorator's file, docs/recette-decorateur.md).
// salle.js is a real bathroom, painted, lit by the low winter sun through the frosted window (docs/standard-064.md points 2,
// 3). What it lacked is what a bathroom has the morning you leave on holiday. Each touch has its reason:
//
//   1. THE TOILET ROLL on its chrome left-arm holder, on the faience right of the cistern (x 27.5 … 37.5, under the basin's
//      corner): it is a WC, and it is YOURS — the first thing the eye checks in a bathroom. Seen in wc, stack and the hook's
//      wide candidate. v3: it stays when the duct opens (`wall`): its rosette is on solid faience, left of the cut (x ≥ 30).
//   2. THE TOWEL on the heated towel rail, on the right wall between the shower and the door: where you take it stepping out
//      of the shower — the room is lived in every morning. Seen in the door shots (« Tu rentres », « Zéro », the like).
//   3. THE SHOWER SHELF and its three bottles (shampoo, gel, a small amber one), on the right wall inside the shower, high:
//      a shower someone uses — until today. It stands in the top right of POSE0, far and dark (the depth of the place), and
//      in the door shots; out of every drain shot (bonde, exploded, heart, section, dip, rise: projected, ≥ 16° off axis).
//   4. THE BATH MAT on the tiles in front of the tray: soft, the only cloth on the floor; it gives the floor its scale in the
//      door shots and under the drain's wide shots. It goes with the floor when the floor opens (`under`).
//   5. THE TOOTHBRUSH MUG (two brushes: two people live here) and THE SOAP on the basin's back deck, right of the mixer
//      (left of it the stack shows through the duct's cut): the morning routine. Seen on the basin in the climax.
//   6. THE SNAKE PLANT on the window's inside sill: someone waters it, the house is lived in. A dark silhouette against the
//      bright frosted pane in the climax (contre-jour); its blades' shadow falls at the sun patch's near end (x 77 … 113).
//   7. THE TRAVEL NECK PILLOW on the suitcase, draped over its carry handle: you are just back from the plane. Door shot;
//      it goes with `bag`.
// v3 (13/12): the rail and the shelf hide when the camera is beyond the right wall (x > 201: the climax pose).
//
// WHERE NOTHING GOES: nothing on or behind the shower drain (the strip of back wall x 150 … 200 and the tray's back corner:
// it stands right behind the drain in bonde / exploded / rise), nothing on the pan or the cistern, nothing on the door's
// sweep (the leaf reaches z 94 when open) nor where the suitcase stands, nothing on the window wall (seen from outside).
// MATTER: solid and painted like the room (never X-ray glass: the 064 standard, « un vrai lieu »). Their own material takes
// the studio key turned down like the room's surfaces (`uKey`), the sun spot at full: always darker than the white pan,
// nothing emits. `room` dims them like salle.js's fittings (0.35 + 0.65·room). The mat fades with `under`, the pillow with
// `bag`. No number of their own.
//
//   dressSalle() → { group, update(p, time, px) }   p: room under wall (world.js's RP for salle.js)
import * as THREE from "three";
import { box, cyl, lathe } from "@kit/build3d.js";

const DEG = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/* ─────────────────────────────────────────── the props' paint (salle.js's half-light) */

const DIM = { value: 1 };
const LIGHTS = THREE.ShaderChunk.lights_fragment_begin.replace(
  "getDirectionalLightInfo( directionalLight, directLight );",
  "getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= uKey;",
);
/** Painted, lit like the room: `key` the share of the studio's directional lights it takes (the sun spot always full). */
function paint(color, o = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color, roughness: o.rough ?? 0.7, metalness: o.metal ?? 0, side: o.double ? THREE.DoubleSide : THREE.FrontSide,
    vertexColors: !!o.vertex,
  });
  mat.envMapIntensity = o.env ?? 0.35;
  mat.userData.finish = false;
  const uKey = { value: o.key ?? 0.5 };
  mat.onBeforeCompile = (s) => {
    s.uniforms.uKey = uKey;
    s.uniforms.uDim = DIM;
    s.fragmentShader =
      "uniform float uDim, uKey;\n" +
      s.fragmentShader
        .replace("#include <color_fragment>", "#include <color_fragment>\n  diffuseColor.rgb *= uDim;")
        .replace("#include <lights_fragment_begin>", LIGHTS);
  };
  mat.customProgramCacheKey = () => "sd073-dress" + (o.vertex ? "-v" : "");
  return mat;
}
/** Thin a set of materials out together (they go with the surface they stand on). */
function fader(mats) {
  let last = -1;
  return (a) => {
    if (Math.abs(a - last) < 1e-4) return;
    last = a;
    const t = a < 0.999;
    for (const m of mats) {
      if (m.transparent !== t) {
        m.transparent = t;
        m.needsUpdate = true;
      }
      m.opacity = a;
      m.depthWrite = !t;
    }
  };
}

export function dressSalle() {
  const group = new THREE.Group();
  group.name = "habillage";
  const add = (geo, mat, parent = group, { cast = true } = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const chrome = paint(0xb9bdc1, { metal: 0.5, rough: 0.2, env: 1, key: 0.6 });
  const whiteRail = paint(0xdcd8d0, { rough: 0.35, env: 0.6, key: 0.55 });

  /* 1 · the toilet roll on its holder: back wall (faience face z −66.5), left of the cistern (x −19) */
  const roll = new THREE.Group();
  const paper = paint(0xd8d3c9, { rough: 0.95, key: 0.4, env: 0.5, double: true }); // a shade under the pan's white
  const core = paint(0x6b6053, { rough: 0.9, key: 0.5 });
  // v3: the duct's cut opens the faience from x 30 (salle.js CUT.wall.side): the holder is now a left-arm one, its rosette on
  // solid faience left of the cut (x 25.7); the roll (x 27.5 … 37.5) hangs 2 cm off the wall, its left end clear of the cistern
  const RX = 32.5, RY = 64, RZ = -59.5, RR = 5.6, RW = 10, AX = RX - 6.8;
  add(cyl(2.0, 1.2, 0.3, 32).rotateX(Math.PI / 2).translate(AX, RY, -65.9), chrome, roll); //    the rosette on the faience
  add(cyl(0.6, 6.6, 0.1, 16).rotateX(Math.PI / 2).translate(AX, RY, -62.4), chrome, roll); //    the arm out of the wall
  add(new THREE.SphereGeometry(0.75, 16, 10).translate(AX, RY, RZ), chrome, roll); //               its elbow
  add(cyl(0.6, 13.6, 0.1, 16).rotateZ(Math.PI / 2).translate(RX, RY, RZ), chrome, roll); //           the spindle, along x
  add(lathe([[2.1, -RW / 2], [RR - 0.25, -RW / 2], [RR, -RW / 2 + 0.25], [RR, RW / 2 - 0.25], [RR - 0.25, RW / 2], [2.1, RW / 2]], 48)
    .rotateZ(Math.PI / 2).translate(RX, RY, RZ), paper, roll); //                                    the roll (its cut faces open)
  add(cyl(2.1, RW - 0.4, 0, 32, 2.1).rotateZ(Math.PI / 2).translate(RX, RY, RZ), core, roll, { cast: false }); // the cardboard core
  // the first sheet hangs from the roll's front, a little curl at its edge
  const sheet = new THREE.PlaneGeometry(RW - 0.6, 9, 1, 6);
  const sp = sheet.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const v = (4.5 - sp.getY(i)) / 9; // 0 at the roll … 1 at the edge
    sp.setXYZ(i, RX + sp.getX(i), RY - v * 9, RZ + RR + 0.1 + 0.8 * v * v);
  }
  sheet.computeVertexNormals();
  add(sheet, paper, roll, { cast: false });
  group.add(roll);

  /* 2 · the heated towel rail and its towel: right wall (x 200), between the shower (z ≤ 22) and the door's casing (z ≥ 76) */
  const rail = new THREE.Group();
  const TX = 194.5, Z0 = 31, Z1 = 69;
  for (const z of [Z0, Z1]) {
    add(cyl(1.6, 118, 0.3, 24).translate(TX, 111, z), whiteRail, rail); //                          the two collectors
    for (const y of [62, 160]) add(cyl(0.9, 4.6, 0.1, 16).rotateZ(Math.PI / 2).translate(TX + 2.8, y, z), whiteRail, rail); // wall brackets
  }
  const bars = [60, 68, 76, 84, 100, 108, 116, 124, 140, 148, 156, 165]; // in groups, with gaps to hang towels (a real rail's rhythm)
  for (const y of bars) add(cyl(1.1, Z1 - Z0, 0.1, 20).rotateX(Math.PI / 2).translate(TX, y, (Z0 + Z1) / 2), whiteRail, rail);
  // the towel, folded in two over the bar at 148: a short tail behind, the long fall in front (toward the room, −x)
  const W = 34, LB = 22, LF = 52, NX = 16, NY = 44, BAR = 148;
  const cloth = new THREE.PlaneGeometry(1, 1, NX, NY);
  const cp = cloth.attributes.position, col = new Float32Array(cp.count * 3);
  const terry = new THREE.Color(0x8c97a3), stripe = new THREE.Color(0x5d6874);
  const L = LB + Math.PI * 1.7 + LF;
  for (let i = 0; i < cp.count; i++) {
    const u = cp.getX(i) + 0.5, s = (0.5 - cp.getY(i)) * L; // u across (z), s along the cloth from the back hem
    let x, y;
    if (s < LB) { // the tail between the bar and the wall
      x = TX + 1.7 + 0.25 * Math.sin(u * 9);
      y = BAR - (LB - s);
    } else if (s < LB + Math.PI * 1.7) { // over the bar
      const a = (s - LB) / 1.7;
      x = TX + 1.7 * Math.cos(a);
      y = BAR + 1.7 * Math.sin(a);
    } else { // the fall in front, its soft folds opening toward the hem
      const d = s - LB - Math.PI * 1.7;
      x = TX - 1.7 - 0.9 * Math.min(1, d / 14) * (0.5 + 0.5 * Math.sin(u * Math.PI * 3.4 + 0.6)) - d * 0.02;
      y = BAR - d;
    }
    const z = Z0 + 2 + u * W + 0.3 * Math.sin(s * 0.2);
    cp.setXYZ(i, x, y, z);
    const sf = s - LB - Math.PI * 1.7;
    const c = (sf > LF - 7 && sf < LF - 5) ? stripe : terry; // one woven band near the hem
    col.set([c.r, c.g, c.b], i * 3);
  }
  cloth.setAttribute("color", new THREE.BufferAttribute(col, 3));
  cloth.computeVertexNormals();
  add(cloth, paint(0xffffff, { rough: 0.97, key: 0.5, double: true, vertex: true, env: 0.2 }), rail);
  group.add(rail);

  /* 3 · the shower shelf and its bottles: right wall, inside the shower, high (out of every drain shot) */
  const shelf = new THREE.Group();
  const SY = 112, SX0 = 186, SZ0 = -12, SZ1 = 16;
  add(box(200 - SX0, 1.6, SZ1 - SZ0, 0.5).translate((SX0 + 200) / 2, SY - 0.8, (SZ0 + SZ1) / 2), whiteRail, shelf);
  add(box(1.2, 3, SZ1 - SZ0, 0.4).translate(SX0 + 0.6, SY + 0.7, (SZ0 + SZ1) / 2), chrome, shelf); // its front lip
  const bottle = (r, h, depth, neck, capH, body, cap, x, z, turn) => {
    const g = new THREE.Group();
    const b = lathe([[0, 0], [r - 0.5, 0], [r, 0.6], [r, h - 2.4], [r - 0.9, h - 0.6], [neck, h], [0, h]], 40, { bevel: 0.1, round: 2 });
    add(b.scale(1, 1, depth), body, g);
    add(cyl(neck + 0.25, capH, 0.25, 24).translate(0, h + capH / 2, 0).scale(1, 1, Math.max(depth, 0.85)), cap, g);
    g.position.set(x, SY, z);
    g.rotation.y = turn * DEG;
    shelf.add(g);
  };
  const capDark = paint(0x2b2e33, { rough: 0.45, key: 0.5 });
  bottle(3.4, 20, 0.62, 1.4, 2.6, paint(0x3f4c66, { rough: 0.35, env: 0.6, key: 0.55 }), capDark, 193, -6, 80); // the shampoo
  bottle(3.0, 17, 0.6, 1.3, 2.2, paint(0xd6d0c4, { rough: 0.4, env: 0.6, key: 0.5 }), paint(0xb9bdc1, { metal: 0.4, rough: 0.3, key: 0.5 }), 193.5, 2.5, 95); // the gel
  bottle(2.2, 11, 1, 0.9, 1.8, paint(0x8a5a2e, { rough: 0.3, env: 0.7, key: 0.55 }), capDark, 194, 10.5, 0); // the small amber one
  group.add(shelf);

  /* 4 · the bath mat in front of the tray (tray front z 22; the door's leaf reaches z 94; the suitcase at z 125) */
  const matG = new THREE.Group();
  const shape = new THREE.Shape();
  const MX0 = 118, MX1 = 186, MZ0 = 27, MZ1 = 71, RC = 4;
  shape.moveTo(MX0 + RC, MZ0);
  shape.lineTo(MX1 - RC, MZ0); shape.quadraticCurveTo(MX1, MZ0, MX1, MZ0 + RC);
  shape.lineTo(MX1, MZ1 - RC); shape.quadraticCurveTo(MX1, MZ1, MX1 - RC, MZ1);
  shape.lineTo(MX0 + RC, MZ1); shape.quadraticCurveTo(MX0, MZ1, MX0, MZ1 - RC);
  shape.lineTo(MX0, MZ0 + RC); shape.quadraticCurveTo(MX0, MZ0, MX0 + RC, MZ0);
  const matGeo = new THREE.ExtrudeGeometry(shape, { depth: 1.1, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.6, bevelSegments: 3, curveSegments: 8 });
  matGeo.rotateX(Math.PI / 2).translate(0, 1.95, 0); // the shape's y becomes z, its depth goes down: on the tiles, ≈ 2 cm of pile
  const matMat = paint(0x6d7884, { rough: 1, key: 0.3, env: 0.1 });
  add(matGeo, matMat, matG, { cast: false });
  group.add(matG);

  /* 5 · the basin's back deck, right of the mixer: the toothbrush mug and the soap (bowl x 50…90 z −57…−31; deck z −68…−55) */
  // someone brushes their teeth here every morning: it is YOUR bathroom. Right of the mixer only (left of it stands the stack,
  // seen through the duct's cut in `stack`). Dark stoneware and a sage dispenser: the basin above y 410 in the hook stays the
  // brightest white there, nothing clear is added.
  const basin = new THREE.Group();
  const BY = 85;
  const stone = paint(0x34383c, { rough: 0.55, env: 0.5, key: 0.55 });
  add(lathe([[0, 0], [2.7, 0], [2.9, 0.4], [3.3, 9.6], [3.05, 10], [2.8, 9.7], [2.6, 1.2], [0, 1.2]], 40, { bevel: 0.1, round: 2 })
    .translate(91.5, BY, -61), stone, basin); //                                                     the mug
  const brush = (lean, yaw, col) => {
    const g = new THREE.Group();
    const handle = paint(col, { rough: 0.35, env: 0.6, key: 0.55 });
    add(cyl(0.5, 17.5, 0.2, 16, 0.42).translate(0, 8.75, 0), handle, g); //                        the handle, thinning up
    add(box(1.1, 2.8, 0.9, 0.4).translate(0, 18.6, 0.2), handle, g); //                             the head
    add(box(1.0, 2.4, 1.2, 0.3).translate(0, 18.6, 1.1), paint(0xbfc3c4, { rough: 0.9, key: 0.4 }), g); // the bristles
    g.position.set(91.5, BY + 1.2, -61);
    g.rotation.set(0, yaw * DEG, lean * DEG, "YXZ");
    basin.add(g);
  };
  brush(-14, 70, 0x45607a); //  slate blue
  brush(12, -110, 0x8c7444); // ochre: two people live here
  const pump = paint(0x7c8a86, { rough: 0.3, env: 0.7, key: 0.55 });
  add(lathe([[0, 0], [2.6, 0], [3.0, 0.5], [3.0, 9.2], [2.4, 10.8], [1.0, 11.6], [0, 11.6]], 40, { bevel: 0.1, round: 2 })
    .translate(81, BY, -62.5), pump, basin); //                                                     the soap dispenser
  add(cyl(0.75, 2.4, 0.1, 16).translate(81, BY + 12.6, -62.5), chrome, basin); //                  its pump stem
  add(box(1.6, 1.4, 4.6, 0.5).translate(81, BY + 14.4, -61.3), chrome, basin); //                 its head, the spout forward
  group.add(basin);

  /* 6 · the snake plant on the window's inside sill (x −98 … −85, top y 120): in the low sun's contre-jour */
  // a plant someone waters: the house is lived in. Seen against the bright frosted pane in the climax (a dark silhouette,
  // nothing clear), its blades' shadow falls at the sun patch's near end (x 77 … 113: before the tray, far from the drain).
  const plant = new THREE.Group();
  add(lathe([[0, 0], [4.2, 0], [4.6, 0.6], [5.6, 11], [5.9, 11.4], [5.5, 11.6], [5.1, 10.6], [0, 10.6]], 40, { bevel: 0.1, round: 2 }),
    paint(0x4a4643, { rough: 0.8, key: 0.5 }), plant); //                                           the stoneware pot
  add(cyl(5.0, 0.6, 0, 32).translate(0, 10.2, 0), paint(0x2d241c, { rough: 1, key: 0.4 }), plant, { cast: false }); // its soil
  const leafMat = paint(0x3a4a2e, { rough: 0.55, env: 0.45, key: 0.6, double: true });
  const blade = (h, w, bend) => {
    const g = new THREE.PlaneGeometry(1, 1, 2, 12);
    const q = g.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const s = q.getX(i) * 2, t = q.getY(i) + 0.5; // s −1 … 1 across, t 0 … 1 up
      const wt = w * Math.pow(1 - t, 0.75) * (0.75 + 0.25 * Math.sin(Math.PI * Math.min(1, t * 1.6)));
      q.setXYZ(i, s * wt / 2, t * h, bend * t * t + 0.35 * wt * s * s); // a sword, its channel cupped
    }
    g.computeVertexNormals();
    return g;
  };
  // [height, width, bend, yaw°, lean°]: two tall blades, the others shorter, fanning out
  for (const [h, w, b, yaw, lean] of [[34, 4.6, 2.5, 20, 4], [29, 4.2, 3, 150, 9], [25, 4, 3.5, 255, 12], [31, 4.4, 2, 300, 7], [21, 3.6, 4, 90, 15], [18, 3.4, 4.5, 200, 18]]) {
    const m = add(blade(h, w, b), leafMat, plant);
    m.rotation.set(lean * DEG, yaw * DEG, 0, "YXZ");
    m.position.set(Math.sin(yaw * DEG) * 1.2, 10.4, Math.cos(yaw * DEG) * 1.2);
  }
  plant.position.set(-91.5, 120, 8); // the +z leaf: the −z one hides behind the basin and its mirror from the climax
  group.add(plant);

  /* 7 · the travel neck pillow on the suitcase (plan.js BAG: at [150, 0, 125], 40 × 56 × 24, turned −20°) */
  // you are just back: the pillow from the plane, still lying on the case. Draped over the carry handle (x ±8, z ±2, 2.2 high),
  // its opening toward the telescopic handle (z −8.5). Muted denim: darker than the shell, nothing clear. Goes with `bag`.
  const pillowG = new THREE.Group();
  {
    const R = 8.6, RT = 3.7, U = 0.8 * Math.PI, NU = 64, NV = 20, TOP = 56, OZ = 1.6;
    const pos = [], idx = [];
    const sm = (a, b, x) => smooth(a, b, x);
    for (let i = 0; i <= NU; i++) {
      const u = -U + (2 * U * i) / NU;
      const cx = R * Math.sin(u), cz = R * Math.cos(u) + OZ;
      const end = (Math.abs(u) - (U - 0.55)) / 0.55; // the rounded ends
      const rt = RT * (end > 0 ? Math.sqrt(Math.max(0.02, 1 - end * end)) : 1);
      const lift = 2.2 * (1 - sm(9, 12, Math.abs(cx))) * (1 - sm(4, 7.5, Math.abs(cz))); // over the carry handle
      for (let j = 0; j <= NV; j++) {
        const v = (2 * Math.PI * j) / NV;
        let x = cx + rt * Math.cos(v) * Math.sin(u), z = cz + rt * Math.cos(v) * Math.cos(u);
        let y = TOP + lift + 0.82 * rt * (1 + Math.max(Math.sin(v), -0.8));
        y -= 0.6 * Math.max(0, Math.abs(z) - 11.5) + 0.6 * Math.max(0, Math.abs(x) - 19.5); // it droops past the case's edge
        pos.push(x, y, z);
      }
    }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
      const a = i * (NV + 1) + j, b = a + NV + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    add(geo, paint(0x4b5a70, { rough: 0.95, key: 0.5, env: 0.15, double: true }), pillowG);
  }
  pillowG.position.set(150, 0, 125);
  pillowG.rotation.y = -20 * DEG;
  group.add(pillowG);

  const collect = (o) => {
    const s = new Set();
    o.traverse((m) => m.isMesh && s.add(m.material));
    return [...s];
  };
  const fadeMat = fader(collect(matG));
  const fadePillow = fader(collect(pillowG));

  return {
    group,
    update(p) {
      const room = clamp01(p.room), under = clamp01(p.under), bag = smooth(0, 1, p.bag ?? 0);
      DIM.value = 0.35 + 0.65 * room;
      // the roll stays with `wall` (v3: the duct's cut only opens x 30 … 74; the roll's holder is on solid faience left of it)
      fadeMat(1 - smooth(0.15, 0.85, under)); //     with the floor's tiles (the mat lies on the shower's cut)
      matG.visible = under < 0.85;
      fadePillow(bag); //                            with the suitcase (salle.js: smooth(0, 1, bag))
      pillowG.visible = bag > 0.004;
      // the climax camera stands beyond the right wall (x > 200): what hangs on that wall's inner face goes with it
      const cam = globalThis.SD?.stage?.camera;
      rail.visible = shelf.visible = !(cam && cam.position.x > 201);
    },
  };
}
