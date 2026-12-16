// La chute, ce que le film doit encore, les appels à l'action, le prochain dossier en tout dernier, la boucle (toverdict → end).
// docs/077-actes.md « fin.js », docs/077-actes-maj.md (it wins: VIEW.trio for the verdict, VIEW.hand shift for the spark).
//
//   chute        the trio on its board, the shell open (explode 0.35), one slow slide along it: « FORCE » struck on « pas »,
//                « FAIT DES PAUSES » on « fait »; on « pauses » the switching stops dead, the rings die, THE CONTROLLER lights alone
//   comment      the bedroom, lit: the painted hand comes in and lays the BACK of its fingers on the shell (« dos »); « tiède,
//                normal » (veille label); the hand lifts, the shell glows signal on « chaud », the hand grips and pulls
//                (« débranche-le ») · a cut on the socket's face: the wisp on « odeur », the crackle on « crépitement » · a cut on
//                the hand holding the unplugged charger (« pareil ») · a cut on the charger alone in its socket, no cable, one slow
//                orbit under the duel « Siffle / Rien » (a veille ring hesitates on « siffle », nothing on « rien »)
//   like         the bedroom wide: the sleeper, the table, her charger small at the skirting; one slow orbit that runs on through
//   abo          the next file (the room behind, nothing of the subject comes back)
//   boucle       a cut close to the charger, the hook's state (mood 1: signal rings), sliding into POSE0: the last frame is the first
// A title or a panel has finished leaving BEFORE the cut that follows it. The hand: never closer than d 30 (smooth up close),
// `touch` 1 only with `hot` 0. `ring` runs "none" and never jumps back inside a shot; the loop lands it on a whole packet.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, BENCHED, FIRST, POSE0 } from "./world.js";

const T = (x, y, z) => ({ tx: x, ty: y, tz: z });
const numbers = (state) => Object.fromEntries(Object.entries(state).filter(([k, v]) => typeof v === "number" && k !== "set"));

/* ── the poses ── */
// the verdict: the trio on its board, LOW in the frame (the retitle and its shade hold y < 840), sliding round toward the transformer
const LIGHT_TRIO = { fx: 0.75, fy: 20.5, fz: 2.3, fs: 10 };
const VERD_A = { ...VIEW.trio, d: 27, az: 4, el: 20, shift: -120 };
const VERD_B = { d: 25.5, az: 12, el: 22 };
const VERD_C = { d: 24.2, az: 20, el: 24 };
const VERD_D = { d: 23, az: 28, el: 25 };
// the hand and the charger in ONE band (y ≈ 700–1260), the top slot free for the labels: low, from the left, turning to the
// front as the hand grips (touch 2 wraps the −x flank: from the left the fingers would hide the charger). Never closer than d 44
// (retouche 15/12: a longer lens from further — fov 34 → 22, d ×1.55: the charger keeps its size, the hand, nearer the lens,
// shrinks to ≤ 1/3 of the frame and its forearm leaves it sooner; it read « pâte à modeler » on half the frame)
const HAND_A = { ...VIEW.hand, ...T(1, 22.5, 4), d: 77, az: -50, el: 6, fov: 22, shift: -20 };
const HAND_B = { d: 74, az: -40, el: 8 };
const HAND_C = { d: 72, az: -26, el: 10 };
const HAND_D = { d: 71, az: -12, el: 12 };
// the socket's face, the spark in the left slit at mid-height: VIEW.hand pushed up (maj 5), no hand
// (retouche 15/12: d 23 → 17 → 12.5, pushing in on the slit: the spark was too small for « crépitement »)
// (retouche 2, 15/12: grazing the wall from the window side, az −84 → −76, the bedside table and the lamp BEHIND the charger:
// the wisp climbs against the dark room in the lamp's contre-jour, the bolt jumps in the left slit, facing us)
const SPARK_A = { ...VIEW.hand, ...T(-1.2, 20.6, 2.4), d: 24, az: -84, el: 4, shift: 60 }; // the bolt and the shell above the captions
const SPARK_B = { d: 19, az: -76, el: 7 };
// the hand holding the unplugged charger, from the front-left as the pull ended (the fingers on the far flank, the face and
// its port toward us, the socket's empty holes behind): the same turn goes on
// (retouche 15/12: from the right, az 4 → 40 — the grip wraps the −x flank, so from +x the fingers fall behind the shell and its
// face and port stay in sight; the same longer lens as the hand)
const GRIP_A = { ...VIEW.hand, ...T(2, 22, 9), d: 70, az: 40, el: 12, fov: 22, shift: -20 };
const GRIP_B = { d: 67, az: 48, el: 15 };
// the charger alone in its socket, no cable, LOW in the frame (the duel holds the top slot), one slow orbit
const DUEL_A = { ...VIEW.alone, d: 30, az: -54, el: 9, shift: -170 };
const DUEL_B = { d: 29, az: -45, el: 11 };
const DUEL_C = { d: 28.5, az: -36, el: 13 };
const DUEL_D = { d: 28, az: -27, el: 14 };
// the bedroom wide (like, then the next file), LOW in the frame (the panels hold the top slot): the lamp, the table, the
// sleeper's head on the pillow; one orbit of ≈ 34° toward +az, the way the comment shots turned (past az ≈ 0 the bed's foot
// would come between the camera and the table)
// (retouche 15/12: THE CHARGER is the subject — at the skirting, in its socket, under the bedside table, the bed beyond; the
// sleeper's face no longer in frame. Low, from the window side, one orbit of ≈ 32° toward the hook's angle (BACK, az −56),
// the charger held in y ≈ 1000–1150 under the panels)
const WIDE_A = { ...VIEW.wide, ...T(4, 26, 6), d: 62, az: -79, el: 8, fov: 44, shift: 150 };
// the way back: close to the charger, lower and further round than POSE0, gliding into it at the speed acte1 leaves it
const BACK = { ...POSE0, d: 30, az: -56, el: -5 };

export default function fin({ D }) {
  const { tl, st, now, cut, path } = D;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", pas: "verdict", force: "chute:force", fait: "chute:fait", pauses: "chute:pauses",
    tocta: "tocta", chaleur: "comment:chaleur", effleure: "comment:effleure", dos: "comment:dos", tiede: "comment:tiède",
    normal: "comment:normal", trop: "comment:trop", chaud: "comment:chaud", debranche: "comment:débranche", odeur: "comment:odeur",
    crepitement: "comment:crépitement", pareil: "comment:pareil", en: "comment:en", commentaire: "comment:commentaire",
    siffle: "comment:siffle", rien: "comment:rien",
    like: "like", sien: "like:sien", likeEnd: "like$", abo: "abo", prochain: "abo:prochain", essuie: "abo:essuie",
    lavage: "abo:lavage", aboEnd: "abo$", toloop: "toloop",
  });
  const RATE = 2.2; // packets a second in the bedroom (acte1 runs 2.0, acte3 2.5)
  const runRing = (from, to, rate = RATE) => st(from, to - from, { ring: `+=${(rate * (to - from)).toFixed(4)}` }, "none");

  /* ── CHUTE « Il ne siffle pas parce qu'il force. Il siffle parce qu'il fait des pauses. » ── */
  cut(t.toverdict, SET.SCENE, VERD_A, {
    ...BENCHED, ...LIGHT_TRIO, explode: 0.35, see: 1, room: 0.3, flow: 0.15, chop: 1, gate: 1, burst: 1, buzz: 0.8, heart: 0.35,
    whine: 0.5, charge: 100, screen: 0.5, cable: 1, unplug: 1, ear: 0, cad: 0, gaps: 0, mood: 0,
  });
  path([
    [t.toverdict, VERD_A],
    [t.pas + 0.4, VERD_B],
    [t.fait, VERD_C],
    [t.tocta, VERD_D],
  ], { from: "go", to: "go" });
  const hush = t.pauses - 0.04;
  runRing(t.toverdict, hush, 2.5); // the packets beat on, the rings veille round the open shell
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.pas, swapAt: t.fait - 0.05, hideAt: t.tocta - 0.42 }); // retouche: gone by tocta − 0.2 (contrast at 54.889 while it left)
  D.verdict(t.pas);
  D.punch(t.pas, 0.05, { hold: 0.16, down: 0.4 });
  st(t.force - 0.05, 0.5, { buzz: 0.3 }, "sine.out"); // it does not force: the core settles
  // « …des pauses »: the switching stops dead, the rings die, the controller alone lights — the pause is its doing
  now(hush, { burst: 0, gate: 0 });
  st(hush, 0.3, { whine: 0, buzz: 0 }, "sine.out");
  st(hush, 0.3, { heart: 1 }, "power2.out");
  D.punch(t.pauses, 0.05, { hold: 0.2, down: 0.45 });

  /* ── COMMENT 1 « La chaleur. Effleure-le du dos de la main : tiède, normal ; trop chaud, débranche-le. » ── */
  const toSpark = t.odeur - 0.13; // 60.12, in the breath after « débranche-le »
  cut(t.tocta, SET.SCENE, HAND_A, { ...STAGED, mood: 0, charge: 100, screen: 0.5, wake: 0, cable: 0, unplug: 0, whine: 0, reach: 0, touch: 0, pull: 0, hot: 0, smoke: 0 });
  path([
    [t.tocta, HAND_A],
    [t.dos, HAND_B],
    [t.trop, HAND_C],
    [toSpark, HAND_D],
  ], { from: "go", to: "go" });
  runRing(t.tocta, toSpark);
  st(t.chaleur + 0.1, 1.0, { reach: 1 }, "sine.inOut"); // the hand comes in from up and right
  st(t.dos - 0.22, 0.3, { touch: 1 }, "sine.inOut"); // the back of the fingers on the shell, on « dos »
  D.chip("chip-tiede", null, 96, 450, t.tiede - 0.05, t.normal + 0.36);
  st(t.trop - 0.2, 0.25, { touch: 0, reach: 0.8 }, "sine.inOut"); // the hand lifts off before the heat
  st(t.chaud - 0.08, 0.3, { hot: 1 }, "sine.out");
  D.chip("chip-chaud", null, 96, 450, t.chaud - 0.06, toSpark - 0.22);
  st(t.debranche, 0.2, { hot: 0.2 }, "sine.in"); // (the grip passes touch 1 only once hot is down to 0.2)
  st(t.debranche + 0.1, 0.32, { touch: 2, reach: 1 }, "sine.inOut");
  st(t.debranche + 0.42, toSpark - 0.04 - (t.debranche + 0.42), { pull: 8 }, "power2.in"); // …and pulls it out

  /* ── COMMENT 2 « Odeur, crépitement : pareil. » ── */
  const toGrip = t.pareil - 0.12; // 61.62
  cut(toSpark, SET.SCENE, SPARK_A, { ...STAGED, mood: 0, charge: 100, screen: 0.5, wake: 0, cable: 0, unplug: 0, whine: 0, reach: 0, touch: 0, pull: 0, hot: 0, smoke: 0 });
  path([[toSpark, SPARK_A], [toGrip, SPARK_B]], { from: "go", to: "go" });
  runRing(toSpark, toGrip);
  st(t.odeur - 0.05, 0.4, { smoke: 1 }, "sine.out"); // the wisp; the crackle pops on « crépitement » (chargeur.js: time-driven)
  cut(toGrip, SET.SCENE, GRIP_A, { ...STAGED, mood: 0, charge: 100, screen: 0.5, wake: 0, cable: 0, unplug: 0, whine: 0, reach: 1, touch: 2, pull: 5, hot: 0, smoke: 0 });
  const toDuel = t.en - 0.14; // 62.30
  path([[toGrip, GRIP_A], [toDuel, GRIP_B]], { from: "go", to: "go" });
  st(toGrip, 0.4, { pull: 8 }, "sine.out"); // the charger leaves the socket in the hand

  /* ── COMMENT 3 « En commentaire : seul dans la prise, le tien siffle… ou rien ? » ── */
  cut(toDuel, SET.SCENE, DUEL_A, { ...STAGED, mood: 0, charge: 100, screen: 0.5, wake: 0, cable: 0, unplug: 0, whine: 0, reach: 0, touch: 0, pull: 0, hot: 0, smoke: 0 });
  const toLike = t.like - 0.12; // 66.48
  path([
    [toDuel, DUEL_A],
    [t.commentaire + 0.9, DUEL_B],
    [t.siffle + 0.4, DUEL_C],
    [toLike, DUEL_D],
  ], { from: "go", to: "go" });
  runRing(toDuel, toLike);
  duelCall(tl, { from: t.commentaire - 0.2, aAt: t.siffle, bAt: t.rien, to: t.like - 0.4, toneA: null, toneB: "veille" });
  D.punch(t.commentaire, 0.04, { hold: 0.16, down: 0.4 });
  st(t.siffle - 0.1, 0.3, { whine: 0.5 }, "sine.out"); // a ring hesitates…
  st(t.siffle + 0.35, 0.5, { whine: 0 }, "sine.in"); // …and is gone before « rien »

  /* ── LIKE « Like : pour qui dort à côté du sien. » then ABO « Abonne-toi : prochain dossier… » — one slow orbit ── */
  cut(toLike, SET.SCENE, WIDE_A, { ...STAGED, mood: 0, charge: 100, screen: 0.5, wake: 0, cable: 1, unplug: 0, whine: 0.6, reach: 0, touch: 0, pull: 0, hot: 0, smoke: 0 });
  path([
    [toLike, WIDE_A],
    [68.5, { az: -73, el: 9, d: 60 }],
    [70.5, { az: -68, el: 10, d: 58.5, shift: 145 }],
    [72.5, { az: -60, el: 11, d: 57, shift: 140 }],
    [t.toloop, { az: -52, el: 12, d: 56, shift: 135 }],
  ], { from: "go", to: "go" });
  runRing(toLike, t.toloop);
  st(toLike + 0.2, 2.0, { whine: 0.2 }, "sine.inOut"); // the veille whine settles
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} personnes` });
  D.punch(t.sien, 0.04, { hold: 0.16, down: 0.4 });
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.essuie - 0.1, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });
  D.punch(t.lavage, 0.04, { hold: 0.16, down: 0.4 });

  /* ── BOUCLE « Et pendant que tu dors… » — the hook's state, the camera gliding into POSE0 ── */
  // every number back to FIRST on the cut; `ring` 0 on it, then one whole number of packets to the end (frac(ring) is all the
  // rings read: the last frame beats in phase with the first, ≈ 1.8 /s, acte1 leaves at 2.0 /s), put back to 0 at END
  cut(t.toloop, SET.SCENE, BACK, { ...numbers(FIRST), ring: 0 });
  st(t.toloop + 0.002, D.END - t.toloop - 0.002, { ring: 3 }, "none");
  now(D.END, { ring: 0 });
  D.loop({ at: t.toloop, rewindAt: t.toloop, ease: "none" }); // one linear glide BACK → POSE0: it lands still moving, as acte1 leaves
}
