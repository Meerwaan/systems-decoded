// 02 · AUTOPSIE — « Alors… on l'ouvre. » and the exploded cassette (tobench → toprincipe).
//
// Act 1 leaves the hero cassette drawn out of its slot (VIEW.slot, `pull` 1). On `tobench`, between « Alors… » and
// « on », the same cassette stands on the bench at the same place of the picture (benchCut; the pose is moved by the
// 26 cm of `pull`, so the box does not jump), on a pool of light that comes up under it. On « on » it comes apart: the
// −x flank falls flat toward the lens, the lid lifts, the bundle fans out, the reservoir and the control box rise.
// Then ONE move that never stops (D.path), a key per idea of the sentence:
//   « La cassette : »                  pulled back to the whole exploded column, the shell glows faintly
//   « des billets serrés en liasse. »  down along the fanned bundle's edge, the notes glow
//   « Dans certains distributeurs… »   up the bundle toward the back (nothing new lights: « certains » has no image)
//   « un boîtier veille… décide seul » the control box, its edge breathing; punch on « seul »
//   « Et au cœur… un réservoir d'encre. » the rest goes glass (`core`), the camera closes on the reservoir; it glows
//                                       on « encre ». The labels sit in the top slot, one at a time, gone before the cut.
// The exploded view is dark (11 % lit, journal cassette): the pool is pushed up and the light tightened round the
// column, and each named part carries its faint veille glow.
import { setAct } from "@kit/overlay.js";
import { benchCut } from "@kit/blocks.js";
import { SET, HOME, VIEW, BENCHED, SYSTEM } from "./world.js";

const PULL = 26; // cm: the hero cassette drawn out of its slot at the end of act 1 (world.js: slotMount.z = 26 · pull)
const POOL = 0.55; // the bench's pool under the exploded view (BENCHED says 0.2: too dark for a column of dark steel)
// the light round the column, then round the reservoir
const L_COLUMN = { fx: 0, fy: 24, fz: -4, fs: 44 };
const L_CORE = { fx: 0, fy: 50, fz: -14, fs: 30 };

export default function acte2({ D }) {
  const { tl, st, chip, punch } = D;
  const t = D.times({
    ouvre: "ouvre", tobench: "tobench", explode: "explode",
    cassette: "eclate:cassette", billets: "eclate:billets", liasse: "eclate:liasse", liasseEnd: "eclate:liasse$",
    certains: "eclate:certains", boitier: "eclate:boîtier", decide: "eclate:décide", seul: "eclate:seul#2",
    coeur: "eclate:cœur", reservoir: "eclate:réservoir", encre: "eclate:encre", end: "eclate$", toprincipe: "toprincipe",
  });
  setAct(tl, 2, t.ouvre);

  /* ── « …on l'ouvre. » — the same cassette, the same place of the picture, now on the bench ── */
  const view = { ...VIEW.slot, tz: VIEW.slot.tz - PULL };
  const bench = benchCut(D, { at: t.tobench, set: SET.BENCH, view, origin: HOME, state: { ...BENCHED, ...L_COLUMN, fs: SYSTEM.size }, pool: POOL, grid: 0.2 });
  st(t.explode, 1.2, { explode: 1 }, "power2.out");
  st(t.explode, 1.4, L_COLUMN, "sine.inOut");

  /* ── the camera: one move, a key per idea ── */
  D.path(
    [
      [t.tobench + 0.02, bench],
      [t.explode + 0.3, { tx: 0, ty: 18, tz: -10, d: 150, az: -36, el: 13, shift: 60 }],
      [t.cassette + 0.1, { tx: 0, ty: 30, tz: -6, d: 300, az: -30, el: 14, shift: 30 }],
      [t.liasse - 0.1, { ...VIEW.bundle, d: 95, az: -52 }],
      [t.certains + 0.5, { tx: 0, ty: 20, tz: -6, d: 175, az: -44, el: 20, shift: 40 }],
      [t.decide - 0.2, { ...VIEW.ctrl, d: 110, az: -32 }],
      [t.coeur + 0.3, { tx: 0, ty: 50, tz: -18, d: 100, az: -40, el: 12, shift: 90 }],
      [t.encre, { ...VIEW.core, d: 80, az: -44 }],
      [t.toprincipe, { ...VIEW.core, d: 72, az: -36, el: 12 }],
    ],
    { from: "rest", to: "go" },
  );

  /* ── « La cassette : » ── */
  st(t.cassette - 0.1, 0.4, { litCase: 1 }, "sine.out");
  chip("chip-cassette", null, 96, 470, t.cassette - 0.05, t.billets - 0.15);

  /* ── « des billets serrés en liasse. » ── */
  st(t.billets, 0.4, { litBills: 1 }, "sine.out");
  st(t.billets, 0.6, { litCase: 0.35 }, "sine.inOut");
  chip("chip-liasse", null, 96, 470, t.billets + 0.05, t.certains - 0.3);

  /* ── « un boîtier veille avec eux, et décide seul. » ── */
  st(t.boitier - 0.1, 0.4, { litCtrl: 1 }, "sine.out");
  st(t.boitier, 0.6, { litBills: 0.35 }, "sine.inOut");
  chip("chip-boitier", null, 96, 470, t.decide - 0.1, t.coeur - 0.2);
  punch(t.seul, 0.06);

  /* ── « Et au cœur… un réservoir d'encre. » ── */
  st(t.coeur - 0.05, 0.8, { core: 1, litCase: 0, litBills: 0, litCtrl: 0, ...L_CORE }, "sine.inOut");
  st(t.encre - 0.1, 0.4, { litInk: 1 }, "sine.out");
  chip("chip-encre", null, 96, 470, t.encre - 0.1, t.toprincipe - 0.2);
}
