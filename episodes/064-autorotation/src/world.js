// DOSSIER 064 — Hélicoptère sans moteur : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by col.js, helico.js and model.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// Two sets. The SCENE: a col of the Alps at ≈ 2 000 m at the end of the day (col.js: the saddle, its grass, the ridges,
// the rock wall in shadow, far crests, the sky), and an AS350 seen like an X-ray (helico.js: its glass airframe, its
// skids, the four people inside, the smoke from the engine, the air rising through the disc) — solid in all that glass
// only the system (model.js): the collective lever, the linkage, the swashplate, the rotor head and its three blades,
// the mast, the main gearbox (BTP), the freewheel, the engine, and the dual tachometer on the panel. The BENCH: that same
// chain alone on its pool of light, blades cut short (a maquette). ONE object, re-parented: the cut matches on it.
// Three colours. signal is the threat: the smoke and the detonation, the rotor that stalls (nr < 0.88: the disc and the
// NR needle), the ground coming at you. veille is the system alive: the freewheel, the rising air that turns the rotor,
// the green of the gauge, the blades' energy ring, the lever pushed down in time. ink is the rest.
//
// THE STORY (docs/faits/064-autorotation.md, BEA2019-0585, reconstituted — `sources` says so): an AS350 B2 over the Alps,
// you and three passengers. The engine quits. The freewheel lets the rotor go on alone; the lever goes DOWN, the blades
// flatten, the helicopter comes down at 7 to 10 m/s, and the air rising through the disc keeps the rotor turning. Just
// above the ground the lever comes UP: the blades' momentum cushions the touchdown, the skids slide on the grass.
// Four on board, nobody hurt. NEVER SHOWN: the disc touching the tail boom at the flare (BEA § 3), the helicopter
// dropping like a stone, the rotor stopping in flight, the pilot judged. The landing is not a show-room landing:
// the skids slide, grass and stones fly.
//
// THE HELICOPTER STAYS AT THE ORIGIN, THE GROUND MOVES (plan.js): `alt` metres under the skids, `travel` metres flown.
// THE ROTOR TURNS BY THE ACTS: `rotor` is its angle in turns, the acts make it grow with `nr` (turnsOver below), in
// the same tween, `ease: "none"`. A rotor that does not move is a rotor that has stopped: never leave it still in the
// air. ROTOR_SPIN is the APPARENT speed at nr 1 (the stage's sixteen samples a frame smear it into a readable blur;
// the true ≈ 6.5 turns a second would strobe).
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import {
  DEG, AIRFRAME, SKIDS, TAIL_ROTOR, SEATS, DOOR, ROTOR, MAST, SWASH, BTP, SHAFT, FREEWHEEL, ENGINE, COWL, LEVER, LINKAGE,
  GAUGE, BENCH, SYSTEM, COL, FLIGHT,
} from "./plan.js";
import { buildSystem } from "./model.js";
import { buildHelico } from "./helico.js";
import { buildCol } from "./col.js";

export const SET = { BENCH: 0, SCENE: 1 };
/** ≈ the radius of the system on the bench: sizes the bench, its light, its shadows. */
export const SIZE = BENCH.size;
/** The rotor's apparent speed at nr 1, turns per film second. */
export const ROTOR_SPIN = 1.5;
/** The turns the rotor gains while nr goes linearly from nr0 to nr1 over `seconds`: an act that ramps `nr` over a shot
 *  moves `rotor` by this much in the same tween ("none" when nr0 ≈ nr1, "power1.out" when it falls). */
export const turnsOver = (nr0, nr1, seconds) => ((nr0 + nr1) / 2) * ROTOR_SPIN * seconds;
/** benchCut's origin: where the system stands in the scene, relative to where it stands on the bench (BENCH.at). */
export const BENCHCUT_ORIGIN = [-BENCH.at[0], -BENCH.at[1], -BENCH.at[2]];
/** NR under this reads as a stall: the disc and the NR needle turn signal (model.js) — held frank by the acts. */
export const NR_LOW = 0.88;

const [CX, CY, CZ] = SYSTEM.centre;
const [BX, BY, BZ] = BENCH.at;
/** Aim at a point of the helicopter's frame (scene, nose 0) — or the same point on the bench. */
const T = (x, y, z) => ({ tx: x, ty: y, tz: z });
const B = (x, y, z) => ({ tx: x + BX, ty: y + BY, tz: z + BZ });

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE); `air` off (no net gain shown yet); `finish` on the solids. */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

// The first frame is the hook, « Ton moteur lâche » : low in the col's grass, under and in front of the helicopter, looking
// up at it from the front-left — the AS350 solid (skin 1), its glass bubble, the smoke from the cowling, the four people in the
// bubble, the blurred disc, the rock wall in shadow behind it. PROVISIONAL (candidate A, set on stubs): the planche of
// four candidates (docs/064-actes.md) chooses it, and it is pasted here before the acts are staged.
export const POSE0 = { tx: -50, ty: 150, tz: 0, d: 950, az: -38, el: -22, fov: 50, shift: 20, side: 0, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.SCENE,
  /* ── the scene: the col (col.js) and the helicopter around the system (helico.js) ── */
  alt: 9, // (image 0, A4) metres from the skids down to the grass (the ground moves: y = −alt·100)
  travel: 0, //    metres flown forward along the col (the ground slides +x under the nose); grows with the descent
  nose: 0, //      the helicopter's attitude, degrees nose-UP (the flare: ≈ 12 at most; 0 in flight)
  shell: 1, //     the X-ray of the airframe and the col's lines (0–1); the system stays solid when it falls
  skin: 1, //      the airframe's paint: 1 SOLID (light, lit by the low sun: boom, cowlings, belly, doors — the bubble stays glass)
  //               → 0 all glass (the X-ray that shows the system inside). Outside shots 1; the system in the helicopter 0
  crew: 1, //      the four people in the cabin, solid silhouettes (0–1); the pilot's left hand rides the lever
  door: 0, //      the left front door: 0 shut → 1 open (the comment's duel; the like)
  out: 0, //       the four people step out and stand on the grass beside the helicopter (0 seated → 1 out) — the like
  smoke: 1, //     black smoke from the engine cowling, signal-lit at its root (0–1)
  blast: 0, //     the detonation: a flash and a puff at the cowling (0 → 1 → 0 in ≈ 0.3 s)
  flow: 0, //      the air rising through the disc, veille arrows from the ground up through the blades (0–1)
  skid: 0, //      the touchdown slide: the furrows in the grass, grass and stones thrown (0 → 1 along COL.slide)
  threat: 0, //    the ground coming at you: the col's lines near the landing spot turn signal (0–1, held frank)
  /* ── the system (model.js) ── */
  lever: 0.55, //  the collective: 0 DOWN (bottom stop) … 1 UP. The blades' pitch follows it (all three at once)
  ghost: 0, //     a ghost of the lever (and a veille arrow along its travel) showing the gesture to come (0–1)
  ghostAt: 0, //   where the ghost lever stands (same scale as `lever`)
  rotor: 0, //     the rotor's angle, in TURNS (it grows: turnsOver); the freewheel's rotor side turns with it
  nr: 1, //        rotor speed, fraction of nominal: the blur, the NR needle; under NR_LOW the disc and the needle go signal
  n2: 0.7, //      engine (free turbine) speed, fraction of nominal: the N2 needle, the engine's shaft
  slip: 0, //      turns the engine side of the freewheel has fallen behind the rotor side (0 while it drives; grows once it lets go)
  clutch: 0, //    the freewheel: 1 engaged (rollers wedged between the rings, veille) → 0 released (rollers free)
  section: 0, //   the freewheel and the BTP cut open (0–1): the rings and the rollers seen
  gauge: 0, //     the dual tachometer, big beside the freewheel on the bench (0–1); in the cockpit it is always on the panel
  explode: 0, //   on the bench: 0 assembled → 1 the chain apart, in ONE vertical frame
  litLever: 0, litBlades: 0, litBox: 0, litWheel: 0, litEngine: 0, // the part the voice names glows faintly veille
  ring: 0, //      the blades' energy: a veille ring around the disc (0–1 shown) …
  energy: 1, //    … and how full it is (1 → 0 as the cushion spends it)
  /* ── the header (main.js) ── */
  clock: 0, //     story seconds since the engine quit (the header's chrono). Never written as text: the act moves it
  vz: 2, //        the descent, m/s (the header's second readout): ≈ 8–9 in autorotation, ≈ 1 at the touchdown
  /* ── the light ── */
  // what it stands around (fx, fy, fz) and its size fs; mood 0 veille → 1 signal (held frank); gel; the bench's pool and grid
  fx: CX, fy: CY, fz: CZ, fs: 900, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

// every pose says its lens (0, a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { fov: 30, side: 0, roll: 0, drift: 0.3, dof: 0 };
/** The poses (complete). Starting points set on STUBS: the sets' journals give better ones (docs/journal/064-*.md). */
export const VIEW = {
  hook: POSE0,
  /* ── the scene (helicopter frame, nose 0) ── */
  // high above the helicopter, front-left, looking down past it at the mountain far below (alt ≈ FLIGHT.cruise)
  above: { ...P, ...T(-60, 120, 0), d: 1500, az: -55, el: 48, fov: 44, shift: 120 },
  // big and wide: the helicopter over the mountains, from the left, a little below (alt cruise or descent)
  wide: { ...P, ...T(0, 180, 0), d: 3400, az: -35, el: -4, fov: 38, shift: 140 },
  // the cabin from the rear-left, through the glass: the pilot, the three passengers
  cabin: { ...P, ...T(-90, 130, 0), d: 620, az: 55, el: 20, fov: 36, shift: 120 },
  // the collective and the pilot's left hand, through the bubble from the front-left
  lever: { ...P, ...CLOSE, ...T(-118, 82, -8), d: 190, az: -80, el: 42, fov: 30, shift: 100 },
  // under the belly: the skids from below, no wheel, the ground coming up (« avec quoi ? »)
  belly: { ...P, ...T(-30, 10, 0), d: 700, az: -30, el: -38, fov: 40, shift: 130 },
  // the rotor head and the three blades, from the front-left, a little above
  head: { ...P, ...CLOSE, ...T(0, 300, 0), d: 420, az: -40, el: 18, fov: 32, shift: 120 },
  // the rotor in profile, big: the disc edge-on, the air rising through it (the principle)
  profile: { ...P, ...T(0, 240, 0), d: 3000, az: 0, el: 8, fov: 34, shift: 140 },
  // the dual tachometer on the panel, over the pilot's shoulder
  panel: { ...P, ...CLOSE, ...T(GAUGE.panel.at[0], GAUGE.panel.at[1], GAUGE.panel.at[2]), d: 70, az: 70, el: 18, fov: 30, shift: 100 },
  // the whole system in the helicopter, the airframe dim (shell ≈ 0.35): act 2 cuts to the bench from it (benchCut)
  system: { ...P, ...T(CX, CY, CZ), d: 1000, az: -38, el: 18, fov: 32, shift: 90 },
  // the freewheel IN the helicopter (skin 0, section 1): the same framing as wheelBench, in place
  wheelIn: { ...P, ...CLOSE, ...T(FREEWHEEL.at[0], FREEWHEEL.at[1] + 40, FREEWHEEL.at[2] + 20), d: 230, az: -35, el: 14, shift: 120 },
  // the left front door, from the front-left (the comment's duel: it opens, it shuts)
  door: { ...P, ...T(-130, 110, 110), d: 900, az: -60, el: 35, fov: 34, shift: 0 },
  // the landing, low from the front-left: the skids on the grass, the slide
  ground: { ...P, ...T(-40, 110, 0), d: 1600, az: -62, el: 4, fov: 36, shift: 150 },
  // from behind-left: the four people (on board, then out on the grass)
  rear: { ...P, ...T(-60, 120, 120), d: 1000, az: 60, el: 10, fov: 36, shift: 140 },
  /* ── on the bench (the system's root at BENCH.at: aim with B) ── */
  whole: { ...P, ...B(45, 185, 0), d: 760, az: -38, el: 20, fov: 32, shift: 110 },
  exploded: { ...P, ...B(35, 230, 20), d: 1050, az: -38, el: 22, fov: 32, shift: 0 },
  leverBench: { ...P, ...CLOSE, ...B(-100, 80, -8), d: 260, az: -50, el: 24, shift: 130 },
  headBench: { ...P, ...CLOSE, ...B(0, 285, 0), d: 380, az: -40, el: 20, shift: 130 },
  boxBench: { ...P, ...CLOSE, ...B(BTP.at[0], BTP.at[1], BTP.at[2]), d: 320, az: -40, el: 18, shift: 130 },
  wheelBench: { ...P, ...CLOSE, ...B(84, 233, 14), d: 250, az: -35, el: 14, shift: 110 },
  engineBench: { ...P, ...CLOSE, ...B(150, 215, 0), d: 420, az: -30, el: 16, shift: 130 },
};

/** What a cut to the bench sets, whatever came before: the chain whole, at rest, the airframe and the col gone.
 *  `lever`, `rotor`, `nr`, `n2`, `slip`, `clutch`, `clock`, `vz` keep the act's values (the header reads them). */
export const BENCHED = {
  shell: 0, skin: 0, crew: 0, door: 0, out: 0, smoke: 0, blast: 0, flow: 0, skid: 0, threat: 0, ghost: 0, section: 0, gauge: 0, explode: 0,
  litLever: 0, litBlades: 0, litBox: 0, litWheel: 0, litEngine: 0, ring: 0, energy: 1,
  mood: 0, gel: 0, pool: 0.2, grid: 0.16, fx: CX + BX, fy: CY + BY, fz: CZ + BZ, fs: SIZE,
};
/** What a cut to the scene sets: the col, the helicopter in its glass, the four on board, the system solid inside.
 *  `alt`, `travel`, `nose`, `lever`, `rotor`, `nr`, `n2`, `slip`, `clutch`, `smoke`, `clock`, `vz` are the act's. */
export const STAGED = {
  shell: 1, skin: 1, crew: 1, door: 0, out: 0, blast: 0, flow: 0, skid: 0, threat: 0, ghost: 0, section: 0, gauge: 0, explode: 0,
  litLever: 0, litBlades: 0, litBox: 0, litWheel: 0, litEngine: 0, ring: 0, energy: 1,
  mood: 1, gel: 0, fx: CX, fy: CY, fz: CZ, fs: 900,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const col = buildCol();
  const helico = buildHelico();
  const system = buildSystem();
  const set = new THREE.Group(); // the scene: the col (it moves under the helicopter) and the helicopter
  const craft = new THREE.Group(); // the helicopter's frame: turned by `nose` about the mast's foot
  craft.add(helico.group);
  set.add(col.group, craft);
  const bench = makeBench(SIZE);
  const benchMount = new THREE.Group();
  benchMount.position.set(BX, BY, BZ);
  bench.group.add(benchMount);
  scene.add(set, bench.group);
  stage.grade.gel.set(0xff5b2e);

  const SP = { bench: 0, lever: 0, ghost: 0, ghostAt: 0, rotor: 0, nr: 1, n2: 1, slip: 0, clutch: 1, section: 0, gauge: 0, explode: 0,
    litLever: 0, litBlades: 0, litBox: 0, litWheel: 0, litEngine: 0, ring: 0, energy: 1, mood: 0, shell: 1 };
  const HP = { shell: 1, skin: 1, crew: 1, door: 0, out: 0, smoke: 0, blast: 0, flow: 0, lever: 0, nr: 1, rotor: 0, alt: 0, mood: 0 };
  const CP = { shell: 1, alt: 0, travel: 0, threat: 0, skid: 0, nr: 1, rotor: 0, mood: 0 };

  return {
    col, helico, system, bench, set,
    /** Every frame (and several times per frame: it depends on S and `time` only — nothing allocated). */
    apply(S, time) {
      const onBench = S.set === SET.BENCH;
      const px = stage.pixelScale();
      bench.group.visible = onBench;
      set.visible = !onBench;
      craft.rotation.z = -S.nose * DEG; // nose −x goes UP when `nose` grows
      const home = onBench ? benchMount : craft;
      if (system.root.parent !== home) home.add(system.root);

      SP.bench = onBench ? 1 : 0; SP.lever = S.lever; SP.ghost = S.ghost; SP.ghostAt = S.ghostAt; SP.rotor = S.rotor;
      SP.nr = S.nr; SP.n2 = S.n2; SP.slip = S.slip; SP.clutch = S.clutch; SP.section = S.section; SP.gauge = S.gauge;
      SP.explode = onBench ? S.explode : 0; SP.litLever = S.litLever; SP.litBlades = S.litBlades; SP.litBox = S.litBox;
      SP.litWheel = S.litWheel; SP.litEngine = S.litEngine; SP.ring = S.ring; SP.energy = S.energy; SP.mood = S.mood;
      SP.shell = onBench ? 0 : S.shell;
      system.update(SP, time, px);

      if (onBench) {
        bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
      } else {
        HP.shell = S.shell; HP.skin = S.skin; HP.crew = S.crew; HP.door = S.door; HP.out = S.out; HP.smoke = S.smoke; HP.blast = S.blast;
        HP.flow = S.flow; HP.lever = S.lever; HP.nr = S.nr; HP.rotor = S.rotor; HP.alt = S.alt; HP.mood = S.mood;
        helico.update(HP, time, px);
        CP.shell = S.shell; CP.alt = S.alt; CP.travel = S.travel; CP.threat = S.threat; CP.skid = S.skid; CP.nr = S.nr;
        CP.rotor = S.rotor; CP.mood = S.mood;
        col.update(CP, time, px);
      }
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, onBench ? 0 : S.mood * 0.3);
      const d = stage.pose?.d ?? stage.cam.d;
      scene.fog.density = onBench ? bench.fog(d) : 0.00003;
    },
  };
}

export {
  DEG, AIRFRAME, SKIDS, TAIL_ROTOR, SEATS, DOOR, ROTOR, MAST, SWASH, BTP, SHAFT, FREEWHEEL, ENGINE, COWL, LEVER, LINKAGE,
  GAUGE, BENCH, SYSTEM, COL, FLIGHT,
};
