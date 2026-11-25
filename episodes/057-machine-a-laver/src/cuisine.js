// DOSSIER 057 — Machine à laver : THE ROOM, dressing included (there is no habillage.js on this file's film).
//
// 047's kitchen IMPORTED UNCHANGED and wrapped (like 047 wrapped 009's): 047-lave-vaisselle/src/cuisine.js stands at
// this film's origin (its dishwasher stood exactly where the washing machine stands). We switch off what it brought
// for its own story (its tap, its waste pipe's heads, its two columns, its figure at the sink: `tap`, `drain`,
// `litres`, `hand`, `you` all 0) and add, beside it, the first evening in a new flat:
//   · the moving boxes (plan.js BOXES): glass cartons, their flaps, a strip of tape across the seam and down the
//     ends, « this way up » arrows; `open` folds the flaps out and what was packed shows (a lamp, a pan, posters)
//   · you, of glass from head to hands, standing among them, facing the machine (`you`; plan.js YOU)
//   · the skid marks on the tiles: rubber dragged from where each front foot stood to where it is (`marks`, `walk`),
//     following the very path model.js gives the cabinet (it turns a little as it walks) — they mask the grid
//   · the worktop over the machine, 047's OWN mesh (found by traversal at run time, its file never touched), jumps
//     when the cabinet hits it (`knock`, in time with model.js's hops); a glass of water on it hops and tips
//   · the evening: a bare bulb on its wire under the ceiling (no lampshade yet: you have just moved in), its round
//     of light on the tiles in front of the machine — ink, never a fourth colour — that dims with `night`
//
//   buildCuisine() → { group, kitchen, A, you, update(P, time, px) }
//   group    stands at the origin (plan.js coordinates); world.js hides it on the bench
//   kitchen  047's buildCuisine() object (its own A: sink, tap, …)
//   A        you (your head), boxes (the top of the stack right of the machine), worktop (its front edge over the
//            machine), tiles (the floor in front of the machine), mark (where the right front foot's mark starts:
//            where the foot stood), and for the labels: lamp (the bulb), cup (the glass on the worktop),
//            box (the carton on the floor right of the machine), sink (047's)
//   P        room night you boxes open marks walk knock   (world.js FIRST says what each does)
//
// Shell orders (asShell): you 10, the cup 12, what the boxes hold 13, the boxes 14, the bulb's socket 16 —
// all before 047's room (24): what stands in the room shows through its glass.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { glass, glow, setGlow, asShell, edgesOf, fatLine, lathe, anchor } from "@kit/build3d.js";
import { makeFigure } from "@kit/figure.js";
import { makePool } from "@kit/atmo.js";
import { buildCuisine as buildKitchen047 } from "../../047-lave-vaisselle/src/cuisine.js";
import { WORKTOP } from "../../047-lave-vaisselle/src/plan.js";
import { BOXES, YOU, FEET, MARKS, WALK, KNOCK } from "./plan.js";

const DEG = Math.PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const mix = (a, b, u) => a + (b - a) * u;
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const INK = new THREE.Color(BRAND.ink);
const ORDER = { you: 10, cup: 12, packed: 13, box: 14, lamp: 16 };

/** The bulb: hanging low on its wire from the ceiling (009 draws its walls 236 high), over the tiles in front of the
 *  machine — low enough to sit under the header in the wide shots, high enough to stay out of the hook. */
const LAMP = { x: 8, z: 92, ceil: 236, bulb: 198, pool: 150 };
/** The glass of water on 047's worktop, right of centre and set back (never over the porthole). */
const CUP = { x: 19, z: -4, r0: 3.1, r1: 3.9, h: 10.5, water: 6.2 };
/** Which boxes open on `open` (index in BOXES → its delay), and what each shows. */
const OPENS = new Map([[1, 0], [2, 0.12], [3, 0.24], [5, 0.34]]);
/** Flap angles once open (degrees), per box, so they do not all fold alike. */
const FOLD = [[124, 118, 102, 108], [128, 114, 98, 110], [120, 126, 106, 100], [116, 122, 104, 96], [122, 120, 100, 104], [126, 112, 108, 98]];

/** A circle of points (for fatLine): radius r at height y, in the xz plane. */
function ring(r, y, n = 40) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push([Math.cos(a) * r, y, Math.sin(a) * r]);
  }
  return pts;
}

/** A box without its top face (the flaps close it). */
function openTopBox(w, h, d) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const top = geo.groups[2]; // +y
  const src = geo.index.array;
  const keep = [];
  for (let k = 0; k < src.length; k++) if (k < top.start || k >= top.start + top.count) keep.push(src[k]);
  geo.setIndex(keep);
  geo.clearGroups();
  return geo.translate(0, h / 2, 0);
}

/** One front foot's path as the cabinet walks: model.js turns its frame by −s·WALK.turn about y, then moves it s along +z. */
function footAt(fx, fz, s, out) {
  const th = -s * WALK.turn * DEG;
  const c = Math.cos(th);
  const sn = Math.sin(th);
  out[0] = fx * c + fz * sn;
  out[1] = -fx * sn + fz * c + s;
  return out;
}

/** The rubber mark: a ribbon along the foot's path, every vertex knowing how far along it is (aS, cm) and across (aU). */
function markRibbon(fx, fz, half, n = 48) {
  const pos = [];
  const s = [];
  const u = [];
  const a = [0, 0];
  const b = [0, 0];
  for (let k = 0; k <= n; k++) {
    const t = (k / n) * WALK.max;
    footAt(fx, fz, t, a);
    footAt(fx, fz, t + 0.05, b);
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const l = Math.hypot(dx, dz) || 1;
    const nx = dz / l;
    const nz = -dx / l;
    // the ribbon starts half a foot behind where the foot stood, ends half a foot past where it is (shader trims)
    pos.push(a[0] - nx * half, 0, a[1] - nz * half, a[0] + nx * half, 0, a[1] + nz * half);
    s.push(t, t);
    u.push(-1, 1);
  }
  const idx = [];
  for (let k = 0; k < n; k++) {
    const i = k * 2;
    idx.push(i, i + 2, i + 1, i + 1, i + 2, i + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aS", new THREE.Float32BufferAttribute(s, 1));
  geo.setAttribute("aU", new THREE.Float32BufferAttribute(u, 1));
  geo.setIndex(idx);
  return geo;
}

function markMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: { uColor: { value: INK.clone() }, uWalk: { value: 0 }, uAmount: { value: 1 }, uFoot: { value: 2.6 } },
    vertexShader: /* glsl */ `
      attribute float aS; attribute float aU; varying float vS; varying float vU;
      void main() { vS = aS; vU = aU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uWalk, uAmount, uFoot; varying float vS; varying float vU;
      void main() {
        if (uAmount < 0.003 || uWalk < 0.05) discard;
        // the rubber stops under the foot's centre (the foot covers the rest), starts where it stood, rounded
        float end = uWalk - vS;
        if (end < 0.0) discard;
        float a = abs(vU);
        float body = 1.0 - smoothstep(0.62, 1.0, a);
        float head = smoothstep(0.0, 0.9, end) * smoothstep(0.0, 1.2, vS + 0.4);
        // streaks along the drag: a few, wavering; melted to their mean before they get thinner than a pixel
        float q = vU * 6.0 + 0.35 * sin(vS * 0.9);
        float st = 0.5 + 0.5 * sin(q * 3.14159 + 1.3 * sin(q * 1.7));
        st = mix(st, 0.5, clamp(fwidth(q) * 1.2, 0.0, 1.0));
        // fresher (darker, denser) the nearer the foot it was laid
        float fresh = 0.72 + 0.28 * smoothstep(uWalk - 5.0, uWalk, vS);
        float lip = smoothstep(0.5, 0.74, a) * (1.0 - smoothstep(0.78, 0.98, a));
        float alpha = body * head * fresh * uAmount * 0.92;
        // dark rubber that hides the tiles' lines, a pale lip down both edges: it reads on the lit tiles and on the dark
        vec3 c = uColor * (0.025 + 0.05 * st + 0.7 * lip * head);
        gl_FragColor = vec4(c, alpha);
      }`,
  });
}

/** A soft round sprite (the bulb's halo): a gradient, never a flat disc. */
function haloTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.12, "rgba(255,255,255,0.55)");
  r.addColorStop(0.4, "rgba(255,255,255,0.12)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildCuisine() {
  const group = new THREE.Group();
  group.name = "cuisine-057";
  const kitchen = buildKitchen047();
  group.add(kitchen.group);
  const K = { room: 1, night: 0.4, tap: 0, drain: 0, you: 0, rinse: 0, litres: 0, hand: 0 };

  // what this file adds of the room: glass that fades with it (`k`: its share), lines likewise
  const shellMats = [];
  const shellLines = [];
  const xglass = (o, k = 1, list = shellMats) => {
    const mat = glass(BRAND.ink, o);
    list.push({ mat, k });
    return mat;
  };
  const xlines = (obj, k, list = shellLines) => {
    list.push({ mat: obj.material, k });
    return obj;
  };

  /* ═════════════ 1 · 047's WORKTOP over the machine: found, then shaken ═════════════ */

  const TW = WORKTOP.x1 - WORKTOP.x0;
  const TH = WORKTOP.y1 - WORKTOP.y0;
  const TD = WORKTOP.z1 - WORKTOP.z0;
  let worktop = null;
  let endPanel = null;
  for (const o of kitchen.group.children) {
    const p = o.isMesh && o.geometry?.type === "BoxGeometry" ? o.geometry.parameters : null;
    if (!p) continue;
    if (Math.abs(p.width - TW) < 0.01 && Math.abs(p.height - TH) < 0.01 && Math.abs(p.depth - TD) < 0.01) worktop = o;
    else if (Math.abs(p.width - 1.8) < 0.01 && Math.abs(p.height - (WORKTOP.y0 - 10)) < 0.01) endPanel = o;
  }
  const topY = worktop ? worktop.position.y : 0;
  let floorMat = null; // 009's tiles, as 047 widened them
  kitchen.group.traverse((o) => {
    if (o.material?.uniforms?.uCell && o.material.uniforms.uPool) floorMat = o.material;
  });
  const panelY = endPanel ? endPanel.position.y : 0;

  // the glass of water on it
  const cup = new THREE.Group();
  cup.position.set(CUP.x, WORKTOP.y1, CUP.z);
  {
    const geo = lathe([[0.01, 0], [CUP.r0, 0], [CUP.r0 + 0.15, 0.5], [CUP.r1, CUP.h]], 40);
    const mat = xglass({ base: 0.008, rim: 0.42, power: 2.0, edge: 0.5, spec: 0.7, through: 0.25 }, 1);
    const shell = new THREE.Mesh(geo, mat);
    asShell([shell], ORDER.cup);
    cup.add(shell);
    cup.add(xlines(fatLine(ring(CUP.r1, CUP.h), { width: 1.8, opacity: 0.6 }), 0.6));
    cup.add(xlines(fatLine(ring(CUP.r0, 0.05), { width: 1.8, opacity: 0.4 }), 0.4));
  }
  const water = new THREE.Group();
  water.position.y = CUP.water;
  {
    const rw = mix(CUP.r0, CUP.r1, CUP.water / CUP.h) - 0.15;
    water.add(xlines(fatLine(ring(rw, 0), { width: 1.8, opacity: 0.75 }), 0.75));
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(rw, 40).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    disc.renderOrder = 4;
    shellLines.push({ mat: disc.material, k: 0.1 });
    water.add(disc);
  }
  cup.add(water);
  group.add(cup);

  /* ═════════════ 2 · THE MOVING BOXES ═════════════ */

  const tapeMat = new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const boxMats = []; // glass and lines of the boxes: they fade with `boxes` as well as the room
  const boxLines = [];
  const boxes = new THREE.Group();
  boxes.name = "boxes";
  const flaps = []; // { pivot, axis, angle, box, late }
  const packed = []; // { group, mats, lines, box, y0, y1 }
  const progress = new Float32Array(BOXES.length);

  const tapeStrip = (w, d) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), tapeMat);
    m.renderOrder = ORDER.box + 1;
    return m;
  };

  BOXES.forEach(([x, z, w, d, h, turn, y0], i) => {
    const bx = new THREE.Group();
    bx.position.set(x, y0, z);
    bx.rotation.y = turn * DEG;
    boxes.add(bx);
    const mat = xglass({ base: 0.004, rim: 0.26, power: 2.2, edge: 0.34, through: 0.24 }, 1, boxMats);
    const body = new THREE.Mesh(openTopBox(w, h, d), mat);
    asShell([body], ORDER.box);
    bx.add(body);
    bx.add(xlines(edgesOf(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), { width: 1.9, opacity: 0.62 }), 0.62, boxLines));

    // the tape down both ends, from the seam
    for (const sx of [-1, 1]) {
      const t = new THREE.Mesh(new THREE.PlaneGeometry(6, 11).rotateY(Math.PI / 2), tapeMat);
      t.position.set(sx * (w / 2 + 0.15), h - 5.5, 0);
      t.renderOrder = ORDER.box + 1;
      bx.add(t);
    }
    // « this way up »: two arrows over a bar, on the face toward the room (+z), its upper right
    {
      const ax = w / 2 - 9;
      const ay = h - 16;
      const zf = d / 2 + 0.2;
      for (const dx of [-2.6, 2.6]) {
        bx.add(xlines(fatLine([[ax + dx, ay, zf], [ax + dx, ay + 8, zf]], { width: 1.8, opacity: 0.42 }), 0.42, boxLines));
        bx.add(xlines(fatLine([[ax + dx - 1.6, ay + 6, zf], [ax + dx, ay + 8.2, zf], [ax + dx + 1.6, ay + 6, zf]], { width: 1.8, opacity: 0.42 }), 0.42, boxLines));
      }
      bx.add(xlines(fatLine([[ax - 4.6, ay - 1.8, zf], [ax + 4.6, ay - 1.8, zf]], { width: 1.8, opacity: 0.42 }), 0.42, boxLines));
    }

    // the flaps: two long ones hinged on the ±z edges (they meet on the seam, the tape across them), two short
    // ones under them hinged on the ±x edges (only seen once open)
    const fold = FOLD[i % FOLD.length];
    for (const sz of [1, -1]) {
      const pivot = new THREE.Group();
      pivot.position.set(0, h, sz * d / 2);
      const g = new THREE.PlaneGeometry(w, d / 2).rotateX(-Math.PI / 2).translate(0, 0, -sz * d / 4);
      const flap = new THREE.Mesh(g, mat);
      asShell([flap], ORDER.box);
      pivot.add(flap);
      pivot.add(xlines(edgesOf(g, { width: 1.8, opacity: 0.55 }), 0.55, boxLines));
      const tape = tapeStrip(w, 3);
      tape.position.set(0, 0.15, -sz * (d / 2 - 1.5));
      pivot.add(tape);
      bx.add(pivot);
      flaps.push({ pivot, axis: "x", angle: sz * (sz > 0 ? fold[0] : fold[1]) * DEG, box: i, late: false });
    }
    const dd = Math.min(d / 2, w / 2) - 0.6;
    for (const sx of [1, -1]) {
      const pivot = new THREE.Group();
      pivot.position.set(sx * w / 2, h - 0.5, 0);
      const g = new THREE.PlaneGeometry(dd, d - 1).rotateX(-Math.PI / 2).translate(-sx * dd / 2, 0, 0);
      const flap = new THREE.Mesh(g, mat);
      asShell([flap], ORDER.box);
      pivot.add(flap);
      pivot.add(xlines(edgesOf(g, { width: 1.8, opacity: 0.45 }), 0.45, boxLines));
      pivot.visible = false;
      bx.add(pivot);
      flaps.push({ pivot, axis: "z", angle: -sx * (sx > 0 ? fold[2] : fold[3]) * DEG, box: i, late: true });
    }

    // what it holds, standing in it, showing once it is open
    const hold = (build, y0c, y1c) => {
      const g = new THREE.Group();
      const mats = [];
      const lines = [];
      build(g, (o) => {
        const m = glass(BRAND.ink, { base: 0.006, rim: 0.36, power: 2.2, edge: 0.42, spec: 0.4, through: 0.2, ...o });
        mats.push(m);
        return m;
      }, (obj, k) => {
        lines.push({ mat: obj.material, k });
        return obj;
      });
      g.visible = false;
      bx.add(g);
      packed.push({ group: g, mats, lines, box: i, y0: y0c, y1: y1c });
    };
    if (i === 1) {
      // a table lamp, its shade tipped out over the rim
      hold((g, gm, gl) => {
        const shade = lathe([[6, 13], [10.5, 0]], 48);
        const m = new THREE.Mesh(shade, gm());
        asShell([m], ORDER.packed);
        const lamp = new THREE.Group();
        lamp.add(m);
        lamp.add(gl(fatLine(ring(10.5, 0), { width: 1.8, opacity: 0.6 }), 0.6));
        lamp.add(gl(fatLine(ring(6, 13), { width: 1.8, opacity: 0.6 }), 0.6));
        lamp.add(gl(fatLine([[0, 13, 0], [0, -14, 0]], { width: 1.8, opacity: 0.5 }), 0.5));
        lamp.position.set(-7, 0, 3);
        lamp.rotation.set(0.1, 0.4, -0.26);
        g.add(lamp);
      }, h - 12, h - 1);
    }
    if (i === 2) {
      // a frying pan on its edge, its handle up out of the box
      hold((g, gm, gl) => {
        const pan = new THREE.Group();
        const body = lathe([[0.01, 0], [10.5, 0], [12.5, 4.2]], 48);
        const m = new THREE.Mesh(body, gm());
        asShell([m], ORDER.packed);
        pan.add(m);
        pan.add(gl(fatLine(ring(12.5, 4.2), { width: 1.8, opacity: 0.65 }), 0.65));
        pan.add(gl(fatLine(ring(10.5, 0.05), { width: 1.8, opacity: 0.4 }), 0.4));
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.0, 19, 16).translate(0, 9.5, 0), gm());
        asShell([handle], ORDER.packed);
        handle.position.set(0, 3, 12.5);
        handle.rotation.x = 1.25;
        pan.add(handle);
        pan.add(gl(fatLine([[0, 3, 12.5], [0, 3 + 19 * Math.cos(1.25), 12.5 + 19 * Math.sin(1.25)]], { width: 2, opacity: 0.55 }), 0.55));
        pan.rotation.set(-1.25, 0.5, 0);
        pan.position.set(3, 0, -2);
        g.add(pan);
      }, h - 22, h - 6);
    }
    if (i === 3) {
      // two rolled posters, leaning out
      hold((g, gm, gl) => {
        [[-8, 6, 0.42, 0.2, 62], [6, -8, -0.24, -0.5, 54]].forEach(([px, pz, rz, rx, len]) => {
          const tube = new THREE.Group();
          const geo = new THREE.CylinderGeometry(3.4, 3.4, len, 20, 1, true).translate(0, len / 2, 0);
          const m = new THREE.Mesh(geo, gm());
          asShell([m], ORDER.packed);
          tube.add(m);
          tube.add(gl(fatLine(ring(3.4, len), { width: 1.8, opacity: 0.6 }), 0.6));
          tube.position.set(px, 0, pz);
          tube.rotation.set(rx, 0, rz);
          g.add(tube);
        });
      }, h - 46, h - 30);
    }
  });
  group.add(boxes);

  /* ═════════════ 3 · YOU ═════════════ */

  const you = makeFigure({ shell: true, hands: "flat", order: ORDER.you, glassK: 1.25, through: 0.2, skin: BRAND.ink });
  you.ghost(true); // glass from head to hands
  you.group.position.set(YOU.x, 0, YOU.z);
  you.group.rotation.y = YOU.turn * DEG;
  you.shadow.visible = true;
  // a hand up at your mouth: worried, watching it
  you.reach("R", V(-3.5, 149, 12));
  group.add(you.group);

  /* ═════════════ 4 · THE MARKS ON THE TILES ═════════════ */

  const markMat = markMaterial();
  const marksGroup = [];
  for (const [fx, , fz] of FEET.filter((f) => f[2] > 0)) {
    const m = new THREE.Mesh(markRibbon(fx, fz, MARKS.w * 0.85), markMat);
    m.position.y = 0.12;
    m.renderOrder = 3;
    m.frustumCulled = false;
    group.add(m);
    marksGroup.push(m);
  }

  /* ═════════════ 5 · THE EVENING: the bulb and its round of light ═════════════ */

  const lamp = new THREE.Group();
  lamp.position.set(LAMP.x, 0, LAMP.z);
  const wire = xlines(fatLine([[0, LAMP.ceil, 0], [0, LAMP.bulb + 7.5, 0]], { width: 1.8, opacity: 0.5 }), 0.5);
  lamp.add(wire);
  {
    const sg = lathe([[1.6, 4.2], [1.9, 0.2], [1.7, 0]], 24);
    const socket = new THREE.Mesh(sg.translate(0, LAMP.bulb + 3.4, 0), xglass({ base: 0.02, rim: 0.4, power: 2.0, edge: 0.4 }, 1));
    asShell([socket], ORDER.lamp);
    lamp.add(socket);
  }
  const bulbMat = glow(BRAND.ink, 1.6);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(3.1, 24, 16), bulbMat);
  bulb.scale.set(1, 1.22, 1);
  bulb.position.y = LAMP.bulb;
  lamp.add(bulb);
  const haloMat = new THREE.SpriteMaterial({ map: haloTexture(), color: INK, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(26, 26, 1);
  halo.position.y = LAMP.bulb;
  halo.renderOrder = 6;
  lamp.add(halo);
  const pool = makePool({ radius: LAMP.pool, color: BRAND.ink });
  pool.mesh.position.y = 0.05;
  pool.mesh.renderOrder = 1;
  lamp.add(pool.mesh);
  group.add(lamp);

  /* ═════════════ 6 · THE ANCHORS ═════════════ */

  const [mfx, , mfz] = FEET[3];
  const A = {
    you: anchor(you.group, 0, 168, 0),
    boxes: anchor(group, BOXES[1][0], BOXES[1][6] + BOXES[1][4], BOXES[1][1]),
    box: anchor(group, BOXES[2][0], BOXES[2][6] + BOXES[2][4], BOXES[2][1]),
    worktop: anchor(group, 0, WORKTOP.y1, WORKTOP.z1),
    tiles: anchor(group, 0, 0, 60),
    mark: anchor(group, mfx, 0, mfz),
    lamp: anchor(lamp, 0, LAMP.bulb, 0),
    cup: anchor(cup, 0, CUP.h, 0),
    sink: kitchen.A?.sink,
  };

  const last = { open: -1 };

  return {
    group, kitchen, A, you,
    update(P = {}, time = 0, px = 1) {
      const { room = 1, night = 0.4, you: showYou = 0, boxes: kBoxes = 1, open = 0, marks: kMarks = 1, walk = 0, knock = 0 } = P;
      const r = clamp01(room);
      const n = clamp01(night);
      K.room = room;
      K.night = night;
      kitchen.update(K, time, px);

      // what this file adds to the room dims with it at night; the boxes a little less (they must read at dusk)
      const sh = r * (1 - 0.72 * n);
      const sb = r * clamp01(kBoxes) * (1 - 0.5 * n);
      for (let i = 0; i < shellMats.length; i++) shellMats[i].mat.uniforms.uAmount.value = sh * shellMats[i].k;
      for (let i = 0; i < shellLines.length; i++) {
        const l = shellLines[i];
        l.mat.opacity = sh * l.k;
        l.mat.visible = sh > 0.01;
      }

      // the boxes
      boxes.visible = sb > 0.01;
      for (let i = 0; i < boxMats.length; i++) boxMats[i].mat.uniforms.uAmount.value = sb * boxMats[i].k;
      for (let i = 0; i < boxLines.length; i++) {
        const l = boxLines[i];
        l.mat.opacity = sb * l.k;
        l.mat.visible = sb > 0.01;
      }
      tapeMat.opacity = 0.32 * sb;
      const o = clamp01(open);
      if (o !== last.open) {
        last.open = o;
        for (let i = 0; i < progress.length; i++) {
          const delay = OPENS.get(i);
          progress[i] = delay === undefined ? 0 : clamp01((o - delay) / 0.62);
        }
        for (let i = 0; i < flaps.length; i++) {
          const f = flaps[i];
          const u = f.late ? smooth(0.3, 0.85, progress[f.box]) : smooth(0, 0.55, progress[f.box]);
          if (f.axis === "x") f.pivot.rotation.x = f.angle * u;
          else f.pivot.rotation.z = f.angle * u;
          if (f.late) f.pivot.visible = u > 0.01;
        }
      }
      for (let i = 0; i < packed.length; i++) {
        const p = packed[i];
        const c = smooth(0.4, 1, progress[p.box]);
        p.group.visible = c > 0.01 && sb > 0.01;
        if (!p.group.visible) continue;
        p.group.position.y = mix(p.y0, p.y1, c);
        for (let j = 0; j < p.mats.length; j++) p.mats[j].uniforms.uAmount.value = sb * c;
        for (let j = 0; j < p.lines.length; j++) p.lines[j].mat.opacity = sb * c * p.lines[j].k;
      }

      // you
      you.group.visible = showYou > 0.5 && r > 0.01;
      you.body.uniforms.uAmount.value = r * (1 - 0.35 * n);

      // the marks: as long as the machine has walked
      const w = Math.min(WALK.max, Math.max(0, walk));
      markMat.uniforms.uWalk.value = w;
      markMat.uniforms.uAmount.value = clamp01(kMarks) * r;
      for (let i = 0; i < marksGroup.length; i++) marksGroup[i].visible = kMarks > 0.01 && w > 0.05 && r > 0.01;

      // the worktop: the cabinet's hops (model.js: knock·KNOCK.hop·max(0, sin ph)) hit it near their top
      const ph = time * KNOCK.hz * 2 * Math.PI;
      const k = clamp01(knock);
      const hit = Math.pow(Math.max(0, Math.sin(ph - 0.25)), 6);
      const lift = k * 0.6 * hit;
      if (worktop) {
        worktop.position.y = topY + lift;
        worktop.rotation.z = -lift * 0.01; // its free end (over the boxes) jumps more than the end held by the run
      }
      if (endPanel) endPanel.position.y = panelY + lift * 0.5;
      // the glass on it: thrown a little higher, tipped, later; its water sloshes the other way
      const toss = Math.pow(Math.max(0, Math.sin(ph - 0.55)), 4);
      cup.position.y = WORKTOP.y1 + lift + k * 0.45 * toss;
      cup.rotation.set(k * 4.5 * DEG * Math.sin(ph * 2 + 0.4) * toss, 0, k * 3.5 * DEG * Math.sin(ph + 1.1));
      water.rotation.set(-k * 7 * DEG * Math.sin(ph + 0.9), 0, -k * 6 * DEG * Math.sin(ph + 2.1));

      // the bulb: on (it is the first evening, you are home); its round of light dims with the night
      lamp.visible = r > 0.01;
      setGlow(bulbMat, 1.3 * r * (1 - 0.35 * n));
      haloMat.opacity = 0.18 * r * (1 - 0.4 * n);
      pool.uniforms.uAmount.value = 0.12 * r * (1 - 0.6 * n);
      // 047's floor (009's tiles) keeps its own soft pool round the machine: the bulb feeds it (the machine on a halo)
      if (floorMat) floorMat.uniforms.uPool.value = 0.035 + 0.07 * r * (1 - 0.5 * n);
    },
  };
}
