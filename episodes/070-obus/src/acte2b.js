// 02 · AUTOPSIE (2/2) — tosection (28.53) → tozero (50.24): the principle, shown ON THE PART ITSELF (solid; the cut
// only to see inside), then the rest.
//
// « Pourquoi il dort jusque-là ? Pas d'interrupteur » — the fuse cut open, its locks lit veille, the camera turning
// slowly round it: nothing to press. « seul le tir réveille sa fusée » — the shell in its glass gun tube: the flash at
// the breech on « tir », it races up the rifling, spinning, the camera flies with it out of the muzzle. « L'accélération
// fait reculer un verrou » — back in the cut fuse, close: the sleeve slides back on « reculer ». « La rotation écarte
// les autres » — same frame, a little back: the two arms swing out on « écarte ». « des milliers de tours par minute »
// — the camera pulls back to the whole shell, the cut closes and the shell spins into a blur (no figure on screen).
// « Avant le tir, ses verrous la bloquent : en route, elle dort » — the new shell lying in its crate, cut open, the
// locks engaged and lit; the camera closes on them while the crate jolts on the road: the fuse inside does not move.
// « En 14-18, près d'un milliard d'obus sont tirés. Jusqu'à un sur quatre ne part pas » — the field of 1916 at dusk:
// three shells fall and burst one after the other (the giant figures above them), the fourth — ours — plunges into the
// earth and nothing happens. « Le tien a pu s'armer… puis attendre, sous ton champ » — the soil cut open, the shell
// asleep in its pocket; the days pass (dusk → the low sun, the rust comes up), and the camera pulls back as the
// tractor comes over it. Act 3 cuts at tozero.
//
// EXACTITUDE: the locks only move in the principle (in the tube's story); in the crate and in the ground they are
// ENGAGED (setback 0, swing 0); « Armé ? » is a question, nothing shows it armed. No « 12 000 » anywhere.
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, onAxis } from "./world.js";

const T = (p) => ({ tx: p[0], ty: p[1], tz: p[2] });
const LOCKS = 28.6; // the locks, along the shell's axis (cm from the base)

/* ── on the bench (tilt 50) ── */
// the fuse cut open: from a little left of the cut face, turning slowly right (≈ 12°)
const SEC_A = { ...VIEW.section, d: 44, az: -2, el: 4 };
const SEC_B = { ...VIEW.section, ...T(onAxis(30, 50)), d: 38, az: -14, el: 9 };
// the shell in its gun tube (the tube at 40° elevation), and the camera flying with it out of the muzzle
const TUBE = { ...VIEW.barrel, ...T(onAxis(16, 50)), d: 145, az: -14, el: 8, shift: 0 };
const FLY = { ...VIEW.barrel, ...T(onAxis(150, 50)), d: 150, az: -20, el: 8 };
// the locks, close: the sleeve's slide, then the arms (model journal: d 26, shift 0)
const LOCK_A = { ...VIEW.section, ...T(onAxis(LOCKS, 50)), d: 26, az: -6, el: 6, shift: 0 };
const LOCK_B = { ...LOCK_A, d: 24, az: -14, el: 9 };
const LOCK_C = { ...LOCK_A, d: 31, az: -20, el: 10 };
// the whole shell, spinning
const SPIN = { ...VIEW.whole, az: -30, el: 14 };
/* ── in the crate (tilt 90) ── */
const CRATE = { ...VIEW.crate, d: 85, az: -25, el: 42 };
const CRATE_IN = { ...VIEW.crate, ...T(onAxis(LOCKS - 1, 90)), d: 40, az: -22, el: 34, dof: 6 };
/* ── the field ── */
const DUSK = { ...VIEW.dusk, tx: -200, ty: 250, d: 2200, el: 3 };
// looking down onto the field (the bright haze of the horizon leaves the top slot: the figure stays readable)
const DUSK_IN = { ...VIEW.dusk, tx: -60, ty: 100, d: 1100, az: 12, el: 16 };
const DUSK_ON = { ...VIEW.dusk, tx: 0, ty: 20, d: 300, az: 8, el: 28 };
const GROUND = { ...VIEW.ground, d: 170, ty: -28 };
const GROUND_OUT = { ...VIEW.ground, tx: 0, ty: -22, d: 360, az: 8, el: 4 }; // the shell stays at the middle, the surface and the tractor come into the top

export default function acte2b({ D }) {
  // (10/12, Merwan: « plein de vibrations… quand elles sont inutiles on n'en veut pas, ça fait slop IA ») — no punch-in, no shake on a word
  const { tl, cut, shot, path, st, now, chip } = D;
  const t = D.times({
    tosection: "tosection", dort0: "principe:dort", pas: "principe:Pas",
    totube: "principe:seul", tir: "principe:tir", reveille: "reveille", fusee: "principe:fusée",
    tolocks: "principe:L'accélération", recule: "recule", rotation: "rotation", ecarte: "ecarte", autres: "principe:autres",
    milliers: "milliers", tours: "principe:tours", torepos: "torepos",
    verrous: "repos:verrous", bloquent: "bloquent", route: "route", dort: "dort", dortEnd: "repos:dort$",
    guerre: "guerre", milliard: "milliard", sur: "repos:sur", quatre: "unsur4", pas2: "repos:pas",
    tien: "repos:tien", armer: "armer", puis: "repos:puis", champ: "champ", tozero: "tozero",
  });

  /* ───────────── « Pourquoi il dort jusque-là ? Pas d'interrupteur » — the fuse cut open ───────────── */
  cut(t.tosection, SET.BENCH, SEC_A, { ...BENCHED, tilt: 50, section: 1, rust: 1, warn: 0, spin: 0 });
  path([[t.tosection, SEC_A], [t.totube - 0.1, SEC_B]], { to: "rest" });
  st(t.tosection + 0.25, 0.5, { litLocks: 0.8 }, "power2.out"); // what keeps it asleep: the heart

  /* ───────────── « seul le tir réveille sa fusée » — in the gun tube ───────────── */
  const tube = t.totube - 0.1;
  cut(tube, SET.BENCH, TUBE, {
    ...BENCHED, tilt: 50, barrel: 1, rust: 1, warn: 0, spin: 0, fx: onAxis(20, 50)[0], fy: onAxis(20, 50)[1], fz: 0, fs: 42, grid: 0.06,
  });
  st(t.tir - 0.02, 0.06, { flash: 1 }, "power2.out");
  st(t.tir + 0.04, 0.26, { flash: 0 }, "power2.in");
  st(t.tir, 1.0, { bore: 130 }, "power2.in");
  shot(t.tir, 1.0, FLY, "power2.in"); // the camera flies with the shell
  st(t.fusee - 0.1, 0.3, { litFuse: 1 }, "power2.out");
  st(t.tir, t.tolocks - 0.1 - t.tir, { spin: 1.4 }, "power2.in"); // the rifling sets it turning

  /* ───────────── « L'accélération fait reculer un verrou » — the locks, close ───────────── */
  const locks = t.tolocks - 0.1;
  cut(locks, SET.BENCH, LOCK_A, { ...BENCHED, tilt: 50, section: 1, rust: 1, warn: 0, spin: 1.4, litLocks: 1 });
  path([[locks, LOCK_A], [t.recule + 0.4, LOCK_B], [t.ecarte + 0.3, LOCK_C], [t.milliers - 0.2, { ...LOCK_C, d: 34, az: -24 }]]);
  st(t.recule, 0.35, { setback: 1 }, "power2.in");
  chip("chip-recule", null, 96, 470, t.recule + 0.06, t.rotation - 0.3);
  st(locks, t.rotation - locks, { spin: 2.8 }, "none");

  /* ───────────── « La rotation écarte les autres » ───────────── */
  st(t.rotation, t.milliers - 0.2 - t.rotation, { spin: 5.5 }, "power1.in");
  st(t.ecarte, 0.5, { swing: 1 }, "power2.out");
  chip("chip-ecarte", null, 96, 470, t.ecarte + 0.08, t.milliers - 0.25);

  /* ───────────── « des milliers de tours par minute » — the whole shell, spinning ───────────── */
  shot(t.milliers - 0.2, t.torepos - t.milliers + 0.2, SPIN, "sine.inOut", LOCK_C.d + 3);
  st(t.milliers - 0.1, 0.55, { section: 0, litLocks: 0 }, "power2.inOut");
  st(t.milliers - 0.2, t.torepos - t.milliers + 0.2, { spin: 15 }, "power1.in");

  /* ───────────── « Avant le tir, ses verrous la bloquent : en route, elle dort » — the crate ───────────── */
  cut(t.torepos, SET.BENCH, CRATE, { ...BENCHED, tilt: 90, crate: 1, section: 1, rust: 0, warn: 0, spin: 0, setback: 0, swing: 0 });
  // (retouche 09/12: at 40.0 « ses verrous, là » the locks were specks at the right edge → on the locks by « verrous »)
  path([[t.torepos, CRATE], [t.verrous + 0.3, { ...CRATE_IN, d: 50, az: -27, el: 38 }], [t.dortEnd, CRATE_IN]], { to: "rest" });
  st(t.verrous, 0.4, { litLocks: 1 }, "power2.out");
  chip("chip-dort", null, 96, 470, t.bloquent + 0.02, t.dortEnd);
  // (retouche 09/12: rattle 1 jolted the close frame up to the 1916 cut — parasite 41.60, jolt 41.5; softer, and still
  // by « elle dort »)
  st(t.route - 0.12, 0.2, { rattle: 0.4 }, "sine.out");
  st(t.dort - 0.4, 0.35, { rattle: 0 }, "sine.inOut");

  /* ───────────── « En 14-18, près d'un milliard d'obus sont tirés. Jusqu'à un sur quatre ne part pas » ───────────── */
  const dusk = t.guerre - 0.24; // « En » 14-18
  cut(dusk, SET.FIELD, DUSK, { ...STAGED, dusk: 1, tractor: 0, rust: 0, sink: -3000, warn: 0, engine: 0, advance: 0 });
  // (retouche 09/12: « ne part pas » showed an empty hole at d 300–480 → closer, on our shell going in)
  path([[dusk, DUSK], [t.sur - 0.6, DUSK_IN], [t.quatre + 0.1, { ...DUSK_ON, d: 240, ty: 10, el: 18 }], [t.pas2 + 0.44, { ...DUSK_ON, d: 150, ty: 4, el: 18 }]]);
  st(dusk + 0.3, t.sur - 0.1 - dusk - 0.3, { fall: 1 }, "none"); // three fall and burst, one after the other
  now(t.quatre - 0.5, { sink: -700 }); // (above the frame)
  now(t.quatre - 0.22, { sink: -140 }); // (just above the frame)
  st(t.quatre - 0.22, 0.22, { sink: -6 }, "none"); // the fourth: ours — it streaks in…
  st(t.quatre, t.pas2 + 0.3 - t.quatre, { sink: 5 }, "power2.out"); // …and plunges, half in the earth: no fire, nothing
  keyFigure(tl, { at: t.milliard - 0.14, hideAt: t.sur - 0.62, value: 1, prefix: "≈ ", unit: "milliard d'obus tirés", kicker: "En 14-18", tone: "ink", count: 0 });
  keyFigure(tl, { at: t.sur - 0.25, hideAt: t.tien - 0.5, value: 1, count: 0, unit: "sur quatre n'explose pas", kicker: "Jusqu'à", tone: "ink" }); // ink: signal on the dusk field fell under 3:1 (check, 46 s)

  /* ───────────── « Le tien a pu s'armer… puis attendre, sous ton champ » — asleep in the ground ───────────── */
  const ground = t.tien - 0.2;
  cut(ground, SET.FIELD, GROUND, { ...STAGED, cut: 1, sink: 40, dusk: 1, rust: 0, warn: 0.4, engine: 1, advance: -700 });
  chip("chip-arme", null, 96, 470, t.armer + 0.01, t.puis + 0.1);
  st(t.puis, 0.9, { dusk: 0 }, "sine.inOut"); // the days pass
  st(t.puis, 1.0, { rust: 1 }, "sine.inOut");
  st(ground, t.tozero - ground, { advance: -300 }, "none"); // the tractor comes, ploughing
  shot(t.puis, t.tozero - t.puis, GROUND_OUT, "sine.inOut", GROUND.d);
  // the seam: act 3 cuts to the field here; STAGED does not say `sink` / `warn` — give the shell back to its furrow
  // (act 3's own cut, built after this file, wins if it says them)
  now(t.tozero, { sink: 0, warn: 0.3 });
}
