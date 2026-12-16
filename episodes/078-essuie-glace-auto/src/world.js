// DOSSIER 078 — L'essuie-glace automatique : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by lavage.js, voiture.js, capteur.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// ONE place, no bench (docs/standard-064.md: a real place, never a grid in the dark). A white compact (067's hero, painted,
// imported as is and wrapped by voiture.js) parked in a rollover car-wash bay (lavage.js): wet floor, the gantry and its
// TOP BRUSH (signal: the threat) rolling over the car nose → tail, foam, the jet arch, the bay's tube lights, and at the
// open exit ahead (−z) the daylight and a low sun — the contre-jour of every shot that looks forward.
// THE HERO is the automatic wiper: the two wipers on the glass and their motor (voiture.js), and the rain sensor glued
// behind the mirror (capteur.js: cover, board, IR diodes, optic, optical adhesive, the glass's section, the photodiode — the
// heart —, the ECU and its wire). The autopsy happens IN the car, at the windscreen: the bay dims (`bay` 0.45), never black.
// X-rays only to see INSIDE: the glass in section (`coupe`), the cowl and the dashboard over the motor and the ECU (`cowl`),
// the body briefly (`xray`, promesse). Then back to the solid.
// Three colours. signal is the threat: the top brush, the light leaking out into the water (`leak`). veille is the system
// alive: the sensor (`alive`), the beam (`beam`), the photodiode (`seen`), the ECU (`ecu`), the wire (`wire`), the motor
// (`motor`). ink is the rest — the tube lights are white, the sun a warm white, never a fourth colour.
//
// EXACTITUDE (docs/faits/078-*.md « À ne pas dire », 078-contre-verification.md): it does NOT count drops nor measure the
// rain — it sees the glass lose light. The photodiode never reads 0 (`seen` ≥ 0.3: « moins », pas « rien »); « Zéro » is
// the CLOCK (the jets on the glass), never the light. The wipers sweep UNDER the brush, they never hit it (no impact drawn).
// No number of diodes said; « colle optique », never « gel » on screen; 45° is the one angle shown (no 42°, no 62°). No
// brand. The bay, the gantry's speed, the beam's path, the parts' shapes: the image reconstitutes (episode.json → sources).
//
// THE HEADER (main.js): the clock « T−6,0 s » reads `clock` (seconds before the jets reach the windscreen, 0 on « Zéro »; the
// acts move it like a chrono: held, then running in real time); « Balayages » counts the wipers' strokes (floor of `wipe`).
import * as THREE from "three";
import { setMood } from "@kit/blocks.js";
import {
  DEG, SIZE, CAR, DRIVER, SCREEN, U, N, RAKE, glassAt, GLASS, SENSOR, EXPLODE, BEAM, BOUNCE, DROP, COUPE, MIRROR, ECU, WIRE,
  WIPER, wipeAngle, STALK, BAY, GANTRY, gantryZ, SUN, EXIT, PROFILE, profileY,
} from "./plan.js";
import { buildLavage } from "./lavage.js";
import { buildVoiture } from "./voiture.js";
import { buildCapteur } from "./capteur.js";

/** One set. `set` stays in the state for the director's cut(); there is no bench. */
export const SET = { SCENE: 1 };
export { SIZE };

/** Aim at a point (cm, plan.js frame). */
const T = (x, y, z) => ({ tx: x, ty: y, tz: z });

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE), ≤ 8; `air` off until a planche shows the exit's contre-jour
 *  gains at 270 px; `finish` on the solids (the wiper arms, the motor's can, the mirror's foot). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

// The first frame is the hook, « Tes essuie-glaces partent seuls, en plein lavage » (docs/078-actes.md « Les candidates »,
// candidate A « POV volant »): from behind your right shoulder, the hands still on the rim at the frame's foot, the wipers
// ALREADY sweeping the wet glass, the orange brush rolling at the nose behind them, the sensor's veille under the mirror at
// the top, the exit's daylight beyond. PROVISIONAL (set on stubs): the planche of the four, sets and dressing done, chooses.
// The title card (hookTitle) holds the top slot down to y ≈ 790 until 5.0 s: the brush and the wipers framed UNDER it.
export const POSE0 = { ...T(-12, 118, -220), d: 252, az: -1.8, el: -1.1, fov: 58, shift: -260, side: 0, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.SCENE,
  /* ── the story's clock (main.js header; the gantry follows it: plan.js gantryZ) ── */
  clock: -6, //    seconds before the jets reach the windscreen: −6 the brush at the nose … 0 « Zéro » … +12 over the roof
  /* ── the wash bay (lavage.js) ── */
  spin: 1, //      the brushes turning (0 stopped … 1 working: GANTRY.rps). Changed on cuts only (the angle runs on time)
  jets: 0.3, //    the jet arch spraying (0 off … 1 full: « les jets noient »)
  foam: 0.6, //    foam on the car, on the strips, sliding down the glass (0–1)
  mist: 0.6, //    the spray hanging in the air, lit by the exit's daylight (0–1)
  bay: 1, //       the bay's light: 1 tubes and daylight … 0.45 dimmed (the autopsy). Never 0
  /* ── the car (voiture.js: 067's car wrapped) ── */
  exit: 0, //      cm the car has rolled forward out of the bay (the like: up to EXIT.out); the wheels turn by it
  xray: 0, //      the body turns to X-ray glass (067's own `xray`; promesse only)
  cowl: 0, //      the cowl panel and the dashboard's middle turn to glass: the wiper motor, its linkage, the ECU seen (0–1)
  driver: 1, //    you at the wheel, hands on the rim (067's driver; 0 hidden)
  wipe: 0.46, //   (retouche 2 du 15/12: 0.3 → 0.4, the blade crosses the brush on a crisp diagonal at 270 px, slower near the top)
  //               (retouche 3 du 15/12: 0.4 → 0.46: at 0.4 it still ran ≈ 90 °/s, the shutter smeared it grey on the draft; at
  //               0.46 it rises at 0.42 of that, turns at the top on frame 2 and comes down: dark and sharp, moving from frame 1)
  //               the wipers' phase in cycles: each integer parked, each half the top of the stroke (plan.js wipeAngle);
  //               the motor's crank and the linkage follow it. Its floor is the header's « Balayages »
  motor: 0, //     the wiper motor glows veille (0–1)
  shine: 0, //     (retouche 3 du 15/12) the arms and blades: 0 dark satin (dark on the bright glass seen from inside: 0.04,
  //               8.0) … 1 pale brushed steel with a bright edge (seen from outside on the dark glass: the climax). Cuts only
  wet: 0.6, //     drops on the windscreen (0 dry … 1 beaded)
  flood: 0.25, //  the water running down the glass (0.3 rivulets … 1 a sheet: « ruisselle », « noient »); the blades wipe
  //               their arcs clear behind them
  stalk: 1, //     the wiper stalk: 0 OFF … 1 AUTO (its notches between; the comment's thumb pushes it)
  thumb: 0, //     your right hand on the stalk, the thumb on its ring (0 hidden … 1 there). Cuts only
  /* ── the sensor (capteur.js) ── */
  mirror: 1, //    the interior mirror (1 … 0 faded: the sensor seen whole from the cabin)
  alive: 1, //     the sensor's veille glow in its window, readable from inside and through the glass (0–1)
  explode: 0, //   « on l'ouvre »: the stack apart along the glass's normal, into the cabin (plan.js EXPLODE)
  coupe: 0, //     the windscreen in SECTION round the sensor (x = 0): its cut face and plies shown, X-ray (0–1)
  beam: 0, //      the IR beam's head along its path (plan.js BEAM): 0 none … 1 back at the photodiode (and held)
  angle: 0, //     the 45° arc and the normal at the first outer bounce (0–1)
  drop: 0, //      THE drop on the outer face at the first bounce (0 none … 1 sitting)
  leak: 0, //      the beam's light escaping into the water, signal: at the drop, and with `flood` at dozens of points (0–1)
  seen: 1, //      what the photodiode receives: 1 dry … 0.3 (NEVER 0) — its veille glow and the gauge's level
  gauge: 0, //     the photodiode's gauge beside the sensor, its threshold tick (0 hidden … 1 shown)
  ecu: 0, //       the ECU glows veille; 1.6 a flash (« Le calculateur tranche ») (0–1.6)
  wire: 0, //      veille pulses along the wire sensor → ECU → motor (0–1)
  /* ── the light ── */
  // what it stands around (fx, fy, fz) and its size fs; mood 0 veille → 1 signal (held frank); gel (multiplies)
  fx: 0, fy: 115, fz: -160, fs: 140, mood: 1, gel: 0,
  strips: 1, //    (retouche 3 du 15/12) the top brush's strips: 1 as lit … 0.4 darkened (the climax: the blades read first). Cuts only
};

// every pose says its lens (0, a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { fov: 36, shift: 0, side: 0, roll: 0, drift: 0.3, dof: 0 };
/** The poses (complete). Set on STUBS: the sets' journals give better ones (docs/journal/078-*.md). */
export const VIEW = {
  hook: POSE0,
  /* ── outside, the story ── */
  // B « rasant le pare-brise »: above the roof's front edge, the lens skimming the glass down toward the hood: the blades
  // sweeping right under the lens, the brush rolling onto the hood beyond, the sensor's box at the frame's foot
  skim: { ...P, ...T(0, 100, -170), d: 143, az: 4.3, el: 19.7, fov: 64 },
  // C the car's face, low, three quarters front-left, under the brush: bumper and grille below the strips, the side brush
  // on the left flank (stubs: at clock −6 the top brush hides the bonnet — lavage.js says how high it rides)
  front: { ...P, ...T(0, 95, -170), d: 368, az: -146.3, el: -11.4, fov: 42, shift: -150 },
  // three quarters rear-left, low, BEHIND the left side brush (a pure profile at az −90 sits in the side brush or outside
  // the bay's wall: stubs, p1/p2): the brush rolling toward the bonnet, the arms rising (scene « roule »)
  profile: { ...P, ...T(0, 105, -170), d: 285, az: -45, el: -7, fov: 48 },
  // the bay whole, high from the exit's left corner: gantry, car, tubes, foam (chute « orage », a wide relance)
  bay: { ...P, ...T(0, 90, -60), d: 647, az: -158.4, el: 15.2, fov: 44 },
  // THE CLIMAX: on the bonnet, low, looking back up at the windscreen: the two arms leaping under the brush that turns over
  // the glass (clock ≈ +4), foam and water flying, the exit's daylight on the strips (« Les balais partent… sous la brosse »)
  climax: { ...P, ...T(-5, 125, -100), d: 74, az: 135, el: -16.5, fov: 56 },
  // the car rolling out into the daylight, seen from the forecourt (like)
  out: { ...P, ...T(0, 80, -700), d: 454, az: 172.4, el: 1.3, fov: 40 },
  /* ── inside ── */
  // D « contre le verre »: beside the mirror's foot, looking out through the glass: the sensor's box at the top foreground,
  // the blades just beyond the glass, the brush behind them
  glass: { ...P, ...T(-6, 112, -260), d: 218, az: 5.3, el: 4.2, fov: 62 },
  // your hands on the rim, still (« Personne n'a touché »; CLOSE), the stalk on AUTO at their right
  hands: { ...P, ...CLOSE, ...T(-34, 90, -32), d: 72, az: 72, el: 20, fov: 40 },
  // the stalk, close, its ring on AUTO; the thumb comes (comment: « Off »; CLOSE)
  stalk: { ...P, ...CLOSE, ...T(-22, 91, -37), d: 30, az: 55, el: 35, fov: 34 },
  // the chute: the POV again, a little wider, the storm on the glass, the sensor pulsing under the mirror
  pov: { ...P, ...T(0, 125, -150), d: 183, az: -6.3, el: -3.7, fov: 62 },
  /* ── the autopsy, at the windscreen (BENCHED) ── */
  // the sensor whole on the glass, three quarters from below inside (« Alors… »): cover, its window, the glass behind
  sensor: { ...P, ...CLOSE, ...T(-0.6, 130.6, -53.6), d: 33, az: -38.7, el: -30.1, fov: 34 },
  // « …on l'ouvre »: the stack apart along the normal (toward the camera), ≥ 60 % of the width, a slow push
  exploded: { ...P, ...T(0, 128.2, -52.4), d: 46, az: -60, el: -27, fov: 34, drift: 0 }, // d 46 (capteur: 33): Merwan wants the camera to PUSH into the cascade
  explodedClose: { ...P, ...T(0, 126.1, -51.1), d: 39, az: -74, el: -20, fov: 34, drift: 0 },
  // the board, its diodes and the photodiode, close (« des diodes », « une photodiode »; CLOSE)
  board: { ...P, ...CLOSE, ...T(0, 124.5, -50.2), d: 15, az: -62, el: -33, fov: 34 },
  // THE SECTION, edge-on from the driver's side: the glass's thickness across the frame, the zigzag, the bounce; the bay's
  // light beyond the glass (« Il ricoche dehors », the principle, « noient »)
  coupe: { ...P, ...T(0, 131.97, -54.38), d: 13, az: -88, el: -7.6, fov: 34 },
  promesse: { ...P, ...T(0, 131.9, -54.4), d: 28, az: -82, el: -5, fov: 36 },
  // the same, the first bounce (and THE drop: world [0, 131.71, −55.95]) close, at y ≈ 960: the giant « 45 » above it
  coupeLow: { ...P, ...T(0, 131.45, -55.81), d: 6, az: -86, el: -6, fov: 34, shift: 0 },
  // the ECU under the dashboard, the cowl in glass, the motor beyond (« Le calculateur lance les balais », « tranche »)
  ecu: { ...P, ...CLOSE, ...T(28, 74, -86), d: 44, az: 31.4, el: 15.9, fov: 40 },
};

/** What a cut to the AUTOPSY sets (no bench: the bay dims around the windscreen), whatever came before.
 *  `explode`, `coupe`, `beam`, `angle`, `drop`, `leak`, `seen`, `gauge`, `ecu`, `wire`, `cowl`, `motor`, `wipe`, `wet`,
 *  `flood`, `clock` are the act's. */
export const BENCHED = {
  bay: 0.45, spin: 1, jets: 0, mist: 0.3, xray: 0, driver: 0, thumb: 0, mirror: 0, alive: 1, shine: 0, strips: 1,
  mood: 0, gel: 0, fx: 0, fy: 131, fz: -55, fs: 8,
};
/** What a cut to the STORY sets: the bay lit, the car whole and solid, the sensor shut, nothing in section, no gauge.
 *  `clock`, `wipe`, `wet`, `flood`, `jets`, `foam`, `driver`, `thumb`, `stalk`, `seen`, `alive` are the act's. */
export const STAGED = {
  bay: 1, spin: 1, mist: 0.6, xray: 0, cowl: 0, mirror: 1, explode: 0, coupe: 0, beam: 0, angle: 0, drop: 0, leak: 0,
  gauge: 0, ecu: 0, wire: 0, motor: 0, shine: 0, strips: 1,
  mood: 1, gel: 0, fx: 0, fy: 115, fz: -160, fs: 140,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const lavage = buildLavage();
  const voiture = buildVoiture({ env: lavage.env });
  const capteur = buildCapteur();
  scene.add(lavage.group, voiture.root);
  voiture.body.add(capteur.group); // the sensor, the mirror, the ECU and its wire ride with the car (the like: it rolls out)
  if (lavage.env) { scene.environment = lavage.env; scene.environmentIntensity = 0.6; } // the bay's panorama in the paint and the glass
  stage.grade.gel.set(0xff5b2e);

  // retouche 2 du 15/12: in the deep autopsy (`bay` < 0.3: « Alors… », the cascade, the board, the section) the gantry and
  // its brushes are what does not serve the shot — their orange and grey strips sat behind the open stack. Hidden there
  // (its area light stays: it lights the car the same). Every act changes `bay` across 0.3 on cuts only.
  const gantryG = lavage.group.getObjectByName("gantry");
  const gantryParts = gantryG ? gantryG.children.filter((o) => !o.isLight) : [];
  // …and the bay itself (walls, ceiling, tubes, floor, spray) behind the glass: a dark, clear ground (its lights stay on)
  const holdsLight = (o) => o.isLight || o.children.some(holdsLight);
  for (const o of lavage.group.children) if (!holdsLight(o)) gantryParts.push(o);
  // retouche 3 du 15/12: the top brush's strips (signal), darkened by `strips` on the climax (the blades read first)
  const brushMats = [];
  if (gantryG) gantryG.traverse((o) => {
    const c = o.isMesh && o.material && o.material.color;
    if (c && c.r > 0.6 && c.g < 0.3 && c.b < 0.15 && !brushMats.includes(o.material)) brushMats.push(o.material);
  });
  const brushC0 = brushMats.map((m) => m.color.clone());
  let shownStrips = -1;
  const EXPO = stage.renderer.toneMappingExposure;
  const LP = { gantry: 0, exit: 0, spin: 1, jets: 0, foam: 0, mist: 0, bay: 1 };
  const VP = { exit: 0, xray: 0, cowl: 0, driver: 1, wipe: 0, motor: 0, shine: 0, wet: 0, flood: 0, stalk: 1, thumb: 0, jets: 0, foam: 0, bay: 1 };
  const CP = { mirror: 1, alive: 1, explode: 0, coupe: 0, beam: 0, angle: 0, drop: 0, leak: 0, seen: 1, gauge: 0, ecu: 0, wire: 0, wet: 0, flood: 0, bay: 1 };

  return {
    lavage, voiture, capteur,
    /** Every frame (and several times per frame: it depends on S and `time` only — nothing allocated). */
    apply(S, time) {
      const px = stage.pixelScale();
      // deep autopsy: the bay behind the glass falls to its floor (lavage only; the sensor's spots still read S.bay), the
      // glass reflects less of it, and a pool of light hangs behind the stack (ink; warming to the exit's sun-white as the
      // glass opens in section: `coupe`) — the halo the cascade sits on
      const deep = S.bay < 0.3;
      LP.gantry = gantryZ(S.clock); LP.exit = S.exit; LP.spin = S.spin; LP.jets = S.jets; LP.foam = S.foam; LP.mist = S.mist; LP.bay = deep ? 0.06 : S.bay;
      lavage.update(LP, time, px);
      for (const o of gantryParts) o.visible = !deep;
      if (S.strips !== shownStrips) { shownStrips = S.strips; for (let i = 0; i < brushMats.length; i++) brushMats[i].color.copy(brushC0[i]).multiplyScalar(S.strips); }
      // out in the low sun (the like, `exit` > 200, set on its cut): the white car burnt out at 57 s — the exposure and the
      // panorama in the paint come down there only (retouche 2 du 15/12)
      const sunlit = S.exit > 200;
      stage.renderer.toneMappingExposure = EXPO * (sunlit ? 0.6 : 1);
      if (lavage.env) scene.environmentIntensity = deep ? 0.22 : sunlit ? 0.35 : 0.6;
      stage.air.amount = deep ? 4 : 0; stage.air.spread = 0.4;
      if (deep) stage.air.color.setRGB(0.914 + 0.086 * S.coupe, 0.894 - 0.12 * S.coupe, 0.847 - 0.3 * S.coupe);
      VP.exit = S.exit; VP.xray = S.xray; VP.cowl = S.cowl; VP.driver = S.driver; VP.wipe = S.wipe; VP.motor = S.motor; VP.shine = S.shine; VP.wet = S.wet;
      VP.flood = S.flood; VP.stalk = S.stalk; VP.thumb = S.thumb; VP.jets = S.jets; VP.foam = S.foam; VP.bay = S.bay;
      voiture.update(VP, time, px);
      CP.mirror = S.mirror; CP.alive = S.alive; CP.explode = S.explode; CP.coupe = S.coupe; CP.beam = S.beam; CP.angle = S.angle;
      CP.drop = S.drop; CP.leak = S.leak; CP.seen = S.seen; CP.gauge = S.gauge; CP.ecu = S.ecu; CP.wire = S.wire; CP.wet = S.wet;
      CP.flood = S.flood; CP.bay = S.bay;
      capteur.update(CP, time, px);
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, S.mood * 0.3);
      // PROVISIONAL light (set on stubs; lavage.js owns the bay's real lights — its journal says what to keep here): the
      // kit's key softened (the tubes and the daylight do the work), a cool fill, a warm rim from the exit
      const dim = S.bay;
      stage.lights.key.intensity = 1.6 * (0.5 + 0.5 * dim);
      stage.lights.rim.color.set(0xffe6cc); stage.lights.rim.intensity = 1.2 + 1.2 * (1 - dim);
      stage.lights.hemi.intensity = 0.25 * dim;
      stage.lights.fill.color.set(0xe8f0ff); stage.lights.fill.intensity = 0.25 * dim;
      scene.fog.density = 0.00004;
    },
  };
}

export {
  DEG, CAR, DRIVER, SCREEN, U, N, RAKE, glassAt, GLASS, SENSOR, EXPLODE, BEAM, BOUNCE, DROP, COUPE, MIRROR, ECU, WIRE,
  WIPER, wipeAngle, STALK, BAY, GANTRY, gantryZ, SUN, EXIT, PROFILE, profileY,
};
