// DOSSIER 055 — Roulette du dentiste : the world. This file is the contract between the acts:
//   · the sets and the system, built once
//   · FIRST   the state of the world on the first frame — the CLOSED list of numbers the acts may move
//   · POSE0   the camera of the first frame, and VIEW: the poses one act hands to the next (PROVISIONAL: set on the
//             architect's grey stubs — start from the decor journals, docs/journal/055-*.md, and docs/055-actes-maj.md)
//   · apply   what each number does to the world, every frame (sixteen times a frame: no allocation)
// The acts (acte1 · acte2 · acte2b · acte3 · fin) only write st / shot / cut / path / tl calls against it.
//
// THREE SETS, one object (the handpiece, model.js) re-parented — they all stand round the origin, one visible at a time:
//   MOUTH    the maquette ×10 (plan.js MOLAR): the hero molar in X-ray, its layers full (bouche.js); the handpiece in it,
//            its tip at the bite (HAND, `lift`, `bite`)
//   CABINET  true scale (plan.js CAB): the chair, you, the dentist, the pedal, the tube and the hose (habillage.js); the
//            handpiece in your mouth at 1 / MAQ
//   BENCH    the handpiece alone on its pool of light, upright (its own frame), the bur's tip at BENCH_AT
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { makeBench, setMood } from "@kit/blocks.js";
import { buildPiece } from "./model.js";
import { buildMouth } from "./bouche.js";
import { dressCabinet, dressMouth } from "./habillage.js";
import { MAQ, PIECE, MOLAR, HAND, CAB, HAND_CAB } from "./plan.js";

export const SET = { BENCH: 0, MOUTH: 1, CABINET: 2 };
/** ≈ the radius of the system on the bench: sizes the bench, the light, the shadows. */
export const SIZE = PIECE.size;
/** Where the bur's tip stands on the bench (the handpiece upright, its handle toward +x). */
export const BENCH_AT = [0, PIECE.benchLift, 0];
/** The bite in the mouth, and the head's centre when the bur bites (lift 0, bite 0.25) — for poses. */
export const CONTACT = MOLAR.contact;
const AXIS = new THREE.Vector3(...HAND.axis).normalize();
export const HEAD_AT = [CONTACT[0] + AXIS.x * 16, CONTACT[1] + AXIS.y * 16, CONTACT[2] + AXIS.z * 16].map((v) => Math.round(v * 10) / 10);

/** The studio (kit/lib/stage.js, docs/recette-agents.md « Les options du plateau »). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE) · `air` off (no back light here) · `finish` the grain of the full parts.
 *  Every pose says its lens (dof 0 unless it spreads CLOSE): a cut never inherits the blur of the shot before. */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };
const P = { fov: 28, shift: 140, side: 0, roll: 0, drift: 0.3, dof: 0 };

// The first frame is the hook: in the mouth, low (contre-plongée), the full head biting the molar on a slant (lean 24),
// its spray starting, enamel dust, the pulp reddening inside the glass. PROVISIONAL (candidate D, docs/055-actes.md): the
// first image is chosen on a board of four, on the finished decors, and pasted here with FIRST. The head's top climbs
// under the header's shade at this distance: accepted, or d ≥ 90.
export const POSE0 = { tx: 2.5, ty: 3, tz: 0.6, d: 58, az: -24, el: -10, fov: 44, shift: 80, side: -20, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.MOUTH,
  // THE HANDPIECE (model.js) — explode 0–1; spin 0–1 (1 = free, 400 000 rpm; the header reads it); turn (turns, the angle);
  // air 0–2 (one number from the pedal to the cups, plan.js AIR_SPLIT); water 0–1 (in its conduit, still); spray 0–1 (the
  // three jets' reach); mist 0–1; cool 0–1 (jets and mist ink → veille); carry 0–1 (droplets leaving in signal: the heat
  // taken away); skin 0–1 (neck and handle full → seen through); block 0–1 (bench: the enamel block); the part named, lit
  explode: 0, spin: 0.5, turn: 0, air: 1, water: 0, spray: 0.3, mist: 0.15, cool: 0, carry: 0, skin: 1, block: 0,
  litRotor: 0, litBur: 0, litNozzles: 0.35, litBearings: 0,
  // WHERE IT IS in the mouth (world.js): lift (cm of the maquette above the bite, along the bur), bite 0–1 (the cavity),
  // lean (degrees: the dentist's wrist tips the handpiece round the bite, + toward the back of the mouth, +x)
  lift: 0, bite: 0.25, lean: 24,
  // THE MOUTH (bouche.js) — mouth 0–1 (the X-ray shell); section 0–1 (the molar cut open); heat 0–1 (the front: 0.4 the
  // enamel crossed, 0.85 the dentin, 1 the pulp); spot 0–1 (the hot spot at the bite); hot 0–1 (the pulp in signal);
  // safe 0–1 (veille: the pulp, at 1 the whole tooth); dust 0–1; the layer named, lit; halo 0–1 (behind the head)
  mouth: 1, section: 1, heat: 0.55, spot: 0.55, hot: 0.6, safe: 0, dust: 1, litEnamel: 0, litDentin: 0, litPulp: 0, halo: 1,
  // THE CABINET (habillage.js) — room 0–1 (the X-ray); press 0–1 (the pedal down); foot 0–1 (the shoe on it; 0 lifted);
  // calm 0–1 (you: 0 clenched, 1 at rest)
  room: 1, press: 1, foot: 1, calm: 0.3,
  // THE HEAT GAUGE (index.html #gauge, main.js): 0–1, its red line at 0.8 — no figure on it, ever
  gauge: 0.2,
  // the light: what it stands around (fx, fy, fz, fs its size), mood 0 veille → 1 signal (held frank), gel, the bench
  fx: CONTACT[0], fy: CONTACT[1] + 4, fz: CONTACT[2], fs: 16, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

const [, BY] = BENCH_AT;
/** The poses one act hands to the next (complete: nothing is inherited across a cut). PROVISIONAL — set on grey stubs. */
export const VIEW = {
  /* MOUTH (maquette ×10; the head's centre at HEAD_AT when it bites) */
  hook: POSE0,
  // the handpiece off the tooth (lift ≈ 9), spinning free — promesse
  free: { ...P, tx: 4, ty: 18, tz: 2, d: 130, az: -32, el: 4, fov: 32, shift: 120 },
  // the bur's end in the cavity, close — the frozen frame on « quand ? »
  bur: { ...P, ...CLOSE, tx: CONTACT[0], ty: CONTACT[1] + 2.5, tz: CONTACT[2], d: 34, az: -22, el: 2, fov: 30, shift: 120 },
  // the molar cut open, three quarters: enamel, dentin, pulp — the scene
  section: { ...P, tx: 0.5, ty: 2.5, tz: 0, d: 92, az: -20, el: 6, fov: 32, shift: 160 },
  // the pulp and its nerve, close
  pulp: { ...P, ...CLOSE, tx: 0.5, ty: 1, tz: 0.5, d: 52, az: -16, el: 4, fov: 30, shift: 140 },
  // up the bur to the head, full on its halo — « son rempart sort de la roulette »; act 2 cuts to the bench from it
  head: { ...P, ...CLOSE, tx: HEAD_AT[0], ty: HEAD_AT[1] - 3, tz: HEAD_AT[2], d: 105, az: -30, el: 8, fov: 30, shift: 120 },
  /* CABINET (true scale) */
  // low, at the floor: the dentist's shoe on the pedal, the tube leaving it
  pedal: { ...P, tx: -52, ty: 14, tz: 80, d: 235, az: -30, el: 10, fov: 30, shift: 250, side: 40 },
  // the chair, wide, in X-ray: you lying, the dentist, the handpiece at your mouth — like
  chair: { ...P, tx: -44, ty: 60, tz: 26, d: 580, az: 64, el: 33, fov: 32, shift: 120 },
  /* BENCH (the handpiece upright, its tip at BENCH_AT) */
  // the head whole on its pool: « on l'ouvre » (benchCut from VIEW.head)
  whole: { ...P, tx: 4, ty: BY + 15, tz: 0, d: 92, az: -40, el: 14, fov: 28, shift: 150 },
  // the head exploded along its axis, every part readable — sharp
  exploded: { ...P, tx: -2, ty: 27, tz: 0, d: 185, az: -40, el: 12, fov: 28, shift: 90 },
  // the air reaching the head from the neck: the inlet, the cups
  inlet: { ...P, ...CLOSE, tx: 8, ty: BY + 16, tz: 0, d: 82, az: -36, el: 18, fov: 28, shift: 140 },
  // the turbine alone, close, three quarters from above: its cups, its two bearings — principe
  rotor: { ...P, ...CLOSE, tx: 0, ty: BY + 16, tz: 0, d: 48, az: -34, el: 24, fov: 28, shift: 140 },
  // the head's lower face from below: the three nozzles round the bur
  nozzles: { ...P, ...CLOSE, tx: 0, ty: BY + 8, tz: 0, d: 52, az: -30, el: -14, fov: 28, shift: 150 },
  // the bur's end on the enamel block — « presque pas de force »
  block: { ...P, ...CLOSE, tx: 0, ty: BY + 2, tz: 0, d: 58, az: -34, el: 10, fov: 28, shift: 140 },
  // the closed handpiece in profile, its skin seen through: the two conduits side by side — repos
  profile: { ...P, tx: 13, ty: BY + 20, tz: 0, d: 170, az: -10, el: 6, fov: 28, shift: 150 },
};
/** What a cut to the bench sets, whatever came before (the mouth's and the cabinet's numbers stay as they were: unseen). */
export const BENCHED = { explode: 0, spray: 0, mist: 0, carry: 0, cool: 0, skin: 1, block: 0, mood: 0, gel: 0, pool: 0.2, grid: 0.16, fx: 0, fy: BY + 14, fz: 0, fs: SIZE };
/** What a cut to the mouth sets. */
export const STAGED = { explode: 0, skin: 1, block: 0, mouth: 1, halo: 1, gel: 0, fx: CONTACT[0], fy: CONTACT[1] + 4, fz: CONTACT[2], fs: 16 };
/** What a cut to the cabinet sets (the light on the pedal; a wide shot widens fs to ≈ 120 and aims at the chair). */
export const CABINED = { explode: 0, skin: 1, block: 0, room: 1, gel: 0, fx: CAB.pedal[0], fy: 8, fz: CAB.pedal[2], fs: 40 };

/** A hand: the handpiece's +y onto `axis`, its +x onto `handle` (orthogonalised). */
function handQuat(axis, handle) {
  const y = new THREE.Vector3(...axis).normalize();
  const h = new THREE.Vector3(...handle);
  const x = h.addScaledVector(y, -h.dot(y)).normalize();
  const z = new THREE.Vector3().crossVectors(x, y);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}

export function buildWorld(stage) {
  const { scene } = stage;
  const hero = buildPiece();

  // MOUTH
  const mouth = buildMouth();
  const mouthDress = dressMouth();
  const mouthSet = new THREE.Group();
  const handMouth = new THREE.Group();
  const qHand = handQuat(HAND.axis, HAND.handle);
  const qLean = new THREE.Quaternion();
  const Z = new THREE.Vector3(0, 0, 1);
  mouthSet.add(mouth.group, mouthDress.group, handMouth);

  // CABINET
  const cabinet = dressCabinet();
  const cabSet = new THREE.Group();
  const handCab = new THREE.Group();
  handCab.position.set(...HAND_CAB.tip);
  handCab.quaternion.copy(handQuat(HAND_CAB.axis, HAND_CAB.handle));
  handCab.scale.setScalar(1 / MAQ);
  cabSet.add(cabinet.group, handCab);
  // the hose from the unit ends at the handpiece's hose end, in your mouth
  handCab.add(hero.root);
  cabSet.updateMatrixWorld(true);
  cabinet.hoseTo(hero.A.hose.getWorldPosition(new THREE.Vector3()));

  // BENCH
  const bench = makeBench(SIZE);
  const benchMount = new THREE.Group();
  benchMount.position.set(...BENCH_AT);
  bench.group.add(benchMount);

  scene.add(mouthSet, cabSet, bench.group);
  stage.grade.gel.set(BRAND.signal);

  // what each file reads, filled every frame (no allocation in apply)
  const PP = {};
  const PM = {};
  const PC = {};
  const head = new THREE.Vector3();
  const eye = new THREE.Vector3();
  const tilted = new THREE.Vector3();
  const DEG = Math.PI / 180;

  return {
    hero, mouth, cabinet, bench, mouthSet, cabSet,
    /** Every frame (and sixteen times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const px = stage.pixelScale ? stage.pixelScale() : 1;
      const onBench = S.set === SET.BENCH;
      const inMouth = S.set === SET.MOUTH;
      const inCab = S.set === SET.CABINET;
      bench.group.visible = onBench;
      mouthSet.visible = inMouth;
      cabSet.visible = inCab;
      const home = onBench ? benchMount : inMouth ? handMouth : handCab;
      if (hero.root.parent !== home) home.add(hero.root);

      // the handpiece in the mouth: its tip at the bite, `lift` above it along the bur, sunk by the cavity
      qLean.setFromAxisAngle(Z, -S.lean * DEG);
      handMouth.quaternion.multiplyQuaternions(qLean, qHand);
      tilted.copy(AXIS).applyQuaternion(qLean);
      handMouth.position.set(CONTACT[0], CONTACT[1], CONTACT[2]).addScaledVector(AXIS, -S.bite * MOLAR.biteDepth).addScaledVector(tilted, S.lift);

      PP.bench = onBench ? 1 : 0;
      PP.explode = onBench ? S.explode : 0;
      PP.spin = S.spin; PP.turn = S.turn; PP.air = S.air; PP.water = S.water;
      PP.spray = S.spray; PP.mist = S.mist; PP.cool = S.cool; PP.carry = S.carry;
      PP.skin = S.skin; PP.block = S.block;
      PP.litRotor = S.litRotor; PP.litBur = S.litBur; PP.litNozzles = S.litNozzles; PP.litBearings = S.litBearings;
      hero.update(PP, time, px);

      if (inMouth) {
        PM.mouth = S.mouth; PM.section = S.section; PM.heat = S.heat; PM.spot = S.spot; PM.hot = S.hot; PM.safe = S.safe;
        PM.bite = S.bite; PM.dust = S.dust; PM.litEnamel = S.litEnamel; PM.litDentin = S.litDentin; PM.litPulp = S.litPulp;
        PM.halo = S.halo;
        PM.lean = S.lean;
        mouth.update(PM, time, px);
        mouthDress.update(PM, time, px);
        // the halo the head stands on: behind the head, away from the camera
        mouthSet.updateMatrixWorld(true);
        hero.A.head.getWorldPosition(head);
        const c = stage.cam;
        const az = c.az * DEG;
        const el = c.el * DEG;
        eye.set(c.tx + c.d * Math.sin(az) * Math.cos(el), c.ty + c.d * Math.sin(el), c.tz + c.d * Math.cos(az) * Math.cos(el));
        mouth.halo.position.copy(head).sub(eye).normalize().multiplyScalar(30).add(head);
      }
      if (inCab) {
        PC.room = S.room; PC.press = S.press; PC.foot = S.foot; PC.air = S.air; PC.calm = S.calm; PC.mood = S.mood;
        cabinet.update(PC, time, px);
      }

      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, onBench ? 0 : S.mood * 0.4);
      if (onBench) bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
      const d = stage.cam?.d ?? 100;
      scene.fog.density = onBench ? bench.fog(d) : inMouth ? 0.0012 : 0.0003;
    },
  };
}
