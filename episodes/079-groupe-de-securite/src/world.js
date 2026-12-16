// DOSSIER 079 — Le groupe de sécurité : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by ballon.js, model.js and this file)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
//
// Two sets. The SCENE: 069's laundry room, IMPORTED as is (episodes/069-coup-de-belier/src/buanderie.js — tiles, the
// painted back wall, the washing machine, its dressing; never edited), at NIGHT (its sun held at 0), and in it the water
// heater (ballon.js: the 200 L tank SOLID AND PAINTED white, hung on the wall right of the machine; its copper; the
// bare bulb that lights the room; seen in X-ray only to look INSIDE the tank — the element, the water that swells),
// and under it the system (model.js): the safety group, solid brass, its hose and the funnel-trap where the drop falls.
// The BENCH: the same group alone on its pool of light. ONE object, re-parented: the cut matches on it (benchCut).
// Three colours. signal is the threat: the element's heat, the pressure that pushes, the shut taps, the scale that
// blocks. veille is the system alive: the clapet that shuts behind the water, the valve that opens and lets the excess
// go, the group lit on « protège ». ink is the rest. Néon only for what changes state, one at a time.
//
// THE STORY (docs/faits/079-groupe-de-securite.md; RECONSTITUTED, `sources` says so): one night, the heater heats. The
// water swells, the tank is closed (the clapet shuts behind the network, the taps upstairs are shut). Its only way
// out: the group. At 7 bars the spring gives, the valve lifts, the excess water runs down the hose — a drop — and the
// pressure falls back. The hook is that drop, at 03:12:04; the scene goes back to 03:04 and runs to it.
// NEVER SHOWN: a tank that bursts, a figure for an explosion, a hand that plugs the hose (the like's hand STOPS short),
// a hand that unscrews or adjusts the group.
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import { buildBuanderie } from "../../069-coup-de-belier/src/buanderie.js"; // 069's room, imported, never edited
import { DEG, GROUP, BENCH, BENCHCUT_ORIGIN, AT, BALLON, TARAGE } from "./plan.js";
import { buildBallon } from "./ballon.js";
import { buildSystem } from "./model.js";

export const SET = { BENCH: 0, SCENE: 1 };
export const SIZE = BENCH.size;
export { BENCHCUT_ORIGIN, TARAGE };

const [GX, GY, GZ] = GROUP.at;
const [BX, BY, BZ] = BENCH.at;
const T = (p) => ({ tx: p[0], ty: p[1], tz: p[2] });
const B = (x, y, z) => ({ tx: x + BX, ty: y + BY + BENCH.lift, tz: z + BZ }); // a point of the GROUP frame, on the bench

/** The studio (kit/lib/stage.js, docs/recette-agents.md « Les options du plateau »). ONE line switches it off.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE) · `air` off · `finish` the machining grain on solid parts. */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };
// every pose says its lens (0, a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { side: 0, roll: 0, drift: 0.3, dof: 0 };

/** The clock of the story, in MINUTES after midnight (main.js writes it 03:12:04). The hook IS the drop of « Une goutte ». */
export const HM = (h, m, s = 0) => h * 60 + m + s / 60;
export const CLOCK = { hook: HM(3, 12, 4), night: HM(3, 4, 10), zero: HM(3, 12, 0) };

// PROVISIONAL (set on the gray stand-ins, docs/journal/079-architecte.md): the first frame — candidate A, the
// contre-plongée from the tiles. The planche of four (docs/079-actes.md « Les candidates ») chooses it on the real sets.
// CHOSEN 15/12 (chef, planche .cache/planches/079/chef/image0f.jpg): D' — under the heater, the brass group huge, the white
// dome behind, the bead sliding down the hose above the hook cards (shift 180), the heat lamp (voyant) lit on the cover.
export const POSE0 = { ...P, tx: 92, ty: 70, tz: 31, d: 56, az: 15, el: -62, fov: 60, shift: 180, drift: 0 };

export const FIRST = {
  set: SET.SCENE,
  /* ── the room (069's buanderie.js) ── */
  room: 0.4, //    the room's light: 1 the room lit by the bulb … 0.3 a dim backdrop (the principle's X-ray: the place stays, it recedes)
  machine: 1, //   the washing machine (0 hidden … 1 solid, painted). It stays: a real laundry (and the next file is its door)
  /* ── the water heater (ballon.js) ── */
  skin: 0.8, //    the tank's white paint: 1 SOLID, painted · 0 glass, the X-ray (the tank's inside seen). Between, the paint
  //               thins from the bottom: at 0.8 the element's glow shows through the lower shell (the threat behind)
  heat: 1, //      the element: 0 cold · 1 red hot (signal), the heat rising off it in the water (inside, seen as skin falls)
  warm: 0.8, //    the water's temperature: 0 cold (ink, dark) · 1 hot — a warm layer that grows from the TOP down (stratified)
  swell: 0, //     the water takes room: 0 · 1 its outline swells against the domes by the « 3 litres » (exaggerated ×6, a maquette)
  push: 0, //      pressure arrows on the tank's inner walls and toward the bottom (signal, 0–1): « l'eau gonfle »
  press: 0, //     the principle's piston in the top dome: 0 hidden · 0→1 it comes down onto the water and STOPS dead (1.5 cm)
  bottle: 0, //    the 3 L bottle on the machine's top (0 hidden … 1 shown)
  litres: 0, //    how full it is, in litres (0 → 3): it fills as « environ trois litres de plus » is said
  shut: 0, //      the taps upstairs are shut: a signal cross on the hot riser (0–1) — « le ballon est fermé »
  bulb: 1, //      the bare bulb: 1 lit (the room's light) · it never goes out in this film; < 1 only to dim the plate
  hand: 0, //      the hand at the group (comment): 0 away · 1 its fingers under the lever — the lever's lift follows `lever`
  plug: 0, //      the like's hand with a plug: 0 away · 1 the plug 3 cm short of the hose's end, it stops there (never on it)
  /* ── the system (model.js) ── */
  explode: 0, //   on the bench: 0 assembled → 1 the group apart along its assembly axes, in cascade (model.js)
  section: 0, //   the valve's body cut open (0–1): the seat, the valve disc, the spring in the cap seen
  lever: 0, //     the lever on the cap: 0 down · 1 lifted (by hand: it lifts the valve disc too)
  lift: 0.25, //   the valve disc off its seat: 0 shut · 1 wide open (the spring squeezed). Image 0: just open, it lets the excess go
  bar: 7, //       the pressure in the tank, bars: the pressure arrow under the disc (from 4), the spring trembling past 6.8 —
  //               and the header's readout (main.js)
  flow: 0, //      cold water coming in from the network, through the stop valve and the clapet, up to the tank (0–1)
  back: 0, //      the water trying to go BACK to the network: an arrow stopped dead at the shut clapet, barred (signal, 0–1)
  jet: 0, //       water through the open valve, down the nozzle and the hose (0–1)
  drop: 0.35, //   ONE drop at the hose's end, scripted: 0 none · 0→0.6 it swells · 0.6→0.85 it falls · 0.85→1 it lands in the funnel
  bead: 0.05, //   ONE water bead sliding DOWN inside the hose (0 at the nozzle … 1 at the end): the first frame's moving subject
  drip: 0, //      dripping in rhythm (0 none … 1 a drop every ≈ 1.1 s, driven by time): the chute, the comment
  tartre: 0, //    the scale: 0 clean · 1 a white crust in the valve's outlet and round the hose's end, a signal edge; no drop
  lit: 0, //       the whole group's veille edge (0–1): « ce tuyau te protège », « preuve de vie »
  litRobinet: 0, litClapet: 0, litSoupape: 0, // the part the voice names glows faintly veille (0–1)
  /* ── the header (main.js) ── */
  clock: CLOCK.hook, // minutes after midnight (the header's clock). Never written as text by the acts: they move it
  /* ── the light ── */
  // what it stands around (fx, fy, fz) and its size fs; mood 0 veille → 1 signal (held frank); gel; the bench's pool and grid
  fx: AT.drop[0], fy: AT.drop[1], fz: AT.drop[2], fs: 60, mood: 0.6, gel: 0, pool: 0.3, grid: 0,
};

/** The poses one act hands to the next (complete: nothing is inherited across a cut). ALL PROVISIONAL (gray stand-ins). */
export const VIEW = {
  hook: POSE0,
  // the drop, macro: the hose's end, the air gap, the funnel's lip — the heater out of focus above
  drip: { ...P, ...CLOSE, tx: 96, ty: 25, tz: 35, d: 40, az: -28, el: 12, fov: 30, shift: 130 },
  // the whole heater in the room, three-quarter low: bulb, tank, group, hose, funnel
  tank: { ...P, tx: 76, ty: 118, tz: 31, d: 360, az: -30, el: 4, fov: 40, shift: 20 },
  // the tank in X-ray (the principle), framed LOW: the giant figure stands above it (subject y ≈ 800–1160)
  xray: { ...P, tx: 78, ty: 150, tz: 31, d: 300, az: -22, el: 6, fov: 40, shift: -150 },
  // the group in the scene, under the tank: « Seule sortie : ce bloc » — act 2 cuts to the bench from it (benchCut)
  group: { ...P, ...CLOSE, tx: 86, ty: 58, tz: 31, d: 74, az: -30, el: 10, fov: 30, shift: 40 },
  // the valve cut open, in the scene, the hose below: the climax (« Le ressort cède … Une goutte »)
  valve: { ...P, ...CLOSE, tx: 93, ty: 62.5, tz: 31, d: 50, az: -26, el: 8, fov: 32, shift: 60 },
  // the funnel from low: the drop lands
  funnel: { ...P, ...CLOSE, ...T(AT.funnel), d: 40, az: -24, el: 16, fov: 32, shift: 40 },
  // ON THE BENCH (the GROUP frame lifted by BENCH.lift): the exploded view, in ONE vertical frame — sharp
  exploded: { ...P, ...B(-4.5, 6, 0.5), d: 134, az: -26, el: 11, fov: 28, shift: 100 },
  // the valve alone, cut open, on the bench (eclate « une soupape », repos)
  soupape: { ...P, ...CLOSE, ...B(5, 4.8, 0), d: 50, az: -30, el: 10, fov: 28, shift: 110 },
  // the group whole on the bench
  whole: { ...P, ...B(-2.5, 0.5, 0.5), d: 155, az: -38, el: 15, fov: 28, shift: 50 },
  // flow / back: the stream through the cut line, on the bench
  line: { ...P, ...CLOSE, ...B(-3, 1, 0), d: 48, az: -30, el: 16, fov: 28, shift: 120 },
  // ballon.js: the bottle, the shut cross, the hand on the lever, the like's plug
  bottle: { ...P, tx: 50, ty: 125, tz: 36, d: 250, az: -20, el: 2, fov: 40, shift: 0 },
  shut: { ...P, tx: 50, ty: 175, tz: 10, d: 120, az: -25, el: -8, fov: 36, shift: 0 },
  hand: { ...P, ...CLOSE, tx: 96, ty: 66, tz: 36, d: 80, az: -35, el: 12, fov: 32, shift: 40 },
  plug: { ...P, ...CLOSE, tx: 98, ty: 28, tz: 40, d: 70, az: -25, el: 8, fov: 32, shift: 40 },
};
/** What a cut to the bench sets, whatever came before. */
export const BENCHED = {
  explode: 0, section: 0, lever: 0, hand: 0, plug: 0, press: 0, bottle: 0, shut: 0, push: 0, swell: 0, drop: 0, drip: 0, bead: 0,
  flow: 0, back: 0, lift: 0, jet: 0, tartre: 0,
  mood: 0, gel: 0, pool: 0, grid: 0, fx: BX, fy: BY + BENCH.lift, fz: BZ, fs: SIZE, // grid 0: never a grid in the dark (064, point 3)
};
/** What a cut to the scene sets. */
export const STAGED = { explode: 0, room: 0.4, bulb: 1, gel: 0, fx: GX, fy: GY, fz: GZ, fs: 60 };

export function buildWorld(stage) {
  const { scene } = stage;
  const room = buildBuanderie();
  // 069's washer drain hose and its PVC column cross our low frames: hidden here (069 untouched; our funnel is model.js's)
  room.group.traverse((o) => { if (!o.isMesh) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; if ((g.type === "TubeGeometry" && g.parameters.radius === 1.1) || (b.min.x > 94 && b.max.x < 106 && b.max.y < 72 && b.max.z < 8)) o.visible = false; });
  const ballon = buildBallon();
  const system = buildSystem();
  const set = new THREE.Group(); // the scene: the room, the heater, the group under it
  const mount = new THREE.Group();
  mount.position.set(GX, GY, GZ);
  set.add(room.group, ballon.group, mount);
  const bench = makeBench(SIZE);
  const benchMount = new THREE.Group();
  benchMount.position.set(BX, BY + BENCH.lift, BZ);
  bench.group.add(benchMount);
  scene.add(set, bench.group);
  stage.grade.gel.set(0xff5b2e);

  // 069's room at night: its sun, its wall's X-ray, its machine's glass corner, its fill light, its neighbour — all held off
  const RP = { room: 1, sun: 0, machine: 1, see: 0, xray: 0, filling: 0, voisin: 0, jolt: 0, flow: 0, mood: 0 };
  const HP = { room: 1, skin: 1, heat: 0, warm: 0, swell: 0, push: 0, press: 0, bottle: 0, litres: 0, shut: 0, bulb: 1,
    hand: 0, plug: 0, lever: 0, bar: 4, mood: 0, coupe: 0 };
  // retouche 15/12 — the bench's contre-jour is ink, not veille (néon only for what changes state: the lit parts glow alone);
  // the funnel is hidden when a macro camera stands below its rim (the climax seen from under the drop: no white blur)
  const RIM_INK = new THREE.Color(0xe9e4d8);
  const funnelG = system.A?.funnel?.parent ?? null;
  const SP = { bench: 0, explode: 0, section: 0, lever: 0, lift: 0, bar: 4, flow: 0, back: 0, jet: 0, drop: 0, drip: 0, bead: 0,
    tartre: 0, lit: 0, litRobinet: 0, litClapet: 0, litSoupape: 0, mood: 0 };

  return {
    room, ballon, system, bench, set,
    /** Every frame (and several times per frame: it depends on S and `time` only — nothing allocated). */
    apply(S, time) {
      const onBench = S.set === SET.BENCH;
      const px = stage.pixelScale();
      bench.group.visible = onBench;
      set.visible = !onBench;
      const home = onBench ? benchMount : mount;
      if (system.root.parent !== home) home.add(system.root);

      SP.bench = onBench ? 1 : 0; SP.explode = onBench ? S.explode : 0; SP.section = S.section; SP.lever = S.lever;
      SP.lift = S.lift; SP.bar = S.bar; SP.flow = S.flow; SP.back = S.back; SP.jet = S.jet; SP.drop = S.drop; SP.drip = S.drip; SP.bead = S.bead;
      SP.tartre = S.tartre; SP.lit = S.lit; SP.litRobinet = S.litRobinet; SP.litClapet = S.litClapet; SP.litSoupape = S.litSoupape;
      SP.mood = S.mood;
      system.update(SP, time, px);

      if (onBench) {
        bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
      } else {
        RP.room = S.room; RP.machine = S.machine; RP.mood = S.mood;
        room.update(RP, time, px);
        HP.room = S.room; HP.skin = S.skin; HP.heat = S.heat; HP.warm = S.warm; HP.swell = S.swell; HP.push = S.push;
        HP.press = S.press; HP.bottle = S.bottle; HP.litres = S.litres; HP.shut = S.shut; HP.bulb = S.bulb; HP.hand = S.hand;
        HP.plug = S.plug; HP.lever = S.lever; HP.bar = S.bar; HP.mood = S.mood;
        HP.coupe = Math.min(1, Math.max(0, (0.36 - S.room) / 0.05)); // room 0.3 is the principle's alone: the tank cut open
        ballon.update(HP, time, px);
        mount.visible = HP.coupe < 0.5; // retouche 2: the cutaway hangs alone (the group, its hose, its funnel out: nothing under y 1 600)
      }
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, onBench ? 0 : S.mood * 0.3);
      if (onBench) stage.lights.rim.color.lerp(RIM_INK, 0.9);
      const d = stage.pose?.d ?? stage.cam.d;
      const pz = stage.pose && stage.pose.ty !== undefined ? stage.pose : stage.cam;
      if (funnelG && !onBench && S.plug > 0.001) funnelG.visible = false; // retouche 3: the like's hand alone (no white funnel under the captions)
      if (funnelG && !onBench && pz && d < 25 && (d < 15 || pz.ty + d * Math.sin((pz.el ?? 0) * DEG) < AT.funnel[1] + 0.5)) funnelG.visible = false;
      scene.fog.density = onBench ? bench.fog(d) : 0.00002;
    },
  };
}

export { DEG, GROUP, BENCH, AT, BALLON };
