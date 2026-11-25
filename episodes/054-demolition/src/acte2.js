// 02 · AUTOPSIE, THE BENCH — from « Alors… » (toopen) to the cut to the tower (totower). docs/054-actes.md § acte2.js,
// docs/054-actes-maj.md. Journal: docs/journal/054-acte2.md.
//
// The tower's foot in veille, the hero column faintly lit among the X-ray's columns; on « Alors… » the camera dives
// to it, and on the cut (tobench) the same column stands on the bench at the same place of the picture. On « on » it
// opens: the cap of the section slides off, the stemming, the charges, the detonators come out along the holes' axis,
// the exploder rises under them. Then ONE move, the camera never stops: from the exploder (« Depuis l'exploseur »)
// along the line with its head of light, up to the bus and the three leg wires (« jusqu'aux charges »), then with the
// middle charge as it slides back home (« logée au fond d'un trou de mine »), out of the hole (« ce trou… est percé
// dans un poteau porteur ») to the whole column and what it carries, round it (« qui la fait tomber ? »), down to the
// slice between the holes (« ne pousse pas la tour »): the three charges fire, the slice is gone (« ses appuis »),
// and the camera backs off as the top comes down into the gap (« son poids »). The section stays open from « logée »
// on (explode .37: the cap gone, the exploder not yet risen): the charges stay seen in their holes until they fire.
import { setAct } from "@kit/overlay.js";
import { benchCut } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, HERO } from "./world.js";

/* ── the site: the tower's foot, a little wider than act 1's last frame, the hero column in the middle ── */
const FOOT = { ...VIEW.base, d: 1900, az: -40, el: 4, shift: 140, drift: 0 };

/* ── on the bench (the column's foot = the origin) ── */
// explode 1: the exploder has risen and come under the row of charges, right — BOX.at + BOXMOVE (model.js)
const BOXE = { ...VIEW.boxClose, tx: -30, ty: 62, tz: 128, d: 190, az: -36, el: 24, shift: 40 };
const BOXE2 = { tx: -26, ty: 70, tz: 120, d: 250, az: -42, el: 20 }; // the head leaves it
const LINE = { tx: 0, ty: 115, tz: 80, d: 380, az: -46, el: 14, shift: 20, dof: 0 }; // up to the bus
const ROW = { tx: 0, ty: 150, tz: 70, d: 400, az: -40, el: 10, shift: 0 }; // the three wires, the three charges out
const OPEN = 0.37; // the section open, the charges home, the exploder still on its spot
// the middle hole in section, from the side: the charge at its bottom (left), the stemming, the mouth (right)
const HOLE = { tx: 0, ty: 150, tz: 8, d: 210, az: -72, el: 12, fov: 30, shift: 0, dof: 6 };
const HOLE2 = { az: -66, d: 200 };
const MID = { tx: 0, ty: 205, tz: 10, d: 600, az: -38, el: 8, shift: 70, dof: 0 }; // out of the hole: the column
// the column whole between its slabs, seen a little from below (the slab a ceiling), the weight arrows on it
const CARRY = { tx: 0, ty: 170, tz: 0, d: 1500, az: -30, el: 2, fov: 32, shift: 120, dof: 0 };
const CARRY2 = { az: -42, el: 4 };
const SLICE = { tx: 0, ty: 150, tz: 20, d: 760, az: -34, el: 6, fov: 30, shift: 160, dof: 6 }; // the slice between the holes
const SLICE2 = { az: -29, d: 720 };
const FALL = { tx: 0, ty: 160, tz: 0, d: 1600, az: -26, el: 3, fov: 32, shift: 120, dof: 0 }; // the top comes down, wide

export default function acte2({ D, world }) {
  const { tl, st, shot, cut, chip, path, punch } = D;
  const A = world.system.A;
  const t = D.times({
    toopen: "toopen", alors: "ouvre", tobench: "tobench", explode: "explode",
    eclate: "eclate", exploseur: "eclate:l'exploseur", lignes: "eclate:lignes", courent: "eclate:courent",
    jusqu: "eclate:jusqu", charges: "eclate:charges", chacune: "eclate:chacune", fond: "eclate:fond",
    trou: "eclate:trou", mine: "eclate:mine", et: "eclate:et", poteau: "eclate:poteau", porteur: "eclate:porteur",
    principe: "principe", explosif: "principe:l'explosif", il: "principe:il", appuis: "principe:appuis",
    reste: "principe:reste", son: "principe:son", poids: "principe:poids", totower: "totower",
  });
  setAct(tl, 2, t.toopen);

  /* ───────────── « Alors… » — the tower's foot in veille; the camera dives to the hero column ───────────── */
  cut(t.toopen, SET.SITE, FOOT, { ...STAGED, mood: 0, litColumn: 0.5 });
  shot(t.toopen + 0.02, t.tobench - t.toopen - 0.02, VIEW.base, "sine.in", FOOT.d);

  /* ───────────── « …on l'ouvre. » — the same column on the bench, at the same place; it opens on « on » ───────────── */
  const bench = benchCut(D, { at: t.tobench, set: SET.BENCH, view: VIEW.base, origin: HERO.at, state: { ...BENCHED, pool: 0, grid: 0 } });
  shot(t.tobench + 0.02, t.eclate - 0.12 - t.tobench, VIEW.exploded, "sine.out", bench.d);
  st(t.explode, t.eclate - 0.14 - t.explode, { explode: 1 }, "power1.out");

  /* ───────────── « Depuis l'exploseur des lignes de tir courent jusqu'aux charges » ───────────── */
  const cBox = t.eclate - 0.1;
  cut(cBox, null, BOXE, { explode: 1 });
  st(cBox + 0.04, 0.25, { litBox: 0.6 }, "sine.out");
  chip("chip-exploseur", A.box, 20, -120, t.exploseur, t.lignes - 0.05);
  st(t.lignes - 0.3, 0.4, { litBox: 0 }, "sine.inOut");
  // the head of light runs the line to the bus, then up the three leg wires
  st(t.lignes - 0.1, t.jusqu - (t.lignes - 0.1), { run: 0.8 }, "none");
  st(t.jusqu, t.charges + 0.1 - t.jusqu, { run: 1 }, "power1.out");
  st(t.lignes, 0.3, { litLine: 1 }, "sine.out");
  chip("chip-ligne", null, 96, 470, t.lignes, t.jusqu - 0.08);
  chip("chip-raccord", A.bus, 30, -60, t.jusqu - 0.05, t.charges - 0.08);
  st(t.charges - 0.05, 0.3, { litCharge: 1, litLine: 0 }, "sine.out");
  chip("chip-charge", A.charge, -40, -110, t.charges, t.chacune + 0.3);
  D.show("#chip-charge", t.fond - 0.1, 0.2); // again, home at the bottom of its hole
  D.hide("#chip-charge", t.et - 0.05, 0.12);

  /* ───────────── « Chacune est logée au fond d'un trou de mine » — the charge slides home ───────────── */
  st(t.chacune - 0.05, t.fond + 0.1 - t.chacune, { explode: OPEN }, "sine.inOut");
  st(t.trou - 0.1, 0.3, { litHole: 1, litCharge: 0 }, "sine.out");
  chip("chip-trou", A.hole, -220, -120, t.trou, t.poteau - 0.3);
  chip("chip-bourrage", A.stem, -60, 70, t.mine, t.et + 0.35); // gone before the pull-back brings it down on the captions

  /* ───────────── « Et ce trou… est percé dans un poteau porteur » — out of the hole: the column, what it carries ───────────── */
  st(t.poteau - 0.1, 0.3, { litHole: 0, litColumn: 0.6 }, "sine.out");
  punch(t.poteau, 0.06);
  chip("chip-poteau", null, 96, 470, t.poteau, t.explosif - 0.3);
  st(t.porteur, 0.7, { load: 1 }, "sine.out");
  st(t.principe + 0.3, 0.6, { litColumn: 0 }, "sine.inOut");

  /* ───────────── « L'explosif ne pousse pas la tour, il lui retire ses appuis » ───────────── */
  // the three cores, bottom → top, each seen ≈ .4 s (model.js: flashes at shear .08, .105, .13), then the slice in fragments
  const fire = t.il + 0.03;
  st(fire, 0.6, { shear: 0.22 }, "none");
  st(fire + 0.6, t.appuis + 0.4 - (fire + 0.6), { shear: 1 }, "power1.out");
  chip("chip-appuis", A.slice, 50, -40, t.appuis, t.reste - 0.1);

  /* ───────────── « Le reste, c'est son poids » — the top comes down into the gap ───────────── */
  st(t.reste, t.poids + 0.05 - t.reste, { sag: 1 }, "power2.in");
  punch(t.poids, 0.06);
  chip("chip-poids", A.top, -330, -120, t.son, t.totower - 0.12);

  /* ───────────── the camera: from the exploder to the fall, ONE move ───────────── */
  path([
    [cBox, BOXE],
    [t.lignes, BOXE2],
    [t.jusqu, LINE],
    [t.charges + 0.25, ROW],
    [t.mine, HOLE],
    [t.et, HOLE2],
    [t.poteau - 0.2, MID],
    [t.principe - 0.2, CARRY],
    [t.principe + 1.2, CARRY2],
    [t.explosif + 1.3, SLICE],
    [t.appuis + 0.4, SLICE2],
    [t.totower - 0.05, FALL],
  ]);
}
