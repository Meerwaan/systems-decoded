// 02 · AUTOPSIE — « Alors… on l'ouvre » → the end of the principle (toopen → repos). Hands over to acte2b on its cut.
//
// « Alors… » : a cut to the booster whole, solid, three quarters on its wing, the low sun on it — the camera nearly
// still. « …on l'ouvre » : the first part leaves ON the word (cue `explode`), and they follow in cascade along the long
// axis (model.js OPEN: top shell, clamp box, board, gate, cells last), while the camera pulls back and turns a little
// to keep the whole éclaté in the frame. Then ONE glide through the parts the voice names, each with its gesture: the
// clamp box scans the battery (« qui mesure »), the gate on its board (« la porte »), the cells light up on « cœur ».
// « Pourquoi ça marche ? » : a cut to the two packs side by side — the frosted lead battery and the lithium block — their
// necks rise on « freine », the giant figure (400 ampères) stands over them, the subject low; then the glide down to the
// lead's narrow neck where the red streaks jam (« s'effondre », the header dives to 4,2 V), and on to the lithium's wide
// one where the green floods through (« bien moins »).
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, STAGED, BOOSTER, VOLTS } from "./world.js";

const [BX, BY, BZ] = BOOSTER.rest.at;

/* ── the opening ── */
// the booster whole on its wing, three quarters from above the bay side: low in the subject band (y ≈ 900–1240), the
// room above it left for the top shell to rise into. el 28: under ≈ 20 the low sun mirrors white on its satin top
// (retouche 09/12: d 95 → 66 — at 95 the booster was small next to the 064's heroes; whole, it fills the frame)
const OPEN = { ...VIEW.open, tx: BX, ty: BY + 8, tz: BZ, d: 66, az: -48, el: 28, fov: 30, shift: 60, drift: 0 };
// nearly still on « Alors… »: the camera eases back a hair — it LEADS the shell, which rises 17 cm in 0.22 s and would
// otherwise climb behind the header
const OPEN_HOLD = { az: OPEN.az - 1.5, d: OPEN.d * 1.05, shift: 40 };
// the burst: the camera pulls back with the shell and starts to turn round the booster's long axis
const OPEN_LEAD = { az: OPEN.az - 14, d: 100, el: 29, shift: 5 }; // o1: at +0,4, shift 20, the shell touched the header at +0,25
// the éclaté whole, seen round its end (az −86): the parts stack DOWN the portrait frame along the assembly axis — the
// top shell up, the board and the clamp box on its cable, the tray, the cells out of its end at the bottom — and the
// red cable, which runs along the booster behind it, now comes in from the left to the box instead of barring the parts
// (az −48 … −75: it crossed between the tray and the board, e1–e3)
const EXPLODED = { ...OPEN, d: 116, az: -86, el: 27, shift: 50, drift: 0.3 }; // el 27: the stack shorter, the cells less low
/* ── the parts named ── */
const SMART = { ...VIEW.smart, el: 30 }; // the clamp box on the lead (el 30: its top no longer mirrors the sun)
const GATE_WIDE = { ...VIEW.gate, d: 40, el: 16, shift: 80 }; // the board in its tray, the gate on it
const GATE = VIEW.gate; // the gate, close
const CELLS = { ...VIEW.cells, el: 24 }; // the cell pack (el 24: at 14 their ends mirrored the sun white)
const CELLS_IN = { ...CELLS, d: 34, az: VIEW.cells.az - 6, el: 27 };
/* ── the principle ── */
// retouche 09/12: from the front (az −90), the two packs side by side on the dark bay — at az −30 they were small in a
// busy frame (the éclaté's parts, the cable, the wing behind them)
const PRIN = { ...VIEW.principle, tx: -30, ty: 96, tz: 60, d: 150, az: -90, el: 20, shift: 100 };
// the two packs under the giant figure (y ≈ 800–1160): c1 at d 190, ty 90 put the necks' tops at y ≈ 560 — farther, aimed higher
const PRIN_LOW = { ...PRIN, ty: 101, d: 300, az: PRIN.az - 8, shift: 0 };
// the lead's narrow throat (neck at (−31, 77 → 92, 42)), from above enough that the red clamp on + stays under it
const NECK_LEAD = { tx: -31, ty: 84, tz: 42, d: 92, az: -40, el: 34, shift: 0 };
// the lithium's wide one, on the cells out of the booster (≈ (−30, 100 → 115, 77))
// (d 75: its green flood filled the whole frame — measured G ≈ 170 from y 640 to 1160 — so from farther, on the dark bay)
const NECK_LI = { tx: -30, ty: 104, tz: 77.4, d: 120, az: -40, el: 16, shift: 20 };
// retouche 09/12: each throat is now reached by a CUT (the glides PRIN_LOW → lead throat → lithium throat were the two
// worst jolts of the film, qa 16,2 at 38,7 s and 28 at 41,4 s); complete poses for the cuts
const NECK_LEAD0 = { ...PRIN, ...NECK_LEAD, d: 104 };
const NECK_LI0 = { ...PRIN, ...NECK_LI, d: 130 };
// the cut on « câble » (the dive éclaté → box ran 163 °/s) and on « au fond » (gate → cells, qa 15,1 at 27,1 s)
const SMART0 = { ...SMART, d: SMART.d * 1.3 };
const CELLS0 = { ...CELLS, d: CELLS.d * 1.2 };

// the labels: a fixed place in the top slot (the camera travels under them; the subject stays under y ≈ 650)
const TOP = [96, 470];

// the light: what it stands around
const L_BOOST = { fx: BX, fy: BY, fz: BZ, fs: 30 };
const L_PRIN = { fx: -26, fy: 84, fz: 62, fs: 60 };

export default function acte2({ D, world }) {
  const { tl, st, cut, path, punch, chip } = D;
  void world;
  const t = D.times({
    ouvre: "ouvre", toopen: "toopen", explode: "explode", eclate: "eclate", cable: "cable", mesure: "mesure",
    interrupteur: "interrupteur", porte: "porte", coeur: "coeur", lithium: "lithium", eclateEnd: "eclate$",
    principe: "principe", freine: "freine", resistance: "resistance", ampere: "ampere", froide: "principe:froide",
    effondre: "effondre", bien: "bienmoins", repos: "repos", fond: "eclate:fond", tienne: "principe:tienne",
    lithium2: "principe:lithium",
  });
  setAct(tl, 2, t.ouvre);
  const handover = t.repos - 0.12; // acte2b cuts here

  /* ───────────── « Alors… » — the booster whole, on its wing, in the low sun ───────────── */
  const base = { ...STAGED, frost: 1, lift: 0, cable: 1, clamp: 1, black: 0, doubt: 0, explode: 0, charge: 0.55, dead: 1,
    volts: VOLTS.rest, dash: 0, warn: 0, key: 0, pinion: 0, idle: 0, you: 0, mood: 0 };
  cut(t.toopen, SET.CAR, OPEN, { ...base, ...L_BOOST });

  /* ───────────── « …on l'ouvre. » — in cascade, on the word; the camera pulls back with it ───────────── */
  const cCable = t.cable - 0.12; // retouche 09/12: a cut on « câble », no more dive
  const cFond = t.fond - 0.36; //   …and one on « Et au fond »
  st(t.explode, cCable - t.explode, { explode: 1 }, "power2.out"); // model.js windows: the parts leave 0.22, 0.30, 0.38, 0.46 s after the shell; settled on the cut
  path([
    [t.toopen, OPEN],
    [t.explode, OPEN_HOLD],
    [t.explode + 0.3, OPEN_LEAD],
    [cCable, EXPLODED], // the whole éclaté, still turning a hair on the cut
  ], { from: "rest", to: "go" });
  cut(cCable, SET.CAR, SMART0, { explode: 1 });
  path([
    [cCable, SMART0],
    [t.mesure - 0.35, SMART],
    [t.interrupteur + 0.1, GATE_WIDE],
    [t.porte - 0.1, GATE],
    [cFond, { d: GATE.d * 0.92 }],
  ], { from: "go", to: "go" });
  cut(cFond, SET.CAR, CELLS0, {});
  path([
    [cFond, CELLS0],
    [t.coeur - 0.1, CELLS],
    [t.principe - 0.12, CELLS_IN],
  ], { from: "go", to: "go" });

  // « un boîtier qui mesure ta batterie » : it scans, its LED wakes
  st(t.mesure - 0.1, 0.6, { probe: 1 }, "power2.out");
  st(t.mesure, 0.25, { led: 1 }, "power2.out");
  chip("chip-mesure", null, TOP[0], TOP[1], t.mesure - 0.1, t.interrupteur - 0.3);
  st(t.interrupteur - 0.3, 0.4, { probe: 0 }, "sine.inOut");
  // « la porte »
  chip("chip-porte", null, TOP[0], TOP[1], t.porte - 0.1, cFond - 0.04); // gone before the cut on « au fond »
  // « le cœur : des cellules au lithium »
  st(t.coeur, 0.5, { cells: 1 }, "power2.out");
  chip("chip-lithium", null, TOP[0], TOP[1], t.lithium - 0.1, t.principe - 0.3);

  /* ───────────── « Pourquoi ça marche ? » — the two packs side by side ───────────── */
  cut(t.principe - 0.12, SET.CAR, PRIN, { ...base, explode: 1, cells: 1, led: 1, probe: 0, neck: 0, rush: 0, ...L_PRIN });
  // « Toute batterie freine son propre courant : sa résistance interne. » — the necks rise
  st(t.freine - 0.1, t.resistance + 0.6 - t.freine, { neck: 1 }, "sine.inOut");
  // « Ton démarreur tire plus de 400 ampères. » — the figure over the packs, the current pushed in
  keyFigure(tl, { at: t.ampere - 0.15, hideAt: t.froide - 0.2, value: 400, prefix: "+ de ", unit: "ampères", kicker: "Ton démarreur tire", tone: "signal" });
  st(t.ampere - 0.2, 1.2, { rush: 0.5 }, "sine.inOut");
  // « Froide, la tienne freine fort : sa tension s'effondre. » — the red jams at the narrow throat
  st(t.froide, 1.4, { rush: 1 }, "sine.inOut");
  st(t.effondre - 0.15, 0.5, { volts: VOLTS.dive }, "power2.in");
  punch(t.effondre, 0.06);
  chip("chip-plomb", null, TOP[0], TOP[1], t.froide + 0.3, t.lithium2 - 0.24); // gone before the cut on « Le lithium »
  const cTienne = t.tienne - 0.12; // « la tienne » : a cut to the lead's throat
  const cLi = t.lithium2 - 0.2; //   « Le lithium » : a cut to the lithium's
  path([
    [t.principe - 0.12, PRIN],
    [t.freine, { az: PRIN.az - 7, d: PRIN.d * 1.15 }], // retouche vendeur 10/12: 30,4–32,3 was a still range
    [t.ampere - 0.3, PRIN_LOW],
    [t.froide - 0.2, { az: PRIN_LOW.az - 3 }], // the figure gone
    [cTienne, { az: PRIN_LOW.az - 4.5 }],
  ], { from: "go", to: "go" });
  cut(cTienne, SET.CAR, NECK_LEAD0, {});
  path([
    [cTienne, NECK_LEAD0],
    [t.effondre - 0.3, NECK_LEAD],
    [cLi, { d: 84, az: NECK_LEAD.az - 4 }],
  ], { from: "go", to: "go" });
  cut(cLi, SET.CAR, NECK_LI0, {});
  path([
    [cLi, NECK_LI0],
    [t.bien - 0.1, NECK_LI],
    [handover, { d: 110, az: NECK_LI.az + 4 }],
  ], { from: "go", to: "go" });
  // the battery at rest again before acte2b's cut
  st(handover - 0.14, 0.12, { volts: VOLTS.rest }, "none");
}
