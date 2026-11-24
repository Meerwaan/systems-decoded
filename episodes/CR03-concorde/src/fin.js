// CR03 — fin.js · 03 DEPUIS → the end (todepuis → end). Reprise 15/11: every shot holds a BIG subject (tank 5 in section, the
// van, the aircraft) on a lit ground or sky — no flat amber or black plate. Cuts in at `todepuis` on tank 5 as it failed; hands the
// film back to its first frame (POSE0, FIRST) on the last frame.
//   depuis    cut on « En 2001 »: tank 5 torn, red (BENCHED), from high — the light whitens, the red goes green (`depuis` 0 → 1).
//             Cut on « réservoirs » (same tank, low): whole again; « Kevlar »: the lining settles (punch, the chip); « pneus »: the
//             SAME hit comes in — the piece leaves the wheel, the wall dents, the front crosses the kerosene… the wall holds.
//             Cut on « Et à Roissy »: the inspection van, close and low, riding with it; the runway behind it washed green to the
//             horizon, its edge lights green; « 3 »: the third tick lights green (punch)
//   comment   cut on « Pour le BEA »: the day again — the aircraft on fire, low three-quarter rear; « aucune »: its stopping bar
//             runs ahead of it and turns red ON « aucune » (punch); the camera swings behind it. « Toi, en commentaire »: the duel
//             cut on « le Concorde qui revole »: the same aircraft, clean, its wing tanks green (`ok`), seen from ahead and low as it
//             comes; it lifts off on « revole », the camera pans with it to its flank
//   abo       cut on « Abonne-toi »: it climbs away, three-quarter rear and a little below, the green tanks under the wing; the gear
//             comes up (it did not, that day); the camera rides round toward its flank; the next file over it
//   boucle    « Lui, dix-neuf minutes » stays on the next file (the Airbus); cut on « Toi »: the runway, FIRST, the aircraft on fire
//             short of its first-frame place, rolling at the first frame's speed — both land on POSE0 / FIRST on the last frame
// The aircraft moves: every camera aim and the light are worked out from its state at the key's instant (onPlane), the same
// piecewise-linear law the tweens follow.
import { duelCall, nextFile } from "@kit/blocks.js";
import { BENCHED, SET, VIEW, POSE0, FIRST, AT, W, onPlane, lit } from "./world.js";

const R2D = 180 / Math.PI;
/** A pose from a camera point C looking at T (complete with `o`). */
const toward = (C, T, o = {}) => {
  const dx = C[0] - T[0], dy = C[1] - T[1], dz = C[2] - T[2];
  const d = Math.hypot(dx, dy, dz);
  return { tx: T[0], ty: T[1], tz: T[2], d, az: Math.atan2(dx, dz) * R2D, el: Math.asin(dy / d) * R2D, ...o };
};
const aim = (pt) => ({ tx: pt[0], ty: pt[1], tz: pt[2] });
const SHARP = { side: 0, roll: 0, drift: 0, dof: 0 };
/** The aircraft's state at `time` along piecewise-linear keys [[time, { run, alt, pitch }], …]. */
const planeAt = (keys, time) => {
  if (time <= keys[0][0]) return { bank: 0, ...keys[0][1] };
  for (let i = 1; i < keys.length; i++) {
    const [t1, b] = keys[i];
    if (time <= t1) {
      const [t0, a] = keys[i - 1];
      const u = (time - t0) / (t1 - t0);
      return { bank: 0, run: a.run + (b.run - a.run) * u, alt: a.alt + (b.alt - a.alt) * u, pitch: a.pitch + (b.pitch - a.pitch) * u };
    }
  }
  return { bank: 0, ...keys.at(-1)[1] };
};
/** Lay the aircraft's keys as linear tweens, the light riding with it. */
const fly = (st, keys, local = [0, 20, 0], fs = 160) => {
  for (let i = 1; i < keys.length; i++) {
    const [t0] = keys[i - 1], [t1, s] = keys[i];
    st(t0, t1 - t0, { ...s, ...lit(onPlane(s, local), fs) }, "none");
  }
};

// every number the runway and the aircraft read, clean (a cut to the runway says all of them)
const CLEAN = {
  set: SET.PISTE, culprit: 0, fault: 0, ok: 0, gauge: 0, debit: 0, mark: 0, depuis: 0,
  alt: 0, pitch: 0, bank: 0, n1: 1, n2: 1, n3: 1, n4: 1, gear: 1, burst: 0, chunk: 0, surge: 0, cutaway: 0, tear: 0, leak: 0, fire: 0,
  stop: 0, v1: 0, ruler: 0, found: 0, soot: 0, traj: 0, bourget: 0, inspect: 0,
};
// tank 5 whole (the cut inside the tank, `depuis`)
const WHOLE = { culprit: 2, fault: 1, hit: 0, dent: 0, wave: 0, bulge: 0, tear: 0, gush: 0, kevlar: 0, kero: 1 };

export default function fin({ D }) {
  const { st, cut, path, shot, punch, chip, tl } = D;
  const t = D.times({
    todepuis: "todepuis", reservoirs: "depuis:réservoirs", kev: "kevlar", pneus: "depuis:pneus", et: "depuis:Et",
    insp: "inspections", trois: "depuis:3",
    tocta: "tocta", aucune: "comment:aucune", accident: "comment:l'accident",
    commentaire: "comment:commentaire", concorde: "comment:Concorde", revole: "comment:revole", remontes: "remontes", duelB: "duelB",
    toabo: "toabo", airbus: "airbus", atlantique: "abo:l'Atlantique", toloop: "toloop", rewind: "rewind",
  });

  /* ── « En 2001… » — tank 5 as it failed, from high; the light of 2001 heals it ── */
  const c1 = t.reservoirs - 0.12; // cut inside the tank, low: whole again
  // retouche 15/11: close on the section — the bay fills the width (y ≈ 550 → 1180 of 1920), the torn hole right of centre; the wheel
  // wholly out of frame (no cropped wheel)
  const A0 = { ...VIEW.couverture, ...aim(W("reservoir", [-4, 80, 14])), d: 250, az: -70, el: 14, shift: 0 };
  cut(t.todepuis, SET.RESERVOIR, A0, { ...BENCHED, depuis: 0, ok: 0 });
  st(t.todepuis + 0.08, 0.9, { depuis: 1 }, "sine.inOut");
  path([
    [t.todepuis, A0],
    [c1, { d: 235, az: -66, el: 13, shift: 0 }],
  ]);

  /* ── « …six de ses réservoirs sont doublés de Kevlar, ses pneus changent. » — the same tank, whole, low; the lining; the same hit ── */
  // retouche 15/11: the other side — the bay on top (from y ≈ 560, under the chip), the WHOLE wheel under it down to the bottom of the
  // frame, the impact between them; one slow push, one aim (no turn on « pneus »: it read jerky at 124,7)
  const B0 = { ...VIEW.depuisR, ...aim(W("reservoir", [-20, 70, -30])), d: 330, az: -60, el: 10, shift: 0 };
  cut(c1, SET.RESERVOIR, B0, { ...BENCHED, ...WHOLE, depuis: 1 });
  path([
    [c1, B0],
    [t.et - 0.12, { d: 312, az: -55, el: 9, shift: 0 }],
  ]);
  st(t.kev - 0.12, 0.45, { kevlar: 1 }, "power2.out");
  punch(t.kev, 0.06);
  chip("chip-kevlar", null, 96, 470, t.kev - 0.1, t.et - 0.3);
  tl.fromTo("#chip-kevlar i", { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power2.out", immediateRender: false }, t.pneus);
  tl.set("#chip-kevlar i", { opacity: 0 }, 0);
  st(t.pneus - 0.7, 0.7, { hit: 1 }, "power1.in"); // the piece leaves the wheel and reaches the intrados ON « pneus » (0,7 s: 0,4 read jerky)
  st(t.pneus, 0.22, { dent: 0.7 }, "power2.out");
  st(t.pneus + 0.05, t.et - 0.3 - t.pneus, { wave: 1 }, "sine.inOut");
  st(t.pneus + 0.45, 0.3, { bulge: 0.2 }, "power2.out"); // …and the wall holds

  /* ── « Et à Roissy, les inspections de piste passent à 3 par jour. » — the van, close and low; the runway green behind it ── */
  const c2 = t.et - 0.12;
  const e2 = t.tocta;
  const SPAN = 21355; // the runway between its thresholds (piste.js: THR_E 290 → THR_W)
  const VS = 420; // the van's speed (units/s)
  const INS0 = 0.3, INS1 = INS0 + (VS * (e2 - c2)) / SPAN;
  const vanAt = (ins) => [290 - SPAN * ins - 2, 6, -60];
  const vanCam = (ins, [ox, oy, oz], o = {}) => {
    const T = vanAt(ins);
    return toward([T[0] + ox, T[1] + oy, T[2] + oz], T, { fov: 30, shift: -40, ...SHARP, ...o });
  };
  const vanLit = (ins) => lit([vanAt(ins)[0] - 10, 0, -60], 70);
  // retouche 15/11: from AHEAD of the van (west), low, looking back east — its cab and windscreen toward us, the amber runway and its
  // lights under the camera, the green wash only behind it, receding to the horizon (seen from behind it filled the bottom of the frame)
  cut(c2, SET.PISTE, vanCam(INS0, [-118, 15, 44]), { ...CLEAN, alt: -100, run: 0, inspect: INS0, ...vanLit(INS0) });
  st(c2, e2 - c2, { inspect: INS1, ...vanLit(INS1) }, "none");
  shot(c2, e2 - c2, vanCam(INS1, [-100, 17, 56]), "none");
  chip("chip-inspect", null, 96, 470, t.insp - 0.1, t.tocta - 0.3);
  tl.set(["#tick-1", "#tick-2", "#tick-3"], { color: "rgba(239, 234, 224, 0.58)", scale: 1 }, 0);
  tl.fromTo("#tick-3", { color: "rgba(239, 234, 224, 0.58)", scale: 1 }, { color: "#5cffb0", scale: 1.25, duration: 0.14, ease: "power2.out", immediateRender: false }, t.trois);
  tl.to("#tick-3", { scale: 1, duration: 0.3, ease: "power3.out" }, t.trois + 0.14);
  punch(t.trois, 0.06);

  /* ── « Pour le BEA, dès l'avion touché, aucune manœuvre… » — the day again: on fire; its stopping bar runs past the runway ── */
  const c3 = t.concorde - 0.14;
  const BK = [
    [t.tocta, { run: 9300, alt: 0, pitch: 0 }],
    [c3, { run: 9300 + (c3 - t.tocta) * 260, alt: 0, pitch: 0 }],
  ];
  const bAt = (time) => planeAt(BK, time);
  const rearB = (time, local, o) => ({ ...aim(onPlane(bAt(time), local)), ...o });
  const D0 = { ...rearB(t.tocta, [60, 18, 0], { d: 470, az: 66, el: 1.5, shift: 40 }), fov: 30, ...SHARP };
  cut(t.tocta, SET.PISTE, D0, {
    ...CLEAN, ...BK[0][1], ...lit(onPlane(BK[0][1], [0, 20, 0]), 160), v1: 1,
    n2: 0.7, burst: 1, chunk: 1, surge: 0.3, tear: 1, leak: 1, fire: 1,
  });
  fly(st, BK);
  // the stopping bar: it grows ahead of the aircraft, turns red as its end passes the runway's end — on « aucune »
  const sRed = (time) => { const r = bAt(time).run; return (21075 - r) / (2.4 * r); };
  const g0 = t.aucune - 0.7, g1 = t.aucune + 0.5;
  st(g0, t.aucune - g0, { stop: sRed(t.aucune) }, "power1.in"); // its end reaches the runway's end ON « aucune »…
  st(t.aucune, g1 - t.aucune, { stop: 1 }, "power2.out"); // …and runs on past it, red
  path([
    [t.tocta, D0],
    [t.aucune, rearB(t.aucune, [20, 14, 0], { d: 500, az: 72, el: 3, shift: 0 })],
    [t.accident, rearB(t.accident, [10, 14, 0], { d: 540, az: 76, el: 4, shift: -60 })],
    [c3, rearB(c3, [0, 14, 0], { d: 580, az: 80, el: 4, shift: -120 })],
  ]);
  punch(t.aucune, 0.06);
  duelCall(tl, { from: t.commentaire - 0.5, word: t.commentaire, aAt: t.remontes, bAt: t.duelB, to: t.toabo - 0.32, toneA: null, toneB: null });

  /* ── « …le Concorde qui revole en 2001… » — clean, its tanks green; it comes, lifts off on « revole », the camera pans with it ── */
  const lift = t.revole;
  const cL = Math.max(t.toloop, t.rewind - 0.12); // the loop cuts on « Toi » (« Lui, dix-neuf minutes » stays on the next file)
  const end = cL - 0.02;
  const FK = [
    [c3, { run: 11600, alt: 0, pitch: 7 }],
    [lift, { run: 11600 + (lift - c3) * 300, alt: 0, pitch: 9 }],
    [lift + 2, { run: 11600 + (lift + 2 - c3) * 300, alt: 40, pitch: 11 }],
    [end, { run: 11600 + (end - c3) * 300, alt: 40 + (end - lift - 2) * 22, pitch: 12 }],
  ];
  const fAt = (time) => planeAt(FK, time);
  // where the camera stands, relative to the aircraft's main gear (world axes: −x ahead, +z its left), and how high
  const ride = (time, [ox, oz], h, o = {}) => {
    const s = fAt(time);
    const P = onPlane(s, [0, 0, 0]);
    return toward([P[0] + ox, Math.max(3, h), P[2] + oz], onPlane(s, [10, 12, 0]), { fov: 30, shift: -130, ...SHARP, ...o });
  };
  const OK = { ok: 1, depuis: 0 };
  const E0 = ride(c3, [-720, 330], 6);
  cut(c3, SET.PISTE, E0, { ...CLEAN, ...FK[0][1], ...lit(onPlane(FK[0][1], [0, 20, 0]), 160), ...OK });
  fly(st, FK);
  path([
    [c3, E0],
    [lift, ride(lift, [-650, 640], 7)],
    [t.toabo, ride(t.toabo, [-240, 1075], 9)],
  ]);
  punch(t.revole, 0.05, { hold: 0.16, down: 0.4 });

  /* ── abo — it climbs away, three-quarter rear and a little below; the gear comes up; the next file over it ── */
  const climb = (time, azDeg, d, below, o = {}) => {
    const s = fAt(time);
    const T = onPlane(s, [10, 12, 0]);
    const a = azDeg / R2D;
    return toward([T[0] + d * Math.sin(a), Math.max(3, T[1] - below), T[2] + d * Math.cos(a)], T, { fov: 30, shift: -170, ...SHARP, ...o });
  };
  const A1 = climb(t.toabo, 70, 620, 50);
  cut(t.toabo, SET.PISTE, A1, {});
  path([
    [t.toabo, A1],
    [t.airbus, climb(t.airbus, 76, 640, 60)],
    [t.atlantique, climb(t.atlantique, 82, 670, 68)],
    [end, climb(end, 88, 700, 74)],
  ]);
  st(t.toabo + 0.6, 1.4, { gear: 0 }, "sine.inOut"); // the gear comes up — it did not, that day
  nextFile(tl, { showAt: t.toabo + 0.2, factAt: t.airbus, hideAt: cL - 0.38, railFrom: t.toabo + 0.1, railTo: cL - 0.3 });
  punch(t.airbus, 0.05);

  /* ── « Toi, deux… parce que » — the runway, FIRST: it rolls into its first-frame place, the camera with it ── */
  const tEnd = D.tEnd;
  const V = 290; // the aircraft's speed on the first frames (acte1: 10 300 → 10 700 by « feu »)
  const k = tEnd - cL;
  const s0 = { ...AT.first, run: AT.first.run - V * k, pitch: 0 };
  // the camera closes in on POSE0 as the aircraft rolls into its place
  const L0 = { ...POSE0, ...aim(onPlane(s0, [70, 20, 0])), d: POSE0.d + 14 * k, az: POSE0.az - 1.2 * k, el: POSE0.el - 0.4 * k }; // from the left of POSE0: the low sun stays out until the last frames
  cut(cL, SET.PISTE, L0, { ...FIRST, run: s0.run, pitch: 0, ...lit(onPlane(s0, [0, 20, 0]), 160) });
  D.loop({ at: cL, rewindAt: cL, ease: "none" });
}
