// 02 · AUTOPSIE — « …on l'ouvre. » to the cut of the rest (tobench → torepos), on the bench.
//
// Act 1 leaves the time stopped under the belly (VIEW.belly: the step and the scoops, low from the left). The cut
// lays the same plane on the bench at the same place of the picture (its pose moved by BENCHAT): the sea is gone, the
// pool comes up. On « on » it comes apart — the fuselage lifts off the boat hull, the wing higher and its halves apart,
// the floor over the tanks, the scoops under — and the camera pulls back by ratio to the whole exploded view, turning
// round it to its left flank. Each part the voice names lights up on its word and takes its label: the hull, the wings
// (the hull goes out); then the camera dives into the belly: the tanks (the floor steps aside), the floor (it comes
// back over them, half seen through). « Et dessous » : the plane closes again as the camera goes under the hull; the
// step lights up, the scoops slide in… and out on « écopes ». The principle is played on the scoop itself, in profile:
// the hull cut open on its left side (`section`), the water climbs the duct on « monte », the sea rushes under the hull
// on « la mer qui fonce », and on « pousse » the camera closes on the mouth and the tank filling. Act 2b cuts back to
// the sea at torepos.
import { setAct } from "@kit/overlay.js";
import { benchCut } from "@kit/blocks.js";
import { moved } from "@kit/direct.js";
import { SET, VIEW, BENCHED, HANDOFF, BENCHAT, SCOOP, TANKS, STEP, EXPLODE } from "./world.js";

const BY = BENCHAT[1];
const TZ = (TANKS.z0 + TANKS.z1) / 2;

/* ── the poses (the plane at BENCHAT) ── */
// act 1's last frame, the same place of the picture on the bench (the plane stands at the origin on the sea)
const BELLY = moved(VIEW.belly, [0, 0, 0], BENCHAT);
// the whole exploded view, one vertical frame, three-quarter low from the left
const WIDE = { ...VIEW.exploded, d: 9000, az: -34, el: 20, dof: 0 };
// the tanks lifted out of the hull, from above-left: the water in both, the floor hovering over them
const TANKS_X = { tx: 0, ty: BY + (TANKS.y0 + TANKS.y1) / 2 + EXPLODE.tanks[1], tz: TZ, d: 1800, az: -52, el: 34, fov: 30, shift: 120, dof: VIEW.tanks.dof };
// the step and the two scoops, from under (the plane closed again)
const UNDER = { ...VIEW.under };
// the principle: the hull cut open, a scoop, its duct, its tank, in profile from the left
const SECTION = { ...VIEW.section, dof: 0 };

/* ── the light: what it stands around, and how wide ── */
const L_BELLY = { fx: 0, fy: BY + 110, fz: 20, fs: 900 };
const L_WIDE = { fx: BENCHED.fx, fy: BENCHED.fy + 140, fz: BENCHED.fz, fs: 2400 };
const L_TANKS = { fx: 0, fy: TANKS_X.ty + 60, fz: TZ, fs: 900 };
const L_UNDER = { fx: 0, fy: BY + 10, fz: STEP.z + 30, fs: 800 };
const L_SECTION = { fx: -SCOOP.x, fy: BY + 40, fz: -117, fs: 900 };

export default function acte2({ D, world }) {
  const { tl, st, chip } = D;
  const A = world.plane.A;
  const t = D.times({
    tobench: "tobench", explode: "explode", eclate: "eclate", coque: "coque", ailes: "ailes",
    ventre: "eclate:Dans", reservoirs: "reservoirs", plancher: "plancher", dessous: "eclate:Et", marche: "marche",
    ecopes: "ecopes", eclateEnd: "eclate$",
    pourquoi: "principe", monte: "monte", ecope: "principe:l'écope", mer: "mer", kmh: "kmh", kmhEnd: "principe:kilomètres-heure$",
    eau: "principe:Et", pousse: "pousse", litres: "litres", seconde: "principe:seconde", principeEnd: "principe$",
    torepos: "torepos",
  });
  setAct(tl, 2, t.tobench);

  /* ───────────── « …on l'ouvre. » — the same plane on the bench, at the same place; it comes apart ───────────── */
  benchCut(D, {
    at: t.tobench, set: SET.BENCH, view: BELLY, origin: [0, 0, 0],
    state: { ...BENCHED, ...HANDOFF, alt: 0, pitch: 0, spray: 0, intake: 0, ...L_BELLY },
  });
  st(t.explode, 1.2, { explode: 1 }, "power2.out");
  st(t.explode, t.eclate - t.explode, L_WIDE, "sine.inOut");

  /* ───────────── the camera: one move from the open to the principle (it never stops on a pose) ───────────── */
  D.path([
    [t.explode, BELLY], // the time is stopped: it leaves from rest on « on »
    [t.eclate + 0.03, WIDE], // the whole exploded view
    [t.coque + 0.1, { az: -40, el: 22, d: 7200, ty: BY + 230 }], // the hull, big
    [t.ailes + 0.1, { az: -47, el: 24, d: 8200, ty: BY + 520 }], // up to the wing over it
    [t.reservoirs, TANKS_X], // « Dans son ventre » : the dive into the belly
    [t.plancher + 0.05, { az: -58, el: 27, d: 2000, ty: TANKS_X.ty + 60 }],
    [t.marche, UNDER], // « Et dessous » : under the hull, the plane closed again
    [t.ecopes + 0.1, { az: -50, el: -18, d: 1000 }],
    [t.monte + 0.2, SECTION], // « Pourquoi ça monte ? » : the scoop in profile
    [t.kmh, { az: -86, el: 4, d: 1420 }],
    [t.pousse + 0.1, { az: -94, el: 3, d: 1300, tz: SECTION.tz + 40 }],
    [t.torepos - 0.02, { az: -100, el: 5, d: 1480, tz: SECTION.tz }],
  ], { from: "rest", to: "go" });

  /* ───────────── « Un Canadair, c'est une coque de bateau, avec des ailes. » ───────────── */
  st(t.coque, 0.3, { litHull: 1 }, "sine.out");
  chip("chip-coque-b", A.hull, -250, 60, t.coque, t.ventre + 0.1);
  st(t.ailes, 0.3, { litWings: 1 }, "sine.out");
  st(t.ailes, 0.4, { litHull: 0 }, "sine.inOut");
  chip("chip-ailes-b", A.wingL, -120, -120, t.ailes, t.ventre + 0.1);

  /* ───────────── « Dans son ventre, des réservoirs, sous le plancher. » ───────────── */
  st(t.ventre, 0.5, { litWings: 0 }, "sine.inOut");
  st(t.ventre, t.reservoirs - t.ventre, L_TANKS, "sine.inOut");
  st(t.reservoirs, 0.35, { litTanks: 1 }, "sine.out"); // the floor steps aside: the water seen in both tanks
  chip("chip-reservoirs-b", A.tanks, -300, 130, t.reservoirs, t.plancher + 0.45);
  st(t.plancher, 0.35, { litTanks: 0.6, litFloor: 1 }, "sine.inOut"); // it comes back over them, half seen through
  chip("chip-plancher-b", A.floor, -260, -110, t.plancher, t.plancher + 0.45); // gone before the dive lifts it into the header

  /* ───────────── « Et dessous, derrière une marche… deux écopes. » ───────────── */
  st(t.dessous, t.marche - t.dessous, { explode: 0, litTanks: 0, litFloor: 0, ...L_UNDER }, "sine.inOut");
  st(t.marche, 0.3, { litStep: 1 }, "sine.out");
  chip("chip-redan-b", A.step, -200, 40, t.marche + 0.05, t.eclateEnd + 0.3);
  st(t.marche + 0.08, t.ecopes - 0.12 - (t.marche + 0.08), { scoops: 0 }, "power2.inOut"); // they slide in…
  st(t.ecopes - 0.04, 0.32, { scoops: 1 }, "power2.out"); // …and out on « écopes »
  st(t.ecopes, 0.3, { litScoops: 1 }, "sine.out");
  chip("chip-ecopes-b", A.scoops, 40, 60, t.ecopes, t.pourquoi - 0.1);
  D.punch(t.ecopes, 0.06);

  /* ───────────── « Pourquoi ça monte ? » — the hull cut open, in profile; the water climbs the duct ───────────── */
  st(t.eclateEnd + 0.15, t.monte + 0.2 - (t.eclateEnd + 0.15), { litStep: 0, ...L_SECTION }, "sine.inOut");
  st(t.pourquoi, t.monte + 0.3 - t.pourquoi, { section: 1 }, "sine.inOut");
  st(t.monte, 0.6, { intake: 1 }, "sine.out");
  chip("chip-eau-b", A.scoopL, -150, -340, t.monte + 0.05, t.ecope - 0.05);

  /* ───────────── « Pour l'écope, c'est la mer qui fonce à cent trente kilomètres-heure. » ───────────── */
  chip("chip-ecope-b", A.scoopL, -260, 50, t.ecope, t.pousse + 0.4);
  st(t.mer - 0.12, t.kmh - (t.mer - 0.12), { stream: 1 }, "sine.inOut"); // the streamlines rush aft under the hull
  chip("chip-mer-b", null, 96, 470, t.kmh - 0.36, t.kmhEnd + 0.3);

  /* ───────────── « Et l'eau qui arrive vite pousse fort : environ cinq cents litres par seconde. » ───────────── */
  st(t.pousse, t.torepos - 0.1 - t.pousse, { water: 0.3 }, "sine.inOut"); // the tank fills (held: the clock is stopped)
  chip("chip-reservoir-b", A.tanks, -300, 150, t.pousse + 0.5, t.torepos - 0.14);
  chip("chip-debit-b", null, 96, 470, t.litres, t.torepos - 0.14);
  D.punch(t.seconde, 0.06, { hold: 0.1, down: 0.4 }); // let go before the cut of 40.00
}
