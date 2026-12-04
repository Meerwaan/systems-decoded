// 03 · RÉPONSE — zero, reponse: from the cut on « Zéro » (tozero) to the cut to the verdict (toverdict). In cuts: one
// shot per breath.
//
// « Zéro. » — straight under the head, the rotor's disc: the blur slows into crescents, then into the holed disc that
// turns one last turn and stops, its eight holes facing the eight; the fronts space out and die; the current drops.
// « Elle se tait. » — wide and low, the silent head on its mast under the plume: only the smoke moves.
// « Tu crois que c'est fini. » — down in the street behind you: you lower your head and turn away under the smoke.
// « Une. Deux. Trois. Quatre… » — the header's silence counter, one shot per word: the still rotor, the cabinet (its
// contactor open), the street, the head. « Cinq. » — the same cabinet: the contactor CLACKS, the current climbs.
// « Le rotor se relance. » — from below, the rotor's holes go by faster and faster, then blur; « Elle repart. » — the
// camera pulls back out of it without a cut, up over the roofs: the fronts run across the whole town.
// « Un test, c'est un cycle. L'alerte, trois. » — la frise over the town: cycle 1 alone, then the three.
// « Tu rentres, à l'abri. » — your door: you go in, it slams on « l'abri »; the light turns veille.
// « Et tu ne pars pas chercher tes enfants. » — down the street, the school, its windows lit veille.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, STAGED, HOME, CABAT } from "./world.js";

const [HX, HY, HZ] = HOME;
const PIN = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };

/* ── the head, close, in town (pair 1: all but the rotor and the stator is glass) ── */
const ZERO_A = { ...VIEW.rotorBelow, az: -70, el: -58, d: 175, shift: -85 }; // right under the disc: the holes as a dial (closer: the disc, not the horns' glass, under the header)
const ZERO_B = { ...ZERO_A, az: -58, d: 168 };
const STILL_A = { ...VIEW.rotorBelow, az: -18, el: -34, d: 235, shift: -70 }; // « Une » : the still disc from the other side
const STILL_B = { ...STILL_A, az: -12, d: 220 };
const RUN_A = { ...VIEW.rotorBelow, az: -52, el: -42, d: 205, shift: -140 }; // « Le rotor se relance » : the cable, the motor, the disc
const RUN_B = { ...RUN_A, az: -44, d: 195 };
/* ── the head whole, silent, under the plume ── */
const SILENT_A = { ...PIN, tx: HX, ty: HY + 20, tz: HZ, d: 720, az: -36, el: -12, fov: 44, shift: -150, side: 30 };
const SILENT_B = { ...SILENT_A, az: -42, d: 680 };
const HEAD4_A = { ...PIN, tx: HX, ty: HY + 50, tz: HZ, d: 430, az: -24, el: -22, fov: 44, shift: -100, side: 20 };
const HEAD4_B = { ...HEAD4_A, az: -30, d: 410 };
/* ── the cabinet at the mast's foot, its door open on the contactor ── */
const CAB_A = { ...VIEW.cabinet, d: 420, el: 32, shift: -30 };
const CAB_B = { ...CAB_A, az: -45, d: 395 };
/* ── the street ── */
const UNDER_A = { ...VIEW.under, side: 220, shift: 450 };
const UNDER_B = { ...UNDER_A, az: -102, d: 650, side: 260 };
const STREET_A = { ...PIN, tx: 330, ty: 90, tz: 1520, d: 1000, az: -100, el: 50, fov: 40, shift: 40 };
const STREET_B = { ...STREET_A, az: -108, d: 950 };
/* ── over the roofs: the fronts across the town, la frise above ── */
// (retouche 01/12: closer and higher — the head a third of the width under la frise, its fronts as rings over the roofs)
const WIDE_A = { ...PIN, tx: HX, ty: HY + 20, tz: HZ, d: 980, az: -34, el: 26, fov: 46, shift: 0 };
const WIDE_B = { ...WIDE_A, az: -41, el: 25, d: 920 };
/* ── your door, the school ── */
const DOOR_A = { ...VIEW.door };
const DOOR_B = { ...VIEW.door, az: -160, d: 560 };
const SCHOOL_A = { ...VIEW.school };
const SCHOOL_B = { ...VIEW.school, az: -84, d: 2700 };

export default function acte3({ D, world }) {
  const { tl, st, now, shot, cut, chip, panel } = D;
  const t = D.times({
    tozero: "tozero", zero: "zero", tait2: "tait2", fini: "fini", s1: "s1", s2: "s2", s3: "s3", s4: "s4", s5: "s5",
    relance: "relance", trigger: "trigger", test2: "test2", trois: "trois", rentres: "rentres", abri: "abri",
    et: "reponse:Et", enfants: "enfants", toverdict: "toverdict",
  });
  setAct(tl, 3, t.zero);

  /* ───────────── « Zéro. » — the disc slows, stops, holes facing holes ───────────── */
  cut(t.tozero, SET.TOWN, ZERO_A, { ...STAGED, pair: 1, spin: 0.4, turns: 0, range: 0.6 });
  st(t.tozero, t.zero - t.tozero, { chrono: 0 }, "none");
  shot(t.tozero + 0.02, t.tait2 - 0.1 - t.tozero - 0.02, ZERO_B, "sine.inOut");
  now(t.zero, { power: 0 }); // the contactor opens: the current leaves the cable
  st(t.zero - 0.05, 0.4, { spin: 0.2 }, "sine.out"); // crescents, then the holed disc
  st(t.zero + 0.25, 0.85, { turns: 0.25 }, "power2.out"); // two last holes (no wagon-wheel), ending on a crossing
  st(t.zero + 0.35, 0.3, { spin: 0 }, "none");
  st(t.zero, 0.9, { waves: 0, range: 0.3 }, "sine.in");

  /* ───────────── « Elle se tait. » — the silent head under the plume ───────────── */
  const tSil = t.tait2 - 0.1;
  cut(tSil, SET.TOWN, SILENT_A, { ...STAGED, pair: 0, spin: 0, turns: 1, waves: 0, power: 0 });
  shot(tSil + 0.02, t.fini - 0.12 - tSil - 0.02, SILENT_B, "sine.inOut");

  /* ───────────── « Tu crois que c'est fini. » — you turn away under the smoke ───────────── */
  const tFini = t.fini - 0.12;
  cut(tFini, SET.TOWN, UNDER_A, { ...STAGED, pair: 0, spin: 0, turns: 1, waves: 0, power: 0, murk: 0.4 });
  shot(tFini + 0.02, t.s1 - 0.1 - tFini - 0.02, UNDER_B, "sine.inOut");
  st(t.fini - 0.05, 1.0, { leave: 1 }, "sine.inOut");
  st(tFini, 0.9, { murk: 1 }, "sine.inOut");

  /* ───────────── « Une. Deux. Trois. Quatre… » — one shot per word, the header counts the silence ───────────── */
  const quietState = { ...STAGED, spin: 0, turns: 1, waves: 0, power: 0, leave: 1, murk: 1 };
  const c1 = t.s1 - 0.1;
  const c2 = t.s2 - 0.1;
  const c3 = t.s3 - 0.1;
  const c4 = t.s4 - 0.1;
  const c5 = t.s5 - 0.1;
  cut(c1, SET.TOWN, STILL_A, { ...quietState, pair: 1 });
  shot(c1 + 0.02, c2 - c1 - 0.02, STILL_B, "sine.inOut");
  cut(c2, SET.TOWN, CAB_A, { ...quietState, litCab: 0.35, fx: CABAT[0], fy: CABAT[1], fz: CABAT[2], fs: 300 });
  shot(c2 + 0.02, c3 - c2 - 0.02, CAB_B, "sine.inOut");
  cut(c3, SET.TOWN, STREET_A, { ...quietState });
  shot(c3 + 0.02, c4 - c3 - 0.02, STREET_B, "sine.inOut");
  cut(c4, SET.TOWN, HEAD4_A, { ...quietState, murk: 0.6 });
  shot(c4 + 0.02, c5 - c4 - 0.02, HEAD4_B, "sine.inOut");
  now(t.s1, { quiet: 1 });
  now(t.s2, { quiet: 2 });
  now(t.s3, { quiet: 3 });
  now(t.s4, { quiet: 4 });

  /* ───────────── « Cinq. » — the same cabinet: the contactor clacks, the current climbs ───────────── */
  cut(c5, SET.TOWN, CAB_A, { ...quietState, murk: 0.3, litCab: 0.35, fx: CABAT[0], fy: CABAT[1], fz: CABAT[2], fs: 300 });
  const tRun = t.relance - 0.6;
  shot(c5 + 0.02, tRun - c5 - 0.02, CAB_B, "sine.inOut");
  now(t.s5, { quiet: 5, power: 0.1 });
  st(t.s5 + 0.12, 1.1, { power: 1 }, "none");
  // the new cycle: the header turns to « Cycle 2 », its clock back to 1:41 and running (real time from here)
  now(t.s5 + 0.4, { quiet: 0, cyc: 2, chrono: 101 });
  st(t.s5 + 0.4, t.toverdict - t.s5 - 0.4, { chrono: 101 - (t.toverdict - t.s5 - 0.4) }, "none");

  /* ───────────── « Le rotor se relance. Elle repart. » — the moment, without a cut on it ───────────── */
  cut(tRun, SET.TOWN, RUN_A, { ...STAGED, pair: 1, spin: 0, turns: 1, waves: 0, range: 0.3, power: 0.6, litCab: 0, murk: 0.2 });
  shot(tRun + 0.02, t.trigger - 0.3 - tRun - 0.02, RUN_B, "sine.inOut");
  D.punch(t.relance, 0.06);
  st(t.relance - 0.1, 0.7, { turns: 3 }, "power2.in"); // the holes go by faster and faster…
  st(t.relance + 0.3, 1.2, { spin: 1 }, "power1.in"); // … then blur
  st(t.relance + 0.6, 0.8, { waves: 1 }, "sine.out");
  // « Elle repart » : the camera pulls back out of the rotor and up over the roofs; the fronts run across the town
  const tOut = t.trigger - 0.3;
  shot(tOut, t.test2 - 0.05 - tOut, WIDE_A, "sine.inOut", RUN_B.d);
  st(tOut + 0.1, 0.5, { pair: 0 }, "sine.inOut");
  st(t.trigger, 1.6, { range: 1 }, "sine.out");
  st(tOut, 1.0, { murk: 0 }, "sine.inOut");
  chip("chip-alerte", null, 96, 470, t.trigger - 0.05, t.test2 - 0.32);

  /* ───────────── « Un test, c'est un cycle. L'alerte, trois. » — la frise over the town ───────────── */
  const tFrOut = t.rentres - 0.36;
  shot(t.test2 - 0.05, t.rentres - 0.12 - (t.test2 - 0.05), WIDE_B, "sine.inOut");
  tl.set(["#frise-c2", "#frise-c3", "#frise-l2", "#frise-l3"], { opacity: 0.16 }, t.test2 - 0.2);
  tl.set("#frise-lend", { opacity: 0 }, t.test2 - 0.2);
  tl.set("#frise-now", { attr: { x1: 200, x2: 200 } }, t.test2 - 0.2);
  panel("#frise", t.test2 - 0.12, tFrOut);
  tl.to(["#frise-c2", "#frise-c3", "#frise-l2", "#frise-l3"], { opacity: 1, duration: 0.2, ease: "power2.out" }, t.trois - 0.08);
  tl.to("#frise-now", { attr: { x1: 252, x2: 252 }, duration: tFrOut - t.trois + 0.08, ease: "none" }, t.trois - 0.08);
  now(t.trois, { ofThree: 1 });
  D.punch(t.trois, 0.05, { hold: 0.1, down: 0.4 });
  // la frise left as fin.js finds it in the page: everything back to its default (it shows it again at tocta)
  tl.set(["#frise-c2", "#frise-c3", "#frise-l2", "#frise-l3", "#frise-lend"], { opacity: 1 }, tFrOut + 0.3);
  tl.set("#frise-now", { attr: { x1: 0, x2: 0 } }, tFrOut + 0.3);
  st(t.trois - 1.2, t.rentres - 0.12 - (t.trois - 1.2), { home: 0.42 }, "none"); // off-frame: you reach your door

  /* ───────────── « Tu rentres, à l'abri. » — the door slams on « l'abri », the light turns veille ───────────── */
  const tDoor = t.rentres - 0.12;
  cut(tDoor, SET.TOWN, DOOR_A, { ...STAGED, leave: 1, home: 0.42, murk: 0.8, range: 1, pigeons: 1 });
  shot(tDoor + 0.02, t.enfants - 0.35 - tDoor - 0.02, DOOR_B, "sine.inOut"); // held on the shut door through « Et tu ne pars pas »
  st(tDoor + 0.04, t.abri + 0.15 - tDoor - 0.04, { home: 1 }, "none"); // in at 0.8, the slam 0.82 → 0.94 ≈ « l'abri »
  st(t.abri - 0.05, 0.25, { mood: 0 }, "power2.out");
  st(t.abri, 0.8, { murk: 0.4 }, "sine.inOut");

  /* ───────────── « Et tu ne pars pas chercher tes enfants. » — the school, its windows veille ───────────── */
  const tSchool = t.enfants - 0.35; // (retouche 01/12) « Et tu ne pars pas » on the shut door; the school just before « enfants »
  cut(tSchool, SET.TOWN, SCHOOL_A, { ...STAGED, you: 0, leave: 1, home: 1, murk: 0.3, mood: 0, school: 0, range: 1 });
  shot(tSchool + 0.02, t.toverdict - tSchool - 0.02, SCHOOL_B, "sine.inOut");
  st(t.enfants - 0.35, 0.5, { school: 1 }, "sine.out");
  chip("chip-ecole", world.ville.A.school, 0, -60, t.enfants - 0.05, t.toverdict - 0.2);
}
