// DOSSIER 075 — L'étincelle de la prise : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by salon.js and prise.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// ONE place, no bench (docs/standard-064.md: a real place, never a grid in the dark). A living room on an autumn evening
// (salon.js: oak parquet, white skirting, the back wall painted greige, the french window in the left wall and its LOW SUN raking
// in — a warm patch on the wall around the socket —, the floor lamp lit, the sofa; THE VACUUM CLEANER running on the parquet,
// solid and painted, its motor and coil inside), and the system (prise.js): THE WALL SOCKET (a white double frame, post A the
// hero, post B clean), THE PLUG of the vacuum (dark, two nickel pins, its cord), and inside post A the shutter, THE CONTACTS
// (brass spring clips), the base and its earth pin, the terminals, the metal support, the flush box and the wall's cable.
// The autopsy happens IN the living room: the room recedes (`room` 0.3), it never goes black. The inside is shown by a SECTION
// (`half`, solid cut faces, plan.js SECTION) — the X-rays open only once, for the vacuum's motor (`see`, the « repos »).
// Three colours. signal is the threat: THE ARC and what makes it (the hot point, the molten bridge, the burst, the droplets) — the
// only neon of the plein shots. veille is the system alive: the current in the conductors (`flow`) and the vacuum's coil
// (`coil`), seen only where the section or the X-ray opens them. ink is the rest — the sun and the lamp are ink (warm white).
//
// EXACTITUDE (docs/faits/075-etincelle-prise.md « À ne pas dire », 075-contre-verification.md): the French socket's EARTH is a PIN
// (the socket's, top of the well), never a hole with clips; the plug is class II (two pins, a hole for the earth pin). TWO
// alvéoles, ONE contact per alvéole. No figure on screen but « 100 » (cent fois par seconde): no 230 V, no temperature, no
// millimetre, no « 10 ms », no standard. The arc is born from the MOLTEN METAL point (never a bolt jumping a wide air gap): the
// gap stays tiny, the arc lives between the pin and the contact's lip. The scene (a vacuum pulled while running, one evening) and
// the slow motion are a reconstruction.
//
// THE HEADER (main.js): the clock reads the contact in words — « Branché », « Un point » (signal), « Arc » (signal), « Coupé » —
// and « Courant » its value in % of the peak, off `flick` (50 Hz, plan.js currentAt), « 0 % » once the plug is out. The acts move
// `pull`, `arc`, `flick`: the header follows. `wave` shows the current's curve in the top slot (index.html #wave, main.js).
import { setMood } from "@kit/blocks.js";
import { DEG, SIZE, FLOOR, ROOM, WALL, PLINTHE, WINDOW, SUN, LAMP, SOFA, SOCKET, PLUG, PULL, patchOf, CORD, SECTION, EXPLODE, explodeOf, VAC, ZERO_MS, currentAt } from "./plan.js";
import { buildSalon } from "./salon.js";
import { buildPrise } from "./prise.js";

/** One set. `set` stays in the state for the director's cut(); there is no bench. */
export const SET = { SCENE: 1 };
export { SIZE };

/** Aim at a point (cm, plan.js frame). */
const T = (x, y, z) => ({ tx: x, ty: y, tz: z });

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE), ≤ 8; `air` off until a planche shows the french window's
 *  contre-jour gains at 270 px; `finish` on the solids (the brass, the nickel pins, the plug's plastic). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

// The first frame is the hook, « Tu débranches : une étincelle » (docs/075-actes.md « Les candidates »): low at the skirting,
// grazing the back wall from −x (candidate A, « le long de la plinthe »): the white socket big on the left, the dark plug in profile
// ALREADY half out (`pull` 1.4) and the spark ALREADY burning in the gap (`arc` 1, `spray` 0.6); the plinth and the cord run to
// the vanishing point where the vacuum runs and the lamp glows; the low sun rakes the wall from behind the camera. PROVISIONAL
// (set on stubs, verified for the axes only: planche .cache/planches/075/architecte/p2.jpg): the planche of the four, after the
// sets and the dressing, chooses it — candidate B (three quarters, the face in the sun) is the safe one for « éclairé ».
// The title card (hookTitle) holds the top slot down to y ≈ 790 until ≈ 4.1 s: the socket is framed UNDER it.
export const POSE0 = { tx: 0, ty: 20, tz: 2.5, d: 40, az: -38, el: -4, fov: 34, shift: -150, side: 0, roll: 0, drift: 0, dof: 0 }; // B face (chef, 13/12 : A2 coupait la prise au bord)

export const FIRST = {
  set: SET.SCENE,
  /* ── the living room (salon.js) ── */
  room: 1, //      the room's light: 1 the living room in its evening sun … 0.3 a dim backdrop (the autopsy). Never 0
  sun: 1, //       the low sun through the french window: the glass's glow, the patches on the wall (round the socket) and the parquet (0–1)
  lamp: 1, //      the floor lamp's shade lit, its warm pool (0–1)
  run: 1, //       the vacuum's motor running: the body's hum, the brush's breath, the cord's tremor (0 stopped … 1 full)
  see: 0, //       the vacuum's shell turns to X-ray: the motor seen inside, solid (0 painted … 1 glass). ONLY for the « repos »
  coil: 0, //      the motor's coil (copper) holds the current: veille loops round it (0–1)
  pedal: 0, //     the foot switch on the vacuum's back: 0 up (on) … 1 pressed (off)
  /* ── the system (prise.js) ── */
  pull: 1.4, //    the plug out of its socket, in cm (plan.js PULL: 0 seated · 0.5 slips · 0.6 → 1.05 the contact narrows to a point ·
  //               1.1 the point parts · 1.9 the pins leave the alvéoles · 3.4 clear of the face · 9 out)
  explode: 0, //   « on l'ouvre »: post A and the plug apart along +z (plan.js EXPLODE, explodeOf: plug, frame, face, shutter, CONTACTS, base, terminals, support)
  half: 0, //      THE SECTION: plane x = SECTION.x, the −x part of post A, of the plug and of a block of the wall taken away (0 whole … 1 cut)
  heat: 0.5, //    the last contact point glows hot (0 cold … 1 white-hot): signal
  melt: 1, //      the point melts (0.4) and stretches into a molten bridge across the gap (1)
  burst: 0, //     the bridge explodes into metal vapour (a puff, 0 → 1 → 0): what lights the arc
  arc: 1, //       THE ARC between the pin and the contact's lip (0 off … 1 full; the only neon): a white core, a signal halo, its light
  //               spilling out of the alvéole and the gap round the plug
  spray: 0.6, //   droplets of metal torn off and flying (0–1): they move on `flick`
  flick: 0, //     the event's own clock (ms of the story): the arc's flicker, the sparks, the droplets and the header's current read it.
  //               The acts RAMP it (1000/s real time, 5–60/s slow motion, held = frozen); the arc dies at a multiple of ZERO_MS
  flow: 0, //      the current in the conductors (veille pulses): the wall's cable, the terminal, the contact, the pin, the plug's cord
  //               — seen only where the section (`half`) or the X-ray (`see`) opens them
  wear: 0, //      the contact's lip and the pin's tip pitted and blackened, a small crater (0 new … 1 eaten)
  soot: 0, //      post A's face blackened round its alvéoles (0 clean … 1 black); post B stays clean
  tug: 0, //       the cord pulled by its sheath (the like): it tightens and kinks at the strain relief, the plug tilts, stuck (0–1)
  wave: 0, //      the current's curve in the top slot (index.html #wave, drawn by main.js off `flick`): 0 hidden … 1 shown
  /* ── the light ── */
  // what it stands around (fx, fy, fz) and its size fs; mood 0 veille → 1 signal (held frank); gel (multiplies)
  fx: 0, fy: 20, fz: 2, fs: 14, mood: 1, gel: 0,
};

// every pose says its lens (0, a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { fov: 32, side: 0, roll: 0, drift: 0.3, dof: 0 };
const L = SECTION.x; // the cut plane: the left pin, its contact, its last point
/** The poses (complete). Set on STUBS: the sets' journals give better ones (docs/journal/075-*.md). */
export const VIEW = {
  hook: POSE0,
  /* ── the story, plein ── */
  // the living room low, from the sofa side: the vacuum running against the french window, its cord to the socket (« Ton aspirateur tourne »)
  room: { ...P, ...T(60, 40, 30), d: 260, az: -90, el: 0, fov: 60, shift: 0 }, // acte1 : le salon entier, prise et lampe
  // the plug, three quarters lit, close: it slides out (« Ta fiche glisse »)
  plug: { ...P, ...CLOSE, ...T(0, 20, 2.5), d: 34, az: -40, el: 8, fov: 34, shift: 40 },
  // the plug and its cord pulled (the like): the strain relief kinks
  tug: { ...P, ...T(-1, 17, 7), d: 46, az: -52, el: 10, fov: 34, shift: 40 },
  // the two posts side by side, A black, B clean (« autour de tes prises… propre ou noir ? »)
  duo: { ...P, ...T(3.55, 20, 1), d: 36, az: -22, el: 6, fov: 34, shift: 0 },
  // the vacuum's foot switch pressed (« Éteins l'appareil »)
  pedal: { ...P, ...T(104, 22, 22), d: 80, az: -40, el: 22, fov: 34, shift: 30 },
  // the living room after (the chute): the vacuum silent, the socket, the evening
  wide: { ...P, ...T(50, 30, 40), d: 300, az: -28, el: 9, fov: 40, shift: 20 },
  /* ── the autopsy ── */
  // the socket whole, plug in, three quarters, calm, on the sun's patch (« Alors… »)
  whole: { ...P, ...T(1.5, 20, 4), d: 62, az: -44, el: 12, fov: 30, shift: 20 },
  // the exploded socket along +z (« …on l'ouvre »): sharp, every part reads, the contacts the most lit
  // the END of the opening (retouche 13/12): the whole cascade, support top left → plug bottom right, ≈ 70 % of the width, the
  // contacts near the centre; to be lit (≥ 30 %) it wants the living room up (room 1, sun 1, lamp 1), not BENCHED's 0.3
  exploded: { ...P, ...T(0.5, 20.5, 9.5), d: 90, az: -38, el: 24, fov: 30, shift: 0, side: 60 },
  explodedIn: { ...P, ...T(-0.3, 20, 5), d: 38, az: -40, el: 16, fov: 30, shift: 0 },
  // (retouche p3, 13/12) the END of the opening, close: the two brass clips ≈ 40 % of the width at the centre, the base behind
  // them, the face and its well above right, the shutter and the support at right; the white frame and the plug out of shot
  explodedEnd: { ...P, ...T(0.2, 20.2, 6), d: 24, az: -48, el: 18, fov: 30, shift: 0 },
  // the contacts alone in the exploded view, cut (« une pince à ressort »)
  heart: { ...P, ...CLOSE, ...T(L, 20, 6.5), d: 22, az: -64, el: 12, fov: 30, shift: 30 },
  // the section, plug seated: the pin gripped by its contact (« serre chaque broche »)
  seated: { ...P, ...CLOSE, ...T(L, 20, -1), d: 15, az: -72, el: 8, fov: 32, shift: 30 },
  // the section at the back: the terminal holding the wall's conductor, the flush box (« la borne, qui tient le câble du mur »)
  terminal: { ...P, ...CLOSE, ...T(L, 18.2, -3.0), d: 14, az: -52, el: 14, fov: 32, shift: 20 },
  // the section, macro on the lip: the patch shrinking to the last point (scene, eclate's end, zero)
  point: { ...P, ...CLOSE, ...T(L, 19.8, -1.3), d: 5, az: -74, el: 6, fov: 32, shift: 40 },
  // the same, lower in the frame: the wave or the giant figure stands above (y < 790), the point under it (y 800–1160)
  // (retouche 13/12) in profile from −x, wider: the WHOLE nickel pin (never cut), the brass contact's lips, the gap, the arc
  // (retouche p3) closer and a touch from below: the pin a bright bar, the lips converging on it, the arc between; the rest dark
  pointLow: { ...P, ...T(L, 20.0, -0.9), d: 9, az: -86, el: -4, fov: 32, shift: -170 },
  // the vacuum in X-ray (the repos): its motor solid inside, the coil, the cord leaving toward the socket
  vacXray: { ...P, ...T(112, 14, 28), d: 130, az: -34, el: 12, fov: 34, shift: 20 },
  // the coil, close (CLOSE): the veille loops
  coil: { ...P, ...CLOSE, ...T(112, 14, 28), d: 42, az: -26, el: 10, fov: 32, shift: 30 },
  /* ── the climax ── */
  // the arc filling the frame, in section (« L'arc s'allume »)
  // (retouche 13/12) seen from OUTSIDE, low, in the living room's light (STAGED: half 0, room 1, sun 1): the socket and the plug
  // ≈ 85 % of the width, the flash out of the gap and the burst of droplets (pull 1.45, arc 1, spray 1), the wall receding behind
  // (retouche p3, 13/12) closer and grazing, from below the plug: the flash out of the alvéole, the bare pin between plug and face
  climax: { ...P, ...T(1, 20, 2.5), d: 24, az: -78, el: -6, fov: 38, shift: 0 },
  // the former climax, a step wider (the socket and the plug ≈ 85 % of the width): the way out of the climax
  climaxOut: { ...P, ...T(0.5, 19.8, 3), d: 30, az: -72, el: 1, fov: 36, shift: 0, side: 50 },
  // the former climax, in section: the arc itself, between the pin and the lip (a cut-in, BENCHED + half 1)
  climaxIn: { ...P, ...T(L, 19.9, -1.2), d: 6.5, az: -66, el: 4, fov: 38, shift: 40 },
  // …or the socket in the living room, low, in CONTRE-JOUR from +x (the french window at the vanishing point), the arc's light
  // thrown on the wall and the plinth; `side` keeps the socket left of x 900 (TikTok's buttons)
  climaxWide: { ...P, ...T(-14, 20, 8), d: 58, az: 80, el: -2, fov: 40, shift: 0, side: 160 },
  // the eaten contact after (the chute, « C'est ta prise qui paie »): the crater on the lip, exploded and cut
  crater: { ...P, ...CLOSE, ...T(L, 20, 6.5), d: 13, az: -66, el: 14, fov: 30, shift: 30 },
};

/** What a cut to the AUTOPSY sets (no bench: the living room recedes around the socket), whatever came before.
 *  `pull`, `explode`, `half`, `heat`, `melt`, `arc`, `flick`, `flow`, `wear` are the act's. */
export const BENCHED = {
  room: 0.3, sun: 0.5, lamp: 0.6, run: 0, see: 0, coil: 0, pedal: 0, burst: 0, spray: 0, soot: 0, tug: 0, wave: 0,
  mood: 0, gel: 0, fx: 0, fy: 20, fz: 4, fs: 14,
};
/** What a cut to the STORY sets: the living room in its evening sun, everything solid and whole.
 *  `run`, `pull`, `arc`, `heat`, `melt`, `spray`, `flick`, `wear`, `soot`, `tug`, `pedal` are the act's. */
export const STAGED = {
  room: 1, sun: 1, lamp: 1, see: 0, coil: 0, explode: 0, half: 0, burst: 0, flow: 0, wave: 0,
  mood: 1, gel: 0, fx: 0, fy: 20, fz: 4, fs: 14,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const salon = buildSalon();
  const prise = buildPrise();
  scene.add(salon.group, prise.group);
  if (salon.env) { scene.environment = salon.env; scene.environmentIntensity = 0.6; } // the living room's panorama in every reflection, if the decor builds one
  stage.grade.gel.set(0xff5b2e);

  const RP = { room: 1, sun: 1, lamp: 1, run: 0, see: 0, coil: 0, pedal: 0, flow: 0, half: 0, mood: 0 };
  const PP = {
    pull: 0, explode: 0, half: 0, heat: 0, melt: 0, burst: 0, arc: 0, spray: 0, flick: 0, flow: 0, wear: 0, soot: 0, tug: 0,
    room: 1, mood: 0,
  };

  return {
    salon, prise,
    /** Every frame (and several times per frame: it depends on S and `time` only — nothing allocated). */
    apply(S, time) {
      const px = stage.pixelScale();
      RP.room = S.room; RP.sun = S.sun; RP.lamp = S.lamp; RP.run = S.run; RP.see = S.see; RP.coil = S.coil; RP.pedal = S.pedal;
      RP.flow = S.flow; RP.half = S.half; RP.mood = S.mood;
      salon.update(RP, time, px);
      PP.pull = S.pull; PP.explode = S.explode; PP.half = S.half; PP.heat = S.heat; PP.melt = S.melt; PP.burst = S.burst;
      PP.arc = S.arc; PP.spray = S.spray; PP.flick = S.flick; PP.flow = S.flow; PP.wear = S.wear; PP.soot = S.soot; PP.tug = S.tug;
      PP.room = S.room; PP.mood = S.mood;
      prise.update(PP, time, px);
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, S.mood * 0.3);
      // the evening (to judge on the real sets, as the 073 did): a warm rim, a warm fill, the key a neutral softbox on the hero
      stage.lights.rim.color.set(0xffd8b0); stage.lights.rim.intensity = 0.8;
      stage.lights.fill.color.set(0xfff0e0); stage.lights.fill.intensity = 0.15;
      stage.lights.key.color.set(0xfff4ea); stage.lights.key.intensity = 2.5;
      stage.lights.hemi.intensity = 0.08;
      scene.fog.density = 0.00002;
    },
  };
}

export { DEG, FLOOR, ROOM, WALL, PLINTHE, WINDOW, SUN, LAMP, SOFA, SOCKET, PLUG, PULL, patchOf, CORD, SECTION, EXPLODE, explodeOf, VAC, ZERO_MS, currentAt };
