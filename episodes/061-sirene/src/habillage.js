// DOSSIER 061 — Sirène : THE DRESSING — the life of the street of Rouen at dawn (docs/recette-decorateur.md)
//
//   dressVille(town) → { group, update({ shell, day, murk }, time, px) }
//   `town` is ville.js's group, already built (world centimetres, no transform): the roofs are found on it by a ray.
//
// Three touches, and why (nothing on the siren, nothing in front of it, nothing that disputes the plume):
//   · the TV aerials on the roofs — a French town's roofline is a forest of them, all turned the same way (toward the
//     same transmitter): from the parapet, from the street, the town is a place where people live and sleep. Fine ink
//     lines, never on the siren's building, never in the column of the frame behind the head (hook and hookWide).
//   · the soot — on 26/09/2019 the plume dropped soot over Rouen: streaks falling in the street's air (never up at the
//     head: the first frame stays clean). Nothing nearer than ≈ 4 m to the lens (faded in its shader), never a dot.
//   · the bins put out and the bollards — it is dawn on a weekday: the wheelie bins wait at the kerb, the bollards line
//     the pavement. They give the plunge into the street its scale and its perspective. Glass and fine lines.
// Left out, on purpose: a firemen's light (it would blink, and it is signal), a satellite dish (a disc that reads as a
// label), the terrace around the mast (it would stand behind the head).
//
// Everything follows `shell` (the town's X-ray); the soot follows the dawn (1 − day) and thickens with `murk`.
// Nothing blinks, nothing fine turns.
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { glass, asShell, lineMat, mergeGeometries } from "@kit/build3d.js";
import { makeMotes } from "@kit/atmo.js";
import { rng } from "@kit/rng.js";
import { BLDG, STREET, ACROSS, HEADAT } from "./plan.js";

const DEG = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));

/** The cameras that look at the head with the town behind it (world.js POSE0, VIEW.hookWide): no aerial in the column
 *  of their frame behind the head (± `HALF` degrees of bearing around it). */
const HOOKS = [
  { tx: -320, ty: 2140, tz: 320, d: 330, az: -28, el: -24 },
  { tx: -320, ty: 2160, tz: 320, d: 520, az: -30, el: -16 },
];
const HALF = 16;
const camAt = ({ tx, ty, tz, d, az, el }) => [tx + d * Math.sin(az * DEG) * Math.cos(el * DEG), ty + d * Math.sin(el * DEG), tz + d * Math.cos(az * DEG) * Math.cos(el * DEG)];
const behindHead = (x, z) =>
  HOOKS.some((h) => {
    const [cx, , cz] = camAt(h);
    const a = Math.atan2(x - cx, z - cz);
    const b = Math.atan2(HEADAT[0] - cx, HEADAT[2] - cz);
    let d = (a - b) / DEG;
    while (d > 180) d -= 360;
    while (d < -180) d += 360;
    return Math.abs(d) < HALF;
  });

/** The rows whose roofs carry aerials: [x0, x1, z of the ridge, every how many cm]. The main street's two rows and the
 *  rows back to back with them; the farther rows a few (they would fill the roofs' shot with scratches). */
const ROWS = [
  [-9000, 6000, BLDG.z0 + (BLDG.z1 - BLDG.z0) / 2, 480],
  [-9000, 6000, ACROSS.z0 + (ACROSS.z1 - ACROSS.z0) / 2, 480],
  [-9000, 9000, -1400, 650],
  [-9000, 9000, 3400, 650],
  [-9000, 9000, -4300, 1300],
  [-9000, 9000, 5600, 1300],
  [-9000, 9000, 7800, 1300],
];
/** Where every aerial in town points (the transmitter): a bearing, the same for all — that is what makes them a town. */
const POINT = 38 * DEG;

const SOOT_VS = (vs) =>
  vs
    .replace("vA = aSeed.w", "vA = smoothstep(380.0, 950.0, -mv.z) * aSeed.w") // nothing near the lens
    .replace("gl_PointSize = size + len;", "gl_PointSize = min(size, 6.0) + len;"); // a flake, never a blot

export function dressVille(town) {
  const group = new THREE.Group();
  group.name = "habillage";
  const R = rng(611);
  const L = { aerial: [], street: [] };
  const geos = [];
  const seg = (list, a, b) => list.push(a[0], a[1], a[2], b[0], b[1], b[2]);

  /* ── the roofs: found by a ray from above on the town's glass (the rows' heights are drawn at random) ── */
  town.updateMatrixWorld(true);
  const targets = town.children.filter((o) => o.isMesh && !o.isLineSegments2 && !o.isInstancedMesh && o.geometry?.attributes?.position);
  const ray = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);
  const roofAt = (x, z) => {
    ray.set(new THREE.Vector3(x, 9000, z), down);
    const hit = ray.intersectObjects(targets, false)[0];
    return hit && hit.point.y > 900 ? hit.point.y : null;
  };

  /* ── the aerials: a mast, a boom pointing at the transmitter, its elements shortening toward the front ── */
  const aerial = (x, y, z) => {
    const h = 150 + R() * 110;
    const top = y + h;
    seg(L.aerial, [x, y, z], [x, top, z]);
    const ca = Math.cos(POINT + (R() - 0.5) * 0.12);
    const sa = Math.sin(POINT + (R() - 0.5) * 0.12);
    const booms = R() < 0.4 ? 2 : 1;
    for (let b = 0; b < booms; b++) {
      const by = top - b * 46;
      const len = (b ? 80 : 120) + R() * 30;
      const back = -len * 0.3;
      seg(L.aerial, [x + sa * back, by, z + ca * back], [x + sa * (len + back), by, z + ca * (len + back)]);
      const n = b ? 4 : 6;
      for (let i = 0; i < n; i++) {
        const u = back + (len * (i + 0.5)) / n;
        const w = (b ? 30 : 46) * (1 - (0.45 * i) / n);
        const cx = x + sa * u;
        const cz = z + ca * u;
        seg(L.aerial, [cx - ca * w, by, cz + sa * w], [cx + ca * w, by, cz - sa * w]);
      }
    }
  };
  for (const [x0, x1, z, step] of ROWS) {
    for (let x = x0 + R() * step; x < x1; x += step * (0.7 + R() * 0.6)) {
      const zz = z + (R() - 0.5) * 160;
      if (x > BLDG.x0 - 150 && x < BLDG.x1 + 150 && zz < BLDG.z1 && zz > BLDG.z0) continue; // never on the siren's roof
      if (behindHead(x, zz)) continue;
      const y = roofAt(x, zz);
      if (y != null) aerial(x, y, zz);
    }
  }

  /* ── the street: the bins put out at the kerb, the bollards along the pavement ── */
  const kerbS = STREET.z0 + STREET.walk; // the siren's side
  const kerbY = STREET.z1 - STREET.walk; // your side
  const bin = (x, z, face) => {
    const w = 58, d = 72, h = 100;
    const z0 = face > 0 ? z - d : z;
    const box = new THREE.BoxGeometry(w, h, d).translate(x, h / 2 + 6, z0 + d / 2);
    geos.push(box);
    // the lid's lip, the handle on the kerb side, the two wheels' axle
    const zl = face > 0 ? z0 - 4 : z0 + d + 4;
    seg(L.street, [x - w / 2, h + 8, z0], [x + w / 2, h + 8, z0]);
    seg(L.street, [x - w / 2, h + 8, z0 + d], [x + w / 2, h + 8, z0 + d]);
    seg(L.street, [x - w / 2, h + 8, z0], [x - w / 2, h + 8, z0 + d]);
    seg(L.street, [x + w / 2, h + 8, z0], [x + w / 2, h + 8, z0 + d]);
    seg(L.street, [x - w / 2 + 6, h - 4, zl], [x + w / 2 - 6, h - 4, zl]);
    seg(L.street, [x - w / 2, 8, z0 + d / 2], [x - w / 2, 0, z0 + d / 2]);
    seg(L.street, [x + w / 2, 8, z0 + d / 2], [x + w / 2, 0, z0 + d / 2]);
  };
  // dawn, a weekday: the bins wait at the kerb in front of the doors (never on your path, nor the parent's)
  const BINS_S = [-380, -310, 1060]; // the siren's side: two beside its entrance, one at the corner
  for (const [x, z, f] of [...BINS_S.map((x) => [x, kerbS - 4, 1]), [-900, kerbY + 4, -1], [-840, kerbY + 4, -1], [3200, kerbY + 4, -1], [3270, kerbY + 4, -1]]) bin(x, z, f);
  const bollard = (x, z) => {
    geos.push(new THREE.CylinderGeometry(6, 7, 90, 12, 1).translate(x, 45, z));
    seg(L.street, [x, 0, z], [x, 92, z]);
  };
  // the bollards along the siren's pavement, between the parked cars (ville.js: cars at x −3 600, −2 400, 1 300, 2 500)
  for (let x = -2000; x <= 900; x += 160) if (BINS_S.every((b) => Math.abs(x - b) > 80)) bollard(x, kerbS - 22);
  for (let x = 3000; x <= 4300; x += 160) bollard(x, kerbS - 22);
  // …and along yours, right of your door (never on your way to it; the school's shot starts beyond them)
  for (let x = 620; x <= 1100; x += 160) bollard(x, kerbY + 14);

  /* ── bake: one shell, two families of lines ── */
  const glassMat = glass(BRAND.ink, { base: 0, rim: 0.16, power: 2.6, edge: 0.18, through: 0.1 });
  const plain = geos.map((g) => {
    const n = g.index ? g.toNonIndexed() : g;
    const o = new THREE.BufferGeometry();
    o.setAttribute("position", n.getAttribute("position"));
    o.setAttribute("normal", n.getAttribute("normal"));
    return o;
  });
  const shell = new THREE.Mesh(mergeGeometries(plain), glassMat);
  shell.frustumCulled = false;
  asShell(shell, 22);
  group.add(shell);
  const lineMats = [];
  for (const [list, width, opacity] of [[L.aerial, 1.8, 0.42], [L.street, 1.8, 0.4]]) {
    if (!list.length) continue;
    const mat = lineMat(BRAND.ink, width, { opacity, fog: true });
    mat.userData.base = opacity;
    const mesh = new LineSegments2(new LineSegmentsGeometry().setPositions(list), mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 23;
    group.add(mesh);
    lineMats.push(mat);
  }

  /* ── the soot: in the street's air, and far behind the head out of the plume ── */
  // (a second swarm far behind the head was tried: specks round the head in the first frame — left out)
  const soot = [
    makeMotes({ count: 520, seed: 61, min: [-3200, 40, STREET.z0 + 20], size: [8400, 1060, STREET.z1 - STREET.z0 - 40], psize: [2.2, 5], color: BRAND.ink, drift: [6, -42, 9] }),
  ];
  for (const sw of soot) {
    const m = sw.points.material;
    m.vertexShader = SOOT_VS(m.vertexShader);
    sw.uniforms.uColor.value.multiplyScalar(0.6);
    sw.points.renderOrder = 24;
    group.add(sw.points);
  }

  return {
    group,
    update({ shell: s = 1, day = 0, murk = 0 } = {}, time = 0, px = 1) {
      const k = clamp01(s);
      group.visible = k > 0.003;
      if (!group.visible) return;
      glassMat.uniforms.uAmount.value = k;
      for (const mat of lineMats) mat.opacity = mat.userData.base * k;
      const ash = k * (1 - clamp01(day)) * (0.7 + 0.5 * clamp01(murk));
      for (const sw of soot) {
        sw.uniforms.uAmount.value = ash;
        sw.update(time, px, 0.25);
      }
    },
  };
}
