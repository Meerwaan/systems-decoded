// DOSSIER 074 — La vitre anti-pincement : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by habitacle.js, portiere.js, levevitre.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// ONE place, no bench (docs/standard-064.md: a real place, never a grid in the dark). A real car on an evening street, the
// sun low ahead-right, seen from INSIDE: the sun stands behind the glass (habitacle.js: the cabin — seats, carpet, dashboard,
// headliner, the plain doors — the street outside, the sun, and the people: your hand, your child, the parent at the wheel).
// THE HERO is the right door, painted and whole (portiere.js: skin, door card, armrest, THE SWITCH, handle, frame and seals),
// and its window regulator (levevitre.js: THE GLASS, rails, carriages, cable, drum, worm, motor, and the door ECU — the heart).
// The autopsy happens IN the car: the cabin recedes (`cabin` 0.35) and opens on the camera's side (`strip`), it never goes
// black. The door opens the way a mechanic opens it: its card comes off (`explode`, then `card` 0) — the regulator is then
// seen SOLID through the inner panel's holes. The X-rays (`xray`) only to see the motor through a closed card, briefly.
// Three colours. signal is the threat: your finger and your child's wrist when the glass reaches them (`pinch`, `wrist`), the
// current past its limit on the gauge. veille is the system alive: the motor (`litMotor`), the ECU (`litECU`), its listening
// (`listen`), the switch (`litSwitch`, `lit2`). ink is the rest — the sun is a warm white, never a fourth colour.
//
// EXACTITUDE (docs/faits/074-vitre-electrique.md « À ne pas dire », 074-contre-verification.md): NO sensor on the glass, no
// « capteur de couple » drawn or named; the ECU reads the motor's current (and its speed). No reversal distance shown (no
// « recule de X cm » figure), no time in ms, no reset procedure. The law does NOT impose the reversal: the chute shows the
// two PASSENGER doors (never the driver's window: R21 5.8.2.9). The scene (child kneeling, arm out) is a reconstruction
// (NHTSA 2004, no dated case). Regulator parts: AN7559 fig. 2, EP1271739; their shapes and sizes: the image reconstitutes.
//
// THE HEADER (main.js): « Écart » the gap in cm (`gap`, the story's clock, moved by the acts: 0 on the voice's « Zéro »);
// « Force » 0 … 100 N read off `amps` and `ref` (plan.js forceOf). Nothing else to do in the acts.
import * as THREE from "three";
import { setMood } from "@kit/blocks.js";
import {
  DEG, SIZE, CAR, CABIN, SLOT, DOOR, CARD, SWITCH, GLASS, topY, glassAt, glassX, SEAL, REG, GAUGE, KG, ROD, EXPLODE, explodeOf,
  HAND, KID, WRIST_LOW, PINCH_LOW, DRIVER, STREET, SUN, FORCE, forceOf,
} from "./plan.js";
import { buildHabitacle } from "./habitacle.js";
import { buildPortiere } from "./portiere.js";
import { buildLeveVitre } from "./levevitre.js";

/** One set. `set` stays in the state for the director's cut(); there is no bench. */
export const SET = { SCENE: 1 };
export { SIZE };

/** Aim at a point (cm, plan.js frame). */
const T = (x, y, z) => ({ tx: x, ty: y, tz: z });
/** A point of the hero door (u along it, y, x) in the world, for a slot (0 front, 1 rear). */
const D_ = (slot, u, y, x) => T(x, y, SLOT[slot] + u);

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE), ≤ 8; `air` off until a planche shows the contre-jour gains at
 *  270 px; `finish` on the solids (the chrome of the handle, the motor's can, the rails). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

// The first frame is the hook, « Ton doigt est coincé » (docs/074-actes.md « Les candidates », candidate A): low inside the
// front right door, close, looking up at the window's top against the sun; your index hooked over the glass, the glass
// ALREADY rising into it (`glass` 0.86 → the finger at ≈ 0.9 on « coincé »). Candidate B adds the motor (X-ray foot). PROVISIONAL (set on stubs): the planche of the four, after the sets and the dressing, chooses.
// The title card (hookTitle) holds the top slot down to y ≈ 790 until ≈ 4.5 s: the finger is framed UNDER it.
export const POSE0 = { ...T(76, 126, -58), d: 45, az: -30, el: -6, fov: 50, shift: -80, side: 0, roll: 0, drift: 0, dof: 0 }; // candidate A « contre-jour POV » (chef, 13/12 : 72 % éclairé)

export const FIRST = {
  set: SET.SCENE,
  /* ── the cabin, the street, the people (habitacle.js) ── */
  cabin: 1, //     the cabin's light: 1 in its evening sun … 0.35 a dim backdrop (the autopsy). Never 0
  sun: 1, //       the low sun: its disc and glare behind the right windows, its warm patches on the seats and the carpet (0–1)
  strip: 0, //     what stands between an outside camera and the right doors goes: roof, left doors, front seats (0 whole … 1 gone)
  kid: 0, //       your child on the rear bench, right seat (0 absent … 1 there)
  kneel: 0, //     0 sitting … 1 kneeling, facing the door, a knee on the armrest's switch
  arm: 0, //       the child's right arm: 0 in … 1 out through the window, the wrist against the top seal (plan.js KID.wrist)
  wrist: 0, //     the wrist turns signal (the threat; 0–1)
  driver: 0, //    the parent at the wheel, seen in the rear-view mirror (0–1)
  hand: 1, //      your right hand at the hero door (0 hidden … 1 there)
  handAt: 0, //    0 its index hooked over the glass's top edge (the hook) … 1 its index on the switch. Cuts only
  pinch: 0.3, //   your finger squeezed between the glass and the seal: it bends, it turns signal (0–1)
  glass2: 1, //    the plain door's glass (the opening the hero is not in): 0 down … 1 shut
  lit2: 0, //      the plain door's switch held: it glows veille (0–1)
  /* ── the hero door (portiere.js) ── */
  slot: 0, //      where the hero door stands: 0 the front right opening (yours) … 1 the rear right (your child's). Cuts only
  card: 1, //      the door card: 1 on the door … 0 taken off (gone: the regulator seen in the bare door)
  xray: 0, //      the door below the belt (card, inner panel, skin) turns to X-ray glass: the regulator seen inside (0 solid … 1 glass)
  press: 0.5, //   the switch: 0 rest · 0.5 held at its first notch · 1 its second notch (« d'un coup »)
  litSwitch: 0, // the switch glows veille (the chute's « bouton »; 0–1)
  frost: 0, //     frost on the top seal (the « repos »: what the ECU learns; 0–1)
  /* ── the regulator (levevitre.js) ── */
  glass: 0.86, //  the glass: 0 down (top edge 3 cm under the belt) … 1 shut (plan.js topY); the cable, drum and rotor follow it
  rpm: 0.8, //     the motor's speed as it looks (blur of the rotor, the worm): −1 down full … 0 stopped … 1 up full
  amps: 0.45, //   the motor's current on the gauge: the reference ≈ `ref`, 1 = the limit line (100 N), up to 1.15
  ref: 0.45, //    the green reference line on the gauge, what the ECU has learnt (0–1)
  gauge: 0, //     the current gauge beside the motor's lead (0 hidden … 1 shown)
  litMotor: 0.8, // the motor glows veille (0–1)
  litECU: 0, //    the ECU glows veille; 1.6 a flash (the reversal) (0–1.6)
  listen: 0, //    veille pulses running along the lead, motor → ECU (« il écoute le moteur »; 0–1)
  explode: 0, //   « on l'ouvre »: the door apart on its assembly axis, into the cabin (plan.js EXPLODE, explodeOf)
  kg: 0, //        the 10 kg kettlebell hanging from the glass's top edge (the principle; 0–1)
  rod: 0, //       the test rod across the window's gap (the comment; 0–1)
  /* ── the story's clock (main.js header) ── */
  gap: 1.2, //     « Écart »: cm between the glass's edge and what it is about to pinch; 0 on « Zéro »
  /* ── the light ── */
  // what it stands around (fx, fy, fz) and its size fs; mood 0 veille → 1 signal (held frank); gel (multiplies)
  fx: 74, fy: 120, fz: -60, fs: 50, mood: 1, gel: 0,
};

// every pose says its lens (0, a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { fov: 36, side: 0, roll: 0, drift: 0.3, dof: 0 };
/** The poses (complete). Set on STUBS: the sets' journals give better ones (docs/journal/074-*.md). */
export const VIEW = {
  hook: POSE0,
  /* ── your door (slot 0) ── */
  // the glass's top edge and your finger, close (CLOSE), the sun behind (« coincé » … « ne sent pas ton doigt »)
  pinch: { ...P, ...CLOSE, ...D_(0, 41, 130, 75), d: 46, az: -118, el: -10, fov: 38, shift: 40 },
  // down the glass to the motor in the X-ray door (« Son moteur t'a senti »)
  motorIn: { ...P, ...D_(0, 52, 66, 74), d: 95, az: -108, el: 8, fov: 38, shift: 40 },
  // the switch on the armrest, three quarters, your index on it (« celui du bouton »; CLOSE)
  switch: { ...P, ...CLOSE, ...T(62, 72, -66), d: 26, az: -135, el: 32, fov: 36, shift: 30 },
  /* ── your child's door (slot 1) ── */
  // the rear bench and the door from the front-inside: the child kneeling, the arm out, the window, the sun (« Derrière… »)
  kid: { ...P, ...T(60, 112, 52), d: 70, az: -60, el: 2, fov: 60, shift: 0 },
  // the wrist on the glass line, close (« …vers son poignet », « c'est un poignet »): the glass's edge coming up (CLOSE).
  // Retouche passe 3: from INSIDE, into the low sun (it was from outside, the sun at our back: a salmon arm lit full face);
  // low in the frame (shift −260): the giant « 0 centimètre » of act 3 stands above it
  wrist: { ...P, ...CLOSE, ...T(79, 122, 54), d: 55, az: -22, el: 4, fov: 50, shift: -260 },
  // the whole door, square-ish, from inside (the scene's X-ray on « poignet », act 3's « la glace touche »)
  door: { ...P, ...D_(1, 48, 86, 74), d: 200, az: -100, el: 4, fov: 40, shift: 0 },
  /* ── the autopsy (slot 1, cabin receded, strip 1) ── */
  // the door whole, its card on, three quarters from the front of the cabin (« Alors… »)
  whole: { ...P, ...T(70, 80, 52), d: 205, az: -132, el: 15, fov: 36, shift: 0 }, // passe 3: 6° nearer `exploded`, the ECU stays in the frame on the way
  // « …on l'ouvre » (passe 3/3): acte2 CUTS in on it a few frames before « ouvre » (the card already off: no slab crossing
  // the frame), the drive whole, tight, three quarters, the bare door behind it (CLOSE: soft); then the cascade on the
  // motor's axis (levevitre.js XP) spreads drum | wheel | worm + can | cap across the frame while the camera turns 6°…
  // passe 4 (13/12): a dedicated close three-quarter on the drive alone (drum + cable, wheel, worm, can, cap and its Hall
  // pickup), the ECU faded out (levevitre.js), the bare door dark and soft behind, one warm rim (apply: `xL`)
  exploded: { ...P, ...CLOSE, ...T(57.5, 72, 40), d: 77, az: -130, el: -15, fov: 36, shift: 150, drift: 0 },
  // …to here, slowly (a push of 8 cm and 4°): the drive apart on ≥ 70 % of the width, y ≈ 630–950 (above the captions)
  explodedClose: { ...P, ...CLOSE, ...T(57.5, 72, 40), d: 72, az: -134, el: -14, fov: 36, shift: 150, drift: 0 },
  // the motor and its worm, close (« un moteur et sa vis sans fin »; CLOSE)
  motor: { ...P, ...CLOSE, ...D_(1, 54, 61, 74), d: 52, az: -124, el: 14, fov: 34, shift: 40 },
  // the cable up the rails to the glass (« enroulent un câble, qui hisse la glace »)
  cable: { ...P, ...T(79, 70, 46), d: 95, az: -114, el: 4, fov: 38, shift: 0 },
  // the ECU, close, its cover off (« Le cœur… le calculateur »; CLOSE)
  ecu: { ...P, ...CLOSE, ...D_(1, 62, 74, 71), d: 42, az: -128, el: 16, fov: 34, shift: 40 },
  // the principle: the open door (card off), the glass rising with the kettlebell, the gauge beside the motor
  principle: { ...P, ...D_(1, 52, 71, 72), d: 175, az: -112, el: 6, fov: 38, shift: 0 }, // retouche 13/12: ty 92 → 71, the drive above the captions
  // the same, lower in the frame: a giant figure stands above (y < 790), the glass and the gauge under it (y 800–1160)
  principleLow: { ...P, ...D_(1, 52, 78, 70), d: 230, az: -112, el: 30, fov: 38, shift: -70 }, // passe 3: from above, the bell (y 800–1150) and the gauge under the figure, the drive above the captions (y < 1248)
  // the gauge and the motor, close (« donc plus il tire de courant »; CLOSE)
  gaugeClose: { ...P, ...CLOSE, ...D_(1, 62, 68, 71), d: 50, az: -118, el: 10, fov: 34, shift: 40 },
  // THE CLIMAX (retouche passe 3, 13/12): the child's wrist between the glass's edge and the seal, CLOSE, against the low
  // sun; its forearm rises from the frame's foot, its back out of frame (« Il passe la limite » … « redescend »)
  // passe 4: the hand of the first frame (POSE0's hand, hooked) at the rear door, the same contre-jour as 0.04, closer: the
  // fingers squeezed between the glass's edge and the seal on ≥ 60 % of the width (POSE0 moved to slot 1: z + 104)
  climax: { ...P, ...CLOSE, ...T(76, 127, 46), d: 45, az: -30, el: -6, fov: 33, shift: -150 },
  // the climax IN THE SUN (habitacle passe 3, planche .cache/planches/074/habitacle3/): from behind the bench (state `strip` 1
  // WITH the kid there: roof, left side and the bench's back go), over the child's shoulder: its arm out, the glass's edge
  // (a clear line) at its wrist, the low sun beside its hand, the door open below (card 0: rails, motor, THE ECU's flash)
  climaxSun: { ...P, ...T(72, 96, 54), d: 95, az: -44, el: 10, fov: 64, shift: 90 },
  /* ── the chute and the end ── */
  // the two passenger doors side by side, from inside (the hero rear, the plain door front)
  pair: { ...P, ...T(74, 92, -10), d: 320, az: -116, el: 6, fov: 40, shift: -40 }, // retouche brouillon (rb/fin-2 Pa): both doors, three quarters, in the sun
  // the rear switch, close, the index on it (« Tenu, tu lâches »; CLOSE)
  switchR: { ...P, ...CLOSE, ...T(62, 72, 38), d: 26, az: -135, el: 32, fov: 36, shift: 30 },
  // the rear bench from the front, the windows down, the child sitting (the like)
  bench: { ...P, ...T(30, 80, 62), d: 92, az: -161, el: 33, fov: 60, shift: 0 },
};

/** What a cut to the AUTOPSY sets (no bench: the car recedes around the door), whatever came before.
 *  `glass`, `rpm`, `amps`, `ref`, `gauge`, `explode`, `card`, `xray`, `lit*`, `listen`, `kg` are the act's. */
export const BENCHED = {
  cabin: 0.55, sun: 1, strip: 1, kid: 0, kneel: 0, arm: 0, wrist: 0, driver: 0, hand: 0, pinch: 0, glass2: 1, lit2: 0,
  slot: 1, press: 0, litSwitch: 0, frost: 0, rod: 0,
  mood: 0, gel: 0, fx: 66, fy: 70, fz: SLOT[1] + 54, fs: 55,
};
/** What a cut to the STORY sets: the car in its sun, the hero door whole, its card on, nothing lit, nothing apart.
 *  `slot`, `glass`, `rpm`, `kid`, `kneel`, `arm`, `wrist`, `hand`, `handAt`, `pinch`, `press`, `xray` are the act's. */
export const STAGED = {
  cabin: 1, sun: 1, strip: 0, card: 1, explode: 0, gauge: 0, kg: 0, rod: 0, listen: 0, frost: 0,
  litMotor: 0, litECU: 0, litSwitch: 0, lit2: 0, glass2: 1, driver: 0,
  mood: 1, gel: 0, fx: 74, fy: 110, fz: SLOT[1] + 50, fs: 60,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const habitacle = buildHabitacle();
  const portiere = buildPortiere();
  const leve = buildLeveVitre();
  scene.add(habitacle.group, portiere.group, leve.group);
  if (habitacle.env) { scene.environment = habitacle.env; scene.environmentIntensity = 0.6; } // the street's panorama in the glass and the paint
  stage.grade.gel.set(0xff5b2e);

  const RIM_WARM = new THREE.Color(0xffb070);
  const HP = { cabin: 1, sun: 1, strip: 0, kid: 0, kneel: 0, arm: 0, wrist: 0, driver: 0, hand: 0, handAt: 0, pinch: 0, glass: 0, glass2: 1, lit2: 0, slot: 0, mood: 0, lit: 0, bare: 0 };
  const PP = { slot: 0, card: 1, xray: 0, press: 0, litSwitch: 0, frost: 0, explode: 0, cabin: 1, sun: 1, mood: 0 };
  const LP = { slot: 0, glass: 0, rpm: 0, amps: 0, ref: 0, gauge: 0, litMotor: 0, litECU: 0, listen: 0, explode: 0, kg: 0, rod: 0, cabin: 1, mood: 0 };

  return {
    habitacle, portiere, leve,
    /** Every frame (and several times per frame: it depends on S and `time` only — nothing allocated). */
    apply(S, time) {
      const px = stage.pixelScale();
      const slot = S.slot >= 0.5 ? 1 : 0;
      HP.cabin = S.cabin; HP.sun = S.sun; HP.strip = S.strip; HP.kid = S.kid; HP.kneel = S.kneel; HP.arm = S.arm; HP.wrist = S.wrist;
      HP.driver = S.driver; HP.hand = S.hand; HP.handAt = S.handAt; HP.pinch = S.pinch; HP.glass = S.glass; HP.glass2 = S.glass2;
      HP.lit2 = S.lit2; HP.slot = slot; HP.mood = S.mood; HP.lit = S.litMotor; HP.bare = S.strip > 0.5 && S.explode > 0 ? 1 : 0; // passe 4: the climax's edge goes veille with the motor's light
      habitacle.update(HP, time, px);
      PP.slot = slot; PP.card = S.card; PP.xray = S.xray; PP.press = S.press; PP.litSwitch = S.litSwitch; PP.frost = S.frost;
      PP.explode = S.explode; PP.cabin = S.cabin; PP.sun = S.sun; PP.mood = S.mood;
      portiere.group.position.z = SLOT[slot]; // the hero door's frame: door-local u = world z − SLOT[slot]
      portiere.update(PP, time, px);
      LP.slot = slot; LP.glass = S.glass; LP.rpm = S.rpm; LP.amps = S.amps; LP.ref = S.ref; LP.gauge = S.gauge; LP.litMotor = S.litMotor;
      LP.litECU = S.litECU; LP.listen = S.listen; LP.explode = S.explode; LP.kg = S.kg; LP.rod = S.rod; LP.cabin = S.cabin; LP.mood = S.mood;
      leve.group.position.z = SLOT[slot];
      leve.update(LP, time, px);
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, S.mood * 0.3);
      // the light (071, 073): a sun's rim, never a neon; a warm fill; the key a neutral softbox on the door card
      // passe 4: the éclaté (autopsy, `explode` rising) is lit like the 064's collective — ONE warm source behind, the key,
      // the fill and the sky dropped: the bare door goes dark, the metal's edges are cut out by the rim
      const xr = S.strip > 0.5 && slot === 1 ? Math.min(1, Math.max(0, S.explode / 0.35)) : 0, xL = xr * xr * (3 - 2 * xr);
      stage.lights.rim.color.set(0xffe2c4).lerp(RIM_WARM, xL); stage.lights.rim.intensity = (S.strip > 0.5 ? 1.4 : 0.8) + 2.6 * xL;
      stage.lights.key.intensity = 2.5 * (1 - 0.72 * xL);
      stage.lights.hemi.intensity = 0.22 * (1 - 0.6 * xL);
      stage.lights.fill.color.set(0xfff0e0); stage.lights.fill.intensity = 0.2 * (1 - xL);
      scene.fog.density = 0.00002;
    },
  };
}

export {
  DEG, CAR, CABIN, SLOT, DOOR, CARD, SWITCH, GLASS, topY, glassAt, glassX, SEAL, REG, GAUGE, KG, ROD, EXPLODE, explodeOf,
  HAND, KID, WRIST_LOW, PINCH_LOW, DRIVER, STREET, SUN, FORCE, forceOf,
};
