// CR05 — acte2c.js · 02 LE DÉFAUT — defaut → t7 (toverdict 88,70 → toissue 107,84). docs/CR05-actes.md « acte2c.js » and
// docs/CR05-actes-maj.md (each document alone; never orbit 0 → 1 in under 3 s in VIEW.tour: the loop is seen from above).
//   A  toverdict → Mais      cut (the RAT under the belly → the procedure's page on the deck's floor): 02 LE DÉFAUT; ON
//                            « prévenait » its note rings red, circled; « Note · fuite possible ? », then « → Procédure fuite ».
//   B  Mais → Et#2           the same move closes on the page (« mémoire »: punch), then a cut (same floor, same drift) to the
//                            bulletin beside it, which the red band crosses ON « montage »; the warm pool is on it.
//   C  Et#2 → tot7           cut (the booklet about the tubes → the fuel system they feed): the plane from above and behind-left in
//                            the night, the crossfeed open and red, circled; ON « filait » the left wing's fuel (green) runs down,
//                            through the valve, out of the crack aft of the right nacelle (« Fuite »).
//   D  tot7 → t7:tu          cut: 06:38, behind and above the plane, banked: the amber glide line plunges steeply to the island far
//                            below — « Lajes », « Trop haut ».
//   E  t7:tu → quarante      cut (a chase from behind, the world's heading held): the plane ≈ 60 % swings into its turn over the
//                            island, the flown arc of the loop bright on the sea under it; orbit 0 → 0.3.
//   F  quarante → t7:Roues   cut: 06:45, at runway height, front-left: the plane comes down over the threshold, the lights run under
//                            it, « ≈ 200 nœuds »; it touches just before « rebondis » and bounces ON the word (seen whole, no cut).
//   G  t7:Roues → toissue    cut: the left main gear, close: locked, sliding; smoke ON « bloquées »; ON « lâchent » the tyres
//                            flatten, red. Punch.
// Hands over at toissue (acte3 cuts to VIEW.arret): every label is out by 107,84.
import { feutre } from "@kit/reconstitution.js";
import { FIRST, VIEW, STAGED, SET, lit, around, AT, FUEL, CULPRIT } from "./world.js";

/** What every cut of this act says (nothing inherited): the night's end — engines out, the crossfeed open, nothing red. */
const CLEAN = {
  alt: 10500, ahead: 1, pitch: 0, bank: 0, orbit: 0, dawn: 0,
  engL: 0, engR: 0, fuelL: 0, fuelR: 0, xfeed: 1, pumpsR: 0, wingcut: 0, bodycut: 0,
  cowl: 0, rub: 0, crack: 1, leak: 0, gear: 0, tires: 0, rat: 0, cabin: 1, look: 0,
  glide: 0, route: 0, runway: 0, trucks: 0, slides: 0,
  ecam: 1, fob: 0, adv: 0, caution: 0, bulletin: 0, cross: 0, page: 0,
  culprit: 0, fault: 0, ok: 0, depuis: 0, jauge: 0, jmode: 0, moteur: 0, fuite: 0, ecart: 0,
};
/** 06:38 → 06:45: both engines out, the tanks empty, the gear and the RAT down (green: it keeps the controls), the runway lit. */
const FINAL = { ...STAGED.nuit, gear: 1, rat: 1, ok: 1, runway: 1, dawn: 0.15 };
/** The left main gear (plan.js GEAR.main: x 80, z 530), where the light stands for the tyres. */
const GEAR_AT = [150, -500, 530];

export default function acte2c({ D, world, co }) {
  const { st, cut, shot, path, punch, chip, jolt } = D;
  const t = D.times({
    toverdict: "toverdict", prevenait: "defaut:prévenait", fuite1: "defaut:fuite", procedure2: "defaut:procédure#2",
    mais: "defaut:Mais", memoire: "verdict", montage: "defaut:montage", et2: "defaut:Et#2", aile: "defaut:aile",
    filait: "defaut:filait", fuite3: "defaut:fuite#3",
    tot7: "tot7", trop: "t7:Trop", tu: "t7:tu", quarante: "quarante", arrives: "touches",
    noeuds: "t7:200", rebondis: "t7:rebondis", roues: "t7:Roues", bloquees: "t7:bloquées", pneus: "t7:pneus", lachent: "lachent",
    toissue: "toissue",
  });
  const { avion, piste, cockpit } = world;
  /** A label: a leader from a point of the scene to a title (one or two words), shown `at` → `until`. */
  const tag = (title, anchor, at, until, { x = 90, y = 600, align = "start", tone, sub } = {}) =>
    co.add({ title, sub, anchor, x, y, align, tone }).show(D.tl, at).hide(D.tl, until);

  /* ───────────── A · « Et ta procédure ? Sa liste prévenait : fuite possible, prends plutôt la procédure fuite. » ───────────── */
  // each sheet ≈ 70 % of the width, pushed down: the zone haute above it is the dark floor, where the labels read
  const PG = { ...VIEW.page, d: VIEW.page.d * 1.3, shift: -100 };
  const BU = { ...VIEW.bulletin, d: VIEW.bulletin.d * 1.25, shift: -100 };
  const PG0 = { ...PG, az: PG.az - 8, el: PG.el - 2, d: PG.d * 1.08 };
  cut(t.toverdict, SET.POSTE, PG0, {
    ...FIRST, ...CLEAN, ...STAGED.docs, ...lit(AT.page, 32), page: 1, bulletin: 1, cross: 0, culprit: CULPRIT.note, fault: 0,
  });
  st(t.prevenait, 0.22, { fault: 1 }, "power2.out"); // ON « prévenait » the note's frame rings red
  feutre(D, { id: "f2c-note", anchor: cockpit.A.note, w: 640, h: 300, from: t.prevenait + 0.02, to: t.mais - 0.05, seed: 7 });
  tag("Note", cockpit.A.note, t.fuite1 - 0.04, t.procedure2 - 0.3, { tone: "danger", sub: "fuite possible ?" });
  tag("→ Procédure fuite", cockpit.A.page, t.procedure2 - 0.06, t.mais - 0.05);

  /* ───────────── B · « Mais tu l'as faite de mémoire, comme au montage. » — the page, then the bulletin beside it ───────────── */
  // board p3: a slide from one sheet to the other put « mémoire » on the empty floor between them, the page under the header — the
  // punch lands on the page (its red note), then a cut to the booklet that keeps the same drift (down the floor, same pace)
  // Retouche 22/11: the bulletin held ≈ 1 s — the cut now goes a few frames before « mémoire » (« de mémoire, comme au montage »:
  // both were done without the document), the bulletin holds ≈ 1,5 s, and the punch moves to « montage » with the red band
  const CUT_B = t.memoire - 0.16;
  path([
    [t.toverdict, PG0],
    [t.prevenait, { az: PG.az - 2, el: PG.el, d: PG.d }],
    [t.procedure2, { az: PG.az + 5, el: PG.el + 1, d: PG.d * 0.94 }],
    [CUT_B - 0.02, { tz: PG.tz + 2, az: PG.az + 9, el: PG.el + 1, d: PG.d * 0.88 }],
  ]);
  punch(t.montage, 0.06, { hold: 0.06, down: 0.14 }); // ON « montage », with the band; let go well before the cut to C
  const BU0 = { ...BU, tz: BU.tz - 3, az: BU.az + 4 };
  cut(CUT_B, null, BU0, { ...lit(AT.bulletin, 32), culprit: CULPRIT.bulletin, fault: 0 });
  path([
    [CUT_B, BU0],
    [t.montage, { tz: BU.tz - 1, az: BU.az }],
    [t.et2 - 0.16, { tz: BU.tz + 2, az: BU.az - 6, el: BU.el + 2, d: BU.d * 0.93 }],
  ]);
  st(t.montage, 0.45, { cross: 1 }, "power1.inOut"); //    ON « montage » the red band crosses it
  st(t.montage, 0.22, { fault: 1 }, "power2.out");
  tag("Bulletin", cockpit.A.bulletin, t.memoire + 0.08, t.et2 - 0.38, { sub: "pas ouvert" });

  /* ───────────── C · « Et ton aile gauche filait… dans la fuite. » ───────────── */
  // behind-left and above: the left wing on the left, the valve in the middle, the right nacelle and its red trail on the right —
  // the frame reads the way the fuel runs
  const FU = around([-200, -200, -300], 9000, 40, 55, { fov: 34 });
  const FU0 = { ...FU, az: FU.az - 6, el: FU.el - 3, d: FU.d * 1.06 };
  cut(t.et2 - 0.14, SET.CIEL, FU0, {
    ...FIRST, ...CLEAN, ...STAGED.nuit, alt: 11000, engL: 1, engR: 1, fuelL: FUEL.xfeed[0], fuelR: FUEL.xfeed[1], xfeed: 1, pumpsR: 0,
    wingcut: 1, bodycut: 1, leak: 1, culprit: CULPRIT.xfeed, fault: 1, ok: 1,
  });
  st(t.et2 - 0.14, t.tot7 - t.et2 + 0.14, { ahead: 0.99 }, "none"); // it flies: the sea slides
  // ON « filait » the left wing runs down (05:36 → 06:13: the right engine fed by the left wing into the leak, FUEL.xfeed → flameR)
  st(t.filait, t.tot7 - 0.2 - t.filait, { fuelL: 1.2 }, "power1.inOut");
  path([
    [t.et2 - 0.14, FU0],
    [t.filait, { az: FU.az, el: FU.el, d: FU.d }],
    [t.tot7 - 0.02, { az: FU.az + 7, el: FU.el + 3, d: FU.d * 0.93 }],
  ]);
  // Retouche 22/11: from above the fuel's drop (a few cm in a wing) never reads, even from lower — the label says it in tonnes
  // (05:36 → 05:54, ≈ 18,9 t/h drawn from the left tank, p. 57: ≈ 5 t in 18 min, docs/faits/CR05-air-transat.md « [O, calcul] »)
  tag("Aile gauche", avion.A.tankL, t.aile - 0.04, t.filait - 0.04);
  tag("≈ 5 t", avion.A.tankL, t.filait + 0.02, t.fuite3 - 0.12, { tone: "danger", sub: "en 18 min" });
  feutre(D, { id: "f2c-xfeed", anchor: avion.A.xfeed, w: 240, h: 170, from: t.filait + 0.02, to: t.tot7 - 0.15, seed: 8 });
  tag("Fuite", avion.A.jet, t.fuite3 - 0.06, t.tot7 - 0.3, { x: 990, align: "end", tone: "danger" });

  /* ───────────── D · « 6 h 38. Trop haut : » — behind and above, banked: the glide line plunges to the island ───────────── */
  const TO = around([-3000, -4000, 0], 22000, 66, 34, { fov: 40, shift: 150 });
  const TO0 = { ...TO, az: TO.az + 6, el: TO.el + 2, d: TO.d * 1.04 };
  const AHEAD = 0.2; // the 360° is flown short of the island (≈ 8 miles out: sources)
  cut(t.tot7, SET.CIEL, TO0, { ...FIRST, ...CLEAN, ...FINAL, ...lit(AT.plane, 3200), alt: 3960, ahead: AHEAD, bank: 25, glide: 1 });
  st(t.tot7, t.tu - 0.07 - t.tot7, { ahead: AHEAD - 0.002, alt: 3900 }, "none");
  path([
    [t.tot7, TO0],
    [t.trop, { az: TO.az, el: TO.el, d: TO.d }],
    [t.tu - 0.08, { az: TO.az - 6, el: TO.el - 1, d: TO.d * 0.96 }],
  ]);
  tag("Lajes", piste.A.threshold, t.tot7 + 0.24, t.tu - 0.3, { y: 1130 });
  tag("Trop haut", avion.A.tail, t.trop - 0.24, t.tu - 0.3, { x: 990, align: "end" });

  /* ───────────── E · « tu fais un tour complet avant la piste. » — the loop from straight above, the world held still ───────────── */
  // Retouche 22/11: from straight above the plane was ≈ 15 % of the width (the CR03's fault). Now a chase from behind and above:
  // the camera follows the plane (its aim on the plane's vertical) but keeps the WORLD's heading (az = AZ0 − 360·orbit, the same
  // linear ease), so the sea and the island never turn — they slide — and the plane, ≈ 60 %, swings into its left turn over the
  // island; the flown arc of the loop draws bright on the sea under it, the rest of the circle faint. orbit 0 → 0.3 only (the plane
  // yaws ≈ 62°/s): a full turn in 1,7 s would spin it like a toy; the faint circle says « complet », the cut to 06:45 closes it.
  const E0 = t.tu - 0.07, E1 = t.quarante - 0.06;
  const AZ0 = 110, LOOPED = 0.3; // behind and a little right: the island ahead, just left of the plane, slides out to the right
  const LP = around([0, -4000, 0], 26000, AZ0, 46, { fov: 42, shift: 70, drift: 0 }); // under the header, the arc above the captions
  cut(E0, SET.CIEL, LP, { glide: 0, ahead: AHEAD - 0.002 });
  st(E0, E1 - E0, { orbit: LOOPED, alt: 3500 }, "none");
  shot(E0, E1 - E0, { az: AZ0 - 360 * LOOPED, d: LP.d * 0.94 }, "none"); // the world's heading held, a slow push

  /* ───────────── F · « 6 h 45. Tu arrives sur la piste à environ 200 nœuds. Tu rebondis. » ───────────── */
  const SE = VIEW.seuil;
  const SE0 = { ...SE, az: SE.az - 6, el: SE.el + 1, d: SE.d * 1.06 };
  const TOUCH = t.rebondis - 0.24; // it touches in the breath after « nœuds » (its thump goes there), and bounces ON « rebondis »
  cut(t.quarante, SET.CIEL, SE0, { ...FIRST, ...CLEAN, ...FINAL, ...lit(AT.plane, 3200), alt: 150, ahead: 0.05, pitch: 2 });
  st(t.quarante, t.roues - 0.12 - t.quarante, { ahead: -0.05 }, "none"); // the lights run under it
  st(t.quarante, TOUCH - t.quarante, { alt: 0, pitch: 4 }, "sine.inOut"); // over the threshold, down to the runway
  st(t.rebondis, 0.3, { alt: 80, pitch: 6 }, "power2.out"); //  ON « rebondis » it bounces…
  st(t.rebondis + 0.3, 0.34, { alt: 0, pitch: 2 }, "power2.in"); // …and comes down again
  jolt(TOUCH, 0.5); // the camera takes the hard touch (no second knock: it would run over the cut to the gear)
  path([
    [t.quarante, SE0],
    [t.arrives, { az: SE.az, el: SE.el, d: SE.d }],
    [t.noeuds, { az: SE.az + 6, el: SE.el, d: SE.d * 0.96 }],
    [t.rebondis, { az: SE.az + 11, el: SE.el + 1, d: SE.d * 0.94 }],
    [t.roues - 0.14, { az: SE.az + 15, el: SE.el + 1, d: SE.d * 0.92 }],
  ]);
  tag("Lajes", piste.A.threshold, t.arrives - 0.2, t.noeuds - 0.36, { y: 1130 });
  chip("chip-vitesse", null, 96, 470, t.noeuds - 0.1, t.rebondis - 0.1);

  /* ───────────── G · « Roues bloquées, tes pneus lâchent. » ───────────── */
  // a little from above (el 14), pushed down (retouche 22/11: the struts climbed behind the header): the wing and the struts under
  // y 410, the four tyres in the middle of the frame
  const PN = around(GEAR_AT, 1900, -15, 14, { fov: 30, shift: -170 });
  const PN0 = { ...PN, az: PN.az - 7, d: PN.d * 1.06 };
  cut(t.roues - 0.12, SET.CIEL, PN0, { ...FIRST, ...CLEAN, ...FINAL, ...lit(GEAR_AT, 700), alt: 0, ahead: -0.05, pitch: 1 });
  st(t.roues - 0.12, t.toissue - t.roues + 0.12, { ahead: -0.1 }, "none"); // locked, they slide
  st(t.bloquees, 0.4, { tires: 0.12 }, "power2.out"); // ON « bloquées » they smoke…
  st(t.lachent, 0.25, { tires: 1 }, "power3.out"); //   …ON « lâchent » they flatten, red
  punch(t.lachent, 0.06, { hold: 0.1, down: 0.3 });
  path([
    [t.roues - 0.12, PN0],
    [t.bloquees, { az: PN.az - 2, el: PN.el, d: PN.d }],
    [t.lachent, { az: PN.az + 4, el: PN.el + 1, d: PN.d * 0.95 }],
    [t.toissue - 0.02, { az: PN.az + 8, el: PN.el + 1, d: PN.d * 0.93 }],
  ]);
  tag("Roues bloquées", avion.A.gearL, t.roues + 0.02, t.pneus - 0.1);
  tag("Pneus", avion.A.gearL, t.lachent - 0.2, t.toissue - 0.26, { tone: "danger" });
}
