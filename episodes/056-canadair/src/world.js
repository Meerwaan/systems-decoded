// DOSSIER 056 — Canadair : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by canadair.js, mer.js, cote.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// Three sets on one stage. THE SEA: an evening over the Mediterranean, a maquis hill burning on the shore, the
// CL-415 skimming the sea to scoop, your small boat in the middle of the run — the plane's airframe seen like an
// X-ray (glass, fine lines) and solid in it only what the story names: the boat hull's bottom and its step, the
// tanks under the floor, the two scoops, the four doors, the two floats. THE BENCH: that same plane alone on its
// pool of light (the exploded view, the principle). THE NEXT FILE: the bench again, the 057's washing machine on it.
// The plane is ONE object, re-parented: the cut from the sea to the bench matches on it, in place.
// Three colours. signal is the threat: the fire, the overload (tanks full, scoops still out, the plane too heavy),
// your boat in the axis. veille is the system alive: the scoops drinking, the water in the tanks, the floats that
// hold it level, the doors opening, the water on the fire. ink is the rest — the airframe, the sea, the spray.
//
// THE STORY (docs/faits/056-canadair.md; the scene is a scenario, `sources` says so): an evening, a maquis fire on a
// hill by the sea; a Canadair comes down and touches the sea at ≈ 130 km/h without stopping; in 12 s, over ≈ 410 m,
// ≈ 6 t of water come in by two scoops behind the step — no pump: its speed pushes the water in. Your boat is in the
// middle of those 400 m: the plane reaches you in half the time. Full, the scoops come back up by themselves, it
// leaves the sea, and over the hill four doors unlatch and the water's weight opens them. Nobody is hurt; the plane
// never touches your boat (it passes beside it, its right float skimming by). Never at night: an evening, the sun
// just gone (the light is dusk's, the fire's).
//
// THE FILM IS SLOWED DOWN on the sea while the clock is the story's: the header counts the 12 s down from `run`
// (plan.js fillLeft: 12 s at the touch, 0 at 410 m) — the acts never write the clock, they move `run`. Act 1 is a
// slow motion (≈ 6 m of run per film second), act 2b runs at the story's own pace (≈ 34 m/s: the clock ticks real
// seconds to « Zéro »). The bench holds time (the run is held).
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import {
  DEG, PLANE, PIVOT, HULL, STEP, FLOOR, TANKS, SCOOP, DOORS, WING, ENGINE, TAIL, FLOAT, EXPLODE, SIZE, BENCHAT, SYSTEM,
  WATER, fillLeft, TOUCH, STRIP, AXIS, SAFE, BOAT, PAL, DIVER, HILL, hillY, FRONT, DROP, DROP_ALT, NEXT,
} from "./plan.js";
import { buildCanadair } from "./canadair.js";
import { buildMer } from "./mer.js";
import { buildCote } from "./cote.js";

export const SET = { BENCH: 0, SEA: 1, NEXT: 2 };
export { SIZE };
/** The story's speed on the run (≈ 410 m in 12 s ≈ 34 m/s), and the slow motion of act 1 (run per film second =
 *  MPS / SLOWMO ≈ 5.7 m). Act 2b runs at MPS (SLOWMO 1). */
export const MPS = WATER.run / WATER.seconds;
export const SLOWMO = 6;

/** A map point (cm, plan.js frame) → where it stands in the scene, for a given `run` (m) and `over` (0 sea, 1 hill).
 *  The camera follows the plane for free (it stands at the origin); a shot held FROM the sea (your boat, a point of
 *  the water) moves with `run`: write its pose in map cm and pass it through `onMap` at each end of the shot. */
export function mapToWorld(x, y, z, run, over = 0, alt = 0) {
  if (over < 0.5) return [x, y - alt * 100, z + run * 100];
  return [-(x - DROP.x), y - alt * 100, -(z - DROP.z - run * 100)];
}
/** A pose written in map cm (tx, ty, tz a map point; az in the map's frame) → the same pose in the scene. */
export function onMap(pose, run, over = 0, alt = 0) {
  const [tx, ty, tz] = mapToWorld(pose.tx, pose.ty, pose.tz, run, over, alt);
  return { ...pose, tx, ty, tz, az: over < 0.5 ? pose.az : pose.az + 180 };
}

/** The studio (kit/lib/stage.js, docs/recette-agents.md « Les options du plateau »). ONE line switches it off.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE); every other pose says dof 0. `air` off (the fire's
 *  glow is the decor's, in its shaders). `finish` the solids' grain (full screen only). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };
const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };

/** Map poses (tx, ty, tz in MAP cm): pass them through onMap(pose, run). PROVISIONAL, set on BOUCHONS. */
export const MAPVIEW = {
  // the hook, candidate (a): ON your boat, just behind its stem, at the water, a long lens on the plane coming at you
  prow: { ...P, tx: 777, ty: 674, tz: TOUCH.z, d: 20441, az: 177.42, el: -1.4, fov: 20, shift: 0, side: 0, drift: 0 },
  // (d) over your boat, behind you at the helm, 6 m up: the plane coming at you, the hill behind it
  overBoat: { ...P, tx: 0, ty: 300, tz: TOUCH.z, d: 23065, az: 175.8, el: 0.5, fov: 30, shift: 230, drift: 0 },
  // the comment: the map seen from high, the axis along the frame, your boat leaving it toward +x (500 m)
  map: { ...P, tx: 18000, ty: 0, tz: -22000, d: 260000, az: -20, el: 62, fov: 40, shift: 120, drift: 0.1 },
  // the diver, under the surface, the plane far over him
  diver: { ...P, tx: DIVER.x, ty: -DIVER.depth + 60, tz: DIVER.z, d: 900, az: -60, el: -4, fov: 34, shift: 100 },
  // your friend on his boat, standing in the axis, phone up — the plane coming back far behind him
  pal: { ...P, tx: PAL.x, ty: 160, tz: PAL.z, d: 1500, az: 165, el: 4, fov: 30, shift: 140 },
};

// The first frame is the hook, « Un avion fonce sur ton bateau. » : from the stem of your boat, at the water, a long
// lens on the Canadair coming at you head-on a few metres over the sea, the hill burning behind it.
// PROVISIONAL (candidate a, docs/056-actes.md « Les candidates de la première image »): the planche of four
// candidates chooses it (.cache/planches/056/image0.json), and it is pasted here before the acts are staged.
export const POSE0 = onMap(MAPVIEW.prow, -90, 0, 3); // FIRST.run, FIRST.over, FIRST.alt

export const FIRST = {
  set: SET.SEA,
  over: 0, //     0 the sea (the run, heading −z) · 1 over the hill (the drop, heading +z) — on a cut only
  /* ── where the plane is (world.js: the map slides under it) ── */
  run: -90, //    metres along its heading: over 0 from the touch (0 → 410 the run, the tanks full; < 0 still flying in) · over 1 from the drop point (0 right over it)
  alt: 3, //      metres: the keel at the step above the sea (−0.4 skimming: the hull in the water) — over the hill, DROP_ALT
  pitch: 3, //    degrees, nose up
  bank: 0, //     degrees, the right wing down (+) — a float touches the water past ≈ 1°
  prop: 1, //     the engines: 0 still → 1 full power (the propellers a disc, four blades ghosting slowly)
  shell: 1, //    the airframe's X-ray: glass and fine lines (0–1); the solids stay
  /* ── the system (canadair.js) ── */
  scoops: 1, //   the two scoops: 0 in the belly → 1 out (their mouths in the water once the hull skims)
  intake: 0, //   0–1 the water rushing in at the mouths and up the ducts into the tanks (veille heads)
  water: 0, //    0–1 the tanks' level (1 = full, 6 137 L): the header's litres read it
  brim: 0, //     0–1 full and the scoops still drinking: the water still coming in, the tanks over the line (signal) — « trop lourd »
  unlatch: 0, //  0–1 the four doors' latches let go (a veille tick on each)
  doors: 0, //    0 shut → 1 open (72°), pushed by the water; the dampers stretch
  release: 0, //  0–1 the water leaving by the doors: a curtain that falls to the ground (`floor`) — the tanks empty with it (the act moves `water` too)
  explode: 0, //  on the bench: 0 assembled → 1 apart, in ONE vertical frame (plan.js EXPLODE)
  section: 0, //  0–1 the hull cut open on its left side, from the step to the tanks: a scoop, its duct, its tank in profile (the principle)
  stream: 0, //   0–1 on the bench: the sea under the hull as streamlines rushing aft (+z) at « 130 km/h », into the scoop's mouth
  litHull: 0, litWings: 0, litFloor: 0, litTanks: 0, litStep: 0, litScoops: 0, litFloats: 0, litDoors: 0, // the part the voice names glows faintly veille
  /* ── the sea (mer.js) ── */
  sea: 1, //      0–1 the sea and the sky shown
  spray: 0, //    0–1 the hull's sheets of spray from the step and the two rooster tails behind the scoops (needs alt ≤ 0)
  floatL: 0, floatR: 0, // 0–1 a float in the water: its own small sheet of spray
  wake: 0, //     0–1 the wake left on the sea behind the run (a long pale scar)
  strip: 0, //    0–1 the 400 m marked on the sea (two ink lines and their ends)
  axis: 0, //     0–1 the whole axis (> 1 km of open sea) drawn on the sea (the comment)
  gap500: 0, //   0–1 the 500 m from the axis to your boat, drawn on the sea (a dimension line)
  clear: 0, //    0–1 the sea turns to glass around the diver (you see under its surface)
  seethru: 0, //  0–1 the sea turns to glass under the hull (a window ≈ 15 m round the step): the scoops' mouths, the roots of the spray
  /* ── the coast and the people (cote.js) ── */
  hill: 1, //     0–1 the shore and the hill (X-ray: its grid, its glass maquis)
  fire: 1, //     0–1 the front's strength on the flank
  smoke: 1, //    0–1 its smoke, lit from under
  douse: 0, //    0–1 the water lands on the front at DROP: a white burst, then steam rising; the flames there die
  boat: 1, //     0–1 your boat (glass) at BOAT
  boatX: BOAT.x / 100, // metres: your boat's distance from the axis (+x) — 17 in the run, 500 in the comment
  boatYaw: 0, //  degrees: your boat turned from facing the plane (+z) — it turns to leave the axis
  you: 1, //      0–1 you on your boat (glass, standing at the helm)
  pal: 0, //      0–1 your friend's boat and your friend standing on it, phone up (the like)
  diver: 0, //    0–1 the diver under the surface (the comment)
  teaser: 0, //   0–1 the 057's washing machine on the bench (SET.NEXT): X-ray, its two concrete blocks solid
  drum: 0, //     its drum's turn (revolutions): it starts to spin on the announcement, races into the loop
  /* ── the light ── */
  // what it stands around (`fx, fy, fz`) and `fs` its size; `mood` 0 veille → 1 signal (held frank: 0 or 1);
  // `gel` a signal light over the whole scene (it multiplies: black stays black); the bench's pool and grid
  fx: 0, fy: 250, fz: 0, fs: 3000, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

/** The state act 1 hands to act 2 (« Alors… on l'ouvre » : the time stops under the belly; act 2's benchCut keeps it,
 *  act 2b starts back on the sea from it). The run is held on the bench. */
export const HANDOFF = { run: 105, alt: -0.35, pitch: 4, bank: 0, water: 0.26, scoops: 1, intake: 1, spray: 1 };

/** The poses one act hands to the next (complete: nothing is inherited across a cut), in the SCENE's frame (the plane
 *  at the origin). PROVISIONAL: set on BOUCHONS (the plane a stack of grey boxes); the builders give better ones in
 *  their journals (docs/journal/056-canadair.md, 056-mer.md, 056-cote.md) — start from those. */
const [CX, CY, CZ] = SYSTEM.centre;
const BY = BENCHAT[1];
export const VIEW = {
  hook: POSE0,
  /* ── the sea, around the plane (it stands at the origin, the sea rushes under it) ── */
  // (b) at the water, three-quarter front-left, close: the plane rushing past over you, the hill behind it
  low: { ...P, tx: 0, ty: 200, tz: -200, d: 6500, az: -150, el: -1, fov: 30, shift: 160, drift: 0 },
  // (c) under the nose at the water, looking aft along the belly: the step, the scoops, the tail, the hill beyond
  nose: { ...P, tx: 0, ty: 160, tz: 300, d: 2300, az: 178, el: -2, fov: 44, shift: 260, drift: 0 },
  // the promise: a low lateral travelling along the hull's left flank, the spray under the belly
  flank: { ...P, tx: 0, ty: 140, tz: -150, d: 3600, az: -94, el: 2, fov: 30, shift: 150 },
  // the scene: high behind the fin, looking ahead (−z): the strip, your boat in it — over the tail, the hill behind
  tail: { ...P, tx: 0, ty: 0, tz: -3800, d: 6200, az: 4, el: 14, fov: 36, shift: 0 },
  // « ventre »: low under the left side of the belly, the step and the scoops in the water — act 2 cuts from it
  belly: { ...P, ...CLOSE, tx: 0, ty: 110, tz: 20, d: 950, az: -118, el: -3, fov: 32, shift: 120 }, // the camera stays over the water (y > −alt·100)
  // act 2b: the whole plane three-quarter front, X-ray, skimming
  xray: { ...P, tx: 0, ty: 260, tz: -100, d: 5200, az: -138, el: 10, fov: 30, shift: 140 },
  // a float in the water, three-quarter front, at the water (the left one: the key's side)
  floatL: { ...P, ...CLOSE, tx: -FLOAT.x, ty: 60, tz: FLOAT.z, d: 1300, az: -128, el: 4, fov: 30, shift: 120 },
  // the take-off, from the water, low and beside: the hull leaving the sea
  takeoff: { ...P, tx: 0, ty: 200, tz: -300, d: 5200, az: -112, el: -1, fov: 32, shift: 160 },
  /* ── over the hill (over 1: the hill ahead, −z) ── */
  // under the plane, looking up at the doors (left-front), the hill and the fire far under
  doorsUnder: { ...P, ...CLOSE, tx: 0, ty: 20, tz: -150, d: 1500, az: -60, el: -38, fov: 32, shift: 80 },
  // beside the plane, at its height: the curtain falling to the front
  dropWide: { ...P, tx: 0, ty: -1500, tz: -800, d: 13000, az: -88, el: 26, fov: 34, shift: 0 },
  // the chute: the empty plane climbing over the hill, seen from behind-left
  climb: { ...P, tx: 0, ty: 200, tz: 0, d: 7000, az: -30, el: 6, fov: 32, shift: 140 },
  /* ── on the bench (the plane at BENCHAT: a point of the plane is at the same place there as on the sea + BENCHAT) ── */
  whole: { ...P, tx: CX, ty: CY + BY, tz: CZ, d: 7600, az: -38, el: 20, fov: 30, shift: 130 },
  // the exploded view, in ONE vertical frame, three-quarter low
  exploded: { ...P, tx: CX, ty: CY + BY + 140, tz: CZ, d: 9800, az: -36, el: 14, fov: 30, shift: 120 },
  // the step and the two scoops, from under, three-quarter rear-left
  under: { ...P, ...CLOSE, tx: 0, ty: BY + 10, tz: STEP.z + 30, d: 1100, az: -42, el: -22, fov: 30, shift: 140 },
  // the principle: the hull cut open, a scoop, its duct, its tank — in PROFILE, from the left
  section: { ...P, tx: -SCOOP.x, ty: BY + 30, tz: -117, d: 1500, az: -90, el: 2, fov: 30, shift: 100 }, // d < 1150: the left float stands between
  // the tanks under the floor, from above-left
  tanks: { ...P, ...CLOSE, tx: 0, ty: BY + 70, tz: TANKS.z0 / 2 + TANKS.z1 / 2, d: 1500, az: -50, el: 44, fov: 30, shift: 130 },
  // …and the same on the sea (the plane at the origin): « Zéro. Plein. »
  tanksSea: { ...P, ...CLOSE, tx: 0, ty: 70, tz: TANKS.z0 / 2 + TANKS.z1 / 2, d: 1500, az: -50, el: 44, fov: 30, shift: 130 },
  /* ── the next file (SET.NEXT) ── */
  next: { ...P, tx: NEXT.drum[0], ty: NEXT.drum[1], tz: NEXT.drum[2], d: 420, az: -28, el: 14, fov: 30, shift: 120 },
  drum: { ...P, ...CLOSE, tx: NEXT.drum[0], ty: NEXT.drum[1], tz: NEXT.drum[2], d: 150, az: -4, el: 2, fov: 30, shift: 60 },
};

/** What a cut to the bench sets, whatever came before: the plane alone, at rest, dry outside, nobody. `run`, `water`,
 *  `scoops` and `intake` keep their story values (the header goes on reading them; act 2 starts from HANDOFF). */
export const BENCHED = {
  over: 0, alt: 0, pitch: 0, bank: 0, prop: 0.6, shell: 1, brim: 0, unlatch: 0, doors: 0, release: 0, explode: 0, section: 0, stream: 0,
  litHull: 0, litWings: 0, litFloor: 0, litTanks: 0, litStep: 0, litScoops: 0, litFloats: 0, litDoors: 0,
  sea: 0, spray: 0, floatL: 0, floatR: 0, wake: 0, strip: 0, axis: 0, gap500: 0, clear: 0, seethru: 0,
  hill: 0, douse: 0, boat: 0, you: 0, pal: 0, diver: 0, teaser: 0,
  mood: 0, gel: 0, pool: 0.2, grid: 0.16, fx: CX, fy: CY + BY, fz: CZ, fs: SIZE,
};
/** What a cut to the sea sets: evening, the hill burning, your boat in the run, the plane skimming at full power with
 *  its scoops out. `run`, `water`, `alt` are the act's (write them). */
export const STAGED = {
  set: SET.SEA, over: 0, pitch: 4, bank: 0, prop: 1, shell: 1, scoops: 1, intake: 1, brim: 0, unlatch: 0, doors: 0, release: 0,
  explode: 0, section: 0, stream: 0, litHull: 0, litWings: 0, litFloor: 0, litTanks: 0, litStep: 0, litScoops: 0, litFloats: 0, litDoors: 0,
  sea: 1, spray: 1, floatL: 0, floatR: 0, wake: 1, strip: 0, axis: 0, gap500: 0, clear: 0, seethru: 0,
  hill: 1, fire: 1, smoke: 1, douse: 0, boat: 1, boatX: BOAT.x / 100, boatYaw: 0, you: 1, pal: 0, diver: 0, teaser: 0,
  mood: 1, gel: 0, fx: 0, fy: 250, fz: 0, fs: 3000,
};
/** What a cut over the hill sets (over 1): the plane full, scoops in, at the drop's height, a little before the drop
 *  point; the doors shut. */
export const OVERHILL = {
  ...STAGED, over: 1, run: -160, alt: DROP_ALT, pitch: 2, scoops: 0, intake: 0, spray: 0, wake: 0, boat: 0, you: 0, water: 1,
};
/** What a cut to the next file sets: the bench, the plane gone, the washing machine on the pool. */
export const NEXTED = { ...BENCHED, set: SET.NEXT, teaser: 1, fx: NEXT.drum[0], fy: NEXT.drum[1], fz: NEXT.drum[2], fs: 90 };

const FOG_SEA = 0.0000032; // what lies 2 km away still reads (the hill), the horizon melts

export function buildWorld(stage) {
  const { scene } = stage;
  const plane = buildCanadair();
  const mer = buildMer();
  const cote = buildCote();

  // THE SEA SET: the map (sea, sky, coast, boats) slides and turns under the plane; the plane's mount lifts and tilts it
  const sea = new THREE.Group();
  const map = new THREE.Group(); // the map's frame (plan.js), moved by run / over
  map.add(mer.group, cote.group);
  const mount = new THREE.Group(); // the plane's place: the origin, always (the map is lowered by alt instead)
  const tilt = new THREE.Group(); //  turned by pitch / bank about PIVOT
  tilt.position.set(...PIVOT);
  const inner = new THREE.Group();
  inner.position.set(-PIVOT[0], -PIVOT[1], -PIVOT[2]);
  tilt.add(inner);
  mount.add(tilt);
  sea.add(map, mount, mer.wash); // the wash (spray, wake): the plane's place at the sea's level, no attitude

  // THE BENCH (the plane, or the next file's machine)
  const bench = makeBench(SIZE);
  const benchMount = new THREE.Group();
  benchMount.position.set(...BENCHAT);
  bench.group.add(benchMount);
  const nextMount = new THREE.Group(); // the washing machine stands on the bench's floor
  nextMount.add(cote.teaser);
  bench.group.add(nextMount);
  scene.add(sea, bench.group);
  stage.grade.gel.set(0xff5b2e);

  return {
    plane, mer, cote, sea, map, bench,
    /** Every frame (and several times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const onSea = S.set === SET.SEA;
      const onNext = S.set === SET.NEXT;
      const px = stage.pixelScale();
      bench.group.visible = !onSea;
      sea.visible = onSea;
      const over = S.over >= 0.5 ? 1 : 0;

      // the map under the plane
      if (over) {
        map.rotation.y = Math.PI;
        map.position.set(DROP.x, -S.alt * 100, DROP.z + S.run * 100); // = −R(π)·(the plane's map point), lowered by alt
      } else {
        map.rotation.y = 0;
        map.position.set(0, -S.alt * 100, S.run * 100);
      }
      // the plane: lifted, tilted (pitch nose up +, bank right wing down +)
      mer.wash.position.set(0, -S.alt * 100, 0); // the sea's level under the plane
      tilt.rotation.set(S.pitch * DEG, 0, -S.bank * DEG);
      const home = onSea ? inner : benchMount;
      if (plane.root.parent !== home) home.add(plane.root);
      plane.root.visible = !onNext;
      // the ground under the plane (the curtain's length): the sea, or the hill under it
      const [gx, gz] = over ? [DROP.x, DROP.z + S.run * 100] : [0, -S.run * 100];
      const ground = over ? hillY(gx, gz) : 0;
      plane.update({
        bench: onSea ? 0 : 1, shell: S.shell, prop: S.prop, scoops: S.scoops, intake: S.intake, water: S.water, brim: S.brim,
        unlatch: S.unlatch, doors: S.doors, release: S.release, floor: onSea ? S.alt * 100 - ground : BENCHAT[1],
        explode: onSea ? 0 : S.explode, section: S.section, stream: onSea ? 0 : S.stream,
        litHull: S.litHull, litWings: S.litWings, litFloor: S.litFloor, litTanks: S.litTanks, litStep: S.litStep,
        litScoops: S.litScoops, litFloats: S.litFloats, litDoors: S.litDoors,
      }, time, px);
      if (onSea) {
        mer.update({
          sea: S.sea, run: S.run, over, alt: S.alt, pitch: S.pitch, bank: S.bank, spray: S.spray, floatL: S.floatL, floatR: S.floatR,
          wake: S.wake, strip: S.strip, axis: S.axis, gap500: S.gap500, clear: S.clear, seethru: S.seethru, scoops: S.scoops, fire: S.fire * S.hill, boatX: S.boatX,
        }, time, px, stage.camera);
        cote.update({
          hill: S.hill, fire: S.fire, smoke: S.smoke, douse: S.douse, boat: S.boat, boatX: S.boatX, boatYaw: S.boatYaw, you: S.you,
          pal: S.pal, diver: S.diver, teaser: 0, drum: S.drum, run: S.run, over,
        }, time, px);
      } else {
        bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
        cote.update({
          hill: 0, fire: 0, smoke: 0, douse: 0, boat: 0, boatX: S.boatX, boatYaw: 0, you: 0, pal: 0, diver: 0,
          teaser: onNext ? S.teaser : 0, drum: S.drum, run: S.run, over: 0,
        }, time, px);
      }
      cote.teaser.visible = onNext;
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      stage.air.amount = 0;
      setMood(stage, S.mood, onSea ? S.mood * 0.3 : 0);
      const d = stage.pose?.d ?? stage.cam.d;
      scene.fog.density = onSea ? FOG_SEA : bench.fog(d);
    },
  };
}


export {
  DEG, PLANE, PIVOT, HULL, STEP, FLOOR, TANKS, SCOOP, DOORS, WING, ENGINE, TAIL, FLOAT, EXPLODE, BENCHAT, SYSTEM,
  WATER, fillLeft, TOUCH, STRIP, AXIS, SAFE, BOAT, PAL, DIVER, HILL, hillY, FRONT, DROP, DROP_ALT, NEXT,
};
