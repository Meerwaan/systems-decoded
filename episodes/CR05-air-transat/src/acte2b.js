// CR05 — acte2b.js · t4 → t6 (tot4 59,90 → toverdict 88,70). docs/CR05-actes.md « acte2b.js » and docs/CR05-actes-maj.md.
//   A  tot4 → t4:crossfeed  cut (the fuel page → we look UP): 05:36, the overhead fuel panel from below, « Crossfeed », « Pompes
//                           droites »; ON « ouvres » the button lights « ON », the right pumps « OFF ».
//   B  t4:crossfeed → tot5  cut (the button → the valve it drives, in the plane, in the night): the valve turns open (63,7 → 64,3);
//                           ONE climb to the plane from above: the dashes run from the left wing through the valve to the right
//                           engine (« boit »), « Moteur droit », « Aile gauche »; they leave by the crack, the red trail; ON « fuite »
//                           the valve and its line turn red, circled.
//   C  tot5 → t5:Ces        cut (the plane from above → from behind, a little above): 05:45, the Lisbon line straight ahead to the
//                           horizon, « trop loin »; ON « détournes » the plane banks right and the line bends to the Azores.
//   D  t5:Ces → t5:On       cut (the route → the figures): the fuel page, the FOB rolling down; « Carburant à bord », « panne
//                           d'affichage ? ».
//   E  t5:On → tozero       cut (the deck → outside, the right side): a row of windows, the lit one, a silhouette leans to it
//                           (« regarde »); cut ON « ailes » to what it looks at: the dark wing — « rien » — and behind the right
//                           nacelle the red trail that nobody sees from the cabin (a pull-back between the two grazed the wing).
//   F  tozero → t6:Puis     cut (the trail → the engine it comes from): 06:13, the right nacelle from the front; ON « s'éteint » its
//                           glow dies; pull-back to the whole plane, one engine dark, the left one still lit; 06:23, « Mayday ».
//   G  t6:Puis → t6:Sous    cut (the right engine → the left one) EXACTLY on the first image: 06:26; ON « s'éteint » its glow dies,
//                           the empty tank goes red as it was at the first frame.
//   H  t6:Sous → toverdict  cut under the belly: the RAT's door opens ON « Sous », the arm swings down ON « l'éolienne », the
//                           propeller turns, green: « Éolienne de secours · garde tes commandes ».
// Hands over at toverdict (acte2c cuts to the procedure page).
import { feutre } from "@kit/reconstitution.js";
import { FIRST, VIEW, POSE0, STAGED, SET, lit, around, AT, FUEL, CULPRIT } from "./world.js";

/** Every number a cut of this act states (nothing inherited): the plane in cruise, the crossfeed open, the leak running, nothing red. */
const CRUISE = {
  alt: 11800, ahead: 1, pitch: 0, bank: 0, orbit: 0, dawn: 0,
  engL: 1, engR: 1, fuelL: FUEL.xfeed[0], fuelR: FUEL.xfeed[1], xfeed: 1, pumpsR: 0, wingcut: 0, bodycut: 0,
  cowl: 0, rub: 0, crack: 1, leak: 1, gear: 0, tires: 0, rat: 0, cabin: 1, look: 0,
  glide: 0, route: 0, runway: 0, trucks: 0, slides: 0,
  ecam: 1, fob: 0, adv: 0, caution: 0, bulletin: 0, cross: 0, page: 0,
  culprit: 0, fault: 0, ok: 0, depuis: 0, jauge: 0, jmode: 0, moteur: 0, fuite: 0, ecart: 0,
};

export default function acte2b({ D, world, co }) {
  const { st, cut, path, punch, chip } = D;
  const t = D.times({
    tot4: "tot4", tu: "t4:Tu", procedure: "t4:procédure", ouvres: "ouvres", crossfeed: "t4:crossfeed", et: "t4:et",
    moteur: "t4:moteur", boit: "t4:boit", gauche: "t4:gauche", tu3: "t4:Tu#3", relier: "t4:relier", ailes: "t4:ailes", fuite: "t4:fuite",
    tot5: "tot5", lisbonne: "t5:Lisbonne", loin: "t5:loin", detournes: "t5:détournes", acores: "t5:Açores", ces: "t5:Ces",
    chiffres: "t5:chiffres", panne: "t5:panne", on: "t5:On", regarde: "t5:regarde", ailes5: "t5:ailes", rien: "t5:rien", nuit: "t5:nuit",
    tozero: "tozero", moteur6: "t6:moteur", eteint: "t6:s'éteint", dix: "t6:10", tard: "t6:tard", mayday: "mayday", maydayW: "t6:Mayday",
    puis: "t6:Puis", trigger: "trigger", sous: "t6:Sous", eolienne: "eolienne", garde: "t6:garde", toverdict: "toverdict",
  });
  const { avion, piste, cockpit } = world;
  /** A label: a leader from a point of the scene to a title (one or two words), shown `at` → `until`. */
  const tag = (title, anchor, at, until, { x = 90, y = 1130, align = "start", tone, sub } = {}) =>
    co.add({ title, sub, anchor, x, y, align, tone }).show(D.tl, at).hide(D.tl, until);
  const flies = (from, to, by = 0.0012) => st(from, to - from, { ahead: 1 - by * (to - from) }, "none"); // the sea slides by

  /* ───────────── A · 05:36 — « Tu appliques la procédure déséquilibre : tu ouvres le crossfeed, » ───────────── */
  // we look up from the fuel page to the overhead: the FUEL panel from below, the WING X FEED button and the right pumps
  const PLAF = VIEW.plafond;
  const PLAF0 = { ...PLAF, az: PLAF.az - 6, el: PLAF.el + 8, d: PLAF.d * 1.14 };
  cut(t.tot4, SET.POSTE, PLAF0, {
    ...FIRST, ...CRUISE, ...STAGED.poste, ...lit(AT.overhead, 30), fob: 11.0, xfeed: 0, pumpsR: 1, leak: 1, adv: 1,
  });
  path([
    [t.tot4, PLAF0],
    [t.tu, { az: PLAF.az, el: PLAF.el, d: PLAF.d }],
    [t.ouvres, { az: PLAF.az + 2, el: PLAF.el - 2, d: PLAF.d * 0.93 }],
    [t.crossfeed - 0.08, { az: PLAF.az + 3, el: PLAF.el - 3, d: PLAF.d * 0.91 }],
  ]);
  tag("Crossfeed", cockpit.A.xbtn, t.tu + 0.08, t.crossfeed - 0.2, { x: 90, y: 1190 });
  tag("Pompes droites", cockpit.A.pumpsR, t.procedure + 0.1, t.crossfeed - 0.2, { x: 880, y: 1190, align: "end" });
  st(t.ouvres, 0.12, { xfeed: 0.1 }, "power2.out"); // ON « ouvres » the button lights « ON »…
  st(t.ouvres + 0.06, 0.12, { pumpsR: 0 }, "power2.out"); // …and the right pumps « OFF »

  /* ───────────── B · the valve opens; « et ton moteur droit boit dans l'aile gauche. Tu viens de relier tes deux ailes… à la fuite. » ── */
  const VAL = VIEW.vanne;
  const VAL0 = { ...VAL, az: VAL.az - 8, d: VAL.d * 1.1 };
  const FUI = VIEW.fuite;
  cut(t.crossfeed - 0.06, SET.CIEL, VAL0, {
    ...FIRST, ...CRUISE, ...STAGED.nuit, xfeed: 0.1, wingcut: 1, bodycut: 1,
  });
  flies(t.crossfeed - 0.06, t.tot5);
  st(t.crossfeed, 0.6, { xfeed: 1 }, "sine.inOut"); // the valve turns open: the moment, seen whole
  st(t.et, t.tot5 - t.et, { fuelL: FUEL.xfeed[0] - 0.5 }, "none"); // the left wing feeds both engines… and the leak
  path([
    [t.crossfeed - 0.06, VAL0],
    [t.moteur - 0.1, { az: VAL.az - 2, el: VAL.el - 1, d: VAL.d * 0.84 }],
  ]);
  // retouche: a CUT (the valve → the plane it sits in) a few frames before « moteur » — the climb between them crossed the
  // centre tank's floor (a blurred beige frame at 64,75, qa « heurté » 15,9)
  const FUI1 = { ...FUI, az: FUI.az + 8, el: FUI.el + 4, d: FUI.d * 0.7 };
  cut(t.moteur - 0.1, null, FUI1, {});
  path([
    [t.moteur - 0.1, FUI1],
    [t.boit, { d: FUI.d * 0.75 }],
    [t.gauche, { ...FUI, d: FUI.d * 0.9 }],
    [t.ailes, { tx: -150, tz: -200, az: FUI.az - 6, el: FUI.el + 2, d: FUI.d * 1.12 }],
    [t.tot5 - 0.02, { az: FUI.az - 12, el: FUI.el + 3, d: FUI.d * 1.08 }],
  ]);
  tag("Moteur droit", avion.A.engR, t.moteur + 0.3, t.tu3 - 0.1, { x: 90, y: 600 });
  tag("Aile gauche", avion.A.tankL, t.gauche - 0.16, t.fuite - 0.12, { x: 880, y: 1190, align: "end" });
  st(t.fuite, 0.2, { culprit: CULPRIT.xfeed }, "none");
  st(t.fuite, 0.22, { fault: 1 }, "power2.out"); // ON « fuite » the valve and its line to the right engine turn red
  feutre(D, { id: "f2b-line", anchor: avion.A.lineX, w: 300, h: 200, from: t.fuite + 0.02, to: t.tot5 - 0.17, draw: 0.32, seed: 5 });
  punch(t.fuite, 0.06, { hold: 0.12, down: 0.3 }); // let go before the cut (tot5)

  /* ───────────── C · 05:45 — « Lisbonne est trop loin : tu te détournes vers les Açores. » ───────────── */
  // from behind, a little left and above (VIEW.route put the plane under the captions, the lines out of the frame): the plane
  // ≈ 80 % across, the Lisbon line straight ahead to the horizon, the Azores line peeling off to the right. `ahead` 2.5: the island
  // (straight ahead on the Lisbon line, 800 m drawn) pushed into the haze — the Azores are off to the right, an hour away
  const RTE = around([-4500, -200, -600], 26000, 80, 10, { fov: 34 });
  const RTE0 = { ...RTE, az: RTE.az - 8, el: RTE.el - 1, d: RTE.d * 0.9 };
  cut(t.tot5, SET.CIEL, RTE0, {
    ...FIRST, ...CRUISE, ...STAGED.nuit, ahead: 2.5, fuelL: FUEL.divert[0], fuelR: FUEL.divert[1], route: 0.2,
    ...lit(AT.plane, 3400), // retouche: the whole plane in the light (it read ≈ 45 % in the dark, the focus left on the first image's engine)
  });
  st(t.tot5, t.ces - t.tot5, { ahead: 2.49 }, "none");
  path([
    [t.tot5, RTE0],
    [t.loin, { ...RTE }],
    [t.acores, { az: RTE.az + 6, el: RTE.el + 2, d: RTE.d * 1.04 }],
    [t.ces - 0.16, { az: RTE.az + 9, el: RTE.el + 3, d: RTE.d * 1.06 }],
  ]);
  st(t.detournes, 1.1, { bank: -18 }, "sine.inOut"); //  ON « détournes » it banks right…
  st(t.detournes, 1.2, { route: 1 }, "sine.inOut"); //  …and the line bends to the Azores (Lisbon pales)
  tag("Lisbonne", piste.A.lisbon, t.lisbonne + 0.04, t.detournes - 0.1, { x: 240, y: 470, sub: "trop loin" });
  // a point of the bend still in the frame (piste.js: the Bézier at 0.4), not its far end (off to the right)
  tag("Açores", { x: -16920, y: -60, z: -6720 }, t.acores - 0.04, t.ces - 0.3, { x: 880, y: 600, align: "end" });

  /* ───────────── D · « Ces chiffres ? Tu crois à une panne d'affichage. » ───────────── */
  const CAR = VIEW.carbu;
  const CAR0 = { ...CAR, az: CAR.az - 6, d: CAR.d * 1.08 };
  cut(t.ces - 0.14, SET.POSTE, CAR0, {
    ...FIRST, ...CRUISE, ...STAGED.poste, fuelL: FUEL.divert[0], fuelR: FUEL.divert[1], fob: 8.7,
  });
  st(t.chiffres, t.on - t.chiffres - 0.3, { fob: 8.2, fuelL: FUEL.divert[0] - 0.3, fuelR: FUEL.divert[1] - 0.2 }, "power1.inOut"); // the digits roll down
  path([
    [t.ces - 0.14, CAR0],
    [t.panne, { az: CAR.az, el: CAR.el + 1, d: CAR.d }],
    [t.on - 0.29, { az: CAR.az + 6, el: CAR.el + 2, d: CAR.d * 0.92 }],
  ]);
  tag("Carburant à bord", cockpit.A.fob, t.chiffres + 0.04, t.panne - 0.14, { x: 90, y: 1130 });
  tag("Panne d'affichage ?", cockpit.A.fob, t.panne + 0.02, t.on - 0.42, { x: 90, y: 1130 }); // gone before the cut (t.on − 0.27)

  /* ───────────── E · « On regarde les ailes : rien. Il fait nuit. » ───────────── */
  // the lit window and the silhouette leaning to it (it reads under ≈ 9 m), then ONE pull-back off it to the dark wing and, behind the
  // right nacelle, the red trail nobody sees from the cabin
  // a row of windows (one lit, the silhouette in it) reads as a fuselage; a single window in a blank skin did not (board p3)
  // retouche: closer (d 750 → 620 read small on a blank skin at 270 px): the lit window and the leaning figure large, centred
  const HUB = around(AT.lookout, 430, 166, 5, { fov: 30 });
  const HUB0 = { ...HUB, az: HUB.az - 5, el: HUB.el + 2, d: 500 };
  const TRA = VIEW.trainee;
  const TRA0 = { ...TRA, az: TRA.az + 6, el: TRA.el - 2, d: TRA.d * 0.88 };
  cut(t.on - 0.27, SET.CIEL, HUB0, {
    ...FIRST, ...CRUISE, ...STAGED.nuit, fuelL: FUEL.divert[0] - 0.4, fuelR: FUEL.divert[1] - 0.3, culprit: CULPRIT.pipes, fault: 1,
  });
  flies(t.on - 0.27, t.tozero);
  st(t.regarde - 0.12, 0.34, { look: 1 }, "power2.out"); // a silhouette leans to the window (leaning whole before the cut)
  tag("Hublot droit", avion.A.window, t.on - 0.18, t.ailes5 - 0.22, { x: 90, y: 600, sub: "un passager regarde" });
  path([
    [t.on - 0.27, HUB0],
    [t.ailes5 - 0.08, { ...HUB }],
  ]);
  // cut (the window → what it looks at): the dark wing, and behind the right nacelle the red trail that nobody sees
  cut(t.ailes5 - 0.08, null, TRA0, {});
  path([
    [t.ailes5 - 0.08, TRA0],
    [t.rien, { az: TRA.az + 2, el: TRA.el - 1, d: TRA.d * 0.94 }],
    [t.nuit, { ...TRA }],
    [t.tozero - 0.02, { az: TRA.az - 5, el: TRA.el + 1, d: TRA.d * 1.03 }],
  ]);
  punch(t.rien, 0.06);
  tag("Fuite", avion.A.jet, t.rien + 0.2, t.tozero - 0.16, { x: 90, y: 1130, tone: "danger", sub: "invisible de nuit" });

  /* ───────────── F · 06:13 — « Ton moteur droit s'éteint. 10 minutes plus tard, Mayday. » ───────────── */
  const DRO = VIEW.droite;
  const DRO0 = { ...DRO, az: DRO.az - 6, d: DRO.d * 1.06 };
  cut(t.tozero, SET.CIEL, DRO0, {
    ...FIRST, ...CRUISE, ...STAGED.nuit, ...lit(AT.engR, 520), fuelL: FUEL.flameR[0], fuelR: 0, leak: 0.6,
  });
  flies(t.tozero, t.puis + 0.3);
  st(t.eteint, 1.3, { engR: 0 }, "power1.out"); // ON « s'éteint » the glow dies, the fan slows to a windmill
  path([
    [t.tozero, DRO0],
    [t.eteint, { ...DRO }],
    [t.dix - 0.07, { az: DRO.az + 4, el: DRO.el + 2, d: DRO.d * 1.1 }],
  ]);
  // retouche: « 10 minutes plus tard » is a CUT to the whole plane, in its light (the pull-back nacelle → plane in 0,6 s was
  // « heurté » 13,4 at 81,1)
  const AVF = { ...DRO, tx: -300, ty: -250, tz: -350, d: 7000, az: -114, el: 7 };
  cut(t.dix - 0.07, null, AVF, { leak: 0.3, ...lit(AT.plane, 3200) });
  path([
    [t.dix - 0.07, AVF],
    [t.maydayW, { az: -111, el: 8, d: 7250 }],
    [t.puis + 0.28, { az: -104, el: 10, d: 7600 }],
  ]);
  tag("Moteur droit", avion.A.engR, t.moteur6 + 0.04, t.tard, { x: 90, y: 1130 }); // across the cut: the dead one, in the whole plane
  chip("chip-mayday", null, 96, 470, t.mayday + 0.14, t.puis + 0.1);

  /* ───────────── G · 06:26 — « Puis, 6 h 26 : le deuxième s'éteint. » — the first image again ───────────── */
  const G0 = t.puis + 0.3;
  cut(G0, SET.CIEL, POSE0, { ...FIRST, engL: 1, fault: 0 });
  path([
    [G0, POSE0],
    [t.trigger, { az: POSE0.az + 2, d: POSE0.d * 0.97 }],
    [t.sous - 0.1, { az: POSE0.az + 4, el: POSE0.el - 1, d: POSE0.d * 0.95 }],
  ]);
  flies(G0, t.sous - 0.1);
  st(t.trigger, 0.7, { engL: 0 }, "power1.out"); // ON « s'éteint » the second glow dies (done before the belly's cut)
  st(t.trigger + 0.25, 0.5, { fault: 0.6 }, "power2.out"); // its tank empty: red, as at the first frame
  punch(t.trigger, 0.06, { hold: 0.16, down: 0.4 });

  /* ───────────── H · « Sous ton avion, l'éolienne de secours sort : elle garde tes commandes. » ───────────── */
  // from front-left, below (board p3 « v2 »): the door, the arm, the green disc against the dark belly
  // (retouche: el −7 tried, no gain — every light of the stage comes from above; the belly's light is a world.js matter)
  const VEN = around([-850, -430, 95], 1150, -70, -12, { fov: 30 });
  const VEN0 = { ...VEN, az: VEN.az - 8, d: VEN.d * 1.08 };
  cut(t.sous - 0.1, SET.CIEL, VEN0, {
    ...FIRST, ...CRUISE, ...STAGED.nuit, ...lit(AT.bay, 420), alt: 10200, pitch: -2, engL: 0, engR: 0, fuelL: 0, fuelR: 0, leak: 0,
  });
  flies(t.sous - 0.1, t.toverdict);
  st(t.sous, 0.6, { rat: 0.3 }, "power2.out"); //                    ON « Sous » the door opens
  st(t.eolienne, 1.25, { rat: 1 }, "sine.inOut"); //                  ON « l'éolienne » the arm swings down, the propeller turns
  st(t.eolienne + 0.9, 0.4, { ok: 1 }, "power2.out"); //              green: it works
  path([
    [t.sous - 0.1, VEN0],
    [t.eolienne, { ...VEN }],
    [t.garde, { az: VEN.az + 8, el: VEN.el - 3, d: VEN.d * 0.92 }],
    [t.toverdict - 0.02, { az: VEN.az + 13, el: VEN.el - 4, d: VEN.d * 0.88 }],
  ]);
  tag("Éolienne de secours", avion.A.rat, t.eolienne + 0.04, t.toverdict - 0.2, { x: 90, y: 1130, tone: "system", sub: "garde tes commandes" });
}
