// 02 · AUTOPSIE — from « …on l'ouvre » to the cut of act 3 (tobench → tozero). Three places, three cuts, and inside
// each place ONE move of the camera (D.path: it passes through each pose without stopping on it).
//
// THE BENCH, the card alone (a cut from your pocket: the same card, the same size in the picture).
//   « …on l'ouvre. »               on « on » the card comes apart: five sheets, the module and the chip lifted
//   « Pas de pile. »               the whole exploded view: five sheets, nothing between them. « Entre les couches · Pas de pile »
//   « Un fil fait le tour de la carte : la bobine. »   the sheets over the inlay turn to glass; a head of light runs
//                                  round the card along its edge, turn after turn, and the whole coil glows on
//                                  « bobine »; the camera comes down onto its corner. « La bobine »
//   « Elle nourrit le module doré… »   the current: dashes run along the wire up to the gold module; the camera
//                                  follows them to it. « Huit contacts · Le module doré »
//   « …et au cœur, la puce. »      under the lifted module, alone on its pool: the chip wakes on « puce ». « La puce »
//                                  (eclate$: everything lit — the coil, the current, the chip — the cover's state)
// THE PRINCIPLE, on the bench (a cut: the lit chip → the whole card under the terminal, two coils face to face).
//   « Le terminal fait osciller un champ magnétique »   the two coils named; the field grows out of the terminal's
//                                  face on « osciller » and turns back once a second
//   « plus de 13 millions de fois par seconde. »        it races until it blurs, the counter runs to 13 560 000 on
//                                  « seconde », then the field comes back to its slow strobe
//   « Et un champ qui bouge fait naître un courant dans ta bobine. »   the light runs round the card's coil, the
//                                  dashes start; the camera comes down onto the card
//   « Ce courant nourrit ta puce. »     the dashes reach the module, the chip wakes on « puce »
// THE REST, back in the tram (a cut: the lit card → the same card asleep in your pocket; the tram runs again).
//   « Loin d'un terminal, ta carte dort. »   the card dark, its night-light; behind it the rings die short of it
//   « Elle ne parle jamais la première. »     the camera turns round to the pair in profile: only the terminal's
//                                  rings go out, the card says nothing
//   « Elle ne répond qu'à environ 4 centimètres. »   the ruler: its reach (veille) ends at 4, the field dies there
//   « Le terminal est à 10. »      the card's mark at 10: the empty gap from 4 to 10 reads. Act 3 cuts from there.
//
// The header reads `gap` (main.js): 10 cm (ink) on the bench and at rest, 3 cm (signal) for the principle.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, BENCHED, STAGED, PAIR, POCKET, CARD } from "./world.js";

const [PX, PY, PZ] = POCKET.at;
const SPEED = 3; // metres the tram runs per second of film (act 1's pace)
const OSC = 13560000; // 13.56 MHz, the field's reversals per second (the chip's span says it)

/* ── the bench: the card comes apart, then the camera goes from part to part (ONE path) ── */
const OPEN0 = VIEW.benchWhole; // the card whole, front up, at three quarters
const OPEN1 = { tx: 0, ty: 2.2, tz: 0, d: 43, az: -40, el: 24 }; // « …l'ouvre » (the sheets rising)
const SHEETS = { ...VIEW.exploded, az: -46, el: 17 }; // « Pas de pile. » the five sheets, nothing between them
const ROUND = { tx: 0.2, ty: CARD.explode.inlay, tz: 0.2, d: 41, az: -36, el: 46, shift: 110 }; // « …fait le tour de la carte »
const COIL = { ...VIEW.coilClose, d: 18, az: -26, el: 38 }; // « …la bobine. » its turns along the edge
const MODULE = { ...VIEW.moduleClose, az: -46 }; // « …le module doré… »
const CHIP = { ...VIEW.chipClose, d: 9.5, az: -52, el: 22, shift: 30 }; // (shift 120 put the module under the header) // « …la puce. »

/* ── the principle: two coils face to face (VIEW.pair at el 5 burnt the card into a white bar: higher, and from the side) ── */
const PAIR0 = { tx: 0, ty: 2.3, tz: -0.4, d: 38, az: -24, el: 22, fov: 28, shift: 120, side: 0, roll: 0, drift: 0.3, dof: 0 };
const PAIR1 = { d: 36, az: -17, el: 20 }; // « …osciller un champ magnétique »
const PAIR2 = { d: 34, az: -11, el: 19 }; // « …de fois par seconde »
const CARDCOIL = { tx: 0.4, ty: 1.2, tz: -0.2, d: 34, az: -6, el: 26 }; // « …un courant dans ta bobine »
const CARDCHIP = { tx: CARD.module.x, ty: 0.6, tz: -CARD.module.y, d: 18, az: -20, el: 28 }; // « …nourrit ta puce »

/* ── the rest: back in the tram, round your card to the pair in profile ── */
const POCK0 = { ...VIEW.pocket, az: -158, el: 9 }; // « Loin d'un terminal, ta carte dort. »
const POCK1 = { d: 52, az: -175, el: 11 };
// VIEW.profile (az 101) sees the card edge-on, a white bar beside a keypad: from your left-front at three quarters
// instead (az 138 → 130, written −222 → −230: the short way round), the terminal left, the gap, your card right;
// aimed between the reach mark and the card, `side` keeps the card off the buttons' strip
// (retouche 21/11: d × 1.16 — at d 40–42 the card's corner went ≈ 40 px into the buttons' strip, x > 905; and a CUT
// to it, a few frames before « Elle ne parle… »: the turn from the pocket swept a white slab across the frame, 38.4–39.6)
const PROF0 = { tx: PX, ty: PY + 0.5, tz: PZ + 3.5, d: 55, az: -222, el: 12, fov: 36, shift: 130, side: 50, dof: 0 }; // « Elle ne parle… »
const PROF1 = { d: 49.5, az: -226, el: 15.5 }; // « …environ 4 centimètres »
const PROF2 = { d: 46.5, az: -230, el: 18 }; // « Le terminal est à 10. »

export default function acte2({ D, world }) {
  const { tl, st, cut, path, punch, follow, show, hide } = D;
  const t = D.times({
    ouvre: "ouvre", tobench: "tobench", explode: "explode", ouvreEnd: "ouvre$",
    pas: "eclate", nopile: "nopile", un: "eclate:un", fil: "fil", carte: "eclate:carte", bobine: "bobine", bobEnd: "eclate:bobine$",
    elle: "eclate:elle", module: "module", et: "eclate:et", coeur: "coeur", puce: "puce", eclEnd: "eclate$",
    toprincipe: "toprincipe", terminal: "principe:terminal", osciller: "osciller", magn: "principe:magnétique",
    plus: "principe:plus", millions: "millions", millEnd: "principe:millions$", seconde: "principe:seconde", secEnd: "principe:seconde$",
    et2: "principe:et", bouge: "bouge", courant: "courant", bobine2: "principe:bobine", ce: "principe:ce", puce2: "principe:puce",
    torepos: "torepos", loin: "repos", terminal3: "repos:terminal", dort: "dort", elle3: "repos:elle", premiere: "premiere",
    repond: "repos:répond", quatre: "repos:4", le: "repos:le", dix: "dix", tozero: "tozero",
  });
  setAct(tl, 2, t.ouvre);
  const A = { card: world.card.A, term: world.term.A };
  /** A label shown more than once with the same anchor (one follow per label: the last one placed wins). */
  const label = (id, anchor, dx, dy, spans) => {
    follow(id, anchor, dx, dy);
    for (const [from, to] of spans) {
      show(`#${id}`, from, 0.2);
      hide(`#${id}`, to, 0.12);
    }
  };

  /* ═════════════ THE BENCH — « …on l'ouvre. » ═════════════ */
  cut(t.tobench, SET.BENCH, OPEN0, { ...BENCHED, gap: PAIR.rest });
  path([
    [t.tobench, OPEN0],
    [t.ouvreEnd, OPEN1],
    [t.nopile + 0.1, SHEETS],
    [t.carte, ROUND],
    [t.bobine + 0.2, COIL],
    [t.module + 0.05, MODULE],
    [t.puce, CHIP],
    [t.toprincipe, { d: 8.6, az: -55 }],
  ]);
  st(t.explode, 1.2, { explode: 1 }, "power2.inOut"); // ON « on »

  /* « Pas de pile. » — five sheets, nothing between them */
  D.chip("chip-nopile", null, 400, 455, t.nopile, t.fil - 0.1); // (top right: the stack fills the width below)

  /* « Un fil fait le tour de la carte : la bobine. » — the sheets over it turn to glass, the light runs round */
  st(t.un - 0.15, 0.5, { cardSee: 1 }, "sine.inOut");
  st(t.fil, t.bobine - t.fil, { coil: 1 }, "power2.in"); // the first turn slow enough to follow (0.8 s), then the rest fills
  st(t.bobine - 0.06, 0.35, { litCoil: 1 }, "sine.out");
  punch(t.bobine, 0.06);
  D.chip("chip-bobine", A.card.coil, -240, -320, t.bobine, t.elle - 0.08);

  /* « Elle nourrit le module doré… » — the current runs along the wire up to the module */
  st(t.elle - 0.05, 0.6, { flow: 1 }, "sine.out");
  st(t.module - 0.1, 0.4, { litCoil: 0, litModule: 1 }, "sine.inOut");
  D.chip("chip-module", A.card.module, -170, -330, t.module, t.et - 0.05);

  /* « …et au cœur, la puce. » — the chip wakes on its word (eclate$: all of it lit) */
  st(t.puce - 0.05, 0.35, { chip: 1, litModule: 0, litChip: 1 }, "sine.out");
  punch(t.puce, 0.06, { hold: 0.16, down: 0.45 });
  label("chip-puce", A.card.chip, 90, -150, [[t.puce, t.toprincipe - 0.15], [t.puce2, t.torepos - 0.14]]);

  /* ═════════════ THE PRINCIPLE — two coils face to face ═════════════ */
  cut(t.toprincipe, SET.BENCH, PAIR0, {
    ...BENCHED, explode: 0, term: 1, termSee: 1, field: 0, gap: PAIR.zero, cardSee: 0.6, chip: 0.08, pool: 0.05, wave: 0, // (cardSee 0.85 on the pool: a white slab)
  });
  path([
    [t.toprincipe, PAIR0],
    [t.magn, PAIR1],
    [t.seconde, PAIR2],
    [t.courant + 0.2, CARDCOIL],
    [t.puce2, CARDCHIP],
    [t.torepos, { d: 16.5, az: -24 }],
  ]);
  st(t.terminal - 0.05, 0.35, { litCoilT: 1 }, "sine.out");
  D.chip("chip-bob-t", A.term.coil, -470, -150, t.terminal, t.millEnd);
  st(t.toprincipe + 0.65, 0.35, { litCoil: 1 }, "sine.out");
  D.chip("chip-bob-c", A.card.centre, -430, 110, t.toprincipe + 0.7, t.bouge - 0.1);

  /* « Le terminal fait osciller un champ magnétique » — the field grows out of its face and turns back, slowly */
  st(t.osciller - 0.08, 0.6, { field: 1 }, "sine.out");
  st(t.osciller + 0.4, 0.5, { litCoilT: 0, litCoil: 0 }, "sine.inOut");
  D.chip("chip-champ", null, 96, 470, t.osciller, t.plus - 0.14); // (act 1 places it there too)

  /* « plus de 13 millions de fois par seconde. » — it races into a blur, then back to its slow strobe.
     `wave` (cycles): 7 cycles a frame in the blur (210 per second), so the sixteen instants of the shutter melt it.
     The middle speeds are NEVER crossed (retouche 21/11): from 0.25 to 2 cycles a frame the field's sign flips on lone
     frames (the draft's parasite at 30.37). So the strobe quickens only to ≈ 0.15 cycle a frame (a sign holds ≥ 3
     frames), jumps into the blur on « millions$ » (13 000 000 on the counter), and drops back from it on « seconde$ ». */
  const race0 = t.plus + 0.08;
  const BLUR = 210; // cycles per second in the blur
  const w1 = 1.6; // power2.in over ≈ 0.77 s: it lands at ≈ 4 cycles/s
  const w2 = w1 + BLUR * (t.secEnd - t.millEnd);
  st(race0, t.millEnd - race0, { wave: w1 }, "power2.in");
  st(t.millEnd, t.secEnd - t.millEnd, { wave: w2 }, "none");
  st(t.secEnd, 0.6, { wave: w2 + 1.2 }, "power2.out"); // leaves at 4 cycles/s: back to the slow strobe
  punch(t.millions, 0.06);
  D.chip("chip-osc", null, 60, 470, t.plus, t.bouge - 0.25); // (span + figure ≈ 920 px wide: from x 60)
  const grow = (u) => Math.round(Math.pow(10, 7.11394 * u)); // 1 → 13 000 000
  const group = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  D.readout("osc-v", (time) => {
    let n = OSC;
    if (time < t.millEnd) n = grow(Math.min(1, Math.max(0, (time - t.plus) / (t.millEnd - t.plus))));
    else if (time < t.seconde) n = 13000000 + Math.round(((time - t.millEnd) / (t.seconde - t.millEnd)) * 560000 / 1000) * 1000;
    return group(n); // (the figure alone: « … fois par seconde » ran the chip past the right edge)
  });

  /* « Et un champ qui bouge fait naître un courant dans ta bobine. » — the light runs round the card's coil, the dashes start */
  D.chip("chip-courant", null, 96, 470, t.bouge, t.ce - 0.15);
  st(t.courant - 0.1, 0.9, { coil: 1 }, "sine.inOut");
  st(t.courant + 0.1, 0.7, { flow: 1 }, "sine.out");

  /* « Ce courant nourrit ta puce. » — the dashes reach the module, the chip wakes on « puce » */
  st(t.puce2 - 0.05, 0.35, { chip: 1, litChip: 1, litModule: 1 }, "sine.out"); // (the chip is IN the module: the module glows with it)

  /* ═════════════ THE REST — back in the tram, the bag at 10 cm ═════════════ */
  cut(t.torepos, SET.TRAM, POCK0, { ...STAGED, gap: PAIR.rest, press: 0.5, typing: 1, cardSee: 0.6, you: 0.35, wave: 0 });
  st(t.torepos, t.tozero - t.torepos, { run: `+=${SPEED * (t.tozero - t.torepos)}` }, "none"); // the tram runs again
  const toprof = t.elle3 - 0.1; // (retouche 21/11) the cut to the pair, three frames before « Elle ne parle… »
  path([
    [t.torepos, POCK0],
    [t.dort, POCK1],
    [toprof, { d: 51, az: -181 }],
  ]);
  cut(toprof, null, PROF0, { bag: 0.25, you: 0.2 }); // (the bag's wall, a white slab over the ruler, goes on the cut)
  path([
    [toprof, PROF0],
    [t.quatre, PROF1],
    [t.tozero, PROF2],
  ]);

  /* « Loin d'un terminal, ta carte dort. » — the card dark, its night-light; the rings die short of it */
  D.chip("chip-tpe", null, 96, 470, t.terminal3, t.dort - 0.14); // (act 1 places it there too)
  D.chip("chip-dort", null, 96, 470, t.dort, t.premiere - 0.14); // (top slot: the card and the terminal fill the frame)

  /* « Elle ne parle jamais la première. » — round to the profile: only the terminal's rings go out */
  // (the bag and you: set on the cut to the pair, `toprof` — retouche 21/11)
  D.chip("chip-premiere", null, 96, 470, t.premiere, t.repond - 0.1);

  /* « Elle ne répond qu'à environ 4 centimètres. » — the ruler: the reach (veille) ends at 4, the field dies there */
  st(t.repond - 0.25, 0.5, { ruler: 1 }, "sine.out");
  D.chip("chip-quatre", A.term.limit, -20, -110, t.quatre, t.tozero - 0.14);

  /* « Le terminal est à 10. » — the card's mark at 10: the gap from 4 to 10 is empty */
  D.chip("chip-dix", A.term.card, -260, 70, t.dix, t.tozero - 0.14);
  punch(t.dix, 0.06, { hold: 0.12, down: 0.36 });
}
