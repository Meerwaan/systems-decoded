// HORS-SÉRIE 08 — Lentille de contact (la promo verticale du L08, la lentille de contact) : the world.
//
// THERE IS NO NEW SET HERE. The world IS the L08's (episodes/L08-lentille-de-contact/src/world.js: OEIL — your eye like an
// X-ray, the lens on it, the oxygen; BANC — the lens on its pool of light, the paper; USINE — the line like an X-ray: the
// nozzle and the drop, the two shells, the vacuum bell, the UV tunnel, the camera in dark field, the air jet), built as it
// is with its dressing (habillage.js): its world.js imports no 16:9 code (only its main.js does, through kit/lib/landscape.js
// — never imported here, nor its chapter files c*.js: their poses are READ there and re-framed here).
// The frame: 1080 × 1920, the kit's zones — subject 440–1160 (`shift` ≈ +150 lifts it) · the top slot 436–790 is #fig's,
// #duel's and #film's · nothing that matters under y 1600, nor right of x 905 between y 880 and 1760.
// The L08's poses (16:9) become: `side` 0, `shift` for the height, and a frame three times narrower (a close-up of the long
// often has to step BACK here to keep its object whole; a wide shot steps in).
//
// LA RÈGLE (docs/recette-promo.md): the drop and the bubble are paid (bulle → vide: the second shell comes down under vacuum,
// « sans une bulle »); the test is played whole (the camera, the ring, the bubble that shines, the chipped edge, « Rejetée »,
// the lens blown off). NEVER here: why the oxygen stops the gel (`block`, the net `FILET`, the nitrogen said), the water
// of the C (`rain`, `amoeba`, the shower), the answer « chaque lentille a d'abord été regardée par un autre », Wichterle.
//
// THE HEADER: the place or the step of the line (« Ton œil », « Étape 02 / 05 · La goutte »…: S.step, main.js) and the
// OXYGEN where the long sources it (oxyOn: 100 % the bare eye in the open air, « < 1 % » under the vacuum bell) — then, on
// `youtube`, the long's length and where the answer is (S.yt).
import { buildWorld as buildL08, FIRST as L08_FIRST, AT, SET, ITEM, KIND, SIZE, FAR, LOOK, CLOSE, SHARP, ride, heroAt } from "../../L08-lentille-de-contact/src/world.js";
import { EYE, LENS, ST, HERO, LINE, PALLET } from "../../L08-lentille-de-contact/src/plan.js";

export { AT, SET, ITEM, KIND, SIZE, FAR, LOOK, CLOSE, SHARP, ride, heroAt, ST, HERO, LINE, PALLET, LENS };

/** The long's length (its voice, 590 s), on #film and in the header at the end. */
export const L08_LENGTH = 590; // 9 min 50

/** A portrait pose: nothing inherited across a cut. */
export const P = { fov: 34, shift: 150, side: 0, roll: 0, drift: 0.3 };
export const AX = EYE.cornea.apex[0]; // the cornea's top (x)
export const [DX, DY, DZ] = heroAt(ST.dose.x); // the hero mould's base at the nozzle (y 930)
export const [VX, , VZ] = heroAt(ST.vac.x); //    …under the vacuum bell
export const [UX, , UZ] = heroAt(ST.uv.x); //     …in the UV tunnel
export const [SX, , SZ] = heroAt(ST.scan.x); //   …under the inspection camera
export const [RX, , RZ] = heroAt(ST.reject.x); // …at the air jet
/** Where the lights stand around (the shadows' box). */
export const LB = (x, y, z, s) => ({ fx: x, fy: y, fz: z, fs: s });

/** The header's places (S.step → main.js). */
export const STEP = { EYE: 0, LENS: 1, MOULDS: 2, DROP: 3, LIGHT: 4, CONTROL: 5, FILM: 6 };

/* ───────────────────────────── the first frame ───────────────────────────── */
// CHOSEN 26/11 on a board of four (docs/recette-promo-image.md § 2; .cache/planches/HS08/candidates.jpg): h1, your eye in
// profile with the lens on it and the oxygen streaming in (the L08's image 0) — 41 % lit, the almond of the lids and the
// dome read at 270 px, the subject moves from frame 1 (the oxygen). h3 (the finger) hid the lens; h4 (the miniature: the
// lens setting in its shells) read as a bowl and a green line in a vertical frame; h5 (the drop) was 3 % lit. Framing C of
// four (h1-cadres.jpg): lower and more three-quarters than the long's, the cornea's face and the oxygen going in.
export const POSE0 = { ...P, tx: -9.5, ty: 0.6, tz: 0, d: 58, az: -32, el: -9, fov: 40, shift: 150, drift: 0.3, ...SHARP };

export const FIRST = {
  ...L08_FIRST, // the eye in profile, the lens on it, the oxygen streaming in from the left and crossing it, the rim signal
  oxyOn: 0, oxy: 100, oxyBad: 0, tempOn: 0, etape: 0, ctrl: 0,
  step: STEP.EYE,
  yt: 0, //        1 on `youtube`: the header says where the answer is (« Réponse · Sur YouTube »). main.js reads it
};

/** The portrait poses (re-framed from the L08's VIEW and chapters). */
export const VIEW = {
  /* the four candidates of the first frame */
  hook1: POSE0, //                                                                                         the eye in profile, the oxygen coming in (the L08's image 0)
  hook3: { ...P, tx: -22, ty: -3, tz: 4, d: 82, az: -58, el: -10, fov: 40, ...SHARP }, //                    low, your fingertip and the lens coming at the eye
  hook4: { ...P, tx: UX + 1, ty: DY + 5.6, tz: UZ, d: 30, az: 6, el: 5, fov: 36, ...SHARP }, //              the miniature: the lens setting under the UV between its two shells
  hook5: { ...P, tx: DX, ty: DY + 26, tz: DZ, d: 96, az: -30, el: -4, fov: 40, ...SHARP }, //                 the drop in the air, the cup below
  /* ── act 1 ── */
  cornea: { ...P, tx: AX, ty: 1, tz: 0, d: 40, az: -48, el: 8, fov: 34, ...CLOSE }, //                         the bare cornea three-quarters (onEye 0): the oxygen dives into the tears
  lensFace: { ...P, tx: -13, ty: 0.5, tz: 0, d: 46, az: -84, el: 6, fov: 34, ...CLOSE }, //                     the lens on the cornea seen from the front: its disc, its rim, the iris behind
  fingerTop: { ...P, tx: -20, ty: -3, tz: 2, d: 64, az: -30, el: 22, fov: 36, ...CLOSE }, //                   from above: your fingertip, the lens on it, your eye beyond
  fingerLow: { ...P, tx: -19, ty: -3, tz: 2, d: 76, az: -28, el: -12, fov: 36, ...CLOSE }, //                  low three-quarters: the lens goes from the pad onto the eye
  section: { ...P, tx: AX + 0.4, ty: 2.5, tz: 0, d: 30, az: 8, el: 3, fov: 34, ...CLOSE }, //                  cut 1: tears, lens, cornea in layers
  thickness: { ...P, tx: 5, ty: LENS.at[1] + 3.7, tz: 0, d: 42, az: -14, el: 8, fov: 30, ...CLOSE }, //         BANC cut 1, named 4: the lens's centre beside the paper's edge
  lens: { ...P, tx: 0, ty: LENS.at[1] + 1.6, tz: 0, d: 56, az: -34, el: 22, fov: 34, ...SHARP }, //            BANC: the lens alone on its pool
  /* ── act 2 ── */
  exploded: { ...P, tx: 0, ty: LENS.at[1] + 2, tz: 0, d: 84, az: -30, el: 16, fov: 34, ...SHARP }, //            the front face up, the ring, the back face down: whole
  shells: { ...P, tx: VX, ty: DY + 12, tz: VZ, d: 96, az: -10, el: 6, fov: 34, ...CLOSE }, //                  cut 1, close 0.5, dose 0: the two shells, BC hanging over FC
  drop: { ...P, tx: DX, ty: DY + 4, tz: DZ, d: 62, az: -30, el: 30, fov: 34, ...CLOSE }, //                      from above: the cup, the drop falling into it
  mouldCut: { ...P, tx: VX, ty: DY + 7, tz: VZ, d: 64, az: -6, el: 18, fov: 32, ...CLOSE }, //                 cut 1, from a little above: the liquid between the shells
  gap: { ...P, tx: VX + 1.6, ty: DY + 5.2, tz: VZ, d: 22, az: -12, el: 6, fov: 32, ...CLOSE }, //               the gap between the shells: the bubble
  vac: { ...P, tx: VX, ty: DY + 40, tz: VZ, d: 330, az: -30, el: 12, fov: 34, ...CLOSE }, //                    the bell coming down over the pallet
  tunnel: { ...P, tx: ST.uv.x - 1600, ty: 1050, tz: 0, d: 2600, az: -70, el: 9, fov: 36, ...SHARP }, //       the UV tunnel along its axis, the pallets going in
  uvHero: { ...P, tx: UX + 1, ty: DY + 5.6, tz: UZ, d: 30, az: 6, el: 5, fov: 36, ...CLOSE }, //               = hook4 (the miniature)
  /* ── act 3: the test ── */
  scanRig: { ...P, tx: ST.scan.x - 300, ty: 1060, tz: 0, d: 1500, az: -36, el: 12, fov: 34, ...SHARP }, //    the inspection station, the cameras
  objective: { ...P, tx: SX, ty: DY + 72, tz: SZ, d: 120, az: -26, el: -30, fov: 34, ...CLOSE }, //          the camera's objective from below: « un œil qui ne pardonne rien »
  low: { ...P, tx: SX, ty: DY + 6, tz: SZ, d: 96, az: -20, el: 6, fov: 34, ...CLOSE }, //                         the cuvette from the side, under the raking light
  scanTop: { ...P, tx: SX, ty: DY + 3, tz: SZ, d: 48, az: -10, el: 68, fov: 34, ...SHARP }, //                the lens in dark field: the ring of light
  jet: { ...P, tx: RX + 4, ty: DY + 8, tz: RZ + 12, d: 190, az: -100, el: 40, fov: 34, ...CLOSE }, //          the chipped lens under the air jet
  flight: { ...P, tx: RX + 10, ty: DY - 50, tz: 250, d: 1100, az: -165, el: 16, fov: 34, ...SHARP }, //     wide from behind the jet: the lens's flight to the bin
  /* ── fin ── */
  finger: { ...P, tx: -26, ty: -5, tz: 4, d: 120, az: -52, el: 4, fov: 34, ...SHARP }, //                     your finger, the lens on it, near the eye
  thumb: { ...P, tx: UX + 1, ty: DY + 6, tz: UZ, d: 36, az: 6, el: 5, fov: 36, shift: 40, ...SHARP }, //      the miniature, lower (the #film carton above)
};

/** The world: the L08's, as it is. apply(S, time) reads the L08's numbers; `step` and `yt` are read by main.js only. */
export function buildWorld(stage) {
  return buildL08(stage);
}
