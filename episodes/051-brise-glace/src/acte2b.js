// 02 · AUTOPSIE (suite) — `torepos` (43.43) → `tozero` (49.99). docs/051-actes.md, « ## acte2b.js ».
//
// Act 2 leaves the stem and its broken plate in profile on the bench (VIEW.principle). The cut lands on the SAME stem,
// in the same profile, in the ice: plain ice, the icebreaker going ahead (the ice slides aft, `run`), the sea
// see-through at the bow (`bowWater`) so that the plate is seen bending under the water. « la plaque plie » : the plate
// sags under the stem; « se fend » : the white crack runs across it (the word hits); « les blocs basculent sous la
// coque » : the blocks turn on edge and slide aft under the hull — the camera follows them along the flank, in ONE move
// that does not stop. « Mais » : the light turns signal on the word, and the same move rises, by ratio, to the high
// view (VIEW.high): the pack all round him closes on « referme », the channel behind him shuts. Act 3 cuts from there.
import { SET, VIEW, STAGED } from "./world.js";
import { CONTACT } from "./plan.js";

/* ── the camera: one move, from the stem to the pack seen from above ── */
// the stem from its port side, a little above the ice: the bow whole, the plate under it (the raccord with act 2's
// last frame: the same stem, nearly the same side — a profile at the ice's level is all foreground ice here)
// (retouche 15/11: higher and farther, shift 60 — at d 8 500 / shift 150 the hull was cut under the header and the
// plate was a sliver; here the stem is whole under y 436 and the plate reads below it)
const SIDE = { tx: 0, ty: 0, tz: -5200, d: 13000, az: -110, el: 22, fov: 28, shift: 60 };
// « se fend » : a little closer, a little higher, onto the crack
const SPLIT = { tz: -5100, d: 12500, az: -105, el: 23 };
// « basculent » : the blocks start their slide aft: the camera goes with them
const TUMBLE = { tz: -4600, d: 12500, az: -96, el: 26, fov: 30 };
// then ONE even rise to VIEW.high (retouche 15/11: the RISE / UP keys made it jump from 0.19 to 0.51 of log-distance
// per second at « Mais » — qa: heurté at 48.6)

/* ── the light: what it stands around, and how wide ── */
const L_STEM = { fx: 0, fy: 0, fz: CONTACT.edge, fs: 4000 };
const L_FLANK = { fx: 0, fy: 100, fz: -2800, fs: 9000 };
const L_SHIP = { fx: 0, fy: 300, fz: -1500, fs: 15000 };

export default function acte2b({ D }) {
  const { st, now, cut, path, punch } = D;
  const t = D.times({
    torepos: "torepos", plie: "repos:plie", fend: "fend", basculent: "basculent", coque: "repos:coque",
    labas: "labas", referme: "referme2", tozero: "tozero",
  });

  /* ───────────── « En glace plate, la plaque plie, » — the same stem, in the ice ───────────── */
  cut(t.torepos, SET.ICE, SIDE, {
    ...STAGED, ...L_STEM,
    shok: 0, crowd: 0, line: 0, wind: 0, heli: 0, days: 0, apart: 11000,
    close: 0.7, wake: 1, run: 0, ridge: 0, crest: 0, grip: 0,
    bend: 0, crack: 0, crush: 0, tumble: 0, straight: 0, push: 0,
    section: 0, tanks: 0, pump: 0, heel: 0, prop: 0.6, bowWater: 1, mood: 0,
  });
  // he goes ahead at a walking pace through the plain ice (the ice slides aft), then slows as the pack closes
  st(t.torepos, t.labas - t.torepos, { run: 9 }, "none");
  st(t.labas, t.tozero - t.labas, { run: 11 }, "power2.out");
  // the plate sags under the stem until « plie »
  st(t.torepos + 0.35, t.plie + 0.2 - (t.torepos + 0.35), { bend: 1 }, "sine.inOut");

  /* ───────────── « se fend, et les blocs basculent sous la coque. » ───────────── */
  st(t.fend - 0.05, 0.8, { crack: 1 }, "none"); // the white line lives on the word (0.02 → 0.45 of crack)
  punch(t.fend, 0.06);
  // on edge by the stem (0 → 0.45), then aft and under the hull (→ 1)
  st(t.basculent - 0.45, t.labas + 0.6 - (t.basculent - 0.45), { tumble: 1 }, "sine.inOut");

  /* ───────────── « Mais là-bas… la glace se referme. » ───────────── */
  st(t.labas - 0.05, 0.3, { mood: 1 }, "power2.out");
  // the sea goes opaque again once the camera is above the hull (the blocks are under it, hidden by it)
  now(t.labas + 0.75, { bowWater: 0 });
  st(t.labas + 0.35, t.referme + 0.15 - (t.labas + 0.35), { close: 1, wake: 0 }, "sine.inOut");
  punch(t.referme, 0.05, { up: 0.08, hold: 0.12, down: 0.35 });

  // the light goes with the camera: the stem, the flank, the ship in its pack
  st(t.basculent - 0.2, t.labas - t.basculent + 0.2, L_FLANK, "sine.inOut");
  st(t.labas, t.referme - t.labas, L_SHIP, "sine.inOut");

  /* ───────────── the camera: one move that never stops ───────────── */
  path([
    [t.torepos, SIDE],
    [t.fend, SPLIT],
    [t.basculent + 0.2, TUMBLE],
    [t.tozero, VIEW.high],
  ]);
}
