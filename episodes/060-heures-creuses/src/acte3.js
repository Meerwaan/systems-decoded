// 03 · RÉPONSE — from « Hiver 2022. » to « …2,4 gigawatts de moins. » (tozero → toverdict). In cuts, one shot a breath.
// Every cut is laid a few frames before its sentence; its pose is complete and so is its state ({ ...MAPPED, … },
// { ...STAGED, … }): nothing is inherited from the act before, nothing from the shot before.
//
// THE STORY OF THIS ACT, IN SHOTS (docs/060-actes.md → « acte3.js »; docs/060-actes-maj.md):
//   · France from high (the dial's ring → the map's outline: a match on the shape) — « Hiver 2022. », the header reads
//     « Hiver 2022 », its clock runs to noon in real time and lands on 12:00:00 on « pile »;
//   · the camera comes down over the map to the grid's curve, which climbs to the red line — « craint des coupures »
//     (no cut power is ever shown: the curve only touches its limit);
//   · France from high again: the homes turn signal from Paris on « ballons » (millions of heaters at noon), then on
//     « pile » a veille ring leaves Paris and the heating clears behind it — nothing goes black;
//   · at home, the Linky: noon on its dial, the case is creuse — and its dry contact does not close (the LED stays dark);
//   · the contactor, close, at rest (the hook's contactor, the other way round: no clack, the element stays grey);
//     mood drops to veille on « repos » — the system has won;
//   · ONE pull-back from that contactor through the rows of other boards, all at rest: « 4,3 millions de foyers »;
//   · France at night (23:00 in the header): the heating comes back, at night — « la chauffe passe à la nuit »;
//   · the curve at 12:30: its noon peak comes down (the old one stays as a ghost) — 2,4 gigawatts de moins.
// The France under the curve, seen grazing, is confused (060-reseau.md): it stays at the bottom edge, in the dark.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, MAPPED, STAGED, HOME, LINKY } from "./world.js";

/* ── the poses ── */
const [HX, HY, HZ] = HOME;
const CY = HY + 4.25; // the contactor's middle
const CZ = HZ + 3.5;
// the Linky at home, its 24 h dial (VIEW.dial moved from the bench to the wall)
const LKX = HX + LINKY.home[0];
const LKY = HY + LINKY.home[1] + LINKY.screen.y;
const LKZ = HZ + LINKY.home[2] + 6;

// France from high, ≈ 64 % of the width, under the top slot
const FR0 = { ...VIEW.france, d: 77500, az: -10 };
const FR1 = { ...VIEW.france, d: 72000, az: -7 };
// the curve, low over the map: the red line at y ≈ 800, the 12:30 peak at x ≈ 700
const CUR = { ...VIEW.curve, tx: -1800, ty: 2900, d: 37000 };
const CUR0 = { ...CUR, d: 38500, az: -10 };
const CUR1 = { ...CUR, d: 36500, az: -13 };
// France again, from a little higher and the other way round (the heat, then the ring)
const FR2 = { ...VIEW.france, d: 74000, az: -4, el: 33 };
const FR3 = { ...VIEW.france, d: 68000, az: -10, el: 30 };
// the Linky's dial at home
const LK0 = { fov: 30, roll: 0, drift: 0.3, dof: 0, tx: LKX, ty: LKY - 6, tz: LKZ, d: 100, az: -16, el: 6, shift: -50, side: -70 };
const LK1 = { ...LK0, d: 92, az: -22 };
// the contactor, close, at rest — the hook's frame turned a little (the element behind it on the left, grey)
const CT0 = { fov: 30, roll: 0, drift: 0.2, dof: 8, tx: HX, ty: CY, tz: CZ - 0.5, d: 54, az: -71, el: -8, shift: 30, side: -80 };
const CT1 = { ...CT0, d: 48, az: -67, el: -6, shift: -40, side: -110 }; // left of the buttons (x < 905)
// the pull-back through the rows (060-reseau.md: az back from −36 to −6 while d is still under ≈ 300, in the cleared
// column; d 1500 az −10 is a good moment on the way)
const RW0 = { d: 110, az: -40, el: 1, shift: -120, side: -60, dof: 0, fov: 32 };
const RW1 = { d: 700, az: -12, el: 3, shift: -70, side: 0, fov: 38 };
const RW2 = { ...VIEW.rows, shift: -60 };
// France at night
const FN0 = { ...VIEW.france, d: 76000, az: -13, el: 28 };
const FN1 = { ...VIEW.france, d: 71000, az: -9, el: 30 };
// the curve at 12:30
const CU2 = { ...CUR, d: 38000, az: -11 };
const CU3 = { ...CUR, d: 36000, az: -14 };

/* ── the light ── */
const L_MAP = { fx: 0, fy: 0, fz: 0, fs: 12000 };
const L_LINKY = { fx: LKX, fy: LKY - 4, fz: LKZ - 2, fs: 30 };
const L_CJN = { fx: HX, fy: CY, fz: CZ, fs: 40 };

/** A veille XL chip that index.html does not have (« Contact sec · Ouvert »): built here, beside its siblings, hidden
 *  until the act shows it — like keyFigure builds its own node. Its place in index.html is noted in the journal. */
function addChip(id, small, big, before) {
  if (document.getElementById(id)) return;
  const node = Object.assign(document.createElement("div"), { id, className: "chip chip--live" });
  node.style.color = "var(--veille)";
  node.style.opacity = "0";
  node.append(Object.assign(document.createElement("span"), { textContent: small }), Object.assign(document.createElement("b"), { textContent: big }));
  document.getElementById(before).before(node);
}

/** A length of time between two instants. */
const span = (from, to) => Math.max(0.05, to - from);

export default function acte3({ D }) {
  const { tl, st, shot, cut, punch, chip } = D;
  addChip("chip-sec", "Contact sec", "Ouvert", "chip-repos");
  const t = D.times({
    tozero: "tozero",
    down: "zero:le-0.12", reseau: "zero:réseau", coupures: "zero:coupures",
    toheat: "midi22-0.34", ballons: "zero:ballons", creuses: "zero:creuses",
    pile: "reponse:pile",
    todry: "reponse:les-0.12", secs: "reponse:secs", ferment: "ferment",
    tocjn: "reponse:les#2-0.12", contacteurs: "reponse:contacteurs", trigger: "trigger",
    toback: "reponse:chez-0.2", k43: "k43", foyers: "reponse:foyers",
    tonight: "reponse:la-0.12", chauffe: "reponse:chauffe", nuit: "nuit",
    tocurve: "reponse:midi#2-0.24", k24: "k24", moins: "reponse:moins",
    toverdict: "toverdict",
  });
  setAct(tl, 3, t.tozero);

  /* ── « Hiver 2022. » — France from high, the clock runs to noon ── */
  const H0 = 12 - span(t.tozero, t.pile) / 3600; // noon lands on « pile », in real time
  cut(t.tozero, SET.MAP, FR0, { ...MAPPED, ...L_MAP, archive: 1, hc: 1, hour: H0, mood: 1 });
  st(t.tozero, span(t.tozero, t.pile), { hour: 12 }, "none");
  st(t.pile, span(t.pile, t.tonight), { hour: 12 + span(t.pile, t.tonight) / 3600 }, "none");
  shot(t.tozero, span(t.tozero, t.down), FR1, "sine.out");

  /* ── « Le réseau craint des coupures. » — the curve over the map, which climbs to the red line ── */
  // a cut, not a descent: half-way down, the grazing France is a shapeless blob. Under the curve it stays dim.
  cut(t.down, SET.MAP, CUR0, { ...MAPPED, ...L_MAP, archive: 1, hc: 1, france: 0.3, curve: 0.15, mood: 1 }); // the curve already climbing
  shot(t.down, span(t.down, t.toheat), CUR1, "sine.out");
  st(t.reseau - 0.1, span(t.reseau - 0.1, t.coupures + 0.4), { curve: 0.46 }, "power1.inOut");
  punch(t.coupures, 0.06);

  /* ── « À midi, des millions de ballons chauffent en heures creuses. » · « Midi pile. » ── */
  cut(t.toheat, SET.MAP, FR2, { ...MAPPED, ...L_MAP, archive: 1, hc: 1, curve: 0, mood: 1 });
  shot(t.toheat, span(t.toheat, t.todry), FR3, "sine.inOut");
  st(t.ballons - 0.12, 1.25, { heat: 1 }, "power1.inOut");
  st(t.pile - 0.04, 0.95, { wave: 1 }, "sine.inOut");

  /* ── « Les contacts secs ne se ferment plus. » — at home: noon on the dial, the case is creuse, the relay open ── */
  cut(t.todry, SET.HOME, LK0, {
    ...STAGED, ...L_LINKY, shell: 0.55, xray: 0.7, halo: 1, plage: 1, dry: 0, cmd: 0, coil: 0, shut: 0, archive: 1, hc: 1, mood: 1,
  });
  shot(t.todry, span(t.todry, t.tocjn), LK1, "sine.inOut");
  st(t.todry + 0.3, 0.4, { litDry: 1 }, "sine.out");
  chip("chip-sec", null, 96, 470, t.secs - 0.1, t.tocjn - 0.2);

  /* ── « Les contacteurs restent au repos. » — the hook's contactor, the other way round ── */
  cut(t.tocjn, SET.HOME, CT0, {
    ...STAGED, ...L_CJN, shell: 0.55, xray: 0.7, halo: 1, plage: 1, dry: 0, cmd: 0, coil: 0, shut: 0, hot: 0, archive: 1, hc: 1, mood: 1,
  });
  st(t.contacteurs, 0.4, { litContacts: 0.9 }, "sine.out");
  chip("chip-repos", null, 96, 470, t.contacteurs - 0.05, t.toback - 0.2);
  st(t.trigger, 0.3, { mood: 0 }, "power2.out"); // the system has won: frank, at once
  punch(t.trigger, 0.06);

  /* ── « Chez 4,3 millions de foyers… » — ONE pull-back through the rows, all at rest ── */
  D.path(
    [
      [t.tocjn, CT0],
      [t.toback, CT1],
      [t.toback + 0.55, RW0],
      [t.toback + 1.15, RW1],
      [t.tonight, RW2],
    ],
    { from: "go", to: "go" },
  );
  st(t.toback, 1.4, { rows: 1 }, "power1.out");
  st(t.toback + 0.1, 0.9, { shell: 0, tank: 0, litContacts: 0 }, "sine.inOut");
  st(t.toback, span(t.toback, t.tonight), { fs: 2600 }, "power2.in");
  keyFigure(tl, { at: t.k43 - 0.1, hideAt: t.tonight, value: 4.3, decimals: 1, count: 0.28, unit: "millions de foyers", kicker: "Hiver 2022", tone: "veille" });

  /* ── « …la chauffe passe à la nuit. » — France at night: the heating comes back, at 23:00 ── */
  cut(t.tonight, SET.MAP, FN0, { ...MAPPED, ...L_MAP, archive: 1, hc: 1, hour: 23, heat: 0, wave: 0, curve: 0, mood: 0 });
  st(t.tonight, span(t.tonight, t.tocurve), { hour: 23 + span(t.tonight, t.tocurve) / 3600 }, "none");
  shot(t.tonight, span(t.tonight, t.tocurve), FN1, "sine.out");
  st(t.chauffe - 0.1, span(t.chauffe - 0.1, t.nuit + 0.15), { heat: 1 }, "power1.inOut");
  chip("chip-nuit", null, 96, 470, t.chauffe - 0.12, t.tocurve - 0.14);

  /* ── « À midi et demi : 2,4 gigawatts de moins. » — the peak comes down, the old one stays as a ghost ── */
  cut(t.tocurve, SET.MAP, CU2, { ...MAPPED, ...L_MAP, archive: 1, hc: 1, hour: 12.5, heat: 0, wave: 0, curve: 0.5, drop: 0, france: 0.3, mood: 0 });
  st(t.tocurve, span(t.tocurve, t.toverdict), { hour: 12.5 + span(t.tocurve, t.toverdict) / 3600 }, "none");
  shot(t.tocurve, span(t.tocurve, t.toverdict), CU3, "sine.out");
  st(t.tocurve, span(t.tocurve, t.moins), { curve: 0.6 }, "sine.inOut");
  st(t.k24 - 0.1, span(t.k24 - 0.1, t.moins + 0.16), { drop: 1 }, "power1.inOut");
  keyFigure(tl, { at: t.k24 - 0.15, hideAt: t.toverdict - 0.24, value: 2.4, decimals: 1, count: 0.4, unit: "gigawatts de moins", kicker: "À midi et demi", tone: "veille" });
  punch(t.moins, 0.06, { hold: 0.14, down: 0.4 }); // let go before the cut of fin.js (toverdict)

}
