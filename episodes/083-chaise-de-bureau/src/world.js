// DOSSIER 083 — La chaise de bureau: the world. The contract between the acts:
//   · SET     (plan.js) CHAMBRE: the whole film, autopsy included (the same chair, in place) · RUE: the next file
//   · FIRST   the state on the first frame: the closed list of numbers the acts may move
//   · POSE0   the camera of the first frame, VIEW the poses one act hands to the next, RACCORD (plan.js) the seams of the short cut
//   · apply   what each number does, every frame
import { DEG, SET, SIZE, D0, E0, LEVE0, RACCORD, ouverture, secousse, passe, CHUTE } from "./plan.js";
import { setMood } from "@kit/blocks.js";
import { buildChaise } from "./chaise.js";
import { buildVerin } from "./verin.js";
import { buildPersonne } from "./personne.js";
import { buildChambre } from "./chambre.js";

export { SET, SIZE, DEG, RACCORD, ouverture, secousse, passe, CHUTE };

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }. `dof` on the CLOSE-UPS only (CLOSE). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) };
const P = { shift: 0, side: 0, roll: 0, drift: 0, dof: 0, fov: 34 };
const CLOSE = { dof: LOOK.dof };

/** A pose from two points: where the camera aims, where it stands (cm). */
export function aim([tx, ty, tz], [cx, cy, cz], extra = {}) {
  const x = cx - tx, y = cy - ty, z = cz - tz, d = Math.hypot(x, y, z);
  return { ...P, tx, ty, tz, d, az: Math.atan2(x, z) / DEG, el: Math.asin(y / d) / DEG, ...extra };
}

// The first frame. Chosen on the real sets (23/12): candidate 3, low profile, the whole chair and the whole sitter.
export const POSE0 = { ...P, tx: 0, ty: 78, tz: -16, d: 310, az: -72, el: -7, fov: 50, shift: -250 };

export const FIRST = {
  set: SET.CHAMBRE,
  // THE DESCENT, one number for the seat, the tube, the sitter and the gas that changes sides: 0 the seat high → 1 low. `elan` −0.35 → 1: the body is late on it
  descente: D0, elan: E0, leve: LEVE0, // leve: the hips off the foam
  // THE GAS, one number: the overpressure above the piston. 0 the same on both sides → 1 the top holds you. (How much is on each side follows `descente`.)
  gaz: 1,
  // the column (verin.js) — `coupe` 0 closed → 1 cut open in place · `valve` 0 shut → 1 open · `usure` 0 → 1 a gap at the seal's edge · `rouge` the gas in signal · `fleches` the
  // two thrusts · hi… the part the voice names (one at a time)
  coupe: 0, valve: 0, usure: 0, rouge: 0, fleches: 0, hiPiston: 0, hiTige: 0, hiTube: 0, hiValve: 0, hiJoint: 0,
  // the chair (chaise.js) — `xray` 0 solid → 1 glass: seat, base, sitter, all at once · `eclate` « on l'ouvre » · `manette` 0 let go → 1 pulled
  xray: 0, eclate: 0, manette: 0,
  // the sitter (personne.js) — `personne` 0 nobody → 1 · `debout` 1 standing → 0 seated · `geste` 1 the right hand at the lever
  personne: 1, debout: 0, geste: 0, agrippe: 0, // agrippe: both hands on the edge of the desk, whatever the seat does
  // the place (chambre.js) — `lampe` `ecran` 0–1 · `nuit` 0 the room → 1 the autopsy's pool of light (it changes at 0.5, on a cut) · `trait` a line at the height of the seat for
  // descente = `traitY` · RUE: `phares` the headlights, `cle` the light on the key
  lampe: 1, ecran: 1, nuit: 0, trait: 0, traitY: 0.1, phares: 0, cle: 1,
  // what the lights stand around, `mood` 0 veille → 1 signal, `gel`
  fx: 0, fy: 60, fz: 0, fs: 120, mood: 0, gel: 0,
};

/** The poses one act hands to the next (complete). Set on STUBS by the architect: provisional (docs/journal/083-architecte.md). The seams' poses are in plan.js › RACCORD. */
export const VIEW = {
  // profile, the lens at the height of the desk: the whole body goes down behind its edge
  profil: { ...P, tx: 0, ty: 106, tz: -18, d: 290, az: -98, el: 1, fov: 34, shift: -110 },
  // open: the axis of the column lies across the picture
  eclatee: { ...P, tx: 0, ty: 50, tz: 0, d: 160, az: -38, el: 6, fov: 34, roll: 32, shift: 190 },
  // the tube cut open: the piston · the foot of the rod · the whole tube and its travel
  piston: { ...P, tx: 0, ty: 30, tz: 0, d: 46, az: -46, el: 10, shift: 60, ...CLOSE },
  tige: { ...P, tx: 0, ty: 12, tz: 0, d: 52, az: -30, el: 12, shift: -150, ...CLOSE },
  course: { ...P, tx: 0, ty: 44, tz: 0, d: 190, az: -48, el: -4, fov: 38, shift: 40 },
  // the seal's edge, very close
  joint: { ...P, tx: 1, ty: 29, tz: 0.8, d: 17, az: -20, el: 8, shift: 40, ...CLOSE },
  // THE CLIMAX: back in the lit room, solid, from the floor: only the column is cut open, big; the whole sitter comes down on it
  climax: { ...P, tx: 0, ty: 56, tz: -2, d: 168, az: -52, el: -14, fov: 56, shift: -40 },
  // the whole tube, still: nothing outside
  entier: { ...P, tx: 0, ty: 27, tz: 0, d: 112, az: -34, el: 6, shift: 130 },
  // the whole chair, in the room
  chaise: { ...P, tx: 0, ty: 66, tz: 0, d: 330, az: -52, el: 5, fov: 34, shift: -30 },
  rue: aim([-30, 91, 60], [-40, 104, 138], { fov: 40, shift: -40 }), // on the key; fin.js glides on to the headlights
  fenetre: aim([78, 152, -112], [-30, 168, -40], { fov: 42, shift: -20 }), // over the screen, through the window: the street
};

const QUIET = {
  elan: 0, leve: 0, agrippe: 0, valve: 0, usure: 0, rouge: 0, fleches: 0, hiPiston: 0, hiTige: 0, hiTube: 0, hiValve: 0, hiJoint: 0, eclate: 0, manette: 0, debout: 0, geste: 0, trait: 0, traitY: 0.1, phares: 0, cle: 1, mood: 0, gel: 0, lampe: 1, ecran: 1, fx: 0, fz: 0,
};
/** What a cut to the ROOM sets: everything solid, someone seated. Add `descente`. */
export const STAGED = { ...QUIET, coupe: 0, xray: 0, nuit: 0, personne: 1, gaz: 1, fy: 60, fs: 120 };
/** What a cut to the AUTOPSY sets: the tube open, the rest in glass, on its pool of light, the seat empty. Add `descente`, `personne`, `gaz`. */
export const BENCHED = { ...QUIET, coupe: 1, xray: 1, nuit: 1, personne: 0, gaz: 0, fy: 36, fs: 50 };

export function buildWorld(stage) {
  const { scene } = stage;
  const chaise = buildChaise(), verin = buildVerin(), personne = buildPersonne(), chambre = buildChambre();
  chambre.chambre.add(chaise.group, verin.group, personne.group);
  scene.add(chambre.chambre, chambre.rue, chambre.rig);
  stage.grade.gel.set(0xff5b2e);
  const N = { ...FIRST }; // what every file reads. No allocation in apply.
  return {
    chaise, verin, personne, chambre,
    /** Every frame (and sixteen times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const px = stage.pixelScale();
      for (const k in FIRST) N[k] = S[k] ?? 0;
      chambre.chambre.visible = S.set === SET.CHAMBRE; chambre.rue.visible = S.set === SET.RUE;
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, S.mood * 0.3);
      if (S.set === SET.CHAMBRE) { chaise.update(N, time, px); verin.update(N, time, px); personne.update(N, time, px); }
      chambre.update(N, time, px);
      chambre.light(stage, N, time);
    },
  };
}
