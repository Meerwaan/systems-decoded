// DOSSIER 069 — 02 AUTOPSIE (2/2) : the principle and the rest (« Pourquoi ça cogne ? » → « …en entier. »), 30,93 → 49,16.
//
// THE PRINCIPLE, ON THE PART ITSELF. A cut into the section (tuyau.js `cut`): the flexible's last straight run and the
// electrovalve cut open lengthwise, the room dim behind (room 0.25), the manometer screwed on the tube. The camera rides
// along the water toward the clapet while its ink streaks run, evenly spaced (« l'eau ne se comprime presque pas »: the
// column moves as one block). « Arrêtée net » : the clapet slams, the streaks freeze — and the speed turns to pressure:
// the signal band is born at the clapet and climbs upstream (`front` 0 → 10) on « pression ». « Le coup de bélier » : its
// name on the band. « Environ dix bars » : the needle jumps to 10 under the giant figure; « pour chaque mètre par
// seconde » : the clapet reopens, the water runs TWICE as fast (`flow` 2), slams again — the needle goes to 20.
// THE REST. A cut to the anti-bélier on its tap, in its glass (`inside`): the line's pressure presses the piston a little
// (« appuie déjà »), the camera rises from the piston to the air above it (« l'air attend », a faint veille breath).
// THE THREAT AGAIN. A cut to the whole line (xray, see): the valve shuts, a fine ink line runs the round trip of the wave
// (valve → floor → back) and the valve is long shut before it is home; « le coup part en entier » : the full front
// leaves the valve, signal, and the room turns signal (mood 1). Act 3 cuts to the machine at 49,16.
import { keyFigure } from "@kit/blocks.js";
import { anchor } from "@kit/build3d.js";
import { SET, VIEW, STAGED, AB, VALVE } from "./world.js";

const AY = AB.at[1];

/* ── the section (tuyau.js `cut`): the cut tube upstream of the valve, the clapet, the gauge ── */
const S0 = { ...VIEW.section, tx: VALVE.at[0], ty: 80.5, tz: 9, d: 80, az: -64, el: 16, shift: 60, side: 110 }; // the column whole, the water running toward the clapet
const S_NET = { tz: 13, d: 60, az: -55, shift: 70 }; // along the water, to the clapet
const S_PRESS = { ty: 79.5, tz: 15, d: 48, az: -47, el: 13, shift: 40 }; // the clapet and the band born at it
const S_FIG = { ty: 81, tz: 11, d: 95, az: -60, el: 16, shift: -60, side: 90 }; // under the giant figure: gauge and cut in y 800–1160
const S_END = { tz: 11.5, d: 88, az: -67, el: 15, shift: -60 };

/* ── the anti-bélier on its tap, in its glass ── */
const R0 = { ...VIEW.system, ty: AY + 3.4, d: 37, az: -42, el: 10, side: -40 }; // the whole anti-bélier on its tap, in its glass
const R_PIST = { ty: AY + 3.7, d: 31, az: -38, el: 12, side: -60 }; // the piston, the water under it
const R_AIR = { ty: AY + 4.6, d: 28, az: -33, el: 15, side: -80 }; // up to the air above it

/* ── the whole line: the machine, the flexible, the copper run to C1 and the floor (the wave's round trip) ── */
const W0 = { ...VIEW.wide, d: 340, az: -31, el: 5 };
const W_TRIP = { d: 375, az: -26, el: 6 };
const W_FULL = { d: 400, az: -22 };
const W_END = { d: 380, az: -19, el: 7 };

const QUIET = { see: 0, leak: 0, jolt: 0, trace: 0, filling: 0, piston: 0, air: 0, litPiston: 0, litSpring: 0, litBody: 0, explode: 0, surge: 1 };

export default function acte2b({ D, world, co }) {
  const { tl, st, now, cut, chip, path, punch } = D;
      const t = D.times({
    principe: "principe", comprime: "principe:comprime", net: "principe:net", vitesse: "principe:vitesse",
    pression: "principe:pression", coup: "principe:coup", belier: "principe:bélier$", dix: "principe:dix",
    pour: "principe:pour#2", seconde: "principe:seconde", deau: "principe:d'eau", arretee: "principe:arrêtée#2",
    repos: "repos", appuie: "repos:appuie", piston: "repos:piston", derriere: "repos:derrière", air: "repos:air",
    attend: "repos:attend", mais: "repos:mais", ferme: "repos:ferme", aller: "repos:aller", coup2: "repos:coup",
    entier: "repos:entier", tozero: "tozero",
  });

  /* ───────────── « Pourquoi ça cogne ? L'eau ne se comprime presque pas. » — the section, the water running ───────────── */
  const toSection = t.principe - 0.12;
  cut(toSection, SET.SCENE, S0, {
    ...STAGED, ...QUIET, room: 0.25, sun: 0.3, machine: 0, xray: 0, cut: 1, gauge: 1, bar: 0, flow: 1, valve: 1, front: -1,
    fitted: 1, inside: 0, mood: 0,
  });
  path([
    [toSection, S0],
    [t.net, S_NET],
    [t.pression + 0.3, S_PRESS],
    [t.dix - 0.2, S_FIG],
    [t.repos - 0.12, S_END],
  ]);

  /* ───────────── « Arrêtée net, sa vitesse devient pression » — the clapet slams, the band is born at it ───────────── */
  st(t.net - 0.08, 0.1, { valve: 0 }, "power3.in");
  st(t.net - 0.04, 0.14, { flow: 0 }, "power2.out");
  now(t.net + 0.04, { front: 0, surge: 1 });
  st(t.vitesse, t.pression + 0.25 - t.vitesse, { front: 10 }, "power1.in");
  chip("chip-clapet", null, 600, 470, t.net + 0.02, t.pression + 0.3);

  /* ───────────── « le coup de bélier » — its name on the band ───────────── */
  const band = anchor(world.line.group, VALVE.at[0], VALVE.at[1], VALVE.at[2] - 7);
  const cBlow = co.add({ title: "Coup de bélier", x: 150, y: 1120, tone: "danger", anchor: band });
  cBlow.show(tl, t.coup - 0.3);
  cBlow.hide(tl, t.belier + 0.25);
  punch(t.coup, 0.06);

  /* ───────────── « Environ dix bars de plus, pour chaque mètre par seconde d'eau arrêtée » ───────────── */
  st(t.dix - 0.1, 0.5, { bar: 10 }, "power2.out");
  keyFigure(tl, { at: t.dix - 0.15, hideAt: t.repos - 0.42, value: 10, count: 0.4, prefix: "+ ", unit: "bars", kicker: "Par mètre par seconde", tone: "signal" });
  // the second notch: the clapet reopens, the pressure falls, the water runs twice as fast…
  st(t.pour - 0.05, 0.14, { valve: 1 }, "power2.out");
  now(t.pour + 0.05, { front: -1 });
  st(t.pour, 0.35, { bar: 0 }, "power2.out");
  st(t.pour + 0.05, 0.4, { flow: 2 }, "power2.out");
  // …and slams again: twenty
  st(t.deau - 0.08, 0.1, { valve: 0 }, "power3.in");
  st(t.deau - 0.04, 0.14, { flow: 0 }, "power2.out");
  now(t.deau + 0.04, { front: 0 });
  st(t.deau + 0.04, 0.5, { front: 10 }, "power1.out");
  st(t.arretee - 0.1, 0.5, { bar: 20 }, "power2.out");

  /* ───────────── « Ton réseau appuie déjà sur le piston. Derrière, l'air attend. » — the anti-bélier on its tap ───────────── */
  const toRest = t.repos - 0.12;
  cut(toRest, SET.SCENE, R0, {
    ...STAGED, ...QUIET, xray: 0, fitted: 1, inside: 1, flow: 0, valve: 1, front: -1, bar: 0, mood: 0,
  });
  path([
    [toRest, R0],
    [t.piston + 0.1, R_PIST],
    [t.attend, R_AIR],
    [t.mais - 0.12, { ty: AY + 4.8, az: -30, d: 27 }],
  ]);
  st(t.appuie, 0.7, { piston: 0.12 }, "sine.inOut");
  st(t.piston - 0.05, 0.35, { litPiston: 0.8 }, "power2.out");
  st(t.derriere, 0.4, { litPiston: 0.25 }, "sine.inOut");
  st(t.air - 0.05, 0.5, { air: 0.6 }, "power2.out");
  chip("chip-attend", null, 96, 560, t.attend - 0.3, t.mais - 0.3);

  /* ───────────── « Mais si la vanne ferme plus vite que l'aller-retour de l'onde… le coup part en entier. » ───────────── */
  const toWide = t.mais - 0.12;
  cut(toWide, SET.SCENE, W0, {
    ...STAGED, ...QUIET, xray: 1, see: 1, filling: 1, fitted: 1, flow: 1.2, valve: 1, front: -1, mood: 0,
  });
  path([
    [toWide, W0],
    [t.aller + 0.4, W_TRIP],
    [t.coup2, W_FULL],
    [t.tozero, W_END],
  ]);
  // the valve shuts on « ferme »; the wave's round trip starts with it and is far from home when the clapet is down
  st(t.ferme, 0.3, { valve: 0 }, "power3.in");
  st(t.ferme + 0.1, 0.3, { flow: 0, filling: 0 }, "power2.out");
  st(t.ferme, t.coup2 - 0.25 - t.ferme, { trace: 1 }, "none");
  now(t.coup2 - 0.2, { trace: 0, front: 0, surge: 1 });
  st(t.coup2 - 0.2, t.tozero - 0.06 - t.coup2 + 0.2, { front: 64 }, "power1.out");
  st(t.coup2, 0.6, { mood: 1 }, "power2.inOut");
  punch(t.entier, 0.06);
}
