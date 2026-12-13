// La chute, ce que le film doit encore, les appels à l'action, la boucle (toverdict → la fin). docs/074-actes.md « fin.js »,
// docs/074-actes-maj.md, journal docs/journal/074-fin.md.
//   chute        the two PASSENGER doors side by side (never the driver's window: R21 5.8.2.9) — left, the hero (front
//                right) rises alone, meets the rod, the ECU flashes veille and it backs off; right, the plain door rises
//                only while its switch is held, and stops when it is let go. The account name lights on « bouton »
//   commentaire  your switch and your glass in ONE frame, into the low sun: held, it rises with the finger; let go, it
//                stops dead; one hard touch, it rises alone, meets the rod and backs off; then the duel (tirer / pousser)
//   like         the rear bench, the child sitting, the windows down
//   prochain     the cabin in its sun, a slow pull back, nothing of the subject moves — the last thing the film says
//   boucle       back to POSE0 / FIRST: the last frame IS the first
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, FIRST, POSE0, glassAt, ROD } from "./world.js";

const numbers = (state) => Object.fromEntries(Object.entries(state).filter(([k, v]) => typeof v === "number" && k !== "set"));
const T = (x, y, z) => ({ tx: x, ty: y, tz: z });

export default function fin({ D }) {
  const { tl, shot, cut, st } = D;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", pas: "pas", passagers: "chute:passagers", tenir: "chute:tenir", verdict: "verdict",
    chuteEnd: "chute$", tocta: "tocta", tenu: "comment:tenu", laches: "comment:lâches", coup: "comment:coup",
    recul: "comment:recul", commentaire: "comment:commentaire", qtire: "qtire", qpousse: "qpousse",
    like: "like", likeEnd: "like$", abo: "abo", prochain: "abo:prochain", aboEnd: "abo$", toloop: "toloop", rewind: "rewind",
  });
  const ROD_HIT = glassAt(ROD.y - ROD.r); // the glass's edge on the rod (≈ 0.80)
  const gapOf = (g) => Math.max(0, ROD.y - ROD.r - (93 + 42 * g)); // « Écart » to the rod, in cm (plan.js topY)

  /* ── CHUTE — the two passenger doors, side by side ── */
  cut(t.toverdict, SET.SCENE, VIEW.pair, {
    ...STAGED, slot: 0, strip: 1, kid: 0, kneel: 0, arm: 0, wrist: 0, hand: 0, pinch: 0, press: 0, xray: 0, card: 1,
    glass: 0.55, glass2: 0.55, rpm: 0, amps: 0.45, ref: 0.45, rod: 0, gap: gapOf(0.55), mood: 0,
  });
  // one move across the two doors (plan-séquence): both doors → the hero, three quarters, on its reversal → the plain door
  // and its lit switch on « tenir ». The hero's top (the rod) is kept under the title (shift −110)
  D.path([
    [t.toverdict, VIEW.pair],
    [t.passagers + 0.6, { ...T(74, 96, -40), d: 240, az: -112, el: 9, fov: 40, shift: -110 }],
    [t.tenir + 0.2, { ...T(74, 96, 22), d: 230, az: -90, el: 9, shift: -80 }],
    [t.tocta, { d: 222, az: -86 }],
  ]);
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.pas, swapAt: t.passagers - 0.05, hideAt: t.tocta - 0.42 });
  D.punch(t.pas, 0.05);
  // left (the hero, the front passenger door): the rod comes into the gap, the door's foot turns to glass on the ECU
  st(t.pas + 0.4, 0.3, { rod: 1, xray: 0.4 }, "sine.out");
  st(t.passagers - 0.1, 0.75, { glass: ROD_HIT, rpm: 1, amps: 0.9, gap: 0 }, "power1.in");
  st(t.passagers + 0.65, 0.12, { litECU: 1.6, rpm: 0 }, "none");
  st(t.passagers + 0.8, 0.55, { glass: ROD_HIT - 0.12, rpm: -1, litECU: 1, amps: 0.45, gap: gapOf(ROD_HIT - 0.12) }, "power2.out");
  st(t.passagers + 1.4, 0.2, { rpm: 0 }, "none");
  // right (the plain door, no reversal): it rises only while the switch is held, it stops dead when it is let go
  st(t.tenir - 0.3, 0.12, { lit2: 1 }, "power2.out");
  st(t.tenir - 0.25, t.chuteEnd + 0.25 - t.tenir, { glass2: 0.78 }, "none");
  st(t.chuteEnd, 0.06, { lit2: 0 }, "none");
  D.punch(t.verdict, 0.05, { hold: 0.16, down: 0.4 });
  D.verdict(t.verdict);

  /* ── COMMENTAIRE — your switch and your glass in one frame ── */
  const g0 = 0.5;
  // from the rear seat's side, into the low sun (contre-jour, as the first frame): the glass's edge against the bright window,
  // your hand on the switch below; `strip` 1 takes the front seat out of the way
  const COM = { ...VIEW.switch, ...T(70, 100, -62), d: 150, az: -95, el: 12, fov: 44, shift: 160, dof: 0 }; // retouche brouillon (rb/fin-2 V1): side-on, the sleeve comes in from the right edge at the hand's height, never across the bottom right; the hand above the captions
  cut(t.tocta, SET.SCENE, COM, {
    ...STAGED, slot: 0, strip: 1, kid: 0, kneel: 0, arm: 0, wrist: 0, hand: 1, handAt: 1, pinch: 0, press: 0, xray: 0, card: 1,
    glass: g0, glass2: 1, rpm: 0, amps: 0.45, ref: 0.45, rod: 0, litECU: 0, lit2: 0, gap: gapOf(g0), mood: 0,
  });
  // « Tenu » the first notch: the glass rises with the finger; « lâches » it lets go: the glass stops dead
  const g1 = g0 + 0.13;
  st(t.tenu - 0.08, 0.1, { press: 0.5, rpm: 0.8 }, "power2.out");
  st(t.tenu, t.laches - t.tenu + 0.05, { glass: g1, gap: gapOf(g1) }, "none");
  st(t.laches + 0.05, 0.06, { press: 0, rpm: 0 }, "none");
  // the rod comes into the gap in the breath; « coup »: the second notch, let go — the glass rises ALONE to the rod
  st(t.coup - 0.6, 0.3, { rod: 1 }, "sine.out");
  st(t.coup - 0.06, 0.08, { press: 1 }, "power3.out");
  st(t.coup + 0.25, 0.15, { press: 0 }, "power2.out");
  st(t.coup, 0.25, { xray: 0.4, rpm: 1 }, "sine.out");
  st(t.coup + 0.05, t.recul - t.coup - 0.1, { glass: ROD_HIT, amps: 0.9, gap: 0 }, "none");
  st(t.recul - 0.08, 0.1, { litECU: 1.6, rpm: 0 }, "none");
  st(t.recul + 0.04, 0.5, { glass: ROD_HIT - 0.12, rpm: -1, litECU: 1, amps: 0.45, gap: gapOf(ROD_HIT - 0.12) }, "power2.out");
  st(t.recul + 0.6, 0.2, { rpm: 0 }, "none");
  st(t.commentaire - 0.3, 0.6, { xray: 0, litECU: 0, rod: 0 }, "sine.inOut");
  // a slow drift round the door; for the duel the door goes down under the panel (y > 800)
  D.path([
    [t.tocta, COM],
    [t.coup, { d: 142, az: -90, ty: 103 }],
    [t.commentaire - 0.1, { d: 150, az: -82, shift: 150 }],
    [t.like - 0.14, { d: 160, az: -72, shift: 140 }], // the duel's panel stands over the window; the hand stays above the captions
  ]);
  duelCall(tl, { from: t.commentaire - 0.5, aAt: t.qtire, bAt: t.qpousse, to: t.like - 0.42, toneA: "veille", toneB: "veille" });

  /* ── LIKE — the rear bench, the child sitting, the windows down ── */
  // retouche brouillon (rb/fin-2 L1): from the cabin's left, a little behind the child: its profile against the bright window, the sun beyond (never lit face on)
  const BENCH = { ...VIEW.bench, ...T(45, 100, 66), d: 110, az: -80, el: 6, fov: 50, shift: 0 };
  cut(t.like - 0.12, SET.SCENE, BENCH, { ...STAGED, slot: 1, hand: 0, handAt: 0, pinch: 0, kid: 1, kneel: 0, arm: 0, wrist: 0, driver: 1, glass: 0.2, glass2: 0.2, rpm: 0, press: 0, rod: 0, xray: 0, mood: 0 });
  shot(t.like - 0.12, t.abo - t.like + 0.12, { ...BENCH, d: 97, az: -89, el: 4 }, "sine.inOut");
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} parents` });

  /* ── ABONNEMENT + PROCHAIN DOSSIER — the cabin in its sun, a slow pull back ── */
  // retouche passe 3: never the orbit to az 160 (a white disc at 65.0 s): a slow pull back over the bench
  shot(t.abo, t.toloop - t.abo, { d: 128, az: -86, el: 10 }, "sine.inOut"); // the same contre-jour, a slow pull back
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.prochain + 0.7, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* ── BOUCLE — back to the first frame ── */
  cut(t.toloop, SET.SCENE, { ...POSE0, d: POSE0.d * 1.15 }, { ...numbers(FIRST), glass: FIRST.glass - 0.03 });
  shot(t.toloop, t.rewind - t.toloop, { ...POSE0, d: POSE0.d * 1.05 }, "sine.inOut");
  D.loop({ at: t.toloop, rewindAt: t.rewind, fromD: POSE0.d * 1.05 });
}
