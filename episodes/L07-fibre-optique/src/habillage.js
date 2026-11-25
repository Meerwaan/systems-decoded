// DOSSIER L07 — La fibre optique : l'habillage (docs/recette-decorateur.md). La vie des lieux aux rayons X, jamais
// sur le système ni devant lui : encre seulement, verre et traits fins, aucun texte. Deux fonctions :
//   dressTerre() → { group, update(S, time, px) }   ajoutée au groupe de TERRE (voyage.js · buildTerre)
//   dressUsine() → { group, update(S, time, px) }   ajoutée au groupe de l'USINE (fabrique.js · buildFabrique)
// Chaque touche suit un nombre qui existe : la plage et l'usine sont toujours là (le lieu), le palier suit `landing`
// (et s'efface quand `room` entre). L'usine n'a pas de poussière dans l'air : c'est une salle propre, la poussière y est
// la menace (`dust`). Pas de makeDresser ici : ses pièces ne sortaient pas à l'image dans ce plateau (journal) — des
// traits, du verre et des lumières faits ici, avec les mêmes règles (traits ≥ 1,8 px, lumière = un cœur et une traîne).
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { glass, asShell, edgesOf, box, lineMat } from "@kit/build3d.js";
import { LAND, TOWER } from "./plan.js";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const INK = new THREE.Color(BRAND.ink);

/** A dressing: fine ink lines, glass panes and lights, all scaled by one `amount`. */
function dressing(name) {
  const group = new THREE.Group();
  group.name = name;
  const shellMat = glass(BRAND.ink, { base: 0.003, rim: 0.12, power: 2.6, edge: 0.18, through: 0.12 });
  const lineMats = [];
  const glowMats = [];
  const shells = [];
  const api = {
    group,
    /** Fine ink lines from [[a, b], …] (never under 1.8 px). */
    lines(list, width = 1.8, opacity = 0.4) {
      const arr = [];
      for (const [a, b] of list) arr.push(...a, ...b);
      const mat = lineMat(BRAND.ink, width, { opacity });
      lineMats.push([mat, opacity]);
      const obj = new LineSegments2(new LineSegmentsGeometry().setPositions(arr), mat);
      obj.frustumCulled = false;
      obj.renderOrder = 27;
      group.add(obj);
      return api;
    },
    /** A glass box with its outline (a cabin, a lamp's head). */
    pane(w, h, d, at, opacity = 0.42) {
      const geo = box(w, h, d, 1.2).translate(...at);
      const mesh = new THREE.Mesh(geo, shellMat);
      const e = edgesOf(geo, { width: 1.8, opacity });
      lineMats.push([e.material, opacity]);
      group.add(mesh, e);
      shells.push(mesh);
      return api;
    },
    /** A light that has a place, facing the camera (`size`: its radius, cm): a bright core and a long tail (k ≤ 2: it must not bleed). */
    glow(at, size, k = 1) {
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uColor: { value: INK.clone().multiplyScalar(k) }, uAmount: { value: 1 }, uSize: { value: size }, uMinPx: { value: 16 }, uView: { value: new THREE.Vector2(BRAND.W, BRAND.H) } },
        vertexShader: /* glsl */ `
          uniform float uSize, uMinPx; uniform vec2 uView; varying vec2 vQ;
          void main() {
            vQ = position.xy * 2.0;
            vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
            float pxPerCm = projectionMatrix[1][1] * 0.5 * uView.y / max(-mv.z, 1.0);
            mv.xy += position.xy * max(uSize, uMinPx / max(pxPerCm, 1e-4)) * 2.0; // never under 16 px across its heart
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform float uAmount; varying vec2 vQ;
          void main() {
            float r2 = clamp(dot(vQ, vQ), 0.0, 1.0);
            float a = (exp(-r2 * 30.0) + 0.4 * exp(-sqrt(r2) * 5.0)) * (1.0 - r2);
            gl_FragColor = vec4(uColor * a * uAmount, 1.0);
          }`,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      mesh.position.set(...at);
      mesh.frustumCulled = false;
      mesh.renderOrder = 28;
      glowMats.push(mat);
      group.add(mesh);
      return api;
    },
    done() {
      asShell(shells, 26);
      return api;
    },
    set(amount) {
      group.visible = amount > 0.003;
      if (!group.visible) return;
      shellMat.uniforms.uAmount.value = amount;
      for (const [m, o] of lineMats) m.opacity = o * amount;
      for (const m of glowMats) m.uniforms.uAmount.value = amount;
    },
  };
  return api;
}

/* ───────────────────────────── TERRE ───────────────────────────── */

export function dressTerre() {
  const group = new THREE.Group();
  group.name = "habillage-terre";

  /* 1 · LA PLAGE — un poste de secours sur le sable, au-dessus du conduit : on lit « plage » en un tiers de seconde,
   *     et « sous la plage, un conduit foré » a son dessus. Derrière le câble (−z), au-dessus du sol : rien sur lui. */
  const beach = dressing("plage");
  {
    const [x, z] = [520, -420];
    const H = 330; // le plancher de la cabine
    const L = [];
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) L.push([[x + sx * 78, 0, z + sz * 78], [x + sx * 58, H, z + sz * 58]]);
    for (const y of [120, 230]) for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) {
      const k = 78 - (20 * y) / H;
      L.push([[x + a[0] * k, y, z + a[1] * k], [x + b[0] * k, y, z + b[1] * k]]);
    }
    // l'échelle, côté terre (+x), qui descend sur le sable
    for (const s of [-1, 1]) L.push([[x + 60, H, z + s * 22], [x + 190, 0, z + s * 22]]);
    for (let i = 1; i < 6; i++) {
      const u = i / 6;
      L.push([[x + 60 + 130 * u, H * (1 - u), z - 22], [x + 60 + 130 * u, H * (1 - u), z + 22]]);
    }
    // le toit à une pente
    L.push([[x - 82, H + 140, z - 82], [x + 82, H + 118, z - 82]], [[x - 82, H + 140, z + 82], [x + 82, H + 118, z + 82]]);
    beach.lines(L, 1.8, 0.42).pane(130, 110, 130, [x, H + 55, z], 0.45);
  }
  /* 2 · LE FRONT DE MER — trois réverbères sur la promenade, en haut de la plage : une lumière qui a un endroit, la
   *     nuit, l'échelle d'une rue. Derrière la ligne du câble (z < 0), jamais devant la chambre. */
  {
    const L = [];
    for (const z of [-2300, -1400, -500]) {
      const x = LAND.beach + 160;
      L.push([[x, 0, z], [x, 470, z]], [[x, 470, z], [x - 70, 490, z]]);
      beach.pane(34, 9, 18, [x - 78, 486, z], 0.5).glow([x - 78, 476, z], 60, 1.2);
    }
    beach.lines(L, 1.8, 0.36);
  }
  beach.done();
  group.add(beach.group);

  /* 3 · TON PALIER (`landing`) — la minuterie au plafond au-dessus du coffret, et ta porte avec son judas, derrière lui :
   *     on lit « palier » sans légende, et le coffret, petit, a une lumière qui le désigne. */
  const landing = dressing("palier");
  {
    const [bx, , bz] = LAND.building;
    const LC = [bx + 230, LAND.floor + 150, bz + 236]; // le coffret (voyage.js)
    const ceil = LAND.floor * 2 - 6;
    landing.pane(26, 6, 26, [LC[0] - 20, ceil - 3, LC[2] - 60], 0.5).glow([LC[0] - 20, ceil - 14, LC[2] - 60], 45, 1.4);
    const [dx, dz, w, h] = [LC[0] - 170, LC[2] - 110, 92, 212];
    const y0 = LAND.floor;
    const L = [
      [[dx - w / 2, y0, dz], [dx - w / 2, y0 + h, dz]], [[dx - w / 2, y0 + h, dz], [dx + w / 2, y0 + h, dz]], [[dx + w / 2, y0 + h, dz], [dx + w / 2, y0, dz]],
      [[dx + w / 2 - 12, y0 + 98, dz + 2], [dx + w / 2 - 12, y0 + 112, dz + 2]], // la poignée
    ];
    for (let i = 0; i < 16; i++) { // le judas
      const a0 = (i / 16) * Math.PI * 2, a1 = ((i + 1) / 16) * Math.PI * 2;
      L.push([[dx + 2.4 * Math.cos(a0), y0 + 158 + 2.4 * Math.sin(a0), dz + 2], [dx + 2.4 * Math.cos(a1), y0 + 158 + 2.4 * Math.sin(a1), dz + 2]]);
    }
    landing.lines(L, 1.8, 0.5).pane(w - 8, h - 4, 4, [dx, y0 + h / 2 - 2, dz], 0.25);
  }
  landing.done();
  group.add(landing.group);

  return {
    group,
    update(S) {
      beach.set(1);
      landing.set(clamp01(S.landing) * (1 - clamp01(S.room)));
    },
  };
}

/* ───────────────────────────── USINE ───────────────────────────── */

export function dressUsine() {
  /* 4 · LES RAMPES DU PLAFOND — une rangée de lumières haut sur le mur du fond : l'usine a un volume, un fond, une
   *     échelle (la tour monte presque jusqu'à elles). Points de lumière seulement, aucune barre ; aucune derrière la
   *     tour vue de ses poses (az −30 … −34 : le mur du fond derrière elle est vers x ≈ TOWER.x + 1100). */
  const d = dressing("habillage-usine");
  const z = -1900;
  for (const x of [-700, 300, 1300, 2300, 3300, 4300, 8200]) {
    if (Math.abs(x - (TOWER.x + 1100)) < 900) continue;
    d.pane(240, 14, 36, [x, 2160, z], 0.45).glow([x, 2144, z + 20], 150, 1.1);
  }
  d.done();
  return {
    group: d.group,
    update() {
      d.set(1);
    },
  };
}
