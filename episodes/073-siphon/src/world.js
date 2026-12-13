// DOSSIER 073 — Le siphon : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by salle.js and siphon.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// ONE place, no bench (docs/standard-064.md: a real place, never a grid in the dark). A real bathroom on a winter morning
// (salle.js: tiled floor and its slab, the faience back wall, the frosted window in the left wall and its LOW SUN, the
// extra-flat shower tray, its mixer and head, the washbasin, the door and the suitcase), and the system (siphon.js): THE WC,
// solid white porcelain, its S-bend moulded inside; the shower's drain — grille, body, THE U-BEND — and its 40 pipe; the
// basin's bottle trap; the stack in its duct, down to the sewer; the three water seals; the sewer air.
// The autopsy happens IN the bathroom: the room recedes (`room` 0.3), it never goes black; the X-rays open only to look
// inside — the floor and its slab (`under`), the back wall (`wall`), the porcelain (`see`) — then everything is solid again.
// Three colours. signal is the threat: the sewer's glow far down (`sewer`) and its air, the volutes (`gas`). veille is the
// system alive: the water seals when they are named or reform (`litWC`, `litShower`, `litBasin`). ink is the rest — the sun
// is ink (a warm white), never a fourth colour.
//
// EXACTITUDE (docs/faits/073-siphon.md « À ne pas dire », 073-contre-verification.md): a CLASSIC floor-standing pan with an
// S-bend moulded in its ceramic (no valve, no flap anywhere: never draw one). The seal « environ cinq centimètres » (no other
// figure, no standard quoted, never « la norme impose »). No number of days, no volume of water. The sewer air smells, it does
// not kill: no skull, no toxic sign. The scene (back from holidays) is a reconstruction; the sections are reconstructions.
// The shower drain has ONE seal, the U (no bell trap on top of it: two seals in a row would be a plumbing fault).
//
// THE HEADER (main.js): the clock reads the shower's trap in words — « PLEIN » / « SEC » (signal) — and « Garde » the seal in %,
// both read off `level` (100 % at the crest, 0 % at the dip). Nothing to do in the acts: move `level`, the header follows.
import { setMood } from "@kit/blocks.js";
import { DEG, SIZE, FLOOR, ROOM, WALL, WINDOW, SUN, DOOR, BAG, WC, TRAY, SHOWER, levelY, BASIN, STACK, PIPES, SEWER, RULER, EXPLODE, explodeOf, FLUSH } from "./plan.js";
import { buildSalle } from "./salle.js";
import { buildSiphon } from "./siphon.js";
import { dressSalle } from "./habillage.js"; // the decorator: what a bathroom has the morning you leave (roll, towel, shelf, mat, mug)

/** One set. `set` stays in the state for the director's cut(); there is no bench. */
export const SET = { SCENE: 1 };
export { SIZE };

/** Aim at a point (cm, plan.js frame). */
const T = (x, y, z) => ({ tx: x, ty: y, tz: z });

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE), ≤ 8; `air` off until a planche shows the window's contre-jour
 *  gains at 270 px; `finish` on the solids (the chrome of the grille and the mixer, the PVC). */
const ENV_K = 0.6; // the room's panorama as scene.environment (0: off)
const KEY_COL = 0xf6f7fa, KEY_K = 2.5; // retouche 13/12: the studio key, neutral (was 0xfff1e0: the porcelain turned cream)
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

// The first frame is the hook, « Tes toilettes donnent sur l'égout » (docs/073-actes.md « Les candidates »): low at the tiles,
// in contre-jour (the frosted window glowing behind, left), the white pan big under the title card, the flush ALREADY
// running (the water swirls, the S-bend runs full: `flush` 0.2, its foot in X-ray `see` 0.45), and through the floor in
// X-ray (`under` 0.7) the black pipe plunging to the stack and the sewer's signal glow far below. PROVISIONAL (candidate A,
// set on stubs): the planche of the four, after the sets and the dressing, chooses it.
// The title card (hookTitle) holds the top slot down to y ≈ 790 until ≈ 4.1 s: the pan is framed UNDER it.
export const POSE0 = { tx: 0, ty: 26, tz: -28, d: 180, az: -72, el: 6, fov: 40, shift: -120, side: 0, roll: 0, drift: 0, dof: 0 }; // chef 13/12 v3 : candidate C' (cuvette coupée vue basse, S vert, air rouge, 73 % éclairé)

export const FIRST = {
  set: SET.SCENE,
  /* ── the bathroom (salle.js) ── */
  room: 1, //      the room's light: 1 the bathroom in its morning sun … 0.3 a dim backdrop (the autopsy). Never 0
  sun: 1, //       the low sun through the frosted window: the pane's glow, the patches on the floor and the back wall (0–1)
  under: 1, //     the floor, its screed and slab turn to X-ray (0 solid tiles … 1 glass slab, joints as lines): the pipes below seen
  wall: 0, //      the back wall's faience turns to X-ray: the duct, the stack, the branches seen (0 solid … 1 glass)
  door: 0, //      the door in the right wall: 0 shut … 1 open (80°, into the room)
  bag: 0, //       the suitcase in front of the door: 0 absent … 1 standing there
  rain: 0, //      the shower running: the spray from the head onto the tray (salle.js) and the stream down the grille (siphon.js) (0–1)
  /* ── the system (siphon.js) ── */
  flush: 0.1, //   the WC's flush cycle 0 → 1 (plan.js FLUSH): 0 and 1 rest; the acts RAMP it (≈ 3.5 s for a whole cycle)
  see: 0, //       the WC's porcelain turns to glass (X-ray): the S-bend and its water seen (0 painted … 1 glass; the cut face stays solid)
  halfWC: 1, //    the WC in section: its −x half taken away, the cut face solid white, the S-bend's water in it (0 whole … 1 cut)
  level: 1, //     the shower's seal: 1 full (crest) … 0.5 at the dip (the passage opens: plan.js SHOWER.open) … 0 dry
  section: 0, //   the shower's drain and U in section: the +z half taken away (0 whole … 1 cut: the water a solid volume in the U)
  explode: 0, //   « on l'ouvre »: the shower drain apart up its axis (plan.js EXPLODE, explodeOf: grille, nut, body, U, pipe)
  push: 0, //      the sewer air presses on the seal's outlet side: that surface goes down ≈ 1 cm, the other up (0 … 1; back to 0: it holds)
  gas: 0, //      the sewer air coming up the shower's pipe from the stack: signal volutes (0 none … 1 thick)
  gasWC: 1, //    the sewer air on the WC side: up the black drain and the S's outlet leg, stopped dead against the S's water (0 none … 1 thick)
  through: 0, //   how far it gets: 0 stopped at the water … 1 through the U, out of the grille, up into the room (only if level < 0.5)
  vapor: 0, //     the seal evaporating: fine wisps off the U's water surface (0–1)
  sewer: 1, //     the sewer's glow at the far end of the stack, under the floor (signal, the threat; 0–1)
  litWC: 0.8, //     the WC's seal glows veille (0–1)
  litShower: 0, // the shower's seal glows veille (« le cœur : la garde d'eau »; 0–1)
  litBasin: 0, //  the basin's seal glows veille (the chute; 0–1)
  ruler: 0, //     the principle's ruler beside the U's section, dip to crest (0–1); no figure on it
  xray: 0, //      the PVC (U, drain body, pipes, stack) turns to glass: the water inside seen solid, its surfaces (0 solid … 1 glass). Only for the principle
  /* ── the light ── */
  // what it stands around (fx, fy, fz) and its size fs; mood 0 veille → 1 signal (held frank); gel (multiplies)
  fx: 0, fy: 20, fz: -25, fs: 60, mood: 1, gel: 0,
};

// every pose says its lens (0, a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
/** The poses (complete). Set on STUBS: the sets' journals give better ones (docs/journal/073-*.md). */
export const VIEW = {
  hook: POSE0,
  /* ── the WC ── */
  // down along the pipe on « égout »: through the X-ray floor, the pipe plunging under the pan toward the stack and the glow
  plunge: { ...P, ...T(10, -40, -40), d: 190, az: 30, el: 8, fov: 40, shift: 40 },
  // the pan in section, from the window side (halfWC 1): the S-bend full, its flat surface between the room's air and the pipe
  wcHalf: { ...P, ...T(0, 24, -28), d: 165, az: -72, el: 4, fov: 34, shift: 40 },
  // the seal in the S-bend, close (CLOSE): the water's surface, the dip, the weir
  wcTrap: { ...P, ...CLOSE, ...T(0, 22, -28), d: 60, az: -72, el: 6, fov: 34, shift: 60 },
  // the pan whole in the sun, three quarters from the room (« Pas tes toilettes »; the like and the loop's partner)
  wc: { ...P, ...T(0, 40, -28), d: 215, az: -34, el: 10, fov: 34, shift: 0 }, // v3: the whole WC ≈ 80 % of the width
  /* ── the shower ── */
  // the drain on the tray, low and close: the grille, the volutes rising (CLOSE)
  grille: { ...P, ...CLOSE, ...T(155, 6, -23), d: 60, az: -24, el: 14, fov: 36, shift: 60 },
  // the room from inside, facing the door: the suitcase in the foreground, the shower at the back right (« Tu rentres »)
  door: { ...P, tx: 170, ty: 70, tz: 90, d: 240, az: -75, el: 6, fov: 44, shift: 40 },
  /* ── the autopsy ── */
  // the drain whole, three quarters, on the tray's halo (« Alors… »), the room receded
  bonde: { ...P, ...T(155, 5, -23), d: 52, az: 60, el: 14, fov: 36, shift: -40 }, // passe 3: the grille ≈ 60 % of the width, its rim in the sun, the tray and the room behind (a CUT before « on l'ouvre » to exploded: 80° apart)
  // the exploded drain up its axis (« …on l'ouvre »): sharp, every part reads
  exploded: { ...P, ...T(152, 22, -23), d: 146, az: -20, el: 34, fov: 34, shift: -30 },
  // the exploded U on its own, close (« au creux… le cœur »), in section: the seal lit
  heart: { ...P, ...CLOSE, ...T(149, 11, -23), d: 58, az: -16, el: 8, fov: 32, shift: 60 },
  // under the floor (under 1, wall 1): the two pipes joining the stack, the stack plunging to the glow
  stack: { ...P, tx: 50, ty: 0, tz: -75, d: 260, az: -16, el: 20, fov: 42, shift: -40 }, /* état v3 : under 1, wall 1 (écorchés pleins), xray 1 pour voir l'air dans les tuyaux */
  // the U in place, in section (section 1, under 1): the principle, the evaporation, the climax
  section: { ...P, ...T(149, -10, -23), d: 62, az: -14, el: 6, fov: 32, shift: 80 },
  // v3: the principle's X-ray of the U, from under (state: under 1, xray 1, litShower 0.8): the U ≈ 58 % of the width
  sectionX: { ...P, ...T(149, -10, -23), d: 100, az: -14, el: -4, fov: 32, shift: 40 },
  // the same, lower in the frame: the giant figure stands above (y < 790), the U under it (y 800–1160)
  sectionLow: { ...P, ...T(149, -6, -23), d: 72, az: -14, el: 6, fov: 32, shift: -170 },
  // the dip, very close (CLOSE): the surface reaching the dip, the passage opening
  dip: { ...P, ...CLOSE, ...T(145, -10, -23), d: 30, az: -10, el: 4, fov: 32, shift: 80 },
  // the climax: risen with the sewer air from under the floor, through the grille, into the room (contre-jour on the volutes)
  rise: { ...P, ...T(150, 10, -20), d: 120, az: -30, el: 6, fov: 40, shift: 60 },
  // the whole bathroom in X-ray (the chute): the three seals in a row, the stack behind
  house: { ...P, tx: 75, ty: 30, tz: -40, d: 520, az: -10, el: 26, fov: 40, shift: -60 },
  // the climax (v3): from beyond the right wall, the tray in the sun in front, the plume, the WC, the window against the light (room 1, sun 1, rain)
  climax: { ...P, tx: 130, ty: 50, tz: -18, d: 170, az: 95, el: 3, fov: 60, shift: -60 }, // chef v3 p3: closer, the plume ≈ 60 % of the width (its top reaches the HUD: the act may shift)
  climaxWide: { ...P, tx: 56, ty: 25.6, tz: -16.5, d: 250, az: 95.4, el: 1, fov: 70, shift: -90 },
  // …or close on the plume rising from the grille (siphon.js v3)
  climaxUp: { ...P, ...T(148, 42, -20), d: 125, az: 8, el: -4, fov: 44, shift: 120 },
};

/** What a cut to the AUTOPSY sets (no bench: the bathroom recedes around the system), whatever came before.
 *  `level`, `section`, `explode`, `halfWC`, `under`, `wall`, `lit*` are the act's. */
export const BENCHED = {
  room: 0.3, sun: 0.4, door: 0, bag: 0, rain: 0, flush: 0, see: 0, push: 0, gas: 0, gasWC: 0, through: 0, vapor: 0, ruler: 0, xray: 0, sewer: 0.3,
  mood: 0, gel: 0, fx: 155, fy: 4, fz: -23, fs: 60,
};
/** What a cut to the STORY sets: the bathroom in its sun, everything solid and whole, nothing lit.
 *  `level`, `gas`, `through`, `door`, `bag`, `rain`, `flush`, `under`, `see` are the act's. */
export const STAGED = {
  room: 1, sun: 1, wall: 0, halfWC: 0, section: 0, explode: 0, push: 0, vapor: 0, ruler: 0, xray: 0, litWC: 0, litShower: 0, litBasin: 0,
  mood: 1, gel: 0, fx: 60, fy: 20, fz: -25, fs: 60,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const salle = buildSalle();
  const siphon = buildSiphon();
  const dress = dressSalle(); salle.group.add(dress.group); // habillage.js: painted like the room, dimmed with it
  scene.add(salle.group, siphon.group);
  if (ENV_K > 0 && salle.env) { scene.environment = salle.env; scene.environmentIntensity = ENV_K; } // v3: the bathroom's HDR panorama in every reflection
  stage.grade.gel.set(0xff5b2e);

  const RP = { room: 1, sun: 1, under: 0, wall: 0, door: 0, bag: 0, rain: 0, mood: 0, halfWC: 0 };
  const SP = {
    flush: 0, see: 0, halfWC: 0, level: 1, section: 0, explode: 0, push: 0, gas: 0, gasWC: 0, through: 0, vapor: 0, sewer: 0,
    litWC: 0, litShower: 0, litBasin: 0, ruler: 0, xray: 0, rain: 0, under: 0, wall: 0, room: 1, mood: 0,
  };

  return {
    salle, siphon,
    /** Every frame (and several times per frame: it depends on S and `time` only — nothing allocated). */
    apply(S, time) {
      const px = stage.pixelScale();
      RP.room = S.room; RP.sun = S.sun; RP.under = S.under; RP.wall = S.wall; RP.door = S.door; RP.bag = S.bag; RP.rain = S.rain;
      RP.mood = S.mood; RP.halfWC = S.halfWC;
      salle.update(RP, time, px);
      dress.update(RP, time, px);
      SP.flush = S.flush; SP.see = S.see; SP.halfWC = S.halfWC; SP.level = S.level; SP.section = S.section; SP.explode = S.explode;
      SP.push = S.push; SP.gas = S.gas; SP.gasWC = S.gasWC; SP.through = S.through; SP.vapor = S.vapor; SP.sewer = S.sewer;
      SP.litWC = S.litWC; SP.litShower = S.litShower; SP.litBasin = S.litBasin; SP.ruler = S.ruler; SP.xray = S.xray;
      SP.rain = S.rain; SP.under = S.under; SP.wall = S.wall; SP.room = S.room; SP.mood = S.mood;
      siphon.update(SP, time, px);
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, S.mood * 0.3);
      stage.lights.rim.color.set(0xffe2c4); stage.lights.rim.intensity = 0.8; // a sun's rim, never a neon (071)
      stage.lights.fill.color.set(0xfff0e0); //                                   warm fill: no lilac on the white porcelain (071)
      // retouche 13/12 (standard 064): the key is the hero's softbox, a NEUTRAL white (the porcelain white, not cream); no
      // studio fill, a breath of cool sky: the shadows under the pan and in the corners go deep, the room stays in its half-light
      stage.lights.key.color.set(KEY_COL); stage.lights.key.intensity = KEY_K;
      stage.lights.fill.intensity = 0; stage.lights.hemi.intensity = 0.06;
      scene.fog.density = 0.00002;
    },
  };
}

export { DEG, FLOOR, ROOM, WALL, WINDOW, SUN, DOOR, BAG, WC, TRAY, SHOWER, levelY, BASIN, STACK, PIPES, SEWER, RULER, EXPLODE, explodeOf, FLUSH };
