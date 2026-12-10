// DOSSIER 070 — L'obus de 14-18 : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by model.js, champ.js, tracteur.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
//
// Two sets. The FIELD: a ploughed field of the old front at the end of the day — stubble on the land still to plough,
// the turned furrows, the hedges and the far tree line, a low sun painted in the sky (champ.js); a tractor and its
// mounted plough, the farmer, the démineurs' van (tracteur.js); and in the ground, the shell — SOLID AND PAINTED with
// rust (model.js). `site` 1 swaps the field for the bare plain of the démineurs' site, at the same origin. The BENCH: the
// same shell alone on its pool of light — exploded along its axis, its fuse cut open, in a gun tube, in its crate, on a
// mantel shelf. ONE object, re-parented.
// Three colours. signal is the threat: the fuse that pulses (`warn`), the aged explosive (`age`), the fire chain, the
// blast. veille is the system alive: the locks (the heart, `litLocks`) — and nothing else. ink is the rest; the sun is
// ink (warm white), never a fourth colour.
//
// EXACTITUDE (docs/faits/070-contre-verification.md): the share's blow NEVER arms the shell (no lock moves in the
// field: `setback`, `swing` stay 0 there except in the comment's « peut-être »); no « 12 000 » anywhere; at rest the
// locks are ENGAGED, nothing « désaligné »; the destruction place is never named, and it is the démineurs' own
// charge (`donor`) that sets the shell off — the fuse's striker never fires at the site.
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import { DEG, SHELL, EXPLODE, BENCH, FIELD_SHELL, HIT, TRACTOR, PLOUGH, FIELD, SUN, SITE } from "./plan.js";
import { buildModel } from "./model.js";
import { buildChamp } from "./champ.js";
import { buildTracteur } from "./tracteur.js";

export const SET = { BENCH: 0, FIELD: 1 };
/** ≈ the radius of the system on the bench: sizes the bench, its light, its shadows. */
export const SIZE = BENCH.size;
/** Where the shell's middle stands on the bench (the pivot of `tilt`). */
const [CX, CY, CZ] = BENCH.centre;
/** A point along the shell's axis (s cm from the base) on the bench, for `tilt` degrees: aim a pose with it. */
export const onAxis = (s, tilt = 0) => [CX + (s - CY) * Math.sin(tilt * DEG), CY + (s - CY) * Math.cos(tilt * DEG), CZ];
/** A point along the shell's axis in the field (s cm from the base, `sink` 0). */
export function inField(s) {
  const [bx, by, bz] = FIELD_SHELL.base;
  const p = FIELD_SHELL.pitch * DEG, y = FIELD_SHELL.yaw * DEG;
  return [bx + s * Math.sin(p) * Math.sin(y), by + s * Math.cos(p), bz + s * Math.sin(p) * Math.cos(y)];
}
const T = (p) => ({ tx: p[0], ty: p[1], tz: p[2] });

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE); `air` off (no net gain shown yet); `finish` on the solids. */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };
const P = { fov: 30, side: 0, roll: 0, drift: 0.3, dof: 0 };

// The first frame is the hook, « Ta charrue heurte un obus » : low in the furrow, the share of the rear plough body
// striking the ogive in a spray of earth, the shell solid and rust-painted on ≈ 40 % of the width, its fuse toward us,
// the tractor's rear wheels and cab beyond, the low sun behind them (contre-jour). CHOSEN (retouche 08/12, candidate
// B1 of .cache/planches/070/image0-v2.jpg): the flank, long lens, eye ≈ 10 cm; the horizon crosses the shell, its
// golden air under the title, the sun guessed at left past the middle body, the clods flying against the sky.
// The eye stays ABOVE the stubble (ty + d·sin el ≥ 4 cm): no pose looks from under the ground.
export const POSE0 = { tx: 4, ty: 6, tz: 2, d: 110, az: -14, el: 2, fov: 40, shift: -110, side: 70, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.FIELD,
  /* ── the field (champ.js) ── */
  dusk: 0, //     the light: 0 the low sun of the hook (end of the day) → 1 dusk (1916, the four shells falling): sky, sun lower and redder-ink, field darker
  cut: 0, //      the soil cutaway (0–1): the ground at z > FIELD.cut.z goes, the shell seen IN the earth, its layers
  sink: 0, //     cm the shell lies deeper than in the hook (world.js moves it down along −y; negative: up in the air; the earth over it is champ.js's)
  others: 0, //   the other shells half out of the furrows all over the field (0–1, they rise out of the soil)
  fall: 0, //     1916: three shells fall into the field and burst in puffs of earth (0 → 1 over ≈ 1.6 s); the fourth is OURS — the
  //               hero itself, dropped by the act through `sink` (≈ −400 → 40: it plunges in diagonally and stays)
  site: 0, //     0 the field · 1 the démineurs' site, bare and empty (same origin; the tractor hidden)
  donor: 0, //    the démineurs' charge laid against the shell in the pit, its wire running away (0–1)
  blast: 0, //    the column of earth and fire at the site (0 → 1 over ≈ 2.5 s: flash, column, clods falling back)
  /* ── the tractor, the plough, the people (tracteur.js) ── */
  advance: 0, //  cm the tractor and the plough have moved along −x from the hook's position (negative: before the share reaches the shell)
  engine: 1, //   the engine runs (0–1): exhaust smoke, the body's shiver, the ripples in the soil round the shell (champ.js reads it too)
  spray: 1, //    the spray where the share meets the ogive: clods and dust (and three small sparks at the steel, never at the fuse) — 1 at the blow, decays
  tractor: 1, //  the tractor and the plough shown (0–1): 0 in 1916 and at the site
  you: 0, //      0 you in the cab (a seated silhouette behind the glass) → 1 standing in the furrow beside the shell
  reach: 0, //    your hand toward the shell (1: a few cm from the rust) — and it stops
  call: 0, //     you have stepped back, phone at your ear (0–1)
  stake: 0, //    a marker stake planted by the shell, its little signal flag (0–1)
  squad: 0, //    the démineurs: their van at the field edge, two of them walking to the shell (0–1)
  /* ── where the shell stands (world.js) ── */
  heave: 1, //    the shell's jolt under the share (0–1: it rocks a few degrees and settles)
  tilt: 0, //     on the bench, degrees the axis leans from the vertical toward +x, about the shell's middle (50 for the exploded view)
  /* ── the system (model.js) ── */
  explode: 0, //  on the bench: 0 assembled → 1 apart ALONG THE AXIS, in the order of plan.js → EXPLODE (fuse first, the locks last)
  xray: 0, //     the steel body (and the fuse's brass) turns to glass: the charge, the relay and the fuse's inside seen, solid
  section: 0, //  the shell and its fuse cut in half (the half at local z > 0 goes): the inside in section, large
  rust: 1, //     1 the shell as it comes out of the ground (rust, earth in the band) → 0 new, painted (1916; the chute's twin is always 0)
  age: 0, //      the explosive: 0 one cast block (pale) → 1 in grains turning signal (old, more sensitive)
  setback: 0, //  the inertia sleeve (masselotte) slides aft, freeing its lug (the acceleration) — 0 locked
  swing: 0, //    the two centrifugal arms swing out (the rotation) — 0 locked. Both 1 = armed: NEVER in the field at the blow
  spin: 0, //     the shell's roll about its axis, in TURNS (the acts make it grow: the rifling's rotation)
  fire: 0, //     the fire's path drawn along the chain: 0 → 0.33 striker→detonator, → 0.66 relay, → 1 the charge (an illustration, signal)
  burst: 0, //    at the site: the charge flashes signal (0 → 0.5) and the shell is gone (≥ 0.6)
  warn: 0.3, //   the fuse pulses signal (0–1): « il peut encore partir »
  twin: 0, //     a new twin beside the hero (rust 0, age 0) — the chute
  barrel: 0, //   the gun tube around the shell, glass, its rifling lines (0–1) — the principle
  bore: 0, //     cm the shell has travelled up the tube (≥ BENCH.barrel.len: out of the muzzle)
  flash: 0, //    the muzzle flash / the firing (0 → 1 → 0 in ≈ 0.25 s)
  crate: 0, //    the wooden ammunition crate round the shell (0–1) — « en route »
  rattle: 0, //   the crate jolts on the road (0–1, the act holds it; the fuse inside does NOT move)
  mantel: 0, //   the stone mantel shelf under the standing shell (0–1) — the like
  litBody: 0, litCharge: 0, litFuse: 0, litStriker: 0, litDet: 0, litRelay: 0, litLocks: 0, // the part the voice names: a faint lift of its light (ink); litLocks is veille, the heart
  /* ── the light ── */
  // what it stands around (fx, fy, fz) and its size fs; mood 0 veille → 1 signal (held frank); gel; the bench's pool and grid
  fx: 0, fy: 8, fz: 0, fs: 260, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

/** The poses (complete). Set on STUBS: the sets' journals give better ones (docs/journal/070-*.md). */
const FUSE_F = inField(29), MID_F = inField(16);
export const VIEW = {
  hook: POSE0,
  /* ── the field ── */
  // the field from high above, toward the sun: the other shells half out of the furrows (promesse, « 500 tonnes »)
  above: { ...P, tx: -300, ty: 0, tz: -200, d: 2400, az: 20, el: 50, fov: 44, shift: 0 },

  fieldBack: { ...P, tx: 0, ty: 40, tz: 0, d: 420, az: 22, el: -1, fov: 44, shift: 0 }, // wide field against the sun
  // along the share to the ogive, low, from the plough's side (scène: « ton soc touche l'acier »)
  share: { ...P, ...T(HIT), d: 70, az: 75, el: 2, fov: 36, shift: 40 },
  // the fuse under the share, close, in the low light: « c'est elle qu'on ouvre » — act 2 cuts to the bench from here
  fuse: { ...P, ...CLOSE, ...T(FUSE_F), d: 34, az: 35, el: 4, fov: 32, shift: 40 },
  // the shell whole in the furrow, three quarters, the share and a tractor wheel behind
  system: { ...P, ...T(MID_F), d: 95, az: 40, el: 4, fov: 34, shift: 40 },
  // 1916 at dusk, wide and low: the four shells fall into the field
  dusk: { ...P, tx: -100, ty: 150, tz: 0, d: 1600, az: 15, el: 2, fov: 44, shift: 0 },
  // the soil cut open: the shell asleep in the ground, the stubble above (cut 1) — « sous ton champ »
  ground: { ...P, tx: 0, ty: -25, tz: 0, d: 240, az: 0, el: 2, fov: 36, shift: 0 },

  groundWide: { ...P, tx: -150, ty: 40, tz: 0, d: 700, az: 0, el: 4, fov: 36, shift: 60 }, // cut 1, advance −300 → −120: the whole tractor on the surface line
  // you beside the tractor, in the furrow, your hand going to the shell (zéro)
  you: { ...P, tx: -20, ty: 70, tz: 30, d: 400, az: 35, el: 2, fov: 40, shift: 60 },
  // the hand a few cm from the rust (CLOSE)
  hand: { ...P, ...CLOSE, tx: -3, ty: 14, tz: 1, d: 140, az: 15, el: 30, fov: 34, shift: 40 },
  // the exhaust and the cab: the key turns, the smoke dies
  cab: { ...P, tx: -330, ty: 250, tz: -40, d: 520, az: -30, el: 4, fov: 36, shift: 0 },
  // the démineurs: their van at the field edge, two walking to the stake (squad 1)
  squadIn: { ...P, tx: 400, ty: 80, tz: -700, d: 1320, az: -25, el: 2, fov: 40, shift: 60 }, // the van far off, démineurs getting out (squad 0 → 0.6)

  squad: { ...P, tx: 110, ty: 80, tz: 40, d: 800, az: -8, el: 5, fov: 40, shift: 60 },
  // the site: the shell in its pit, the démineurs' charge against it (site 1)
  pit: { ...P, ...CLOSE, tx: 0, ty: -32, tz: 0, d: 170, az: 30, el: 42, fov: 36, shift: 40 },
  // the site wide, low: the column of earth and fire (site 1, blast) — the climax, the biggest shot of the film
  blast: { ...P, tx: 0, ty: 650, tz: 0, d: 2300, az: 30, el: -6, fov: 50, shift: 0 },
  /* ── the bench (aim with onAxis(s, tilt)) ── */
  // « Alors… » the shell whole, solid, on its halo, three quarters (tilt 50): 60-80 % of the width
  whole: { ...P, ...T(onAxis(16, 50)), d: 110, az: -25, el: 12, fov: 28, shift: 40 },
  // the exploded view, the column along the axis, diagonal (tilt 50): every part in 440-1160
  exploded: { ...P, ...T(onAxis(20, 50)), d: 194, az: -18, el: 12, fov: 28, shift: 140, side: 35 },
  // the heart (the locks, exploded, tilt 50), close
  heart: { ...P, ...CLOSE, ...T(onAxis(31.8, 50)), d: 24, az: -30, el: 10, fov: 30, shift: 40 },
  // the fuse assembled, cut open (section 1, tilt 50): the principle, large
  section: { ...P, ...CLOSE, ...T(onAxis(28.5, 50)), d: 40, az: -8, el: 6, fov: 30, shift: 30 },
  // the shell in its gun tube (barrel 1, tilt 50: the tube at 40° elevation), the muzzle in frame
  barrel: { ...P, ...T(onAxis(50, 50)), d: 210, az: -15, el: 6, fov: 30, shift: 40 },
  // in its crate, lying (tilt 90), the lid open
  crate: { ...P, ...T(onAxis(16, 90)), d: 95, az: -35, el: 26, fov: 30, shift: 40 },
  // the chute: the new twin and the old one side by side, standing (tilt 0), X-ray
  twins: { ...P, tx: -6, ty: 16, tz: -2, d: 120, az: -20, el: 8, fov: 28, shift: 40 },
  // the like: the shell standing on its mantel shelf (tilt 0)
  mantel: { ...P, ...T(onAxis(14, 0)), d: 110, az: -30, el: 6, fov: 28, shift: 40 },
};

/** What a cut to the bench sets, whatever came before: the shell alone, assembled, at rest, the field gone.
 *  `rust`, `age`, `tilt`, `spin`, `warn` stay the act's (say them in the cut). */
export const BENCHED = {
  explode: 0, xray: 0, section: 0, setback: 0, swing: 0, fire: 0, burst: 0, twin: 0, barrel: 0, bore: 0, flash: 0,
  crate: 0, rattle: 0, mantel: 0, heave: 0,
  litBody: 0, litCharge: 0, litFuse: 0, litStriker: 0, litDet: 0, litRelay: 0, litLocks: 0,
  mood: 0, gel: 0, pool: 0.2, grid: 0.16, fx: CX, fy: CY, fz: CZ, fs: SIZE,
};
/** What a cut to the field sets: the field of the hook's light, the shell in its furrow, solid. `advance`, `engine`,
 *  `you`, `reach`, `call`, `stake`, `squad`, `sink`, `rust`, `age`, `warn` are the act's. */
export const STAGED = {
  dusk: 0, cut: 0, others: 0, fall: 0, site: 0, donor: 0, blast: 0, spray: 0, tractor: 1, heave: 0, tilt: 0,
  explode: 0, xray: 0, section: 0, setback: 0, swing: 0, fire: 0, burst: 0, twin: 0, barrel: 0, bore: 0, flash: 0,
  crate: 0, rattle: 0, mantel: 0,
  litBody: 0, litCharge: 0, litFuse: 0, litStriker: 0, litDet: 0, litRelay: 0, litLocks: 0,
  mood: 1, gel: 0, fx: 0, fy: 8, fz: 0, fs: 260,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const champ = buildChamp();
  const tracteur = buildTracteur();
  const hero = buildModel();

  const set = new THREE.Group(); // the field: champ, tracteur, and the shell's mount
  const fieldMount = new THREE.Group(); // the shell in the field (or in the pit at the site): position + orientation
  set.add(champ.group, tracteur.group, fieldMount);
  const bench = makeBench(SIZE);
  const benchPivot = new THREE.Group(); // `tilt` about the shell's middle
  benchPivot.position.set(CX, CY, CZ);
  const benchMount = new THREE.Group();
  benchMount.position.set(0, -CY, 0);
  benchPivot.add(benchMount);
  bench.group.add(benchPivot);
  scene.add(set, bench.group);
  stage.grade.gel.set(0xff5b2e);

  const place = (g, { base, yaw, pitch }, sink, rock) => {
    g.position.set(base[0], base[1] - sink, base[2]);
    // +y → the nose: pitch away from the vertical, toward the azimuth `yaw` (az convention: 0 → +z, 90 → +x)
    g.rotation.set(0, 0, 0);
    g.rotateY(yaw * DEG);
    g.rotateX((pitch + rock) * DEG);
  };

  const MP = {
    bench: 0, explode: 0, xray: 0, section: 0, rust: 1, age: 0, setback: 0, swing: 0, spin: 0, fire: 0, burst: 0, warn: 0,
    twin: 0, barrel: 0, bore: 0, flash: 0, crate: 0, rattle: 0, mantel: 0,
    litBody: 0, litCharge: 0, litFuse: 0, litStriker: 0, litDet: 0, litRelay: 0, litLocks: 0, mood: 0,
  };
  const CP = { dusk: 0, cut: 0, others: 0, fall: 0, site: 0, donor: 0, blast: 0, engine: 0, mood: 0, sink: 0 };
  const TP = { advance: 0, engine: 0, spray: 0, tractor: 1, you: 0, reach: 0, call: 0, stake: 0, squad: 0, site: 0, cut: 0, dusk: 0, mood: 0 };

  return {
    hero, champ, tracteur, bench, set,
    /** Every frame (and several times per frame: it depends on S and `time` only — nothing allocated). */
    apply(S, time) {
      const onBench = S.set === SET.BENCH;
      const px = stage.pixelScale();
      bench.group.visible = onBench;
      set.visible = !onBench;
      const home = onBench ? benchMount : fieldMount;
      if (hero.root.parent !== home) home.add(hero.root);

      if (onBench) {
        benchPivot.rotation.set(0, 0, -S.tilt * DEG); // the nose leans toward +x
        bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
        bench.surface.group.visible = S.mantel < 0.5; // the mantel shelf stands where the floor is
      } else {
        // the blow: the shell rocks a few degrees under the share (the act damps `heave` 1 → 0)
        const rock = 3.5 * S.heave * Math.sin(time * 31);
        place(fieldMount, S.site >= 0.5 ? SITE.shell : FIELD_SHELL, S.sink, rock);
        CP.dusk = S.dusk; CP.cut = S.cut; CP.others = S.others; CP.fall = S.fall; CP.site = S.site; CP.donor = S.donor;
        CP.blast = S.blast; CP.engine = S.engine; CP.mood = S.mood; CP.sink = S.sink;
        champ.update(CP, time, px);
        TP.advance = S.advance; TP.engine = S.engine; TP.spray = S.spray; TP.tractor = S.tractor * (S.site >= 0.5 ? 0 : 1);
        TP.you = S.you; TP.reach = S.reach; TP.call = S.call; TP.stake = S.stake; TP.squad = S.squad; TP.site = S.site;
        TP.cut = S.cut; TP.dusk = S.dusk; TP.mood = S.mood;
        tracteur.update(TP, time, px);
      }

      MP.bench = onBench ? 1 : 0; MP.explode = onBench ? S.explode : 0; MP.xray = S.xray; MP.section = S.section;
      MP.rust = S.rust; MP.age = S.age; MP.setback = S.setback; MP.swing = S.swing; MP.spin = S.spin; MP.fire = S.fire;
      MP.burst = S.burst; MP.warn = S.warn; MP.twin = onBench ? S.twin : 0; MP.barrel = onBench ? S.barrel : 0; MP.bore = S.bore;
      MP.flash = S.flash; MP.crate = onBench ? S.crate : 0; MP.rattle = S.rattle; MP.mantel = onBench ? S.mantel : 0;
      MP.litBody = S.litBody; MP.litCharge = S.litCharge; MP.litFuse = S.litFuse; MP.litStriker = S.litStriker;
      MP.litDet = S.litDet; MP.litRelay = S.litRelay; MP.litLocks = S.litLocks; MP.mood = S.mood;
      hero.update(MP, time, px);

      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, onBench ? 0 : S.mood * 0.3);
      const d = stage.pose?.d ?? stage.cam.d;
      scene.fog.density = onBench ? bench.fog(d) : 0.00002;
    },
  };
}

export { DEG, SHELL, EXPLODE, BENCH, FIELD_SHELL, HIT, TRACTOR, PLOUGH, FIELD, SUN, SITE };
