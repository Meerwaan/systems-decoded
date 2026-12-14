// 03 · RÉPONSE — zero, reponse (39.99 → 48.82 s). docs/076-actes.md « acte3.js », docs/076-actes-maj.md, journal
// docs/journal/076-acte3.md. In cuts, one shot per breath; every cut is laid a few frames before its sentence, its pose
// complete and its state complete (nothing inherited from act 2b nor from the shot before).
//
//   · « Zéro » — the wall in X-ray, low, the two risers: the cold stream stops dead on the word, the giant 0 above it;
//     « Ton eau froide est coupée »: only the hot riser runs, the camera climbs toward the mixer.
//   · « Reste le chaud » — the child's hand under a jet that steams (heat 1): the threat, one breath.
//   · THE TIGHT CLIMAX (« Alors la cire gonfle… le chaud se ferme ») — act 2b's principle shot, closer: the brass cartridge
//     IN the cut chrome bar, the handle at its end, the faience lit by the window behind (room 0.65: never in the dark). The
//     wax swelling is the only strong movement (melt → 1, the XL label « Cire »); the spool is pushed, then CLAPS on the hot
//     seat on « ferme » (spool → 1 in 0.12 s, a knock on the camera, the punch on the word, the seat's veille ring).
//   · THE WIDE CLIMAX (« Ta douche s'arrête ») — the strongest shot of the film: in contre-jour against the frosted window,
//     the jet that stops ON the child's hand — the streams break into drops lit by the window, the steam falls, the hand
//     stays in the frame, safe, to the end of the sentence; the handle's ring turns veille, mood 0 on « s'arrête ».
// EXACTITUDE: no thermometer, no temperature anywhere; nothing that promises « même sans eau froide »: THIS shower stops.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, STAGED, BENCHED, LOOK } from "./world.js";

const CLOSE = { dof: LOOK.dof };
const P = { fov: 40, side: 0, roll: 0, drift: 0.3, dof: 0 };

/* ── the poses ── */
// the wall in X-ray, low on the two risers, under the giant 0 (y > 800); then the climb toward the mixer
const ZERO = { ...P, tx: 136, ty: 70, tz: -68, d: 150, az: -30, el: 6, shift: -190 };
const ZERO2 = { ...ZERO, ty: 84, d: 132, az: -24, el: 5 };
// « Reste le chaud »: the hand under the steaming jet, the mixer at the right
const KID = { ...P, ...VIEW.kid, d: 92 };
const KID2 = { ...KID, d: 80, az: 52 };
// the tight climax: act 2b's PRINCIPE, closer — the cup, the piston, the spool between its seats, the chrome bar cut round
// them, the handle at the right; then the camera follows the spool toward the hot seat
// retouche 13/12: tighter than the principle (d 38 → 34): the cup and its piston ≈ 45 % of the width, then the clap
const CL1 = { ...P, ...CLOSE, tx: 149, ty: 110, tz: -61, d: 33, az: 28, el: 15, fov: 32, shift: -40 };
const CL2 = { ...CL1, tx: 149.4, d: 31, az: 27, el: 15 };
const CL3 = { ...CL1, tx: 151, d: 29, az: 25, el: 16 };
// the wide climax: in contre-jour toward the window (from beyond the right wall), low; the child's forearm big across the
// frame under the window, the jet falling past it lit by the window. az 56–58: the window's white glint leaves the centre
// (az 62–66 put it on the bar's far end, by the wrist); never az 30–38 looking up (the column's halo)
// retouche 13/12: az 56 el −11 put the window in the frame as a burnt white blob and lost the mixer: from a little higher
// (el 10, the window above the frame), the bar in diagonal with its veille handle, the jet on the hand at the left
const WIDE = { ...P, tx: 149, ty: 112, tz: -44, d: 118, az: 42, el: 10, fov: 40, shift: -20 };
const WIDE2 = { ...WIDE, d: 108, az: 43 }; // the push: closer on the hand, turning a little round it

/* ── the light: what it stands around ── */
const L_WALL = { fx: 125, fy: 70, fz: -66, fs: 120 };
const L_KID = { fx: 142, fy: 112, fz: -32, fs: 70 };
const L_CART = { fx: 152, fy: 110, fz: -61, fs: 34 };
const L_WIDE = { fx: 145, fy: 118, fz: -36, fs: 90 };

export default function acte3({ D, world }) {
  const { tl, st, shot, cut, chip, punch, jolt, blip } = D;
  const A = world.mitigeur.A;
  const t = D.times({
    tozero: "tozero", zero: "zero:Zéro", ton: "zero:Ton", coupee: "zero:coupée", reste: "zero:Reste",
    reponse: "reponse", cire: "reponse:cire", gonfle: "reponse:gonfle", piston: "reponse:piston", pousse: "reponse:pousse",
    tiroir: "reponse:tiroir", trigger: "trigger", ferme: "reponse:ferme", ta: "reponse:Ta", arrete: "reponse:s'arrête",
    toverdict: "toverdict",
  });
  setAct(tl, 3, t.tozero);

  /* ── « Zéro. Ton eau froide est coupée » — the wall, the cold stream stops dead ── */
  const tKid = t.reste - 0.14;
  cut(t.tozero, SET.SCENE, ZERO, {
    ...STAGED, ...L_WALL, room: 0.45, sun: 0.7, xwall: 1, flush: 0.75, cold: 0.55, hot: 1, heat: 0.6, flow: 1, steam: 0.5,
    kid: 0, reach: 0, melt: 0.45, spool: 0, litHandle: 0.5,
  });
  shot(t.tozero, tKid - t.tozero, ZERO2, "sine.inOut");
  st(t.zero, 0.12, { cold: 0 }, "power2.out"); // the cold stops dead
  jolt(t.zero, 0.3);
  st(t.zero + 0.1, tKid - t.zero - 0.1, { heat: 1 }, "sine.inOut"); // only the hot runs
  st(t.tozero, tKid - t.tozero, { flush: 0.9 }, "none"); // the cistern still drinks
  keyFigure(tl, { at: t.tozero, hideAt: tKid - 0.27, value: 0, count: 0, unit: "eau froide", kicker: "Coupée", tone: "signal" });

  /* ── « Reste le chaud » — the hand under the steaming jet ── */
  const tClose = t.reponse - 0.12;
  cut(tKid, SET.SCENE, KID, {
    ...STAGED, ...L_KID, xwall: 0, flush: 0.9, cold: 0, hot: 1, heat: 1, flow: 1, steam: 0.75, kid: 1, reach: 0.9,
    melt: 0.45, spool: 0, litHandle: 0.5,
  });
  shot(tKid, tClose - tKid, KID2, "sine.inOut");
  st(tKid, tClose - tKid, { steam: 0.95, reach: 1 }, "sine.inOut");

  /* ── « Alors la cire gonfle. Le piston pousse le tiroir, le chaud se ferme » — the tight climax ── */
  const tWide = t.ta - 0.14;
  cut(tClose, SET.SCENE, CL1, {
    ...BENCHED, ...L_CART, room: 0.65, sun: 0.9, mood: 1, explode: 0, section: 1, see: 1, litWax: 1, melt: 0.4, spool: 0,
    hot: 1, cold: 0, heat: 1, calc: 0,
  });
  shot(tClose, t.pousse - tClose, CL2, "sine.inOut");
  st(t.cire - 0.1, t.gonfle - t.cire + 0.5, { melt: 1 }, "sine.inOut"); // the wax swells: the one strong movement
  st(t.gonfle - 0.1, 0.6, { spool: 0.15 }, "sine.inOut");
  chip("chip-cire", A.coupelle, 60, -250, t.cire - 0.05, t.piston - 0.2);
  shot(t.pousse, t.trigger - t.pousse, CL3, "sine.inOut");
  st(t.pousse, t.trigger - t.pousse - 0.15, { spool: 0.8 }, "sine.inOut"); // the piston pushes the spool toward the hot seat
  chip("chip-tiroir", A.tiroir, 0, -260, t.tiroir - 0.05, tWide - 0.25);
  st(t.trigger, 0.12, { spool: 1 }, "power2.out"); // it CLAPS on the hot seat: the hot is shut
  jolt(t.trigger, 0.6);
  blip("#flash", t.trigger, 0.06);
  punch(t.ferme, 0.06, { hold: 0.12, down: 0.2 });

  /* ── « Ta douche s'arrête » — the wide climax, in contre-jour: the jet stops on the hand ── */
  cut(tWide, SET.SCENE, WIDE, {
    ...STAGED, ...L_WIDE, xwall: 0, flush: 0.9, cold: 0, hot: 0, heat: 0.8, flow: 1, steam: 0.55, kid: 1, reach: 0.9,
    melt: 1, spool: 1, litHandle: 0.5,
  });
  shot(tWide, t.toverdict - tWide, WIDE2, "sine.inOut");
  st(t.ta + 0.1, 0.8, { flow: 0 }, "sine.inOut"); // the streams break into drops, lit by the window
  st(tWide + 0.1, 1.0, { heat: 0.2 }, "sine.inOut");
  st(t.arrete, 0.35, { mood: 0 }, "power2.out"); // the system has won
  st(t.arrete, 0.5, { litHandle: 1 }, "power2.out");
  st(tWide + 0.3, t.toverdict - tWide - 0.3, { steam: 0.3 }, "sine.inOut");
  st(t.arrete, t.toverdict - t.arrete, { reach: 0.75 }, "sine.inOut"); // the hand relaxes, stays in the frame
}
