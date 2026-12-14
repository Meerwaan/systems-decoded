// 02 · AUTOPSIE — « Alors… on l'ouvre », eclate (17.64 → 27.66 s). docs/076-actes.md « acte2.js », docs/076-actes-maj.md.
//
// The cut to the bench: the mixer whole, plein, three quarters, in the dimmed bathroom, almost still on « Alors… ».
// On « l'ouvre » the handle unscrews and the cartridge leaves the bar along its own axis, part after part (0.15 s
// each, the cascade is plan.js explodeOf) — and the camera PUSHES in on it (never a pull-back): the line lands in the
// middle third of the frame (y ≈ 800–1000, under the top slot), as big as a close-up, the window's cold edge on the
// brass. « La cartouche, en laiton »: the line turns a little, its label above it. « Entre le chaud et le froid, un
// tiroir qui dose »: the parts close up (explode 1 → 0.45), the cartridge in section, the spool between its two
// seats, the hot and the cold coming in; on « dose » it goes to and fro. « Et dans ton mélange… »: the camera follows
// the mixed water down the bar to the cup; « le cœur : une coupelle de cire »: the brass cup in the cut chrome bar,
// lit warm — the brightest thing of the frame. Act 2b goes on from that pose and that state.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, BENCHED } from "./world.js";

/* ── the poses ── */
// « Alors… »: the whole mixer, held, a breath closer at the end (the push starts from here)
// (VIEW.whole moved back and left: the whole bar in the frame, its handle clear of the app's buttons)
const WHOLE = { ...VIEW.whole, tx: 140, ty: 116, d: 215, el: 10, side: 60, drift: 0.15 };
const WHOLE_IN = { ...WHOLE, d: WHOLE.d - 9 };
// the exploded line in the middle third (y ≈ 800–1000), tip clear of the app's buttons (side), as close as it holds
const OPEN = { ...VIEW.exploded, d: 62, shift: 70, side: 40 };
// « La cartouche, en laiton »: the line turns a little (az +9) and comes a breath nearer
const OPEN_TURN = { ...OPEN, az: VIEW.exploded.az + 9, el: VIEW.exploded.el + 2, d: 58 };
// « un tiroir qui dose »: the cartridge back home in the bar, cut open: the spool (x 153.5) between its hot seat (151.5,
// the hot water in signal) and its cold seat (155.5, the cold in ink)
const SPOOL = { ...VIEW.section, tx: 153.6, ty: 110, tz: -61, d: 40, az: 26, el: 12, fov: 34, shift: -40, side: 0, drift: 0.3, dof: 0 };
// « Et dans ton mélange… »: down the bar with the mixed water, toward the cup
// the cut on « Entre… »: the same cartridge, home in its bar and cut open, a little wider and lower (the push goes on)
const SPOOL_WIDE = { ...SPOOL, d: 47, az: 21, el: 11, shift: -20 };
const MIX = { ...SPOOL, tx: 150.5, d: 30, az: 30, el: 12, shift: -40 };
// « le cœur : une coupelle de cire »: the cup (x ≈ 146–149.5 at explode 0) in the cut chrome bar, the bar seen round it
// (VIEW.heart was set for explode 0.45; here the cup is home: x − 2.1, wider, lower lens so the bar's top edge stays thin;
// the cup at y ≈ 870 so that its label, placed under it as act 2b places it, stays clear of it and of the captions)
export const HEART = { ...VIEW.heart, tx: 148.4, ty: 110.3, tz: -61, d: 20, az: 28, el: 4, fov: 32, shift: 90 };
const HEART_IN = { ...HEART, d: HEART.d - 1.5 };

export default function acte2({ D, world }) {
  const { tl, st, shot, cut, chip } = D;
  const A = world.mitigeur.A;
  const t = D.times({
    tobench: "tobench", explode: "explode", eclate: "eclate", laiton: "eclate:laiton", entre: "eclate:entre",
    tiroir: "eclate:tiroir", dose: "eclate:dose", mel: "eclate:mélange", coeur: "eclate:cœur", coupelle: "eclate:coupelle",
    cire: "eclate:cire", cartouche: "eclate:cartouche", principe: "principe",
  });
  const end = t.principe - 0.12; // act 2b cuts there
  setAct(tl, 2, t.tobench);

  // the bench: the bathroom dimmed round the mixer, the cartridge in place, nothing lit but the room
  cut(t.tobench, SET.SCENE, WHOLE, {
    ...BENCHED, see: 0, section: 0, explode: 0, melt: 0.4, spool: 0, litWax: 0, calc: 0, hot: 1, cold: 1, heat: 0.5,
  });
  shot(t.tobench + 0.02, t.explode - 0.1 - t.tobench, WHOLE_IN, "sine.in");

  // « l'ouvre »: the cascade (0.15 s a part), the camera pushes in on the line
  st(t.explode, 2.15, { explode: 1 }, "none");
  shot(t.explode - 0.08, 2.3, OPEN, "sine.out", WHOLE_IN.d);

  // « La cartouche, en laiton »
  shot(t.explode + 2.22, t.entre - 0.1 - t.explode - 2.22, OPEN_TURN, "sine.inOut");
  chip("chip-cartouche", null, 420, 560, t.cartouche - 0.1, t.entre - 0.3);
  D.punch(t.laiton, 0.06, { hold: 0.16, down: 0.4 }); // let go before the cut on « Entre… »

  // « Entre le chaud et le froid, un tiroir qui dose »: a cut to the same cartridge, home in its bar, cut open (the
  // reassembly in shot brushed the lens: the handle flew back past it, blurred, 22.2 s) — the hot seat in signal, the
  // spool, the cold seat; the push goes on toward the spool
  cut(t.entre - 0.1, SET.SCENE, SPOOL_WIDE, {
    ...BENCHED, see: 1, section: 1, explode: 0, melt: 0.4, spool: 0, litWax: 0, calc: 0, hot: 1, cold: 1, heat: 0.5,
  });
  shot(t.entre - 0.08, t.tiroir - t.entre + 0.2, SPOOL, "sine.inOut");
  chip("chip-tiroir", null, 420, 560, t.tiroir - 0.1, t.mel - 0.3);
  st(t.dose - 0.05, 0.22, { spool: 0.4 }, "sine.inOut");
  st(t.dose + 0.17, 0.32, { spool: -0.4 }, "sine.inOut");
  st(t.dose + 0.49, 0.3, { spool: 0 }, "sine.inOut");

  // « Et dans ton mélange… le cœur : une coupelle de cire »
  shot(t.tiroir + 0.3, t.coeur - t.tiroir - 0.6, MIX, "sine.inOut");
  shot(t.coeur - 0.3, 0.9, HEART, "sine.inOut", MIX.d);
  shot(t.coeur + 0.6, end - t.coeur - 0.6, HEART_IN, "sine.inOut");
  st(t.coupelle - 0.1, 0.5, { litWax: 1 }, "power2.out");
  chip("chip-cire", A.coupelle, -40, 150, t.coupelle - 0.05, end - 0.2); // act 2b's placement: its follow wins
  D.punch(t.cire, 0.05);
}
