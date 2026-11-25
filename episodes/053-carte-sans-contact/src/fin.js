// La chute, ce que le film doit encore, les appels à l'action — et le prochain dossier en tout dernier (toverdict → the end).
//   chute        a cut back to the hook's own card (the tram at the stop, the street still): « Voilà son secret : » — the
//                camera pulls back out through the window, the passer-by on the quay raises his reader: its field dies
//                within 4 cm, a metre and a half from your card (« on ne te vole pas depuis le trottoir », struck on « pas »,
//                the account's name lights) · a cut to the two coils: on « presque la toucher » the bag closes the last
//                centimetres, and on « toucher » the field turns veille — it only lives in the gap — and the whole tram with it
//   commentaire  « Combien il peut te prendre ? » the hook's own frame on the screen, the masked digits racing again · the tick
//                on « 50 » (« 50 € par paiement »), « Ton code revient », then the camera backs off the screen to your card
//                (« Ta banque doit te rembourser ») and turns slowly round your pocket under the duel (« Dans un étui / Nue »)
//   like         a cut OUT, onto the quay: the doors open, the stranger gets off with his bag, your card goes back to sleep;
//                on « carte en poche » every pocket in the tram shows its card · ONE slow move from here to the loop
//   abonnement   the camera rises and backs away over the quay while the doors close: the next file over it, nothing of the
//                subject said again
//   boucle       a cut into the tram, the first frame's state (the street put back by the cut: nothing runs backward), the
//                camera glides to POSE0 — the last frame is the first
// A title or a panel has finished leaving BEFORE the cut that follows it. The tram stands at the stop from the verdict on:
// `run` is held where act 3 braked it to (the quay does not move with the street), until the loop's cut puts it back to 0.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, FIRST, POSE0, PAIR, POCKET, LOOK } from "./world.js";

const [PX, PY, PZ] = POCKET.at;
const SPEED = 3; // m of street per second of film (acts 1 and 3)
const CLOSE = { dof: LOOK.dof };

/* ── chute · the hook's card, lower (the title holds the top: its shade runs to y 840) ── */
const SECRET0 = { ...POSE0, shift: 20, drift: 0 };
const SECRET1 = { d: 36, az: -163, el: -9 }; // « …son secret : »
// across the window, from the side: you and your card on the left, the stranger's bag pressed on you, the window, and on
// the quay on the right the passer-by and his reader — the thief is the one against you, not the one outside
// (retouche: from low behind you, a long lens — your card on the left, the passer-by's reader on the right, the window
// between them, both under the title and above the subtitles; the crowd, which is not the point, gone)
// (looking almost along the line card → reader: the reader as big as the gap allows, ≈ 1.5 m behind your card)
const KERB = { tx: -214.5, ty: 99.5, tz: 109.5, d: 330, az: -168.5, el: -11.3, fov: 12, shift: -60, side: 0, roll: 0, drift: 0.3, dof: 0 };
const KERB2 = { d: 305, az: -168, el: -11.2 }; // a slow push: the reader grows
/* ── chute · the two coils at three quarters (the gap between their faces seen closing), lower: the title's shade ── */
// (retouche: az 110–124 saw the card nearly edge-on — its glass face burnt white; from az 126 on it stays dark, coils lit)
const TOUCH0 = { ...VIEW.macro, d: 31, az: 126, el: 22, shift: 40 };
const TOUCH1 = { d: 29, az: 129, el: 21 }; // « …presque »
const TOUCH2 = { d: 26.5, az: 132, el: 19 }; // « toucher »
const TOUCH3 = { d: 25.5, az: 134, el: 18 };
/* ── commentaire · act 1's « Combien… » frame, then back to your card ── */
const ASK0 = { tx: PX, ty: PY + PAIR.rise, tz: PZ + PAIR.zero, d: 33, az: -180, el: 10, fov: 30, shift: 120, side: 0, roll: 0, drift: 0.3, ...CLOSE };
const ASK1 = { d: 30, az: -176, el: 9 }; // « …prendre ? »
const ASK2 = { d: 27.5, az: -172, el: 9 }; // « …ton code » — from here the camera backs off the screen to your card, slowly (≈ 1.7 s)
// ONE slow orbit round your pocket, from « Ta banque » to the loop (≈ 2.7° a second): the wide shots of the tram, all glass,
// do not read at 270 px (planches p2, p3) — your card does. Each key lowers the card under the panel of the moment.
const BANK = { tx: PX, ty: PY, tz: PZ, d: 52, az: -162, el: 8, fov: 32, shift: 20 }; // « Ta banque… »: your card in your pocket
const DUEL1 = { d: 58, az: -155, el: 9, shift: -10 }; // « En commentaire » (the duel ends at y ≈ 717)
const DUEL2 = { d: 60, az: -149, el: 10, shift: -20 }; // « étui »
const LIKE1 = { d: 60, az: -143, el: 10, shift: -5 }; // « Like » (#net ends at y ≈ 660)
const LIKE2 = { d: 61, az: -138, el: 10, shift: -10 }; // « …carte en poche »
const ABO1 = { d: 64, az: -132, el: 11, shift: -60 }; // « prochain dossier » (#next ends at y ≈ 860)
const ABO2 = { d: 68, az: -124, el: 12, shift: -78 }; // « …d'explosif »
const ABO3 = { d: 71, az: -117, el: 13, shift: -82 }; // to the loop
/* ── boucle · in the tram, by your hip: the way back to POSE0 ── */
const LOOP0 = { ...POSE0, d: 50, az: -149, el: -2, shift: 140, drift: 0 };

export default function fin({ D, world }) {
  const { tl, st, cut, path, punch } = D;
  const t = D.times({
    sceneEnd: "scene$", torepos: "torepos", tozero: "tozero",
    toverdict: "toverdict", secret: "chute:secret$", on: "chute:on", verdict: "verdict", trottoir: "trottoir", kerbEnd: "chute:trottoir$",
    pour: "chute:Pour", presque: "presque", toucher: "toucher", chuteEnd: "chute$",
    tocta: "tocta", combien: "comment", prendre: "comment:prendre$", euros: "euros", paiement: "comment:paiement$",
    code: "code", vite: "comment:vite$", ta: "comment:Ta", banque: "banque", rembourser: "comment:rembourser$",
    commentaire: "commentaire", etui: "etui", nue: "nue",
    tolike: "tolike", like: "like", tram: "liketram", carte: "like:carte", likeEnd: "like$",
    toabo: "toabo", abo: "abo", prochain: "prochain", demolition: "demolition", tour: "tour", kilos: "kilos", effondre: "effondre", aboEnd: "abo$",
    toloop: "toloop",
  });
  const A = { tram: world.tram.A };
  // where act 3 braked the street to a stop (its own sum): the tram stands at the stop from here to the loop
  const RUN = SPEED * (t.sceneEnd + 0.2) + SPEED * (t.tozero - t.torepos) + (SPEED * (t.toverdict - t.tozero)) / 2;
  const STOP = { ...STAGED, run: RUN, quay: 1, nextStop: 0, arrive: 1 };
  const toKerb = t.on - 0.12; // across the window, three frames before « on ne te vole pas »
  const toTouch = t.pour - 0.15; // the two coils, a few frames before « Pour que… »

  /* ═════════════ CHUTE · « Voilà son secret : on ne te vole pas depuis le trottoir. » ═════════════ */
  const PAID = { gap: PAIR.zero, press: 1, typing: 1, screen: 2, coil: 1, chip: 1 };
  cut(t.toverdict, SET.TRAM, SECRET0, { ...STOP, ...PAID, you: FIRST.you });
  path([
    [t.toverdict, SECRET0],
    [toKerb, SECRET1],
  ]);
  retitle(tl, { showAt: t.toverdict + 0.2, strikeAt: t.verdict, swapAt: t.presque - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.verdict);
  // across the window: the passer-by stands on the quay, raises his reader to the glass on « trottoir »; its field dies at 4 cm
  cut(toKerb, SET.TRAM, KERB, { ...STOP, ...PAID, passant: 0.35, you: 0.15, stranger: 0.3, crowd: 0 });
  path([
    [toKerb, KERB],
    [toTouch, KERB2],
  ]);
  st(t.verdict - 0.1, t.trottoir - t.verdict + 0.1, { passant: 1 }, "sine.inOut");
  st(t.trottoir - 0.05, 0.45, { reader: 1 }, "sine.out");
  D.chip("chip-lecteur", A.tram.reader, -360, -215, t.verdict + 0.05, toTouch - 0.14); // up with the reader, ≈ 0.9 s to read

  /* ═════════════ CHUTE · « Pour que ta carte réponde, il faut presque la toucher. » ═════════════ */
  // (retouche: the glass of the bag, the pocket and the bodies, close to the lens, burnt the card's face white — gone here)
  cut(toTouch, SET.TRAM, TOUCH0, { ...STOP, gap: PAIR.zero, press: 1, typing: 1, screen: 2, coil: 1, chip: 1, flow: 1, termSee: 0.6, bag: 0.06, pocket: 0, you: 0.1, stranger: 0.1, crowd: 0 });
  path([
    [toTouch, TOUCH0],
    [t.presque - 0.3, TOUCH1],
    [t.toucher, TOUCH2],
    [t.tocta, TOUCH3],
  ]);
  st(t.presque - 0.05, t.toucher - t.presque + 0.1, { gap: 1.4 }, "sine.inOut"); // « presque la toucher »: the last centimetres
  st(t.toucher - 0.02, 0.4, { fieldTone: 1, mood: 0 }, "power2.out"); // the field only lives in the gap — veille, and all with it
  punch(t.toucher, 0.06);

  /* ═════════════ COMMENTAIRE · « Combien il peut te prendre ? 50 euros par paiement, et ton code revient vite. » ═════════════ */
  const GREEN = { mood: 0, fieldTone: 1 };
  cut(t.tocta, SET.TRAM, ASK0, { ...STOP, ...GREEN, ...PAID, screen: 1, digits: 1 });
  path([
    [t.tocta, ASK0],
    [t.prendre, ASK1],
    [t.code, ASK2],
    [t.banque + 0.6, BANK],
    [t.commentaire, DUEL1],
    [t.etui, DUEL2],
    [t.like, LIKE1],
    [t.carte, LIKE2],
    [t.prochain, ABO1],
    [t.kilos, ABO2],
    [t.toloop, ABO3],
  ]);
  // « Combien il peut te prendre ? » — the hook's question, the hook's picture: the masked digits race again (≤ 1 a second)
  st(t.combien - 0.08, t.prendre - t.combien + 0.4, { digits: 2.2 }, "none");
  D.show("#chip-montant", t.combien, 0.2); // (act 1's label, at its own place in the top slot)
  D.hide("#chip-montant", t.euros - 0.45, 0.12);
  // « 50 euros par paiement » — paid: the tick takes the amount's place
  st(t.euros - 0.3, 0.2, { screen: 2 }, "power2.out");
  D.chip("chip-cinquante", null, 96, 470, t.euros, t.code - 0.14);
  D.chip("chip-code", null, 96, 470, t.code, t.banque - 0.14);
  // « Ta banque doit te rembourser. » — off the screen, back to your card
  D.chip("chip-banque", null, 96, 470, t.banque, t.commentaire - 0.42);
  // « En commentaire : ta carte, dans un étui… ou nue ? » — the viewer's choice; the film answers neither
  duelCall(tl, { from: t.commentaire - 0.3, aAt: t.etui, bAt: t.nue, to: t.tolike - 0.32, toneA: "veille", toneB: "signal" });

  /* ═════════════ LIKE · « Like : pour ton ami qui prend le tram, carte en poche. » ═════════════ */
  // (no cut: the orbit goes on) the doors open behind, the stranger gets off with his bag — the terminal pulls away from
  // your hip — and your card, left in your pocket, goes back to sleep: « carte en poche »
  st(t.like - 0.1, 0.8, { doors: 1 }, "sine.inOut");
  st(t.like + 0.2, t.abo + 1.2 - (t.like + 0.2), { leave: 1 }, "sine.inOut");
  st(t.tram - 0.3, 0.9, { coil: 0, chip: 0.08, flow: 0, field: 0 }, "sine.inOut");
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} personnes` });

  /* ═════════════ ABONNEMENT · « Abonne-toi : prochain dossier, la démolition… » ═════════════ */
  st(t.tour, 1.1, { doors: 0 }, "sine.inOut"); // the doors close on the quay
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.tour - 0.25, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* ═════════════ BOUCLE · « Pendant ce temps, dans le tram… » ═════════════ */
  // every number back to the first frame BY THE CUT (the street's run included: glided back, it would stream backward)
  cut(t.toloop, SET.TRAM, LOOP0, { ...FIRST });
  D.loop({ at: t.toloop, rewindAt: t.toloop, fromD: LOOP0.d });
}
