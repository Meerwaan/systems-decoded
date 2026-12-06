// DOSSIER 067 — Freinage d'urgence : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by rue.js, voiture.js, systeme.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
//
// ONE SET, a real place (docs/standard-064.md): a city street after the rain, late afternoon — wet asphalt that
// mirrors a LOW SUN standing at the end of the street, façades with depth on both sides, parked cars, rain streaks lit
// against the light (rue.js). THE HERO is YOUR car, solid and painted (a matte warm white, like the 064's helicopter),
// which dives on its nose and stops by itself (voiture.js, role "hero"); the parked cars are the same body, darker,
// that turn to glass when we must see the child behind them (role "parked"). THE SYSTEM (systeme.js) lives in your
// car: the radar behind the grille, the camera behind the windscreen, the control unit under the dashboard, the
// hydraulic block and the brake lines — solid metal; its beams, the frame round the pedestrian, the principle's band
// on the asphalt are drawn on the street. The car is opened IN the street, on the halo of the wet road: no bench.
//
// Three colours. signal: the threat — the child's raincoat (a paint, lit, not a glow), the brake lights, the pedal
//   you do not press, the band once it is too long, the alert lamp, « coupée ». veille: the system alive — the radar,
//   the camera, the control unit when they work, their beams, the frame « PIÉTON », « activée ». ink: the rest.
// ON SCREEN THE LABEL SAYS « PIÉTON », NEVER « ENFANT » (the car's camera does not know an age:
//   docs/faits/067-contre-verification.md). The child is a silhouette (hood up, no face). Nobody is touched.
// The sensors never « see » the child before it is out of the gap (contre-vérification, scène).
import * as THREE from "three";
import { setMood } from "@kit/blocks.js";
import { PARKED, carZ, STORY, TTC_DECIDE, RADAR, EYE, ECU, HYDRO, HUBS, DRIVER, PEDALS, DASH, GAP } from "./plan.js";
import { buildRue, LIGHT } from "./rue.js";
import { buildVoiture } from "./voiture.js";
import { buildSysteme } from "./systeme.js";

/** ≈ the radius of what is filmed most (the car's front): sizes the stage's light and shadows. */
export const SIZE = 300;
export const KMH = STORY.kmh;
export { TTC_DECIDE };

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE) · `air` off until rue.js proves a net gain at 270 px on
 *  the contre-jour (source: the sun's point) · `finish` the solids' surface (calipers, discs, the system's boxes). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look
const CLOSE = { dof: LOOK.dof };
const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
const DEG = 180 / Math.PI;

/** A pose from where the camera stands and what it looks at (the convention of plan.js). Pure: the acts may use it. */
export function aim([tx, ty, tz], [cx, cy, cz], extra = {}) {
  const dx = cx - tx, dy = cy - ty, dz = cz - tz;
  const d = Math.hypot(dx, dy, dz);
  return { ...P, tx, ty, tz, d: Math.round(d), az: Math.round(Math.atan2(dx, dz) * DEG), el: Math.round(Math.asin(dy / d) * DEG * 10) / 10, ...extra };
}
/** A point of the car frame, in the street, the car's nose at `drive` metres (no dive). */
export const onCar = ([x, y, z], drive) => [x, y, z + carZ(drive)];

const D_HOOK = 6; //   the first frame: your nose 6 m before the conflict line, braking
const D_HOME = STORY.halt; // stopped, 3 m short: where the car is opened (act 2) and where it stops (réponse)
const D_FAR = 26; //   the scene: at 50, the gap far ahead

// The first frame is the hook, « Ta voiture pile. Sans toi. » PROVISIONAL (candidate a, « entre deux voitures », set
// on BOUCHONS): at a child's height, in the gap between the two parked cars, looking at your car's face three-quarters
// as it dives — the sun behind it on the wet road, the ball rolling across the foreground, the child at the frame's
// edge. The planche of the candidates (docs/067-actes.md, « La première image ») chooses; pasted here before the acts.
// CHOSEN by the chef (07/12, planche .cache/planches/067/chef/image0-p7.jpg, q3): in your lane, 30 cm off the road, 9 m
// behind the child — the child running across inside its veille box, your car diving behind it, the sun at the frame edge.
export const POSE0 = { ...aim([50, 105, 600], [170, 30, -900], { fov: 24, shift: 45 }), drift: 0 };

export const FIRST = {
  /* ── the story, the header ── */
  kmh: 30, //        your speed (the header's second readout « Vitesse »): the first frame is mid-braking
  ttc: TTC_DECIDE, // « avant le choc » (the header's clock, s): frozen at the trigger's value; < 0 reads « —,— s »
  /* ── the street (rue.js) ── */
  rain: 1, //        rain streaks lit against the sun, rings on the puddles (0–1)
  kid: 1, //         the pedestrian shown (0–1)
  kidX: 150, //      the child's feet, x (cm): 300 hidden in the gap, 160 your lane's edge, 130 stopped in front of you
  kidZ: 0, //        …and z (the conflict line ± a step)
  kidYaw: 0, //      the body's heading (deg): 0 running toward −x (across), 90 facing your car (+z)
  kidStep: 1, //     the run: 0 standing → 1 full stride (the limbs' phase follows the distance run: no foot slides)
  ball: 1, //        the ball shown (0–1)
  ballX: 40, //      the ball's x (cm) on BALL.z — its spin follows the distance rolled
  bag: 0, //         the shopping bag on the road (0–1)
  seen: 0, //        THE CAMERA'S EYE: the camera's own monochrome picture of the lit street, the child its brightest shape (0–1)
  /* ── your car (voiture.js, role "hero") ── */
  drive: D_HOOK, //  your nose, metres before the conflict line (the wheels turn by the distance driven)
  dive: 1, //        the body dives on its nose (DIVE.deg at 1; 0 level; a little < 0 the rebound)
  lamps: 1, //       the brake lights (0–1)
  clamp: 1, //       the four calipers squeeze their discs (0–1; the discs glint, nothing glows)
  spray: 1, //       the front tyres throw water (0–1)
  xray: 0, //        your car's body: 0 PAINTED SOLID → 1 glass (the cabin, you, the pedals, the system inside)
  driver: 1, //      you at the wheel (glass figure) (0–1)
  pedalMark: 0, //   the brake pedal outlined signal: « ton pied n'a pas bougé » (0–1)
  warn: 0, //        the alert lamp on the dashboard (signal) (0–1)
  screen: 0, //      the dashboard screen, the menu « freinage d'urgence » (0–1)
  toggle: 1, //      its switch: 1 « activée » (veille) → 0 « coupée » (signal)
  headlamps: 1, //   the daytime lights (0–1)
  /* ── the parked cars (voiture.js, role "parked") ── */
  parked: 1, //      shown (0–1)
  parkedXray: 0, //  0 solid dark paint → 1 glass (« à travers les voitures garées »)
  fleet: 0, //       each parked car's radar and camera light veille (promesse: « toute voiture neuve ») (0–1)
  /* ── the system (systeme.js) ── */
  sys: 1, //         the system's parts drawn (0–1)
  explode: 0, //     0 in place → 1 the cover and bonnet part (voiture.js), the parts pulled out along EXPLODE (systeme.js)
  radar: 1, //       the radar alive: its face lit veille (0–1)
  eye: 1, //         the camera alive (0–1)
  ecu: 0, //         the control unit lit, outlined veille: the heart (0–1)
  beam: 0, //        the radar's fan on the road (0–1)
  cone: 0, //        the camera's cone of view (0–1)
  wires: 0, //       the lines drawn (dim ink, thin): radar → unit ← camera, unit → block, block → four calipers (0–1)
  flow: 0, //        pulses along the data lines radar → unit ← camera, lit veille (0–1)
  cmd: 0, //         the command line unit → hydraulic block lit veille (0–1)
  fluid: 0, //       the brake lines fill from the block to the four calipers, front to back (0–1)
  lock: 0, //        the radar's track on the pedestrian: a veille line that follows it (0–1)
  box: 1, //         the camera's frame round the pedestrian, veille (0–1) — its label « PIÉTON » is an HTML chip
  boxBag: 0, //      a grey frame round the bag, no label (0–1)
  band: 0, //        the 19 m band unrolls on your lane from the bumper (0–1)
  dist: 0, //        the line of the distance left, bumper → pedestrian (0–1)
  tooShort: 0, //    the band turns signal: longer than the distance left (0–1)
  learned: 0, //     the learned shapes, a few, in a row behind the pedestrian and the bag (0–1)
  /* ── the light ── */
  // what it stands around (`fx fy fz`) and `fs` its size; `mood` 0 veille → 1 signal (held frank: 0 or 1);
  // `gel` a signal light over the whole scene (it multiplies: black stays black)
  fx: 0, fy: 60, fz: 100 * D_HOOK + 200, fs: 900, mood: 1, gel: 0,
};

/** The poses one act hands to the next (complete: nothing is inherited across a cut). Set on BOUCHONS: the decor
 *  agents give better ones in their journals (docs/journal/067-rue.md, 067-voiture.md, 067-systeme.md). */
const NOSE_HOME = 100 * D_HOME;
export const VIEW = {
  hook: POSE0,
  /* ── the four candidates of the first frame (docs/067-actes.md): a gapLow = POSE0, b kidBack, c profile, d plunge ── */
  gapLow: POSE0,
  kidBack: aim([40, 62, 100 * D_HOOK + 40], [150, 80, -320], { fov: 34, shift: 40 }), // state: kidX 30, kidZ -60, kidYaw 90 (the child at the frame's left edge)
  profile: aim([0, 62, 100 * D_HOOK + 180], [-430, 42, 120], { fov: 34, shift: 60 }),
  plunge: aim([20, 70, 100 * D_HOOK + 100], [300, 420, -330], { fov: 34, shift: 40 }),
  /* ── promesse ── */
  // above the street in the rain, looking along it toward the sun: the parked cars light their sensors (fleet)
  fleet: aim([0, 0, 600], [-500, 1500, -1800], { fov: 36, shift: 80 }),
  // between the parked cars, low: a shape in the shade of the gap and the bag on the road, face to face
  shapes: aim([190, 50, -40], [-140, 70, -380], { fov: 32, shift: 60 }),
  /* ── the scene (car at 50, far) ── */
  // above your bonnet, looking ahead down the street: the gap and the ball far ahead
  bonnet: aim([200, 30, 0], [0, 175, 100 * D_FAR + 120], { fov: 24, shift: 40 }),
  // the cabin, X-ray: you, eyes on the dashboard, the foot still
  cabin: aim(onCar([-20, 90, -10], D_FAR), onCar([-480, 300, -230], D_FAR), { fov: 34, shift: 60 }),
  /* ── your car stopped at D_HOME, on the halo of the wet road (« Trouve », « Alors… on l'ouvre », act 2) ── */
  front: aim([0, 82, NOSE_HOME + 120], [-330, 130, NOSE_HOME - 360], { fov: 34, shift: 90 }),
  exploded: aim([0, 105, NOSE_HOME + 140], [-447, 391, NOSE_HOME - 507], { fov: 38, shift: 60 }), // el ≈ 20 : le calculateur se voit (chef, cles-p2)
  radar: { ...P, ...CLOSE, tx: 0, ty: 80, tz: NOSE_HOME - 111, d: 110, az: -130, el: 12, fov: 34 },
  eye:   { ...P, ...CLOSE, tx: 0, ty: 188, tz: NOSE_HOME + 179, d: 100, az: -140, el: -4, fov: 34 },
  ecu:   { ...P, ...CLOSE, tx: 82, ty: 164, tz: NOSE_HOME + 159, d: 105, az: -140, el: 28, fov: 34 }, // EXPLODE.ecu [60, 100, 20]
  hydro: { ...P, ...CLOSE, tx: -92, ty: 150, tz: NOSE_HOME + 33, d: 95, az: -130, el: 18, fov: 34 },
  brakes: { ...aim(onCar([-66, 52, -158], D_HOME), onCar([-290, 150, -260], D_HOME), { fov: 32, shift: 110 }), ...CLOSE },
  /* ── the principle, the chute: the street from above, your car far, the pedestrian at the line ── */
  top: aim([0, 0, 1400], [-900, 3600, 3200], { fov: 36, shift: 120 }),
  /* ── repos: rolling, three-quarters behind and above; the pedal close ── */
  chase: aim(onCar([0, 80, 0], 14), onCar([-480, 380, 760], 14), { fov: 34, shift: 80 }),
  pedal: { ...aim(onCar(PEDALS.brake, D_HOME), onCar([-150, 95, -10], D_HOME), { fov: 32, shift: 120 }), ...CLOSE },
  /* ── act 3 ── */
  // the camera's eye, from behind the windscreen: the pedestrian ahead (and the bag beside it in the comment)
  camView: aim([GAP.x - 150, 55, -40], onCar(EYE.pos, D_HOME), { fov: 26, shift: 40 }),
  // the dashboard from behind your shoulder: the alert lamp, the menu
  dash: { ...aim(onCar(DASH.screen, D_HOME), onCar([-60, 135, 30], D_HOME), { fov: 34, shift: 80 }), ...CLOSE },
  // « …pile » : wide and low, three-quarters front: the nose dives, the child back at the kerb, the ball still rolling
  wideLow: aim([40, 60, NOSE_HOME - 80], [-596, 85, NOSE_HOME + 626], { fov: 30, shift: 70 }),
  /* ── abo, boucle: above the street, toward the sun; the loop comes down from there to POSE0 ── */
  sky: aim([0, 400, 3000], [300, 2600, -1600], { fov: 38, shift: 60 }),
};

/** What a cut back into the story sets, whatever came before: rain, the street solid, the system at rest in place,
 *  nothing of the principle. Positions, speeds, dives, lamps, the child and the ball are the act's. */
export const STAGED = {
  rain: 1, seen: 0, bag: 0, parked: 1, parkedXray: 0, fleet: 0, xray: 0, driver: 1, pedalMark: 0, warn: 0, screen: 0, toggle: 1,
  sys: 1, explode: 0, ecu: 0, beam: 0, cone: 0, wires: 0, flow: 0, cmd: 0, fluid: 0, lock: 0, box: 0, boxBag: 0, band: 0, dist: 0, tooShort: 0, learned: 0,
  gel: 0,
};
/** Your car stopped at D_HOME, whole, on its halo, nobody around (« Trouve ce qui l'a vu », « Alors… on l'ouvre »). */
export const HOME = {
  ...STAGED, drive: D_HOME, kmh: 0, ttc: -1, dive: 0, lamps: 0, clamp: 0, spray: 0, kid: 0, ball: 0, radar: 1, eye: 1,
  mood: 0, fx: 0, fy: 80, fz: NOSE_HOME + 200, fs: 600,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const rue = buildRue();
  const hero = buildVoiture({ role: "hero" });
  const parked = PARKED.map((p) => {
    const v = buildVoiture({ role: "parked", scale: p.k });
    v.root.position.set(p.x, 0, p.z);
    return v;
  });
  const sys = buildSysteme();
  hero.body.add(sys.root); // the system dives with the body
  scene.add(rue.group, hero.root, sys.ground, ...parked.map((v) => v.root));
  stage.grade.gel.set(0xff5b2e);
  const L = stage.lights;
  const sky = new THREE.Color(LIGHT.sky);
  const ground = new THREE.Color(LIGHT.ground);

  return {
    rue, hero, parked, sys,
    /** Every frame (and several times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const px = stage.pixelScale();
      rue.update(S, time, px);
      hero.update(S, time, px);
      for (let i = 0; i < parked.length; i++) parked[i].update(S, time, px);
      sys.update(S, time, px);
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, S.mood * 0.4);
      L.rim.intensity = Math.min(L.rim.intensity, 0.45);
      // the low sun (rue.js) does the modelling: the stage's key is a soft fill from the camera's side, the sky light
      // and the wet road's bounce do the rest
      L.key.intensity = LIGHT.key;
      L.hemi.intensity = LIGHT.hemi;
      L.hemi.color.copy(sky);
      L.hemi.groundColor.copy(ground);
      L.fill.intensity = LIGHT.fill;
      scene.fog.density = LIGHT.fog;
    },
  };
}
