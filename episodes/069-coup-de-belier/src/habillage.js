// DOSSIER 069 — Coup de bélier : THE LAUNDRY ROOM'S LIFE (the decorator's file, docs/recette-decorateur.md).
// buanderie.js is a real place, painted, lit by a low sun through the window (docs/standard-064.md). What it lacked is
// what a laundry room has on a washing day. Three touches, each with its reason:
//
//   1. THE BIDON on the machine's top, front-left: the detergent you just poured — it is washing day, the machine fills.
//      16 cm with its cap: its top stays UNDER the copper run (y 105) seen from `wide` and `room` (projected y ≈ 99–102).
//   2. THE LAUNDRY BASKET (wicker), on the tiles right of the machine, against the wall: the next load, the room is used.
//   3. THE DRAIN: the grey PVC standpipe on the wall (x 98) and the machine's drain hose running along the skirting,
//      its crook hooked into the pipe: a real machine has two hoses, not one.
//
// WHERE NOTHING GOES: nothing left of the machine (x < −30): the riser, C1 and the run's left half stand there and the
// `wide`/`room` frames see them over the floor; nothing over y 102 in front of the run; nothing near the tap (x 45) above
// y 70; nothing in POSE0 (it looks along the wall from the window: all of this stands out of its frame).
// MATTER: solid and painted like the room (not X-ray glass: the 064 standard, « un vrai lieu »), muted, always darker
// than the machine: the studio key is turned down on them as on the walls (uKey 0.45), they darken toward the ceiling
// as the walls do, nothing emits. They follow `room` (dimmed with the room, hidden with it — they live in roomG) and
// the bidon follows `machine` (it stands on it).
//
//   dressBuanderie() → { group, update(P) }   P: room machine (buanderie.js's P)
import * as THREE from "three";
import { box, cyl, lathe } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";

const DIM = { value: 1 };
const LIGHTS = THREE.ShaderChunk.lights_fragment_begin.replace(
  "getDirectionalLightInfo( directionalLight, directLight );",
  "getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= uKey;",
);

/** A painted thing of the room: the key turned down like the walls', darker toward the ceiling, dimmed with `room`. */
function mat(color, { rough = 0.8, metal = 0, key = 0.45, map = null } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, map });
  m.userData.finish = false;
  const u = { uKey: { value: key }, uTop: { value: new THREE.Vector3(90, 205, 0.2) } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, { uDim: DIM });
    s.vertexShader = "varying vec3 vSdW;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vSdW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader =
      "uniform float uDim, uKey; uniform vec3 uTop; varying vec3 vSdW;\n" +
      s.fragmentShader
        .replace("#include <map_fragment>", "#include <map_fragment>\n  diffuseColor.rgb *= mix(1.0, uTop.z, smoothstep(uTop.x, uTop.y, vSdW.y)) * uDim;")
        .replace("#include <lights_fragment_begin>", LIGHTS);
  };
  m.customProgramCacheKey = () => "sd069-dress";
  return m;
}
const add = (g, geo, m) => {
  const o = new THREE.Mesh(geo, m);
  o.castShadow = o.receiveShadow = true;
  g.add(o);
  return o;
};
const boxAt = ([x0, y0, z0], [x1, y1, z1], r = 0.3) => box(x1 - x0, y1 - y0, z1 - z0, r).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);

/** Wicker: rows of woven strands, each strand passing over and under the stakes (a rounded highlight per pass), dark
 *  gaps between the rows. One tile = 16 rows; mapped by `cylUV` at 19 cm a tile: a strand ≈ 1.2 cm, as on a real basket. */
function wickerTex() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  const r = rng(6901);
  g.fillStyle = "rgb(70,62,52)";
  g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 16; row++) {
    const y = row * 16, off = (row % 2) * 16;
    for (let x = -16; x < 256; x += 32) {
      const v = 205 + Math.floor(r() * 35);
      const gr = g.createLinearGradient(0, y + 1, 0, y + 15);
      gr.addColorStop(0, `rgb(${v * 0.78},${v * 0.78},${v * 0.78})`);
      gr.addColorStop(0.45, `rgb(${v},${v},${v})`);
      gr.addColorStop(1, `rgb(${v * 0.62},${v * 0.62},${v * 0.62})`);
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(x + off + 16, y + 8, 16.5, 6.6, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
/** Cylindrical UVs in centimetres: around (`perU` tiles a turn) and up (`cmV` cm a tile). */
function cylUV(geo, perU, cmV) {
  const p = geo.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = (Math.atan2(p.getX(i), p.getZ(i)) / (2 * Math.PI) + 0.5) * perU; // its wrap at −z: against the wall
    uv[i * 2 + 1] = p.getY(i) / cmV;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
}

/** A soft crumpled lump of cloth: an icosphere pushed about by a seeded noise. */
function lump(r, seed, sy = 0.55) {
  const g = new THREE.IcosahedronGeometry(r, 3);
  const p = g.attributes.position, rr = rng(seed), k = [rr() * 6, rr() * 6, rr() * 6];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = 1 + 0.14 * Math.sin(x * 0.55 + k[0]) * Math.sin(z * 0.6 + k[1]) + 0.08 * Math.sin(y * 0.9 + k[2]);
    p.setXYZ(i, x * n, y * n * sy, z * n);
  }
  g.computeVertexNormals();
  return g;
}

export function dressBuanderie() {
  const group = new THREE.Group();
  group.name = "habillage";

  /* 1 · the bidon on the machine (top at y 85), front-left, turned toward the room */
  const bidon = new THREE.Group();
  const white = mat(0xd5d7d6, { rough: 0.45, key: 0.6 });
  const capM = mat(0x4b6274, { rough: 0.4, key: 0.6 });
  add(bidon, box(12, 13.4, 7.6, 1.8).translate(0, 6.7, 0), white);
  add(bidon, cyl(1.9, 2.4, 0.3, 32).translate(3.2, 14.4, 1.2), capM); // the cap (the dosing cup), front-right of the top
  const handle = new THREE.TorusGeometry(2.6, 0.75, 10, 24, Math.PI).translate(-2.4, 12.6, -1.6);
  add(bidon, handle, white);
  bidon.position.set(-19, 85.02, 52);
  bidon.rotation.y = 28 * (Math.PI / 180);
  group.add(bidon);

  /* 2 · the wicker basket on the tiles, right of the machine, against the wall, and its load */
  const BK = [62, 0, 27]; // centre of its foot
  const basket = new THREE.Group();
  basket.position.set(...BK);
  const wicker = mat(0xc2a47a, { rough: 0.9, key: 0.6, map: wickerTex() });
  wicker.side = THREE.DoubleSide;
  const H = 40;
  add(basket, cylUV(lathe([[0, 0], [17, 0], [17.6, 1.2], [20.5, H - 1.5], [20.9, H], [20.1, H], [19.7, H - 1.5], [16.8, 1.6], [0, 1.6]], 64, { bevel: 0.2, round: 2 }), 4, 19), wicker);
  add(basket, new THREE.TorusGeometry(20.7, 0.9, 10, 64).rotateX(Math.PI / 2).translate(0, H, 0), mat(0x7a6246, { rough: 0.85 }));
  const cloth = [mat(0xcfc9bd, { rough: 0.95 }), mat(0x59636d, { rough: 0.95 }), mat(0x3d3e40, { rough: 0.95 }), mat(0xa9a49a, { rough: 0.95 })];
  const LUMPS = [
    [0, H, 0, 13, 0], [-8, H + 1.5, 6, 9, 3], [7, H + 2, -5, 9.5, 2], [6, H + 1, 8, 8, 0], [-7, H + 0.5, -8, 9, 1], [1, H + 5, 1, 7.5, 3],
  ];
  LUMPS.forEach(([x, y, z, r, c], i) => add(basket, lump(r, 690 + i).translate(x, y, z), cloth[c]));
  // a sleeve hung over the rim on the room's side (toward the camera of `wide` and `room`: −x, +z)
  const a = Math.atan2(0.9, -0.45);
  const rimX = Math.cos(a), rimZ = Math.sin(a);
  const sleeve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(rimX * 12, H + 1, rimZ * 12),
    new THREE.Vector3(rimX * 19.5, H + 2.4, rimZ * 19.5),
    new THREE.Vector3(rimX * 22.6, H - 2, rimZ * 22.6),
    new THREE.Vector3(rimX * 22.4, H - 12, rimZ * 22.4),
  ]);
  const sl = new THREE.TubeGeometry(sleeve, 24, 2.6, 12, false);
  add(basket, sl, cloth[1]);
  group.add(basket);

  /* (no shelf: POSE0 looks along the back wall right up to the right-hand wall — a shelf anywhere on it stood at the
     edge of the first frame, beyond the tap; a first try at x 76 → 126 took 4 points off its « éclairé ») */
  const steel = mat(0x5a5d60, { rough: 0.45, metal: 0.4 });

  /* 3 · the drain: the grey PVC standpipe (Ø 40) with its wall elbow, and the machine's drain hose with its crook */
  const pvc = mat(0x8e9294, { rough: 0.5 });
  const PX = 98, PZ = 3.6;
  add(group, cyl(2, 56, 0.15, 32).translate(PX, 12 + 28, PZ), pvc);
  add(group, cyl(2.5, 5, 0.3, 32).translate(PX, 66.5, PZ), pvc); // the socket at its mouth
  add(group, cyl(2.2, 4, 0.2, 32).rotateX(Math.PI / 2).translate(PX, 12, PZ / 2), pvc); // the elbow into the wall
  add(group, new THREE.SphereGeometry(2.3, 24, 12).translate(PX, 12, PZ), pvc);
  add(group, boxAt([PX - 2.8, 46, 0.2], [PX + 2.8, 48, PZ], 0.3), steel); // its wall clip
  const hose = new THREE.CatmullRomCurve3(
    [
      [18, 12, 12.5], [22, 5, 9], [32, 2.4, 3], [60, 2.4, 2.6], [90, 2.4, 2.6], [102.6, 4, 3.2], [103.2, 20, 4.2],
      [103, 52, 4.6], [102.8, 70, 4], [101.6, 78.5, 3.7], [99, 79, 3.6], [98, 74.5, PZ], [98, 66, PZ],
    ].map((v) => new THREE.Vector3(...v)),
    false,
    "centripetal",
  );
  add(group, new THREE.TubeGeometry(hose, 160, 1.1, 12, false), mat(0x6f7478, { rough: 0.7 }));

  const machineMats = [white, capM];
  for (const m of machineMats) m.transparent = false;
  let lastM = -1;
  return {
    group,
    update(P) {
      DIM.value = P.room;
      const mv = P.machine;
      if (mv !== lastM) {
        lastM = mv;
        bidon.visible = mv > 0.01;
        for (const m of machineMats) {
          const t = mv < 0.999;
          if (m.transparent !== t) {
            m.transparent = t;
            m.needsUpdate = true;
          }
          m.opacity = mv;
        }
      }
    },
  };
}
