// La chute, ce que le film doit encore, les appels à l'action — et le prochain dossier en tout dernier (61.49 → 87.7).
//   chute        « Voilà son secret : ce clac n'est pas sa sécurité. C'est son travail. » — THE DISC in place, it flips on
//                « clac »; the title struck (retitle), the account name lights up (D.verdict). « La vraie attend le jour où
//                tout rate »: ONE glide from the disc to the dry-boil safety under the plate, which lights veille on « attend »
//   commentaire  « Ton couvercle ferme mal : qui la coupe ? » the lid's gap · « Pas le disque : la pièce cachée contre le
//                fond » the camera goes down past the (grey) disc to the safety, lit · « En commentaire : ta bouilloire, tu
//                la lances couvercle fermé… ou ouvert ? » (reprise 09/12) the lid's edge, close: it drops shut on « fermé »,
//                pops back ajar on « ouvert »; the two answers (duelCall) — the film never answers for the viewer
//   like         the whole kettle in its sun, a slow orbit; the lid swings wide open on « couvercle ouvert »
//   abo          the same orbit, the next file (nextFile), its fact on the words that say it. Nothing of the kettle's story
//                comes back after it
//   boucle       a cut back to the first frame's state (FIRST), a little further out; the camera glides into POSE0
// Every number the act moves is set complete on its cuts: this file does not depend on acte3's hand-over.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, FIRST, POSE0, DISC, SAFETY } from "./world.js";

const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };

/* ── the poses ── */
// chute: the disc in place, under the title (the title's shade ends at y 840: the disc lower, y ≈ 900–1100)
const DISC0 = { ...P, tx: DISC.at[0], ty: DISC.at[1] + 0.4, tz: DISC.at[2], d: 30, az: 56, el: 16, fov: 32, shift: -170 };
const DISC1 = { d: 26, az: 48, el: 13 };
// « La vraie attend… »: down and across to the safety against the plate (the body in glass), still under the title
const SAFE0 = { tx: SAFETY.at[0] + 0.6, ty: SAFETY.at[1] - 0.6, tz: SAFETY.at[2] + 0.2, d: 14, az: 50, el: -5, shift: -150 };
const SAFE1 = { d: 12, az: 42, el: -6 };
// commentaire: the lid's gap from the window side (its journal's pose), then down past the disc to the safety
const LID0 = { ...P, tx: -2, ty: 22, tz: 0, d: 70, az: -38, el: 10, fov: 34, shift: 110 };
const LID1 = { d: 62, az: -30, el: 9 };
// « Pas le disque »: a cut to the disc, grey, in its glass housing — then the pan across to the safety, which lives
// (retouche 09/12) from el 4 the window glared white through the glass body over the disc, which did not read (71 s):
// from above, closer, the disc grey and face up in its housing, the worktop behind it
const NOTDISC = { ...P, tx: DISC.at[0], ty: DISC.at[1] + 0.2, tz: 0, d: 20, az: 34, el: 22, fov: 34, shift: 60 };
const NOTDISC1 = { d: 19, az: 30 };
const UNDER = { tx: 3, ty: 4, tz: 1.5, d: 30, az: 12, el: -5, shift: 100 }; // (el −9 put the camera under the worktop: black)
const UNDER1 = { d: 27, az: 18 };
// the question: the lid's front edge, close, under the duel (#duel ends at y ≈ 790)
const EDGE0 = { ...P, tx: -1, ty: 24, tz: 0, d: 46, az: 8, el: 6, fov: 34, shift: -170 }; // in profile: the gap opens and shuts
const EDGE1 = { d: 42, az: 0, el: 5 };
// like → abo: the whole kettle in its sun under the panels (#net, #next end at y ≈ 860), ONE slow orbit
const ORBIT0 = { ...P, tx: 0, ty: 14, tz: 0, d: 128, az: -50, el: 8, fov: 34, shift: -215 };
const ORBIT1 = { d: 122, az: -38, el: 9 };
const ORBIT2 = { d: 118, az: -26, el: 10 };
const ORBIT3 = { d: 114, az: -16, el: 10 };
// boucle: the first frame, a little further out and turned a little more — the move into POSE0 runs on into acte1's
const AWAY = { ...POSE0, d: POSE0.d * 1.12, az: POSE0.az + 4, el: POSE0.el - 1 };

// the header's shade, darker and longer while the bright kitchen sits behind the acts row (check: nav at 82.83 s)
const SHADE = "linear-gradient(to bottom, rgba(7, 10, 12, 0.82) 0, rgba(7, 10, 12, 0.72) 72%, rgba(7, 10, 12, 0) 100%)";
const SHADE_DARK = "linear-gradient(to bottom, rgba(7, 10, 12, 0.9) 0, rgba(7, 10, 12, 0.86) 72%, rgba(7, 10, 12, 0) 100%)";

export default function fin({ D }) {
  const { tl, st, cut, path, punch, chip } = D;
  const t = D.times({
    toverdict: "toverdict", ce: "chute:ce", clac: "chute:clac", pas: "verdict", travail: "chute:travail",
    vraie: "chute:La", attend: "chute:attend", rate: "chute:rate", tocta: "tocta",
    ferme: "comment:ferme", coupe: "comment:coupe", nope: "comment:Pas", tonope: "comment:Pas-0.12", disque: "comment:disque", cachee: "cachee",
    fond: "comment:fond", la2: "comment:la#2", tocomment: "comment:En-0.12", shut: "qferme", open: "qouvert", commentEnd: "comment$",
    like: "like", tolike: "like-0.09", lcouvercle: "like:couvercle", ouvert: "like:ouvert", likeEnd: "like$",
    abo: "abo", prochain: "abo:prochain", sous: "abo:Sous", aboEnd: "abo$",
    toloop: "toloop", rewind: "rewind",
  });
  // the kettle after the climax, at rest: dry, cut off, cool; the safety closed again (« elle attend »)
  const REST = { ...STAGED, see: 0, inside: 1, water: 0, boil: 0, steam: 0, lost: 0, lid: 0.12, rocker: 0, hot: 0, drop: 0,
    disc: 0, warm: 0, trip: 0, current: 0, jet: 0, you: 0, leave: 0, mood: 0, litDisc: 0.8, litSafety: 0 };

  /* ── CHUTE: « Voilà son secret : ce clac n'est pas sa sécurité. C'est son travail. La vraie attend le jour où tout rate. » ── */
  cut(t.toverdict, SET.SCENE, DISC0, REST);
  path([[t.toverdict, DISC0], [t.travail, DISC1], [t.attend, SAFE0], [t.tocta, SAFE1]]);
  st(t.clac - 0.03, 0.05, { disc: 1 }, "none"); // « ce clac »: the disc flips, in the frame
  retitle(tl, { showAt: t.ce - 0.06, strikeAt: t.pas, swapAt: t.travail - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.pas);
  punch(t.pas, 0.06);
  // « La vraie… »: the disc lets go of the light, the body turns to glass, the safety lives on « attend »
  st(t.vraie - 0.1, 0.5, { litDisc: 0, see: 1 }, "sine.inOut");
  st(t.attend - 0.2, 0.45, { litSafety: 1 }, "sine.out");
  punch(t.rate, 0.05);

  /* ── COMMENTAIRE: « Ton couvercle ferme mal : qui la coupe ? Pas le disque : la pièce cachée contre le fond. » ── */
  cut(t.tocta, SET.SCENE, LID0, { ...REST, see: 0, inside: 0, steam: 0.7, lost: 1, disc: 0, litDisc: 0, litSafety: 0 });
  path([[t.tocta, LID0], [t.tonope, LID1]]);
  chip("chip-couvercle", null, 96, 470, t.ferme + 0.1, t.tonope - 0.15);
  st(t.coupe, 0.6, { steam: 0.15, lost: 0 }, "sine.inOut");
  cut(t.tonope, SET.SCENE, NOTDISC, { ...REST, see: 1, inside: 1, steam: 0, lost: 0, disc: 0, litDisc: 0, litSafety: 0 });
  // « …la pièce cachée »: a cut a few frames before « la » to the safety under the plate (a pan from above to below the
  // plate would turn ≈ 30° in 0.8 s)
  const underCut = t.la2 - 0.12;
  path([[t.tonope, NOTDISC], [underCut, NOTDISC1]], { to: "go" });
  cut(underCut, SET.SCENE, { ...P, ...UNDER }, {});
  path([[underCut, { ...P, ...UNDER }], [t.tocomment, UNDER1]], { to: "go" });
  st(t.cachee - 0.2, 0.4, { litSafety: 1 }, "sine.out"); // « la pièce cachée »: the one that lives
  chip("chip-securite", null, 96, 470, t.cachee - 0.05, t.tocomment - 0.15);

  /* ── « En commentaire : ta bouilloire, tu la lances couvercle fermé… ou ouvert ? » ── */
  cut(t.tocomment, SET.SCENE, EDGE0, { ...REST, see: 0, inside: 0, steam: 0, lid: 0.12, litDisc: 0, litSafety: 0 });
  path([[t.tocomment, EDGE0], [t.tolike, EDGE1]], { to: "go" });
  st(t.shut - 0.04, 0.12, { lid: 0 }, "power2.in"); // « fermé »: it drops shut
  // « …ou ouvert ? »: it pops back ajar — only ajar: the like opens it wide on « le couvercle ouvert », its own beat
  st(t.open - 0.02, 0.1, { lid: 0.12 }, "power2.out");
  duelCall(tl, { from: t.tocomment + 0.1, aAt: t.shut, bAt: t.open, to: t.tolike - 0.3, toneA: "veille", toneB: "signal" });

  /* ── LIKE: « Like : pour celui qui laisse toujours le couvercle ouvert. » — and on, ABONNE-TOI, in one orbit ── */
  cut(t.tolike, SET.SCENE, ORBIT0, { ...REST, see: 0, inside: 0, lid: 0.12, litDisc: 0, litSafety: 0 });
  path([[t.tolike, ORBIT0], [t.abo, ORBIT1], [t.sous, ORBIT2], [t.toloop, ORBIT3]], { to: "go" });
  st(t.lcouvercle - 0.05, t.ouvert - t.lcouvercle + 0.2, { lid: 1 }, "power2.inOut"); // « le couvercle ouvert »
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} personnes` });
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.sous - 0.08, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });
  tl.set("#hud-shade", { background: SHADE_DARK, scaleY: 1.3, transformOrigin: "50% 0%" }, t.tolike);
  tl.set("#hud-shade", { background: SHADE, scaleY: 1 }, t.toloop);

  /* ── BOUCLE: « Et pendant que tu attends… » — the first frame ── */
  cut(t.toloop, SET.SCENE, AWAY, { ...FIRST });
  D.loop({ at: t.toloop, rewindAt: t.toloop, fromD: AWAY.d, ease: "sine.in" });
}
