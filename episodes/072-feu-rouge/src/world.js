// DOSSIER 072 — Feu rouge : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by carrefour.js, detection.js, vehicules.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
//
// ONE PLACE, a real one (docs/standard-064.md): a city crossroads at night, one in the morning, empty — dry asphalt
// with its grain, the white stop line, the crosswalk, kerbs and pavements, façades with a few lit windows, LED street
// lamps in warm white (carrefour.js). THE HEROES are recognised objects, SOLID and PAINTED: your car (067's compact,
// matte warm white, imported as is: vehicules.js), the traffic light's head on its mast (carrefour.js) and, in act 3,
// you on a city bike (vehicules.js). THE SYSTEM (detection.js) is solid metal and real matter: the asphalt plug with
// the copper wire in its groove, the lead, the draw pit, the duct, the grey cabinet at the corner and, inside it, the
// detector card (the heart) and the controller. X-RAY only to see UNDER the asphalt and INTO the cabinet (`dig`,
// `cut`, `cab`, `xray`), the time of a sentence or two, then back to solid. The plug is opened IN PLACE (no bench):
// the place sinks into the dark around it (`place`), the plug stands on its own halo (the stage's focus).
//
// Three colours. signal: the red lenses and their light, the clock while you wait, the detector's « rien ». veille:
//   the system alive — the wire lit when something is on it, the current, the field, the card, the pulse, the green
//   lenses, the metal it feels. ink: the rest. The lamps are warm white, NEVER orange (orange is the threat).
// NOTHING SUGGESTS GOING THROUGH THE RED (docs/faits/072-feu-rouge.md, « À ne pas dire »): every vehicle waits at
//   or before the line while the lens is red; nobody crosses until it is green.
import * as THREE from "three";
import { setMood } from "@kit/blocks.js";
import { LOOP, STORY, BIKE, CABINET, MASTS, SECTION } from "./plan.js";
import { buildCarrefour, LIGHT } from "./carrefour.js";
import { buildDetection } from "./detection.js";
import { buildVehicules } from "./vehicules.js";

/** ≈ the radius of what is filmed most (your car's front, the plug): sizes the stage's light and shadows. */
export const SIZE = 300;

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE) · `air` off until carrefour.js proves a net gain at 270 px
 *  on a lamp's contre-jour · `finish` the solids' surface (the cabinet, the card, the masts). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look
const CLOSE = { dof: LOOK.dof };
const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
const DEG = 180 / Math.PI;

/** A pose from what the camera looks at and where it stands (plan.js's frame). Pure: the acts may use it. */
export function aim([tx, ty, tz], [cx, cy, cz], extra = {}) {
  const dx = cx - tx, dy = cy - ty, dz = cz - tz;
  const d = Math.hypot(dx, dy, dz);
  return { ...P, tx, ty, tz, d: Math.round(d), az: Math.round(Math.atan2(dx, dz) * DEG), el: Math.round(Math.asin(dy / d) * DEG * 10) / 10, ...extra };
}
/** A point of a car's frame, in the crossroads, its nose at `drive` metres before the stop line. */
export const onCar = ([x, y, z], drive) => [x, y, z + 100 * drive + 235];

const HEAD = MASTS[0].head;
const LC = LOOP.centre;

// The first frame is the hook, « Tu arrives : ton feu passe au vert. » PROVISIONAL (candidate a, set on BOUCHONS):
// at tyre height on your right flank, behind the front wheel, looking forward and up — the wheel and the corner of
// your bonnet in the foreground, rolling onto the rectangle (lit veille under the tyre through the asphalt), the red
// head on its mast ahead and above. The planche of the four candidates (docs/072-actes.md, « La première image »)
// chooses; pasted here before the acts.
// Bouchons (planche .cache/planches/072/architecte/p2.jpg): the wheel at the left third, the red head on its mast at the
// right, the loop lit under the tyre; « éclairé » 14 % on grey volumes — the lamp and the headlamps must take it past 25.
export const POSE0 = { ...aim([110, 160, 60], [125, 8, 470], { fov: 60, shift: 30 }), drift: 0 }; // chef 10/12: candidate d "tyre" (32–37 % lit), the tyre huge, the red head beside the title

export const FIRST = {
  /* ── the story, the header ── */
  wait: 0, //        seconds stopped at the red (the header's clock): runs while someone waits, back to 0 at « Zéro »
  sense: 1.15, //    what the metal over the loop does to it: 0 nothing → 1 the detector's threshold → 1.3 a car; a
  //                 bike ≈ 0.15 (the header's « Détecteur »: « rien » under 1, « présence » from 1) — detection.js
  /* ── the place (carrefour.js) ── */
  go: 0, //          your approach's lights: 0 red → 1 green (« ton feu passe au vert »)
  place: 1, //       1 the whole crossroads → 0 only the plug's surroundings, in the dark (close-ups, the section)
  dig: 0.6, //       0 solid → 1 X-ray: the asphalt over the loop, the lead's cut, the pavement over the duct
  /* ── the system (detection.js) ── */
  explode: 0, //     the plug opens upward in cascade (mastic, wearing course, wire, lead)
  cut: 0, //         the plug's half toward the junction gone: the section (principle, climax)
  loop: 1, //        the wire alive, lit veille (the first frame: your tyre has just rolled onto it)
  flow: 0, //        the current running round the wire (0–1)
  field: 0, //       the field's rings round the wire (0–1)
  eddyY: 25, //      the height of the metal plane over the loop where the eddy whirls turn (cm)
  link: 0, //        a pulse along the lead, the pit, the duct, up to the card (0 → 1)
  cab: 0, //         the cabinet: solid grey → X-ray, its rack solid inside
  heart: 0, //       the detector card lit, veille: the heart
  trace: 0, //       the detector's trace (its frequency follows `sense`)
  notify: 0, //      a pulse from the detector to the controller: « il prévient le contrôleur » (0 → 1)
  tempo: 0, //       the controller's delay running out (0 → 1)
  /* ── the vehicles (vehicules.js) ── */
  drive: STORY.hook, // your car's nose, metres before the stop line (the wheels turn by the distance driven)
  car: 1, //         your car shown
  brake: 0, //       your brake lights and calipers
  drive2: 30, //     the second car's nose (metres before the line); far behind until « une voiture arrive derrière »
  car2: 0, //        the second car shown
  ride: 25, //       the bike's front tyre contact, metres before the line
  bike: 0, //        you on the bike, shown
  foot: 0, //        the cyclist's foot down (0 riding → 1 stopped, foot on the road)
  xray: 0, //        the cars' bodies (and the bike's paint): 0 painted solid → 1 glass
  metal: 0, //       the metal the loop feels, lit veille: the car's shell huge, the bike's rims and chain tiny
  ghost: 0, //       the people turn to glass silhouettes (« il ne voit personne »)
  /* ── the light ── */
  // what it stands around (`fx fy fz`) and `fs` its size; `mood` 0 veille → 1 signal (held frank: 0 or 1);
  // `gel` a signal light over the whole scene (it multiplies: black stays black)
  fx: 90, fy: 60, fz: 260, fs: 600, mood: 1, gel: 0,
};

const CAB = CABINET.pos;
/** The poses one act hands to the next (complete: nothing is inherited across a cut). ALL PROVISIONAL: set on
 *  BOUCHONS; the set agents give better ones in their journals (docs/journal/072-*.md). */
export const VIEW = {
  hook: POSE0,
  /* ── the four candidates of the first frame (docs/072-actes.md): a hook = POSE0, b grille, c chase, d tyre ── */
  grille: aim([40, 55, 250], [-150, 15, -40], { fov: 38, shift: 60 }), //      ahead-left, at the bumper: your car's face
  chase: aim([60, 60, -40], [-260, 330, 1100], { fov: 34, shift: 40 }), //     behind and above: the car rolls at the red
  tyre: { ...aim([110, 160, 60], [125, 8, 470], { fov: 60, shift: 30 }), drift: 0 }, //  at the tyre's foot: the tyre huge, the head high
  /* ── promesse: under the wheel, the section; then the cyclist alone at the line ── */
  under: aim([LC[0], 0, LC[2]], [-170, 60, -120], { fov: 36, shift: 70 }),
  /* ── the scene ── */
  junction: aim([-175, 0, -850], [350, 1700, 1500], { fov: 34, shift: 40 }), //   the whole crossroads, three-quarters high
  waiting: aim([0, 110, 150], [420, 220, 1100], { fov: 32, shift: 50 }), //          your car stopped short, the red ahead
  rect: aim([0, 0, 170], [-210, 28, 120], { fov: 40, shift: 80 }), //               at the asphalt: the rectangle in your beams
  /* ── act 2: the plug on its halo, opened in place ── */
  plug: aim([0, 0, 160], [-520, 330, 820], { fov: 34, shift: 60 }), //             az −40, el 22: three-quarters, close
  exploded: aim([0, 50, 160], [-560, 360, 860], { fov: 36, shift: 40 }), // the whole cascade within 440–1160
  route: aim([300, 0, -250], [-500, 900, 300], { fov: 38, shift: 60 }), //           the lead, the pit, the duct, the cabinet
  cabinet: aim([CAB[0], 110, CAB[2]], [-20, 200, -300], { fov: 34, shift: 60 }), //   the door's face, three-quarters
  card: { ...aim([392, 112, -470], [212, 145, -430], { fov: 34, shift: 0 }), ...CLOSE }, // card + controller + bus
  /* ── the principle, the climax, the chute: the section through the loop, seen from the junction ── */
  section: aim([0, 30, 160], [-90, 75, -480], { fov: 34, shift: 40 }),
  sectionSide: aim([75, 5, 160], [30, 35, -170], { fov: 34, shift: 30 }), // the wire in section, one side, its rings full frame
  /* ── repos: your car comes, the light turns green before it gets there ── */
  approach: aim([60, 100, 0], [-200, 260, 1500], { fov: 30, shift: 40 }),
  /* ── act 3: you on the bike ── */
  bikeBack: aim([100, 190, 0], [-150, 60, 620], { fov: 40, shift: 40 }), //           low behind you: your back, the red above
  both: aim([40, 110, 60], [-330, 240, 820], { fov: 34, shift: 50 }), //               the bike and the car behind, one green
  /* ── fin ── */
  metalView: aim([20, 60, 180], [-240, 30, -120], { fov: 36, shift: 60 }), //          low, X-ray: what the loop feels
  like: aim([BIKE.x, 110, 100], [300, 120, -300], { fov: 34, shift: 50 }), //          another angle: the cyclist waits
  sky: aim([-175, 600, -1500], [400, 900, 2500], { fov: 38, shift: 60 }), //           over the street: the next file's panel
};

/** The plug opened IN PLACE (« Alors… on l'ouvre », the exploded view, the principle): the place in the dark, the plug
 *  on its halo, nothing on the road. Not a bench: the name keeps the template's contract. */
export const BENCHED = {
  place: 0.12, dig: 0, explode: 0, cut: 0, loop: 0.4, flow: 0, field: 0, link: 0, cab: 0, heart: 0, trace: 0, notify: 0, tempo: 0,
  car: 0, car2: 0, bike: 0, xray: 0, metal: 0, ghost: 0, sense: 0, brake: 0,
  mood: 0, gel: 0, fx: LC[0], fy: 5, fz: LC[2], fs: 260,
};
/** What a cut back into the story sets, whatever came before: the crossroads whole and solid, the system at rest. The
 *  vehicles' positions, the lights (`go`), `wait`, `sense`, `loop` are the act's. */
export const STAGED = {
  place: 1, dig: 0, explode: 0, cut: 0, flow: 0, field: 0, link: 0, cab: 0, heart: 0, trace: 0, notify: 0, tempo: 0,
  xray: 0, metal: 0, ghost: 0, gel: 0,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const place = buildCarrefour();
  const sys = buildDetection();
  const veh = buildVehicules();
  scene.add(place.group, sys.group, veh.group);
  stage.grade.gel.set(0xff5b2e);
  const L = stage.lights;
  const sky = new THREE.Color(LIGHT.sky);
  const ground = new THREE.Color(LIGHT.ground);

  return {
    place, sys, veh,
    /** Every frame (and several times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const px = stage.pixelScale();
      place.update(S, time, px);
      sys.update(S, time, px);
      veh.update(S, time, px);
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, S.mood * 0.3 * (1 - S.place)); // in the real place the night stays neutral: a hot fog turned the whole street salmon
      // night: the street lamps and the head (carrefour.js) do the modelling; the stage's key is a soft moonless fill
      L.key.intensity = LIGHT.key;
      L.hemi.intensity = LIGHT.hemi;
      L.hemi.color.copy(sky);
      L.hemi.groundColor.copy(ground);
      L.fill.intensity = LIGHT.fill;
      L.rim.intensity = Math.min(L.rim.intensity, 0.12 + 0.3 * (1 - S.place));
      scene.fog.density = LIGHT.fog;
    },
  };
}
export { HEAD as HEAD_POS };
