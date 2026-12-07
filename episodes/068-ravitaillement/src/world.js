// DOSSIER 068 — Ravitaillement en vol : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (true scale, the tanker's frame: origin on the drogue's coupling)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// Two sets. The SKY (SET.SKY): a real sky at the end of the day — low sun ahead, its halo on the horizon, a sea of
// clouds far below sliding by at ≈ 500 km/h (ciel.js); the Phénix, an A330 MRTT SOLID and PAINTED (phenix.js), its left
// pod trailing 27 m of hose; the Rafale SOLID and PAINTED, its fixed probe on the right of the nose (rafale.js); and the
// system (model.js): the pod (turbine, pump, reel and brake inside a cowling that opens), the hose, the drogue and its
// coupling. NO BENCH for the system: « on l'ouvre » opens the pod IN PLACE, under the wing, in the sky. The NEXT set
// (SET.NEXT): the kit's bench and the next file's vignette — a dead car battery, a pocket booster, its red cable
// (ciel.js · buildNext), for the `abo` beat only.
// Three colours. signal is the threat: the closed valve's ring when nothing passes, the whip's wave along the hose, the
// header when you close too fast or too soft, the dead battery. veille is the system alive: the fuel (the feed line in
// the wing, the hose, the probe, the Rafale's tank), the open valves, the brake that holds, the part the voice names.
// ink is the rest: the air (bow wave, the streams through the drogue, the parachute's ghost), the sun's warm halo.
//
// THE PHÉNIX IS THE FRAME: it never moves. The sky slides under it by `flown` (metres, the acts make it grow with
// flownOver, ease "none"; it stops when time stops at « on l'ouvre »). The Rafale stands where `gap`, `below`, `abeam`
// put its probe tip. The drogue dances by itself (`turb`, its phase read off `flown`: frozen when the sky is frozen),
// is pushed aside by the bow wave (`dodge`), and once locked (`contact` 1) it rides on the probe tip.
// NEVER SHOWN: the Rafale on the central boom (it goes to the basket), a probe that retracts, an altitude, a distance
// between the aircraft, « 600 » as what the pod can give (the pod can give ≈ 1 300 kg/min: 600 is what a Rafale takes,
// and its label stays on the hose that pours), a roundel, a serial, a logo, a brand on the booster.
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import { DEG, FLIGHT, SUN, CLOUDS, PHENIX, POD, HOSE, DROGUE, RAFALE, APPROACH, WALKER, NEXT, CLOSING } from "./plan.js";
import { buildCiel, buildNext } from "./ciel.js";
import { buildPhenix } from "./phenix.js";
import { buildRafale } from "./rafale.js";
import { buildSystem } from "./model.js";

export const SET = { NEXT: 0, SKY: 1 };
/** ≈ the radius of what the light stands around on the NEXT bench (the battery). */
export const SIZE = NEXT.size;
/** The metres the sky slides by in `seconds` of film at `k` × the true speed (1: ≈ 139 m/s — the clouds 1.8 km below
 *  pass slowly, the near wisps fast). Acts: st(at, dur, { flown: S.flown + flownOver(dur) }, "none"). */
export const flownOver = (seconds, k = 1) => FLIGHT.ms * k * seconds;
/** The turns the reel makes to pay out or take back `metres` of hose (drum ≈ Ø 60 cm + the hose's own layers ≈ 2 m a turn). */
export const reelTurns = (metres) => metres / 2;

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE); `air` off until a planche shows a gain on the sun's
 *  backlight; `finish` on the solids (the pod's parts, the coupling). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

// The first frame is the hook, « Ta perche vise un panier » : over the Rafale's right shoulder, just above and behind the
// probe (camera ≈ (640, −40, −20): 4 m behind the tip, clear of the canopy and the canard), looking forward and up —
// the probe big in the lower frame (≈ 40 % of the width) pointing at the basket that dances 2.5 m ahead, the hose
// climbing to the pod, the Phénix's left wing and winglet across the top (behind the hook title), the low sun's halo
// up-left of the basket. PROVISIONAL (candidate A, set on stubs, 89 % « éclairé » on grey volumes): the planche of four
// candidates (docs/068-actes.md) chooses it, and it is pasted here before the acts are staged.
export const POSE0 = { tx: 600, ty: -20, tz: 0, d: 2900, az: 100, el: 4, fov: 40, shift: -100, side: 0, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.SKY,
  /* ── the sky (ciel.js) ── */
  flown: 0, //      metres flown (the cloud deck slides +x under us; the drogue's dance and the wisps read their phase off it).
  //                Grows with flownOver, ease "none"; held still = time stopped (« Alors… on l'ouvre »)
  streak: 0.6, //   the speed in the air: wisps and streaks passing close, fast (0–1)
  turb: 0.7, //     the turbulence (0–1; the scene pushes it to 1 on « secouent »): the drogue and the hose dance (model.js), the wisps shake (ciel.js)
  /* ── the Phénix (phenix.js) ── */
  skin: 1, //       1 SOLID and PAINTED (light grey, matt, lit by the low sun) → 0 X-ray (glass + fine lines: the feed line inside)
  shell: 1, //      how much of the Phénix shows (0: gone — the close-ups of the drogue, the Rafale alone)
  feed: 0, //       the fuel line from the wing's tanks to the left pod, lit veille (0–1), seen when skin < 1
  /* ── the Rafale (rafale.js) ── */
  gap: 2.5, //      metres from the probe tip back to the coupling's rest point (+: behind; 0 contact; −1.6 pushed in)
  below: 25, //     cm the probe tip stands under the coupling's rest height (the approach from behind and below)
  abeam: 0, //      cm the Rafale stands to the left (+z) of the drogue's axis (the near miss of « tu le rates »: −)
  jetSkin: 1, //    1 SOLID and PAINTED (blue-grey) → 0 X-ray (glass: the tanks and the fuel inside)
  tank: 0.25, //    the Rafale's internal fuel, 0–1 (≈ 4.7 t full; « trois tonnes » = + 0.64), the veille fill seen in X-ray
  bow: 0, //        the bow wave: ink lines spreading from the nose, pushing ahead and aside (0–1; the comment only)
  pilot: 1, //      « toi » under the canopy (a solid, dim silhouette, 0–1)
  walker: 0, //     the pedestrian walking beside the probe at its pace (0–1 shown; « la vitesse d'un piéton »)
  walk: 0, //       metres the pedestrian has walked (its stride cycles with it: acts move it with `gap`)
  /* ── the system (model.js) ── */
  trail: 1, //      the hose out of the pod: 0 stowed (the drogue in the pod's tail) → 1 the 27 m trailed
  reel: 0, //       the drum's angle, in TURNS (it pays out when trail grows, takes back the slack: reelTurns)
  brake: 1, //      the reel's brake clamped (1) / released (0); clamped and named it glows faintly veille
  cowl: 0, //       the pod's cowling: 0 shut → 1 open (the panels slide apart, the turbine, pump and drum seen)
  dodge: 0, //      the drogue pushed aside by the bow wave (0–1: APPROACH.dodge)
  slack: 0, //      the hose's slack: a loop where it was taut (0–1, ≈ 1.6 m of hose too many at 1)
  whip: 0, //       the whip: a wave travelling up the hose from the drogue to the pod (0 → 1), signal, the drogue snapping
  ring: 0, //       the valve's ring at the coupling shown (0–1) …
  alarm: 0, //      … signal (1: « rien ne passe ») or veille (0: waiting, closed)
  valve: 0, //      both valves: 0 shut → 1 open together (the coupling's poppet and the probe's nozzle)
  flow: 0, //       the fuel flowing (0–1): veille dashes down the hose, through the coupling, into the probe
  contact: 0, //    the probe locked in the coupling (0/1): the drogue rides on the probe tip
  air: 0, //        the air streaming through the drogue and its drag arrow (ink, 0–1: « l'air le tire en arrière »)
  para: 0, //       a parachute's ghost over the drogue (fine ink outline, 0–1: « comme un parachute »)
  litPod: 0, litReel: 0, litHose: 0, litBasket: 0, // the part the voice names glows faintly veille
  /* ── the next file (ciel.js · buildNext, on the NEXT bench) ── */
  cable: 0, //      the red cable drawn from the booster to the battery (0–1; it matches the hose of the shot before)
  clamp: 0, //      the clamp closes on the + terminal (0–1)
  dead: 1, //       the battery dead: its terminals and its charge mark signal (1) — it never comes back in this film
  /* ── the header (main.js) ── */
  clock: -14, //    story seconds from the contact (T−… before, T+… after; « cinq minutes » = 300). The act moves it
  knots: 2, //      the closing speed, knots, RELATIVE to the basket (the header's second readout before the contact)
  fuel: 0, //       tonnes received (the same readout after the contact: « Reçu »)
  /* ── the light ── */
  // what it stands around (fx, fy, fz) and its size fs; mood 0 veille → 1 signal (held frank); gel; the NEXT bench's pool and grid
  fx: 110, fy: 0, fz: 0, fs: 600, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

// every pose says its lens (0, a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
const [PX, PY, PZ] = POD.at;
/** The poses (complete). Starting points set on STUBS: the sets' journals give better ones (docs/journal/068-*.md). */
export const VIEW = {
  hook: POSE0,
  /* ── around the drogue and the Rafale ── */
  // (B) ahead-left of the basket, looking back at the Rafale's nose coming at it, front-lit by the low sun
  face: { ...P, tx: 350, ty: -50, tz: 60, d: 828, az: -76, el: 5.5, fov: 40, shift: 60 },
  // (C) the Rafale from behind and a little below (the 015's first frame): its probe at the basket, the Phénix's wing above
  tail: { ...P, tx: -500, ty: 150, tz: 20, d: 4005, az: 95, el: -4, fov: 36, shift: 60 },
  // (D) the Rafale's left flank, lit by the sun, the basket ahead of its nose, the hose up to the pod, the clouds below
  chase: { ...P, tx: 600, ty: 0, tz: 0, d: 2345, az: 6, el: 9, fov: 38, shift: 60 },
  // under the basket, looking up and forward: the hose climbing to the pod, the Phénix's belly and wing overhead (dark belly)
  under: { ...P, tx: -3000, ty: 700, tz: -1200, d: 3200, az: 40, el: -55, fov: 50, shift: 0 },
  // « son tuyau te verse » : from behind-left and above, the whole hose from the pod (upper left) down to the basket and the
  // plugged probe (lower right) — where the « ≈ 600 kg/min » chip rides. PROVISIONAL (not seen on stubs)
  pour: { ...P, tx: -1100, ty: 380, tz: 0, d: 2600, az: 62, el: 10, fov: 40, shift: 60 },
  // « en plein vol » : high behind-left, both aircraft over the cloud sea
  wide: { ...P, tx: -1800, ty: 300, tz: -1500, d: 9000, az: 50, el: 14, fov: 38, shift: 80 },
  // behind and above the basket, the Rafale coming in from behind and below (« derrière »)
  rear: { ...P, tx: 60, ty: -10, tz: 0, d: 650, az: 95, el: 12, fov: 38, shift: 60 },
  // from the probe: behind its tip, a little left and above, along it at the basket (gap 1.5; the halo up-left)
  probe: { ...P, tx: -60, ty: 0, tz: 0, d: 483, az: 93.6, el: 4.8, fov: 44, shift: 40 },
  // the coupling, close, three quarters rear-left: the probe in it, the valves
  contact: { ...P, ...CLOSE, tx: 8, ty: 0, tz: 0, d: 200, az: 55, el: 10, fov: 30, shift: 40 },
  // the bow wave seen from above-left: the nose, the wave spreading, the basket pushed aside (the comment)
  bow: { ...P, tx: 0, ty: 0, tz: 30, d: 809, az: 38, el: 60, fov: 36, shift: 40 },
  // the two aircraft linked, wide, above the clouds that rush by (the chute)
  linked: { ...P, tx: -2500, ty: 450, tz: -1500, d: 11500, az: 55, el: 14, fov: 40, shift: 0 },
  /* ── the system ── */
  // the drogue alone, three quarters from behind-right, a little below: on the sun's halo (the heart)
  basket: { ...P, ...CLOSE, tx: 35, ty: 0, tz: 0, d: 260, az: 75, el: -4, fov: 30, shift: 40 },
  // the drogue in profile, the air streaming through it (the principle)
  principle: { ...P, tx: 45, ty: 0, tz: 0, d: 440, az: 15, el: 4, fov: 32, shift: 40 },
  // up the hose, just above the basket: where act 2 starts (« Alors… »), then the climb to the pod
  hose: { ...P, tx: -300, ty: 90, tz: 0, d: 380, az: 35, el: 6, fov: 36, shift: 40 },
  // the pod, three quarters front-left, a little below: the cowling opens on « on »
  pod: { ...P, tx: PX - 25, ty: PY, tz: PZ, d: 760, az: -50, el: -7, fov: 34, shift: 40 },
  // in the open pod, the drum and its brake
  reel: { ...P, ...CLOSE, tx: PX + POD.reel.at[0], ty: PY + POD.reel.at[1], tz: PZ + POD.reel.at[2], d: 260, az: -25, el: 12, fov: 30, shift: 40 },
  // along the left wing to the pod, from below and behind (« au bout de l'aile »)
  wing: { ...P, tx: -2350, ty: 860, tz: 300, d: 2300, az: -60, el: -8, fov: 36, shift: 0 },
  // the whole Phénix (X-ray for « le Phénix »), from below-front-left
  phenix: { ...P, tx: PHENIX.at[0], ty: PHENIX.at[1], tz: PHENIX.at[2], d: 9000, az: -40, el: -25, fov: 40, shift: 80 },
  /* ── the next file (SET.NEXT, the bench) ── */
  next: { ...P, tx: -16, ty: 8, tz: 10, d: 170, az: -30, el: 26, fov: 30, shift: 40 },
};

/** What a cut back into the sky sets, whatever came before: both aircraft solid, the pod shut, nothing named.
 *  `flown`, `gap`, `below`, `abeam`, `contact`, `valve`, `flow`, `trail`, `reel`, `clock`, `knots`, `fuel`, `tank` are the act's. */
export const STAGED = {
  set: SET.SKY, skin: 1, shell: 1, feed: 0, jetSkin: 1, bow: 0, pilot: 1, walker: 0, cowl: 0, dodge: 0, slack: 0, whip: 0,
  ring: 0, alarm: 0, air: 0, para: 0, litPod: 0, litReel: 0, litHose: 0, litBasket: 0, cable: 0, clamp: 0, gel: 0,
};
/** What a cut to the NEXT bench sets: the battery, dead; the cable not yet drawn. */
export const BENCHED = { set: SET.NEXT, cable: 0, clamp: 0, dead: 1, mood: 1, gel: 0, pool: 0.2, grid: 0.16, fx: 0, fy: 10, fz: 0, fs: SIZE };

export function buildWorld(stage) {
  const { scene } = stage;
  const ciel = buildCiel();
  const phenix = buildPhenix();
  const rafale = buildRafale();
  const system = buildSystem();
  const next = buildNext();

  const sky = new THREE.Group(); // the SKY set: the dome and clouds, the Phénix (fixed), the Rafale (moved), the system
  phenix.group.position.set(...PHENIX.at);
  sky.add(ciel.group, phenix.group, rafale.group, system.root);
  const bench = makeBench(SIZE);
  bench.group.add(next.group);
  scene.add(sky, bench.group);
  stage.grade.gel.set(0xff5b2e);

  const tip = new THREE.Vector3(); // the probe tip, in the world: read by model.js (the drogue rides on it once locked)
  const CP = { flown: 0, streak: 0, turb: 0, mood: 0 };
  const HP = { skin: 1, shell: 1, feed: 0, flow: 0, flown: 0, mood: 0 };
  const RP = { jetSkin: 1, tank: 0, valve: 0, flow: 0, contact: 0, bow: 0, pilot: 1, walker: 0, walk: 0, flown: 0, turb: 0, mood: 0 };
  const SP = { trail: 1, reel: 0, brake: 1, cowl: 0, turb: 0, flown: 0, dodge: 0, slack: 0, whip: 0, ring: 0, alarm: 0, valve: 0,
    flow: 0, contact: 0, air: 0, para: 0, litPod: 0, litReel: 0, litHose: 0, litBasket: 0, tip, mood: 0 };
  const NP = { cable: 0, clamp: 0, dead: 1, mood: 0 };

  return {
    ciel, phenix, rafale, system, next, bench, sky, tip,
    /** Every frame (and several times per frame: it depends on S and `time` only — nothing allocated). */
    apply(S, time) {
      const onBench = S.set === SET.NEXT;
      const px = stage.pixelScale();
      bench.group.visible = onBench;
      sky.visible = !onBench;

      if (onBench) {
        NP.cable = S.cable; NP.clamp = S.clamp; NP.dead = S.dead; NP.mood = S.mood;
        next.update(NP, time, px);
        bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
      } else {
        // the Rafale: its frame's origin is the probe tip
        tip.set(S.gap * 100, -S.below, S.abeam);
        rafale.group.position.copy(tip);
        CP.flown = S.flown; CP.streak = S.streak; CP.turb = S.turb; CP.mood = S.mood;
        ciel.update(CP, time, px);
        HP.skin = S.skin; HP.shell = S.shell; HP.feed = S.feed; HP.flow = S.flow; HP.flown = S.flown; HP.mood = S.mood;
        phenix.update(HP, time, px);
        RP.jetSkin = S.jetSkin; RP.tank = S.tank; RP.valve = S.valve; RP.flow = S.flow; RP.contact = S.contact; RP.bow = S.bow;
        RP.pilot = S.pilot; RP.walker = S.walker; RP.walk = S.walk; RP.flown = S.flown; RP.turb = S.turb; RP.mood = S.mood;
        rafale.update(RP, time, px);
        SP.trail = S.trail; SP.reel = S.reel; SP.brake = S.brake; SP.cowl = S.cowl; SP.turb = S.turb; SP.flown = S.flown;
        SP.dodge = S.dodge; SP.slack = S.slack; SP.whip = S.whip; SP.ring = S.ring; SP.alarm = S.alarm; SP.valve = S.valve;
        SP.flow = S.flow; SP.contact = S.contact; SP.air = S.air; SP.para = S.para; SP.litPod = S.litPod; SP.litReel = S.litReel;
        SP.litHose = S.litHose; SP.litBasket = S.litBasket; SP.mood = S.mood;
        system.update(SP, time, px);
      }
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, onBench ? 0 : S.mood * 0.25);
      if (!onBench) { stage.lights.rim.color.setRGB(1, 0.82, 0.62); stage.lights.rim.intensity = 0.9; }
      const d = stage.pose?.d ?? stage.cam.d;
      scene.fog.density = onBench ? bench.fog(d) : 0.000004; // the air between the aircraft: almost none (ciel.js hazes the far)
    },
  };
}

export { DEG, FLIGHT, SUN, CLOUDS, PHENIX, POD, HOSE, DROGUE, RAFALE, APPROACH, WALKER, NEXT, CLOSING };
