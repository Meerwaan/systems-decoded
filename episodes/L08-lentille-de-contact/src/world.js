// DOSSIER L08 — La lentille de contact (format long, 16:9) : the world. This file is the CONTRACT between the sets and the
// chapters:
//   · plan.js   where everything stands, the scale (a maquette at ×10: 1 cm = 1 mm), SET / ITEM / KIND (no import there)
//   · SET       the three places, one shown at a time: OEIL (your eye, X-ray), BANC (the bench), USINE (the line, X-ray)
//   · ITEM      what stands on the bench (one at a time) · KIND which lens
//   · FIRST     the state of the first frame — THE CLOSED LIST of numbers the chapters may move (REST, commented)
//   · AT        complete states, one per place: a chapter that cuts writes { ...AT.usine, …what differs }
//   · POSE0     the camera of the first frame (the film loops: also the last one); VIEW: poses that frame each place
//   · HAND      the seams between two chapter files (D.match, `only`): each file lays its own half
//   · apply     what each number does to the world, every frame (depends on S and time only)
//   · ride      the camera can RIDE the hero pallet along the line (S.ride 1: see REST)
//
// THE SETS (one file each, built at the same time against plan.js):
//   lentille.js  THE SYSTEM, solid: the lenses (today's, 1888, 1949, 1957, the Prague gel), the hero pair of half-moulds and
//                THE DROP THAT BECOMES A LENS between them (the centrepiece), the dark-field look, the blister
//   oeil.js      your eye, X-ray (cornea, tears, lids, the fold of the conjunctiva, the vessels, your face, your finger, the
//                water, the amoeba) and the maquette of the net of molecules (a bench item)
//   machines.js  the factory line, X-ray (press, nozzle, vacuum bell, UV tunnel and nitrogen, quartz line and mask, demould,
//                bath, inspection camera, sealer, autoclave) and the machines of the history on the bench (Merkur 1961, the
//                diamond lathe, two pieces of the dossier)
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import { BRAND } from "@kit/brand.js";
import { SET, ITEM, KIND, BENCH, LENS, GEL, TORN, TRIO, FILET, MERKUR, DOCS, EYE, SEAT, LINE, PALLET, HERO, ST, QUARTZ } from "./plan.js";
import { buildLentille } from "./lentille.js";
import { buildOeil } from "./oeil.js";
import { buildMachines } from "./machines.js";
import { buildHabillage } from "./habillage.js";

export { SET, ITEM, KIND };
/** ≈ the radius of what the light stands around on the bench (cm): sizes the bench, its pool, its shadows. */
export const SIZE = BENCH.size;
export const FAR = 60000;

/** The header: the step of the line (ÉTAPE 03 / 05 · La lumière). 0 = "Hors chaîne". The voice counts five steps
 *  (« Première étape » … « Cinquième étape »): the header's numbers match it. The test chapter keeps step 4 and its
 *  name reads « Le contrôle » (S.ctrl: main.js). */
export const STEPS = ["Les moules", "La goutte", "La lumière", "Le bain", "La boîte"];
/** The chapter that sets each step (its first beat): the chapter files `now` `etape` on their card; CARD.sub reads it. */
export const CHAP_STEP = { trois: 1, goutte: 2, uv: 3, demoule: 4, blister: 5 };
/** The chapter cards: their small line, and the line under the rule. Never "série" (Merwan, 20/10). */
export const CARD = {
  kicker: () => "Dossier L08 · Une goutte, sans air",
  sub: (c) => (CHAP_STEP[c.id] ? `Étape ${String(CHAP_STEP[c.id]).padStart(2, "0")} / ${String(STEPS.length).padStart(2, "0")}` : c.id === "test" ? "Le contrôle" : ""),
};

/* ───────────────────────────── the state ───────────────────────────── */

/**
 * THE STATE — the closed list of numbers the chapters move (st / now / cut). Every one is read by one set (or by
 * world.js / main.js). No name is a GSAP property (no x, y, scale, rotation, delay, ease, repeat, snap, stagger…).
 */
const REST = {
  /* world.js / main.js */
  set: SET.OEIL, item: ITEM.LENS, kind: KIND.SOFT,
  etape: 0, //      the header's step (0 "Hors chaîne", 1 … 5)
  ctrl: 0, //       1: the header's step name reads « Le contrôle » (the test chapter, step 4 kept)
  oxyOn: 0, oxy: 100, oxyBad: 0, // the readout as OXYGEN, in % of the open air (sourced values only: 100 the open eye, 33 the
  //                closed eye, < 1 under vacuum — `oxy` 0.9 shows "< 1 %" —, ÷ 300 at the mould — `oxy` 0.33 shows "÷ 300");
  //                oxyBad 1 paints it signal (the starving eye), 0 veille (the eye that breathes, the mould kept from the air)
  tempOn: 0, temp: 20, // …or as a TEMPERATURE (°C): the autoclave only, « autour de 121 degrés »
  mood: 0, hot: 0, //  the rim light veille 0 → signal 1 (franc: 0 or 1, never held between), the background warmed
  pool: 0.25, grid: 0.16, // the bench's pool and grid (BANC only)
  fx: 0, fy: 0, fz: 0, fs: 30, // where the lights stand around (the shadows' box): AT gives a sane one per place
  ride: 0, rideAt: 0, // ride 1: the camera follows the hero pallet — every shot is written around the hero at along = rideAt

  /* shared by the sets */
  cut: 0, //        0 whole → 1 the section by the plane z = 0 (the eye, the lens, the mould, the cuvette, the blister)

  /* lentille.js — the lenses, the mould, the scan, the blister */
  explode: 0, named: 0, // the hero lens opens (front up, back down, the edge ring out) · the part named (1 front, 2 back, 3 edge, 4 thickness)
  dry: 0, crack: 0, //  0 wet → 1 dry (hard, smaller) · a crack running across it
  fit: 0, //        −1 too flat (it floats) · 0 right · +1 too steep (it grips) — on the eye
  fc: 0, bc: 0, close: 0, // the half-moulds shown · BC up → seated (the liquid spreads, the surplus rings out)
  dose: 0, bubble: 0, cure: 0, // the drop falls and settles · a bubble caught (signal) · liquid → solid (a veille front)
  demold: 0, heat: 0, swell: 0, // BC lifted with the ring, the lens stays on FC · BC warmed · the lens drinks and grows, lifts off FC
  quartz: 0, mask: 0, rinse: 0, // the quartz-and-glass pair · the UV through its mask · the uncured rim washed away
  dark: 0, defect: 0, // the dark-field look (body dark, edge a ring of light) · 1 bubble, 2 dust, 3 chipped edge (signal)
  blister: 0, saline: 0, foil: 0, pierce: 0, // the cup · its salt water · the foil sealed · pierced / cracked (signal)

  /* oeil.js — the eye */
  face: 0, blink: 0, shut: 0, tears: 1, // your face in glass · one blink 0 → 1 → 0 · the lid held closed · the tear film
  o2: 0, through: 0, starve: 0, vessels: 0, // the oxygen coming in (veille) · crossing the lens · the cornea starving · vessels grown in (signal)
  onEye: 0, decenter: 0, slip: 0, fornix: 0, // the lens seated on the cornea · off-centre · tucked under the upper lid · the fold lit
  finger: 0, rain: 0, amoeba: 0, // your finger near the eye, the lens on its tip · tap water falling · the amoeba (1 in a drop, 2 against the cornea)
  /* oeil.js — the net (bench item FILET) */
  chain: 0, trig: 0, soak: 1, sil: 0, o2net: 0, block: 0, leach: 0, wetting: 0,
  //                chain 0 small molecules → 1 chains → 2 the net · trig the triggers catch the light · soak the water in the net
  //                (0 collapsed, 1 swollen) · sil silicone links · o2net oxygen crossing · block oxygen stops the net (signal) ·
  //                leach the loose molecules leave · wetting 0 water beads off → 1 spreads

  /* machines.js — the line */
  along: 1500, queue: 0, // the hero pallet's x · the other pallets on the belt
  press: 0, nozzle: 0, bell: 0, vac: 0, uv: 0, n2: 0, grip: 0, bath: 0, scan: 0, reject: 0, sample: 0, seal: 0, door: 0, steam: 0,
  /* machines.js — the bench */
  merkur: 1, spin: 0, pour: 0, depth: 0, four: 0, diamond: 0, doc: 0, docIn: 0,
};
/** Complete states, one per place. AT does NOT say the header (etape, ctrl, oxy…, temp…): the chapter does, on every cut. */
export const AT = {
  oeil: { ...REST, set: SET.OEIL, fx: -8, fy: 0, fz: 0, fs: 40 },
  banc: (item, more = {}) => ({ ...REST, set: SET.BANC, item, pool: 0.3, grid: 0.16, fx: 0, fy: 10, fz: 0, fs: SIZE * BENCH.k[item] * 2, ...more }),
  usine: { ...REST, set: SET.USINE, queue: 1, fc: 1, mood: 0, fx: 8000, fy: 900, fz: 0, fs: 9000 },
};
/** The hero mould's place on the line when its pallet is at `along` (x, y of the mould's base, z). */
export const heroAt = (along) => [along + HERO.slot[0], LINE.y + PALLET.t, HERO.slot[2]];

/** THE FIRST FRAME's state — PROVISIONAL (= the state of candidate hook1): the orchestrator pastes the state of the
 *  candidate chosen on the board of six (docs/L08-actes.md · « Les candidates »). The loop cuts back to it. */
export const FIRST = { ...AT.oeil, onEye: 1, o2: 1, through: 1, tears: 1, face: 0, mood: 1, fx: -12, fy: 0, fz: 0, fs: 30 };

/* ───────────────────────────── the poses ───────────────────────────── */

/** The studio for a long seen on a big screen (docs/recette-long-image.md). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  dof 5 on close and medium shots only (...CLOSE), never above 6; never on a wide shot, an exploded view, a document,
 *  the first frame, under a chapter card (...SHARP). air 0, finish 0. Every pose says its lens. */
export const LOOK = { dof: 5, air: 0, finish: 0, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
export const CLOSE = { dof: LOOK.dof };
export const SHARP = { dof: 0 };
const P = { fov: 28, shift: 0, side: 0, roll: 0, drift: 0.3 };
const AX = EYE.cornea.apex[0]; // the cornea's top (x)
const H = (along) => heroAt(along); // the hero mould's base at a station
const [DX, DY, DZ] = H(ST.dose.x);
const [VX, , VZ] = H(ST.vac.x);
const [UX, , UZ] = H(ST.uv.x);
const [MX, , MZ] = H(ST.demold.x);
const [BX, , BZ] = H(ST.bath.x);
const [SX, , SZ] = H(ST.scan.x);
const [KX, , KZ] = H(ST.pack.x);
const SP0 = -((MERKUR.spindles - 1) / 2) * MERKUR.pitch; // the front spindle (x)

/** The poses that frame each place (complete). POSED ON STAND-INS: the sets' journals give better ones — the chief of
 *  production pastes them here before the chapters. */
export const VIEW = {
  /* the six candidates of the first frame (docs/L08-actes.md · « Les candidates ») — state in the same section */
  hook1: { ...P, tx: AX + 2.5, ty: 0.5, tz: 0, d: 36, az: -20, el: -5, fov: 40, side: 0, ...SHARP }, // CHOSEN (chef, board of six + three framings): the eye ≈ 55 % of the width, the lids' almond, the O2 coming in from the left
  hook2: { ...P, tx: AX, ty: 0, tz: 0, d: 2.8, az: 90, el: 3, fov: 64, ...SHARP }, //                   from inside the eye, behind the cornea, looking out through it and the lens at the air
  hook3: { ...P, tx: -24, ty: -4, tz: 4, d: 64, az: -58, el: -10, fov: 40, ...SHARP }, //                 low, your fingertip and the lens coming at the eye
  hook4: { ...P, tx: UX + 1, ty: DY + 5.6, tz: UZ, d: 15, az: 6, el: 5, fov: 36, ...SHARP }, // the lens setting under the UV between the two shells (the thumbnail)
  hook5: { ...P, tx: DX, ty: DY + 24, tz: DZ, d: 50, az: -30, el: -4, fov: 40, ...SHARP }, // dose 0.45: the drop high in frame, the cup below
  hook6: { ...P, tx: SX, ty: DY + 3, tz: SZ, d: 36, az: -18, el: 56, fov: 36, ...SHARP }, //            the lens in dark field: a ring of light, a bubble that shines
  /* OEIL */
  eyeWide: { ...P, tx: -5, ty: 3, tz: -6, d: 260, az: -42, el: 8, ...SHARP },
  eye34: { ...P, tx: AX + 1, ty: 0.5, tz: 0, d: 62, az: -46, el: 9, ...CLOSE },
  cornea: { ...P, tx: AX, ty: 1, tz: 0, d: 30, az: -24, el: 6, ...CLOSE },
  profile: { ...P, tx: AX + 1, ty: 0, tz: 0, d: 40, az: -6, el: 1, ...SHARP }, //  the dome in profile (the match of HAND.c12)
  section: { ...P, tx: -6, ty: 0, tz: 0, d: 72, az: 0, el: 3, ...SHARP }, //         cut 1: the eye in half, square on
  sectionCornea: { ...P, tx: AX + 0.4, ty: 2.5, tz: 0, d: 20, az: 6, el: 2, ...CLOSE }, // cut 1: tears, lens, cornea, the oxygen in them
  fornix: { ...P, tx: -5, ty: 9, tz: 0, d: 34, az: 0, el: 2, ...CLOSE }, // cut 1, fornix 1: the cut lid, the sac lit, the U of the fold
  finger: { ...P, tx: -24, ty: -6, tz: 4, d: 110, az: -52, el: 4, ...SHARP },
  shower: { ...P, tx: -8, ty: 14, tz: -4, d: 240, az: -38, el: 10, ...SHARP },
  colle: { ...P, tx: SEAT.at[0] + 0.6, ty: 2, tz: 0, d: 9, az: 4, el: 2, fov: 32, ...CLOSE }, // cut 1: the amoeba between the lens and the cornea
  /* BANC */
  lens: { ...P, tx: 0, ty: LENS.at[1] + 1.6, tz: 0, d: 40, az: -34, el: 22, ...SHARP }, // decor lentille: dome clear, rim catching, ≈ 40 %
  exploded: { ...P, tx: 0, ty: LENS.at[1] + 2, tz: 0, d: 52, az: -30, el: 14, ...SHARP },
  lensEdge: { ...P, tx: 9.5, ty: LENS.at[1] + 0.3, tz: 5, d: 30, az: -60, el: 12, ...CLOSE }, // explode 1, named 3
  lensBack: { ...P, tx: 0, ty: LENS.at[1] + 1, tz: 0, d: 40, az: -20, el: -16, ...SHARP }, // from below: the hollow of the back (the match of HAND.c12)
  thickness: { ...P, tx: 5, ty: LENS.at[1] + 3.72, tz: 0, d: 18, az: 0, el: 2, ...CLOSE }, // cut 1, named 4: the centre's section beside the paper's edge
  filet: { ...P, tx: 0, ty: FILET.at[1], tz: 0, d: 70, az: -30, el: 12, ...SHARP }, // the block ≈ 50 % of the width
  filetClose: { ...P, tx: 4, ty: FILET.at[1] + 1, tz: 2, d: 42, az: -24, el: 8, ...CLOSE },
  gel: { ...P, tx: 0, ty: GEL.at[1] + 1, tz: 0, d: 40, az: -36, el: 26, ...CLOSE },
  torn: { ...P, tx: TORN.at[0] + 6, ty: 8, tz: 0, d: 56, az: -30, el: 32, ...CLOSE }, // the 1957 mould is lifted 5.6 in lentille.js; close-up of the tear: aim A.lensEdge, d 22
  merkur: { ...P, tx: -10, ty: 130, tz: 30, d: 760, az: -30, el: 14, ...SHARP },
  merkurMould: { ...P, tx: SP0, ty: MERKUR.mouldY + 6, tz: 40, d: 70, az: -26, el: 30, ...CLOSE },
  trio: { ...P, tx: 0, ty: 50, tz: 0, d: 520, az: -18, el: 14, ...SHARP },
  docs: { ...P, tx: 0, ty: DOCS.at[1], tz: 2, d: 75, az: -8, el: 72, ...SHARP },
  /* USINE (the hero's poses are written at its station: with ride 1 and rideAt = that station's x, they follow it) */
  press: { ...P, tx: ST.press.x + 300, ty: 1200, tz: 0, d: 5200, az: -35, el: 10, ...SHARP },
  pressOut: { ...P, tx: LINE.from + 300, ty: LINE.y + 40, tz: 0, d: 1100, az: -30, el: 18, ...SHARP },
  doseWide: { ...P, tx: ST.dose.x, ty: 1150, tz: 0, d: 1700, az: -30, el: 12, ...SHARP },
  dose: { ...P, tx: DX, ty: DY + 42, tz: DZ, d: 190, az: -32, el: 8, ...CLOSE }, // the needle, the drop, the mould (the tip is 68 cm above the mould's base)
  vac: { ...P, tx: VX, ty: DY + 60, tz: VZ, d: 300, az: -30, el: 12, ...CLOSE },
  mouldCut: { ...P, tx: VX, ty: DY + 7, tz: VZ, d: 30, az: 0, el: 3, fov: 32, ...CLOSE }, // cut 1, close 0.6: the liquid spreading
  uvWide: { ...P, tx: ST.uv.x, ty: 1150, tz: 0, d: 3400, az: -28, el: 9, ...SHARP },
  uvHero: { ...P, tx: UX, ty: DY + 6, tz: UZ, d: 24, az: 4, el: 4, fov: 32, ...CLOSE }, // cut 1 (not checked at this frame)
  quartz: { ...P, tx: QUARTZ.x, ty: QUARTZ.y + 8, tz: QUARTZ.z, d: 62, az: 4, el: 6, fov: 32, ...CLOSE }, // cut 1, mask 1: the pair and its mask (close)
  demold: { ...P, tx: MX, ty: DY + 20, tz: MZ, d: 80, az: -32, el: 16, ...CLOSE }, // the ring shows only in section (cut 1) or from below
  bath: { ...P, tx: ST.bath.x - 200, ty: 900, tz: 0, d: 1700, az: -32, el: 18, ...SHARP },
  bathHero: { ...P, tx: BX, ty: DY + 12, tz: BZ, d: 56, az: -30, el: 14, ...CLOSE }, // the two sizes side by side
  scanTop: { ...P, tx: SX, ty: DY + 3, tz: SZ, d: 34, az: -10, el: 68, ...SHARP }, // the ring ≈ 45 %
  scanRig: { ...P, tx: ST.scan.x - 100, ty: 1080, tz: 0, d: 1100, az: -36, el: 12, ...SHARP },
  pack: { ...P, tx: KX, ty: DY + 6, tz: KZ, d: 75, az: -32, el: 22, ...CLOSE }, // the blister (close)
  autoclave: { ...P, tx: ST.autoclave.x - 300, ty: 800, tz: 0, d: 4200, az: -40, el: 10, ...SHARP },
  lineWide: { ...P, tx: 9000, ty: 1000, tz: 0, d: 14000, az: -24, el: 11, ...SHARP }, // the whole line (cadence)
  quartzRig: { ...P, tx: QUARTZ.x, ty: QUARTZ.y + 35, tz: QUARTZ.z, d: 150, az: -30, el: 16, ...CLOSE }, // machines: the quartz station (wider than VIEW.quartz)
  demoldRig: { ...P, tx: MX, ty: DY + 50, tz: MZ, d: 260, az: -32, el: 16, ...CLOSE }, // machines: the demoulding head (wider than VIEW.demold)
  packRig: { ...P, tx: KX, ty: DY + 70, tz: KZ, d: 420, az: -32, el: 18, ...CLOSE }, // machines: the sealer (wider than VIEW.pack)
  merkurFlat: { ...P, tx: 0, ty: 20, tz: 40, d: 820, az: -30, el: 38, ...SHARP }, // merkur 0: the kit laid out
  merkurCut: { ...P, tx: SP0, ty: MERKUR.mouldY + 3, tz: 40, d: 40, az: 0, el: 4, ...CLOSE }, // cut 1: the liquid's curve in section
  reject: { ...P, tx: ST.reject.x + HERO.slot[0] + 4, ty: LINE.y + PALLET.t + 8, tz: HERO.slot[2] + 12, d: 150, az: -100, el: 40, ...CLOSE }, // c5: state scan 0, dark 1 (the cameras up, the cuvette shown)
};
export const POSE0 = { ...VIEW.hook1, drift: 0.3 }; // CHOSEN 25/11 by the chef: hook1 (the eye in profile, the oxygen streaming in), framing B (d 36)

/**
 * The seams between two chapter files: a cut UNDER a chapter card (matched on a shape or a movement: docs/L08-actes.md
 * says which) or a move that goes on in the same place. Both files call `seam(D, name, "out" | "in", …)` with the same
 * arguments; the file that starts gives the COMPLETE state on the cut. POSED ON STAND-INS.
 */
export const HAND = {
  // c1 → c2, under the card « Pourquoi ta lentille doit laisser passer l'air » (« …à travers ? »): from below the lens on the
  // bench, the hollow of its back → the cornea's dome in profile at the same place of the picture (a match on the curve)
  c12: {
    at: "principe-0.9",
    from: [{ ...VIEW.lensBack, d: 56 }, { ...VIEW.lensBack, d: 46 }],
    to: { ...VIEW.profile, d: 44 },
    opt: { before: 1.4, after: 1.4, fade: 0.25, kind: "dip" },
  },
  // c2 → c3, inside « Noël 1961 » (« …et reste transparent. » → « Vers 1957… »): the Prague dish → the 1957 open mould,
  // the same place on the bench, the camera's glide goes on (the item changes on the cut)
  c23: {
    at: "bords-0.5",
    from: [{ ...VIEW.gel, az: -40 }, { ...VIEW.gel, az: -30, d: 48 }],
    to: { ...VIEW.torn, az: -24 },
    opt: { before: 1.2, after: 1.2, fade: 0.15 },
  },
  // c3 → c4, under the card « Étape 2 : une goutte, sous vide » (« C'est là que tout peut rater… »): the pallet of fresh
  // moulds rolls toward the nozzle, the camera rides with it (ride 1) and does not stop
  c34: {
    at: "goutte-0.9",
    from: [{ ...VIEW.doseWide, d: 1900 }, { ...VIEW.doseWide, d: 1500 }],
    to: { ...VIEW.doseWide, d: 1500 },
    opt: { before: 1.6, after: 1.4 },
  },
  // c4 → c5, under the card « Étape 4 » (midroll after « …abonne-toi, on y arrive. »): the hero pallet leaves the UV tunnel
  // (+x) → it arrives under the heater, the same direction, the same speed (a dip under the card)
  c45: {
    at: "demoule-0.9",
    from: [{ ...VIEW.uvHero, d: 160, az: -40 }, { ...VIEW.uvHero, d: 150, az: -36 }],
    to: { ...VIEW.demold, az: -36, ...SHARP },
    opt: { before: 1.4, after: 1.4, fade: 0.25, kind: "dip" },
  },
  // c5 → c6, inside « Étape 5 » (« …plus personne ne l'ouvrira avant toi. » → « Un opercule percé… »): the autoclave's
  // door → the reject bin, the camera keeps pushing in (a cut on the movement)
  c56: {
    at: "perce-0.5",
    from: [{ ...VIEW.autoclave, d: 4600 }, { ...VIEW.autoclave, d: 3800 }],
    to: { ...VIEW.pack, tx: ST.reject.x + HERO.slot[0], tz: HERO.slot[2], d: 104, az: -8, el: 36 },
    opt: { before: 1.2, after: 1.2, fade: 0.15 },
  },
};

/* ───────────────────────────── the world ───────────────────────────── */

const RIDE = [0, 0, 0];
/** The camera's ride (createDirector({ ride })): with S.ride 1 on the line, every shot moves with the hero pallet. */
export const ride = (W) => {
  const on = W.ride > 0.5 && Math.round(W.set) === SET.USINE;
  RIDE[0] = on ? W.along - W.rideAt : 0;
  return RIDE;
};

export function buildWorld(stage) {
  const { scene } = stage;
  stage.grade.gel.set(BRAND.signal);

  /* the three places: one group each, one shown at a time */
  const places = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
  for (const g of places) scene.add(g);

  const bench = makeBench(SIZE);
  places[SET.BANC].add(bench.group);
  const lentille = buildLentille();
  const oeil = buildOeil();
  const machines = buildMachines();
  const dress = buildHabillage();
  places[SET.OEIL].add(oeil.eye.group);
  places[SET.BANC].add(oeil.filet.group, machines.bench.group, lentille.bench);
  places[SET.USINE].add(machines.line.group, lentille.mould, lentille.scan, lentille.pack);
  places[SET.BANC].add(dress.banc); places[SET.USINE].add(dress.usine);

  // the lens travels between the bench and the eye (and your fingertip): world positions, no re-creation
  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const qA = new THREE.Quaternion();
  const qB = new THREE.Quaternion();
  const sc = new THREE.Vector3();
  const lensOn = (S) => {
    const set = Math.round(S.set);
    const item = Math.round(S.item);
    const L = lentille.lens;
    if (set === SET.OEIL) {
      if (L.parent !== places[SET.OEIL]) places[SET.OEIL].add(L);
      oeil.eye.group.updateMatrixWorld(true);
      oeil.A.seat.matrixWorld.decompose(vA, qA, sc);
      oeil.A.fingertip.matrixWorld.decompose(vB, qB, sc);
      const k = S.finger > 0.01 ? S.onEye : 1;
      L.position.copy(vB).lerp(vA, k);
      L.quaternion.copy(qB).slerp(qA, k);
      L.visible = S.onEye > 0.001 || S.finger > 0.01;
    } else if (set === SET.BANC && (item === ITEM.LENS || item === ITEM.GEL || item === ITEM.TORN)) {
      if (L.parent !== places[SET.BANC]) places[SET.BANC].add(L);
      const at = item === ITEM.GEL ? GEL.at : item === ITEM.TORN ? TORN.at : LENS.at;
      L.position.set(at[0], at[1], at[2]);
      L.quaternion.identity();
      L.visible = true;
    } else L.visible = false;
  };

  return {
    places, bench, lentille, oeil, machines,
    /** Every frame (and sixteen times per frame: it depends on S and `time` only — no allocation here). */
    apply(S, time) {
      const px = stage.pixelScale();
      const set = Math.round(S.set);
      const item = Math.round(S.item);
      for (let i = 0; i < places.length; i++) places[i].visible = i === set;
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      setMood(stage, S.mood, S.hot);

      oeil.update(S, time, px);
      machines.update(S, time, px);
      lensOn(S);
      // the hero mould, the cuvette, the blister ride the hero slot on the line (on the bench, TRIO's third station)
      const hx = S.along + HERO.slot[0];
      const hy = LINE.y + PALLET.t;
      const hz = HERO.slot[2];
      if (set === SET.BANC && item === ITEM.TRIO) {
        if (lentille.mould.parent !== places[SET.BANC]) places[SET.BANC].add(lentille.mould);
        lentille.mould.position.set(TRIO.mould[0], TRIO.y, TRIO.mould[2]);
        lentille.mould.visible = true;
      } else {
        if (lentille.mould.parent !== places[SET.USINE]) places[SET.USINE].add(lentille.mould);
        // the quartz pair (« une autre méthode ») stands on its own short line beside the tunnel; the plastic pair on the hero slot
        if (S.quartz > 0.5) lentille.mould.position.set(QUARTZ.x, QUARTZ.y, QUARTZ.z);
        else lentille.mould.position.set(hx, hy, hz);
        lentille.mould.visible = set === SET.USINE;
      }
      lentille.scan.position.set(hx, hy, hz);
      lentille.pack.position.set(hx, hy, hz);
      lentille.bench.visible = set === SET.BANC;
      lentille.update(S, time, px);
      dress.update(S, time, px);

      const d = stage.cam.d;
      if (set === SET.BANC) {
        bench.group.scale.setScalar(BENCH.k[item] ?? 1);
        bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
        scene.fog.density = 0.28 / Math.max(SIZE * (BENCH.k[item] ?? 1) * 1.3, d);
      } else if (set === SET.OEIL) {
        scene.fog.density = oeil.eye.fog ? oeil.eye.fog(d) : 0.2 / Math.max(60, d);
      } else {
        scene.fog.density = machines.line.fog(d);
      }
    },
  };
}

/* ───────────────────────────── shared by the chapters ───────────────────────────── */

/** Beats whose marked words stay OFF the picture (main.js hands it to commit): the chute has its own title (retitle). */
export const KEYWORDS_SKIP = ["chute"];
/** The chapter cards come in this long before their chapter's first word (long.js · chaptersOf). */
export const CARD_LEAD = 0.9;
/** The seams, by file: c1 ends on HAND.c12 … c6 starts on HAND.c56. */
export const SEAMS = { c1: [null, "c12"], c2: ["c12", "c23"], c3: ["c23", "c34"], c4: ["c34", "c45"], c5: ["c45", "c56"], c6: ["c56", null] };
/** The time a chapter FILE owns (`span(D, "c3")`): from the seam it starts on to the seam it ends on (c1 from 0, c6 to the end). */
export const span = (D, file) => {
  const [a, b] = SEAMS[file];
  return [a ? D.at(HAND[a].at) : 0, b ? D.at(HAND[b].at) : D.END];
};
/** When a chapter's card comes in, inside a file: its first beat's first word − CARD_LEAD (`cardAt(D, "goutte")`). */
export const cardAt = (D, beat) => D.at(beat) - CARD_LEAD;
/** A cut lands ON a frame (30 fps): a `mix` fade that starts between two frames keeps an older frame — the picture jumps back. */
export const onFrame = (t) => Math.round(t * 30) / 30;
/**
 * Lays a file's half of a seam: `seam(D, "c12", "out")` at the end of c1; at the start of c2,
 * `seam(D, "c12", "in", { set: SET.OEIL, state: { ...AT.oeil, … } })` — the file that starts gives the COMPLETE state
 * on the cut (it depends on no other file). Returns the pose the camera reaches after the seam.
 */
export const seam = (D, name, only, extra = {}) => {
  const h = HAND[name];
  return D.match(onFrame(D.at(h.at)), h.from, h.to, { ...h.opt, ...extra, only });
};
