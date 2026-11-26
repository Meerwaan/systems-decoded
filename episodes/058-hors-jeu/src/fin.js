// La chute, ce que le film doit encore, les appels à l'action — et le prochain dossier en tout dernier
// (toverdict 66.65 → 96.4). It opens on a cut with a complete pose and state: it never leans on act 3's last frame.
//   chute        « Voilà son secret : le capteur ne voit aucun joueur. » — the hook's frame, frozen at the contact
//                (T 0,000): on « aucun » every player goes out round the ball, the sensor alone stays lit.
//                « Pas même cet orteil. » — a cut to the far side of the ball (the passer is gone, nobody to brush):
//                the ball in front, your team-mate's toe far behind, the last point of light — it dies on « orteil ».
//                « Il sent un contact… et donne l'heure. » — the camera closes on the ball: the wave runs to the sensor,
//                the trace rises on « contact », its date mark and the header's T 0,000 on « l'heure ».
//                retitle « Le capteur · Voit l'orteil » struck on « aucun » → « Date le contact »; the account lights up.
//   commentaire  « Alors, qui l'a refusé ? Un humain : » — the promise's rhyme: the camera under the roof (the machine),
//                then the same camera tilting down to the referee by the right post (the human).
//                « l'arbitre vidéo vérifie, » the booth, the line of his screen slides and turns veille (T 0,000).
//                « l'arbitre décide. » the referee, his hand to his earpiece.
//                « L'ancien système laissait environ 5 centimètres… » the toe at the line, the old band covers it.
//                « En commentaire : tu les rends… ou jamais ? » the same frame, the duel — the film never answers.
//   like         the stadium whole, the match going on (the skeletons run again): the like reaches « 6 personnes ».
//   prochain     the orbit goes on under the roof; the next file (059, the snow cannon), its one fact.
//   boucle       « Et au prochain match, » — back on the hook's frame (FIRST: signal again), the camera lands on POSE0.
// Labels are the act's own (`chip-…-f`, index.html); until the page carries one, a copy of the shared label is made
// here, so that another act's label is never moved. A title or a panel has left BEFORE the cut that follows it.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { reaim } from "@kit/direct.js";
import { SET, VIEW, STAGED, BOOTHED, FIRST, POSE0 } from "./world.js";
import { CONTACT_BALL } from "./plan.js";

const P = { side: 0, roll: 0, drift: 0, dof: 0 };
const TONE = { ink: "#e9e4d8", veille: "#5cffb0" };
const [BX, BY, BZ] = CONTACT_BALL;

/* ── the chute ── */
// the hook's frame, a little wider (the players round the ball can be seen going out)
const CH1 = { ...POSE0, tx: BX, ty: BY, tz: BZ, d: 150, az: -144, el: -3, shift: -90, side: 60 };
// « Pas même cet orteil »: acte1's frame of the toe at the line (TOEC), the boot gone — the point of light alone
// (seen 9 m behind the ball it was 3 px at 270 px wide: unreadable)
const TOEF = { tx: 3, ty: 4, tz: 0, d: 90, az: -72, el: 6, fov: 38, shift: 120, ...P };
// « Il sent un contact… »: the ball alone, from the side of the kick (the kicked side on the left: the wave runs →)
const BALLF = { tx: BX, ty: BY, tz: BZ, d: 125, az: 30, el: 8, fov: 34, shift: -30, ...P };
// « L'ancien système… »: the toe at the line from three quarters, the band across it
const OLD = { ...VIEW.toe, d: 92, az: -55, el: 9, shift: 40 };

/* ── the comment ── */
// the camera under the roof above the goal, then the referee by the right post: acte1's promise, taken from the same
// place (≈ 5 m above the pitch, behind the line) and re-aimed 3 m ahead — the camera turns where it stands
const MACH = { tx: 3100, ty: 3560, tz: 1300, d: 4880, az: -118, el: -40, fov: 8, shift: 0, ...P }; // acte1's, a longer lens: the camera body reads
// tighter than acte1's and aimed 30 cm above him (the view lifts): the two glass players in front, bottom right under
// TikTok's buttons at fov 13, drop out of the frame (retouche 22/11, planche .cache/planches/058/fin-retouche/)
const REFV = { tx: 1047, ty: 135, tz: 110, d: 1514, az: -109, el: 15, fov: 11, shift: 0, ...P, side: -60 };
const near = (pose) => reaim(pose, 300);

export default function fin({ D, world }) {
  const { tl, st, cut, path, punch } = D;
  const SA = world.stade.A;
  const HA = world.hero.A;
  const LA = world.lab.A;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", capteur: "chute:capteur", verdict: "verdict", pas: "chute:pas",
    orteil: "chute:orteil", il: "chute:il", contact: "chute:contact", heure: "chute:heure",
    tocta: "tocta", refuse: "comment:refusé", un: "comment:un", humain: "comment:humain", arbitre: "comment:l'arbitre",
    var: "var", verifie: "comment:vérifie", decide: "decide", old: "comment:l'ancien", cinq: "comment:cinq",
    attaquant: "comment:attaquant", commentaire: "comment:commentaire", rends: "rends", jamais: "jamais",
    tolike: "tolike", like: "like", likeEnd: "like$", toabo: "toabo", prochain: "abo:prochain", canon: "abo:canon",
    par: "abo:par", aboEnd: "abo$", toloop: "toloop",
  });

  /** A label of this act: one follow, shown in windows ([from, to], …). Its id ends in -f (index.html). */
  const tag = (id, tone, anchor, dx, dy, windows) => {
    let el = document.getElementById(`${id}-f`);
    if (!el) {
      const src = [id, `${id}-a`, `${id}-b`, `${id}-c`].map((k) => document.getElementById(k)).find(Boolean);
      if (!src) return console.warn(`[fin] étiquette absente : #${id}-f`);
      el = src.cloneNode(true);
      el.id = `${id}-f`;
      if (tone) el.style.color = TONE[tone];
      src.after(el);
    }
    D.follow(el.id, anchor, dx, dy);
    for (const [a, z] of windows) {
      D.show(`#${el.id}`, a, 0.2);
      D.hide(`#${el.id}`, z, 0.12);
    }
  };
  /** The light stands round what the frame is about. */
  const light = (at, dur, [x, y, z], s, ease = "sine.inOut") => st(at, dur, { fx: x, fy: y, fz: z, fs: s }, ease);

  /* ═════════════ CHUTE — the hook's frame, frozen at the contact ═════════════ */
  const frozen = {
    ...STAGED, clock: 0, line: 1, sweep: 1, toe: 1, xray: 0.8, squash: 0.6, heart: 1.2, mood: 0,
    fx: BX, fy: BY, fz: BZ, fs: 300,
  };
  const toToe = t.pas - 0.12; // « Pas même cet orteil » — the cut a few frames before
  cut(t.toverdict, SET.STADE, CH1, frozen);
  path([
    [t.toverdict, CH1],
    [t.verdict, { d: 143, az: -137, el: -2 }],
    [toToe, { d: 137, az: -129, el: -1 }],
  ]);
  // « le capteur ne voit aucun joueur »: every player goes out, the sensor stays
  tag("chip-capteur", "veille", HA.sensor, -300, -200, [[t.capteur - 0.05, toToe - 0.14]]);
  st(t.verdict, 0.5, { bodies: 0 }, "sine.inOut");
  st(t.verdict, 0.6, { heart: 1.6, xray: 0.9 }, "sine.inOut");
  punch(t.verdict, 0.06, { hold: 0.18, down: 0.4 }); // let go before the cut
  retitle(tl, { showAt: t.chute + 0.12, strikeAt: t.verdict, swapAt: t.contact, hideAt: t.tocta - 0.35 });
  D.verdict(t.verdict);

  // « Pas même cet orteil » — the toe at the line, its player gone: the point of light alone; it dies on « orteil »
  const toBall = t.il - 0.12;
  cut(toToe, SET.STADE, TOEF, { ...frozen, bodies: 0, heart: 1.6, xray: 0.9, fx: 3, fy: 4, fz: 0, fs: 150 });
  path([
    [toToe, TOEF],
    [toBall, { d: 80, az: -65 }],
  ]);
  tag("chip-orteil", null, SA.mateToe, -150, -110, [[t.pas, t.orteil + 0.4]]);
  st(t.orteil + 0.08, 0.35, { toe: 0 }, "power2.in");

  // « Il sent un contact… et donne l'heure » — the ball alone, closer and closer
  cut(toBall, SET.STADE, BALLF, { ...frozen, bodies: 0, toe: 0, heart: 1.6, xray: 0.9 });
  path([
    [toBall, BALLF],
    [t.contact + 0.3, { d: 116, az: 35, el: 9 }],
    [t.tocta, { d: 108, az: 40, el: 10 }],
  ]);
  // « Il sent un contact… » the wave runs from the kicked side to the sensor, which flares; the trace rises
  st(t.contact - 0.05, 0.7, { wave: 1 }, "sine.inOut");
  st(t.contact, 0.35, { heart: 2.3 }, "power2.out");
  st(t.contact + 0.35, 1.2, { heart: 1.5 }, "sine.inOut");
  // « …et donne l'heure »: the header's T 0,000 answers (the trace stays off: above the ball it would stand behind
  // the retitle — acte3 has shown it)
  tl.fromTo("#hud-clock", { scale: 1 }, { scale: 1.22, duration: 0.12, ease: "power2.out", transformOrigin: "0% 50%", immediateRender: false }, t.heure);
  tl.to("#hud-clock", { scale: 1, duration: 0.45, ease: "sine.inOut" }, t.heure + 0.12);
  light(toBall, 0.01, [BX, BY + 6, BZ], 160);

  /* ═════════════ COMMENTAIRE — « Un humain » ═════════════ */
  // « Alors, qui l'a refusé ? » the machine under the roof — « Un humain : » the same camera tilts down to the referee
  const toBooth = t.arbitre - 0.12;
  cut(t.tocta, SET.STADE, near(MACH), { ...STAGED, clock: 2.25, cams: 1, bodies: 1, mood: 0, fx: 3100, fy: 3200, fz: 1300, fs: 1500 });
  path([
    [t.tocta, near(MACH)],
    [t.refuse + 0.05, near({ ...MACH, az: -116, el: -37 })],
    [t.humain + 0.12, near(REFV)],
    [toBooth, near({ ...REFV, tx: 1060, d: 1450, az: -111 })],
  ]);
  st(t.tocta, toBooth - t.tocta, { clock: 2.55 }, "none");
  light(t.refuse, 0.9, [1050, 110, 110], 400);
  tag("chip-machine", "veille", SA.cams[6], -120, 70, [[t.tocta + 0.1, t.refuse + 0.3]]);
  tag("chip-humain", "ink", SA.ref, -70, -180, [[t.humain + 0.1, toBooth - 0.14]]); // after the tilt lands on him: during it the tag sat on the subtitle (75,6)

  // « l'arbitre vidéo vérifie, » — the booth: the frozen image of the contact on his screen (T 0,000)
  const toRef = t.decide - 0.57; // « l'arbitre décide » (its « l'arbitre »), a few frames before
  const BOOTH = { ...VIEW.booth, d: 300, side: 170 }; // the referee's head in the frame (VIEW.booth cuts it at the right edge)
  cut(toBooth, SET.BOOTH, BOOTH, { ...BOOTHED, clock: 0 });
  path([
    [toBooth, BOOTH],
    [toRef, { d: 272, az: 38, el: 13 }],
  ]);
  st(t.verifie, 0.6, { slide: 1 }, "sine.inOut");
  tag("chip-var", "ink", LA.operator, -330, -130, [[toBooth + 0.08, toRef - 0.14]]);

  // « l'arbitre décide. » — the referee by the right post, running, his hand to his earpiece
  const toOld = t.old - 0.12;
  cut(toRef, SET.STADE, VIEW.ref, { ...STAGED, clock: 2.4, bodies: 1, mood: 0, fx: 1030, fy: 150, fz: 110, fs: 400 });
  path([
    [toRef, VIEW.ref],
    [toOld, { tx: 1052, d: 315, az: 48 }],
  ]);
  st(toRef, toOld - toRef, { clock: 2.52 }, "none");
  st(t.decide - 0.05, 0.45, { refEar: 1 }, "sine.inOut");
  tag("chip-arbitre", "ink", SA.ref, -60, -200, [[toRef + 0.06, toOld - 0.14]]);
  tag("chip-oreillette", "ink", SA.refEar, 40, -40, [[t.decide + 0.25, toOld - 0.14]]);

  // « L'ancien système laissait environ 5 centimètres à l'attaquant. » — the toe at the line, the band over it
  cut(toOld, SET.STADE, OLD, { ...STAGED, clock: 0, toe: 1, line: 1, sweep: 1, band: 0, bodies: 1, mood: 0, fx: 3, fy: 4, fz: 0, fs: 150 });
  path([
    [toOld, OLD],
    [t.cinq, { d: 88, az: -47 }],
    [t.commentaire, { d: 92, az: -40, el: 10 }],
    [t.jamais, { d: 96, az: -34, el: 11 }],
    [t.tolike, { d: 100, az: -29, el: 12 }],
  ]);
  st(t.cinq - 0.05, 0.5, { band: 1 }, "sine.inOut");
  tag("chip-5cm", "ink", SA.mateToe, -470, 80, [[t.cinq, t.tolike - 0.14]]);
  tag("chip-attaquant", "ink", SA.mateToe, 40, -170, [[t.attaquant, t.commentaire - 0.2]]);
  // « En commentaire : tu les rends… ou jamais ? » — the film never answers
  duelCall(tl, { from: t.commentaire - 0.3, aAt: t.rends, bAt: t.jamais, to: t.tolike - 0.32, toneA: "veille", toneB: "signal" });

  /* ═════════════ LIKE — the match goes on ═════════════ */
  cut(t.tolike, SET.STADE, VIEW.stadium, { ...STAGED, clock: 2, skel: 1, bodies: 0.6, mood: 0, fx: -600, fy: 0, fz: 0, fs: 5000 });
  st(t.tolike, t.toloop - t.tolike, { clock: 4.5 }, "none");
  path([
    [t.tolike, VIEW.stadium],
    [t.toabo, { az: 82, d: 8400 }],
    [t.par, { az: 74, el: 17, d: 8200 }],
    [t.toloop, { az: 66, el: 16, d: 8000 }],
  ]);
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} personnes` }); // n ≥ 2: you and them

  /* ═════════════ PROCHAIN DOSSIER — the last thing said ═════════════ */
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.par - 0.08, hideAt: t.toloop - 0.38, railFrom: t.toabo + 0.2, railTo: t.aboEnd + 0.15 });
  // the classified title opens on « canon » (when index.html carries the name under the bar: #next-name)
  if (document.getElementById("next-name")) {
    tl.to("#next-redact", { scaleX: 0, transformOrigin: "100% 50%", duration: 0.3, ease: "power3.inOut" }, t.canon - 0.05);
  }

  /* ═════════════ BOUCLE — « Et au prochain match, » ═════════════ */
  // back on the hook's frame, a little wider and turned: FIRST says everything (signal again, the players, the line);
  // the camera lands on POSE0 on the last frame, the clock glides 0 → 0.02
  // (retouche 22/11: the cut is POSE0 a little further back and the loop a slow straight push, nothing turns; the state is
  // FIRST already — clock 0.02, the ball where the film opens: gliding 0 → 0.02 it flew 20 cm across the frame. From d 172,
  // az −128 and the ball's aim the loop swept the frame in 1.7 s: qa read 19.1 at 95.5 s against a mean of 5.5)
  cut(t.toloop, SET.STADE, { ...POSE0, d: 140 }, { ...FIRST });
  D.loop({ at: t.toloop, fromD: 140 });
}
