// CR05 — acte3.js · issue → depuis (toissue 107,84 → tocta 129,91). docs/CR05-actes.md « acte3.js » and docs/CR05-actes-maj.md
// (stopped, `ahead` ≥ −0,2: further, the nose passes the runway's end; the slides seen from VIEW.toboggans).
//   A  toissue → todepuis    cut (the tyres that gave → the whole plane on the runway, at runway height, front-left): it slides the
//                            last metres and stops ON « s'arrête »; the tenders roll the last metres in and are there ON « là »,
//                            beacons turning (« Pompiers »); ONE move, no cut: the camera turns to the left doors, the slides
//                            unfurl ON « Évacuation » (seen whole, « ≈ 90 s »), then it rises slowly over the plane, slides out,
//                            tenders round it (« 306 à bord · 0 mort »), the first light on the horizon; punch « mort ».
//   B  todepuis → Et         cut (the camera rising over the plane → rising over the deck's two screens): 2002, 03 DEPUIS, the light
//                            whitens and the warning area is framed in green; « Brûlé » on the engines' dials, « Reste » on the FOB
//                            (its digits roll); ON « contre » the gauge comes in its gap mode, the bar climbs to the « 3,5 t » mark
//                            ON « 3,5 tonnes » and turns green; ON « alerte » FUEL FU/FOB DISCREPANCY types itself in amber.
//   C  Et → tocta            cut (the fuel page's crossfeed → the crossfeed on the maquette): the studio, from above, the way the
//                            principe saw it; the valve open and red, the left wing's fuel running through it to the right nacelle's
//                            leak (« Fuite »); the path dives to the valve; ON « isole » it shuts and turns green, the light whitens,
//                            « Crossfeed fermé », « Réservoirs isolés »; pulls back on « L'inverse du crossfeed ».
// Hands over at tocta (fin.js cuts to the screens): every label is out by 129,91.
import { feutre } from "@kit/reconstitution.js";
import { FIRST, VIEW, STAGED, BENCHED, SET, AT, around, CULPRIT } from "./world.js";

/** What every sky cut of this act says (nothing inherited): the plane on Lajes's runway, engines out, the gear and RAT down. */
const STOPPED = {
  alt: 0, ahead: -0.185, pitch: 0, bank: 0, orbit: 0, dawn: 0.15,
  engL: 0, engR: 0, fuelL: 0, fuelR: 0, xfeed: 1, pumpsR: 0, wingcut: 0, bodycut: 0,
  cowl: 0, rub: 0, crack: 1, leak: 0, gear: 1, tires: 1, rat: 1, cabin: 1, look: 0,
  glide: 0, route: 0, runway: 1, trucks: 0.75, slides: 0,
  ecam: 1, fob: 0, adv: 0, caution: 0, bulletin: 0, cross: 0, page: 0,
  culprit: 0, fault: 0, ok: 1, depuis: 0, jauge: 0, jmode: 0, moteur: 0, fuite: 0, ecart: 0,
};
/** 2002: the same deck, everything working — both engines, full wings, the crossfeed shut; the FOB of 04:38 (plan.js FUEL.leak). */
const RECOUNT = {
  ...STAGED.poste, engL: 1, engR: 1, fuelL: 17.6, fuelR: 17.4, xfeed: 0, pumpsR: 1, leak: 0, fob: 35.0,
  ecam: 1, adv: 0, caution: 0, bulletin: 0, cross: 0, page: 0, culprit: 0, fault: 0, ok: 0, depuis: 0,
  jauge: 0, jmode: 1, moteur: 0, fuite: 0, ecart: 0,
};

export default function acte3({ D, world, co }) {
  const { st, cut, path, punch, chip } = D;
  const t = D.times({
    toissue: "toissue", arrete: "issue:s'arrête", piste: "issue:piste", les: "issue:Les", pompiers: "issue:pompiers", la: "issue:là",
    evac: "issue:Évacuation", secondes: "issue:secondes", bord: "issue:306", personnes: "personnes", mort: "issue:mort",
    todepuis: "todepuis", recompter: "depuis:recompter", brule: "depuis:brûlé", plus: "depuis:plus", reste: "depuis:reste",
    contre: "depuis:contre", plein: "depuis:plein", tonnes: "depuis:3,5", ecartW: "depuis:d'écart", alerte: "depuis:alerte",
    et: "depuis:Et#2", fuite: "depuis:fuite", consigne: "depuis:consigne", isole: "depuis:isole", reservoirs: "depuis:réservoirs",
    inverse: "depuis:L'inverse", tocta: "tocta",
  });
  const { avion, piste, cockpit } = world;
  /** A label: a leader from a point of the scene to a title (one or two words), shown `at` → `until`. */
  const tag = (title, anchor, at, until, { x = 90, y = 600, align = "start", tone, sub } = {}) =>
    co.add({ title, sub, anchor, x, y, align, tone }).show(D.tl, at).hide(D.tl, until);
  const RIGHT = { x: 990, align: "end" };

  /* ───────────── A · « L'Airbus s'arrête sur la piste. Les pompiers sont déjà là. Évacuation : environ 90 secondes.
                       306 personnes à bord… et pas un mort. » — one move, from the stop to the whole plane safe ───────────── */
  const AR = VIEW.arret;
  const AR0 = { ...AR, az: AR.az - 7, el: AR.el - 1, d: AR.d * 1.05 };
  cut(t.toissue, SET.CIEL, AR0, { ...FIRST, ...STOPPED, ...STAGED.nuit });
  // the last metres of the slide (≈ 12 m at ≈ 27 m/s, the gear's pace), stopped ON « s'arrête »
  st(t.toissue, t.arrete + 0.36 - t.toissue, { ahead: -0.2 }, "power2.out");
  st(t.toissue, t.la - t.toissue, { trucks: 1 }, "sine.out"); // the tenders roll in, in place ON « là »
  st(t.toissue, t.todepuis - t.toissue, { dawn: 0.28 }, "sine.inOut"); // the first light, slowly
  st(t.evac - 0.06, 1.3, { slides: 1 }, "power2.out"); // ON « Évacuation » the four slides unfurl
  // at runway height for the stop, then in on the first tender (big in the foreground, the nose behind it), then up over the left
  // flank, front-left and high, the fuselage running up the frame: the four slides side by side, then the whole plane (nose in)
  path([
    [t.toissue, AR0],
    [t.arrete, { az: AR.az - 3, el: AR.el, d: AR.d }],
    [t.pompiers + 0.15, { tx: -2700, ty: -300, tz: 1300, az: -60, el: 20, d: 7800 }],
    // el ≈ 30 while the slides unfurl: higher, the wing hides the third one (door 3, just aft of the wing root)
    [t.evac, { tx: -1050, ty: -340, tz: 700, az: -57, el: 30, d: 12000 }],
    [t.secondes, { tx: -950, ty: -340, tz: 700, az: -55, el: 32, d: 12800 }],
    [t.bord, { tx: -850, ty: -300, tz: 550, az: -57, el: 40, d: 12800 }],
    [t.mort, { tx: -600, ty: -300, tz: 500, az: -62, el: 46, d: 13000 }],
    [t.todepuis - 0.02, { tx: -500, ty: -300, tz: 500, az: -66, el: 50, d: 14000 }],
  ]);
  punch(t.mort, 0.06, { hold: 0.16, down: 0.45 });
  tag("Piste", piste.A.runway, t.piste - 0.3, t.les - 0.35, { sub: "Lajes" });
  tag("Pompiers", piste.A.truck, t.pompiers - 0.2, t.evac - 0.4);
  chip("chip-evac", null, 96, 470, t.evac - 0.1, t.bord - 0.2);
  tag("Toboggans", piste.A.slide, t.evac + 0.1, t.bord - 0.25, { y: 1130 });
  chip("chip-bord", null, 96, 470, t.bord - 0.1, t.todepuis - 0.2);

  /* ───────────── B · « Depuis, un A330 peut recompter : ce qu'il a brûlé, plus ce qui reste… contre le plein du départ.
                       3,5 tonnes d'écart : une alerte. » — the two screens, 2002 ───────────── */
  const EC = VIEW.ecran;
  const EC0 = { ...EC, az: EC.az - 8, el: 16, d: EC.d * 1.06 };
  const CUT_C = t.et - 0.12; // a few frames before « Et face à une fuite »
  cut(t.todepuis, SET.POSTE, EC0, { ...FIRST, ...RECOUNT });
  st(t.todepuis + 0.2, 1.4, { depuis: 1 }, "sine.inOut"); // the light whitens, the warning area framed in green
  st(t.todepuis, CUT_C - t.todepuis, { fob: 34.5 }, "none"); // it flies: the FOB's digits roll
  path([
    [t.todepuis, EC0],
    [t.recompter, { az: EC.az - 3, el: 17, d: EC.d }],
    [t.brule, { az: EC.az + 2, el: 18, d: EC.d * 0.96 }],
    [t.reste - 0.25, { az: EC.az + 5, el: 18, d: EC.d * 0.94 }],
    // the gauge comes in the zone haute: the camera has pulled back on the upper screen alone, set under it, BEFORE it lands (its
    // warning area is where the alert will be typed)
    [t.contre + 0.2, { tx: AT.ewd[0], ty: AT.ewd[1], tz: AT.ewd[2], az: EC.az + 9, el: 19, d: EC.d * 1.22, shift: -24 }],
    [t.tonnes, { az: EC.az + 10, el: 19.5, d: EC.d * 1.2 }],
    [t.alerte, { az: EC.az + 12, el: 20, d: EC.d * 1.12, shift: -20 }],
    [CUT_C - 0.02, { az: EC.az + 14, el: 21, d: EC.d * 1.06 }],
  ]);
  tag("Brûlé", cockpit.A.engL, t.brule - 0.26, t.contre - 0.3, { y: 560, sub: "les moteurs" });
  tag("Reste", cockpit.A.fob, t.reste - 0.3, t.contre - 0.3, { ...RIGHT, y: 1150, sub: "à bord" });
  // ON « contre » the gauge in its gap mode; ON « 3,5 tonnes » the bar reaches its mark and turns green (the alert's threshold)
  st(t.contre + 0.1, 0.3, { jauge: 1 }, "power2.out"); // lands once the screen sits under it (« le plein du départ »)
  st(t.tonnes - 0.12, 0.62, { ecart: 3.5 }, "power2.out");
  st(t.alerte - 0.12, 0.45, { caution: 1 }, "none"); //   ON « alerte » FUEL FU/FOB DISCREPANCY types itself
  punch(t.alerte, 0.05, { hold: 0.12, down: 0.3 });
  st(CUT_C - 0.34, 0.24, { jauge: 0 }, "power2.in");

  /* ───────────── C · « Et face à une fuite, la consigne : isole tes réservoirs. L'inverse du crossfeed. » ───────────── */
  // the principe's family of angles (front-left, from above): the valve in the middle, the right nacelle and its leak on the left
  const FU = around([-200, -200, -300], 9500, -64, 55, { fov: 34 });
  const FU0 = { ...FU, az: FU.az - 6, el: FU.el - 2, d: FU.d * 1.04 };
  const X = AT.xfeed;
  cut(CUT_C, SET.CIEL, FU0, {
    ...FIRST, ...BENCHED, engL: 1, engR: 1, fuelL: 6, fuelR: 6, xfeed: 1, pumpsR: 0, leak: 1, crack: 1,
    culprit: CULPRIT.xfeed, fault: 1, ok: 1, depuis: 0, jauge: 0, jmode: 0, ecart: 0, fob: 0,
  });
  st(t.isole - 0.05, 0.6, { xfeed: 0 }, "power2.inOut"); //  ON « isole » the valve shuts…
  st(t.isole, 0.2, { depuis: 1 }, "power3.inOut"); //      …its red goes out, the green comes up, the light whitens (fast: no olive)
  st(t.isole + 0.3, 0.3, { pumpsR: 1 }, "power2.out"); //    each wing feeds its own engine again
  path([
    [CUT_C, FU0],
    [t.fuite, { az: FU.az - 2, el: FU.el, d: FU.d * 0.97 }],
    [t.isole - 0.12, { tx: X[0], ty: X[1], tz: X[2], az: -52, el: 58, d: 2200 }], // the valve, as it shuts (seen whole)
    [t.reservoirs + 0.25, { az: -46, el: 60, d: 2000 }],
    [t.inverse, { az: -52, el: 59, d: 4800 }], //   back out: each wing keeps its fuel
    [t.tocta - 0.02, { tx: -150, ty: -170, tz: -150, az: -60, el: 57, d: 9000 }],
  ]);
  tag("Fuite", avion.A.jet, t.fuite - 0.26, t.isole - 0.3, { tone: "danger" });
  feutre(D, { id: "f3-xfeed", anchor: avion.A.xfeed, w: 240, h: 170, from: t.consigne - 0.1, to: t.isole + 0.05, seed: 11 });
  tag("Crossfeed fermé", avion.A.xfeed, t.isole + 0.02, t.tocta - 0.28, { tone: "system" });
  tag("Réservoirs isolés", avion.A.tankL, t.inverse - 0.3, t.tocta - 0.28, { ...RIGHT, y: 1130, tone: "system" });
}
