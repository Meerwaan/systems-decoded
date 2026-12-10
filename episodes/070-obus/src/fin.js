// DOSSIER 070 — la chute, ce que le film doit encore, les appels à l'action, le prochain dossier en tout dernier, la
// boucle (tochute 65.51 → 92).
//
// CHUTE (65.51 → 71.29). Cut to the bench: the new twin at left, OURS at right, both SOLID (« un obus raté n'est pas un
// obus mort » is said on the full pieces); the title « Obus mort » struck on « pas », « Obus qui dort » swapped in.
// On « En vieillissant » the camera leaves the pair for the old one's body and its steel turns to glass: its charge
// breaks into grains turning signal (`age`), the new twin's stays one pale block; « plus sensible » — the punch, the
// label; on « choc » the grains shiver (`rattle`).
// WHAT IS OWED (71.29 → 80.6). Cut back to the field, the SAME frame as the promise (« Pourquoi le tien ne s'éteint
// pas ? », acte1 TIEN0): ours under the share. « garde tout » — glass; « sa charge » lifts; « sa fusée » lifts and the
// camera is on it; « peut-être armée » — the locks swing out and back ONCE: nobody knows (the only place where they move
// in the field). The camera stays on the fuse through « En commentaire », then (reprise 09/12) a match cut fuse to fuse
// onto the shell standing on a mantel shelf a few frames before « l'obus sur la cheminée de ton grand-père », asked as
// a duel (Je le garde / Démineurs): the film never answers.
// QUESTION + LIKE + NEXT FILE (78.98 → 92.84). The shell on its mantel shelf, its fuse still pulsing — ONE slow orbit,
// no cut, under the question, the like and the next file's panel. Nothing of the subject is said after the announcement.
// THE LOOP (89.86 → 92). « Et demain, dans un champ… »: cut to the field of the hook, the plough coming in from the right
// in the low sun (`advance` −90 → 0, steady), the camera gliding down into POSE0; the share reaches the ogive in the
// last frames and the spray bursts (`spray`, `heave` → 1 between rewind and tEnd): the last frame IS the first.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, FIRST, POSE0, LOOK, inField, onAxis } from "./world.js";

const CLOSE = { dof: LOOK.dof };
const tgt = (p) => ({ tx: p[0], ty: p[1], tz: p[2] });
const P = { roll: 0, side: 0, drift: 0.3, dof: 0 };

/* ── the poses ── */
// the chute: the pair standing, low, under the title (shift < 0); then the old one's body, close, in glass
const TW0 = { ...P, tx: -7, ty: 17, tz: -2, d: 205, az: -22, el: 8, fov: 28, shift: 170 };
const TW1 = { d: 188, az: -16 };
const OLD0 = { tx: 0, ty: 14, tz: 0, d: 105, az: -10, el: 7, shift: -120, ...CLOSE };
const OLD1 = { d: 96, az: -2, el: 8, side: 230 }; // the shell to the left: the label takes the right
// (retouche 09/12: the glide pair → old one jolted at 68.8 → a cut a few frames before « En vieillissant »)
// (cut wider and lower: the old one's fuse stays under « Obus qui dort » until the title leaves at +0.67)
const OLD0C = { ...P, fov: 28, ...OLD0, d: 160, shift: -250 };
// what is owed: ours in the field, the promise's frame (acte1 TIEN0), then up the shell to its fuse
const TIEN0 = { ...P, ...tgt(inField(20)), d: 92, az: -5, el: 3, fov: 38, shift: 0 };
const TIEN1 = { ...tgt(inField(18)), d: 66, az: 5, el: 4, fov: 36 };
const FUSEX = { ...tgt(inField(29.5)), d: 36, az: 14, el: 5, fov: 32, shift: 20, ...CLOSE };
// like and next file: the shell on its mantel shelf, one slow orbit
// (the panels fill 436-820: the shell stands under them, its fuse just below their edge)
// (reprise 09/12: the question now asks about the mantel — the orbit starts on « l'obus », wider, further round)
const MANQ = { ...VIEW.mantel, ...tgt(onAxis(18, 0)), d: 165, az: -42, el: 2, shift: -230, roll: 0, side: 0, drift: 0.3, dof: 0 };
const MAN0 = { ...VIEW.mantel, ...tgt(onAxis(18, 0)), d: 150, az: -30, el: 2, shift: -230, roll: 0, side: 0, drift: 0.3, dof: 0 };
// (retouche 09/12: the shell was ≈ 13 % of the width → the orbit closes in, the fuse kept just under the panels' edge;
// the shelf leaves the frame at the bottom once « cheminée » is said)
const MAN1 = { d: 128, az: -10, el: 3, shift: -295 };
const MAN2 = { d: 117, az: 12, el: 4, shift: -337 };
// the loop: the field of the hook, wider and higher (the eye above the stubble), the plough coming in from the right
// (advance −90: the tractor's rear wheel already out of frame at left; the share enters from the right at ≈ −25)
// (retouche 09/12: from az −6 and advance −90 a plough leg barred the centre at 90.9, the azimuth turned back at the seam
// and the camera stopped dead 0.17 s before the end (parasite 91.87) → close to POSE0, turning the way act 1 turns
// (az ↑, d ↓), the share already in frame (advance −20), and the move settles into POSE0 without a stop)
const LOOP0 = { ...P, tx: 4, ty: 6, tz: 2, d: 140, az: -20, el: 5, fov: 40, shift: -110, side: 70, drift: 0 };

export default function fin({ D }) {
  // (10/12, Merwan: « plein de vibrations… quand elles sont inutiles on n'en veut pas, ça fait slop IA ») — no punch-in, no shake on a word
  const { tl, st, cut, path } = D;
  const t = D.times({
    tochute: "tochute", pas: "verdict", mort: "mort", vieillissant: "vieillissant", sensible: "sensible", coup: "coup",
    tocta: "tocta", garde: "garde", charge: "comment:charge", fusee: "comment:fusée", armee: "armee",
    commentaire: "commentaire", qobus: "qobus", gardes: "gardes", demineursQ: "demineursQ",
    like: "like", likeEnd: "like$", abo: "abo", prochain: "prochain", aboEnd: "abo$", toloop: "toloop",
  });
  const tMantel = t.qobus - 0.3; // a few frames before « l'obus » (79.28): the question is asked on the mantel
  const rewindAt = D.END - 0.08; // the move settles into POSE0 as the kit's loop asks (all back at END − 0.07)
  const strike = D.END - 0.38; // the share reaches the ogive here; the spray bursts over the last frames

  /* ───────────── CHUTE ───────────── */
  cut(t.tochute, SET.BENCH, TW0, { ...BENCHED, tilt: 0, twin: 1, xray: 0, rust: 1, age: 0, spin: 0, warn: 0.3 });
  const cutOld = t.vieillissant - 0.12;
  path([
    [t.tochute, TW0],
    [cutOld, TW1],
  ]);
  cut(cutOld, null, OLD0C);
  path([
    [cutOld, OLD0C],
    [t.sensible - 0.1, { d: 104, az: -6, el: 8, shift: -120, side: 150 }],
    [t.tocta, OLD1],
  ]);
  retitle(tl, { showAt: t.tochute + 0.1, strikeAt: t.pas, swapAt: t.mort + 0.2, hideAt: t.vieillissant + 0.55 });
  D.verdict(t.pas);
  st(t.vieillissant - 0.1, 0.45, { xray: 1 }, "power2.out");
  st(t.vieillissant + 0.05, t.sensible - t.vieillissant - 0.1, { age: 1 }, "sine.inOut");
  D.chip("chip-sensible", null, 600, 470, t.sensible + 0.05, t.tocta - 0.2);

  /* ───────────── WHAT IS OWED ───────────── */
  const FIELDX = { ...STAGED, advance: 0, engine: 0, you: 0, reach: 0, call: 0, stake: 0, squad: 0, sink: 0, rust: 1, age: 1, spin: 0, warn: 0.3 };
  cut(t.tocta, SET.FIELD, TIEN0, FIELDX);
  path([
    [t.tocta, TIEN0],
    [t.charge - 0.2, TIEN1],
    [t.armee + 0.4, FUSEX],
    [tMantel, { d: 31, az: 20, el: 6 }], // still on the fuse through « En commentaire », until the match cut
  ]);
  st(t.garde - 0.1, 0.45, { xray: 1 }, "power2.out");
  st(t.charge - 0.08, 0.3, { litCharge: 1 }, "power2.out");
  st(t.fusee - 0.08, 0.3, { litFuse: 1, litCharge: 0.4 }, "power2.out");
  // « peut-être armée »: the locks swing out and back once — the film does not know
  st(t.armee - 0.4, 0.4, { setback: 1, swing: 1 }, "sine.inOut");
  st(t.armee + 0.1, 0.4, { setback: 0, swing: 0 }, "sine.inOut");
  D.chip("chip-arme", null, 96, 470, t.armee - 0.35, t.commentaire - 0.5);

  /* the comment (reprise 09/12, « l'obus sur la cheminée de ton grand-père, tu le gardes… ou tu appelles les
     démineurs ? »): the fuse in the field, still close, through « En commentaire » — then a match cut fuse to fuse
     onto the SAME shell standing on a mantel, a few frames before « l'obus »; the duel on it, the film never answers */
  duelCall(tl, { from: tMantel + 0.1, aAt: t.gardes, bAt: t.demineursQ, to: t.like - 0.3, toneA: "signal", toneB: "veille" });

  /* ───────────── QUESTION + LIKE + NEXT FILE: one slow orbit on the mantel ───────────── */
  cut(tMantel, SET.BENCH, MANQ, { ...BENCHED, tilt: 0, mantel: 1, rust: 1, age: 0, spin: 0, warn: 0.3, xray: 0, litCharge: 0, litFuse: 0, setback: 0, swing: 0 });
  path([
    [tMantel, MANQ],
    [t.like, MAN0],
    [t.abo, MAN1],
    [t.toloop, MAN2],
  ]);
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} personnes` });
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.prochain + 0.7, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* ───────────── THE LOOP ───────────── */
  // everything FIRST says, but the plough still coming and the earth still whole
  cut(t.toloop, SET.FIELD, LOOP0, { ...FIRST, advance: -20, spray: 0, heave: 0 });
  path([[t.toloop, LOOP0], [rewindAt, POSE0]], { from: "go", to: "rest" });
  st(t.toloop, strike - t.toloop, { advance: 0 }, "none");
  st(strike, rewindAt - strike, { spray: FIRST.spray, heave: FIRST.heave }, "power2.out");
  D.loop({ at: t.toloop, rewindAt });
}
