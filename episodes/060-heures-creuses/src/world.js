// DOSSIER 060 — Heures creuses : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by model.js, couloir.js, reseau.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// FOUR SETS. HOME: a dark couloir at noon, the placard open, 016's wall and consumer unit seen like an X-ray (imported
// as it is), the bathroom behind the wall and its water heater on the far wall (couloir.js) — and solid in all that
// glass the only things that matter: the contactor (contacteur jour-nuit), the 2 A breaker, the Linky (model.js).
// BENCH: the same system alone on its pool, the Linky above. MAP: France (L02's map, reseau.js), its homes as points,
// the grid's curve over it; and around the film's board, the rows of other boards. ROOF: the next file's siren.
// ONE system, re-parented between HOME and BENCH: the cut from one to the other matches on the contactor, in place.
// Three colours. signal is the threat: the element's heat (a heat code, not incandescence), the homes heating at noon
// on the map, the curve that reaches the red line, « heures pleines » under marche forcée. veille is the system alive:
// the command current, the coil's pull, the contactor that obeys, the contactors that stay at rest in 2022. ink is the
// rest — the 20 A line's current included.
//
// THE STORY (docs/faits/060-heures-creuses.md; the scene is a scenario, `sources` says so): noon sharp, in winter. The
// Linky's calendar enters a plage of heures creuses: its dry contact closes, the contactor's coil pulls, its two
// contacts close with a clack, the 20 A line feeds the element — « Personne n'y a touché ». Enedis writes that
// calendar, remotely; from December it moves those of 9.3 million homes. Winter 2022: at noon the dry contacts did
// not close any more, 4.3 million contactors stayed at rest, the heating went to the night — 2.4 GW less at 12:30.
// NO CUT POWER, NO HEATER GOING COLD: nothing is switched off, the heating moves (the facts' « à ne pas dire »).
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import { HOME, BENCHAT, SYSTEM, LINKY, TANK, ELEMENT, BOARD, ROWS, MAP, CURVE, SIREN, slotX, SLOT } from "./plan.js";
import { buildSystem } from "./model.js";
import { buildCouloir } from "./couloir.js";
import { buildReseau } from "./reseau.js";

export const SET = { HOME: 0, BENCH: 1, MAP: 2, ROOF: 3 };
/** ≈ the radius of the system on the bench: sizes the bench, its light, its shadows. */
export const SIZE = SYSTEM.size;
/** The story's clock in hours (the header's big readout, and the Linky's dial): 12 = noon sharp. */
export const NOON = 12;

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` the lens on the CLOSE-UPS only (the poses that spread CLOSE) · `air` off (no backlight in this film) ·
 *  `finish` the solids' surface (full screen only). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) };
const CLOSE = { dof: LOOK.dof };

const [HX, HY, HZ] = HOME;
const CY = HY + 4.25; // the contactor's middle
const CZ = HZ + 3.5;

// THE FIRST FRAME is the hook, « Ton tableau électrique fait clac. » : low under the board, in a contre-plongée of
// three quarters from the left, the contactor solid on its pool, its case of glass — its coil already pulling, its
// armature half-way, its two contacts about to slam (they close by 0.15 s, a short flash where they touch); behind it,
// two metres away through the glass wall, the water heater's element going from grey to signal. The top slot stays
// black: the hook title is there until the accroche has been said (no label, no figure, no Linky before).
// PROVISIONAL (candidate a, set on BOUCHONS): the planche of four candidates (docs/060-actes.md) chooses it.
const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };
export const POSE0 = { tx: HX, ty: CY, tz: CZ, d: 68, az: -68, el: -8, fov: 30, shift: -40, side: -150, roll: 0, drift: 0.2, dof: 0 };

export const FIRST = {
  set: SET.HOME,
  /* ── the place (couloir.js) ── */
  shell: 0.55, //   the X-ray of the couloir, the placard, 016's wall and board, the bathroom, the tank (0–1)
  tank: 1, //       the water heater shows (0 gone: its glass, its element, its cover, the end of the 20 A line)
  hot: 0.12, //     the element: 0 grey → 1 signal (a heat code, never an incandescence) — the hook brings it to 1
  convect: 0, //    the water's convection around the element: slow ripples rising (0–1)
  power: 0.08, //   the 20 A line: 0 nothing · 0–1 a thick ink head runs from the contactor to the element · 1 all lit
  scan: 0, //       a light runs over the row's modules, one by one, from slot 8 to the contactor (0 → 1)
  /* ── the system (model.js) ── */
  xray: 0.7, //     the contactor's case turns to glass where it stands: its works show (0 solid → 1 glass)
  shut: 0.35, //    the armature and the two contacts: 0 open (at rest) → 1 closed
  coil: 1, //       the coil is fed: its field, a veille glow (0–1)
  clack: 0, //      the short flash where the contacts touch (a pulse the acts write: 0 → 1 → 0 in ≈ 0.15 s)
  knob: 0, //       the contactor's handle: −1 arrêt · 0 auto (the middle) · 1 marche forcée (no text on it)
  dry: 1, //        the Linky's dry contact (its small relay): 0 open → 1 closed
  cmd: 1, //        the command current, fine and veille: 0 nothing · 0–1 its head runs 2 A → dry contact → coil · 1 steady
  halo: 1, //       the pool of light behind the contactor, at home: veille, its own light (« éclairé sur son halo »)
  explode: 0, //    on the bench: 0 assembled → 1 the chain apart, top to bottom, in ONE vertical frame
  heart: 0, //      on the bench: the coil alone — the rest steps back and dims, the coil rises on a veille halo (0–1)
  plage: 0, //      the Linky's 24 h dial: 0 its 8 cases of heures creuses at night → 1 three of them moved to midday
  downlink: 0, //   a pulse runs down the Linky's supply from the top of the frame (the grid writes the calendar) (0 → 1)
  litDry: 0, litBrk: 0, litContacts: 0, litCoil: 0, litKnob: 0, litLinky: 0, // the part the voice names glows faintly veille
  /* ── the grid (reseau.js) ── */
  france: 0, //     the map of France (0 invisible → 1)
  moved: 0, //      share of the homes whose heures creuses have moved: their points turn veille, in waves (0–1)
  heat: 0, //       share of the homes heating: their points turn signal, from Paris outward with some disorder (0–1)
  wave: 0, //       a ring that crosses the map from Paris (0 → 1: it has covered France)
  curve: 0, //      the grid's curve drawn along its time axis, 11:00 → 14:00 (0 → 1; 12:30 is 0.5), and its red line
  drop: 0, //       the curve's shape: 0 the noon peak at the red line → 1 the peak gone, 2.4 GW lower at 12:30
  rows: 0, //       the rows of other consumer units around the film's one, all at rest (0 → 1)
  siren: 0, //      the next file's siren on its roof (0 → 1)
  cycles: 0, //     its sound: 0 silent · 0 → 1 one cycle (a wave of rings) · → 3 three cycles · 3 → 4 the last rings travel out and die
  /* ── the header (main.js) ── */
  hour: NOON, //    the story's clock in hours (12 = 12:00:00; above 24 it wraps) — the Linky's dial reads it too
  hc: 1, //         the header's « Heures … »: 1 creuses (veille) · 0 pleines (ink)
  archive: 0, //    1: winter 2022 — the header's title reads « Hiver 2022 » (nothing else changes)
  /* ── the light ── */
  // what it stands around (`fx, fy, fz`) and `fs` its size; `mood` 0 veille → 1 signal (held frank: 0 or 1);
  // `gel` a signal light over the whole scene (it multiplies: black stays black); the bench's pool and grid
  fx: HX, fy: CY, fz: CZ, fs: 40, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

/** The poses one act hands to the next (complete: nothing is inherited across a cut). Starting points, set on
 *  BOUCHONS: the builders give better ones in their journals (docs/journal/060-model.md, 060-couloir.md, 060-reseau.md). */
const [TX, TY, TZ] = TANK.at;
const LX = HX + LINKY.home[0];
const LY = HY + LINKY.home[1];
export const VIEW = {
  hook: POSE0,
  /* ── HOME ── */
  // the four candidates of the first frame (docs/060-actes.md): (a) is POSE0
  hookRow: { ...P, tx: HX + 6, ty: CY - 1, tz: CZ, d: 120, az: -58, el: -12, fov: 30, shift: -40, side: -80 }, //  (b) the row from below
  hookMacro: { ...P, ...CLOSE, tx: HX, ty: CY, tz: CZ - 0.5, d: 32, az: -72, el: -9, fov: 30, shift: -30, side: -160 }, // (c) the works, close
  hookPlacard: { ...P, tx: HX + 40, ty: 165, tz: -40, d: 300, az: -48, el: -14, fov: 46, shift: -40, side: 60 }, // (d) the couloir, low
  // the contactor alone in its row, 3/4 from the left: act 1 ends here, act 2's benchCut starts from it
  cjn: { ...P, tx: HX, ty: CY, tz: CZ, d: 60, az: -48, el: 6, fov: 30, shift: 40, side: 0 },
  // the whole board, its row of modules, the contactor at its left end (like: « toute la rangée de modules nommés »)
  board: { ...P, tx: BOARD.at[0] - 2, ty: BOARD.at[1], tz: 4, d: 150, az: -30, el: -14, fov: 30, shift: 60, side: 40 },
  // the Linky beside the board, its screen and its LED, the fine wire that leaves it toward the board
  linky: { ...P, tx: LX + 4, ty: LY + 10, tz: 3, d: 95, az: -30, el: 8, fov: 30, shift: 60, side: 40 },
  // the manette of the contactor, its three positions (no text): the face, 3/4
  knob: { ...P, ...CLOSE, tx: HX, ty: HY + 5.6, tz: HZ + 6.7, d: 24, az: -68, el: 6, fov: 30, shift: 40 },
  // the water heater on the bathroom's far wall, its element and the water around it, through the glass wall
  tank: { ...P, tx: TX, ty: TY + 20, tz: TZ, d: 190, az: -30, el: 2, fov: 30, shift: 60, side: 30 },
  element: { ...P, ...CLOSE, tx: ELEMENT.from[0], ty: ELEMENT.from[1] + 14, tz: ELEMENT.from[2], d: 75, az: -34, el: 6, fov: 30, shift: 40 },
  // the whole chain at home: Linky, board, the 20 A line over the bathroom, the heater (« le petit commande le gros »)
  chain: { ...P, tx: -105, ty: 180, tz: -55, d: 470, az: -40, el: 14, fov: 34, shift: 40, side: 0 },
  // far back in front of the board, through the rows of other boards (act 3: « tous au repos »)
  rows: { ...P, tx: BOARD.at[0] - 9, ty: BOARD.at[1], tz: 4, d: 3800, az: -6, el: 3, fov: 40, shift: 0 },
  /* ── on the bench (the system's origin at BENCHAT: the contactor where it stood in the row) ── */
  whole: { ...P, tx: 2.7, ty: 14, tz: 3, d: 115, az: -40, el: 18, fov: 30, shift: 100, side: 40 },
  // the exploded view in ONE vertical frame, under « Système Décodé »
  exploded: { ...P, tx: 4, ty: 17, tz: 3, d: 118, az: -38, el: 16, fov: 30, shift: -30, side: 20 },
  coil: { ...P, ...CLOSE, tx: 0, ty: 5, tz: 3, d: 34, az: -58, el: 12, fov: 30, shift: 60 },
  contacts: { ...P, ...CLOSE, tx: 0.3, ty: 13, tz: 2.5, d: 30, az: -52, el: 14, fov: 30, shift: 30 },
  dry: { ...P, ...CLOSE, tx: 2.7, ty: 16.9, tz: 6.5, d: 36, az: -30, el: 10, fov: 30, shift: 60 },
  brk: { ...P, ...CLOSE, tx: 9.5, ty: 8.25, tz: 3.5, d: 36, az: -60, el: 12, fov: 30, shift: 60 },
  dial: { ...P, ...CLOSE, tx: LINKY.bench[0], ty: LINKY.bench[1] + LINKY.screen.y, tz: 5.5, d: 34, az: -18, el: 6, fov: 30, shift: 40 },
  /* ── the map ── */
  france: { ...P, tx: -160, ty: 0, tz: 0, d: 75700, az: -8, el: 30, fov: 38, shift: -20, side: 95, drift: 0 },
  // low over the map, the curve standing over France (act 3)
  curve: { ...P, tx: -2300, ty: 2400, tz: CURVE.z, d: 44000, az: -12, el: 9, fov: 34, shift: -20, drift: 0 },
  /* ── the roof ── */
  siren: { ...P, tx: SIREN.at[0], ty: SIREN.at[1] + 300, tz: SIREN.at[2], d: 880, az: -36, el: -6, fov: 32, shift: -120, side: 40 },
};

/** What a cut to the bench sets, whatever came before: the system whole, at rest, nothing flowing, the house gone.
 *  The header's numbers (hour, hc, archive) keep their story values. */
export const BENCHED = {
  shell: 0, tank: 0, hot: 0, convect: 0, power: 0, scan: 0, xray: 0, shut: 0, coil: 0, clack: 0, knob: 0, dry: 0, cmd: 0,
  halo: 0, explode: 0, heart: 0, plage: 0, downlink: 0, litDry: 0, litBrk: 0, litContacts: 0, litCoil: 0, litKnob: 0,
  litLinky: 0, france: 0, moved: 0, heat: 0, wave: 0, curve: 0, drop: 0, rows: 0, siren: 0, cycles: 0,
  mood: 0, gel: 0, pool: 0.2, grid: 0.16, fx: 2.7, fy: 12, fz: 3, fs: SIZE,
};
/** What a cut to HOME sets: the couloir at noon, the system at rest (contacts open, coil off), nothing flowing. */
export const STAGED = {
  shell: 1, tank: 1, hot: 0, convect: 0, power: 0, scan: 0, xray: 0, shut: 0, coil: 0, clack: 0, knob: 0, dry: 0, cmd: 0,
  halo: 0.6, explode: 0, heart: 0, downlink: 0, litDry: 0, litBrk: 0, litContacts: 0, litCoil: 0, litKnob: 0, litLinky: 0,
  france: 0, moved: 0, heat: 0, wave: 0, curve: 0, drop: 0, rows: 0, siren: 0, cycles: 0,
  mood: 1, gel: 0, fx: HX, fy: CY, fz: CZ, fs: 60,
};
/** What a cut to the map sets: France, no home moved nor heating, no curve. */
export const MAPPED = {
  france: 1, moved: 0, heat: 0, wave: 0, curve: 0, drop: 0, rows: 0, siren: 0, cycles: 0,
  mood: 1, gel: 0, fx: 0, fy: 0, fz: 0, fs: MAP.w * 0.6,
};
/** What a cut to the roof sets: the siren, silent. */
export const ROOFED = { siren: 1, cycles: 0, france: 0, rows: 0, mood: 0, gel: 0, fx: SIREN.at[0], fy: SIREN.mast * 0.7, fz: SIREN.at[2], fs: 500 };

export function buildWorld(stage) {
  const { scene } = stage;
  const system = buildSystem();
  const couloir = buildCouloir();
  const reseau = buildReseau();

  const homeSet = new THREE.Group(); // HOME: 016's room at its own origin, the bathroom, the heater, the rows
  const homeMount = new THREE.Group(); // where the system stands in the row
  homeMount.position.set(...HOME);
  reseau.rows.position.set(...ROWS.origin);
  homeSet.add(couloir.group, homeMount, reseau.rows);
  const bench = makeBench(SIZE);
  const benchMount = new THREE.Group();
  benchMount.position.set(...BENCHAT);
  bench.group.add(benchMount);
  scene.add(homeSet, bench.group, reseau.group, reseau.siren);
  stage.grade.gel.set(0xff5b2e);

  // what is handed to the sets, written in place (no allocation in apply)
  const SYS = {
    bench: 0, explode: 0, heart: 0, xray: 0, shut: 0, coil: 0, clack: 0, knob: 0, dry: 0, cmd: 0, halo: 0, plage: 0,
    downlink: 0, hour: NOON, litDry: 0, litBrk: 0, litContacts: 0, litCoil: 0, litKnob: 0, litLinky: 0, power: 0, mood: 0,
  };
  const CO = { shell: 1, tank: 1, hot: 0, convect: 0, power: 0, scan: 0, mood: 0 };
  const RE = { france: 0, moved: 0, heat: 0, wave: 0, curve: 0, drop: 0, rows: 0, siren: 0, cycles: 0 };

  return {
    system, couloir, reseau, bench,
    /** Every frame (and several times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const px = stage.pixelScale();
      const set = S.set;
      const onBench = set === SET.BENCH;
      const atHome = set === SET.HOME;
      homeSet.visible = atHome;
      bench.group.visible = onBench;
      reseau.group.visible = set === SET.MAP;
      reseau.siren.visible = set === SET.ROOF;
      const mount = onBench ? benchMount : homeMount;
      if (system.root.parent !== mount) mount.add(system.root);
      system.root.visible = atHome || onBench;

      for (const k in SYS) SYS[k] = k === "bench" ? (onBench ? 1 : 0) : S[k];
      if (!onBench) SYS.explode = SYS.heart = 0;
      if (onBench) SYS.halo = 0; // the bench has its own pool
      if (atHome || onBench) system.update(SYS, time, px);
      if (atHome) {
        for (const k in CO) CO[k] = S[k];
        couloir.update(CO, time, px);
      }
      for (const k in RE) RE[k] = S[k];
      if (!atHome) RE.rows = 0;
      if (set === SET.MAP || set === SET.ROOF || RE.rows > 0.001) reseau.update(RE, time, px);
      reseau.rows.visible = atHome && S.rows > 0.001;

      if (onBench) bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, onBench ? 0 : S.mood * 0.3);
      const d = stage.pose?.d ?? stage.cam.d;
      scene.fog.density = onBench ? bench.fog(d) : atHome ? 0.25 / Math.max(1500, d * 2.4) : 0.3 / Math.max(MAP.w, d * 2.2);
    },
  };
}

export { HOME, BENCHAT, SYSTEM, LINKY, TANK, ELEMENT, BOARD, ROWS, MAP, CURVE, SIREN, slotX, SLOT };
