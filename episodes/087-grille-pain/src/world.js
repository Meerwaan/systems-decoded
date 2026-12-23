// DOSSIER 087 — Le grille-pain: the world. The contract between the acts:
//   · SET     (plan.js) CUISINE the whole film, autopsy included (the kitchen steps back) · POELE the next file
//   · FIRST   the state on the first frame: the closed list of numbers the acts may move
//   · POSE0   the camera of the first frame, VIEW the poses one act hands to the next
//   · apply   what each number does, every frame
import { DEG, SET, SIZE, STUCK, FREE, A_AT, B_AT } from "./plan.js";
import { setMood } from "@kit/blocks.js";
import { buildCuisine } from "./cuisine.js";
import { buildGrillePain } from "./grillepain.js";
import { buildTranche } from "./tranche.js";
import { buildSecond } from "./second.js";
import { buildFiches } from "./fiches.js";
import { buildPersonne } from "./personne.js";
import { buildPoele } from "./poele.js";

export { SET, SIZE, DEG, STUCK, FREE, A_AT, B_AT };

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }. `dof` on the CLOSE-UPS only (CLOSE). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) };
const P = { shift: 0, side: 0, roll: 0, drift: 0, dof: 0, fov: 34 };
const CLOSE = { dof: LOOK.dof };

/** A pose from two points: where the camera aims, where it stands (cm). */
export function aim([tx, ty, tz], [cx, cy, cz], extra = {}) {
  const x = cx - tx, y = cy - ty, z = cz - tz, d = Math.hypot(x, y, z);
  return { ...P, tx, ty, tz, d, az: Math.atan2(x, z) / DEG, el: Math.asin(y / d) / DEG, ...extra };
}

// The first frame (four candidates: docs/087-actes.md). Provisional, set on stubs: this is B.
export const POSE0 = { ...P, tx: -8, ty: 26.5, tz: 10, d: 114, az: 75, el: -2, fov: 50 };

export const FIRST = {
  set: SET.CUISINE,
  // the place (cuisine.js) — `room` the kitchen's light (0.4: the autopsy, it steps back) · `sun` the patch, the window, the dust · `tiroir` the cutlery drawer 0 shut → 1 pulled
  room: 1, sun: 1, tiroir: 0,
  // someone (personne.js) — `who` 0 nobody · 1 toward the drawer · 2 shuts it · `geste` 0 → 1 the arm reaches
  // · 3 (act 1 and the loop) beside the toaster, the table knife in hand: `geste` 0 held back → 1 it stops short of the bread (personne.js HOOK)
  who: 3, geste: 0.4,
  // the bread, the smoke (tranche.js) — `slice` 0 none · 1 yours, jammed · 2 yours, out, on the worktop · `thin` the golden one of a normal cycle
  // · `char` golden → black · `tremble` · `strain` it bends under the push · `fumee` it smokes · `nappe` the smoke under the cabinet · `epais` 0 the column of the film → 1 the thick, fast one of the hook (constant within a shot)
  slice: 1, thin: 0, char: 0.8, tremble: 2, strain: 0.5, fumee: 1, nappe: 0.5, epais: 1,
  // THE MECHANISM (grillepain.js) — THREE numbers: `levier` its piece, `chariot` the bread's, 1 down … 0 up · `contact` 1 the blades touch … 0 apart.
  // jammed: chariot STUCK, levier FREE, contact 0 · held: 1, 1, 1 · up: 0, 0, 0. `aimant` the coil fed · `fils` the wires' glow (0.18 dying, 1 heating)
  // `courant` the current seen from the contacts to the wires · `dore` the dorure knob 0 → 1 · `arc` the green arc of time around it, seen or not
  levier: FREE, chariot: STUCK, contact: 0, aimant: 0, fils: 0.18, courant: 0, dore: 0.6, arc: 0,
  // how it is seen — `explode` « on l'ouvre » (cascade: plan.js EXPLODE) · `coupe` 0/1 the front of the shell and the lever's face taken away, solid
  // · `xray` the shell turns to glass (one sentence, no more) · `hi…` the part the voice names is lit
  explode: 0, coupe: 0, xray: 0, hiLevier: 0, hiChariot: 0, hiAimant: 0, hiRessort: 0, hiContacts: 0, hiFils: 0,
  // the other toaster (second.js) — `second` there or not · `fils2` its wires, `courant2` the current in its cord · `plugA` `plugB` 0 in the wall · 0.4 just out · 1 on the worktop (fiches.js)
  second: 0, fils2: 0, courant2: 0, plugA: 0, plugB: 0,
  // the next file (poele.js)
  feu: 0,
  // what the lights stand around, `mood` 0 veille → 1 signal, `gel`
  fx: 0, fy: 10, fz: 0, fs: SIZE, mood: 0, gel: 0,
};

/** The poses one act hands to the next (complete). Set on STUBS by the architect: provisional (docs/journal/087-architecte.md). */
export const VIEW = {
  // into the front slot, from above, the wires on both sides of the slice
  slot: { ...P, ...CLOSE, tx: -1.5, ty: 15, tz: -3, d: 38, az: 28, el: 57, fov: 38, shift: 60 },
  // the toaster near, someone whole, against the window, at the drawer
  room: { ...P, tx: -46, ty: -12, tz: 42, d: 262, az: 84, el: 7, fov: 58, shift: -70 },
  // the cord to the wall
  cord: { ...P, tx: 9, ty: 12, tz: -20, d: 62, az: 38, el: 14, fov: 38, shift: 60 },
  // the smoke under the cabinet, from below
  smoke: { ...P, tx: -2, ty: 38, tz: -4, d: 84, az: 44, el: -13, fov: 46, shift: 20 },
  // « Alors… »: whole, calm, three quarters
  whole: { ...P, tx: 1.5, ty: 10.5, tz: 0, d: 94, az: 50, el: 12, fov: 34, shift: 90 },
  // …and open
  exploded: { ...P, tx: 9, ty: 14, tz: 0, d: 120, az: 56, el: 13, fov: 40, shift: 66 },
  // the mechanism, its shell cut away, assembled: the lever's side, a little above
  meca: { ...P, tx: 10, ty: 7, tz: 0, d: 40, az: 62, el: 16, fov: 34, shift: 150 },
  // one part (exploded): the magnet, the contacts, the dial
  aimant: { ...P, ...CLOSE, tx: 19.2, ty: 14.6, tz: -13.5, d: 28, az: 56, el: 16, fov: 32, shift: 110 },
  contacts: { ...P, ...CLOSE, tx: 19.2, ty: 11.6, tz: 13, d: 28, az: 68, el: 14, fov: 32, shift: 110 },
  // the magnet mounted (coupe 1, explode 0): the only place where the plate can meet it
  aimantMonte: { ...P, tx: 10, ty: 5.6, tz: -3.4, d: 27, az: 88, el: 15, fov: 34, shift: 110 },
  // the spring, exploded · your slice bending · the golden one · yours out, beside
  ressort: { ...P, tx: 16.5, ty: 8, tz: 0, d: 48, az: 52, el: 12, fov: 32, shift: 110 },
  tord: { ...P, tx: -1, ty: 18, tz: 3.7, d: 40, az: 56, el: 16, fov: 34 },
  doree: { ...P, tx: -3, ty: 17, tz: 3.7, d: 38, az: 38, el: 20, fov: 34 },
  posee: { ...P, tx: 26, ty: 5, tz: 8, d: 62, az: 30, el: 28, fov: 34 },
  dial: { ...P, ...CLOSE, tx: 14, ty: 7.2, tz: 3.6, d: 30, az: 60, el: 8, fov: 32, shift: 90 },
  // THE CLIMAX: the two blades, assembled, full frame, the red wires behind them
  climax: { ...P, ...CLOSE, tx: 9.8, ty: 5.2, tz: 3.4, d: 17, az: 58, el: 9, fov: 34, shift: 120 },
  // the other toaster: its plug near, its red wires behind
  plug: { ...P, tx: 58, ty: 13, tz: -13, d: 66, az: 42, el: 19, fov: 40, shift: 90 },
  // both, side by side
  both: { ...P, tx: 33, ty: 7, tz: 2, d: 205, az: 30, el: 15, fov: 36, shift: 60 },
  // your socket alone, the plug beside it (under the duel's panel)
  socket: { ...P, ...CLOSE, tx: 6, ty: 20, tz: -24, d: 62, az: -34, el: 10, fov: 36, shift: -150 },
  stove: { ...P, tx: 0, ty: 62, tz: 0, d: 350, az: 40, el: 8, fov: 34, shift: -60 },
};

const QUIET = {
  tiroir: 0, who: 0, geste: 0, thin: 0, strain: 0, tremble: 0, nappe: 0, epais: 0, courant: 0, dore: 0.6, arc: 0, explode: 0, coupe: 0, xray: 0, aimant: 0,
  hiLevier: 0, hiChariot: 0, hiAimant: 0, hiRessort: 0, hiContacts: 0, hiFils: 0, second: 0, fils2: 0, courant2: 0, plugA: 0, plugB: 0, feu: 0, mood: 0, gel: 0, fx: 0, fy: 10, fz: 0, fs: SIZE,
};
/** Your slice jammed, the time over: the magnet has let go, the lever's piece has taken its play, the blades are apart, the wires die. */
export const JAMMED = { slice: 1, char: 0.8, fumee: 0.8, levier: FREE, chariot: STUCK, contact: 0, fils: 0.18 };
/** The same, just before « Zéro »: everything held down, the current on. */
export const HELD = { slice: 1, char: 0.75, fumee: 0.6, levier: 1, chariot: 1, contact: 1, aimant: 1, fils: 1 };
/** What a cut to the STORY sets: the kitchen in its sun, yours jammed and smoking. */
export const STAGED = { ...QUIET, ...JAMMED, set: SET.CUISINE, room: 1, sun: 1, tremble: 1, strain: 0.5, nappe: 0.5 };
/** What a cut to the AUTOPSY sets: the same kitchen, one step back; the same slice, smoking less. */
export const BENCHED = { ...QUIET, ...JAMMED, set: SET.CUISINE, room: 0.42, sun: 0.6, fumee: 0.45 };

export function buildWorld(stage) {
  const { scene } = stage;
  const cuisine = buildCuisine(), pain = buildGrillePain(), tranche = buildTranche(), second = buildSecond(), fiches = buildFiches(), personne = buildPersonne(), poele = buildPoele();
  scene.add(cuisine.group, pain.group, tranche.group, second.group, fiches.group, personne.group, poele.group);
  stage.grade.gel.set(0xff5b2e);
  const N = { ...FIRST }; // what every file reads. No allocation in apply.
  return {
    cuisine, pain, tranche, second, fiches, personne, poele,
    /** Every frame (and sixteen times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const px = stage.pixelScale(), home = S.set !== SET.POELE;
      for (const k in FIRST) N[k] = S[k] ?? 0;
      cuisine.group.visible = pain.group.visible = tranche.group.visible = fiches.group.visible = home; poele.group.visible = !home;
      if (!home) { N.second = 0; N.who = 0; N.fils = 0; }
      cuisine.update(N, time, px); pain.update(N, time, px); tranche.update(N, time, px); second.update(N, time, px); fiches.update(N, time); personne.update(N, time); poele.update(N, time);
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, S.mood * 0.3);
      stage.lights.rim.color.set(0xffe2c4); stage.lights.rim.intensity = home ? 1.1 : 0.3; // a sun's rim, never a neon
      stage.lights.fill.color.set(0xfff0e0); stage.lights.fill.intensity = home ? 0.45 : 0.1;
      stage.lights.key.intensity = home ? 2.5 : 0.35; // the living room of the stove is dark
      scene.fog.density = 0.00002;
    },
  };
}
