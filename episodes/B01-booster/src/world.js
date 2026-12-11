// DOSSIER B01 — Booster de batterie : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (true scale, the CAR's frame: origin on the ground under the front axle, nose −x,
//              left +z — az −90 looks at the front, az 0 at the left flank)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// Two sets. THE CAR (SET.CAR): a compact hatchback parked on a residential street at dawn, a frost morning, the LOW SUN
// behind it (contre-jour, its halo on the horizon), frost on the windscreen and the roof — SOLID and PAINTED, its bonnet
// open (voiture.js); in its bay, in X-ray when `skin` < 1, the engine, the flywheel and its ring gear, the starter, the
// alternator and its belt; the dashboard, the key; the boot. The SYSTEM (model.js), in the same frame: the lead battery in
// X-ray, dead (068's vignette, moved into the bay); the pocket booster SOLID and PAINTED, generic, on the left wing; its
// lead, the clamp box, the red and black clamps; the flows. NO BENCH: « Alors… on l'ouvre » opens the booster IN PLACE, on
// the wing, in the low sun (the 064 opened its helicopter on the col). THE NEXT set (SET.NEXT, the `abo` beat only): the
// 071 kitchen and its kettle, imported as they are (071-bouilloire/src/cuisine.js, bouilloire.js), far from the car.
// Three colours. signal is the threat: the dead battery's marks, its weak red trickle, the warning light, the clamp box's
// red LED, the return arrow that butts on the closed gate, the lead battery's jammed current in its narrow neck. veille is
// the system alive: the lithium cells lit, the current from the booster (dashes running to the starter), the green LED,
// the open gate, the clamps live, the alternator's trickle back into the battery. ink is the rest: the frost, the sun's
// warm halo, the steam, your breath.
// NEVER SHOWN: a brand, a logo, a text or a figure on the booster or its screen; « 3000 A »; a frozen battery being
// boosted (the battery is FROSTED outside, never cracked or bulging); the black clamp on the − post as THE rule (it bites
// the earth eye; « là où le dit ta notice »); a spark from the clamps; « toujours » under the reversed clamps.
import * as THREE from "three";
import { setMood } from "@kit/blocks.js";
import { DEG, CAR, ENGINE, BATTERY, WIRES, BOOSTER, CLAMP, DASH, STREET, SUN, EXHAUST, YOU, BOOT, KITCHEN, VOLTS } from "./plan.js";
import { buildVoiture } from "./voiture.js";
import { buildSystem } from "./model.js";
import { buildCuisine } from "../../071-bouilloire/src/cuisine.js";
import { buildBouilloire } from "../../071-bouilloire/src/bouilloire.js";

export const SET = { NEXT: 0, CAR: 1 };
/** ≈ the radius of the battery: sizes the light and the shadows when the acts don't say otherwise (`fs`). */
export const SIZE = 30;

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE, ≤ 8); `air` off until a planche shows a gain on the sun's
 *  backlight; `finish` on the solids (the booster, the clamps, the posts). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

// The first frame is the hook « Ta batterie est morte » — PROVISIONAL (candidate B, set on stubs): front-left of the
// open bay, a little above the wings, the dead X-ray battery at the centre (≈ 40 % of the width), the booster on the
// wing at the right, the frosted windscreen and the sun's halo behind. Chosen on the planche of four AFTER the sets
// (docs/B01-actes.md « Les candidates de la première image »).
export const POSE0 = { tx: -30, ty: 78, tz: 44, d: 115, az: -46, el: 17, fov: 46, shift: -60, side: 0, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.CAR,
  /* ── the place (voiture.js) ── */
  skin: 1, //     the car's body: 1 SOLID and PAINTED (frosted) → 0 X-ray (glass + fine lines: the engine, the starter inside)
  bonnet: 1, //   the bonnet: 0 shut → 1 open (72°)
  boot: 0, //     the tailgate: 0 shut → 1 open (the comment: an empty boot)
  slot: 0, //     the booster's place in the empty boot, drawn in ink dots (0–1)
  frost: 0.8, //  the cold: the frost on the windscreen, the roof, the wings — and on the battery's lid (model.js). The
  //              hook grows it « à vue d'œil »; the loop brings it back to 0.6
  breath: 0, //   your breath: a white puff that crosses the frame, its age 0 → 1 (each act re-launches it: 0 → 1 over ≈ 2 s)
  you: 0, //      you, the glass figure, standing at the front-left of the bay (0–1 shown)
  lift: 0, //     the booster: 0 on the wing → 1 raised in your gloved hand toward the lens (model.js moves the booster,
  //              voiture.js your hand: both read BOOSTER.held)
  dash: 1, //     the dashboard lit (the cluster, the clock « 7:52 ») 0–1; it dies on « clic »
  warn: 1, //     the battery warning light (signal) 0–1 — never blinks by itself: the acts blink it (two slow beats at most)
  key: 0, //      the key in the ignition: 0 off → 1 start (70°)
  crank: 0, //    the crankshaft's angle, in TURNS: the flywheel, the pistons, the belt, the alternator follow; the starter's
  //              pinion turns crank × 12 when engaged. The acts grow it (slow, stalling, then fast)
  pinion: 0, //   the starter's pinion thrown into the ring gear (0 → 1)
  idle: 0, //     the engine running (0–1): it shakes on its mounts, white steam from the exhaust, the belt blurred
  street: 0, //   the other parked cars along the kerb, frosted (0–1: the like's street; also seen far in the wide shots)
  /* ── the system (model.js) ── */
  explode: 0, //  the booster opens in cascade along its long axis (0–1): shell, clamp box, board and gate, cells
  cable: 1, //    the booster's lead drawn from its port through the clamp box to the clamps (0–1; 068's unroll)
  clamp: 1, //    the RED clamp bites the + post (0–1: open above it → shut)
  black: 0, //    the BLACK clamp: 0 lying on the wing → 1 bitten on the earth eye (ENGINE.earth)
  doubt: 0, //    the black clamp hovering above the bay, swaying between the − post and the earth eye (0–1)
  swap: 0, //     the clamps the wrong way: red on −, black on + (0/1, on a cut)
  led: 0, //      the clamp box's LED: −1 red (signal, wrong) · 0 off · 1 green (veille, right)
  probe: 0, //    the clamp box measuring: a faint veille scan along its edge (0–1) — « un boîtier qui mesure »
  gate: 0, //     THE GATE (the electronic switch on the board): 0 shut → 1 open — drawn as a little door in the current's path
  live: 0, //     the lead and the clamps live (veille) 0–1
  cells: 0, //    the lithium cells lit veille (0–1)
  flow: 0, //     the booster's current, its head travelling cells → lead → + post → the starter cable → the starter (0 → 1),
  //              dashes running behind it
  back: 0, //     the return arrow (signal) running back up the lead and butting on the shut gate (0 → 1)
  trickle: 0, //  the battery's own feeble red current leaving its + post: it stalls (0–1)
  charge: 0, //   the battery's gauge inside its case, pale veille (0–1; « pas vide » ≈ 0.55)
  dead: 1, //     the battery dead: its posts' rings signal (0–1)
  neck: 0, //     the principle: a « goulet » at each pack's output — narrow and frosted on the lead, wide on the lithium (0–1)
  rush: 0, //     the current pushed through the necks: jammed red at the lead's, a green flood at the lithium's (0–1)
  charging: 0, // the alternator's green trickle back into the battery along WIRES.alternator (0–1, the chute)
  /* ── the next file (the 071 kitchen) ── */
  kboil: 0, //    the kettle's water boils and steams (0–1)
  ksnap: 0, //    its switch pops off (0 → 1)
  /* ── the header (main.js) ── */
  clock: -75, //  story seconds to the key's second turn (« Zéro ») — T−1 min 15 on the hook; the acts move it
  volts: VOLTS.rest, // your battery's voltage, the header's second readout (≈ 12,4 V; ≤ 0 prints « — »)
  /* ── the light ── */
  // what it stands around (fx, fy, fz) and its size fs; mood 0 veille → 1 signal (held frank); gel
  fx: -30, fy: 78, fz: 44, fs: 90, mood: 1, gel: 0,
};

// every pose says its lens (0, a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
const [BX, BY, BZ] = BOOSTER.rest.at;
const [AX, AY, AZ] = BATTERY.at;
const PLUS = [AX + BATTERY.terminals[0][0], AY + 19 + 0.7 + BATTERY.postH, AZ + BATTERY.terminals[0][2]];
const [KX, KY, KZ] = KITCHEN.at;
/** The poses (complete). ALL PROVISIONAL: set on STUBS (docs/journal/B01-architecte.md) — the sets' journals give better ones. */
export const VIEW = {
  hook: POSE0,
  /* ── the four candidates of the first frame (docs/B01-actes.md) ── */
  // (A) low over the left wing: the booster big in the foreground, the open bay and the dead battery behind, the sun's halo
  wing: { ...P, tx: BX, ty: BY + 3, tz: BZ, d: 95, az: -52, el: 5, fov: 40, shift: 140 },
  // (C) at the nose, under the open bonnet, looking up: the battery near, the bonnet's underside overhead, the sun past the roof
  under: { ...P, tx: -30, ty: 84, tz: 40, d: 125, az: -84, el: -8, fov: 50, shift: 60 },
  // (D) the whole car, three quarters front-left, low: bonnet open, frost, the sun behind its roof, the booster small on the wing
  car: { ...P, tx: 110, ty: 70, tz: 0, d: 1150, az: -46, el: 2, fov: 36, shift: 60 }, // with fx 110, fs 260 in the act
  /* ── act 1 ── */
  // the booster raised in your hand toward the lens, the frosted car whole behind it (« une boîte qui tient dans ta main »)
  held: { ...P, tx: -96, ty: 118, tz: 140, d: 62, az: -20, el: 4, fov: 40, shift: 60 },
  // inside, from the driver's seat: the cluster (warning light, clock 7:52), the key
  dash: { ...P, ...CLOSE, tx: 108, ty: 104, tz: 36, d: 64, az: 82, el: 8, fov: 40, shift: -150 },
  // close on the key in the ignition
  key: { ...P, ...CLOSE, tx: 108, ty: 104, tz: 36, d: 64, az: 82, el: 8, fov: 40, shift: 330 }, // the key is unlit in the cabin: the cluster stands for it
  // the starter and the ring gear in X-ray (skin 0), from the left, low, through the wheel arch
  starter: { ...P, ...CLOSE, tx: 9.6, ty: 40, tz: 28, d: 70, az: 50, el: 10, fov: 34, shift: 0 }, // skin 0, pinion 1
  // the plunge on the bay: the + post, the red clamp biting it
  plus: { ...P, ...CLOSE, tx: PLUS[0], ty: PLUS[1], tz: PLUS[2], d: 44, az: -42, el: 26, fov: 34, shift: 60 },
  // over the bay: the black clamp hesitating between the − post and the earth eye, the booster whole on the wing
  doubt: { ...P, tx: -16, ty: 92, tz: 40, d: 150, az: -48, el: 38, fov: 36, shift: 80 },
  /* ── act 2 ── */
  // « Alors… » : the booster whole, three quarters, on the wing, the sun behind — it opens on « l'ouvre »
  open: { ...P, tx: BX, ty: BY + 3, tz: BZ, d: 70, az: -48, el: 16, fov: 30, shift: 120 },
  // the exploded booster, every part apart along its axis (sharp)
  exploded: { ...P, tx: -18, ty: 100, tz: 83.5, d: 118, az: -54, el: 12, fov: 30, shift: 160 },
  // the clamp box on the lead, close (« un boîtier qui mesure »)
  smart: { ...P, ...CLOSE, tx: -1.9, ty: 95, tz: 81.5, d: 40, az: -36, el: 22, fov: 30, shift: 100 },
  // the board and its gate, close (« la porte »)
  gate: { ...P, ...CLOSE, tx: -16.2, ty: 104.5, tz: 85, d: 26, az: -74, el: 14, fov: 30, shift: 40 },
  // the cell pack alone on its halo (« le cœur »)
  cells: { ...P, ...CLOSE, tx: -30, ty: 97.2, tz: 77.4, d: 40, az: -46, el: 14, fov: 30, shift: 100 },
  // the principle: the lead battery (frosted) and the lithium pack side by side, each with its neck
  principle: { ...P, tx: -30, ty: 84, tz: 62, d: 130, az: -30, el: 14, fov: 32, shift: 110 },
  // the black clamp on the earth eye, far from the battery (« une masse métallique »)
  earth: { ...P, ...CLOSE, tx: ENGINE.earth[0], ty: ENGINE.earth[1], tz: ENGINE.earth[2], d: 60, az: -62, el: 28, fov: 34, shift: 80 },
  // the clamp box between the two clamps: its LED (red reversed / green right)
  led: { ...P, ...CLOSE, tx: -9, ty: 95, tz: 83, d: 52, az: -40, el: 26, fov: 32, shift: 100 },
  /* ── act 3 ── */
  // the bay in X-ray (skin 0) from the front-left: battery, starter cable, starter, flywheel — the current's whole path
  xray: { ...P, tx: -6, ty: 62, tz: 34, d: 230, az: -36, el: 20, fov: 34, shift: 90 },
  // the rear, low: the exhaust's steam in the sun (« le moteur prend »)
  exhaust: { ...P, tx: EXHAUST.at[0], ty: EXHAUST.at[1] + 20, tz: EXHAUST.at[2], d: 200, az: 128, el: 6, fov: 36, shift: 60 },
  /* ── the end ── */
  // the engine running, wide: the bay, the booster unplugged on the wing (the chute)
  wide: { ...P, tx: 0, ty: 78, tz: 20, d: 420, az: -44, el: 16, fov: 34, shift: 80 },
  // the open boot, empty, the booster's place in dots (the comment)
  boot: { ...P, tx: 306, ty: 70, tz: 20, d: 230, az: 62, el: 24, fov: 34, shift: 60 }, // with fx 306, fz 20, fs 120
  // the street at dawn: the parked cars frosted, ours with its dashboard lit (the like)
  street: { ...P, tx: 250, ty: 60, tz: -20, d: 1500, az: -34, el: 9, fov: 36, shift: 60 },
  // the next file: the 071 kettle on its worktop, sunlit three-quarter (071 VIEW.sunlit, moved to KITCHEN.at)
  kettle: { ...P, tx: KX, ty: KY + 14, tz: KZ, d: 96, az: -38, el: 6, fov: 34, shift: 110 },
};

/** What a cut back to the car sets, whatever came before: the body solid, the bonnet open, nothing named.
 *  `explode`, `lift`, `cable`, `clamp`, `black`, `doubt`, `crank`, `idle`, `clock`, `volts`, `charge` are the act's. */
export const STAGED = {
  set: SET.CAR, skin: 1, bonnet: 1, boot: 0, slot: 0, breath: 0, street: 0, swap: 0, led: 0, probe: 0, gate: 0, live: 0,
  cells: 0, flow: 0, back: 0, trickle: 0, neck: 0, rush: 0, charging: 0, kboil: 0, ksnap: 0, gel: 0,
};
/** What a cut to the NEXT kitchen sets (the `abo`): the kettle cold, its switch on. */
export const BENCHED = { set: SET.NEXT, kboil: 0, ksnap: 0, mood: 0, gel: 0, fx: KX, fy: KY + 12, fz: KZ, fs: 40 };

export function buildWorld(stage) {
  const { scene } = stage;
  const voiture = buildVoiture();
  const system = buildSystem();
  const kitchen = buildCuisine();
  const kettle = buildBouilloire();

  const car = new THREE.Group(); // SET.CAR: the place, the car, the system — one frame
  car.add(voiture.group, system.root);
  const next = new THREE.Group(); // SET.NEXT: the 071 kitchen and its kettle, moved far away
  next.position.set(KX, KY, KZ);
  next.add(kitchen.group, kettle.group);
  scene.add(car, next);
  stage.grade.gel.set(0xff5b2e);

  const VP = { skin: 1, bonnet: 1, boot: 0, slot: 0, frost: 0, breath: 0, you: 0, lift: 0, dash: 1, warn: 1, key: 0, crank: 0,
    pinion: 0, idle: 0, street: 0, mood: 0 };
  const MP = { explode: 0, lift: 0, cable: 1, clamp: 1, black: 0, doubt: 0, swap: 0, led: 0, probe: 0, gate: 0, live: 0, cells: 0,
    flow: 0, back: 0, trickle: 0, charge: 0, dead: 1, neck: 0, rush: 0, charging: 0, frost: 0, crank: 0, mood: 0 };
  const KP = { room: 1, sun: 1, you: 0, leave: 0, mood: 0 };
  const BP = { see: 1, water: 1, boil: 0, steam: 0, lost: 0, lid: 0, rocker: 1, hot: 0, drop: 0, explode: 0, section: 0, room: 1, mood: 0, inside: 0 };

  return {
    voiture, system, kitchen, kettle, car, next,
    /** Every frame (and several times per frame: it depends on S and `time` only — nothing allocated). */
    apply(S, time) {
      const onNext = S.set === SET.NEXT;
      const px = stage.pixelScale();
      car.visible = !onNext;
      next.visible = onNext;

      if (onNext) {
        KP.mood = S.mood;
        kitchen.update(KP, time, px);
        BP.boil = S.kboil; BP.steam = S.kboil; BP.rocker = 1 - S.ksnap; BP.hot = S.kboil * (1 - S.ksnap); BP.mood = S.mood;
        kettle.update(BP, time, px);
      } else {
        VP.skin = S.skin; VP.bonnet = S.bonnet; VP.boot = S.boot; VP.slot = S.slot; VP.frost = S.frost; VP.breath = S.breath;
        VP.you = S.you; VP.lift = S.lift; VP.dash = S.dash; VP.warn = S.warn; VP.key = S.key; VP.crank = S.crank;
        VP.pinion = S.pinion; VP.idle = S.idle; VP.street = S.street; VP.mood = S.mood;
        voiture.update(VP, time, px);
        MP.explode = S.explode; MP.lift = S.lift; MP.cable = S.cable; MP.clamp = S.clamp; MP.black = S.black; MP.doubt = S.doubt;
        MP.swap = S.swap; MP.led = S.led; MP.probe = S.probe; MP.gate = S.gate; MP.live = S.live; MP.cells = S.cells;
        MP.flow = S.flow; MP.back = S.back; MP.trickle = S.trickle; MP.charge = S.charge; MP.dead = S.dead; MP.neck = S.neck;
        MP.rush = S.rush; MP.charging = S.charging; MP.frost = S.frost; MP.crank = S.crank; MP.mood = S.mood;
        system.update(MP, time, px);
      }
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, onNext ? 0 : S.mood * 0.2);
      voiture.light(stage, onNext ? 0 : 1, S.fs); // the frost dawn on the car set (key and softboxes down, the rim a trace: voiture.js owns the low sun and its shadow); the studio back for the next file
      scene.fog.density = onNext ? 0.0004 : 0.00003; // the cold air: almost none (voiture.js hazes the far street and the dome)
    },
  };
}

export { DEG, CAR, ENGINE, BATTERY, WIRES, BOOSTER, CLAMP, DASH, STREET, SUN, EXHAUST, YOU, BOOT, KITCHEN, VOLTS };
