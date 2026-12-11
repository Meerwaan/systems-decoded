// 02 · AUTOPSIE (2/2) — from « Pourquoi ça marche ? » (principe − 0.1) to the cut on « Zéro » (tozero).
//
// THE PRINCIPLE, shown on the wire itself (VIEW.sectionSide: the plug in section, one side of the loop, its copper
// turns and their rings full frame — docs/072-actes-maj.md):
//   « Pourquoi ça marche ? »            the section, the wire dim in its groove, nothing on it
//   « Dans la boucle, le courant oscille » the wire lights, then the current runs back and forth in it (`flow`)
//   « plus de dix mille fois par seconde » the rings breathe round the wire (`field`); the giant figure above
//   « Mais le métal de ta voiture »     your car (X-ray) rolls in over the loop, its floor ≈ 25 cm above
//   « perturbe son champ : »            the rings squash under the floor, the eddies light in the sheet metal (`sense`)
//   « l'inductance baisse, »            the rings stay squashed; INDUCTANCE beside them
//   « donc la fréquence monte. »        the detector's trace over the section tightens past its threshold; the header's
//                                       detector turns « présence » on « monte »
// THE REST, three shots:
//   card      « Le détecteur guette. Dès qu'elle monte, il prévient le contrôleur, qui calcule… »: the card in its
//             cabinet, its trace calm under the threshold, then over it on « monte »; the pulse runs to the controller;
//             its delay bar empties
//   approach  « …ton vert : pile pour que tu n'aies pas à t'arrêter. Sauf que tout ça… dépend du métal. »: behind and
//             above your car rolling slowly to the red; its front wheels touch the rectangle and the head turns green
//             on « vert »; it pulls away without braking, the camera rides with it; « Sauf que » it turns to glass and
//             only its sheet metal stays, lit veille, on « métal ».
// The header's clock (`wait`) is left as act 1 set it: act 3 puts it back to zero on « Zéro ».
import { keyFigure } from "@kit/blocks.js";
import { VIEW, BENCHED, STAGED, aim } from "./world.js";

export default function acte2b({ D, world }) {
  const { st, cut, tl, path, chip } = D;
  const A = { ...world.place.A, ...world.sys.A, ...world.veh.A };
  const t = D.times({
    principe: "principe", boucle: "principe:boucle", oscille: "principe:oscille", dix: "principe:dix",
    mais: "principe:mais", metal: "principe:métal", voiture: "principe:voiture", champ: "principe:champ",
    inductance: "principe:inductance", donc: "principe:donc", monte: "principe:monte",
    repos: "repos", monte2: "repos:monte", previent: "repos:prévient", controleur: "repos:contrôleur",
    calcule: "repos:calcule", vert: "repos:vert", sauf: "repos:sauf", dep: "repos:métal", tozero: "tozero",
  });

  /* ── « Pourquoi ça marche ? Dans la boucle, le courant oscille plus de dix mille fois par seconde. » ── */
  const SEC = { ...VIEW.sectionSide, ty: -12, d: 200, shift: 80 }; // retouche 10/12: closer, the section bigger and up in 440–1160 (was shift 150: two thirds of dark road)
  const tSec = t.principe - 0.1;
  cut(tSec, null, SEC, { ...BENCHED, cut: 1, place: 0.1, loop: 0.5, flow: 0, field: 0, sense: 0, eddyY: 25, trace: 0, car: 0, xray: 1, drive: 6, go: 0 });
  st(t.boucle - 0.3, 0.5, { loop: 1 }, "power2.out");
  st(t.oscille - 0.1, 0.45, { flow: 1 }, "power2.out");
  st(t.dix - 0.5, 0.9, { field: 1 }, "sine.inOut");
  keyFigure(tl, { at: t.dix - 0.12, hideAt: t.mais - 0.14, value: 10000, prefix: "+ de ", unit: "fois par seconde", kicker: "Le courant oscille", tone: "veille" });

  /* ── « Mais le métal de ta voiture perturbe son champ : l'inductance baisse, donc la fréquence monte. » ── */
  st(t.mais, t.voiture + 0.15 - t.mais, { car: 1, drive: 1.7 }, "power2.out"); // its nose stays behind the cut: nothing between the lens and the trace
  st(t.metal, 0.5, { metal: 1 }, "power2.out");
  st(t.metal, t.champ - t.metal, { sense: 0.9 }, "sine.inOut");
  // the car fills the frame over the rings: both names side by side in the top slot (gone before the trace comes)
  chip("chip-inductance", null, 96, 470, t.inductance - 0.12, t.donc - 0.05);
  chip("chip-champ", null, 640, 470, t.champ - 0.12, t.donc - 0.05);
  st(t.donc, 0.3, { trace: 1 }, "power2.out");
  st(t.monte - 0.45, 0.55, { sense: 1.3 }, "sine.inOut");
  D.punch(t.monte, 0.06, { hold: 0.1, down: 0.25 });
  path([
    [tSec, SEC],
    [t.boucle + 0.1, { az: SEC.az - 4, el: SEC.el + 1 }],
    [t.dix - 0.4, WIDE],
    [t.mais, { az: WIDE.az - 4 }],
    [t.donc, { az: WIDE.az - 9, el: WIDE.el + 2 }],
    [t.repos - 0.1, { az: WIDE.az - 12, el: WIDE.el + 3 }],
  ]);

  /* ── « Le détecteur guette. Dès qu'elle monte, il prévient le contrôleur, qui calcule… » ── */
  const CARD = CARD_W;
  const tCard = t.repos - 0.1;
  const tApp = t.vert - 0.24;
  cut(tCard, null, CARD, { ...BENCHED, place: 0.5, cab: 1, heart: 1, trace: 1, sense: 0.2, loop: 0.4, car: 0, xray: 0, fx: 405, fy: 110, fz: -470, fs: 300 });
  st(t.monte2 - 0.35, 0.45, { sense: 1.2 }, "sine.inOut");
  st(t.previent - 0.2, 0.7, { notify: 1 }, "none");
  chip("chip-controleur", A.ctrl, 0, -120, t.controleur - 0.12, tApp - 0.2);
  st(t.calcule - 0.15, tApp - 0.05 - (t.calcule - 0.15), { tempo: 1 }, "none");
  path([
    [tCard, CARD],
    [tApp, { az: CARD.az + 8, el: CARD.el + 2 }],
  ]);

  /* ── « …ton vert : pile pour que tu n'aies pas à t'arrêter. Sauf que tout ça… dépend du métal. » ── */
  cut(tApp, null, APP0, { ...STAGED, car: 1, drive: 2.6, brake: 0, go: 0, mood: 1, loop: 0.3, sense: 0, bike: 0, car2: 0, fx: 90, fy: 60, fz: 260, fs: 600 });
  st(tApp, t.vert - tApp, { drive: 1.9 }, "none");
  st(t.vert, t.tozero - t.vert, { drive: -4.5 }, "power1.in");
  st(t.vert - 0.05, 0.1, { go: 1, mood: 0 }, "none");
  st(t.vert - 0.08, 0.2, { loop: 1, sense: 1.2 }, "power2.out");
  // retouche 10/12: no half-glass car with its dark seats for 1.3 s: it stays painted, then turns at once to its lit
  // sheet metal on « métal » (same state handed to act 3: xray 1, metal 1)
  st(t.dep - 0.12, 0.12, { xray: 1, metal: 1 }, "power2.out");
  D.punch(t.dep, 0.06, { hold: 0.1, down: 0.3 });
  path([
    [tApp, APP0],
    [t.sauf, APP1],
    [t.tozero, APP2],
  ]);
}

// the section seen whole: the trace (over the cut, [0, 108, 158]) high in the frame, the wire's rings under it, the
// cut face low (y ≈ 1110 → 1240): the giant figure keeps the top slot to itself
const WIDE = aim([35, 29, 160], [-17, 92, -435], { fov: 34, shift: 0 });
// the card, a little back from VIEW.card so its trace (above it) is not cut by the right edge
const CARD_W = { ...aim([392, 120, -462], [175, 150, -410], { fov: 34, shift: 0 }), dof: 8 };
// behind and above your car, a long lens so the head ahead (its centre [235, 300, −60]) reads; the camera rides with it
const APP0 = aim([90, 140, 120], [-150, 330, 1450], { fov: 26, shift: 40 });
const APP1 = aim([60, 120, -20], [-180, 300, 1150], { fov: 28, shift: 40 });
const APP2 = aim([40, 90, -300], [-340, 330, 760], { fov: 34, shift: 40 });
