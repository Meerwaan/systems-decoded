// 02 · AUTOPSIE, suite — the principle and the rest (toprincipe → tozero).
//
// THE PRINCIPLE, on the helicopter itself, in the col's air (the scene, `mood` 0: a demonstration). « Pourquoi ton rotor
// tourne encore ? » — the AS350 in profile, the engine dead (a thin smoke), the disc turning. Cut to the rotor head from
// the front-left (az ≈ −65, where the blades' pitch reads): on « Levier baissé » the lever drops and on « s'aplatissent »
// the three blades are flat. One move pulls back from the head to the whole helicopter, low in the frame: « tu descends
// de sept à dix mètres par seconde » — the giant figure in the top slot, the header's « Descente » climbs to 9, the col
// rises under. The same move slides under the disc: « l'air qui monte » — the veille arrows rise through the blades —
// « fait tourner ton rotor » — NR back to 1, the punch, and the blades' energy ring fills (the cushion act 3 spends),
// « comme un moulin à vent ».
// THE REST, on the bench (assembled, the freewheel cut open, the dual tachometer beside it): « En vol, ta roue libre
// embraye » — the rollers wedged veille, both rings turning together, the needles one on the other; « Elle n'attend
// qu'une chose : un moteur plus lent que lui » — on « plus lent » N2 falls, the cam drops behind, the rollers fall free.
// « Et là… » cut to the helicopter, whole, over the mountains, engine running: on « lâche » the smoke and the signal.
// Act 3 cuts at tozero. The rotor turns in every shot (`rotor` grows with `nr`, linear).
import * as THREE from "three";
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, STAGED, BENCHED, BENCH, LOOK, turnsOver } from "./world.js";

const [BX, BY, BZ] = BENCH.at;
/** A point of the system's frame, on the bench. */
const B = (x, y, z) => ({ tx: x + BX, ty: y + BY, tz: z + BZ });
/** The light around a point of the system's frame, on the bench. */
const LB = (x, y, z, fs) => ({ fx: x + BX, fy: y + BY, fz: z + BZ, fs });

const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
const CLOSE = { dof: LOOK.dof };

/* ── the scene (helicopter frame, nose −x; az 0 = from its left, +z) ── */
// « Pourquoi ton rotor tourne encore ? » — the profile, the disc edge-on, turning (VIEW.profile, a hair round)
const PROF = { ...P, tx: 180, ty: 230, tz: 0, d: 3000, az: 8, el: 9, shift: 40 };
const PROF_B = { az: -4, el: 10, d: 2850 };
// « Levier baissé, tes pales s'aplatissent » — the head from the front-left, a little above: pitched, each blade's blur is a
// wide fan; flat, a thin blade (an edge-on disc does not show it: tried, a line either way)
const HEADC = { ...P, dof: 0, fov: 32, // dof 0 (retouche): the head read blurred at 31.5
  tx: -20, ty: 270, tz: 0, d: 1050, az: -56, el: 12, shift: 60 };
const HEADC_B = { az: -50, el: 14, d: 980 };
// « tu descends de 7 à 10 mètres par seconde » — the whole helicopter low in the frame (the figure above it)
const DESC = { dof: 0, fov: 36, tx: 120, ty: 190, tz: 0, d: 3100, az: -30, el: 3, shift: -20 };
// « l'air qui monte fait tourner ton rotor » — a little under the disc, from the left: the arrows rise through it
// d 3500 (retouche): at 2550–2700 the energy ring ran off both sides of the frame
const UNDER = { fov: 36, tx: 0, ty: 230, tz: 0, d: 3500, az: 4, el: -7, shift: -10 };
const UNDER_B = { az: 14, el: -9, d: 3400 };
/* ── the bench: the freewheel cut open, the tachometer above it (docs/journal/064-model.md) ── */
const WB = { ...P, ...CLOSE, fov: 30, ...B(84, 233, 14), d: 350, az: -48, el: 16, shift: 150 };
/* ── « Et là… » — the helicopter over the mountains, engine running (VIEW.wide) ── */
const WIDE = { ...VIEW.wide, az: -38, d: 3000, shift: 60 };

export default function acte2b({ D, co }) {
  const { st, now, cut, path, punch, tl } = D;
  const t = D.times({
    toprincipe: "toprincipe", levier: "principe:levier", baisse: "principe:baissé", pales: "principe:pales",
    plat: "principe:s'aplatissent", descends: "principe:descends", sept: "principe:sept", seconde: "principe:seconde",
    et: "principe:et", monte: "principe:monte", tourner: "principe:tourner", moulin: "principe:moulin",
    torepos: "torepos", embraye: "repos:embraye", entraine: "repos:entraîne", elle: "repos:elle", plus: "repos:plus",
    etla: "repos:et", la: "repos:là", lache: "repos:lâche", tozero: "tozero",
  });

  /* ───────────── « Pourquoi ton rotor tourne encore ? » — the profile ───────────── */
  const NR0 = 0.9;
  cut(t.toprincipe, SET.SCENE, PROF, {
    ...STAGED, alt: 305, travel: 0, nose: 0, lever: 0.55, rotor: 0.1, nr: NR0, n2: 0, slip: 0, clutch: 0, smoke: 0.4,
    mood: 0, clock: 1.2, vz: 2, fx: 0, fy: 200, fz: 0, fs: 900,
  });
  path([[t.toprincipe, PROF], [t.levier - 0.12, PROF_B]]);
  // the rotor turns all through the principle; NR comes back to 1 on « tourner »
  const spinUp = 0.6;
  st(t.toprincipe, t.tourner - t.toprincipe, { rotor: 0.1 + turnsOver(NR0, NR0, t.tourner - t.toprincipe) }, "none");
  const r1 = 0.1 + turnsOver(NR0, NR0, t.tourner - t.toprincipe);
  st(t.tourner, spinUp, { rotor: r1 + turnsOver(NR0, 1, spinUp), nr: 1 }, "none");
  const r2 = r1 + turnsOver(NR0, 1, spinUp);
  st(t.tourner + spinUp, t.torepos - t.tourner - spinUp, { rotor: r2 + turnsOver(1, 1, t.torepos - t.tourner - spinUp) }, "none");
  // the helicopter comes down all the time; the descent is said (and read in the header) on « descends »
  st(t.toprincipe, t.descends - t.toprincipe, { alt: 300, travel: 40 }, "none");
  st(t.descends, t.torepos - t.descends, { alt: 252, travel: 130 }, "none");

  /* ───────────── « Levier baissé, tes pales s'aplatissent : » — the head, from the front-left ───────────── */
  cut(t.levier - 0.12, null, HEADC, { fx: 0, fy: 300, fz: 0, fs: 420 });
  // the lever down ON « baissé » (the header turns veille at once: at 31.5 it was still red)
  st(t.baisse - 0.1, 0.5, { lever: 0 }, "power2.out");
  st(t.pales - 0.1, 0.35, { litBlades: 1 }, "sine.out");
  st(t.plat + 0.5, 0.5, { litBlades: 0 }, "sine.inOut");

  /* ───────────── « tu descends de sept à dix mètres par seconde. » — pull back to the whole helicopter ───────────── */
  // (retouche 04/12) a cut on « descends » instead of the pull-back from the head (« heurté » 32.5, a white glint 33.05)
  const kDesc = t.descends - 0.1;
  path([
    [t.levier - 0.12, HEADC],
    [kDesc, HEADC_B],
  ]);
  cut(kDesc, null, DESC, { fx: 0, fy: 200, fz: 0, fs: 900 });
  path([
    [kDesc, DESC],
    [t.sept + 0.25, { ...DESC, d: 3050 }],
    [t.monte + 0.45, UNDER],
    [t.torepos, UNDER_B],
  ]);
  st(t.descends, 0.7, { vz: 9 }, "power2.out");
  keyFigure(tl, {
    at: t.sept - 0.15, hideAt: t.monte + 0.1, value: 10, prefix: "7 à ", count: 0, unit: "mètres par seconde",
    kicker: "Levier baissé, tu descends", tone: "ink",
  });

  /* ───────────── « Et l'air qui monte fait tourner ton rotor, comme un moulin à vent. » ───────────── */
  st(t.monte - 0.1, 0.6, { flow: 1 }, "sine.out");
  st(t.tourner - 0.05, 0.35, { ring: 1, energy: 0.2 }, "sine.out");
  st(t.tourner + 0.2, t.moulin + 0.3 - t.tourner, { energy: 1 }, "power1.inOut");
  punch(t.tourner, 0.06);
  const cAir = co.add({ title: "Air", sub: "Il monte", x: 80, y: 1195, align: "start", tone: "system", anchor: new THREE.Vector3(-120, 120, 260) });
  // out before « comme » (37.21): the XL label ran into the captions
  cAir.show(tl, t.monte - 0.05).hide(tl, t.moulin - 0.55);
  const cRing = co.add({ title: "Énergie", sub: "Dans les pales", x: 960, y: 600, align: "end", tone: "system", anchor: new THREE.Vector3(420, 300, 330) });
  cRing.show(tl, t.tourner + 0.3).hide(tl, t.torepos - 0.3);

  /* ───────────── « En vol, ta roue libre embraye : ton moteur entraîne le rotor. » — the bench ───────────── */
  const RB0 = 0.37;
  cut(t.torepos, SET.BENCH, WB, {
    ...BENCHED, section: 1, gauge: 1, clutch: 1, n2: 1, nr: 1, slip: 0, lever: 0.55, rotor: RB0, litWheel: 1,
    clock: 0, vz: 2, ...LB(84, 238, 14, 90),
  });
  path([
    [t.torepos, WB],
    [t.embraye + 0.1, { az: -42, d: 335, el: 15 }],
    [t.entraine + 0.3, { az: -36, d: 322, el: 14 }],
    [t.plus, { az: -31, d: 312, el: 13 }],
    [t.etla - 0.12, { az: -28, d: 305, el: 12 }],
  ]);
  const repos = t.etla - 0.12 - t.torepos;
  // the bench turns slowly (retouche: at the scene's 1.5 tr/s the rollers strobed, stray frames 38.4–39.1)
  st(t.torepos, repos, { rotor: RB0 + 0.12 * repos }, "none");
  D.chip("chip-embraye", null, 96, 470, t.embraye - 0.1, t.plus - 0.35);

  /* ───────────── « Elle n'attend qu'une chose : un moteur plus lent que lui. » ───────────── */
  st(t.plus - 0.05, 0.6, { n2: 0.8, clutch: 0.3 }, "power2.out");
  st(t.plus - 0.05, t.etla - 0.12 - t.plus + 0.05, { slip: 0.3 }, "power1.in");

  /* ───────────── « Et là… ton moteur lâche. » — the helicopter, whole, engine running ───────────── */
  const RW0 = 0.21;
  cut(t.etla - 0.12, SET.SCENE, WIDE, {
    ...STAGED, alt: 450, travel: 0, nose: 0, lever: 0.55, rotor: RW0, nr: 1, n2: 1, slip: 0, clutch: 1, smoke: 0,
    mood: 0, clock: 0, vz: 2, fx: 0, fy: 180, fz: 0, fs: 900,
  });
  path([[t.etla - 0.12, WIDE], [t.tozero, { az: -32, d: 2800, el: -2 }]]);
  const wide = t.tozero - (t.etla - 0.12);
  st(t.etla - 0.12, wide, { rotor: RW0 + turnsOver(1, 1, wide), travel: 30 }, "none");
  st(t.lache, 0.55, { smoke: 1 }, "power2.out");
  st(t.lache, 0.12, { mood: 1 }, "power2.out");
  punch(t.lache, 0.06, { hold: 0.12, down: 0.3 });
}
