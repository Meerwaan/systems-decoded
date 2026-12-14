// chute, comment, like, abo, boucle (48.82 → 68.87 s). docs/076-actes.md « fin.js », docs/076-actes-maj.md, journal
// docs/journal/076-fin.md. The order is fixed: the chute → what is owed and the comment → like → next file → loop. Every
// cut is laid a few frames before its sentence, its pose complete and its state complete (nothing inherited from act 3).
//
//   · THE CHUTE (« Il ne regarde pas ton eau chaude. Il mesure l'eau qui te touche. ») — in the real shower lit by the
//     window, never a floating cut: the chrome bar in X-ray glass (the cartridge and the water inside it), the child's
//     forearm reaching into the jet. On « pas » the hot water dies grey; on « l'eau » the water that touches you turns
//     veille — the cup in the bar, the column, the jet, the hand — while the camera turns slowly round the hand.
//   · WHAT IS OWED (« Ce qui le grippe ? Le calcaire. Ce soir, tourne ta manette d'un bout à l'autre. ») — the handle's end
//     of the bar, close, in X-ray: the white crust on the spool; then the bar turns solid chrome again (« ce soir »: the
//     room dimmed, no sun) and the handle turns from stop to stop, slowly (its ribs must never strobe), back to rest.
//   · THE COMMENT — duelCall, each answer lit on its word; the film never answers.
//   · THE LIKE and THE NEXT FILE — the bathroom calm and wide, the WC flushing behind the misted screen; one slow orbit.
//   · THE LOOP — a cut a little behind POSE0 with FIRST; the camera pushes in to the first frame while the flush runs on
//     toward its first value (0.22), so act 1's own push and ramp carry on across the seam.
// EXACTITUDE: no temperature anywhere (the header's « Part chaude » is a share); nothing promises « même sans eau froide ».
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, STAGED, FIRST, POSE0, LOOK } from "./world.js";

const numbers = (state) => Object.fromEntries(Object.entries(state).filter(([k, v]) => typeof v === "number" && k !== "set"));
const CLOSE = { dof: LOOK.dof };
const P = { fov: 40, side: 0, roll: 0, drift: 0.3, dof: 0 };

/* ── the poses ── */
// the chute: the forearm in the jet at the left, the glass bar and its cartridge at the right, the jet across, all under
// the retitle (y 800 → 1160). az 46 → 42: the window's glint stays off the bar (it sits on the chrome at az 56–64)
const CHUTE1 = { ...P, tx: 142, ty: 116, tz: -43, d: 120, az: 48, el: 3, fov: 40, shift: -20 };
const CHUTE2 = { tx: 141, d: 110, az: 45, el: 4 };
const CHUTE3 = { d: 104, az: 42, el: 6 };
// what is owed: the bar's right end in X-ray, the cartridge and its crust under the empty top slot; then the handle
// itself, solid, larger, turning a little round it (az 30 → 50 in ≈ 2.5 s)
const GRIP1 = { ...P, ...CLOSE, tx: 156, ty: 110, tz: -58, d: 44, az: 30, el: 10, fov: 34, shift: -150 };
const GRIP2 = { tx: 158, d: 41, az: 38, el: 13 };
const GRIP3 = { tx: 160, d: 36, az: 50, el: 18, shift: -170 };
const GRIP4 = { d: 39, az: 56, el: 16 };
// the like and the next file: the bathroom wide and calm (WC, basin, screen, the shower), one slow orbit
const CALM1 = { ...P, tx: 92, ty: 90, tz: -40, d: 290, az: 34, el: 7, fov: 52, shift: 0 };
const CALM2 = { d: 300, az: 29, el: 7 };
const CALM3 = { d: 322, az: 20, el: 8, shift: -60 };

/* ── the light: what it stands around ── */
const L_SHOWER = { fx: 140, fy: 112, fz: -45, fs: 70 };
const L_GRIP = { fx: 140, fy: 110, fz: -45, fs: 70 };
const L_ROOM = { fx: 120, fy: 90, fz: -40, fs: 110 };

export default function fin({ D }) {
  const { tl, st, cut, path, punch, chip } = D;
  const t = D.times({
    toverdict: "toverdict", pas: "verdict", mesure: "chute:mesure", eau: "chute:l'eau", touche: "chute:touche",
    tocta: "tocta", calcaire: "comment:calcaire", soir: "comment:soir", tourne: "comment:tourne", manette: "comment:manette",
    autre: "comment:l'autre", commentaire: "comment:commentaire", glisse: "comment:glisse", accroche: "comment:accroche",
    like: "like", likeEnd: "like$", abo: "abo", prochain: "abo:prochain", aboEnd: "abo$", toloop: "toloop", rewind: "rewind",
  });
  const END = window.__EPISODE.duration;

  /* ── the chute — the water that touches you ── */
  cut(t.toverdict, SET.SCENE, CHUTE1, {
    ...STAGED, ...L_SHOWER, mood: 0, see: 1, xwall: 0, flush: 0, cold: 1, hot: 1, heat: 0.5, flow: 1, steam: 0.3,
    kid: 1, reach: 1, melt: 0.4, spool: 0, litHandle: 0.5, safe: 0,
  });
  path([[t.toverdict, CHUTE1], [t.mesure, CHUTE2], [t.tocta - 0.03, CHUTE3]], { from: "go", to: "go" });
  retitle(tl, { showAt: t.toverdict + 0.2, strikeAt: t.pas, swapAt: t.touche - 0.3, hideAt: t.tocta - 0.42 });
  D.verdict(t.pas);
  st(t.pas, 0.35, { hot: 0, heat: 0.25 }, "power2.out"); // the hot water it does not look at dies grey
  punch(t.pas, 0.05, { hold: 0.14, down: 0.35 });
  st(t.eau - 0.08, 0.7, { safe: 1 }, "sine.inOut"); // the water that touches you: cup, column, jet, the hand
  st(t.eau, t.tocta - t.eau, { reach: 0.9 }, "sine.inOut"); // the hand stays in the jet, relaxed

  /* ── what is owed — the limescale, then the handle from stop to stop ── */
  cut(t.tocta, SET.SCENE, GRIP1, {
    ...STAGED, ...L_GRIP, room: 0.5, sun: 0, mood: 0, see: 1, calc: 1, xwall: 0, flush: 0, cold: 1, hot: 1, heat: 0.3,
    flow: 0, steam: 0.05, kid: 0, reach: 0, melt: 0.4, spool: 0, litHandle: 0.6, safe: 0, knob: 0.5,
  });
  path([[t.tocta, GRIP1], [t.calcaire + 0.2, GRIP2], [t.tourne + 0.15, GRIP3], [t.like - 0.15, GRIP4]], { from: "go", to: "go" });
  punch(t.calcaire, 0.06, { hold: 0.18, down: 0.45 });
  st(t.soir - 0.2, 0.5, { see: 0, calc: 0, litHandle: 1 }, "sine.inOut"); // back to solid chrome: the handle you touch
  chip("chip-manette", null, 96, 520, t.tourne - 0.05, t.commentaire - 0.5);
  // stop to stop, unhurried: rest → the cold stop (135° in 0.6 s) → the other stop (270° in ≈ 1.6 s, to « l'autre ») →
  // rest under the duel; the stage's 16-sample shutter smears the ribs, and no turn is faster than ≈ 270°/s at its peak
  st(t.tourne, 0.6, { knob: 0 }, "sine.inOut");
  st(t.tourne + 0.6, t.autre - t.tourne - 0.3, { knob: 1 }, "sine.inOut");
  st(t.glisse - 0.2, Math.max(1.0, t.like - 0.35 - (t.glisse - 0.2)), { knob: 0.5 }, "sine.inOut"); // 135° over ≈ 1.9 s: ≤ 4°/frame at peak, under half the 12° rib pitch (qa caught the ribs strobing at 1.0 s)
  duelCall(tl, { from: t.commentaire - 0.25, aAt: t.glisse, bAt: t.accroche, to: t.like - 0.3, toneA: "veille", toneB: "signal" });

  /* ── the like — the bathroom calm, the WC flushing behind the screen ── */
  cut(t.like - 0.12, SET.SCENE, CALM1, {
    ...STAGED, ...L_ROOM, mood: 0, see: 0, calc: 0, xwall: 0, flush: 0.05, cold: 1, hot: 1, heat: 0.3, flow: 1, steam: 0.2,
    kid: 0, reach: 0, melt: 0.4, spool: 0, litHandle: 0.5, safe: 0, knob: 0.5,
  });
  path([[t.like - 0.12, CALM1], [t.abo, CALM2], [t.toloop - 0.02, CALM3]], { from: "go", to: "go" });
  st(t.like, t.likeEnd - t.like + 0.4, { flush: 0.5 }, "sine.inOut"); // « celui qui tire la chasse »
  st(t.likeEnd + 0.4, t.toloop - t.likeEnd - 0.4, { flush: 0.85 }, "none"); // the cistern drinks, quietly
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} personnes` });

  /* ── the next file — nothing of the subject comes back ── */
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.prochain + 0.7, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* ── the loop — the last frame is the first ── */
  cut(t.toloop, SET.SCENE, { ...POSE0, d: POSE0.d + 30 }, { ...numbers(FIRST), flush: 0.05 });
  st(t.toloop, END - 0.07 - t.toloop, { flush: FIRST.flush }, "none"); // the flush runs on into act 1's own ramp
  D.loop({ at: t.toloop, rewindAt: t.rewind, fromD: POSE0.d + 30 });
}
