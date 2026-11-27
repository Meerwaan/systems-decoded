// DOSSIER 059 — Canon à neige : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by model.js, gerbe.js, piste.js — no import in it)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// Two sets. The PISTE: a ski run at night, still in grass four days before the opening, seen like an X-ray (piste.js:
// the slope, its grass, the floodlight and its halo, the sign, the far crests, the fog bank that rolls up from the
// valley) — and in it, SOLID, the fan gun on its tower (model.js) and its plume of drops (gerbe.js), dark near the
// nozzles, white where they have frozen. The BENCH: that same cannon alone on its pool of light, at the same place
// (benchCut, origin [0, 0, 0]): the exploded view. ONE object, re-parented: the cut matches on it, in place.
// Three colours. veille is the system alive: the water that runs up the mast and round the ring, the nucleators'
// air, the probe's pulses, the cabinet's lamp, the wet-bulb when it is cold enough. signal is the threat: the warm
// damp night, the wet-bulb when it is too warm, the drops that stay water. ink is the rest — and the snow.
//
// THE STORY (docs/faits/059-canon-a-neige.md; the night is a scenario, `sources` says so): a piste in grass, its
// station opens on Saturday. At +2 °C in DRY air (30 %) the wet-bulb is −2,8 °C: the cannon snows. At −2 °C in FOG
// (100 %) the wet-bulb is ≈ −2,0 °C, warmer than its start threshold (≈ −2,5): it refuses, and once running it stops
// (its valves shut, the fan winds down). The ORDER of the stop (valves, fan) is not sourced: the picture shows both,
// the voice fixes nothing. No freezing time in seconds anywhere; no number of nozzles shown (several nucleators, ON the
// ring); « des sondes », never « une station météo ».
//
// THE HEADER (main.js) reads three numbers of this state: `thermo` (the thermometer, its big readout, « +2 °C »),
// `humid` (the wet-bulb, its second readout « Humide », shown from « température humide » on) and `gauge` (the panel of
// the two needles and the −2,5 threshold, in the top slot, for « Le thermomètre descend… remonte »). The acts never
// write the header: they move these numbers.
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import {
  DEG, SLOPE, groundAt, PISTE, PAD, TOWER, PIVOT, ELEV, AXIS, UPV, barrelPt, BARREL, FAN, RING, NUCL, MOUTH, VALVES,
  COMPRESSOR, PROBE, CABINET, HYDRANT, SYSTEM, BENCHAT, LAND, plumeAt, plumeR, NEAR, DROP, SPLASH, BEADS, LAMP, LAMP2, SIGN,
  FOG, PILES,
} from "./plan.js";
import { buildCanon } from "./model.js";
import { buildGerbe } from "./gerbe.js";
import { buildPiste } from "./piste.js";

export const SET = { BENCH: 0, PISTE: 1 };
/** ≈ the radius of the system on the bench: sizes the bench, its light, its shadows. */
export const SIZE = SYSTEM.size;
/** The wet-bulb at which the cannon starts (≈ −2,5 °C, « vers moins deux et demi »): the gauge's line, the colour of
 *  the header's second readout (veille at or under it, signal above). */
export const START = -2.5;
/** The two nights of the film (the header's values: docs/faits § 4, table): dry +2 °C → wet-bulb −2,8; fog −2 °C → −2,0. */
export const DRY = { thermo: 2, humid: -2.8 };
export const FOGGY = { thermo: -2, humid: -2.0 };

const [CX, CY, CZ] = SYSTEM.centre;

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof`    the lens on the CLOSE-UPS only (the poses that spread CLOSE): the nozzles, the valves, the drop.
 *  `air`    off until a before / after planche shows a net gain at 270 px (the floodlight is the only candidate).
 *  `finish` the solids' surface: the grain of machining and the smudges that break a highlight (full screen only). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

// The first frame is the hook, « Plus deux degrés, ce canon neige. » : low behind the cannon and to its right (+x, +z),
// its cowling and the fan's grille big in the foreground, its plume blasting AWAY down the piste into the night, white
// where it has frozen, over the grass — and at the end of it, low over the valley, the warm horizon (mood 1) where the
// fog will come from. The plume is the halo the solid cannon stands dark on.
// PROVISIONAL (candidate a, set on BOUCHONS: « éclairé » 34 % on grey stubs): the planche of the four candidates
// (docs/059-actes.md) chooses it on the real sets, and it is pasted here before the acts are staged.
export const POSE0 = { tx: -250, ty: 310, tz: 0, d: 900, az: 70, el: -4, fov: 40, shift: 120, side: 80, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.PISTE,
  /* ── the piste (piste.js) ── */
  shell: 1, //    the X-ray of the place: the slope's grid and its grass, the sign, the floodlight's pole, the far crests (0–1)
  flood: 1, //    the floodlight on: its lamp, its cone, the halo behind the cannon (0–1)
  fog: 0, //      the fog bank's front at mix(FOG.from, FOG.to, fog): 0 unseen down the valley → 0.45 ≈ 33 m below → 0.8 ≈ 7 m below → 1 past the tower, the cannon inside
  powder: 0.12, // the snow on the grass where the plume lands: 0 grass only → 1 the piste white under the plume
  /* ── the plume (gerbe.js) ── */
  spray: 1, //    the plume's life: 0 nothing → 1 full (the front runs out from the ring to the ground) → 2 empty again
  //              (the water cut: the void leaves the ring and chases the last drops to the ground). 2 and 0 look the same.
  frozen: 1, //   1 the drops whiten in flight and fall as snow · 0 they stay dark water and fall as rain (in between: some)
  hero: 0, //     the hero drop (scale model), lit, followed by the camera (0–1)
  flight: 0, //   where it is along the plume: plumeAt(flight) — 0 at the ring → 1 on the ground
  vapor: 0, //    its close-up: water vapour torn off its surface toward the dry air (0–1)
  ice: 0, //      its close-up: the ice that grows from its skin to its core (0 water → 1 frozen white)
  splash: 0, //   the drop that stays water: 0 in the plume → 0.8 it hits the grass → 1 its splash has spread (signal)
  beads: 0, //    « 1 g / 7 g » beside the hero drop: 0 none → 0.5 eight water beads in a row → 1 the first leaves as vapour,
  //              the seven others whiten one after the other
  piles: 0, //    the comment's two piles under the floodlight: the cannon's grains | the sky's flakes (0–1)
  /* ── the system (model.js) ── */
  explode: 0, //  on the bench: 0 assembled → 1 its parts apart (cowling, fan, ring, mast), in ONE vertical frame
  turns: 0, //    the fan's turns, cumulative (its angle: what shows when it is slow) — the acts make it grow, never jump
  fan: 1, //      how fast it turns: 1 full (blades melted into a disc) → 0 stopped (blades sharp)
  water: 1, //    the water: 0 none → 0.5 up the mast to the valves → 1 round the ring, its nozzles lit one by one
  valves: 1, //   the solenoid valves: 1 all open → 0 all shut, one after the other (each ramp's nozzles go dark with it)
  nucl: 1, //     the nucleators: compressed air from the compressor to their tips, the first white grains at their exit (0–1)
  sense: 1, //    the probe alive: slow veille pulses down its cable to the cabinet (0–1)
  ready: 1, //    the cabinet's lamp, veille (0–1): « il n'est pas en panne »
  litValves: 0, litRing: 0, litNucl: 0, litFan: 0, litProbe: 0, // the part the voice names glows faintly veille
  /* ── the header (main.js) ── */
  thermo: DRY.thermo, // °C: the thermometer, the header's big readout and the gauge's ink needle
  humid: DRY.humid, //   °C: the wet-bulb, the header's second readout (from « température humide ») and the gauge's needle
  gauge: 0, //           the panel of the two needles and the −2,5 line, in the top slot (0–1)
  /* ── the light ── */
  // what it stands around (`fx, fy, fz`) and `fs` its size; `mood` 0 veille → 1 signal (held frank: 0 or 1); it also
  // warms the piste's low horizon (the threat behind the cannon); `gel` a signal light over everything; the bench's pool
  fx: CX, fy: CY, fz: CZ, fs: 900, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

// every pose says its lens (0, a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { fov: 30, side: 0, roll: 0, drift: 0.3, dof: 0 };
const [MX, MY, MZ] = MOUTH;
const [VX, VY, VZ] = VALVES.at;
const [PX, PY, PZ] = PROBE.at;
const [KX, KY, KZ] = CABINET.at;
const FANAT = barrelPt(FAN.s);
const NUCLAT = barrelPt(RING.s, RING.r, Math.PI); // the lowest point of the ring: the nucleators sit around it
const MID = plumeAt(0.32); //                       the plume high over the grass, where the drop is followed
/** The poses one act hands to the next (complete: nothing is inherited across a cut). Starting points, set on
 *  BOUCHONS: the builders give better ones in their journals (docs/journal/059-model.md, 059-gerbe.md, 059-piste.md). */
export const VIEW = {
  hook: POSE0,
  /* ── the piste ── */
  // under the plume, at the height of the grass, looking back up at the cannon: the drops pass overhead (« Sous la gerbe »)
  under: { ...P, tx: -900, ty: 120, tz: 0, d: 760, az: -100, el: -26, fov: 40, shift: 120 },
  // the sign at the piste's edge, the plume behind it (« Ta station ouvre samedi »)
  sign: { ...P, tx: SIGN.at[0], ty: SIGN.at[1] + 110, tz: SIGN.at[2], d: 520, az: -62, el: 4, fov: 32, shift: 120 },
  // side-on to the plume, the hero drop crossing right → left (« Chaque goutte n'a que son vol ») — tx/ty/tz follow it
  drop: { ...P, ...CLOSE, tx: MID[0], ty: MID[1] - 30, tz: MID[2] + 45, d: 90, az: -8, el: 4, fov: 30, shift: 60 },
  // the drop that stays water, on the grass (« elle retombe en eau »)
  splash: { ...P, ...CLOSE, tx: SPLASH[0], ty: SPLASH[1] + 12, tz: SPLASH[2], d: 230, az: -40, el: 12, fov: 30, shift: 100 },
  // the cannon's head 3/4 front on the halo, full frame (« depuis la tête du canon »): act 2 cuts to the bench from it
  head: { ...P, ...CLOSE, tx: -30, ty: 300, tz: 0, d: 770, az: -57, el: -10, fov: 30, shift: -20, side: -40 },
  // wide and low beside the piste: the cannon, the whole plume arching downhill, the fog coming up the valley
  wide: { ...P, tx: -1100, ty: 200, tz: 0, d: 3400, az: -32, el: 6, fov: 36, shift: 120 },
  // from up the piste behind the cannon, looking downhill: the fog bank rolling up toward it (« le brouillard monte »)
  fogwide: { ...P, tx: -900, ty: 120, tz: 0, d: 2400, az: 64, el: 7, fov: 36, shift: 110 },
  // the cabinet and its lamp on the tower (« Il n'est pas en panne »)
  cabinet: { ...P, ...CLOSE, tx: KX - 8, ty: KY + 10, tz: KZ, d: 210, az: -64, el: 6, fov: 30, shift: 110 },
  // the probe on its arm (« Ses sondes mesurent le froid et l'eau dans l'air »)
  probe: { ...P, ...CLOSE, tx: PX, ty: PY, tz: PZ, d: 150, az: -28, el: 8, fov: 30, shift: 110 },
  // the comment's two piles under the floodlight
  piles: { ...P, ...CLOSE, tx: PILES.at[0], ty: PILES.at[1] + 11, tz: PILES.at[2] + 2, d: 450, az: -62, el: 22, fov: 30, shift: 120 },
  /* ── the system, on the piste or on the bench (the bench stands at the origin: same poses) ── */
  // the whole cannon 3/4 front, everything in frame: the tower, the barrel, the ring
  whole: { ...P, tx: CX, ty: CY, tz: CZ, d: 1250, az: -44, el: 16, fov: 30, shift: 150, side: 40 },
  // the exploded view, in ONE vertical frame (fs SIZE)
  exploded: { ...P, tx: -40, ty: 285, tz: 30, d: 1200, az: -55, el: 18, fov: 30, shift: 100, side: 0 },
  // the ring and its nozzles, 3/4 front (« une couronne de buses »)
  ring: { ...P, ...CLOSE, tx: MX, ty: MY, tz: MZ, d: 330, az: -64, el: 10, fov: 30, shift: 120 },
  // the nucleators on the ring's lower half (« des buses de nucléation »)
  nucl: { ...P, ...CLOSE, tx: -88, ty: 262, tz: 20, d: 230, az: -25, el: -14, fov: 30, shift: 120 },
  // the valves under the barrel (« L'eau passe ses vannes »)
  valves: { ...P, ...CLOSE, tx: -45, ty: 234, tz: 0, d: 230, az: -10, el: -4, fov: 30, shift: 120 },
  // into the mouth, the fan behind the ring (« L'hélice lance les gouttes »)
  fan: { ...P, tx: FANAT[0], ty: FANAT[1], tz: FANAT[2], d: 430, az: -74, el: 14, fov: 30, shift: 120 },
};

/** What a cut to the bench sets, whatever came before: the cannon whole, at rest, water and air off, nothing lit. */
export const BENCHED = {
  shell: 0, flood: 0, fog: 0, spray: 0, frozen: 1, hero: 0, flight: 0, vapor: 0, ice: 0, splash: 0, beads: 0, piles: 0,
  explode: 0, fan: 0, water: 0, valves: 1, nucl: 0, sense: 0, ready: 1,
  litValves: 0, litRing: 0, litNucl: 0, litFan: 0, litProbe: 0,
  mood: 0, gel: 0, pool: 0.2, grid: 0.16, fx: CX, fy: CY, fz: CZ, fs: SIZE,
};
/** What a cut to the piste sets: the dry night (+2 °C), the cannon running, its plume full and white, no fog, nothing
 *  lit. `turns` is the act's (it only grows); `thermo` / `humid` / `gauge` are the act's (the header must not jump). */
export const STAGED = {
  shell: 1, flood: 1, fog: 0, powder: 0.12, spray: 1, frozen: 1, hero: 0, flight: 0, vapor: 0, ice: 0, splash: 0,
  beads: 0, piles: 0, explode: 0, fan: 1, water: 1, valves: 1, nucl: 1, sense: 1, ready: 1,
  litValves: 0, litRing: 0, litNucl: 0, litFan: 0, litProbe: 0,
  mood: 1, gel: 0, fx: CX, fy: CY, fz: CZ, fs: 900,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const canon = buildCanon();
  const gerbe = buildGerbe();
  const piste = buildPiste();
  const set = new THREE.Group(); // the piste set, plan.js coordinates, never moved
  const mount = new THREE.Group(); // where the cannon stands on the piste: the origin
  set.add(piste.group, gerbe.group, mount);
  const bench = makeBench(SIZE);
  const benchMount = new THREE.Group(); // …and on the bench, at the same place
  benchMount.position.set(...BENCHAT);
  bench.group.add(benchMount);
  scene.add(set, bench.group);
  stage.grade.gel.set(0xff5b2e);

  // the numbers each file reads: built once, refilled every call (update is called sixteen times a frame)
  const PC = { bench: 0, explode: 0, turns: 0, fan: 0, water: 0, valves: 0, nucl: 0, sense: 0, ready: 0, litValves: 0, litRing: 0, litNucl: 0, litFan: 0, litProbe: 0 };
  const PG = { spray: 0, frozen: 0, nucl: 0, fan: 0, hero: 0, flight: 0, vapor: 0, ice: 0, splash: 0, beads: 0, piles: 0, fog: 0 };
  const PP = { shell: 0, flood: 0, fog: 0, powder: 0, mood: 0 };

  return {
    canon, gerbe, piste, bench, set,
    /** Every frame (and several times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const onBench = S.set === SET.BENCH;
      const px = stage.pixelScale();
      bench.group.visible = onBench;
      set.visible = !onBench;
      const home = onBench ? benchMount : mount;
      if (canon.root.parent !== home) home.add(canon.root);

      PC.bench = onBench ? 1 : 0; PC.explode = onBench ? S.explode : 0; PC.turns = S.turns; PC.fan = S.fan;
      PC.water = S.water; PC.valves = S.valves; PC.nucl = S.nucl; PC.sense = S.sense; PC.ready = S.ready;
      PC.litValves = S.litValves; PC.litRing = S.litRing; PC.litNucl = S.litNucl; PC.litFan = S.litFan; PC.litProbe = S.litProbe;
      canon.update(PC, time, px);

      if (!onBench) {
        PG.spray = S.spray; PG.frozen = S.frozen; PG.nucl = S.nucl * S.water * S.valves; PG.fan = S.fan; PG.hero = S.hero;
        PG.flight = S.flight; PG.vapor = S.vapor; PG.ice = S.ice; PG.splash = S.splash; PG.beads = S.beads;
        PG.piles = S.piles; PG.fog = S.fog;
        gerbe.update(PG, time, px);
        PP.shell = S.shell; PP.flood = S.flood; PP.fog = S.fog; PP.powder = S.powder; PP.mood = S.mood;
        piste.update(PP, time, px);
      } else {
        bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
      }
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, onBench ? 0 : S.mood * 0.3);
      const d = stage.pose?.d ?? stage.cam.d;
      scene.fog.density = onBench ? bench.fog(d) : 0.00009;
    },
  };
}

export {
  DEG, SLOPE, groundAt, PISTE, PAD, TOWER, PIVOT, ELEV, AXIS, UPV, barrelPt, BARREL, FAN, RING, NUCL, MOUTH, VALVES,
  COMPRESSOR, PROBE, CABINET, HYDRANT, SYSTEM, BENCHAT, LAND, plumeAt, plumeR, NEAR, DROP, SPLASH, BEADS, LAMP, LAMP2, SIGN,
  FOG, PILES,
};
