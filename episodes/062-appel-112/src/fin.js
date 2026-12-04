// CHUTE · CTA · BOUCLE — from « Voilà son secret » to the last frame (toverdict → end). docs/062-actes.md › fin.js.
//
// THE FALL. A cut back to the hook's frame (POSE0): the car of glass on its roof, the rescue's lights coming far down
// the road, the night let go (mood 0). « Ce n'est pas l'antenne » : the antenna's red light dies; the same move as
// the hook glides down to the phone in the grass, and on « téléphone » its screen lights up (the call, veille rim).
// The retitle: « L'antenne » struck on « pas », « Ton téléphone » on « téléphone ». The account name lights on « pas ».
// WHAT IS OWED, THE COMMENT. A cut to the bench, the screen big: the two green buttons; on « WhatsApp » the bubble's
// rim turns signal (« par là… aucun message »). Before « En commentaire » it goes back to green: the two buttons are
// the same green again — the thumb's doubt — and the camera backs off so the duel (top zone) sits above the phone.
// LIKE. The car upright in its lane (flip 0), driving alone through the mist, the phone asleep on the passenger seat.
// SUBSCRIBE. The camera rises over the road in the night; the next file (063) in the top zone.
// THE LOOP. « Et toi, la nuit où… » : a cut back over the ditch, a little higher, and the way down to POSE0 / FIRST.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, BENCHED, POSE0, FIRST } from "./world.js";

/* ── the poses ── */
// the chute ends low in the grass behind the phone (acte1's LOW: the phone under the title, the car above it)
const HOOK1 = { ...VIEW.hook, d: 880, az: -33, el: 3 }; // the hook's frame, pushed a little (« …pas l'antenne »)
const LOW = { ...VIEW.phoneGrass, d: 104, az: -62, el: 30, shift: 110 };
const LOW2 = { ...LOW, d: 96, az: -67, el: 32 }; // and keeps drifting round it to the cut
// the bench, the screen: in on the bubble, then back so the phone sits under the duel
// (the whole phone stays under the header: its bright screen never crosses it)
const SCR0 = { ...VIEW.screen, d: 72, az: -34, el: 8, shift: -160 };
const SCR1 = { ...VIEW.screen, d: 61, az: -22, el: 13, shift: -125 };
const SCR2 = { ...VIEW.screen, ty: 5.5, d: 76, az: -12, el: 16, shift: -160 }; // retouche 01/12: d 74 left the buttons ≈ 30 px
// the like: the car driving, then the rise over the road
const LIKE0 = { ...VIEW.like };
// retouche 01/12: tighter on the cabin (driver, phone on the seat), and a shorter rise (d 740 / 1500: unreadable)
const LIKE1 = { ...VIEW.like, d: 470, az: -54, el: 17 };
const RISE = { ...VIEW.like, d: 820, az: -38, el: 34, shift: 0 };
// the way back to the first frame: over the ditch, a little higher
const LOOP0 = { ...POSE0, d: 1350, az: -23, el: 3.5, ty: 55 };

export default function fin({ D }) {
  const { tl, st, shot, cut, punch } = D;
  const t = D.times({
    toverdict: "toverdict", verdict: "verdict", tel: "chute:téléphone", dit: "leurdit", tocta: "tocta",
    whatsapp: "whatsapp", aucun: "aucun", commentaire: "commentaire", duelA: "duelA", duelB: "duelB",
    like: "like", routes: "routes", abo: "abo", prochain: "abo:prochain", toloop: "toloop", rewind: "rewind",
  });
  const HEAD = { search: 9, pos: 2 }; // the header reads the story: the window stopped at 9, the position sent

  /* ── CHUTE — the hook's frame, the night let go; down to the phone, which lights on « téléphone » ── */
  cut(t.toverdict, SET.SCENE, VIEW.hook, { ...STAGED, ...HEAD, calling: 1, screen: 0.3, taps: 3, rescue: 0.75, mood: 0, wheel: 0.6 });
  st(t.toverdict, t.tocta - t.toverdict, { wheel: 0.6 + (t.tocta - t.toverdict) }, "none");
  // the hook's frame holds the fall's first half (a slow push), then the hook's own move down to the phone
  const down = t.verdict + 0.2;
  const there = t.tel + 0.75;
  shot(t.toverdict, down - t.toverdict, HOOK1, "sine.in");
  shot(down, there - down, LOW, "sine.out", HOOK1.d);
  shot(there, t.tocta - there, LOW2, "sine.out");
  st(t.verdict + 0.1, 0.5, { cell: 0 }, "power2.out"); // « …l'antenne » : its red light dies
  st(t.tel - 0.12, 0.3, { screen: 1 }, "power2.out"); // « C'est ton téléphone… » : the screen lights
  punch(t.verdict, 0.06);
  retitle(tl, { showAt: t.toverdict + 0.2, strikeAt: t.verdict, swapAt: t.tel - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.verdict);

  /* ── LE MAUVAIS BOUTON — the bench, the two green buttons; the bubble turns signal on « WhatsApp » ── */
  cut(t.tocta, SET.BENCH, SCR0, { ...BENCHED, ...HEAD, screen: 1, calling: 0, buttons: 1, wrong: 0 });
  shot(t.tocta, t.commentaire - 0.5 - t.tocta, SCR1, "sine.inOut");
  st(t.whatsapp + 0.04, 0.18, { wrong: 1 }, "power2.out");
  punch(t.whatsapp, 0.06);
  // « En commentaire : sous ton pouce, le bouton vert… » : the two the same green again; the phone under the duel
  st(t.commentaire - 0.5, 0.4, { wrong: 0 }, "sine.inOut");
  shot(t.commentaire - 0.5, t.like - 0.12 - (t.commentaire - 0.5), SCR2, "sine.inOut");
  duelCall(tl, { from: t.commentaire - 0.4, aAt: t.duelA, bAt: t.duelB, to: t.like - 0.42, toneA: "veille", toneB: "signal" });

  /* ── LIKE — the car upright, driving alone through the mist, the phone asleep on the seat ── */
  const toLike = t.like - 0.12;
  cut(toLike, SET.SCENE, LIKE0, { ...STAGED, ...HEAD, flip: 0, drive: 0, sleep: 1, screen: 1, calling: 0, taps: 0, rescue: 0, mood: 0 });
  st(toLike, t.toloop - toLike, { drive: 110 }, "none"); // ≈ 10 m/s, all the way to the loop
  shot(toLike, t.abo - 0.15 - toLike, LIKE1, "sine.inOut");
  likeCall(tl, { from: t.like, to: t.routes + 0.36, count: 5, label: (n) => `${n} personnes` });

  /* ── ABONNE-TOI — the camera rises over the road; the next file ── */
  shot(t.abo - 0.15, t.toloop - (t.abo - 0.15), RISE, "sine.inOut", LIKE1.d);
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.prochain + 0.7, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.toloop - 0.2 });

  /* ── BOUCLE — « Et toi, la nuit où… » : over the ditch, and down to the first frame ── */
  const spin = D.tEnd - t.toloop;
  cut(t.toloop, SET.SCENE, LOOP0, { ...STAGED, calling: FIRST.calling, screen: FIRST.screen, taps: FIRST.taps, rescue: FIRST.rescue, mood: FIRST.mood, cell: FIRST.cell, search: FIRST.search, pos: FIRST.pos, wheel: FIRST.wheel - spin });
  // (the wheel keeps turning: D.loop glides it back to FIRST.wheel, ≈ one turn a second)
  D.loop({ at: t.toloop, rewindAt: t.toloop, fromD: LOOP0.d });
}
