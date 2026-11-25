// DOSSIER 053 — Carte sans contact : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by tram.js, carte.js, terminal.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// Two sets. The TRAM: a crowded city tram seen like an X-ray — glass poles, glass people, the street streaming past —
// and solid in all that glass only what matters: YOUR CARD in your right pocket, and THE TERMINAL in the stranger's
// bag pressed against your hip, its field reaching out. The BENCH: the card alone on its pool of light (the exploded
// view), then the terminal hovering over it, face down, for the principle — two coils face to face. The card and the
// terminal are each ONE object, re-parented between the two sets.
// Three colours. signal is the threat: the stranger's terminal and its field, the gap when it is within reach, « Payé ».
// veille is the system alive: your card's coil, the current in it, the chip awake, the reach on the ruler, the one
// card that lights in the tram — and, at the fall, the field itself (« il faut presque la toucher »). ink is the rest.
//
// THE STORY (docs/faits/053-carte-sans-contact.md; the scene is a scenario, `sources` says so): a crowded tram, a bag
// pressed on you, a payment terminal in it with an amount typed in; at 10 cm nothing happens (the field lives ≈ 4 cm),
// a jolt crushes the bag, 3 cm: the field goes through your pocket, your coil lights, the chip wakes, the terminal
// sends the amount, the card answers WITHOUT EMITTING — it brakes the terminal's own field in jolts (load
// modulation), which the terminal reads as bits: paid. Never show the card emitting rings; never two cards
// answering; the chip is IN the gold module; no number of turns; nothing « au plus » that reads as a total.
// The field's oscillation (13.56 MHz) is shown SLOWED: a strobe of about one reversal a second, `wave` adds phase.
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import { CARD, TERMINAL, PAIR, TRAM, YOU, POCKET, STRANGER, BAG, CROWD, QUAY, PASSANT, BENCH, SYSTEM } from "./plan.js";
import { buildCard } from "./carte.js";
import { buildTerminal } from "./terminal.js";
import { buildTram } from "./tram.js";

export const SET = { BENCH: 0, TRAM: 1 };
/** ≈ the radius of the system on the bench: sizes the bench, its light, its shadows. */
export const SIZE = SYSTEM.size;
const [PX, PY, PZ] = POCKET.at;

/** The studio (kit/lib/stage.js, docs/recette-agents.md « Les options du plateau »). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof`    the lens, on the CLOSE-UPS only (the poses that spread CLOSE): the part in focus, what lies in front and behind melts
 *  `air`    off: no light source to hang in the air here (to try only if a planche shows a net gain at 270 px)
 *  `finish` the surface of the solid parts (the card, the terminal): machining grain and handling marks that break the reflections
 *  Every pose says its lens (dof 0 unless it spreads CLOSE): a cut never inherits the blur of the shot before. */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };
const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };

// The first frame is the hook, « Ta carte paie. » — candidate b, « à travers toi », chosen on the real decors (az −160, el −12, d 33): the
// planche of four candidates (docs/053-actes.md) chooses it on the real sets, and it is pasted here before the acts.
// From your left hip, low, through your glass body: your card at three quarters (its gold module), and right behind it
// the bag and the terminal, lit, its field (signal) going through the card; the tram and its people behind.
export const POSE0 = { tx: PX, ty: PY + 1, tz: PZ + 1.5, d: 33, az: -160, el: -12, fov: 46, shift: 150, side: 0, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.TRAM,
  /* ── the tram (tram.js) ── */
  shell: 1, //    the tram's X-ray: glass walls, poles, windows, fine lines (0–1)
  crowd: 1, //    the other passengers, glass (0–1)
  you: 0.35, //   your glass body (0–1): kept low when the camera looks through you (the hook)
  pocket: 1, //   your jeans pocket, a glass outline around the card (0–1)
  stranger: 1, // the stranger, glass (0–1)
  bag: 1, //      his bag, glass (0–1)
  cards: 0, //    the other passengers' cards, one in each pocket, dark (0–1: shown)
  run: 0, //      metres the tram has run: the street streaming past the windows (periodic; it holds when the tram stands)
  brake: 0, //    the tram brakes: every body leans toward +x, the hanging straps swing (0–1; a jolt is a quick 0 → 1 → 0.3)
  gap: PAIR.zero, // cm from your card to the terminal's face, along the pair's axis (the bag follows it): 40 away · 10 rest · 3 zero
  press: 1, //    the bag pressed on your hip: 0 hanging · 0.5 pressed · 1 crushed (its shape, the stranger leaning on you)
  typing: 1, //   the stranger's gloved finger types the amount: 0 → 1 four key presses (the keys go down, the masked digits fill the screen)
  leave: 0, //    the stranger gets off with his bag (and the terminal in it): 0 at your side → 1 out on the quay
  doors: 0, //    the doors slide open (0–1)
  quay: 0, //     the tram at the stop: the quay outside on the +z side, the street no longer streams (0–1)
  passant: 0, //  the passer-by on the quay, his reader raised to the window (0–1)
  nextStop: 0, // the line map's next stop breathing (0–1, a slow breath, never a flicker)
  arrive: 0, //   the line map's marker goes from this stop to the next (0–1)
  /* ── the terminal (terminal.js) and its field ── */
  term: 1, //     the stranger's terminal shown (0–1)
  termSee: 0, //  its housing turns to glass, its coil solid inside: the bench, the principle (0–1)
  screen: 1, //   its display: 0 off · 1 lit ink, the amount masked · 2 paid (veille, a tick)
  digits: 1, //   the masked digits typed in (0–1) — and when screen is 1, > 1 makes them scroll (« Combien il peut te prendre ? »)
  field: 1, //    the terminal's field: its loops and rings going out of its face (0–1)
  reach: PAIR.reach, // cm: how far the field lives out of the face (the ruler's limit mark)
  wave: 0, //     extra phase of the slowed oscillation, in cycles (the acts push it to make it race: « treize millions de fois »)
  fieldTone: 0, // the field's colour, held frank: 0 signal (the stranger's) · 1 veille (the fall: the field only lives in the gap)
  pulse: 0, //    the terminal's command, « dicte le montant »: a train of pulses runs out along the field to the card (0 → 1 its progress)
  dip: 0, //     THE ANSWER, « elle freine le champ, par à-coups »: 0 → 1 the progress through the reply's bits — the terminal's
  //              field and coil dip in sharp steps (read as bits beside its coil), the card's coil pulses with them. Read by both.
  ruler: 0, //    the graduated ruler from the terminal's face (0) to 10 cm, the reach marked at 4, the card at `gap` (0–1)
  litCoilT: 0, // the terminal's coil named: it glows faintly (0–1)
  reader: 0, //   the passer-by's reader: its field (0–1) — it dies within `reach`, far from the card
  /* ── the card (carte.js) ── */
  explode: 0, //  on the bench: 0 assembled → 1 its sheets apart, the module and the chip lifted, in ONE vertical frame
  cardSee: 0.6, // the card's plastic turns to glass, the coil and the module's back show (0 opaque → 1)
  coil: 0, //     the coil lights veille, turn after turn from the edge inward (0 → 1 the light's progress)
  flow: 0, //     the current: veille dots running along the coil to the module (0–1, their amount)
  chip: 0.08, //  the chip: 0.08 asleep (a night-light, barely) · 1 awake
  litCoil: 0, litModule: 0, litChip: 0, // the part the voice names glows faintly
  /* ── the light ── */
  // what it stands around (`fx, fy, fz`) and `fs` its size; `mood` 0 veille → 1 signal (held frank: 0 or 1);
  // `gel` a signal light over the whole scene (it multiplies: black stays black); the bench's pool and grid
  fx: PX, fy: PY, fz: PZ + 2, fs: 40, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

/** The poses one act hands to the next (complete: nothing is inherited across a cut). Starting points set on
 *  BOUCHONS: the builders give better ones in their journals (docs/journal/053-tram.md, 053-carte.md, 053-terminal.md).
 *  Tram poses are written for gap 3 unless said (the terminal at PZ + gap). */
const TZ = (gap) => PZ + gap / 2; // the middle of the pair
export const VIEW = {
  hook: POSE0,
  /* ── the tram: the four candidates of the first frame (b is POSE0) ── */
  // (a) in front of your right knee, low, outside your body: the card at a raking three quarters, the bag behind-left
  hip: { ...P, tx: PX, ty: PY, tz: PZ + 1, d: 32, az: 106, el: -26, fov: 40, shift: 150 },
  // (c) under the pocket, between your knees and the stranger's: a steep low angle, the ceiling's lights above
  under: { ...P, tx: PX, ty: PY + 2, tz: PZ + 1.5, d: 44, az: 131, el: -62, fov: 50, shift: 120 },
  // (d) down the aisle from behind you, at hip height: your pocket in the foreground, the crowd converging to the far end
  aisle: { ...P, tx: PX, ty: PY + 4, tz: PZ + 2, d: 116, az: -90, el: -3, fov: 50, shift: 140 },
  /* ── the tram: the scene ── */
  // the card alone, X-ray, the camera turning round it (« Elle n'a pas de pile ») — gap 10
  orbit: { ...P, ...CLOSE, tx: PX, ty: PY, tz: PZ, d: 50, az: -150, el: 6, fov: 32, shift: 140 },
  // up to the terminal in the bag, the gloved hand on it (« le terminal d'un inconnu ») — gap 10
  bagUp: { ...P, tx: PX + 2, ty: PY + 2, tz: PZ + 9, d: 46, az: 150, el: 40, fov: 34, shift: 120 },
  // the terminal's screen, through your glass body and the card (« Combien il peut te prendre ? ») — gap 10
  screen: { ...P, ...CLOSE, tx: PX, ty: PY + PAIR.rise, tz: PZ + 10, d: 23, az: -170, el: 10, fov: 30, shift: 120 },
  // « Tram bondé. » the module from behind and to your left, at hip height: the people packed, the bag on you
  wide: { ...P, tx: PX, ty: 100, tz: PZ, d: 300, az: -120, el: 3, fov: 44, shift: 130 },
  // the line map over the first door, the next stop breathing (« Il descend au prochain arrêt »)
  lineMap: { ...P, tx: TRAM.lineMap.x - 8, ty: TRAM.lineMap.y - 1, tz: TRAM.lineMap.z - 1, d: 120, az: 174, el: -17, fov: 34, shift: 60 },
  // act 1 ends here, close on your pocket: the card dark (« ne te demandera rien »); act 2 cuts to the bench from it
  pocket: { ...P, ...CLOSE, tx: PX, ty: PY, tz: PZ, d: 60, az: -160, el: 8, fov: 32, shift: 140 },
  // THE PAIR IN PROFILE, in the tram: from your front, a little above — the card, the ruler, the terminal (repos at gap 10)
  profile: { ...P, tx: PX, ty: PY + 1.5, tz: TZ(10), d: 34, az: 101, el: 21, fov: 36, shift: 130 },
  // the climax, closer: the two coils at 3 cm, the field through the pocket (zero, reponse)
  macro: { ...P, ...CLOSE, tx: PX, ty: PY + 1, tz: TZ(3), d: 22, az: 135, el: 15, fov: 32, shift: 130 },
  // high and wide over the module: twenty pockets, twenty cards, one lit (« une seule carte s'allume : la tienne »)
  rame: { ...P, tx: -120, ty: 90, tz: 0, d: 900, az: -135, el: 28, fov: 44, shift: 120 },
  // the fall: from behind you, looking out through the window at the passer-by and his reader on the quay
  quay: { ...P, tx: -215, ty: 110, tz: 110, d: 165, az: -169, el: -3, fov: 46, shift: 120 },
  // the stop: the doors open, the stranger gets off with his bag (like)
  door: { ...P, tx: TRAM.doors[0].x - 15, ty: 100, tz: 150, d: 360, az: -150, el: 10, fov: 40, shift: 120 },
  /* ── the bench (the card flat on the origin, front up; the terminal `gap` above it, face down) ── */
  benchWhole: { ...P, tx: 0, ty: 0.5, tz: 0, d: 46, az: -35, el: 32, fov: 28, shift: 150 },
  // the exploded view, in ONE vertical frame
  exploded: { ...P, tx: 0, ty: 2.8, tz: 0, d: 40, az: -35, el: 18, fov: 28, shift: 150 },
  // the coil: a corner of the inlay, its turns along the edge (« un fil fait le tour de la carte »)
  coilClose: { ...P, ...CLOSE, tx: 3.6, ty: CARD.explode.inlay, tz: 1.9, d: 15, az: -30, el: 34, fov: 28, shift: 120 },
  // the gold module, lifted (« le module doré »)
  moduleClose: { ...P, ...CLOSE, tx: CARD.module.x, ty: CARD.explode.module, tz: -CARD.module.y, d: 13, az: -40, el: 30, fov: 28, shift: 120 },
  // the chip under it, alone on the inlay (« au cœur, la puce »)
  chipClose: { ...P, ...CLOSE, tx: CARD.module.x, ty: CARD.explode.chip, tz: -CARD.module.y, d: 8, az: -40, el: 26, fov: 28, shift: 120 },
  // THE PRINCIPLE: two coils face to face, in profile — the terminal's above, the card's below, the field between (gap 3)
  pair: { ...P, tx: 0, ty: 2.3, tz: -0.4, d: 38, az: -24, el: 22, fov: 28, shift: 120 },
};

/** What a cut to the bench sets, whatever came before: the card whole, asleep, alone; no terminal. `gap` keeps its
 *  story value (the header goes on reading it) unless the act sets it for the principle. */
export const BENCHED = {
  explode: 0, cardSee: 0, coil: 0, flow: 0, chip: 0.08, litCoil: 0, litModule: 0, litChip: 0,
  term: 0, termSee: 1, screen: 0, field: 0, pulse: 0, dip: 0, ruler: 0, litCoilT: 0, reader: 0, fieldTone: 0,
  mood: 0, gel: 0, pool: 0.2, grid: 0.16, fx: 0, fy: 1, fz: 0, fs: SIZE,
};
/** What a cut to the tram sets: the tram running, everybody there, the terminal in the bag on you (its housing solid),
 *  the field on, the card asleep. `gap`, `press`, `run` and what the shot is about are the act's. */
export const STAGED = {
  shell: 1, crowd: 1, you: 1, pocket: 1, stranger: 1, bag: 1, cards: 0, brake: 0, leave: 0, doors: 0, quay: 0, passant: 0,
  term: 1, termSee: 0, screen: 1, digits: 1, field: 1, reach: PAIR.reach, fieldTone: 0, pulse: 0, dip: 0, ruler: 0, litCoilT: 0, reader: 0,
  explode: 0, cardSee: 0.6, coil: 0, flow: 0, chip: 0.08, litCoil: 0, litModule: 0, litChip: 0,
  mood: 1, gel: 0, fx: PX, fy: PY, fz: PZ + 4, fs: 60,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const tram = buildTram();
  const card = buildCard();
  const term = buildTerminal();
  const reader = buildTerminal({ reader: true });
  tram.A.reader.add(reader.root);
  const bench = makeBench(SIZE);
  const benchCard = new THREE.Group(); // the card flat on the pool, front up
  benchCard.position.set(...BENCH.card);
  benchCard.rotation.x = -Math.PI / 2;
  const benchTerm = new THREE.Group(); // the terminal over it, face down, its top toward +z
  benchTerm.rotation.x = Math.PI / 2;
  bench.group.add(benchCard, benchTerm);
  scene.add(tram.group, bench.group);
  stage.grade.gel.set(0xff5b2e);

  const T = {}; // the terminal's numbers, reused (no allocation per frame)
  const R = {};
  const C = {};
  return {
    tram, card, term, reader, bench,
    /** Every frame (and several times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const onBench = S.set === SET.BENCH;
      const px = stage.pixelScale();
      bench.group.visible = onBench;
      tram.group.visible = !onBench;
      const cardHome = onBench ? benchCard : tram.A.card;
      if (card.root.parent !== cardHome) cardHome.add(card.root);
      const termHome = onBench ? benchTerm : tram.A.term;
      if (term.root.parent !== termHome) termHome.add(term.root);
      benchTerm.position.set(0, BENCH.card[1] + S.gap, 0);

      Object.assign(C, {
        explode: onBench ? S.explode : 0, see: S.cardSee, coil: S.coil, flow: S.flow, chip: S.chip,
        pulse: S.pulse, dip: S.dip, litCoil: S.litCoil, litModule: S.litModule, litChip: S.litChip,
      });
      card.update(C, time, px);
      Object.assign(T, {
        term: S.term, see: S.termSee, screen: S.screen, digits: S.digits, typing: S.typing, field: S.field, reach: S.reach,
        wave: S.wave, tone: S.fieldTone, pulse: S.pulse, dip: S.dip, ruler: S.ruler, gap: S.gap, lit: S.litCoilT,
      });
      term.update(T, time, px);
      if (!onBench) {
        tram.update({
          shell: S.shell, crowd: S.crowd, you: S.you, pocket: S.pocket, stranger: S.stranger, bag: S.bag, cards: S.cards,
          run: S.run, brake: S.brake, gap: S.gap, press: S.press, typing: S.typing, leave: S.leave, doors: S.doors,
          quay: S.quay, passant: S.passant, nextStop: S.nextStop, arrive: S.arrive,
        }, time, px);
        Object.assign(R, {
          term: S.passant, see: 0, screen: S.passant > 0.5 ? 1 : 0, digits: 0, typing: 0, field: S.reader, reach: S.reach,
          wave: S.wave, tone: S.fieldTone, pulse: 0, dip: 0, ruler: 0, gap: 999, lit: 0,
        });
        reader.update(R, time, px);
      } else {
        bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
      }
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, onBench ? 0 : S.mood * 0.3);
      const d = stage.pose?.d ?? stage.cam.d;
      scene.fog.density = onBench ? bench.fog(d) : 0.0002;
    },
  };
}

export { CARD, TERMINAL, PAIR, TRAM, YOU, POCKET, STRANGER, BAG, CROWD, QUAY, PASSANT, BENCH };
