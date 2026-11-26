// CR05 — acte2.js · t1 → t3 (tot1 29,82 → tot4 59,90). docs/CR05-actes.md « acte2.js » and docs/CR05-actes-maj.md.
//   A  tot1 → t1:Ton     cut (the studio's engine → the plane over Toronto, rear-left, high): 00:52, it climbs over the city lights,
//                        its gear comes up; « Toronto », « → Lisbonne ». ONE move round its tail.
//   B  t1:Ton → t1:Le    cut (the whole plane → its right nacelle): the maquette on its wheels on the studio floor; ON « changé » the
//                        cowl doors lift off the core and its two tubes. « moteur droit · changé ».
//   C  t1:Le → t1:On     cut (the tubes → the booklet that said how to mount them): the bulletin, closed, on the deck's floor;
//                        ON « pas ouvert » the red band crosses it.
//   D  t1:On → tot2      cut (the booklet → the two tubes it was about): mounted, touching, on the studio floor. « mémoire ».
//   E  tot2 → t2:La      the SAME frame melts into the night (the studio's floor → the sea far below), in flight: the flexible
//                        starts shaking (« Vers 4 h 38 »), « hydraulique · ancien modèle », it knocks the fuel tube (« frotte »),
//                        « carburant · nouveau modèle », wear; ON « fissure » the L crack opens, red, circled.
//   F  t2:La → tot3      ONE pull-back from the crack to the whole nacelle: the jet grows and trails aft; the gauge's red bar climbs
//                        (« treize tonnes par heure »), its fifth tick ON « cinq ».
//   G  tot3 → tot4       cut (the night → the deck): 05:33, the two screens, FOB 12 200, « déjà perdues »; « Et ton écran ? » the
//                        push onto the upper screen: the warning area EMPTY, ringed red (« alarme fuite : aucune »); ON « message »
//                        « ADV » in white, the red goes; tilt down to the fuel page: the left wing fuller — « déséquilibre ».
// Hands over at tot4 (acte2b cuts to the overhead).
import { feutre } from "@kit/reconstitution.js";
import { FIRST, VIEW, STAGED, SET, lit, around, AT, FUEL, CULPRIT } from "./world.js";

/** What every cut of this act says (nothing inherited from the act before): the plane in cruise, all normal, nothing red. */
const CLEAN = {
  alt: 10500, ahead: 1, pitch: 0, bank: 0, orbit: 0, dawn: 0,
  engL: 1, engR: 1, fuelL: FUEL.depart[0], fuelR: FUEL.depart[1], xfeed: 0, pumpsR: 1, wingcut: 0, bodycut: 0,
  cowl: 0, rub: 0, crack: 0, leak: 0, gear: 0, tires: 0, rat: 0, cabin: 1, look: 0,
  glide: 0, route: 0, runway: 0, trucks: 0, slides: 0,
  ecam: 1, fob: 0, adv: 0, caution: 0, bulletin: 0, cross: 0, page: 0,
  culprit: 0, fault: 0, ok: 0, depuis: 0, jauge: 0, jmode: 0, moteur: 0, fuite: 0, ecart: 0,
};
/** The maquette on its wheels on the studio floor (the world hidden). */
const FLOOR = { ...STAGED.studio, alt: 0, gear: 1, engL: 0, engR: 0, cabin: 0 };

export default function acte2({ D, world, co }) {
  const { st, cut, path, punch, chip } = D;
  const t = D.times({
    tot1: "tot1", toronto: "t1:Toronto", lisbonne: "t1:Lisbonne", ton: "t1:Ton", moteur: "t1:moteur", change: "t1:changé",
    le: "t1:Le", bulletin: "t1:bulletin", tuyaux: "t1:tuyaux", pas: "t1:pas", on: "t1:On", memoire: "t1:mémoire",
    tot2: "tot2", hydraulique: "t2:hydraulique", frotte: "t2:frotte", carburant: "t2:carburant", fissure: "fissure",
    la: "t2:La", monte: "t2:monte", treize: "t2:13", heure: "t2:heure#2", cinq: "t2:cinq",
    tot3: "tot3", perdu: "t3:perdu", et: "t3:Et#2", ecran: "t3:écran", alarme: "t3:alarme", fuite: "t3:fuite",
    message: "t3:message", blanc: "t3:blanc", deseq: "t3:déséquilibre", tot4: "tot4",
  });
  const { avion, piste, cockpit } = world;
  /** A label: a leader from a point of the scene to a title (one or two words), shown `at` → `until`. */
  const tag = (title, anchor, at, until, { x = 90, y = 1110, align = "start", tone, sub } = {}) =>
    co.add({ title, sub, anchor, x, y, align, tone }).show(D.tl, at).hide(D.tl, until);

  /* ───────────── A · 00:52 — the takeoff over Toronto ───────────── */
  // low behind-left (az 70, el 8): the plane climbs away toward the horizon, the city's grid of lights runs under it to the horizon
  // (board p2 A2 — VIEW.decollage, el 22, read as a plane diving, its near tail cut off)
  const DEC = around([-900, -100, 0], 15000, 70, 8, { fov: 34 });
  const DEC0 = { ...DEC, az: DEC.az - 6, el: DEC.el - 1, d: DEC.d * 1.05 };
  cut(t.tot1, SET.CIEL, DEC0, { ...FIRST, ...CLEAN, ...STAGED.toronto, alt: 250, pitch: 9, gear: 1 });
  st(t.tot1, t.ton - t.tot1, { alt: 700, ahead: 0.995 }, "none"); // it climbs, it flies (the city slides back)
  st(t.tot1 + 0.78, 1.3, { gear: 0 }, "power2.inOut"); // the gear comes up
  path([
    [t.tot1, DEC0],
    [t.toronto, DEC],
    [t.ton - 0.16, { az: DEC.az + 6, el: DEC.el + 1, d: DEC.d * 0.96 }],
  ]);
  // « Toronto »: a point of its lights on the ground beyond the plane, just under it in the frame (the ground ≈ −2 300 at alt 600;
  // a point behind it dropped the leader to the bottom of the frame: p3) · « → Lisbonne »: the far end of its line, on the horizon
  tag("Toronto", { x: -5300, y: -2300, z: -1600 }, t.toronto - 0.04, t.ton - 0.3, { x: 90, y: 1130 });
  tag("→ Lisbonne", piste.A.lisbon, t.lisbonne, t.ton - 0.3, { x: 990, y: 560, align: "end" });

  /* ───────────── B · « Ton moteur droit a été changé quelques jours plus tôt » ───────────── */
  // from front-right and BELOW (board p2 B1): the cowl lifts off the core, the gearbox and its tubes under it, the wheels on the floor
  const NAC = around([-320, -400, -940], 2000, -150, -12, { fov: 30 });
  const NAC0 = { ...NAC, az: NAC.az + 6, el: NAC.el - 1, d: NAC.d * 1.08 };
  cut(t.ton - 0.14, SET.CIEL, NAC0, { ...FIRST, ...CLEAN, ...FLOOR, ...lit(AT.engR, 600) });
  // retouche 22/11: ON « changé » the cowl lifts, then the camera pushes in on the open core and its two tubes, rising so the
  // wheels on the floor leave the bottom of the frame (34,3 → 35,6: the tubes were small, the wheels loaded the bottom)
  path([
    [t.ton - 0.14, NAC0],
    [t.change, { az: NAC.az, el: NAC.el + 4, d: NAC.d * 0.78 }],
    [t.le - 0.16, { tx: -320, ty: -432, tz: -936, az: NAC.az - 6, el: NAC.el + 20, d: NAC.d * 0.375 }],
  ]);
  st(t.change, 1.0, { cowl: 1 }, "power2.inOut"); // ON « changé » the cowl doors lift off: the core and its two tubes
  tag("Moteur droit", avion.A.engR, t.moteur + 0.1, t.le - 0.34, { x: 90, y: 1130, sub: "changé" });

  /* ───────────── C · « Le bulletin … ne s'est pas ouvert » ───────────── */
  const BUL = VIEW.bulletin;
  cut(t.le - 0.14, SET.POSTE, { ...BUL, az: BUL.az - 8, d: BUL.d * 1.1 }, {
    ...FIRST, ...CLEAN, ...STAGED.docs, ...lit(AT.bulletin, 30), bulletin: 1, culprit: CULPRIT.bulletin,
  });
  path([
    [t.le - 0.14, { ...BUL, az: BUL.az - 8, d: BUL.d * 1.1 }],
    [t.tuyaux, { az: BUL.az, el: BUL.el + 1, d: BUL.d * 1.02 }],
    [t.on - 0.16, { az: BUL.az + 8, el: BUL.el + 3, d: BUL.d * 0.92 }],
  ]);
  st(t.pas, 0.5, { cross: 1 }, "power1.inOut"); // ON « pas ouvert » the red band crosses it
  st(t.pas, 0.22, { fault: 1 }, "power2.out");
  // retouche 22/11 (qa: one frame at 36,17 with the bottom of #vignette gone, the 3D identical): that frame was the one where this
  // label's text went from opacity 0 to 0,07 and GSAP turned its transform into translate3d (a new composited layer). The label now
  // comes in with the shot — the dot 0,04 after the cut, the title on « bulletin » — and nothing of it starts in mid-shot at 36,1–36,2
  tag("Bulletin", cockpit.A.bulletin, Math.max(t.le - 0.1, t.bulletin - 0.26), t.on - 0.3, { x: 90, y: 1130, sub: "comment monter les tuyaux" });

  /* ───────────── D · « On a fait de mémoire. » — the two tubes, mounted, touching ───────────── */
  const TUY = VIEW.tuyaux;
  const TUY0 = { ...TUY, az: TUY.az + 8, d: TUY.d * 1.08 };
  const TUY1 = { ...TUY, az: TUY.az + 1, el: TUY.el - 1 };
  cut(t.on - 0.14, SET.CIEL, TUY0, { ...FIRST, ...CLEAN, ...FLOOR, ...lit(AT.pipes, 40), cowl: 1 });
  path([
    [t.on - 0.14, TUY0],
    [t.tot2, TUY1],
  ]);
  punch(t.memoire, 0.06, { hold: 0.12, down: 0.4 }); // let go before the night's cut (tot2)

  /* ───────────── E · 04:38 — the same frame, in flight: it rubs, it cracks ───────────── */
  // the studio melts into the night on the same frame (the tubes stay where they are). Retouche 22/11: the chamber is not this
  // shot's (`engR` 0): its band, blurred, was a big amber glow over the top of the frame, the fuel tube read poorly against it
  // and qa found frames jumping there (43–46 s); the engine runs again from the cut at « La fuite »
  cut(t.tot2, SET.CIEL, TUY1, {
    ...FIRST, ...CLEAN, ...STAGED.nuit, ...lit(AT.pipes, 40), fuelL: FUEL.leak[0], fuelR: FUEL.leak[1], cowl: 1, culprit: CULPRIT.pipes,
    engR: 0,
  }, { fade: 0.3 });
  st(t.tot2, t.tot3 - t.tot2, { ahead: 0.985 }, "none"); // it flies: the sea slides far below
  // the shake (9,3 Hz, avion.js) at full amplitude this close jumped from frame to frame (qa 43,17 → 45,73): 0,35 → 0,55
  st(t.tot2 + 0.12, 0.6, { rub: 0.35 }, "power2.out"); // « Vers 4 h 38 » the flexible starts shaking
  st(t.frotte, 0.3, { rub: 0.55 }, "power2.out"); //          ON « frotte » it knocks the fuel tube
  st(t.frotte + 0.25, t.fissure - t.frotte - 0.35, { crack: 0.4 }, "sine.inOut"); // the wear
  st(t.fissure, 0.3, { crack: 1 }, "power3.out"); //       ON « fissure » the L crack opens, red
  st(t.fissure, 0.2, { fault: 1 }, "power2.out");
  st(t.fissure + 0.15, 0.6, { leak: 0.15 }, "power2.out"); // a drip
  punch(t.fissure, 0.06, { hold: 0.14, down: 0.45 }); // let go before the cut at « La fuite »
  tag("Hydraulique", avion.A.hydHose, t.hydraulique + 0.04, t.carburant - 0.12, { x: 90, y: 600, sub: "ancien modèle" });
  tag("Carburant", avion.A.fuelTube, t.carburant + 0.04, t.la - 0.16, { x: 90, y: 600, sub: "nouveau modèle" });
  feutre(D, { id: "f2-crack", anchor: avion.A.crack, w: 230, h: 180, from: t.fissure + 0.02, to: t.monte, seed: 2 });

  /* ───────────── F · « La fuite monte jusqu'à environ 13 tonnes par heure : cinq moteurs » ───────────── */
  // E's camera: a slow push that goes under the two tubes — seen from below they lie side by side, the braided flexible and
  // the smooth fuel tube as legible as each other (from the side the flexible hid the tube) — by small ratios
  path([
    [t.tot2, TUY1],
    [t.hydraulique, { az: TUY.az - 1, el: TUY.el - 10, d: TUY.d * 0.96 }],
    [t.carburant, { az: TUY.az - 3, el: TUY.el - 22, d: TUY.d * 0.9 }],
    [t.fissure, { az: TUY.az - 6, el: TUY.el - 26, d: TUY.d * 0.86 }],
    [t.la - 0.16, { az: TUY.az - 7, el: TUY.el - 27, d: TUY.d * 0.85 }],
  ]);
  // retouche 22/11: cut (the crack → the nacelle it is in) a few frames before « La fuite » — the one pull-back from 60 to
  // 2 400 in a second was heurté (46,7) and carried the close-up's blur onto the wide shot; the engine runs again. Then one
  // slow pull-back to the nacelle in profile, its trail streaming aft (screen left), under the gauge and filling the frame
  const MID = around([-250, -445, -940], 1000, -160, -24, { fov: 30, shift: -110 });
  const WIDE = around([-120, -470, -960], 1600, -178, -8, { fov: 30, shift: -330 });
  cut(t.la - 0.14, SET.CIEL, MID, { engR: 1 });
  path([
    [t.la - 0.14, MID],
    [t.treize, { tx: -170, ty: -460, tz: -950, az: -170, el: -15, d: 1300, shift: -220 }],
    [t.cinq, { ...WIDE }],
    [t.tot3 - 0.02, { az: WIDE.az - 5, el: WIDE.el + 1, d: WIDE.d * 0.96 }],
  ]);
  st(t.la, 2.4, { leak: 1 }, "sine.inOut"); // the jet grows and trails aft of the nacelle
  st(t.la + 0.04, 0.3, { jauge: 1, jmode: 0, moteur: 2.5 }, "power2.out"); // the gauge comes back: one engine's 2,5
  st(t.monte, t.heure - t.monte, { fuite: 12.4 }, "power1.inOut"); // the red bar climbs, tick after tick…
  st(t.cinq, 0.22, { fuite: 13 }, "power2.out"); //                  …the fifth ON « cinq »
  st(t.tot3 - 0.3, 0.22, { jauge: 0 }, "power2.in");

  /* ───────────── G · 05:33 — the deck: lost already; no leak alarm; « ADV » ───────────── */
  const ECR = VIEW.ecran;
  const EWD = around(AT.ewd, 64, 60, 10, { fov: 30, ...cl(ECR) });
  // the fuel page's two wings, pushed down so the FOB clears the clock (board p2: « 12 100 » behind « 05:33 »)
  const AIL = { ...VIEW.ailes, shift: -220 };
  cut(t.tot3, SET.POSTE, { ...ECR, az: ECR.az - 6, d: ECR.d * 1.08 }, {
    ...FIRST, ...CLEAN, ...STAGED.poste, fuelL: FUEL.adv[0], fuelR: FUEL.adv[1], fob: 12.2, culprit: CULPRIT.alarm,
  });
  path([
    [t.tot3, { ...ECR, az: ECR.az - 6, d: ECR.d * 1.08 }],
    [t.perdu, { az: ECR.az, el: ECR.el, d: ECR.d }],
    [t.ecran - 0.16, { az: ECR.az + 6, el: ECR.el + 1, d: ECR.d * 0.9 }],
  ]);
  // retouche 22/11: cut (the two screens → the upper one) a few frames before « écran » — the push 126 → 64 in 0,6 s was
  // heurté (55,1); then a slow push to the warning area
  const EWD0 = { ...EWD, az: EWD.az - 10, el: EWD.el - 1, d: EWD.d * 1.2 };
  cut(t.ecran - 0.14, null, EWD0);
  path([
    [t.ecran - 0.14, EWD0],
    [t.alarme, { az: EWD.az - 4, el: EWD.el, d: EWD.d }],
    [t.message, { az: EWD.az + 4, el: EWD.el + 1, d: EWD.d * 0.96 }],
    [t.deseq - 0.16, { az: EWD.az + 7, el: EWD.el + 1.5, d: EWD.d * 0.93 }],
  ]);
  // retouche 22/11: cut (the upper screen → the fuel page under it) a few frames before « déséquilibre » — the tilt down was
  // the worst jerk of the film (58,6); the cut is the hit (no punch on a cut)
  const AIL0 = { ...AIL, az: AIL.az + 2, d: AIL.d * 1.03 };
  cut(t.deseq - 0.14, null, AIL0);
  path([
    [t.deseq - 0.14, AIL0],
    [t.tot4 - 0.02, { az: AIL.az + 6, el: AIL.el + 1, d: AIL.d * 0.94 }],
  ]);
  chip("chip-perdu", null, 96, 470, t.perdu - 0.1, t.et - 0.14);
  st(t.perdu, 1.0, { fob: 12.1 }, "power1.inOut"); // the FOB's digits roll down a notch
  st(t.alarme, 0.2, { fault: 1 }, "power2.out"); //  ON « alarme » the EMPTY warning area ringed red
  feutre(D, { id: "f2-warn", anchor: cockpit.A.warn, w: 300, h: 190, from: t.alarme + 0.04, to: t.message - 0.2, seed: 4 });
  tag("Alarme fuite", cockpit.A.warn, t.fuite + 0.04, t.message - 0.16, { x: 90, y: 1130, tone: "danger", sub: "aucune" });
  st(t.message - 0.1, 0.2, { fault: 0 }, "power2.in"); // the red goes…
  st(t.message, 0.25, { adv: 1 }, "power2.out"); //          …ON « message » « ADV » in white
  tag("ADV", cockpit.A.memo, t.message + 0.08, t.blanc + 0.3, { x: 90, y: 1130, sub: "un seul message" });
  tag("Déséquilibre", cockpit.A.tankL, t.deseq + 0.03, t.tot4 - 0.18, { x: 90, y: 1130 });
}

/** The optics of a close-up pose, carried onto a pose built here. */
function cl(pose) {
  return { dof: pose.dof ?? 0 };
}
