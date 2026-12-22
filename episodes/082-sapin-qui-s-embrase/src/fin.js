// The fall, what the film owes, the like, the next file, the loop (`toverdict` → end). docs/082-actes.md › fin.js, docs/journal/082-fin.md
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, BENCHED, FIRST, POSE0, aim } from "./world.js";
import { glide } from "@kit/direct.js";

export default function fin({ D, world }) {
  const { tl, st, cut, path, chip } = D;
  const t = D.times({
    toverdict: "toverdict", soif: "verdict", leau: "chute:l'eau", une: "chute:une", sec: "chute:sec", coupeA: "chute:coupe", bouche: "chute:bouche", tocta: "tocta", plie: "comment:plie", cassante: "comment:cassante", sors: "comment:sors",
    sinon: "comment:sinon", eau: "comment:l'eau", dessus: "comment:au-dessus", coupe: "comment:coupe", en: "comment:en", qa: "comment:elle", qb: "comment:casse", like: "like", eteins: "like:éteins", guirlande: "like:guirlande", dormir: "like:dormir",
    abo: "abo", chaise: "abo:chaise", bureau: "abo:bureau", tube: "abo:tube", porte: "abo:porte", aboEnd: "abo$", toloop: "toloop",
  });
  const c1 = t.tocta - 0.16, qa = t.qa + 0.14, c2 = t.sors - 0.24, c3 = t.sinon - 0.12, c4 = t.en - 0.2, c5 = t.like - 0.2, c6 = t.abo - 0.24, N = VIEW.needles;

  // 1 · the foot is full; the water goes in, then it no longer does. The bowl runs dry once, and the cut shuts, from its rim to its centre
  const K = { ...VIEW.soak, dof: 0 }, k0 = { ...K, ty: 14, d: 104, az: -30, el: 9, shift: -40 };
  cut(t.toverdict, SET.COUPE, k0, { ...BENCHED, lights: 0.3, section: 1, sap: 0.6, fy: 14, fs: 40, burn: 0, lick: 0, mood: 0, gel: 0 });
  path([[t.toverdict, k0], [t.soif, { ...k0, d: 92, az: -21, el: 11 }], [t.leau, { ...K, ty: 12, d: 82, az: -11, el: 15, shift: -20 }], [t.sec, { ...K, ty: 10, d: 70, az: -2, el: 25, shift: 40 }], [t.bouche, { ...K, ty: 8.5, d: 56, az: 7, el: 36, shift: 90 }], [c1, { ...K, ty: 8.2, d: 50, az: 14, el: 39, shift: 90 }]]);
  st(t.soif - 0.25, 0.85, { sap: 0 }, "power1.in");
  st(t.une, t.sec + 0.15 - t.une, { water: 0.1 }, "sine.inOut");
  st(t.coupeA - 0.05, t.bouche + 0.25 - t.coupeA, { clog: 1 }, "sine.inOut");
  retitle(tl, { showAt: t.toverdict + 0.1, strikeAt: t.soif - 0.02, swapAt: t.soif + 0.24, hideAt: t.une - 0.1 });
  D.verdict(t.soif); D.punch(t.soif, 0.05);

  // 2 · one needle, giant: it bends on « plie », it breaks on « cassante »
  const n0 = { ...N, tx: -2, ty: -1, d: 150, az: 34, el: 10, shift: -40, roll: 0 };
  cut(c1, SET.AIGUILLE, n0, { ...BENCHED, bench: 0, test: 1, hiNeedle: 1, mood: 1, fx: 0, fy: 0, fz: 0, fs: 60 });
  path([[c1, n0], [t.plie, { ...n0, tx: 0, d: 138, az: 24 }], [t.cassante, { ...n0, tx: 1, ty: -2, d: 122, az: 11 }], [c2, { ...n0, tx: 2, ty: -3, d: 112, az: 3 }]]);
  st(c1, t.plie - c1, { bend: 0.12 }, "sine.in"); st(t.plie, t.cassante - t.plie - 0.05, { bend: 1 }, "sine.inOut"); st(t.cassante - 0.02, 0.16, { bend: 2 }, "back.out(1.6)");
  D.jolt(t.cassante, 0.35, 0.35);

  // 3 · out with it
  const h0 = aim([5, 92, -430], [34, 108, -150], { fov: 40, shift: 20 });
  cut(c2, SET.COULOIR, h0, { ...STAGED, out: 1, door: 1, deco: 0, gifts: 0, lights: 0, dry: 1, shed: 0, water: 0 });
  path([[c2, h0], [c3, { ...h0, d: 215, az: -3 }]]);

  // 4 · or water, over the line of the cut
  const w0 = { ...K, ty: 11, d: 92, az: 16, el: 14, shift: 40 };
  cut(c3, SET.COUPE, w0, { ...BENCHED, lights: 0.3, section: 1, water: 0.1, sap: 0, mark: 1, fy: 14, fs: 40 });
  path([[c3, w0], [t.dessus, { ...w0, d: 82, az: 8, el: 17 }], [c4, { ...w0, d: 72, az: -1, el: 20 }]]);
  st(t.sinon, t.dessus + 0.2 - t.sinon, { water: 0.6 }, "sine.inOut"); st(t.dessus + 0.2, t.coupe - t.dessus, { water: 0.95 }, "none"); st(t.dessus + 0.05, 0.7, { sap: 0.6 }, "none");
  chip("chip-niveau", world.coupe.A.water, -60, -420, t.eau, c4 - 0.2);

  // 5 · the question: both of them, under the panel. The film does not answer
  const q0 = { ...N, d: 158, az: -27, el: 8, shift: -60 };
  cut(c4, SET.AIGUILLE, q0, { ...BENCHED, bench: 0, test: 1, bend: 0.1, fx: 0, fy: 0, fz: 0, fs: 60 });
  path([[c4, q0], [qa, { ...q0, az: -15, d: 150 }], [t.qb, { ...q0, az: -4, d: 142 }], [c5, { ...q0, az: 6, d: 134 }]]);
  st(qa - 0.1, 0.5, { bend: 1 }); st(t.qb - 0.02, 0.16, { bend: 2 }, "back.out(1.6)");
  duelCall(tl, { from: c4 + 0.15, aAt: qa, bAt: t.qb, to: c5 - 0.3, word: t.en + 0.1, toneA: "veille", toneB: "signal" });

  // 6 · the like: the evening, the armchair, the lamp; the garland goes out on its word, then the lamp goes down
  const g0 = { ...VIEW.trunk, tx: -26, ty: 84, tz: 0, d: 420, az: 20, el: 5, fov: 50, shift: -120, dof: 0 };
  cut(c5, SET.SALON, g0, { ...STAGED, dry: 0, shed: 0, water: 0.9, lamp: 0.6 });
  path([[c5, g0], [t.eteins, { ...g0, d: 385, az: 11 }], [t.dormir, { ...g0, d: 350, az: 2 }], [c6, { ...g0, d: 332, az: -3 }]]);
  st(t.guirlande, 0.3, { lights: 0 }, "power2.in"); st(t.dormir - 0.1, 0.5, { lamp: 0.3 }, "sine.inOut");
  likeCall(tl, { from: t.like + 0.04, to: c6 - 0.29, count: 5, every: 0.2, label: (n) => `${n} sapin${n > 1 ? "s" : ""}` });

  // 7 · the next file: the whole chair, then down to the tube, which lights, then lifts the seat
  const s0 = { ...VIEW.chair, ty: 58, d: 560, az: -30, el: 8, shift: -290 }; // the whole chair under the #next panel, its lit side to us (retouche 21/12)
  cut(c6, SET.CHAISE, s0, { ...STAGED, spin: 0.55, fx: 0, fy: 50, fz: 0, fs: 90 });
  path([[c6, s0], [t.chaise - 0.25, { ...s0, d: 545, az: -22 }], [t.bureau + 0.35, { ...s0, ty: 56, d: 520, az: -13, el: 7, shift: -285 }], [t.tube + 0.2, { ...s0, ty: 42, d: 360, az: -8, el: 3, shift: -230 }], [t.toloop, { ...s0, ty: 40, d: 310, az: -2, el: 1, shift: -215 }]]);
  st(c6, t.toloop - c6 - 0.02, { spin: 0.0 }, "none"); st(t.tube - 0.05, 0.35, { tube: 0.5 }); st(t.porte - 0.3, 0.7, { tube: 1 }, "sine.inOut");
  nextFile(tl, { showAt: t.chaise - 0.2, factAt: t.tube, hideAt: t.toloop - 0.3, railFrom: t.chaise, railTo: t.aboEnd });

  // 8 · the loop: your living room again, from further and to the left; it ends on the first frame
  cut(t.toloop, SET.SALON, { ...POSE0, az: POSE0.az - 16, d: POSE0.d * 1.3 }, { ...FIRST, burn: 0.17 });
  st(t.toloop + 0.02, 1.7, { burn: FIRST.burn }, "sine.inOut");
  D.loop({ at: t.toloop, rewindAt: t.toloop + 0.001, ease: glide(1.4, 0.6) });
}
