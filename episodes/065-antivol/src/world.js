// DOSSIER 065 — Portique antivol : the world. This file is the contract between the sets and the acts:
//   · plan.js     where everything stands (shared by magasin.js and portique.js)
//   · FIRST       the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0       the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply       what each number does to the world, every frame
// Two sets. The STORE (magasin.js): a supermarket exit in December, at night, seen like an X-ray — the tills and their
// queue, the guard by the glass doors, the night beyond; YOU walking out (glass) with your BAG (solid, lit: the hook's
// subject) and the BOX in it. Standing at the exit, the GATE (portique.js): two acrylic bornes, the antenna loop solid in
// each — the left one CALLS, the right one LISTENS. The BENCH: the TAG alone on its pool of light (and, for the principe,
// a tuning fork beside it). The tag is ONE object, re-parented: under the box in the bag (scene), on the bench.
// Three colours. signal is the threat: the alarm (the bornes' voyants and rims), the guard's attention. veille is the
// system alive: the lamelle, its vibration, its echo, the listening antenna. ink is the rest — and the gate's call (the
// salvo rings), which is a question, not yet a verdict.
//
// THE STORY (docs/faits/065-*.md; a reconstitution, `sources` says so): you have paid; the tag under the box was not
// made deaf at the till; you pass, the gate rings. The film NEVER shows how to fool a gate, NEVER says which family of
// tag dominates (the bag's is an AM tag: « certaines étiquettes »), NEVER shows a search or a law.
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import {
  GATE, BORNE, EMIT, RECV, LOOP, STORE, DOOR, EXITLIGHT, COUNTER, TILLS, HERO_TILL, PAD, TILLBOX0, QUEUE,
  YOU, BAG, BOX, GUARD, PASSER, TAG, STRIP, BIAS, LIFT, BENCHAT, FORK, SYSTEM, FACTS,
} from "./plan.js";
import { buildMagasin } from "./magasin.js";
import { buildPortique, buildTag, buildFork } from "./portique.js";

export const SET = { BENCH: 0, STORE: 1 };
/** ≈ the radius of the system on the bench: sizes the bench, its light, its shadows. */
export const SIZE = SYSTEM.size;

/** The studio (kit/lib/stage.js, docs/recette-agents.md « Les options du plateau »). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof`    the lens, on the CLOSE-UPS only (the poses that spread CLOSE): the tag in the bag, the lamelle, the antennas
 *  `air`    off (no contre-jour that would earn it)
 *  `finish` the surface of the solid parts (the tag's coque, the bornes' bases)
 *  Every pose says its lens (dof 0 unless it spreads CLOSE): a cut never inherits the blur of the shot before. */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

/** Where the bag hangs (its centre) and where the tag is (under the box, on the bag's floor), for a given `walk`. */
export const BAGX = YOU.x + BAG.hand[0];
export const BAGY = BAG.bottom + BAG.h / 2;
export const TAGY = BAG.bottom + 0.7;
const LOOPY = (LOOP.y0 + LOOP.y1) / 2;

// The first frame is the hook, « Ton sac passe. » (candidate A, « sous le sac »): low, inside, behind-left of you as you
// walk out — the bag huge in the foreground, lit on the exit light's pool, its X-ray window showing the box and the
// green lamelle under it; the two bornes rise on both sides; between them the glass doors and the night (the title card
// holds the top slot), the guard by the door. The bag moves on frame 1 (you walk, it swings).
// PROVISIONAL (set on bouchons): the planche of candidates (docs/065-actes.md) chooses it.
export const POSE0 = { tx: -6, ty: 52, tz: 110, d: 115, az: -8, el: -16, fov: 62, shift: 0, side: 0, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.STORE,
  /* ── the store (magasin.js) ── */
  shell: 1, //    the X-ray of the store and of the bornes' acrylic (0–1)
  walk: 110, //   YOU: your distance to the gate line, cm (+ still inside, − past it). Your stride and the bag's swing follow it
  peek: 0.65, //  the bag's X-ray window, low on its face and its floor: 0 solid kraft → 1 the box and the tag seen through
  glassBox: 0, // the box turns to glass (0 solid → 1 X-ray): the tag under it seen from above (chute, comment)
  receipt: 0, //  the till receipt rising out of your coat pocket (« tu as tout payé »), 0 → 1
  crowd: 0, //    the queue at the tills turns its heads toward the gate (0 → 1)
  guard: 0, //    the guard's two steps from his post by the door toward you (0 → 1)
  door: 0, //     the glass sliding doors (0 shut → 1 open)
  atTill: 0, //   the box: 0 in your bag · 1 on the hero till's belt (the chute, « quelques minutes plus tôt »). On a cut only
  slide: 0, //    on the till: the box slides along the belt onto the deactivation pad (0 → 1)
  zap: 0, //      the pad's field: rings rising from it through the box (0–1)
  passer: 0, //   the like: another customer crosses the gate, silent (0 → 1)
  /* ── the gate (portique.js → buildPortique) ── */
  emit: 0, //     the left antenna calls: a ring every ≈ 0.9 s, slow, faint (0 silent → 1)
  salve: 0, //    ONE salvo, big: its ring leaves the left loop and crosses the passage (0 → 1 at the right borne)
  echo: 0, //     the lamelle's echo: a green ring from the tag to the right loop (0 → 1)
  listen: 0, //   the right antenna hears: its loop lit veille (0–1)
  alarm: 1, //    the bornes ring: voyants and rims signal, pulsing slowly (0 or 1, held frank)
  /* ── the system: the tag (portique.js → buildTag), the fork (buildFork) ── */
  explode: 0, //  on the bench: 0 assembled → 1 apart (coque up, lamelle out of its cavity, the bias strip stays)
  vib: 0.25, //   the lamelle vibrates: amplitude, and the green rings it sends (0 still → 1 singing). Frame 0: it trembles
  stretch: 0, //  magnetostriction: the lamelle lengthens with the field (0 → 1, exaggerated)
  field: 0, //    an outside field through the lamelle, its lines pulsing (principe « joue-la »; 0–1)
  sweep: 0, //    one salvo sweeping across the tag, local to it (0 → 1): the « appel » seen at the tag's own scale
  bias: 1, //     the bias strip's magnetisation: 1 aimantée (its field lines drawn) → 0 neutral (désaccordée, « sourde »)
  core: 0, //     the lamelle isolated, the rest ghosted (0–1)
  blame: 0, //    the accused: the coque's edge-line turns signal (« Mais pourquoi toi ? »), 0–1
  litShell: 0, litBias: 0, litStrip: 0, // the part the voice names glows faintly veille (0–1)
  fork: 0, //     the tuning fork beside the tag on the bench (0 hidden → 1); it vibrates with `vib`
  stray: 0, //    the other store's tag, in the bag's side pocket (comment), 0 hidden → 1
  /* ── the light ── */
  // what it stands around (`fx, fy, fz`) and `fs` its size; `mood` 0 veille → 1 signal (held frank: 0 or 1);
  // `gel` a signal light over the whole scene (it multiplies: black stays black); the bench's pool and grid
  fx: BAGX, fy: BAGY, fz: 110, fs: 160, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

/** The poses one act hands to the next (complete: nothing is inherited across a cut). Starting points, set on
 *  BOUCHONS: the builders give better ones in their journals (docs/journal/065-magasin.md, -portique.md). */
const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };
export const VIEW = {
  hook: POSE0,
  /* ── the store ── */
  // candidates of the first frame (docs/065-actes.md → « Les candidates »): A = POSE0 « sous le sac », B « la fenêtre du
  // sac », C « de face, côté émetteur », D « depuis la porte »
  // (all four written for FIRST: walk 110 — the bag 1.1 m before the gate line, crossing it on « passe »)
  hookB: { ...P, tx: BAGX, ty: 40, tz: 110, d: 70, az: -40, el: -18, fov: 40, shift: -150, drift: 0 },
  hookC: { ...P, tx: BAGX, ty: 55, tz: 60, d: 190, az: -140, el: -8, fov: 48, shift: -140, drift: 0 },
  hookD: { ...P, tx: BAGX, ty: 58, tz: 40, d: 200, az: 162, el: -6, fov: 48, shift: -140, drift: 0 },
  // the scene « Tout le magasin se retourne » : from by the door, high, looking back in — you frozen between the red
  // bornes in front, the queue behind you turning its heads; the guard enters on the right
  faceIn: { ...P, tx: 10, ty: 140, tz: 520, d: 1900, az: 171, el: 6.5, fov: 19, shift: 0 },
  // « Ce qui a répondu est dans ton sac » : the bag close, from below, its window open (you stand frozen at walk −8)
  // (from outside-left, az 210 ≡ −150: on the key light's side; written > 180 so the dive from faceIn turns 44°, not 316°)
  bagDive: { ...P, ...CLOSE, tx: -9, ty: 44, tz: -10, d: 92, az: 210, el: -16, fov: 32, shift: 0 },
  // « une étiquette » : the tag under the box, from below, through the bag's floor — act 2 cuts to the bench from it
  tagBag: { ...P, ...CLOSE, tx: BAGX - 3.45, ty: TAGY + 0.1, tz: -7.8, d: 16, az: 228, el: -30, fov: 30, shift: 0 },
  // the gate whole, three-quarter from inside: both bornes, both loops readable (repos « Dans les bornes… »)
  gateWide: { ...P, tx: 0, ty: 78, tz: 0, d: 430, az: -34, el: 8, fov: 34, shift: 0 },
  // each antenna, close (« une antenne appelle » / « l'autre écoute »)
  emitClose: { ...P, ...CLOSE, tx: EMIT[0] + 13, ty: 78, tz: 0, d: 400, az: -45, el: 4, fov: 32, shift: 0 },
  recvClose: { ...P, ...CLOSE, tx: RECV[0], ty: 80, tz: 0, d: 430, az: -50, el: 4, fov: 32, shift: 0 },
  // the hero till, three-quarter from above (chute): the belt, the box, the pad
  till: { ...P, tx: TILLS[HERO_TILL].x, ty: COUNTER.h + 7, tz: 472, d: 150, az: -65, el: 28, fov: 32, shift: -140 },
  // the tag on the pad, through the glass box (chute « un champ la désaccorde »)
  tillTag: { ...P, ...CLOSE, tx: PAD.pos[0], ty: COUNTER.h + 1, tz: PAD.pos[2], d: 46, az: -40, el: 50, fov: 30, shift: 0 },
  pocket: { ...P, ...CLOSE, tx: -16.8, ty: 59.6, tz: -0.8, d: 24, az: -120, el: 6, fov: 30, shift: 0 },
  /* ── on the bench (the tag lying on the origin, coque up) ── */
  // the tag alone, three-quarter: « Alors… on l'ouvre » (the cut from tagBag lands on the same shape, same place)
  benchTag: { ...P, tx: 0, ty: 0.1, tz: 0, d: 13, az: -62, el: 30, fov: 30, shift: 0 },
  exploded: { ...P, tx: 0.2, ty: 1.5, tz: 0, d: 17, az: -72, el: 24, fov: 30, shift: 0 },
  // THE CORE: the lamelle alone (« le cœur : une lamelle de métal »)
  core: { ...P, ...CLOSE, tx: 0, ty: LIFT.strip + 0.05, tz: 0, d: 13, az: -55, el: 22, fov: 30, shift: 0 },
  // the principe: the lamelle and the fork beside it
  principe: { ...P, ...CLOSE, tx: 1.4, ty: 3.4, tz: 0, d: 28, az: -15, el: 14, fov: 30, shift: 0 },
};

/** What a cut to the bench sets, whatever came before: the tag whole and quiet, nothing around. */
export const BENCHED = {
  shell: 0, peek: 0, glassBox: 0, receipt: 0, crowd: 0, guard: 0, door: 0, atTill: 0, slide: 0, zap: 0, passer: 0,
  emit: 0, salve: 0, echo: 0, listen: 0, alarm: 0,
  explode: 0, vib: 0, stretch: 0, field: 0, sweep: 0, bias: 1, core: 0, blame: 0, litShell: 0, litBias: 0, litStrip: 0, fork: 0, stray: 0,
  mood: 0, gel: 0, pool: 0.2, grid: 0.16, fx: SYSTEM.centre[0], fy: SYSTEM.centre[1], fz: SYSTEM.centre[2], fs: SIZE,
};
/** What a cut to the store sets: the store at night, calm, the gate silent, the bag solid with its window shut, the
 *  box in the bag, the tag quiet and still tuned. `walk` is the acts' (a cut always says where you are). */
export const STAGED = {
  shell: 1, peek: 0, glassBox: 0, receipt: 0, crowd: 0, guard: 0, door: 0, atTill: 0, slide: 0, zap: 0, passer: 0,
  emit: 0, salve: 0, echo: 0, listen: 0, alarm: 0,
  explode: 0, vib: 0, stretch: 0, field: 0, sweep: 0, bias: 1, core: 0, blame: 0, litShell: 0, litBias: 0, litStrip: 0, fork: 0, stray: 0,
  mood: 1, gel: 0, fx: BAGX, fy: BAGY, fz: 0, fs: 160,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const magasin = buildMagasin();
  const portique = buildPortique();
  const hero = buildTag();
  const stray = buildTag({ stray: true });
  const fork = buildFork();
  const site = new THREE.Group();
  site.add(magasin.group, portique.group);
  magasin.A.pocket.add(stray.root);
  const bench = makeBench(SIZE);
  const benchMount = new THREE.Group();
  benchMount.position.set(...BENCHAT);
  bench.group.add(benchMount, fork.root);
  scene.add(site, bench.group);
  stage.grade.gel.set(0xff5b2e);

  // the numbers each part reads, allocated once (apply runs sixteen times a frame)
  const shop = { shell: 1, walk: 0, peek: 0, glassBox: 0, receipt: 0, crowd: 0, guard: 0, door: 0, atTill: 0, slide: 0, zap: 0, passer: 0 };
  const from = new THREE.Vector3();
  const gate = { shell: 1, emit: 0, salve: 0, echo: 0, from, listen: 0, alarm: 0 };
  const tag = { bench: 0, explode: 0, vib: 0, stretch: 0, field: 0, sweep: 0, bias: 1, core: 0, blame: 0, litShell: 0, litBias: 0, litStrip: 0 };
  const other = { bench: 0, explode: 0, vib: 0, stretch: 0, field: 0, sweep: 0, bias: 1, core: 0, blame: 0, litShell: 0, litBias: 0, litStrip: 0 };
  const fk = { fork: 0, vib: 0 };

  return {
    magasin, portique, hero, stray, fork, bench, site,
    /** Every frame (and several times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const onBench = S.set === SET.BENCH;
      const px = stage.pixelScale();
      bench.group.visible = onBench;
      site.visible = !onBench;
      // the tag: under the box (scene: face down, long side along the box), or lying on the bench (coque up)
      const home = onBench ? benchMount : magasin.A.tagMount;
      if (hero.root.parent !== home) home.add(hero.root);
      hero.root.rotation.set(0, onBench ? 0 : Math.PI / 2, 0);
      tag.bench = onBench ? 1 : 0;
      tag.explode = onBench ? S.explode : 0;
      tag.vib = S.vib; tag.stretch = S.stretch; tag.field = S.field; tag.sweep = S.sweep; tag.bias = S.bias; tag.core = S.core; tag.blame = S.blame;
      tag.litShell = S.litShell; tag.litBias = S.litBias; tag.litStrip = S.litStrip;
      hero.update(tag, time, px);
      if (onBench) {
        fk.fork = S.fork; fk.vib = S.vib;
        fork.update(fk, time, px);
        bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
      } else {
        shop.shell = S.shell; shop.walk = S.walk; shop.peek = S.peek; shop.glassBox = S.glassBox; shop.receipt = S.receipt;
        shop.crowd = S.crowd; shop.guard = S.guard; shop.door = S.door; shop.atTill = S.atTill; shop.slide = S.slide;
        shop.zap = S.zap; shop.passer = S.passer;
        magasin.update(shop, time, px);
        hero.A.strip.getWorldPosition(from);
        gate.shell = S.shell; gate.emit = S.emit; gate.salve = S.salve; gate.echo = S.echo; gate.listen = S.listen; gate.alarm = S.alarm;
        portique.update(gate, time, px);
        stray.root.visible = S.stray > 0.01;
        other.bias = 1;
        stray.update(other, time, px);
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
  GATE, BORNE, EMIT, RECV, LOOP, STORE, DOOR, EXITLIGHT, COUNTER, TILLS, HERO_TILL, PAD, TILLBOX0, QUEUE,
  YOU, BAG, BOX, GUARD, PASSER, TAG, STRIP, BIAS, LIFT, BENCHAT, FORK, SYSTEM, FACTS,
};
