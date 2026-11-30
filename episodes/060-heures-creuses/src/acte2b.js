// 02 · AUTOPSIE (suite) — the principle and the rest, from `toprincipe` to `tozero` (docs/060-actes.md → « acte2b.js »).
//
// Act 2 leaves the coil alone on the bench (VIEW.coil, explode 1, heart 1). « Pourquoi ça marche ? » cuts back HOME on
// the same coil at the same place of the picture, inside its contactor, the case of glass (`xray` 1), everything at
// rest. ONE move from there to the water heater, never stopping: « Un petit courant… » pulls back to the Linky and the
// board — the dry contact closes on « petit » and the fine veille thread runs 2 A → Linky → coil (« Le petit courant /
// Commande »); « …un gros » keeps the thick 20 A line in the frame, dark, waiting. « Le compteur ne commande que la
// bobine » closes in on the contactor: the thread enters the coil, its field rises on « bobine ». « Et la bobine
// ferme… » the contacts slam (and flash), the thick ink head leaves and the camera follows it through the wall, over
// the ceiling, down to the heater's cover, the giant « 20 ampères » above it; « le chauffe-eau » : the element turns
// signal.
// The rest: a cut to the bench on « Ton compteur… », the Linky above the contactor (its works shown, a cutaway). The day
// turns once (12 h → 12 h): the needle enters the eight cells of the night and the contactor below closes, leaves them
// and it opens — the header says « creuses » / « pleines » with it. « Enedis le fixe » : the camera climbs the Linky's
// supply toward the grid; « Et quand le réseau a besoin de toi… » a pulse runs down it, the camera comes down with it
// onto the dial; « il le réécrit » : three cells jump to midday, under the needle — the header turns « creuses ».
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, STAGED, BENCHED, HOME } from "./world.js";

const [HX, HY, HZ] = HOME;
const CY = HY + 4.25; // the contactor's middle
const CZ = HZ + 3.5;
const LOOKDOF = VIEW.coil.dof; // the lens of the close-ups (LOOK.dof)

/* ── HOME ── */
// the reverse of act 2's benchCut: VIEW.coil carried home, aimed 1.6 cm lower (on the bench, `heart` lifts the coil
// by 1.6): the coil stands at the same place of the picture across the cut
const COIL_H = { ...VIEW.coil, tx: HX + VIEW.coil.tx, ty: HY + VIEW.coil.ty - 1.6, tz: HZ + VIEW.coil.tz };
// the Linky low on the left, the contactor high on the right, the fine command wires between them, the 20 A line
// leaving to the right under the board
const WIDE = { tx: HX - 15, ty: 144, tz: 2, d: 252, az: -30, el: 5, fov: 30, shift: 200, side: 50, dof: 0 };
// the whole contactor from low on the left, its works through the glass: coil below, contacts above, the 20 A
// conductors leaving underneath (not the frame of the cut: lower, more from the side)
const CLOSE_H = { tx: HX, ty: HY + 3.8, tz: CZ - 0.5, d: 44, az: -66, el: 3, fov: 30, shift: 20, side: 0, dof: LOOKDOF };
// the end of the 20 A line: down the bathroom's far wall (left), into the heater's cover; the element right of it,
// low enough for the giant figure above (the tank's dim top goes up under the figure)
const TANKV = { tx: -20, ty: 196, tz: -114, d: 290, az: -30, el: 2, fov: 30, shift: -15, side: 0, roll: 0, drift: 0.3, dof: 0 };

/* ── on the bench ── */
// the Linky and its dial above, the contactor's contacts below (cutaway)
const BW = { tx: 2.7, ty: 15, tz: 3, d: 94, az: -46, el: 12, fov: 30, shift: 70, side: 30, dof: 0 };
// up the Linky's supply, toward the grid
// the dial, as VIEW.dial but a little further and lower: the pale top of the Linky stays under the header (contrast)
const DIAL = { ...VIEW.dial, d: 41, shift: 20 };
// (retouche) the whole Linky low in the band (≈ 680–1160), its supply rising above it to the top of the picture: the
// pale body stays out of the captions, the pulse is seen coming down the whole way
const UP = { tx: 2.7, ty: 27, tz: 2, d: 132, az: -24, el: 2, shift: 208, side: 0 };

export default function acte2b({ D, world }) {
  const { tl, st, cut, path, chip, punch } = D;
  const A = world.system.A;
  const t = D.times({
    toprincipe: "toprincipe", why: "principe:Pourquoi", petit: "principe:petit", courant: "principe:courant",
    gros: "principe:gros", grosEnd: "principe:gros$", compteur: "principe:compteur", bobine: "principe:bobine",
    et: "principe:Et", ferme: "principe:ferme", ligne: "principe:ligne", k20: "k20", chauffe: "principe:chauffe",
    repos: "repos", suit: "repos:suit", heures: "repos:heures", enedis: "repos:Enedis", toi: "repos:toi",
    quand: "repos:quand", reecrit: "reecrit", tozero: "tozero",
  });

  /* ───────────── « Pourquoi ça marche ? » — home, on the same coil, inside its contactor of glass ───────────── */
  cut(t.toprincipe, SET.HOME, COIL_H, {
    ...STAGED, xray: 1, shell: 0.3, halo: 1, plage: 0, mood: 0, litCoil: 1, fx: HX, fy: CY, fz: CZ, fs: 40,
  });
  st(t.why + 0.3, 0.7, { litCoil: 0 }, "sine.inOut");

  /* ───────────── « Un petit courant en commande un gros. » — the Linky decides, a thread of veille runs ───────────── */
  const bCut = t.repos - 0.12; // the cut to the bench, in the breath before « Ton compteur… »
  st(t.petit - 0.06, 0.12, { dry: 1 }, "power3.in"); // the dry contact closes on « petit »
  st(t.petit + 0.08, t.compteur - 0.2 - t.petit, { cmd: 0.86 }, "sine.inOut"); // 2 A → the Linky → back up to the contactor
  st(t.bobine - 0.75, 0.7, { cmd: 1 }, "sine.in"); // …and into the coil, on « bobine »
  chip("chip-commande", A.dry, 120, -170, t.courant, t.compteur - 0.3);
  st(t.petit - 0.3, 1.0, { fx: HX - 16, fy: 143, fz: 2, fs: 60 }, "sine.inOut");

  /* ───────────── « Le compteur ne commande que la bobine. » — the coil's field ───────────── */
  st(t.compteur - 0.3, 1.0, { fx: HX, fy: CY, fz: CZ, fs: 40 }, "sine.inOut");
  st(t.bobine - 0.02, 0.4, { coil: 1 }, "power2.out");

  /* ───────────── « Et la bobine ferme la ligne de 20 ampères : le chauffe-eau. » ───────────── */
  st(t.ferme - 0.1, 0.1, { shut: 1 }, "power3.in");
  st(t.ferme, 0.05, { clack: 1 }, "power2.out");
  st(t.ferme + 0.05, 0.16, { clack: 0 }, "power2.in");
  // the thick head leaves under the contactor, runs through the wall (off the picture) and over the ceiling, comes
  // down the far wall into the heater's cover: it reaches the element just before « chauffe-eau »
  const cutLine = t.ligne - 0.08; // the cut to the heater, on « la ligne » (a match on the moving head)
  const pFrom = t.ferme + 0.1;
  const pTo = t.chauffe - 0.08;
  st(pFrom, cutLine + 0.25 - pFrom, { power: 0.5 }, "none");
  st(cutLine + 0.25, pTo - cutLine - 0.25, { power: 1 }, "none");
  keyFigure(tl, { at: t.k20 - 0.15, hideAt: t.chauffe + 0.36, value: 20, count: 0.15, unit: "ampères", kicker: "La ligne du ballon", tone: "ink" });
  st(t.chauffe - 0.02, 0.36, { hot: 1 }, "power2.out");
  st(t.chauffe + 0.1, 0.5, { convect: 0.6 }, "sine.out");
  punch(t.chauffe, 0.06, { hold: 0.1, down: 0.4 });

  // a slow turn round the coil, then a CUT back to the Linky and the board three frames before « Un petit… » (the
  // ×7 pull-back from the coil to WIDE in 1.8 s was the jerkiest move of the film, qa 19.4 at 31.6 s); from there
  // one move, out to the « gros » line and in again to the contacts
  const wCut = t.petit - 0.26; // 31.70, « Un » at 31.80
  const WIDE0 = { ...WIDE, d: 266, az: -33 };
  path([
    [t.toprincipe, COIL_H],
    [t.why + 0.72, { az: -53, d: 37, el: 13 }],
    [wCut, { az: -51.8, d: 37.6, el: 13.2 }],
  ]);
  cut(wCut, null, WIDE0);
  path([
    [wCut, WIDE0],
    [t.grosEnd - 0.5, WIDE],
    [t.grosEnd + 0.2, { tx: HX - 9, ty: 146, az: -25, d: 240, el: 4 }],
    [t.bobine - 0.1, CLOSE_H],
    [t.ferme + 0.1, { az: -71, d: 42, el: 0 }],
    [cutLine, { az: -72.5, d: 41.5, el: -0.5 }],
  ]);
  // the heater, its element: a slow push that keeps going into the cut to the bench
  cut(cutLine, null, TANKV, { fx: 0, fy: 195, fz: -114, fs: 150 });
  path([
    [cutLine, TANKV],
    [t.chauffe + 0.04, { d: 250, az: -33, ty: 195 }],
    [bCut, { d: 222, az: -35.5, el: 3 }],
  ]);

  /* ───────────── « Ton compteur suit un calendrier : 8 heures creuses par jour. » — the bench ───────────── */
  cut(bCut, SET.BENCH, BW, { ...BENCHED, xray: 0.7, hc: 0 });
  // the day turns once, steadily: the needle enters the night's eight cells (22 h) in the breath before « 8 », and
  // leaves them (6 h) after « creuses » — the contactor below closes and opens with them, the header with it
  const t0 = t.suit;
  const tA = t.heures - 0.29; // 22 h
  const T = ((tA - t0) * 24) / 10;
  const tB = t0 + (T * 18) / 24; // 6 h
  st(t0, T, { hour: 36 }, "none");
  st(tA - 0.1, 0.1, { shut: 1 }, "power3.in");
  st(tA - 0.22, 0.2, { dry: 1, cmd: 1, coil: 1 }, "sine.out");
  st(tA, 0.05, { clack: 1 }, "power2.out");
  st(tA + 0.05, 0.16, { clack: 0 }, "power2.in");
  st(tA - 0.02, 0.04, { hc: 1 }, "none");
  st(tB, 0.18, { shut: 0, coil: 0, dry: 0 }, "power2.out");
  st(tB, 0.3, { cmd: 0 }, "sine.out");
  st(tB - 0.02, 0.04, { hc: 0 }, "none");

  /* ───────────── « Enedis le fixe, pas toi. » — up the Linky's supply, toward the grid ───────────── */
  st(t.enedis - 0.05, 0.3, { litLinky: 0.5 }, "sine.out"); // faint: at 1 the pale body turns to a mint blob
  st(t.quand - 0.3, 0.5, { litLinky: 0 }, "sine.inOut");

  /* ───────────── « Et quand le réseau a besoin de toi… il le réécrit. » ───────────── */
  st(t.quand, t.reecrit - 0.3 - t.quand, { downlink: 1 }, "sine.in");
  st(t.reecrit - 0.04, 0.3, { plage: 1 }, "power2.out"); // three cells jump to midday, under the needle
  st(t.reecrit + 0.12, 0.04, { hc: 1 }, "none");
  punch(t.reecrit, 0.06, { hold: 0.1, down: 0.28 }); // let go before the cut

  const dCut = t.reecrit - 0.38; // 45.34, « il » at 45.44
  path([
    [bCut, BW],
    [tA, { d: 108, az: -44, el: 14 }],
    [t.enedis - 0.2, { tx: 2.7, ty: 21, tz: 2, d: 106, az: -30, el: 4, shift: 120, side: 10 }], // the Linky whole, in the band
    [t.toi + 0.1, UP], // pulling back up its supply: the cable fills the top of the picture
    [dCut, { ty: 26, d: 126, az: -15, el: 1, shift: 200 }], // the pulse comes down to the Linky, a slow turn with it
  ]);
  // a cut in on the dial three frames before « il le réécrit » (the pulse enters the Linky at 45.42, under the cut)
  cut(dCut, null, DIAL);
  path([
    [dCut, DIAL],
    [t.tozero, { d: 39.5, az: -16, el: 6 }],
  ]);
}
