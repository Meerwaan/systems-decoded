// DOSSIER 071 — Bouilloire : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by cuisine.js, bouilloire.js and controle.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// ONE place, no bench (docs/standard-064.md: a real place, never a grid in the dark). A real kitchen at the end of a
// winter afternoon (cuisine.js: worktop, metro-tile splashback, the left window and its low sun, the cabinets, the socket,
// you who leave), the kettle SOLID AND PAINTED on its stand (bouilloire.js: body, lid, spout, handle, rocker and light,
// the water gauge, the plate, the water, the boil, the steam), and the mechanism inside (controle.js: the steam conduit
// and its jet, THE DISC, push-rod, lever, contacts, the element, the dry-boil safety, the current, the principle's section).
// The autopsy happens IN the kitchen: the room recedes (`room` 0.3), it never goes black; the X-rays (`see`, `inside`) open
// only to look inside, for a sentence or two, then the kettle is solid again.
// Three colours. signal is the threat: the steam that escapes by the lid (`lost`), the dry plate and the element that
// overheat (`hot`). veille is the system alive: the rocker's light, the steam jet that reaches the disc, the disc and the
// safety when named, the current. ink is the rest — the sun is ink (a warm white), never a fourth colour.
//
// EXACTITUDE (docs/faits/071-contre-verification.md): the spout is OPEN — steam leaves by it too, always (never a sealed
// spout; the conduit takes a part of the steam, not all of it). The disc is out of the water, in the controller at the
// foot of the handle (never « in the stand »). It flips « sous cent degrés » (no other figure); the safety is set « bien
// plus haut » (no figure ever). The scene is a reconstruction: no duration is shown.
//
// THE HEADER (main.js): the clock reads what is in the kettle — « 100 °C » while there is water (boiling, sea level), « > 100 °C »
// in signal from « Zéro » (the dry plate; never a number above 100). The second readout « Eau » is the story's countdown:
// 100 % until « L'eau bout » (scene), down to 0 % on « Zéro ». Neither reads a state number: nothing to do in the acts.
import * as THREE from "three";
import { setMood } from "@kit/blocks.js";
import { DEG, SIZE, STAND, BODY, WATER, LID, SPOUT, HANDLE, ROCKER, GAUGE, CONDUIT, DISC, CONTROLLER, ELEMENT, SAFETY, SECTION, EXPLODE, explodeOf, WINDOW, YOU, WORKTOP, FLOOR } from "./plan.js";
import { buildCuisine } from "./cuisine.js";
import { buildBouilloire } from "./bouilloire.js";
import { buildControle } from "./controle.js";

/** One set. `set` stays in the state for the director's cut(); there is no bench. */
export const SET = { SCENE: 1 };
export { SIZE };

/** Aim at a point (cm, plan.js frame). */
const T = (x, y, z) => ({ tx: x, ty: y, tz: z });

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE), ≤ 8; `air` off until a planche shows the window's contre-jour
 *  gains at 270 px (the steam in the sun is the candidate); `finish` on the solids (the stand, the plate, the disc). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

// The first frame is the hook, « Ta bouilloire s'éteint sans aucun thermomètre » — the lived observation (lot of 12/12):
// low at the worktop, from the handle side, the window behind on the left (contre-jour), the white kettle big under the title,
// the lid SHUT (it is about to switch off on « s'éteint »: an ajar lid would NOT switch off — that is the scene) and the
// steam pouring out of the open spout and the lid's seam, lit from behind by the sun; the water boiling in the
// gauge; the rocker's light veille at the foot of the handle (the system already there, small). PROVISIONAL (candidate A
// on stubs, docs/071-actes.md « Les candidates »): the planche of the four, after the sets and the dressing, chooses it.
// In the first ≈ 3.5 s the title card (hookTitle) holds the top slot down to y ≈ 790: the kettle is framed UNDER it.
export const POSE0 = { tx: -1, ty: 15, tz: 0, d: 95, az: 64, el: -3, fov: 40, shift: -95, side: -70, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.SCENE,
  /* ── the kitchen (cuisine.js) ── */
  room: 1, //     the kitchen's light: 1 the room in its sun … 0.3 a dim backdrop (the autopsy: the place stays, it recedes). Never 0
  sun: 1, //      the low sun through the left window: the window's glow, the patches on the worktop and the splashback (0–1)
  you: 0, //      you, the glass figure, phone at the ear (0 absent … 1 seen)
  leave: 0, //    your walk out of the kitchen: 0 at YOU.from … 1 out by the door (out of frame)
  /* ── the kettle (bouilloire.js) ── */
  see: 0, //      the body's paint turns to glass (X-ray): the cuve, the water, the plate, the bubbles seen (0 painted … 1 glass)
  water: 1, //    the water level: 1 the day's fill (≈ 1 L, y 14.2) … 0 dry (the plate bare). Hidden in the exploded view
  boil: 1, //     the boil: 0 still … 0.3 first bubbles on the plate … 1 a rolling boil (the surface heaves, the kettle trembles)
  steam: 1, //    the steam out in the kitchen, from the spout and from the lid's gap if ajar (0 none … 1 a full plume)
  lost: 0, //     that escaping plume tinted signal (0 white steam … 1 the steam that is lost, the threat: « sort par ton couvercle »)
  lid: 0, //      the lid: 0 shut (clipped: the hook, where it DOES switch off) · 0.12 AJAR (from « couvercle ferme mal », the scene) · 1 wide open (the like)
  rocker: 1, //   the rocker switch: 1 on (pressed, its light veille) … 0 off (popped up, light out) — « clac »
  hot: 0, //      the plate and the element overheating (0 normal … 0.5 the plate dry and hot … 1 orange-red, glowing signal)
  drop: 0, //     the last drop on the dry plate: its life 0 → 1 (a bead that shrinks, hisses, a wisp; 0 / 1: none)
  explode: 0, //  « on l'ouvre »: 0 assembled → 1 apart along the kettle's axis (plan.js EXPLODE: lid, body, floor, controller)
  /* ── the mechanism (controle.js) ── */
  inside: 0, //   the handle's column and the controller's housing turn to glass: the conduit, the disc, the lever, the contacts,
  //              the element, the safety, the wiring seen (0 hidden … 1 seen)
  jet: 0, //      the steam in the conduit: 0 none … 0.5 its head halfway down … 1 it reaches the disc and flows (veille)
  disc: 0, //     THE DISC: 0 domed (at rest) … 1 flipped (it pushes the rod, the lever trips the rocker). The acts snap it (≤ 0.06 s)
  warm: 0, //     the heat in the disc (0 cold … 1 at its flip): on the section, the top layer lengthens and the disc bulges
  trip: 0, //     the dry-boil safety: 0 closed … 1 its bimetal snapped, its contacts apart (« Il lâche »)
  current: 0, //  the current in the wiring, veille dashes (0 none … 1 flowing); seen only with `inside`
  section: 0, //  the principle's maquette: 0 none … 1 the disc in section ×8, grown from the real disc; the kettle fades meanwhile
  litDisc: 0, //  the disc glows veille (« le cœur »; 0–1)
  litSafety: 0, // the safety glows veille (« une deuxième pièce attend », the chute; 0–1)
  /* ── the light ── */
  // what it stands around (fx, fy, fz) and its size fs; mood 0 veille → 1 signal (held frank); gel (multiplies)
  fx: 0, fy: 14, fz: 0, fs: 60, mood: 1, gel: 0,
};

// every pose says its lens (0, a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
/** The poses (complete). Set on STUBS: the sets' journals give better ones (docs/journal/071-*.md). */
export const VIEW = {
  hook: POSE0,
  /* ── the kettle in its kitchen ── */
  // sunlit three-quarter from the window side, a little low: the spout, the lid, the white body turning grey (the like, the loop's partner)
  sunlit: { ...P, ...T(0, 14, 0), d: 96, az: -38, el: 6, fov: 34, shift: 110 },
  // the plunge on « thermomètre »: the body in glass (`see` 1), the water boiling on the bare plate — no probe anywhere
  cuve: { ...P, ...CLOSE, ...T(0, 10, 0), d: 40, az: -24, el: 26, fov: 36, shift: 110 },
  // the handle side, close: the conduit down the handle's column to the controller (`inside` 1), the rocker and its light
  conduit: { ...P, ...T(9.6, 13, 0), d: 46, az: 62, el: 6, fov: 34, shift: 110 },
  // THE DISC in place, very close, at the conduit's end (`inside` 1): the promise's « Clac »
  disc: { ...P, ...CLOSE, ...T(DISC.at[0], DISC.at[1] + 0.4, DISC.at[2]), d: 15, az: 52, el: 18, fov: 32, shift: 110 },
  // the lid, close, from the window side: its gap, the steam pouring out (`lid` 0.12)
  lid: { ...P, ...CLOSE, ...T(-2, 22, 0), d: 70, az: -38, el: 10, fov: 34, shift: 110 },
  // the kitchen wide, low, from the room: you leaving by the right (`leave`), the kettle steaming on the worktop by the window
  room: { ...P, ...T(30, -6, 10), d: 300, az: 22, el: 4, fov: 44, shift: 60 },
  // under the plate, low and close, from the front: the plate, the element, the safety against it (`see` 1, `inside` 1)
  under: { ...P, ...CLOSE, ...T(3, 4.0, 1.5), d: 28, az: 18, el: -8, fov: 34, shift: 110 },
  // the safety, very close (the climax's last frames: its contacts apart)
  safety: { ...P, ...CLOSE, ...T(3.6, 3.8, 3.1), d: 11, az: 14, el: -8, fov: 32, shift: 110 },
  /* ── the autopsy, in the kitchen (room 0.3) ── */
  // the kettle whole, calm, three quarters (« Alors… »)
  whole: { ...P, ...T(0, 13, 0), d: 92, az: -40, el: 10, fov: 34, shift: 110 },
  // the exploded view along its axis (« …on l'ouvre »): sharp, every part reads
  exploded: { ...P, ...T(3, 22, 0), d: 215, az: -34, el: 30, fov: 34, shift: 115 },
  // the heart, exploded: the controller stepped out (+x), the disc on its halo
  heart: { ...P, ...CLOSE, ...T(10.6, 6.1, 0.3), d: 13, az: 38, el: 26, fov: 32, shift: 110 }, // the disc at (10.3, 6.35): EXPLODE.controller on the axis
  // the principle's section, ×8 (`section` 1): front-left, a little above
  section: { ...P, ...T(SECTION.at[0], 13.5, SECTION.at[2]), d: 62, az: -24, el: 4, fov: 32, shift: 110 },
};

/** What a cut to the AUTOPSY sets (no bench: the kitchen recedes around the kettle), whatever came before.
 *  `water`, `lid`, `rocker`, `hot`, `disc`, `warm`, `trip`, `current` are the act's. */
export const BENCHED = {
  room: 0.3, sun: 0.4, you: 0, leave: 0, see: 0, steam: 0, lost: 0, boil: 0, drop: 0, explode: 0, inside: 0, jet: 0, section: 0,
  litDisc: 0, litSafety: 0, mood: 0, gel: 0, fx: 0, fy: 14, fz: 0, fs: 60,
};
/** What a cut to the STORY sets: the kitchen in its sun, the kettle solid and assembled, nothing lit.
 *  `water`, `boil`, `steam`, `lost`, `lid`, `rocker`, `hot`, `jet`, `disc`, `trip`, `current`, `see`, `inside` are the act's. */
export const STAGED = {
  room: 1, sun: 1, explode: 0, section: 0, litDisc: 0, litSafety: 0, mood: 1, gel: 0, fx: 0, fy: 14, fz: 0, fs: 60,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const kitchen = buildCuisine();
  const kettle = buildBouilloire();
  const control = buildControle();
  scene.add(kitchen.group, kettle.group, control.group);
  stage.grade.gel.set(0xff5b2e);

  const KP = { room: 1, sun: 1, you: 0, leave: 0, mood: 0 };
  const BP = { see: 0, water: 1, boil: 0, steam: 0, lost: 0, lid: 0, rocker: 1, hot: 0, drop: 0, explode: 0, section: 0, room: 1, mood: 0, inside: 0 };
  const CP = { inside: 0, jet: 0, disc: 0, warm: 0, trip: 0, current: 0, hot: 0, rocker: 1, explode: 0, section: 0, litDisc: 0, litSafety: 0, room: 1, mood: 0 };

  return {
    kitchen, kettle, control,
    /** Every frame (and several times per frame: it depends on S and `time` only — nothing allocated). */
    apply(S, time) {
      const px = stage.pixelScale();
      KP.room = S.room; KP.sun = S.sun; KP.you = S.you; KP.leave = S.leave; KP.mood = S.mood;
      kitchen.update(KP, time, px);
      BP.see = S.see; BP.water = S.water; BP.boil = S.boil; BP.steam = S.steam; BP.lost = S.lost; BP.lid = S.lid; BP.rocker = S.rocker;
      BP.hot = S.hot; BP.drop = S.drop; BP.explode = S.explode; BP.section = S.section; BP.room = S.room; BP.mood = S.mood; BP.inside = S.inside;
      kettle.update(BP, time, px);
      CP.inside = S.inside; CP.jet = S.jet; CP.disc = S.disc; CP.warm = S.warm; CP.trip = S.trip; CP.current = S.current; CP.hot = S.hot;
      CP.rocker = S.rocker; CP.explode = S.explode; CP.section = S.section; CP.litDisc = S.litDisc; CP.litSafety = S.litSafety;
      CP.room = S.room; CP.mood = S.mood;
      control.update(CP, time, px);
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, S.mood * 0.3);
      stage.lights.rim.color.set(0xffe2c4); stage.lights.rim.intensity = 0.8; // a sun's rim, never a neon (retouche 09/12)
      stage.lights.fill.color.set(0xfff0e0); // warm fill: no lilac on the white flank (chef 09/12)
      scene.fog.density = 0.00002;
    },
  };
}

export { DEG, STAND, BODY, WATER, LID, SPOUT, HANDLE, ROCKER, GAUGE, CONDUIT, DISC, CONTROLLER, ELEMENT, SAFETY, SECTION, EXPLODE, explodeOf, WINDOW, YOU, WORKTOP, FLOOR };
