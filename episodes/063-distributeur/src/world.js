// DOSSIER 063 — Distributeur de billets : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by station.js, facade.js, cassette.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// Two sets. The STATION: a petrol station at night seen like an X-ray — its shop, the canopy and the pumps, the road,
// the counter inside with its till; solid in all that glass, the cash machine's FAÇADE in the shop's front wall (it
// bursts), and behind it the SAFE (X-ray) with its four cassettes, solid. The BENCH: the hero cassette alone on its
// pool of light (and, for the principe, one note standing beside it). ONE object, re-parented: the cut from one to
// the other matches on it, in place (benchCut, origin HOME).
// Three colours. signal is the threat: the blast's flash, the smoke lit from below. veille is the system alive: the
// control box's edge-light, its detection, the ink (the stain is the system's mark: the voice never names its colour,
// the image draws it veille), the line to the victim. ink is the rest (the paper, the structure).
//
// THE STORY (docs/faits/063-*.md; a reconstitution): « ton distributeur », at night; the front bursts (the result,
// never the gesture); nobody is there; the control box decides alone; the ink floods the bundle, note after note,
// « avant que la fumée retombe » — an image, NEVER a duration (no delay is sourced: nothing on screen counts seconds).
// Houssen (Haut-Rhin), night of 13 to 14/11/2025, is the real case the voice cites; the marking there is « selon une
// source » — the image never writes that Houssen's notes were marked.
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import {
  SHOP, CANOPY, ISLANDS, ROAD, WALK, COUNTER, TILL, CHANGE, PALM, CASHIER,
  FASCIA, SAFE, SLOTS, CASSETTE, STACK, NOTE, CTRL, TANK, BENCHAT, NOTEAT, HOME, SYSTEM, FACTS,
} from "./plan.js";
import { buildStation } from "./station.js";
import { buildFacade } from "./facade.js";
import { buildCassette, makeNote } from "./cassette.js";

export const SET = { BENCH: 0, STATION: 1 };
/** ≈ the radius of the system on the bench: sizes the bench, its light, its shadows. */
export const SIZE = SYSTEM.size;

/** The studio (kit/lib/stage.js, docs/recette-agents.md « Les options du plateau »). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof`    the lens, on the CLOSE-UPS only (the poses that spread CLOSE): the control box, the reservoir, the hero note
 *  `air`    off (no contre-jour that would earn it; the flash is its own light)
 *  `finish` the surface of the solid parts (the cassette's shell, the fascia's plates)
 *  Every pose says its lens (dof 0 unless it spreads CLOSE): a cut never inherits the blur of the shot before. */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

const [HX, HY, HZ] = HOME;
const CY = HY + CASSETTE.h / 2; // the hero cassette's centre in the safe
const FY = (FASCIA.y0 + FASCIA.y1) / 2;

// The first frame is the hook, « Ton distributeur explose. » : low on the pavement, the fascia three-quarter from the
// left, its plates already flying at the lens, the flash behind them; through the glass wall beside it, the safe and
// the cassettes, solid, the hero's control box edged veille. The title card holds the top slot: the fascia sits under it.
// PROVISIONAL (candidate A, set on bouchons): the planche of candidates (docs/063-actes.md) chooses it.
export const POSE0 = { tx: -6, ty: 100, tz: 0, d: 340, az: -35, el: -12, fov: 42, shift: -190, side: 0, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.STATION,
  /* ── the station (station.js) ── */
  shell: 1, //    the X-ray of the station: shop, canopy, pumps, road (0–1)
  day: 0, //      0 night · 1 a weekday by day (the like). Switched on a cut only
  smoke: 0.35, // the blast's smoke in the air (0 none → 1 the full cloud, lit signal from below): already rising on frame 0
  settle: 0, //   0 the smoke hangs → 1 come down onto the pavement (« avant que la fumée retombe »)
  palm: 0, //     your open hand of glass over the counter (0–1)
  give: 0, //     the like: the cashier's hand slides the change into your palm (0 → 1)
  trace: 0, //    the comment: a veille line from your palm back to the burst safe (0 → 1)
  /* ── the cash machine (facade.js) ── */
  burst: 0.12, // the façade: 0 whole → 0.35 fragments in flight → 1 down on the pavement (0.12: bursting on frame 0)
  flash: 0.8, //  the blast's light behind the fascia, signal (0–1)
  vault: 1, //    the safe seen through, X-ray, the cassettes solid inside (0–1)
  pull: 0, //     the hero cassette drawn out of its slot toward the opening (0 → 1 = 26 cm): « c'est elle qu'on ouvre »
  /* ── the system (cassette.js) ── */
  explode: 0, //  on the bench: 0 assembled → 1 apart
  core: 0, //     the reservoir isolated, the rest ghosted (0–1)
  watch: 1, //    the control box's veille edge-light, breathing (0–1)
  sense: 0, //    the control box detects the attack: a bright veille jump (0–1)
  glitch: 0, //   the accident: the box crackles (0–1)
  drip: 0, //     the accident: one drop of ink beads on the bundle's back edge (0–1)
  jet: 0, //      the reservoir lets go, ink bursts into the cassette (0–1)
  ink: 0, //      the ink front through the bundle, note after note (0 → 1 the last note) — all four cassettes read it
  litCase: 0, litBills: 0, litCtrl: 0, litInk: 0, // the part the voice names glows faintly veille (0–1)
  /* ── the loose notes (cassette.js → makeNote) ── */
  note: 0, //     the hero note standing on the bench beside the cassette (principe) (0 hidden → 1 there)
  stain: 0, //    the hero note's stain spreading (0 clean → 1 ≈ 20 % of its face)
  section: 0, //  the hero note cut through its thickness, the fibres and the ink between them (0 → 1)
  drop: 0, //     the stained note falls onto the counter among the change (0 above, out of frame → 1 lying)
  pair: 0, //     the chute's layout on the counter: 0 the change and the stained note · 1 the torn note left, the stained one right
  seal: 0, //     the evidence seal round the stained note (0–1)
  /* ── the header (main.js) ── */
  marked: 0, //   the share of the bundle marked, for the header's counter (0 → 1 = 100 %): the story's, not the principe's
  /* ── the light ── */
  // what it stands around (`fx, fy, fz`) and `fs` its size; `mood` 0 veille → 1 signal (held frank: 0 or 1);
  // `gel` a signal light over the whole scene (it multiplies: black stays black); the bench's pool and grid
  fx: 0, fy: FY, fz: 0, fs: 260, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

/** The poses one act hands to the next (complete: nothing is inherited across a cut). Starting points, set on
 *  BOUCHONS: the builders give better ones in their journals (docs/journal/063-station.md, -facade.md, -cassette.md). */
// every pose says its lens (0, a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };
export const VIEW = {
  hook: POSE0,
  /* ── the station ── */
  // the hook pulled back (scene « La façade vole en éclats »): the fragments down on the pavement, the smoke over it
  hookWide: { ...P, tx: 0, ty: 90, tz: 120, d: 540, az: -38, el: -3, fov: 40, shift: -60 },
  // through the wall to the safe (« Derrière, le coffre »): the four cassettes, the hole of the fascia in front
  vault: { ...P, tx: 0, ty: 60, tz: -70, d: 230, az: -42, el: 12, fov: 32, shift: 60 },
  // the hero cassette in its slot, close (« la cassette doit tout marquer »); acte2 cuts to the bench from it
  slot: { ...P, ...CLOSE, tx: HX, ty: CY, tz: HZ, d: 95, az: -38, el: 14, fov: 30, shift: 80 },
  // the empty station, wide and low from the road (« Personne n'est là pour appuyer »)
  empty: { ...P, tx: 0, ty: 380, tz: 600, d: 2800, az: -26, el: 3, fov: 36, shift: 0 },
  // the station from across the road, high (zero « Comme à Houssen »): the whole place, the fascia small, the smoke
  wide: { ...P, tx: 0, ty: 200, tz: 300, d: 5200, az: -30, el: 14, fov: 34, shift: 0 },
  // the climax in the safe (« L'encre jaillit »): the hero cassette large, the wall's glass and the smoke beyond it
  climax: { ...P, tx: HX, ty: CY, tz: HZ, d: 120, az: -52, el: 10, fov: 30, shift: 60 },
  // the counter (promesse « dans ta monnaie », chute, comment): the change on the counter, three-quarter from above
  counter: { ...P, ...CLOSE, tx: CHANGE[0], ty: CHANGE[1] + 2, tz: CHANGE[2], d: 120, az: -28, el: 42, fov: 30, shift: -60 },
  // your open palm and the note in it (« il vaut combien ? »)
  palm: { ...P, ...CLOSE, tx: PALM[0], ty: PALM[1] + 1, tz: PALM[2], d: 78, az: -30, el: 48, fov: 30, shift: -60 },
  // the like by day: the counter, the cashier's hand, your palm (wider, the till in frame)
  till: { ...P, tx: -440, ty: 114, tz: -368, d: 150, az: -30, el: 32, fov: 32, shift: 0 },
  /* ── on the bench (the cassette's bottom centre on the origin) ── */
  whole: { ...P, tx: 0, ty: 9, tz: 0, d: 115, az: -40, el: 16, fov: 30, shift: 100 },
  exploded: { ...P, tx: 0, ty: 29, tz: -4, d: 180, az: -32, el: 12, fov: 30, shift: 40 },
  // the bundle named (« des billets serrés en liasse »): along its tranche, three-quarter from the front end
  bundle: { ...P, ...CLOSE, tx: 0, ty: 6, tz: 14, d: 85, az: -50, el: 16, fov: 30, shift: 90 },
  // the control box (« un boîtier veille… et décide seul »)
  ctrl: { ...P, ...CLOSE, tx: 0, ty: 36, tz: -24.5, d: 60, az: -40, el: 12, fov: 30, shift: 90 },
  // THE CORE: the reservoir alone (« au cœur… un réservoir d'encre »)
  core: { ...P, ...CLOSE, tx: 0, ty: 57, tz: -16, d: 50, az: -36, el: 10, fov: 30, shift: 90 },
  // the hero note standing beside the cassette (principe « vingt pour cent »)
  note: { ...P, ...CLOSE, tx: NOTEAT[0], ty: NOTEAT[1], tz: NOTEAT[2], d: 64, az: -28, el: 8, fov: 30, shift: -120 },
  // the note's section (« sans abîmer le papier »): the cut edge, very close
  section: { ...P, ...CLOSE, tx: 29.4, ty: 6.9, tz: 16.3, d: 24, az: -55, el: 14, fov: 30, shift: 0 },
};

/** What a cut to the bench sets, whatever came before: the cassette whole, the box on watch, nothing around. */
export const BENCHED = {
  shell: 0, smoke: 0, settle: 0, palm: 0, give: 0, trace: 0, burst: 0, flash: 0, vault: 0, pull: 0,
  explode: 0, core: 0, watch: 1, sense: 0, glitch: 0, drip: 0, jet: 0, ink: 0,
  litCase: 0, litBills: 0, litCtrl: 0, litInk: 0, note: 0, stain: 0, section: 0, drop: 0, pair: 0, seal: 0,
  mood: 0, gel: 0, pool: 0.2, grid: 0.16, fx: SYSTEM.centre[0], fy: SYSTEM.centre[1], fz: SYSTEM.centre[2], fs: SIZE,
};
/** What a cut to the station sets: night, the façade whole, the safe seen through, nobody, no smoke. The acts set the
 *  blast (burst, flash, smoke) themselves. The header's `marked` is the acts': a cut never touches it. */
export const STAGED = {
  shell: 1, day: 0, smoke: 0, settle: 0, palm: 0, give: 0, trace: 0, burst: 0, flash: 0, vault: 1, pull: 0,
  explode: 0, core: 0, watch: 1, sense: 0, glitch: 0, drip: 0, jet: 0, ink: 0,
  litCase: 0, litBills: 0, litCtrl: 0, litInk: 0, note: 0, stain: 0, section: 0, drop: 0, pair: 0, seal: 0,
  mood: 1, gel: 0, fx: 0, fy: FY, fz: 0, fs: 260,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const station = buildStation();
  const facade = buildFacade();
  const hero = buildCassette();
  const others = [1, 2, 3].map(() => buildCassette({ lite: true }));
  others.forEach((c, i) => facade.A[`slot${i + 1}`].add(c.root));
  const notes = { hero: makeNote(), taint: makeNote(), torn: makeNote({ torn: true }), change: [makeNote(), makeNote(), makeNote()] };
  const site = new THREE.Group();
  site.add(station.group, facade.group);
  const slotMount = new THREE.Group(); // the hero's centre in its slot; `pull` slides it toward the opening (+z)
  facade.A.slot0.add(slotMount);
  // the counter: the change spread on it, the stained note, the torn one (chute) — laid flat, face up
  const counter = new THREE.Group();
  counter.position.set(...CHANGE);
  site.add(counter);
  const flat = (n, x, z, yaw) => {
    n.root.rotation.set(-Math.PI / 2, 0, yaw);
    n.root.position.set(x, 0.05, z);
    counter.add(n.root);
  };
  flat(notes.change[0], -10, 2, 0.12);
  flat(notes.change[1], -4, -3, -0.08);
  flat(notes.change[2], 8, 3, 0.2);
  flat(notes.torn, -9, 0, 0.05);
  const palmMount = new THREE.Group(); // the note on your palm (comment, promesse « combien »)
  station.A.palm.add(palmMount);
  const bench = makeBench(SIZE);
  const benchMount = new THREE.Group(); // the cassette's centre on the bench
  benchMount.position.set(...BENCHAT);
  const noteMount = new THREE.Group(); // the hero note standing beside it
  noteMount.position.set(...NOTEAT);
  noteMount.rotation.y = -0.35;
  noteMount.add(notes.hero.root);
  bench.group.add(benchMount, noteMount);
  scene.add(site, bench.group);
  stage.grade.gel.set(0xff5b2e);

  const idle = { stain: 0, section: 0, seal: 0, lit: 0 };
  const stained = { stain: 1, section: 0, seal: 0, lit: 0 };
  const sys = { bench: 0, explode: 0, core: 0, watch: 1, sense: 0, glitch: 0, drip: 0, jet: 0, ink: 0, litCase: 0, litBills: 0, litCtrl: 0, litInk: 0 };
  const quiet = { bench: 0, explode: 0, core: 0, watch: 1, sense: 0, glitch: 0, drip: 0, jet: 0, ink: 0, litCase: 0, litBills: 0, litCtrl: 0, litInk: 0 };
  const heroNote = { stain: 0, section: 0, seal: 0, lit: 0 };
  return {
    station, facade, hero, others, notes, bench, site,
    /** Every frame (and several times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const onBench = S.set === SET.BENCH;
      const px = stage.pixelScale();
      bench.group.visible = onBench;
      site.visible = !onBench;
      const home = onBench ? benchMount : slotMount;
      if (hero.root.parent !== home) home.add(hero.root);
      slotMount.position.z = 26 * S.pull;
      sys.bench = onBench ? 1 : 0; sys.explode = onBench ? S.explode : 0; sys.core = S.core; sys.watch = S.watch; sys.sense = S.sense;
      sys.glitch = S.glitch; sys.drip = S.drip; sys.jet = S.jet; sys.ink = S.ink;
      sys.litCase = S.litCase; sys.litBills = S.litBills; sys.litCtrl = S.litCtrl; sys.litInk = S.litInk;
      hero.update(sys, time, px);
      if (onBench) {
        noteMount.visible = S.note > 0.01;
        heroNote.stain = S.stain; heroNote.section = S.section;
        notes.hero.update(heroNote, time, px);
        bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
      } else {
        for (const c of others) { quiet.watch = S.watch; quiet.ink = S.ink; c.update(quiet, time, px); }
        station.update({ shell: S.shell, day: S.day, smoke: S.smoke, settle: S.settle, palm: S.palm, give: S.give, trace: S.trace, flash: S.flash }, time, px);
        facade.update({ shell: S.shell, burst: S.burst, flash: S.flash, vault: S.vault }, time, px);
        // the stained note: falling onto the counter (drop), in your palm (palm > 0.5, switched on a cut), or right of
        // the torn one (pair)
        const onPalm = S.palm > 0.5 && S.pair < 0.5;
        const n = notes.taint.root;
        if (onPalm) {
          if (n.parent !== palmMount) palmMount.add(n);
          n.rotation.set(-Math.PI / 2, 0, 0.3);
          n.position.set(0, 0.6, 0);
        } else {
          if (n.parent !== counter) counter.add(n);
          const f = S.pair > 0.5 ? 0 : 1 - S.drop; // lying flat in the chute
          n.rotation.set(-Math.PI / 2 + 1.1 * f * Math.sin(3 * f), 0.6 * f, S.pair > 0.5 ? -0.04 : 0.5 + 0.8 * f);
          n.position.set(S.pair > 0.5 ? 9 : 1, 0.15 + 45 * f, S.pair > 0.5 ? 0 : 1);
        }
        n.visible = onPalm || S.drop > 0.001 || S.pair > 0.5;
        stained.seal = S.seal;
        notes.taint.update(stained, time, px);
        for (const c of notes.change) {
          c.root.visible = S.pair < 0.5;
          c.update(idle, time, px);
        }
        notes.torn.root.visible = S.pair > 0.5;
        notes.torn.update(idle, time, px);
      }
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      stage.air.amount = 0;
      setMood(stage, S.mood, onBench ? 0 : S.mood * 0.3);
      const d = stage.pose?.d ?? stage.cam.d;
      scene.fog.density = onBench ? bench.fog(d) : 0.00004;
    },
  };
}

export {
  SHOP, CANOPY, ISLANDS, ROAD, WALK, COUNTER, TILL, CHANGE, PALM, CASHIER,
  FASCIA, SAFE, SLOTS, CASSETTE, STACK, NOTE, CTRL, TANK, BENCHAT, NOTEAT, HOME, SYSTEM, FACTS,
};
