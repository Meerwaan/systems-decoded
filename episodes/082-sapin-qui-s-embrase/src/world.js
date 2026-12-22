// DOSSIER 082 — Le sapin qui s'embrase: the world. The contract between the acts:
//   · SET     (plan.js) SALON yours · VOISIN his · LABO the test · COULOIR · COUPE the tree opens, on its pool of light · AIGUILLE · CHAISE
//   · FIRST   the state on the first frame: the closed list of numbers the acts may move
//   · POSE0   the camera of the first frame, VIEW the poses one act hands to the next
//   · apply   what each number does, every frame
import { DEG, SET, SIZE, LAB, HALL } from "./plan.js";
import { setMood } from "@kit/blocks.js";
import { buildSalon } from "./salon.js";
import { buildSapin } from "./sapin.js";
import { buildFeu } from "./feu.js";
import { buildCoupe } from "./coupe.js";
import { buildChaise } from "./chaise.js";

export { SET, SIZE, DEG, LAB, HALL };

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }. `dof` on the CLOSE-UPS only (CLOSE). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) };
const P = { shift: 0, side: 0, roll: 0, drift: 0, dof: 0, fov: 34 };
const CLOSE = { dof: LOOK.dof };

/** A pose from two points: where the camera aims, where it stands (cm). */
export function aim([tx, ty, tz], [cx, cy, cz], extra = {}) {
  const x = cx - tx, y = cy - ty, z = cz - tz, d = Math.hypot(x, y, z);
  return { ...P, tx, ty, tz, d, az: Math.atan2(x, z) / DEG, el: Math.asin(y / d) / DEG, ...extra };
}

// The first frame (candidates: docs/082-actes.md): on the parquet, the tree towering, the fire in its lower third. Chosen 21/12: D4, .cache/planches/082/chef/image1.jpg.
export const POSE0 = { ...P, tx: 0, ty: 90, tz: 0, d: 260, az: -20, el: -16, fov: 58, shift: -150 };

export const FIRST = {
  set: SET.SALON,
  // the place (salon.js) — `lamp` the standard lamp and the room's light · `bench` the autopsy: the room steps back behind a pool of
  // light · `days` days and nights at the window (0 → 1 = three of them; whole numbers are night) · `contour` the test bay dark, a glow
  // behind each tree: two silhouettes · `door` the living room's door 0 open → 1 shut · `leave` they walk out · `out` the dry tree outside
  lamp: 0.6, bench: 0, days: 0, contour: 0, door: 0, leave: 0, out: 0,
  // the trees (sapin.js) — `dry` YOUR tree: 0 green → 1 brown (his is always green) · `deco` garland, balls, star there or not ·
  // `lights` the garland lit 0–1 · `hang` its lowest turn has failed: dark, hanging · `gifts` the presents there or not · `shed` needles on
  // the floor · `xray` the needles turn to glass, the trunk is seen, and the water in it
  dry: 0.25, deco: 1, lights: 1, hang: 1, gifts: 1, shed: 0.5, xray: 0,
  // the fire (feu.js) — `burn` your tree: 0 → 0.15 low branches → 1 the star · `lick` the little flame on the watered one ·
  // `steam` the vapour its needles give (LABO, VOISIN), or the full needle's (AIGUILLE)
  burn: 0.25, lick: 0, steam: 0,
  // the water — `water` the level in the foot (the cut is under it above ≈ 0.25) · `sap` how far it has climbed: 0 the cut → 1 the top of
  // what is seen (COUPE: the opened trunk 0.6, the bough 0.8, the needle 1)
  water: 0.12, sap: 0,
  // the autopsy (coupe.js) — `explode` « on l'ouvre » · `section` the foot and the trunk's end cut away, in place · `hiSap hiBough
  // hiNeedle hiCut` the part the voice names · `clog` the cut shuts, from its rim to its centre · `mark` the line on the cut
  explode: 0, section: 0, hiSap: 0, hiBough: 0, hiNeedle: 0, hiCut: 0, clog: 0, mark: 0,
  // the needles (coupe.js, AIGUILLE) — `test` 0 the principle: two needles in section · 1 the test: two whole needles · `heat` the heat
  // comes · `ember` the dry one empties and reddens · `bend` both are bent · `snap` the dry one breaks
  test: 0, heat: 0, ember: 0, bend: 0, snap: 0,
  // the next file (chaise.js)
  tube: 0, spin: -0.5,
  // what the lights stand around, `mood` 0 veille → 1 signal, `gel`
  fx: 0, fy: 80, fz: 0, fs: 200, mood: 0, gel: 0,
};

/** The poses one act hands to the next (complete). Set on STUBS by the architect: provisional (docs/journal/082-architecte.md). */
export const VIEW = {
  // the same frame in the two rooms
  low: { ...POSE0 },
  // the foot between the presents, on the floor
  foot: aim([0, 24, 0], [-40, 15, 170], { fov: 34, shift: 40, ...CLOSE }),
  // the two trees of the test, their silhouettes, then the test itself: low, in front
  pair: aim([0, 92, 0], [0, 40, 680], { fov: 42, shift: 100 }),
  // where the garland failed, the fire above it
  garland: { ...P, tx: -32, ty: 54, tz: 36, d: 105, az: -48, el: -8, fov: 34, shift: 130 },
  // the corridor, at a man's height: the living room's door on the left, the night at the end
  hall: { ...P, tx: -26, ty: 84, tz: -110, d: 268, az: 18.5, el: 6, fov: 62, shift: 60 },
  // through the needles, the trunk
  trunk: aim([0, 62, 0], [-70, 58, 250], { fov: 34, shift: 0 }),
  // « Alors… »: the whole tree on its pool of light…
  show: aim([0, 98, 0], [-168, 62, 492], { fov: 28, shift: 40 }),
  // …and open: the foot, the cut, the wood, the bough, the needle
  exploded: { ...P, tx: 9.5, ty: 36, tz: 4, d: 250, az: -20, el: 8, shift: 170 },
  wood: aim([0, 53, 2], [-34, 50, 96], { ...CLOSE, shift: 70 }),
  bough: aim([21, 50, 14], [-4, 62, 112], { ...CLOSE, shift: 110 }),
  needle: aim([33, 36, 20], [8, 46, 112], { ...CLOSE, shift: 90 }),
  cut: aim([0, 28.5, 6], [-20, 52, 64], { ...CLOSE, shift: 80 }),
  // the foot cut away, very big: the water, the trunk's end in it
  soak: aim([0, 15, 0], [-20, 30, 84], { fov: 34, shift: 20, ...CLOSE }),
  // two giant needles before the same heat; and side by side, bent, broken
  needles: { ...P, tx: 0, ty: 0, tz: 0, d: 142, az: -20, el: 9, fov: 34, shift: 60 },
  // the watered tree of the test, its low branches, the little flame
  lick: aim([LAB.vert[0] - 18, 62, 34], [LAB.vert[0] - 66, 50, 152], { fov: 34, shift: 40, ...CLOSE }),
  chair: { ...P, tx: 0, ty: 56, tz: 0, d: 330, az: -34, el: 8, fov: 30, shift: -150 },
};

const QUIET = {
  bench: 0, days: 0, contour: 0, door: 0, leave: 0, out: 0, hang: 0, xray: 0, burn: 0, lick: 0, steam: 0, sap: 0,
  explode: 0, section: 0, hiSap: 0, hiBough: 0, hiNeedle: 0, hiCut: 0, clog: 0, mark: 0, test: 0, heat: 0, ember: 0, bend: 0, snap: 0, tube: 0, spin: -0.5, mood: 0, gel: 0,
};
/** What a cut to a ROOM sets (SALON, VOISIN): the evening, the tree dressed and lit, nothing burning. */
export const STAGED = { ...QUIET, lamp: 0.7, deco: 1, lights: 1, gifts: 1, dry: 0.25, shed: 0.5, water: 0.12, fx: 0, fy: 80, fz: 0, fs: 200 };
/** What a cut to the AUTOPSY sets: the watered tree, whole, on its pool of light, its foot in view. */
export const BENCHED = { ...QUIET, lamp: 1, bench: 1, deco: 1, lights: 1, gifts: 0, dry: 0, shed: 0, water: 0.9, fx: 0, fy: 60, fz: 0, fs: 120 };
/** What a cut to the TEST sets: two trees, garlands off, no presents, a sober light. */
export const TESTED = { ...QUIET, lamp: 1, deco: 1, lights: 0, gifts: 0, dry: 0.85, shed: 0.6, water: 0.9, fx: 0, fy: 90, fz: 0, fs: 300 };

export function buildWorld(stage) {
  const { scene } = stage;
  const salon = buildSalon(), sapin = buildSapin(), feu = buildFeu(), coupe = buildCoupe(), chaise = buildChaise();
  scene.add(salon.salon, salon.voisin, salon.labo, salon.couloir, salon.rig, sapin.sec, sapin.vert, feu.sec, feu.vert, coupe.arbre, coupe.aiguilles, chaise.group, ...feu.lights);
  stage.grade.gel.set(0xff5b2e);
  const N = { ...FIRST }; // what every file reads. No allocation in apply.
  const place = (o, [x, y, z]) => o.position.set(x, y, z), ZERO = [0, 0, 0];

  return {
    salon, sapin, feu, coupe, chaise,
    /** Every frame (and sixteen times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const px = stage.pixelScale(), s = S.set;
      for (const k in FIRST) N[k] = S[k] ?? 0;
      salon.salon.visible = s === SET.SALON || s === SET.COUPE;
      salon.voisin.visible = s === SET.VOISIN; salon.labo.visible = s === SET.LABO; salon.couloir.visible = s === SET.COULOIR;
      sapin.sec.visible = s === SET.SALON || s === SET.LABO || (s === SET.COULOIR && S.out > 0.5);
      sapin.vert.visible = s === SET.VOISIN || s === SET.LABO || s === SET.COUPE;
      feu.sec.visible = sapin.sec.visible && s !== SET.COULOIR; feu.vert.visible = s === SET.VOISIN || s === SET.LABO;
      coupe.arbre.visible = s === SET.COUPE; coupe.aiguilles.visible = s === SET.AIGUILLE; chaise.group.visible = s === SET.CHAISE;
      place(sapin.sec, s === SET.LABO ? LAB.sec : s === SET.COULOIR ? HALL.tree : ZERO); place(sapin.vert, s === SET.LABO ? LAB.vert : ZERO);
      feu.sec.position.copy(sapin.sec.position); feu.vert.position.copy(sapin.vert.position);
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, S.mood * 0.3);
      salon.update(N, time, px); sapin.update(N, time, px); feu.update(N, time, px); coupe.update(N, time, px); chaise.update(N, time, px);
      salon.light(stage, N, time); // the place's lamps…
      feu.light(N, time); //          …and the fire's
    },
  };
}
