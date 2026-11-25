// DOSSIER 057 — Machine à laver : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by model.js and cuisine.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// Two sets. The SCENE: 047's kitchen (009's, moved) on the first evening in a new flat, moving boxes on the tiles,
// you standing among them — all X-ray glass and fine lines —, and the washing machine under the worktop where the
// dishwasher stood: its cabinet of glass, and solid inside it the suspended unit — the tub, the drum and its
// laundry, the two concrete counterweights on top and in front, the springs it hangs from, the dampers under it —
// and, behind, the three transport bolts nobody took out. The BENCH: the same unit alone on its pool of light.
// ONE object (model.js), re-parented: the cut from one to the other matches on it, in place.
// Three colours. signal is the threat: the transport bolts (« des points rouges »), the laundry stuck on one side and
// its arrow, the blow that goes into the cabinet, the dented corner. veille is the system alive: the concrete, the
// springs and dampers when they take the blow, the cabinet when it stands still at last. ink is the rest.
//
// THE STORY (docs/faits/057-machine-a-laver.md; the scene is a scenario, `sources` says so): the first evening, the
// machine installed with its transport bolts still in. At the spin (up to 1 400 rpm) the tub cannot move: every blow
// of the unbalanced laundry goes into the cabinet, which hammers and walks on the tiles. Bolts out, the tub swings
// on its springs, the dampers brake it, the concrete makes it heavy: the cabinet stays put. What the picture must
// never say (contre-vérification): that the concrete makes the machine walk (it is the LOCKED tub); a place of springs
// or dampers as a rule (the picture shows the usual layout, the voice says nothing of it); « traverse la pièce » (it
// moves, a few centimetres at a time); that the balourd always stops the machine; a mass of the blocks on screen
// other than the voice's « environ vingt-cinq kilos »; nobody hurt.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { makeBench, setMood } from "@kit/blocks.js";
import { SYSTEM, BENCH_FROM, BENCH, CAB, DOOR, TUB, DRUM, WEIGHT_TOP, WEIGHT_FRONT, BOLTS, FEET, KNOCK, SWAY } from "./plan.js";
import { buildSystem } from "./model.js";
import { buildCuisine } from "./cuisine.js";

export const SET = { BENCH: 0, SCENE: 1 };
/** ≈ the radius of the suspended unit: sizes the bench, its light, its shadows. */
export const SIZE = SYSTEM.size;
export { BENCH_FROM };
/** The header's counter: what one kilo of laundry against the drum (r 23 cm) pulls like, in kilos, at `rpm`
 *  (F = m·ω²·r; 1 400 rpm → ≈ 504 → shown 500, the voice's « comme cinq cents kilos »). Rounded to ten. */
export const kgOf = (rpm) => {
  const w = (2 * Math.PI * Math.max(0, rpm)) / 60;
  return Math.round((w * w * (DRUM.rIn / 100)) / 9.81 / 10) * 10;
};

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE); the hook, the wide shots, the exploded view stay sharp. */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

// The first frame is the hook, « Ta machine avance. » : on the tiles, the camera on the floor, front-left, looking
// up at the machine in mid-spin — its porthole full of laundry, its front feet skidding toward the lens; the boxes in
// the dusk behind it; through its glass, small but readable, the two concrete blocks (veille) and, at the back, the
// three red points. PROVISIONAL (candidate A): the planche of four candidates (docs/057-actes.md, « Les candidates »,
// .cache/planches/057/image0.json) chooses it, and it is pasted here before the acts are staged.
export const POSE0 = { tx: 2, ty: 40, tz: 12, d: 300, az: -34, el: -4, fov: 46, shift: 110, side: 0, roll: 0, drift: 0, dof: 0 }; // choisie le 21/11 : A4 (planche .cache/planches/057/image0c.jpg), le carrelage se lit sous la machine

export const FIRST = {
  set: SET.SCENE,
  /* ── the room (cuisine.js) ── */
  room: 1, //    the X-ray of 047's kitchen: glass, fine lines (0–1)
  night: 0.4, // 0 the kitchen lit → 1 the light off: the first evening is dusk (the glass dims, nothing turns blue)
  you: 0, //     0 nobody · 1 you, standing among the boxes, facing the machine
  boxes: 1, //   the moving boxes on the tiles (0–1)
  open: 0, //    the boxes: 0 taped shut → 1 opened, unpacked (the like: the flat lived in)
  marks: 1, //   the skid marks on the tiles, from where the feet stood to where they are (0–1)
  /* ── the machine (model.js) ── */
  cab: 1, //     the cabinet (carrosserie): 0 gone → 1 its X-ray glass and fine lines, the porthole's ring readable
  walk: 4, //    cm the machine has walked forward (+z) on the tiles since it was installed (it turns a little with it)
  knock: 0.8, // the cabinet hammering: its hops and rocks (0 still → 1 full), at KNOCK.hz — the tub LOCKED goes with it
  sway: 0, //    the FREE tub's swing inside the cabinet, on its springs (0 still → 1 full), at SWAY.hz
  rpm: 1100, //  the drum's speed, rpm: the header's readout, and the smear of the steel (never a flicker)
  drum: 0, //    turns: where the laundry and its arrow are on the drum's wall (a stroboscope: ≤ 0.5 turn per second)
  clump: 0.6, // the laundry: 0 spread round the wall (ink) → 1 one ball stuck to one side (signal)
  pull: 0, //    the arrow: from the ball outward, along the radius, turning with it (0–1: its length)
  through: 0, // the blow goes THROUGH: signal heads from the tub along the bolts into the cabinet's panels and feet (0–1)
  soak: 0, //    the blow is TAKEN: veille heads die in the springs and dampers (0–1)
  bolt: 0, //    the transport bolts: 0 screwed in (the tub locked) → 0.5 pulled half out (their long rods show) → 1 out, dropped
  caps: 0, //    the plastic caps in the bolts' holes (0–1)
  dent: 0, //    the front-right bottom corner of the cabinet dented, signal chips off it (0–1)
  skin: 1, //    the tub: 1 solid plastic → 0 glass (the drum and the laundry seen through it)
  hang: 1, //    the springs and dampers shown (1 in the machine; 0 on the bench unless a shot asks)
  explode: 0, // on the bench: 0 assembled → 1 apart, in ONE vertical frame (top weight up, tub halves apart, drum out)
  solo: 0, //    on the bench: 0 all → 1 the concrete alone (the heart: everything else fades to a ghost)
  twin: 0, //    on the bench: the twin tub WITHOUT concrete beside ours (0–1)
  shove: 0, //   on the bench: the same blow on both tubs: the twin thrown far, ours barely (0 → 1 the blow, back by itself)
  weight: 0, //  on the bench: the 500-kilo weight drops beside the tub (0 above, out of frame → 1 landed)
  /* ── what the voice names glows (model.js) ── */
  litWeights: 0.35, // the concrete's veille edge (0–1): « vissés… ses contrepoids »
  litSprings: 0, //    the springs and dampers, veille (0–1)
  litCab: 0, //        the cabinet's edges turn veille: it stands still at last (0–1)
  litTub: 0, //        the tub (0–1)
  litDrum: 0, //       the drum and the laundry (0–1)
  litBolts: 0.6, //    the bolts' heads: signal points, brighter (0–1)
  /* ── the light ── */
  // what it stands around (`fx, fy, fz`) and `fs` its size; `mood` 0 veille → 1 signal (held frank: 0 or 1);
  // `gel` a signal light over the whole scene (it multiplies: black stays black); the bench's pool and grid
  fx: 0, fy: 45, fz: 0, fs: 110, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

/** The poses one act hands to the next (complete: nothing is inherited across a cut). PROVISIONAL: set on the
 *  BOUCHONS (docs/journal/057-architecte.md); the decor agents give better ones in their journals. Scene poses are in
 *  plan.js coordinates (they follow the machine only if the act adds `walk` to tz); bench poses in the bench's
 *  (a plan point p sits at p − BENCH_FROM). Every pose says its lens: a cut never inherits the blur of the shot before. */
const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };
const [, TY] = TUB.centre;
export const VIEW = {
  hook: POSE0,
  /* ── the scene ── */
  // promesse: up along the hammering machine, its glass: the two concrete blocks on the tub, three quarters
  rise: { ...P, tx: 0, ty: 56, tz: 4, d: 420, az: -40, el: 8, fov: 34, shift: 150 }, // vue à d 390 / shift 130 : pieds à ≈ 1 300
  // promesse « derrière » / repos « plus » / comment: behind it, through the kitchen wall: the back panel, the three red points
  back: { ...P, tx: 4, ty: 44, tz: CAB.z0, d: 260, az: -148, el: -4, fov: 46, shift: 215 }, // seen (candidate C)
  // scene: wide and low on the tiles: you among the boxes, the machine under the worktop, the worktop over it
  wide: { ...P, tx: 40, ty: 78, tz: 60, d: 600, az: -30, el: 2, fov: 50, shift: 40 },
  // scene « essorage »: close on a front foot skidding on the tiles and the dented corner over it
  foot: { ...P, ...CLOSE, tx: 14, ty: 14, tz: 30, d: 190, az: -26, el: 5, fov: 34, shift: 30 }, // vue (walk 8 ajouté à tz) : bas du hublot, coin plié, éclats sur le carrelage
  // scene « dedans »: the cabinet glass, the tub and its two blocks in the middle — act 2 cuts to the bench from it
  inside: { ...P, tx: 0, ty: TY, tz: 0, d: 480, az: -36, el: 12, fov: 30, shift: 60 }, // seen
  // repos: the machine at rest, three quarters: the tub hanging in its cabinet, springs above, dampers under, a gap all round
  rest: { ...P, tx: 0, ty: 44, tz: 0, d: 500, az: -40, el: 14, fov: 30, shift: 90 }, // vue à shift 60 (un peu basse)
  // repos « plus » / comment: close on the back panel, the bolts' heads and their rods into the tub
  rear: { ...P, ...CLOSE, tx: 0, ty: 46, tz: -26, d: 240, az: -122, el: 8, fov: 34, shift: 70 }, // vue : à −158 les tiges sont vues en bout
  // zéro: into the drum through the porthole and the glass tub: the laundry stuck on one side, its arrow
  drum: { ...P, ...CLOSE, tx: 0, ty: 46, tz: 12, d: 150, az: -12, el: 4, fov: 32, shift: 60 }, // vue à shift 20 (le bas du hublot dans les sous-titres)
  // réponse: the hook's frame, stronger: the machine jumps at the lens on the tiles
  climax: { ...P, tx: 2, ty: 40, tz: 12, d: 280, az: -30, el: -9, fov: 52, shift: 60 }, // vue (walk 10 ajouté à tz)
  // réponse « Libère »: from behind-left, high: the bolts drop out, the tub starts to swing, the cabinet stands still
  free: { ...P, tx: 0, ty: 46, tz: -6, d: 500, az: -128, el: 18, fov: 30, shift: 60 },
  // like: the kitchen calm, the boxes open, the machine spinning in place
  calm: { ...P, tx: 10, ty: 58, tz: 20, d: 580, az: -28, el: 10, fov: 34, shift: 80 }, // vue à d 640 / shift 60 (machine petite)
  tiles: { ...P, tx: 4, ty: 10, tz: 38, d: 240, az: -34, el: 24, fov: 34, shift: 0 }, // cuisine.js : « Elle avance sur le carrelage… » (traces lisibles à el ≥ 20)
  /* ── the bench (bench coordinates) ── */
  // « Alors… on l'ouvre »: the unit whole, solid, three quarters, its two blocks on top and in front
  whole: { ...P, tx: 0, ty: 29, tz: 0, d: 300, az: -36, el: 12, fov: 30, shift: 180 }, // vue à shift 200 (un peu haute)
  // the exploded view, in ONE vertical frame: every part reads
  exploded: { ...P, tx: 0, ty: 50, tz: 14, d: 520, az: -34, el: 16, fov: 30, shift: 30 }, // vue à d 500 / shift 60 : les boulons du haut frôlaient l'en-tête
  // the heart: the concrete block alone (`solo` 1) — the top block, lifted
  heart: { ...P, ...CLOSE, tx: 0, ty: 42, tz: 6, d: 290, az: -36, el: 18, fov: 30, shift: 175 }, // explode 0, solo 1 ; vue à d 270 / shift 150 (un peu basse)
  // principe: the drum seen almost face-on through the glass tub (`skin` 0), the ball and its arrow
  face: { ...P, tx: 0, ty: 29, tz: 0, d: 300, az: -12, el: 6, fov: 30, shift: 160 }, // vue à shift 180 (la dalle à ≈ 360)
  // principe: the 500-kilo weight landed beside the tub, the arrow pointing at it
  weight: { ...P, tx: -30, ty: 24, tz: 8, d: 450, az: -18, el: 8, fov: 30, shift: 180 }, // vue à d 500 / shift 190 (petit)
  // principe: the two tubs side by side under the same blow (twin at BENCH.twin)
  compare: { ...P, tx: 45, ty: 28, tz: 0, d: 490, az: -14, el: 10, fov: 30, shift: 180 }, // vue à d 540 / shift 190 (petit)
};

/** What a cut to the bench sets, whatever came before: the unit whole, at rest, solid, no cabinet, nobody. */
export const BENCHED = {
  room: 0, you: 0, boxes: 0, marks: 0,
  cab: 0, walk: 0, knock: 0, sway: 0, through: 0, soak: 0, pull: 0, dent: 0, skin: 1, hang: 0,
  explode: 0, solo: 0, twin: 0, shove: 0, weight: 0,
  litWeights: 0.35, litSprings: 0, litCab: 0, litTub: 0, litDrum: 0, litBolts: 0,
  mood: 0, gel: 0, pool: 0.2, grid: 0.16, fx: 0, fy: TY - BENCH_FROM[1], fz: 0, fs: SIZE,
};
/** What a cut to the scene sets: the kitchen at dusk, the machine in it, its cabinet of glass, the tub solid, the
 *  bench's props gone. `walk`, `knock`, `sway`, `bolt`, `rpm`, `drum`, `clump` are the act's (the story's). */
export const STAGED = {
  room: 1, night: 0.4, boxes: 1, marks: 1,
  cab: 1, skin: 1, hang: 1, explode: 0, solo: 0, twin: 0, shove: 0, weight: 0, dent: 0, pull: 0, through: 0, soak: 0,
  litCab: 0, litTub: 0, litDrum: 0, gel: 0, fx: 0, fy: 45, fz: 0, fs: 110,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const system = buildSystem();
  const cuisine = buildCuisine();

  const set = new THREE.Group();
  set.name = "scene";
  const mount = new THREE.Group(); // where the machine stands in the scene: plan.js coordinates, the origin
  set.add(cuisine.group, mount);

  const bench = makeBench(SIZE);
  const benchMount = new THREE.Group();
  benchMount.position.set(-BENCH_FROM[0], -BENCH_FROM[1], -BENCH_FROM[2]);
  bench.group.add(benchMount);
  scene.add(set, bench.group);
  stage.grade.gel.set(BRAND.signal);

  // what each file reads, kept between frames (no allocation in apply)
  const SYS = {};
  const CUI = {};
  const SYS_KEYS = [
    "cab", "walk", "knock", "sway", "rpm", "drum", "clump", "pull", "through", "soak", "bolt", "caps", "dent", "skin",
    "hang", "explode", "solo", "twin", "shove", "weight", "litWeights", "litSprings", "litCab", "litTub", "litDrum", "litBolts",
  ];
  const CUI_KEYS = ["room", "night", "you", "boxes", "open", "marks", "walk", "knock"];

  return {
    system, cuisine, bench, set,
    hero: system, // the template's name, for the acts' anchors (world.hero.A …)
    /** Every frame (and sixteen times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const onBench = S.set === SET.BENCH;
      const px = stage.pixelScale();
      bench.group.visible = onBench;
      set.visible = !onBench;
      const home = onBench ? benchMount : mount;
      if (system.root.parent !== home) home.add(system.root);

      for (let i = 0; i < SYS_KEYS.length; i++) SYS[SYS_KEYS[i]] = S[SYS_KEYS[i]];
      SYS.bench = onBench ? 1 : 0;
      if (onBench) { SYS.cab = 0; SYS.walk = 0; SYS.knock = 0; SYS.dent = 0; } // no cabinet on the bench, ever
      else { SYS.explode = 0; SYS.solo = 0; SYS.twin = 0; SYS.shove = 0; SYS.weight = 0; } // the bench's alone
      system.update(SYS, time, px);

      if (onBench) {
        bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
      } else {
        for (let i = 0; i < CUI_KEYS.length; i++) CUI[CUI_KEYS[i]] = S[CUI_KEYS[i]];
        cuisine.update(CUI, time, px);
      }

      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, onBench ? 0 : S.mood * 0.3);
      const d = stage.pose?.d ?? stage.cam.d;
      scene.fog.density = onBench ? bench.fog(d) : 0.0004;
    },
  };
}

export { SYSTEM, BENCH, CAB, DOOR, TUB, DRUM, WEIGHT_TOP, WEIGHT_FRONT, BOLTS, FEET, KNOCK, SWAY };
