// DOSSIER 066 — Pneus hiver : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by route.js, pneu.js, contact.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
//
// Two sets. The ROAD (route.js): a small mountain road on a frozen morning, packed snow, a crosswalk; two identical
// cars side by side seen like an X-ray (011's body), braking from 50 — YOURS on the left in summer tyres (signal
// rims), THE OTHER on the right in winter tyres (veille rims); their eight tyres are the only solid things on the
// road, with your four discs; a pedestrian of glass; a ruler on the snow. The BENCH: the winter tyre alone on its
// pool of light (pneu.js), standing on a plaque of snow (contact.js) — the tread band, its blocks, its sipes, its
// compound, the principle's two blocks and their thermometer, the section through the contact patch.
// The cut road → bench matches on the tyre: VIEW.tyreRoad and VIEW.whole frame it the same (the other car's front-left
// tyre on the road, the bench tyre at the origin, same d / az / el).
//
// Three colours. signal: the threat — your summer tyres' rims, your skid trails, your discs when they glow, the
// summer block that hardens. veille: the system alive — the winter tyres' rims, their sipes that open, the compound,
// the contact patches that hold the car, the mark on the sidewall. ink: the rest.
//
// THE STORY (docs/faits/066-pneus-hiver.md; a scenario, `sources` says so): 50 km/h on packed snow, the same car
// stops in ≈ 30 m on winter tyres, ≈ 49 m on summer ones (one test). Where the winter car is stopped, the summer car
// still rolls at ≈ 30 km/h (a calculation). The film is SLOWED on the road: positions and speeds are written by the
// acts on the voice (« Arrêtée », « Tu glisses dessus »), not by physics — the header shows the speeds the voice says.
// Nobody is hurt: the pedestrian is never touched. No brand anywhere.
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import { TYRE, MINE, OTHER, STOP, hubAt } from "./plan.js";
import { buildRoute } from "./route.js";
import { buildTyre } from "./pneu.js";
import { buildContact } from "./contact.js";
import { buildLieu, LIGHT } from "./lieu.js";

export const SET = { BENCH: 0, ROAD: 1 };
/** ≈ the radius of the system on the bench: sizes the bench, its light, its shadows. */
export const SIZE = 40;
/** The story's speed (said: « Tu freines à cinquante ») and the speed the summer car still has where the winter one
 *  stopped (said: « tu roules encore à trente »). */
export const KMH = 50;
export const KMH_LEFT = 30;

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` the lens on the CLOSE-UPS only (the poses that spread CLOSE) · `air` off (no backlight to justify it yet: the
 *  decor agent of route.js may try it on the headlamps, kept only on a net gain at 270 px) · `finish` the solids'
 *  surface (the tyres' rubber, the rim, the disc). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };
// every pose says its lens (0 a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { fov: 32, side: 0, roll: 0, drift: 0.3, dof: 0 };

// where the hubs are at the moments the acts frame them (plan.js hubAt: lane x, position in metres, hub)
const [MFX, MFY, MFZ] = hubAt(MINE.x, STOP.start, "FL"); // your front-left tyre, first frame
const [OFX, OFY, OFZ] = hubAt(OTHER.x, STOP.start, "FL"); // the other's front-left tyre, first frame
const [OSX, OSY, OSZ] = hubAt(OTHER.x, STOP.other, "FL"); // the other's front-left tyre, stopped at the edge
const [MEX, MEY, MEZ] = hubAt(MINE.x, STOP.winter, "FL"); // your front-left tyre, at the edge (promesse; the replay's stop)

// The first frame is the hook, « Tu freines à cinquante : ta voiture continue. » PROVISIONAL (candidate b, « la roue »,
// set on BOUCHONS): low behind-left of YOUR front-left tyre, looking ahead — the tyre big and solid on the lit snow,
// its signal rim, the spray it throws, the crosswalk's bands ahead; through your glass car, the other one and its
// veille tyres. The planche of the candidates (docs/066-actes.md, « La première image ») chooses; pasted here before
// the acts are staged.
export const POSE0 = { tx: MFX, ty: 32, tz: MFZ, d: 330, az: -30, el: 3, fov: 40, shift: 120, side: 0, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.ROAD,
  /* ── the road (route.js) ── */
  shell: 1, //     the X-ray of the cars and the road's lines: glass, fine lines (0–1)
  mine: STOP.start, // your car's nose, metres BEFORE the crosswalk's near edge (− beyond it)
  other: STOP.start, // the other car's nose, same
  kmh: KMH, //     your speed — the header's big readout (and how fast your wheels turn, the spray)
  kmhOther: KMH, // the other's speed — the header's second readout
  dipMine: 1, //   your car dives on its nose (braking: ≈ 1.5° at 1; 0 level)
  dipOther: 1, //  the other's dive
  lamps: 1, //     both cars' brake lights (0–1)
  skid: 1, //      your front tyres throw snow (spray) and leave signal trails on the snow behind them (0–1)
  gripMine: 0, //  your tyres: 0 summer (signal rims) → 1 winter (veille rims). The other's are always winter
  otherOn: 1, //   the other car shown (0–1)
  walk: 0, //      the pedestrian's way across (0 left bank → 1 right bank; your lane at ≈ 0.33)
  walker: 0, //    the pedestrian shown (0–1)
  ruler: 0, //     the ruler on the snow (0–1: it draws from rulerA to rulerB)
  rulerA: 0, //    where it starts (metres, as a nose position)
  rulerB: STOP.summer, // where it ends
  discs: 0, //     your four discs glow signal (the brakes squeeze the wheels: chute) (0–1)
  patches: 0, //   your four contact patches glow veille under the car (chute) (0–1)
  markMine: 0, //  an empty frame lit on your front-left tyre's sidewall, where the mark would be (promesse) (0–1)
  flakes: 1, //    a few flakes falling, streaks in the lamps' light (0–1)
  /* ── the bench: the tyre (pneu.js) ── */
  tyre: 1, //      the tyre shown (0–1: it fades out for the strip and the principle)
  explode: 0, //   0 whole → 1 the carcass and sidewalls rise and part, the tread band stays on the snow
  litTread: 0, //  the tread band glows faintly veille (named) (0–1)
  rim: 0, //       the rim, the disc and the caliper inside (repos) (0–1)
  rolled: 0, //    metres rolled on the bench: the tyre turns (roll / r), the snow slides under it (contact.js reads it)
  clamp: 0, //     the caliper's pads squeeze the disc, it glows faintly signal (0–1)
  press: 0, //     the tyre presses on the snow: its patch flattens, the snow under it is crushed (contact.js reads it)
  sipes: 0, //     the sipes of the blocks IN the contact patch open into edges that bite (veille) — rolling, a block opens
  //               as it enters the patch and closes as it leaves (0–1)
  hug: 0, //       the rubber of the blocks in the patch molds into every bump (plan.js bumpAt) (0–1)
  lean: 0, //      the blocks in the patch lie down, sheared by the braking (0–1)
  cutaway: 0, //   the section: the near half (−x) of the tyre cut away along its mid-plane (0–1)
  frame: 0, //     an empty frame lit on the outer sidewall, where the mark is (0–1)
  mark: 0, //      the mark fills it: the snowflake in the three-peak mountain, veille (0–1)
  twin: 0, //      the duel's twin: a summer tyre behind, smooth sidewall, signal rim (0–1)
  /* ── the bench: the snow and the blocks (contact.js) ── */
  slab: 0, //      the plaque of packed snow under the tyre (0–1)
  strip: 0, //     the flat strip of tread at the contact patch (0–1)
  spread: 0, //    its blocks part: the grooves between them open (0–1)
  solo: 0, //      the hero block alone, lifted and grown; the others fade (0–1)
  litSipes: 0, //  the hero block's sipes glow veille (named) (0–1)
  core: 0, //      the compound: a cube pulled out of the hero block's heart, its silica grains (0–1)
  pair: 0, //      the principle's two blocks on the bumpy snow, and the thermometer (0–1)
  squeeze: 0, //   both blocks pressed down: they mold into the bumps (0–1)
  cold: 0, //      the summer block hardens (signal): it lifts onto the bumps' tops only (0–1)
  slip: 0, //      the summer block slides along the snow (0 → 1 ≈ a block's length)
  temp: 1, //      the thermometer: 1 warm (over the mark) → 0 cold (under it)
  /* ── the light ── */
  // what it stands around (`fx, fy, fz`) and `fs` its size; `mood` 0 veille → 1 signal (held frank: 0 or 1);
  // `gel` a signal light over the whole scene (it multiplies: black stays black); the bench's pool and grid
  fx: MFX, fy: 40, fz: MFZ - 300, fs: 900, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

/** The poses one act hands to the next (complete: nothing is inherited across a cut). Starting points set on BOUCHONS:
 *  the decor agents give better ones in their journals (docs/journal/066-route.md, 066-pneu.md, 066-contact.md). */
export const VIEW = {
  hook: POSE0,
  /* ── the road ── */
  // the four candidates of the first frame (docs/066-actes.md): a « les bandes », b « la roue » (POSE0), c « l'autre roue », d « la carte »
  bands: { ...P, tx: -40, ty: 55, tz: 100 * STOP.start, d: 650, az: -170, el: -1, fov: 30, shift: 110 },
  otherWheel: { ...P, tx: OFX, ty: 32, tz: OFZ, d: 380, az: -15, el: 4, fov: 40, shift: 120 },
  map: { ...P, tx: -40, ty: 0, tz: 500, d: 3000, az: -35, el: 30, fov: 36, shift: 80 },
  // promesse: along your car to its front-left tyre, its sidewall three-quarters (where the empty frame lights)
  mineTyre: { ...P, ...CLOSE, tx: MEX, ty: MEY, tz: MEZ, d: 170, az: -125, el: 10 },
  // the scene, from three-quarters behind and above: the other stopped at the edge, you on the crosswalk, the
  // pedestrian in your lane, the ruler running on beyond the crosswalk to where you would stop
  scene: { ...P, tx: -60, ty: 0, tz: -500, d: 2000, az: -28, el: 24, fov: 36, shift: 100 },
  // « …tient dans un pneu » : the other's front-left tyre, stopped at the edge — the cut to the bench matches on it
  tyreRoad: { ...P, tx: OSX, ty: OSY, tz: OSZ, d: 330, az: -150, el: 10, shift: 160 },
  // réponse: your car stopped at the edge (winter tyres), the pedestrian crossing in front of the bonnet
  stop: { ...P, tx: MINE.x, ty: 60, tz: -150, d: 950, az: -150, el: 8, fov: 34, shift: 110 },
  // chute: your car stopped, X-ray, three-quarters from behind-left and above: its four discs, its four patches
  chute: { ...P, tx: MINE.x, ty: 40, tz: 235, d: 820, az: -50, el: 26, fov: 34, shift: 120 },
  // like: your car drives off up the climb toward the station
  climb: { ...P, tx: MINE.x, ty: 200, tz: -3000, d: 3200, az: -20, el: 14, fov: 40, shift: 100 },
  /* ── the bench (the tyre's contact point at the origin, its centre at y = TYRE.r) ── */
  // « Alors… » : the whole tyre, three-quarters, on its halo — the same framing as tyreRoad
  whole: { ...P, tx: 0, ty: TYRE.r, tz: 0, d: 330, az: -150, el: 10, shift: 160 },
  // « on l'ouvre » : the carcass and sidewalls risen and parted, the tread band on the snow
  exploded: { ...P, tx: 10, ty: 40, tz: 0, d: 400, az: -162, el: 18, shift: 160 },
  // the band's bottom on the snow (« touche la neige par sa bande de roulement »)
  contact: { ...P, ...CLOSE, tx: 0, ty: 12, tz: -6, d: 200, az: -160, el: 14, shift: 160 },
  // the strip of blocks, parted (pavés, rainures)
  strip: { ...P, ...CLOSE, tx: 0, ty: 1, tz: 0, d: 70, az: -130, el: 34, shift: 160 },
  // the hero block alone, grown (lamelles) — and the compound beside it (gomme)
  block: { ...P, ...CLOSE, tx: 0, ty: 4, tz: 0, d: 42, az: -135, el: 22, shift: 160 },
  core: { ...P, ...CLOSE, tx: -3.5, ty: 9, tz: 0, d: 26, az: -125, el: 16, shift: 160 },
  // the principle: the two blocks on the bumpy snow, in profile (from −x)
  pair: { ...P, ...CLOSE, tx: 0, ty: 3, tz: 46, d: 70, az: -90, el: 6, shift: 160 },
  // repos: the tyre with its rim and disc, rolling, from the side at ground level
  rolling: { ...P, tx: 0, ty: 30, tz: 0, d: 300, az: -90, el: 3, shift: 160 },
  // réponse: the section through the contact patch, close, from the cut side
  section: { ...P, ...CLOSE, tx: 0, ty: 0.5, tz: 0, d: 28, az: -90, el: 4, shift: 160 },
  // comment: the outer sidewall close, the mark's place
  flank: { ...P, ...CLOSE, tx: -11.6, ty: 58, tz: -17, d: 75, az: -112, el: 6, shift: 160 },
  // the duel: the two tyres, the hero in front, the twin behind
  duel: { ...P, tx: -TYRE.w / 2, ty: TYRE.r, tz: 45, d: 420, az: -105, el: 8, shift: 160 },
};

/** What a cut to the bench sets, whatever came before: the tyre whole, alone, at rest. The road's numbers keep their
 *  story values (the header goes on reading the cars). */
export const BENCHED = {
  tyre: 1, explode: 0, rolled: 0, litTread: 0, rim: 0, clamp: 0, press: 0, sipes: 0, hug: 0, lean: 0, cutaway: 0, frame: 0, mark: 0, twin: 0,
  slab: 0, strip: 0, spread: 0, solo: 0, litSipes: 0, core: 0, pair: 0, squeeze: 0, cold: 0, slip: 0, temp: 1,
  mood: 0, gel: 0, pool: 0.2, grid: 0.16, fx: 0, fy: TYRE.r, fz: 0, fs: SIZE,
};
/** What a cut to the road sets: the morning, the X-ray, both cars on, nothing glowing. Positions, speeds, dives,
 *  lamps, skid, grip, the pedestrian and the ruler are the act's. */
export const STAGED = {
  shell: 1, otherOn: 1, discs: 0, patches: 0, markMine: 0, flakes: 1, mood: 1, gel: 0, fx: MINE.x, fy: 40, fz: 0, fs: 900,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const route = buildRoute();
  const tyre = buildTyre();
  const contact = buildContact();
  const road = new THREE.Group();
  road.add(route.group);
  const bench = makeBench(SIZE);
  // the bench is a PLACE (lieu.js): a field of packed snow, mountains, a low sun — no studio floor, no grid, no pool
  const lieu = buildLieu();
  bench.surface.group.visible = false;
  bench.pool.mesh.visible = false;
  bench.group.add(tyre.root, contact.root, lieu.group); // all at the bench's origin: the contact point
  scene.add(road, bench.group);
  stage.grade.gel.set(0xff5b2e);
  // the stage's lights as the road has them: the bench turns them into a sky light under its sun, the road gets them back
  const L = stage.lights;
  const ROADL = { key: L.key.intensity, hemi: L.hemi.intensity, sky: L.hemi.color.clone(), ground: L.hemi.groundColor.clone(), fill: L.fill.intensity };
  const BENCHL = { sky: new THREE.Color(LIGHT.sky), ground: new THREE.Color(LIGHT.ground) };

  return {
    route, tyre, contact, bench, lieu,
    /** Every frame (and several times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const onBench = S.set === SET.BENCH;
      const px = stage.pixelScale();
      road.visible = !onBench;
      bench.group.visible = onBench;
      if (onBench) {
        tyre.update(S, time, px);
        contact.update(S, time, px);
        lieu.update(S);
      } else {
        route.update(S, time, px);
      }
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, onBench ? 0 : S.mood * 0.5);
      if (onBench) {
        L.key.intensity = LIGHT.key;
        L.hemi.intensity = LIGHT.hemi;
        L.hemi.color.copy(BENCHL.sky);
        L.hemi.groundColor.copy(BENCHL.ground);
        L.fill.intensity = LIGHT.fill;
        L.rim.intensity *= LIGHT.rim; // setMood keeps its colour (mood); the sun does the modelling
      } else {
        L.key.intensity = ROADL.key;
        L.hemi.intensity = ROADL.hemi;
        L.hemi.color.copy(ROADL.sky);
        L.hemi.groundColor.copy(ROADL.ground);
        L.fill.intensity = ROADL.fill;
      }
      scene.fog.density = onBench ? 0.3 * bench.fog(stage.cam.d) : 0.00008;
    },
  };
}
