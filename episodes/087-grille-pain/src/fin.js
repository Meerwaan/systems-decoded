// The fall, what the film owes, the like, the next file, the loop (`toverdict` → end). docs/087-actes.md › fin.js
//   1 the golden slice let go · 2 both toasters, both unplugged · 3 the socket, under the question
//   4 someone shuts the cutlery drawer · 5 the stove: we go round it, the flame and the closed hopper in one frame; CUT near the glass, a slow push
//   6 the glow of the glass is the glow in the slot → the first frame
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, HELD, FIRST, POSE0 } from "./world.js";

export default function fin({ D }) {
  const { tl, st, cut, path } = D;
  const t = D.times({ toverdict: "toverdict", chute: "chute", pas: "verdict", aimant: "chute:aimant", lache: "chute:lâche", tocta: "tocta", laisse: "comment:laisse", en: "comment:en", commentaire: "comment:commentaire", qa: "comment:débranché", qb: "comment:branché", like: "like", envoie: "like:envoie", abo: "abo", poele: "abo:poêle", feu: "abo:feu", enferme: "abo:enfermés", ensemble: "abo:ensemble", aboEnd: "abo$", toloop: "toloop" });
  const c1 = t.tocta - 0.05, c2 = t.en - 0.12, c3 = t.like - 0.16, c4 = t.abo - 0.24, c5 = t.enferme - 0.1;

  // 1 — full light: the golden slice held down, then let go
  const f0 = { ...VIEW.meca, tx: 5, ty: 10, tz: 1, d: 104, az: 34, el: 17, shift: -120 };
  cut(t.toverdict, SET.CUISINE, f0, { ...STAGED, ...HELD, fils: 0.5, coupe: 1, slice: 0, thin: 1, fumee: 0.15, nappe: 0, tremble: 0, strain: 0 });
  path([[t.toverdict, f0], [t.pas, { ...f0, d: 96, az: 43 }], [t.lache, { ...f0, d: 88, az: 55, el: 14 }], [c1, { ...f0, d: 92, az: 64, el: 12 }]]);
  st(t.lache - 0.12, 0.12, { aimant: 0 });
  st(t.lache, 0.32, { levier: 0, chariot: 0, contact: 0 }, "back.out(1.5)");
  st(t.lache + 0.05, 0.5, { fils: 0 }, "power1.out");
  retitle(tl, { showAt: t.chute + 0.05, strikeAt: t.pas, swapAt: t.aimant - 0.05, hideAt: c1 - 0.36 });
  D.verdict(t.pas);

  // 2 — both: one grey, one red; then both unplugged, the red dies
  const b0 = { ...VIEW.both, tx: 32, az: 67, el: 23, d: 167, shift: 92 }; // along the worktop: yours behind, the other near, both large; each cord leaves its socket
  cut(c1, SET.CUISINE, b0, { ...STAGED, coupe: 1, fils: 0, second: 1, fils2: 1, courant2: 1, fumee: 0.3, nappe: 0, tremble: 0 });
  path([[c1, b0], [t.laisse, { ...b0, az: 61, d: 161 }], [c2, { ...b0, az: 57, d: 158, el: 24 }]]);
  st(t.laisse - 0.25, 0.22, { plugA: 0.1, plugB: 0.1 }, "sine.in");
  st(t.laisse, 0.55, { plugA: 1, plugB: 1 }, "sine.inOut");
  st(t.laisse + 0.05, 0.3, { courant2: 0 });
  st(t.laisse + 0.1, 0.6, { fils2: 0, fumee: 0 }, "power1.out");

  // 3 — the question: the socket alone, the plug beside it, then in it
  const q0 = { ...VIEW.socket, tx: 8, d: 59, az: 41, el: 10 }; // from the lever's side: nothing stands between us and the wall
  cut(c2, SET.CUISINE, q0, { ...STAGED, plugA: 0.4, fils: 0, fumee: 0, nappe: 0, tremble: 0, slice: 0, levier: 0, chariot: 0 });
  path([[c2, q0], [t.qa, { ...q0, d: 55, az: 47 }], [c3, { ...q0, d: 52, az: 54 }]]);
  st(t.qb - 0.1, 0.18, { plugA: 0 }, "power2.in");
  duelCall(tl, { from: t.commentaire - 0.3, word: t.commentaire, aAt: t.qa, bAt: t.qb, to: c3 - 0.3, toneA: "veille", toneB: "signal" });

  // 4 — like: someone, whole, pushes the drawer shut; near us, the toaster, cold, its plug on the worktop
  const l0 = { ...VIEW.room, d: 340, az: 68, shift: -268 }; // never past az 80: the camera would enter the tall unit
  cut(c3, SET.CUISINE, l0, { ...STAGED, who: 2, tiroir: 0.9, plugA: 1, fils: 0, fumee: 0, nappe: 0, slice: 0, levier: 0, chariot: 0, tremble: 0 });
  path([[c3, l0], [t.envoie + 0.6, { ...l0, d: 322, az: 73 }], [c4, { ...l0, d: 304, az: 78 }]]);
  st(t.envoie - 0.1, 1.2, { tiroir: 0 }, "sine.inOut");
  likeCall(tl, { from: t.like, to: c4 - 0.3, count: 5, label: (n) => `${n} tartine${n > 1 ? "s" : ""}` });

  // 5 — the next file: round the stove, the hopper's open flank first, the flame coming to face us; then into the glass
  const p0 = { ...VIEW.stove, tx: 0, ty: 60, tz: 0, d: 370, az: 64, el: 11, shift: -70 };
  const p1 = { ...p0, d: 475, shift: -88 }; // under the panel: the pellets and the fire, both in sight
  cut(c4, SET.POELE, p0, { feu: 0.7, fx: 0, fy: 50, fz: 0, fs: 90, mood: 0 });
  path([[c4, p0], [t.poele + 0.1, { ...p1, az: 54 }], [t.feu, { ...p1, az: 41 }], [c5, { ...p1, az: 33 }]]);
  // CUT in the breath of the comma, near the glass, under the panel; then slowly into it
  const v0 = { ...p0, ty: 47, tz: 14, d: 205, az: 30, el: 8, shift: -130 };
  cut(c5, SET.POELE, v0, {}); path([[c5, v0], [t.toloop, { ...v0, d: 158, az: 23, shift: -60 }]]);
  st(t.feu, 0.4, { feu: 1 }, "power2.out");
  nextFile(tl, { showAt: t.poele - 0.15, factAt: t.feu, hideAt: t.toloop - 0.5, railFrom: t.abo + 0.1, railTo: t.aboEnd - 0.1 });

  // 6 — the glow of the stove is the glow in the slot; one move, no stop, back to the first frame
  const s0 = { ...VIEW.slot, d: 38, az: 34, el: 50, dof: 0 };
  cut(t.toloop, SET.CUISINE, s0, { ...FIRST, fils: 0.45 });
  D.loop({ at: t.toloop, fromD: s0.d, ease: "sine.inOut" });
}
