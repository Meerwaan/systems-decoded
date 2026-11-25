// 03 · RÉPONSE — from « Secousse » to « la tienne » (tozero → toverdict). IN CUTS: one shot per breath, five shots,
// each one moving (a path through its keys, never stopping); the strong moment (« Elle freine le champ ») is seen
// whole, no cut on it — the camera that was closing in goes on closing in, and takes the knock.
//
// A · YOUR LEFT HIP (a cut: the pair at rest → the same pair, wider; tram journal, « la secousse »)
//   « Secousse. »                 the tram brakes: every body leans, the camera takes the knock
//   « Le sac s'écrase contre toi. »  10 → 3 cm from « sac » to « toi »: the bag crushed on your hip, the header turns
//                                 signal as it passes 4; the camera closes on the hip. « Toi », « Son sac »
// B · THE RULER (a cut: the hip → the pair in profile, the ruler between them)
//   « 3 centimètres. »            the card's mark at 3, inside the reach (veille, 0 → 4). « 3 centimètres »
//   « Le champ traverse ta poche. »  the camera turns toward the front of the card: the rings go through the glass
//                                 pocket and reach the card. « Le champ · traverse ta poche »
//   « Ta bobine s'allume. »       the light runs round the coil, turn after turn (≥ 1 s). « Ta bobine s'allume »
// C · THE MODULE (a cut in on the same axis: the coil → the module)
//   « Ta puce s'éveille. »        the current runs to the module, the chip's aura wakes round the gold. « Ta puce · s'éveille »
// D · THE TWO COILS (a cut out: the module → the pair, the terminal's housing smoked)
//   « Le terminal dicte le montant. »  the train of pulses runs from its face to the card. « Le terminal · dicte le montant »
//   « Elle répond sans émettre. »  nothing leaves the card. « Ta carte · n'émet rien »
//   « Elle freine le champ. »     THE ANSWER: the terminal's field dips in sharp jolts at its coil, the card's coil
//                                 pulses with them; the camera keeps closing in and takes a knock
//   « Par à-coups. »              the bits read line up on the screen. « Elle freine son champ · par à-coups »
//   « Payé. »                     the tick, veille. « Payé »
// E · THE TRAM FROM ABOVE (a cut: the pair → the whole tram, the same card)
//   « Dans la rame, une seule carte s'allume : la tienne. »  twenty pockets, twenty dark cards come on « rame »; yours
//                                 alone lit; the camera comes down toward it. « Une seule carte · la tienne »
//
// The tram brakes the whole act: the street slows from 3 m/s to a stop at the verdict (fin.js opens on the quay).
// `mood` stays 1 (signal). The labels: one in the top slot at a time; each names what it sits on.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, STAGED, PAIR, POCKET } from "./world.js";

const [PX, PY, PZ] = POCKET.at;
const SPEED = 3; // m of street per second of film (act 1's)

/* ── A · your left hip (tram journal: the bag crushed on your hip reads at az −160, d 150) ── */
// (retouche: closer and from behind-left, the gap axis across the frame — 10 → 3 cm reads, bag and terminal ≥ 35 %)
const HIP0 = { tx: -224, ty: 90, tz: 40, d: 100, az: -128, el: 10, fov: 40, shift: 130, side: 0, roll: 0, drift: 0.3, dof: 0 };
const HIP1 = { d: 94, az: -125, el: 9 }; // after the knock
const HIP2 = { tx: -224, ty: 88, tz: 37, d: 80, az: -118, el: 8 }; // « …contre toi. »

/* ── B · the ruler, then the front of the card (the ruler runs along z at x ≈ PX + 4.6, the card's mark at 3) ── */
// (at az 104 the card's front, raking, burnt white over the ruler: nearly edge-on it is a thin bar at its mark)
// (retouche: act 2's three quarters, « …environ 4 centimètres » — the card's face, the ruler and the terminal)
const RULER = { tx: PX + 2, ty: PY + 0.5, tz: PZ + 1.5, d: 38, az: 134, el: 16, fov: 36, shift: 130, side: 0, roll: 0, drift: 0.3, dof: 0 };
const POCHE = { tx: PX + 1, tz: PZ + 1, d: 46, az: 130, el: 13 }; // pulled back: the glass pocket round the card
const COIL = { tx: PX, ty: PY + 0.5, tz: PZ + 1, d: 26, az: 127, el: 14 };
const COIL2 = { d: 24.5, az: 132, el: 15 };

/* ── C · the module, on the same axis, close ── */
const MOD0 = { tx: PX + 2.63, ty: PY + 0.3, tz: PZ, d: 13, az: 134, el: 15, fov: 32, shift: 110, side: 0, roll: 0, drift: 0.3, dof: 8 };
const MOD1 = { d: 11.5, az: 140, el: 17 };

/* ── D · the two coils (VIEW.macro, a little wider to start; the camera closes in through the answer) ── */
const MAC0 = { ...VIEW.macro, d: 27, az: 125, el: 13 };
const MAC1 = { d: 25, az: 130, el: 14 }; // « …le montant. »
const MAC2 = { d: 24.5, az: 135, el: 15 }; // « …sans émettre. »
const MAC3 = { d: 24, az: 140, el: 16 }; // « Elle freine le champ. » (closer, the terminal's screen and its bits leave the frame)
const MAC4 = { d: 23.5, az: 145, el: 17 }; // « Payé. »
const MAC5 = { d: 23.2, az: 147, el: 17 };

/* ── E · the whole tram from above, coming down toward your card ── */
// (retouche: VIEW.rame read nothing at 270 px — closer, a few passengers round you, your card the nearest)
// (from behind you, through your glass body: your card in the foreground, the passengers ahead and their dark cards)
const RAME0 = { ...VIEW.rame, tx: -190, ty: 88, tz: 18, d: 210, az: -125, el: 28, fov: 60 };
const RAME1 = { tx: -205, ty: 86, tz: 26, d: 150, az: -128, el: 26 };
const RAME2 = { tx: -212, ty: 85, tz: 30, d: 105, az: -132, el: 24 };

export default function acte3({ D, world }) {
  const { tl, st, now, cut, path, jolt, punch, chip, show, hide } = D;
  const t = D.times({
    sceneEnd: "scene$", torepos: "torepos",
    tozero: "tozero", zero: "zero", sac: "ecrase", toi: "zero:toi$",
    trois: "trois", troisEnd: "zero:centimètres$", champ: "zero:champ", traverse: "traverse", pocheEnd: "zero:poche$",
    bobine: "sallume", zeroEnd: "zero$",
    toreponse: "toreponse", puce: "eveille", eveilleEnd: "reponse:s'éveille$",
    terminal: "reponse:terminal", dicte: "dicte", montantEnd: "reponse:montant$",
    emettre: "emettre", emettreEnd: "reponse:émettre$", trigger: "trigger", freine: "reponse:freine",
    acoups: "acoups", paye: "paye", payeEnd: "reponse:payé$",
    dans: "reponse:dans", rame: "rame", carte: "reponse:carte", sallume: "reponse:s'allume", tienne: "tienne",
    toverdict: "toverdict",
  });
  setAct(tl, 3, t.zero);
  const A = { card: world.card.A, term: world.term.A, tram: world.tram.A };
  const B = { brake: 0.3 }; // the tram brakes the whole act: a cut keeps the bodies leaning
  const toB = t.trois - 0.3; // the ruler, a few frames before « 3 »
  const toD = t.terminal - 0.24; // the two coils, three frames before « Le terminal »
  const toE = t.dans - 0.11; // the tram from above, three frames before « Dans »

  // the street: where act 2 left it (it runs again from « torepos »), then braking to a stop at the verdict
  const run0 = SPEED * (t.sceneEnd + 0.2) + SPEED * (t.tozero - t.torepos);
  const braking = t.toverdict - t.tozero;
  st(t.tozero, braking, { run: run0 + (SPEED * braking) / 2 }, "power1.out"); // leaves at 3 m/s, lands at 0

  /* ═════════════ A · « Secousse. » « Le sac s'écrase contre toi. » ═════════════ */
  cut(t.tozero, SET.TRAM, HIP0, { ...STAGED, gap: PAIR.rest, press: 0.5, typing: 1, run: run0 });
  path([
    [t.tozero, HIP0],
    [t.zero + 0.55, HIP1],
    [toB, HIP2],
  ]);
  st(t.zero - 0.02, 0.25, { brake: 1 }, "power2.out");
  st(t.zero + 0.23, 0.9, { brake: 0.3 }, "sine.inOut");
  jolt(t.zero, 0.4, 0.45);
  // 10 → 3 cm from « sac » to « toi »: the header reads it, signal as it passes 4
  st(t.sac, t.toi - t.sac, { gap: PAIR.zero, press: 1 }, "power2.in");
  show("#chip-toi", t.zero + 0.15, 0.2); // (act 1's anchors: shown, not placed again)
  hide("#chip-toi", toB - 0.14, 0.12);
  show("#chip-sac", t.sac - 0.04, 0.2);
  hide("#chip-sac", toB - 0.14, 0.12);

  /* ═════════════ B · « 3 centimètres. » « Le champ traverse ta poche. » « Ta bobine s'allume. » ═════════════ */
  // (nearly edge-on, the bag's wall and the pocket burn into a white column over the ruler: out, then back for « poche »)
  // (`bag` 0 hides the terminal with it: 0.06; the card's glass, raking, burns white too: opaque here, glass again for its coil)
  // (retouche: at act 2's three quarters the bag 0.25 and your body 0.2 burn nothing; the pocket stays, it is traversed)
  cut(toB, SET.TRAM, RULER, { ...STAGED, ...B, gap: PAIR.zero, press: 1, typing: 1, ruler: 1, bag: 0.25, you: 0.2, cardSee: 0.6 });
  st(t.champ - 0.4, 0.6, { you: 0.35 }, "sine.inOut"); // « ta poche »: your thigh round it
  path([
    [toB, RULER],
    [t.traverse - 0.1, POCHE],
    [t.bobine + 0.1, COIL],
    [t.toreponse, COIL2],
  ]);
  punch(t.trois, 0.05);
  // (the camera travels through B: its labels hold a fixed place, under the terminal's screen)
  chip("chip-trois", null, 96, 600, t.trois, t.troisEnd + 0.2);
  st(t.troisEnd + 0.1, 0.5, { ruler: 0 }, "sine.inOut"); // the ruler has said it: the rings and the pocket take the frame
  chip("chip-tissu", null, 96, 600, t.traverse, t.pocheEnd + 0.18);
  st(t.bobine - 0.04, 1.05, { coil: 1 }, "sine.inOut"); // the head of light, turn after turn (held over 1 s)
  chip("chip-allume", A.card.coil, -470, 140, t.bobine + 0.1, t.toreponse - 0.14);

  /* ═════════════ C · « Ta puce s'éveille. » ═════════════ */
  cut(t.toreponse, SET.TRAM, MOD0, { ...STAGED, ...B, gap: PAIR.zero, press: 1, typing: 1, coil: 1, bag: 0.25 });
  path([
    [t.toreponse, MOD0],
    [toD, MOD1],
  ]);
  st(t.toreponse + 0.02, 0.45, { flow: 1 }, "sine.out"); // the current runs to the module…
  st(t.puce - 0.04, 0.4, { chip: 1 }, "power2.out"); // …and the chip wakes on « puce »
  chip("chip-eveil", A.card.chip, 70, -200, t.puce, toD - 0.14);

  /* ═════════════ D · the two coils: « dicte », « sans émettre », « freine », « par à-coups », « Payé » ═════════════ */
  cut(toD, SET.TRAM, MAC0, { ...STAGED, ...B, gap: PAIR.zero, press: 1, typing: 1, coil: 1, flow: 1, chip: 1, termSee: 0.6 });
  path([
    [toD, MAC0],
    [t.montantEnd, MAC1],
    [t.emettre + 0.05, MAC2],
    [t.freine + 0.06, MAC3],
    [t.paye + 0.04, MAC4],
    [toE, MAC5],
  ]);
  // « Le terminal dicte le montant. » — the train of pulses, from « dicte » to the end of « montant »
  st(t.dicte - 0.04, t.montantEnd - t.dicte + 0.04, { pulse: 1 }, "none");
  // (the terminal's labels: one at a time, under its screen; the card's on the card)
  chip("chip-dicte", null, 96, 560, t.terminal, t.emettre - 0.14);
  // « Elle répond sans émettre. » — nothing leaves the card
  chip("chip-emet", A.card.centre, -250, -40, t.emettre, t.paye - 0.14);
  // « Elle freine le champ. » — THE ANSWER: seven jolts at ≤ 0.6 of `dip` per second, from the trigger to « Payé »
  st(t.trigger - 0.04, t.paye - 0.1 - (t.trigger - 0.04), { dip: 1 }, "none");
  // (retouche: qa « heurté » at 55,1 — the punch and the knock together; a slower punch, a lighter knock)
  punch(t.freine, 0.05, { up: 0.18 });
  st(t.freine + 0.03, 0.12, { shake: 0.12 }, "sine.out");
  st(t.freine + 0.15, 0.45, { shake: 0 }, "sine.inOut");
  // « Par à-coups. » — the bits read line up on the screen; their label comes with the answer (« Elle freine son champ »)
  chip("chip-acoups", null, 60, 560, t.freine, t.paye - 0.12); // (one line of ≈ 1000 px: see the journal, « À changer ailleurs »)
  // « Payé. »
  st(t.paye - 0.04, 0.2, { screen: 2 }, "power2.out");
  punch(t.paye, 0.05);
  chip("chip-paye", null, 96, 560, t.paye, toE - 0.14);

  /* ═════════════ E · « Dans la rame, une seule carte s'allume : la tienne. » ═════════════ */
  cut(toE, SET.TRAM, RAME0, {
    ...STAGED, ...B, gap: PAIR.zero, press: 1, typing: 1, coil: 1, flow: 1, chip: 1, screen: 2, dip: 1, cards: 0,
  });
  path([
    [toE, RAME0],
    [t.sallume, RAME1],
    [t.toverdict, RAME2],
  ]);
  st(t.rame - 0.04, 0.6, { cards: 1 }, "sine.inOut"); // twenty pockets, twenty dark cards
  st(t.sallume - 0.04, 0.4, { litCoil: 1 }, "sine.out"); // yours alone, lit
  punch(t.tienne, 0.06);
  // (retouche: every element named — the sleeping cards in the top slot (act 2's anchor), yours on it (act 1's anchor))
  show("#chip-dort", t.rame + 0.1, 0.2);
  hide("#chip-dort", t.tienne - 0.14, 0.12);
  show("#chip-carte", t.sallume + 0.04, 0.2);
  hide("#chip-carte", t.toverdict - 0.16, 0.12);
  chip("chip-tienne", null, 96, 470, t.tienne, t.toverdict - 0.16);
  void now;
}
