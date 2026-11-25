// DOSSIER 054 — Démolition : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by tour.js, site.js and model.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// Two sets. The SITE, at true scale: the tower Kennedy at Loos (95 m, 28 storeys) seen like an X-ray, its ten mined
// levels, its fall; the perimeter of 200 m, the barrier, you, the residents, the shot-firer's post and the cable, the
// two neighbours, L06's town behind. The BENCH: the system alone on its pool of light, at human scale — ONE column of
// the ground floor, its three mine holes, the charges, the delay detonators, the bus and the leg wires, the line, the
// exploder. ONE object, re-parented: in the site the column stands in its slot of the tower (plan.js HERO), the
// exploder on the post's table; the cut to the bench (« Alors… on l'ouvre ») matches on the column.
// Three colours. signal is the threat: the charges before the firing (the menace in the walls), the wrong fall (the
// ghost that tips onto the neighbours), the detonator that would go too early, the flashes' tails. veille is the
// system alive: the ten mined levels and their delays, the line's impulse, the neighbours intact at the end. ink is
// the rest — the concrete, the weight, the 95 m.
//
// THE STORY (docs/faits/054-demolition.md and its contre-vérification): Loos, Sunday 20 July 2025, 11:30. The firing
// ORDER shown (bottom → top) and every part's place are a reconstruction (Amiens 2010); no delay in ms, no count, no
// mass per charge is ever written. The header's clock is the time of day the voice says (main.js).
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import { TOWER, HERO, BOX, SYSTEM, CRATE, POST, PERIMETER, YOU, MINED, levelY } from "./plan.js";
import { buildSystem } from "./model.js";
import { buildTour } from "./tour.js";
import { buildSite } from "./site.js";
import { dressDemolition } from "./habillage.js";

export const SET = { BENCH: 0, SITE: 1 };
/** ≈ the radius of the system on the bench: sizes the bench, its light, its shadows. */
export const SIZE = SYSTEM.size;
const [CX, CY, CZ] = SYSTEM.centre;

/** The studio (kit/lib/stage.js, docs/recette-agents.md « Les options du plateau »). ONE line switches it off.
 *  `dof` the lens on the CLOSE-UPS only (the bench's poses that spread CLOSE): the tower and the site stay sharp
 *  everywhere (dof 0) — at 200 m everything must read from edge to edge. `air` off (no gain shown yet). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

// The first frame is the hook, « Devant toi, la tour plie. » — PROVISIONAL (candidate A of docs/054-actes.md): from
// behind the barrier, low, the barrier and you in the foreground, the tower filling the frame, ALREADY coming down:
// its three lowest mined levels have fired (fire 0.3), the base folds (fall 0.06), the dust rolls out. The planche of
// four candidates chooses; the chosen one is pasted here (and in FIRST) before the acts are staged.
// image 0 = candidate B « au pied » (planche .cache/planches/054/image0c.jpg, 21/11): 40 m from the facade, ground level, two faces,
// the row of firing charges at y ≈ 1 160 above the captions, the whole mass coming down toward the lens
export const POSE0 = { tx: -700, ty: 3000, tz: 800, d: 6400, az: -30, el: -30, fov: 54, shift: 520, side: 0, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.SITE,
  /* ── the tower (tour.js) ── */
  shell: 1, //     the X-ray of the tower and the neighbours (0–1)
  fall: 0.06, //   0 standing → 1 down, in its footprint (the ONE number of the collapse; the acts pace it on the words)
  fire: 0.3, //    0 → 1 the firing runs up the ten mined levels (a level flashes when fire passes its rank / 10)
  dust: 0.15, //   the dust rolling out of the fired levels (0–1)
  ghost: 0, //     the WRONG fall: a signal outline of the tower tipping onto the right neighbour (0–1)
  mined: 0, //     the ten mined levels lit veille (0–1)
  charges: 0, //   the charges as points in the mined columns: signal while mood 1, veille while mood 0 (0–1)
  delays: 0, //    the delay rings (tower: beside each mined level · bench: on each detonator) (0–1)
  early: 0, //     the top mined level's ring alone signal, blinking slowly (« trop tôt ») (0–1)
  climb: 1, //     the impulse up the risers inside the tower, 0 at the hero column's foot → 1 at the top mined level
  crate: 0, //     the crate « 800 kilos » at the tower's foot (0–1)
  cote: 0, //      the « 95 m » line along the front, drawing itself upward (0–1)
  gut: 0, //       the tower emptied (window frames and flats gone, the bare grid stays) (0–1)
  weaken: 0, //    wall panels cut and lifted out of the mined levels (0–1)
  /* ── the site (site.js) ── */
  town: 1, //      L06's town behind (0–1)
  barrier: 1, //   the barrier, its tape, the police (0–1)
  you: 1, //       you behind the barrier (0–1)
  crowd: 1, //     the residents (0–1)
  perimeter: 0, // the 200 m circle on the ground, drawing itself (0–1)
  safe: 0, //      the two neighbours' outline veille: intact (0–1)
  cable: 1, //     the firing cable on the ground (0–1)
  run: 1, //       the impulse along the line: site, the 200 m cable (exploder → tower) · bench, the line and leg wires (0–1)
  /* ── the system (model.js) ── */
  explode: 0, //   on the bench: 0 assembled → 1 apart, in ONE vertical frame
  load: 0, //      the floors above the column (a ghost) and their ink weight arrows (0–1)
  shear: 0, //     the charges fire (0 → 0.25) and the slice between the holes is gone (→ 1)
  sag: 0, //       what was above comes down into the gap (0–1)
  litBox: 0, litLine: 0, litCharge: 0, litHole: 0, litColumn: 0, litDet: 0, // the part the voice names, faintly veille
  /* ── the light ── */
  // what it stands around (`fx, fy, fz`) and `fs` its size; `mood` 0 veille → 1 signal (held frank: 0 or 1);
  // `gel` a signal light over the whole scene (it multiplies: black stays black); the bench's pool and grid
  fx: 0, fy: 4000, fz: 0, fs: 6000, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

/** The poses one act hands to the next (complete: nothing is inherited across a cut). PROVISIONAL — set on bouchons
 *  by the architecte: the decor agents give better ones in their journals (docs/journal/054-tour.md, -site.md,
 *  -model.md). Every pose says its lens (dof 0; the bench's close-ups spread CLOSE). */
const P = { fov: 30, side: 0, roll: 0, drift: 0.3, dof: 0 };
const [HX, , HZ] = HERO.at;
const top = levelY(MINED[MINED.length - 1]);
export const VIEW = {
  hook: POSE0,
  /* ── the site ── */
  // the tower whole and standing, from front-right, the « 95 m » line on its right edge, the crate at its foot
  stand: { ...P, tx: 400, ty: 4750, tz: 0, d: 25500, az: -20, el: 2, fov: 32, shift: 60 },
  // low behind the barrier: the rails, the police, the circle's line on the ground running off both sides, you
  barrier: { ...P, drift: 0, tx: 0, ty: 3300, tz: 0, d: 20975, az: 0.83, el: -8.36, fov: 46, shift: 520 },
  // high over your shoulder: the whole circle round the tower, the residents at its edge, the neighbours
  circle: { ...P, tx: 0, ty: 0, tz: 4000, d: 62769, az: -7.13, el: 39.59, fov: 56, shift: 60 },
  // close to the front, rising along the 28 storeys (the act moves ty / d)
  front: { ...P, tx: HX, ty: 5000, tz: 800, d: 5200, az: -26, el: 6, fov: 40, shift: 100 },
  // tight on the tower's base, the hero column through the glass — act 2 cuts to the bench from it (benchCut, origin HERO.at)
  base: { ...P, tx: HX, ty: 150, tz: HZ + 30, d: 760, az: -28, el: 8, fov: 32, shift: 120 },
  // the crate « 800 kilos » in front, the whole tower behind it (principe: « 800 kilos… pour 19 000 tonnes »)
  crate: { ...P, tx: -810, ty: 775, tz: -282, d: 3200, az: -36, el: -12, fov: 58, shift: 400, drift: 0.15 },
  // the X-ray tower whole, the ten mined levels, the rings on its right (repos)
  xray: { ...P, tx: 700, ty: 4500, tz: 0, d: 26000, az: -28, el: 4, fov: 48, shift: 135, side: -40, drift: 0.2 },
  // the top: the last mined level and its ring (« trop tôt »)
  early: { ...P, tx: 1200, ty: top + 200, tz: 300, d: 4000, az: -26, el: 4, fov: 44, shift: 60, side: 220, drift: 0 },
  // the shot-firer's post: the exploder on the table, the cable leaving it, the tower 200 m behind
  post: { ...P, tx: -3200, ty: 86, tz: 19700, d: 280, az: -12, el: 15, fov: 48, shift: -60 },
  // at the cable, behind its head at run 0.6 (head centred, trail toward you, dead cable to the tower foot)
  cableHead: { ...P, tx: -1954, ty: 2, tz: 8360, d: 2917, az: -10.88, el: 7.45, fov: 40, shift: 150 },
  // low along the cable, toward the tower's foot
  cableRun: { ...P, tx: -1600, ty: 60, tz: 9000, d: 9500, az: -12, el: 3, fov: 40, shift: 160 },
  // the climax: the tower whole, nearly frontal, the base and the ground in frame
  fall: { ...P, tx: 0, ty: 4300, tz: 0, d: 24000, az: -14, el: 3, fov: 34, shift: 80 },
  // high and wide: the pile in the footprint, both neighbours standing, the barrier and you at the bottom
  wide: { ...P, tx: 0, ty: 1200, tz: 4000, d: 32941, az: 0.9, el: 13.7, fov: 52, shift: 330 },
  // candidate D: over your shoulder, your head bottom-left, the tower full height
  hookD: { ...P, tx: 0, ty: 4300, tz: 0, d: 21161, az: 0.83, el: -11.14, fov: 36, shift: 430, side: -60 },
  // closer on the pile and the dust settling, the barrier in front
  pile: { ...P, tx: 0, ty: 500, tz: 1500, d: 9000, az: -18, el: 7, fov: 38, shift: 100 },
  /* ── on the bench (the system's origin = the column's foot) ── */
  column: { ...P, tx: 0, ty: 150, tz: 30, d: 760, az: -28, el: 8, fov: 32, shift: 120 },
  whole: { ...P, tx: -55, ty: 135, tz: 50, d: 700, az: -36, el: 10, fov: 36, shift: 100 },
  // explode 0 → .4: the cut opens along the holes axis
  opening: { ...P, tx: 0, ty: 150, tz: 20, d: 330, az: -46, el: 8, fov: 30, shift: 0 },
  // computed (seen at d 570, ty 133: exploder in the low zone)
  exploded: { ...P, tx: 14, ty: 135, tz: 38, d: 640, az: -42, el: 10, fov: 30, shift: 0 },
  boxClose: { ...P, ...CLOSE, tx: -150, ty: 12, tz: 112, d: 180, az: -38, el: 26, fov: 30, shift: 40 },
  // explode .4: the charge at the bottom of its open hole
  holeClose: { ...P, ...CLOSE, tx: 0, ty: 150, tz: 9, d: 125, az: -52, el: 10, fov: 30, shift: 0 },
  // explode 1, delays 1: the delay detonator and its ring
  detClose: { ...P, ...CLOSE, tx: 0, ty: 151, tz: 112, d: 48, az: -45, el: 12, fov: 30, shift: 0 },
  // run .8 → 1: the three wires
  runClose: { ...P, tx: 0, ty: 150, tz: 30, d: 420, az: -40, el: 10, fov: 30, shift: 0 },
  // shear / sag (film lower or wider at sag 1: the slab hides the column)
  shear: { ...P, tx: 0, ty: 140, tz: 30, d: 760, az: -28, el: 8, fov: 32, shift: 120 },
  // the column and what it carries: the slab stub, the ghost of the floors above, the arrows (principe)
  carry: { ...P, tx: 0, ty: 320, tz: 0, d: 1250, az: -30, el: 6, fov: 32, shift: 100 },
};

/** What a cut to the bench sets, whatever came before: the system whole, at rest, nothing lit, nobody. */
export const BENCHED = {
  shell: 0, fall: 0, fire: 0, dust: 0, ghost: 0, mined: 0, charges: 0, delays: 0, early: 0, climb: 0, crate: 0, cote: 0,
  gut: 0, weaken: 0, town: 0, barrier: 0, you: 0, crowd: 0, perimeter: 0, safe: 0, cable: 0, run: 0,
  explode: 0, load: 0, shear: 0, sag: 0, litBox: 0, litLine: 0, litCharge: 0, litHole: 0, litColumn: 0, litDet: 0,
  mood: 0, gel: 0, pool: 0.2, grid: 0.16, fx: CX, fy: CY, fz: CZ, fs: SIZE,
};
/** What a cut to the site sets: the tower standing, nothing fired, the barrier, you, the residents, the cable dark. */
export const STAGED = {
  shell: 1, fall: 0, fire: 0, dust: 0, ghost: 0, mined: 0, charges: 0, delays: 0, early: 0, climb: 0, crate: 0, cote: 0,
  gut: 0, weaken: 0, town: 1, barrier: 1, you: 1, crowd: 1, perimeter: 0, safe: 0, cable: 1, run: 0,
  explode: 0, load: 0, shear: 0, sag: 0, litBox: 0, litLine: 0, litCharge: 0, litHole: 0, litColumn: 0, litDet: 0,
  mood: 1, gel: 0, fx: 0, fy: 4000, fz: 0, fs: 6000,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const tour = buildTour();
  const site = buildSite();
  const system = buildSystem();
  const set = new THREE.Group(); // the site, in the tower's frame
  const heroMount = new THREE.Group(); // the hero column's slot in the tower
  heroMount.position.set(...HERO.at);
  set.add(tour.group, site.group, heroMount);
  const dress = dressDemolition();
  set.add(dress.group);
  const bench = makeBench(SIZE);
  const benchBox = new THREE.Group(); // the exploder on the bench
  benchBox.position.set(...BOX.at);
  bench.group.add(benchBox);
  scene.add(set, bench.group);
  stage.grade.gel.set(0xff5b2e);
  void YOU; void TOWER;

  return {
    tour, site, system, bench, set,
    /** Every frame (and several times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const onBench = S.set === SET.BENCH;
      const px = stage.pixelScale();
      bench.group.visible = onBench;
      set.visible = !onBench;
      const home = onBench ? bench.group : heroMount;
      if (system.root.parent !== home) home.add(system.root);
      const boxHome = onBench ? benchBox : site.A.box;
      if (system.box.parent !== boxHome) boxHome.add(system.box);
      // in the site the system's column stands in its slot until the tower starts coming down; then the tower's own
      // column (which falls with it) takes its place
      const heroIn = onBench || S.fall < 0.004;
      system.root.visible = heroIn;
      system.update({
        bench: onBench ? 1 : 0, explode: onBench ? S.explode : 0, load: S.load, shear: S.shear, sag: S.sag,
        delays: S.delays, run: onBench ? S.run : 0, mood: S.mood,
        litBox: S.litBox, litLine: S.litLine, litCharge: S.litCharge, litHole: S.litHole, litColumn: S.litColumn, litDet: S.litDet,
      }, time, px);
      if (onBench) {
        bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
      } else {
        tour.update({
          shell: S.shell, fall: S.fall, fire: S.fire, dust: S.dust, ghost: S.ghost, mined: S.mined, charges: S.charges,
          delays: S.delays, early: S.early, climb: S.climb, crate: S.crate, cote: S.cote, gut: S.gut, weaken: S.weaken,
          hero: heroIn ? 1 : 0, mood: S.mood,
        }, time, px);
        site.update({
          shell: S.shell, town: S.town, barrier: S.barrier, you: S.you, crowd: S.crowd, perimeter: S.perimeter,
          safe: S.safe, cable: S.cable, run: S.run,
        }, time, px);
        dress.update(S, time, px);
      }
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      stage.air.amount = 0;
      setMood(stage, S.mood, onBench ? 0 : S.mood * 0.3);
      const d = stage.pose?.d ?? stage.cam.d;
      scene.fog.density = onBench ? bench.fog(d) : 0.000016;
    },
  };
}

export { TOWER, HERO, BOX, SYSTEM, CRATE, POST, PERIMETER, YOU, MINED, levelY };
