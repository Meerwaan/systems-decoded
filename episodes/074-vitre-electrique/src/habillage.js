// DOSSIER 074 — THE DRESSING (décorateur, 13/12; journal docs/journal/074-habillage.md; recette docs/recette-decorateur.md).
//
//   dressHabitacle() → { group, update(p, time, px) }
//     group   added to habitacle.js's group (the CAR's frame, plan.js: centimetres, y up, +x the right side, −z ahead)
//     update  called from habitacle.update with ITS numbers (nothing of its own): cabin sun strip — nothing allocated
//
// The life of a family car parked on an evening street, never on the hero door nor in front of it. The sets are solid and
// painted (standard 064), so is what is placed here — darker and quieter than the door, no fourth colour, no text:
//   1. POLLEN IN THE LOW SUN, outside, ahead-right between the car and the sun: the golden-hour air lit from behind (the
//      first image, the climax in the sun). Follows `sun`.
//   2. DUST IN THE BEAM over the rear bench, where the sun through the right windows falls (the child's scene, the like).
//      Follows `sun` × the cabin's light; gone with `strip` (the autopsy: nothing floats in front of the bare door).
//   3. A FEW LIT WINDOWS in the shaded façade behind on the right (an evening: someone is home), the only life the rear
//      window shows during the autopsy (16 → 31 s). Fixed: a light that has a place, never a blink.
//   4. A CUDDLY TOY left on the bench's middle seat: in one glance, a family's car (the child's scene, the like, the abo).
//      Follows the cabin's light; gone with `strip` (the camera stands where the left side and the bench's back were).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeMotes } from "@kit/atmo.js";
import { STREET, SUN, CABIN } from "./plan.js";


const clamp01 = (x) => Math.min(1, Math.max(0, x));
const mix = (a, b, t) => a + (b - a) * t;
const SUN_WHITE = 0xffe2c4; // the sun's warm white (world.js rim): what it lights in the air is that colour, never a fourth one

/** A solid, matte thing of the cabin; its colour is dimmed with the cabin's light (as habitacle.js does). */
function solid(color, rough = 0.85) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
  m.userData.base = new THREE.Color(color);
  return m;
}
function put(parent, geo, m, x, y, z, s = [1, 1, 1]) {
  const me = new THREE.Mesh(geo, m);
  me.position.set(x, y, z);
  me.scale.set(...s);
  me.castShadow = me.receiveShadow = true;
  parent.add(me);
  return me;
}

/** A mote closer to the lens than `a` cm is not drawn (it would be a white disc), full from `b` cm. */
function nearFade(m, a, b) {
  const sh = m.points.material;
  const anchor = "gl_Position = c0;";
  if (!sh.vertexShader.includes(anchor)) throw new Error("habillage: makeMotes changed, nearFade has no anchor");
  sh.vertexShader = sh.vertexShader.replace(/}\s*$/, `  vA *= smoothstep(${a.toFixed(1)}, ${b.toFixed(1)}, -mv.z);\n}`);
}

/** A lit window pane at dusk: warm, a little brighter under its ceiling lamp, two drawn curtains darker at the sides. */
function paneTexture() {
  const n = 64, c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, n);
  gr.addColorStop(0, "#ffd9a6"); gr.addColorStop(0.55, "#e8a868"); gr.addColorStop(1, "#9a6440");
  g.fillStyle = gr; g.fillRect(0, 0, n, n);
  g.fillStyle = "rgba(60,36,24,0.55)"; g.fillRect(0, 0, n * 0.2, n); g.fillRect(n * 0.8, 0, n * 0.2, n); // the curtains
  g.fillStyle = "rgba(40,26,18,0.8)"; g.fillRect(n * 0.48, 0, n * 0.04, n); //                                the mullion
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function dressHabitacle() {
  const group = new THREE.Group();
  group.name = "habillage";
  const mats = [];

  /* 1 · pollen in the low sun, outside ahead-right (the square), between the car's right flank and the sun */
  const to = new THREE.Vector3(...SUN.dir).negate().setY(0).normalize(); // toward the sun, flat
  const c0 = to.clone().multiplyScalar(420);
  const pollen = makeMotes({
    count: 260, seed: 741, min: [Math.max(STREET.kerb + 20, c0.x - 260), 40, c0.z - 300], size: [520, 260, 520],
    psize: [2.2, 5.5], color: SUN_WHITE, drift: [-3, 0.8, 2.4],
  });
  nearFade(pollen, 80, 220);
  group.add(pollen.points);

  /* 2 · dust in the beam over the rear bench (the sun gets in by the right windows and falls leftward, rearward, down) */
  const dust = makeMotes({
    count: 170, seed: 742, min: [-50, CABIN.bench.cushion + 14, 40], size: [100, 58, 52],
    psize: [0.35, 0.9], color: SUN_WHITE, drift: [-0.6, -0.35, 0.25],
  });
  nearFade(dust, 30, 70);
  group.add(dust.points);

  /* 3 · lit windows in the shaded façade behind on the right (habitacle.js: its first building starts at z 320, x 560,
         one window per 320 × 300 cm tile, the pane at z 86–234 and y 78–246 of each) — three, not a grid */
  const paneM = new THREE.MeshBasicMaterial({ map: paneTexture(), color: new THREE.Color(1.1, 1.1, 1.1), fog: false, toneMapped: true });
  const paneG = new THREE.PlaneGeometry(146, 166).rotateY(-Math.PI / 2); // facing −x, toward the street
  for (const [z, y] of [[480, 162], [800, 462], [480, 762]]) {
    const w = new THREE.Mesh(paneG, paneM);
    w.position.set(559.4, y, z);
    group.add(w);
  }

  /* 4 · a cuddly toy left on the bench's middle seat, beside your child's place: a child rides here */
  const inside = new THREE.Group();
  group.add(inside);
  const plush = solid(0x9b8569, 1), muzzle = solid(0xc4b296, 1), eye = solid(0x0c0c0d, 0.3);
  mats.push(plush, muzzle, eye);
  const bear = new THREE.Group();
  bear.position.set(8, CABIN.bench.cushion - 0.5, 70);
  bear.rotation.set(-0.18, Math.PI - 0.45, 0); // it looks to the front of the car, toward the child's place, leaning back
  inside.add(bear);
  const sph = new THREE.SphereGeometry(1, 20, 14);
  put(bear, sph, plush, 0, 6, 0, [6, 6.6, 5.2]); //               the body
  put(bear, sph, plush, 0, 15.6, 0.4, [5, 4.6, 4.5]); //          the head
  put(bear, sph, muzzle, 0, 14.6, 4.3, [2.1, 1.7, 1.4]); //       the muzzle
  put(bear, sph, eye, 0, 15.3, 5.6, [0.6, 0.5, 0.4]); //          the nose
  for (const s of [-1, 1]) {
    put(bear, sph, plush, s * 3.7, 19.5, -0.2, [1.9, 1.9, 1.2]); //  the ears
    put(bear, sph, eye, s * 1.9, 16.7, 4.1, [0.55, 0.6, 0.4]); //    the eyes
    put(bear, sph, plush, s * 6.2, 7.4, 1.4, [2, 4.2, 2]).rotation.z = s * 0.5; // the arms, resting
    put(bear, sph, plush, s * 3.3, 1.9, 5, [2.2, 2.1, 4]); //        the legs, out in front
  }

  const STREAK = 1 / 30;
  return {
    group,
    update(p, time, px) {
      const sun = clamp01(p.sun);
      const dim = mix(0.42, 1, clamp01((p.cabin - 0.35) / 0.65));
      const open = p.strip < 0.5; // the cabin whole: the camera is not standing where the left side was
      pollen.uniforms.uAmount.value = 0.8 * sun;
      pollen.update(time, px, STREAK);
      dust.points.visible = open;
      dust.uniforms.uAmount.value = 0.5 * sun * dim;
      dust.update(time, px, STREAK);
      inside.visible = open;
      for (let i = 0; i < mats.length; i++) mats[i].color.copy(mats[i].userData.base).multiplyScalar(dim);
    },
  };
}
