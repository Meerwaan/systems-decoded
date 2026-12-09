// DOSSIER 069 — Coup de bélier : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by buanderie.js, tuyau.js and model.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// Two sets. The SCENE: a real laundry room at the end of an afternoon (buanderie.js: tiles, the back wall in painted plaster
// on a cavity on masonry, the window at −x and its low sun, the washing machine SOLID AND PAINTED, the neighbour's side
// behind the masonry), and the water line (tuyau.js: copper 12/14 in the wall, five collars, the elbow C1 — THE raccord —,
// the tap, the flexible, the machine's electrovalve, the water and the pressure FRONT, the leak, the principle's section).
// The BENCH: the anti-bélier alone on its pool of light (model.js). ONE object, re-parented: on the tap in the scene (when
// `fitted`), on the bench — the cut matches on it (benchCut with BENCHCUT_ORIGIN).
// Three colours. signal is the threat: the FRONT (the surge in the water), the raccord that whitens under the blow, the
// leak's stain. veille is the system alive: the air in the anti-bélier, the machine's fill light. ink is the rest — the
// sun is ink (a warm white), never a fourth colour.
//
// EXACTITUDE (docs/faits/069-contre-verification.md): the blow is the WATER stopped dead turning into pressure; the BANG is
// the TUBE that shakes in its collars. The image never shows the water making the noise: no ring, no shock line, no
// « sound wave » coming out of the water. What the eye sees of the bang is the tube jumping, the collars rattling, a
// little plaster dust — `jolt`. The front is a pressure band IN the water, nothing else.
//
// THE STORY CLOCK (main.js, keyed on the voice): the hook and the scene play a fill WITHOUT the anti-bélier, frozen at the
// blow (T+0,01 → +0,03 s); « À chaque remplissage » starts the next fill's countdown in real time (T−36,5 s → 0 on
// « Zéro »); act 3 is that blow in deep slow motion (T+0,00 → +0,05 s). The anti-bélier is screwed on the tap at the end
// of the scene (« cherche-le sur ton robinet », `fitted` 0 → 1): act 3's fill has it; the neighbour's has not.
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import { DEG, ROOM, WALL, MACHINE, ROUTE, COLLARS, TAP, AB, FLEX, VALVE, GAUGE, PATH, FRONT, BENCH, BENCHCUT_ORIGIN, RIGID, NEIGHBOUR, WINDOW } from "./plan.js";
import { buildSystem } from "./model.js";
import { buildTuyau } from "./tuyau.js";
import { buildBuanderie } from "./buanderie.js";

export const SET = { BENCH: 0, SCENE: 1 };
/** ≈ the radius of the system on the bench: sizes the bench, its light, its shadows. */
export const SIZE = BENCH.size;
export { BENCHCUT_ORIGIN };

const [AX, AY, AZ] = AB.at;
const [BX, BY, BZ] = BENCH.at;
/** Aim at a point of the scene — or at a point of the anti-bélier on the bench (its tee's centre = B(0, 0, 0)). */
const T = (x, y, z) => ({ tx: x, ty: y, tz: z });
const B = (x, y, z) => ({ tx: x + BX, ty: y + BY + BENCH.lift, tz: z + BZ });

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE); `air` off until a planche shows the window's contre-jour
 *  gains at 270 px; `finish` on the solids (brass, copper, the machine's enamel). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

// The first frame is the hook, « Ton mur cogne » : low at the tiles, front-left, the white machine big on the right in the
// low sun, the wall's X-ray window open on the copper tube that JUMPS in its collars, the front running red in the run
// toward C1. PROVISIONAL (candidate A, « Le mur qui cogne », 25 % lit on stubs: the real plaster, sun and enamel must lift it): the planche of the candidates (docs/069-actes.md) chooses it after
// the sets and the dressing; it is pasted here before the acts are staged.
// In the first second the title card (hookTitle) holds the top slot down to y ≈ 790: the tube is framed UNDER it (y ≈ 900–1160).
export const POSE0 = { tx: -30, ty: 105, tz: -3, d: 58, az: -72, el: -6, fov: 46, shift: -160, side: 0, roll: 0, drift: 0, dof: 0 }; // F2d: C1 and the copper run in the X-ray wall, the front coming at it (69 % lit, chef 08/12; retouche 08/12 « 10 premières secondes »: d 80 → 58, the tube bigger from frame 1)

export const FIRST = {
  set: SET.SCENE,
  /* ── the room (buanderie.js) ── */
  room: 1, //     the room's light: 1 the room in its sun … 0.25 a dim backdrop (the principle's section: the place stays, it recedes)
  sun: 1, //      the low sun through the window: the window's light, the patches on the tiles and on the wall (0–1)
  machine: 1, //  the washing machine (0 hidden … 1 solid, painted)
  see: 0, //      the machine's back-right corner turns to glass: the electrovalve and the inlet seen inside (0–1)
  xray: 1, //     the wall's X-ray window (WALL.xray): 0 painted plaster → 1 glass, the cavity, the tube, the collars seen
  filling: 0, //  the machine's fill light on its display (veille, 0–1): on while it fills, off on « Zéro »
  dark: 1, //     the masonry seen through the X-ray window, darker (0 as built … 1 ×0.6: the copper and the front stand out; retouche 08/12)
  voisin: 0, //   the neighbour's side behind the masonry: their board, their tiles, their machine (0–1, the like)
  /* ── the water line (tuyau.js) ── */
  flow: 0, //     the water's speed in m/s (the streaks in the water move with it): ≈ 1.2 while the machine fills, 0 stopped dead
  front: 125, //  where the pressure FRONT is, in cm along PATH from the valve's clapet (−1: no front). Image 0: just out of the tap (C2 86), it crosses the whole run to C1 (186) on « cogne » (retouche 08/12: was 150)
  surge: 1, //    how strong the front is (1 the full blow, thick, signal … 0.35 what is left past the anti-bélier, thin, pale)
  shock: 0.3, //  THE KNOCK, seen (tuyau.js, retouche 08/12 « 10 premières secondes »): the age (0 → 1 ≈ 1.1 s) of a ring of signal
  //              that spreads from where the tube slams its collar, and of the plaster dust it shakes off (0 / 1: none). Image 0:
  //              the blow before is still spreading (0.3)
  shockS: 161, // where that knock is, in cm along PATH (161 the run's collar next to C1, 186 C1, 216 the riser's upper collar)
  hot: 1, //      the front burns brighter (0 as built … 1 the hook's front, very bright); acte1 sets 0 once the promise is over
  zap: 0, //      the electrovalve's coil flashes veille as it snaps shut (0–1, seen only with `see`)
  jolt: 1, //     the blow felt at THE RACCORD (C1): the tube jumps in its collars, C1 whitens, the plaster trembles (0–1;
  //              under 0.4 the jump is too small to see). The header's second readout is 100 × jolt (« Coup au raccord »)
  leak: 0, //     the leak at C1's joint: a drop that beads and falls, a dark stain spreading on the back of the plaster (0–1)
  valve: 0, //    the electrovalve's clapet: 1 open … 0 shut (« Sa vanne claque »)
  cut: 0, //      the principle's section: the tube and the valve cut open lengthwise, the water column inside (0–1)
  gauge: 0, //    the manometer on the tube before the valve (0–1 shown)
  bar: 0, //      its needle: bars ABOVE the line's pressure (0 → 10 → 20 at one, then two metres per second stopped)
  trace: 0, //    the round trip of the wave: a fine ink line runs valve → floor → back (0 → 0.5 out, 0.5 → 1 back; 0 none)
  twin: 0, //     the neighbour's tube, the same route behind the masonry, jumping in its collars (0–1)
  /* ── the anti-bélier (model.js) ── */
  fitted: 0, //   on the tap (0 the bare tap, the hose on it … 1 the anti-bélier screwed between tap and hose)
  inside: 0, //   its brass body to glass: the water, the piston, the air, the spring seen (0–1)
  explode: 0, //  on the bench: 0 assembled → 1 apart along its axis (nut, tee, body, piston and seals, spring, cap)
  piston: 0, //   the piston's stroke: 0 at rest (pushed by the line) … 1 at the end of its travel (air squeezed, spring short)
  air: 0, //      the air in the closed chamber, veille (0 matt … 1 lit: « le cœur »)
  litBody: 0, litPiston: 0, litSpring: 0, // the part the voice names glows faintly veille (0–1)
  compare: 0, //  the chute's comparison on the bench: the capped copper tube where the front bounces end to end (0–1)
  /* ── the light ── */
  // what it stands around (fx, fy, fz) and its size fs; mood 0 veille → 1 signal (held frank); gel; the bench's pool and grid
  fx: -20, fy: 90, fz: 10, fs: 160, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

// every pose says its lens (0, a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
/** The poses (complete). Starting points set on STUBS: the sets' journals give better ones (docs/journal/069-*.md). */
export const VIEW = {
  hook: POSE0,
  /* ── the scene ── */
  // B: in the wall, close on C1 and its collars, low, three quarters left (the raccord that jumps; the leak)
  raccord: { ...P, ...CLOSE, ...T(-48, 100, -3), d: 95, az: -32, el: -10, fov: 40, shift: 110 },
  // C: from the tap's side, low, along the wall toward the window: the run recedes into the low sun (contre-jour)
  along: { ...P, ...T(-40, 112, -3), d: 150, az: 75, el: -6, fov: 46, shift: -40 },
  // D: the tap close, the hose leaving it, the wall behind (the bare tap; the anti-bélier lights up on it)
  tap: { ...P, ...CLOSE, ...T(AX, AY + 2, 7), d: 48, az: -38, el: 10, fov: 34, shift: 110 },
  // the machine's back-right corner from +x, a little above: the electrovalve in the glass corner (`see`)
  valve: { ...P, ...CLOSE, ...T(VALVE.at[0], VALVE.at[1] + 1, VALVE.at[2] - 1), d: 30, az: 62, el: 20, fov: 34, shift: 0 },
  // in the tube: low on the run, the front coming along it (the promise's plunge)
  run: { ...P, ...T(0, 105, -3), d: 45, az: -75, el: 8, fov: 40, shift: 0 },
  // the machine's top-right from the front-right: the display (the fill light) and the glass corner (the valve) in one frame
  machine: { ...P, ...T(14, 78, 38), d: 130, az: 38, el: 16, fov: 36, shift: 60 },
  // the whole line, from the machine to C1: the round trip of the wave (`trace`)
  wide: { ...P, ...T(-15, 80, 10), d: 400, az: -24, el: 6, fov: 40, shift: 120 },
  // the whole room, low, the machine filling (the comment)
  room: { ...P, ...T(-20, 85, 40), d: 430, az: -30, el: 2, fov: 44, shift: 110 },
  // the anti-bélier on the tap, IN the scene (`inside` 1 for the climax): act 2 benchCuts from it
  system: { ...P, ...CLOSE, ...T(AX, AY + 3.5, AZ), d: 26, az: -40, el: 12, fov: 32, shift: 110 }, // climax: same target, d 24, az -30, el 14
  // the neighbour's side: from behind the masonry, their tube jumping (the like)
  neighbour: { ...P, ...T(-40, 100, NEIGHBOUR.face), d: 190, az: 160, el: -6, fov: 40, shift: 110 },
  // the principle's section: the tube and the valve cut open, from the front-left, the room dim (room 0.25, machine 0)
  section: { ...P, ...T(VALVE.at[0], VALVE.at[1], 10), d: 46, az: -50, el: 14, fov: 34, shift: 110 },
  /* ── on the bench (the anti-bélier's tee at B(0, 0, 0); +y its axis) ── */
  whole: { ...P, ...B(0, 3, 0), d: 38, az: -38, el: 12, fov: 30, shift: 110 },
  exploded: { ...P, ...B(0, 5.6, 0), d: 50, az: -40, el: 10, fov: 30, shift: 60 }, // ouvre+0.4 passes B(0,5,0) d 50 shift 70
  pistonBench: { ...P, ...CLOSE, ...B(0, 2.8, 0), d: 26, az: -40, el: 18, fov: 30, shift: 110 },
  airBench: { ...P, ...CLOSE, ...B(0, 4.6, 0), d: 24, az: -30, el: 16, fov: 30, shift: 110 },
  compare: { ...P, ...B(-3, 2.5, 3.5), d: 55, az: 80, el: 18, fov: 30, shift: 110, side: 60 },
};

/** What a cut to the bench sets, whatever came before: the anti-bélier whole, at rest, the room and the line gone.
 *  `piston`, `air` keep the act's values. */
export const BENCHED = {
  room: 0, sun: 0, machine: 0, see: 0, xray: 0, voisin: 0, front: -1, jolt: 0, leak: 0, cut: 0, gauge: 0, trace: 0, twin: 0,
  inside: 0, explode: 0, compare: 0, litBody: 0, litPiston: 0, litSpring: 0,
  mood: 0, gel: 0, pool: 0.2, grid: 0.16, fx: BX, fy: BY + BENCH.lift + 3, fz: BZ, fs: SIZE,
};
/** What a cut to the scene sets: the room in its sun, the machine solid, the wall painted, nothing lit.
 *  `flow`, `front`, `surge`, `jolt`, `valve`, `filling`, `fitted`, `xray`, `leak` are the act's. */
export const STAGED = {
  room: 1, sun: 1, machine: 1, see: 0, voisin: 0, cut: 0, gauge: 0, trace: 0, twin: 0, inside: 0, explode: 0, compare: 0,
  litBody: 0, litPiston: 0, litSpring: 0, mood: 1, gel: 0, fx: -20, fy: 90, fz: 10, fs: 160,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const room = buildBuanderie();
  const line = buildTuyau();
  const system = buildSystem();
  const set = new THREE.Group(); // the scene: the room and the water line
  const mount = new THREE.Group(); // where the anti-bélier stands on the tap
  mount.position.set(AX, AY, AZ);
  set.add(room.group, line.group, mount);
  const bench = makeBench(SIZE);
  const benchMount = new THREE.Group();
  benchMount.position.set(BX, BY + BENCH.lift, BZ);
  bench.group.add(benchMount);
  scene.add(set, bench.group);
  stage.grade.gel.set(0xff5b2e);

  const RP = { room: 1, sun: 1, machine: 1, see: 0, xray: 0, filling: 0, voisin: 0, jolt: 0, mood: 0, dark: 0 };
  const LP = { flow: 0, front: -1, surge: 1, jolt: 0, leak: 0, valve: 1, cut: 0, gauge: 0, bar: 0, trace: 0, twin: 0, fitted: 0, xray: 0, see: 0, room: 1, mood: 0, shock: 0, shockS: 186, hot: 0, zap: 0 };
  const SP = { bench: 0, fitted: 0, inside: 0, explode: 0, piston: 0, air: 0, litBody: 0, litPiston: 0, litSpring: 0, front: -1, surge: 1, compare: 0, mood: 0 };

  return {
    room, line, system, bench, set,
    /** Every frame (and several times per frame: it depends on S and `time` only — nothing allocated). */
    apply(S, time) {
      const onBench = S.set === SET.BENCH;
      const px = stage.pixelScale();
      bench.group.visible = onBench;
      set.visible = !onBench;
      const home = onBench ? benchMount : mount;
      if (system.root.parent !== home) home.add(system.root);

      SP.bench = onBench ? 1 : 0; SP.fitted = onBench ? 1 : S.fitted; SP.inside = S.inside; SP.explode = onBench ? S.explode : 0;
      SP.piston = S.piston; SP.air = S.air; SP.litBody = S.litBody; SP.litPiston = S.litPiston; SP.litSpring = S.litSpring;
      SP.front = S.front; SP.surge = S.surge; SP.compare = onBench ? S.compare : 0; SP.mood = S.mood;
      system.update(SP, time, px);

      if (onBench) {
        bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
      } else {
        RP.room = S.room; RP.sun = S.sun; RP.machine = S.machine; RP.see = S.see; RP.xray = S.xray; RP.filling = S.filling;
        RP.voisin = S.voisin; RP.jolt = S.jolt; RP.mood = S.mood; RP.dark = S.dark;
        room.update(RP, time, px);
        LP.flow = S.flow; LP.front = S.front; LP.surge = S.surge; LP.jolt = S.jolt; LP.leak = S.leak; LP.valve = S.valve; LP.cut = S.cut;
        LP.gauge = S.gauge; LP.bar = S.bar; LP.trace = S.trace; LP.twin = S.twin; LP.fitted = S.fitted; LP.xray = S.xray; LP.see = S.see;
        LP.room = S.room; LP.mood = S.mood; LP.shock = S.shock; LP.shockS = S.shockS; LP.hot = S.hot; LP.zap = S.zap;
        line.update(LP, time, px);
      }
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, onBench ? 0 : S.mood * 0.3);
      const d = stage.pose?.d ?? stage.cam.d;
      scene.fog.density = onBench ? bench.fog(d) : 0.00002;
    },
  };
}

export { DEG, ROOM, WALL, MACHINE, ROUTE, COLLARS, TAP, AB, FLEX, VALVE, GAUGE, PATH, FRONT, BENCH, RIGID, NEIGHBOUR, WINDOW };
