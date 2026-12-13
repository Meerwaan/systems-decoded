// 02 · AUTOPSIE (2/2) — the principle and the rest (toprincipe → tozero). docs/073-actes.md « acte2b.js », docs/073-actes-maj.md.
//
// « Pourquoi ça marche ? » — a cut onto the shower's U, back in place and in section, its seal glowing veille, under the
// X-ray floor; ONE slow move that never stops through the whole principle: it orbits, slides toward the outlet leg while the
// sewer air comes up the pipe and butts on the water (« l'air doit chasser ce bouchon »: the outlet surface is pushed down,
// the inlet one rises), then backs off and sinks the U under the giant figure (« environ cinq centimètres »), the ruler
// spanning dip to crest; on « lourd » the water pushes back and the air ebbs.
// « Chaque chasse la renouvelle » — a cut to the WC in section: the flush empties the S-bend and refills it, the seal glows.
// « Mais une douche oubliée… personne ne la remplit » — the camera leaves the WC and trucks along the X-ray floor to the
// shower: the dry grille above, the U below, its seal slowly going down (the header's « Garde » follows `level`).
import { SET, VIEW, BENCHED } from "./world.js";
import { keyFigure } from "@kit/blocks.js";

const P = { side: 0, roll: 0, drift: 0.3, dof: 0, fov: 32 };
// v4 (13/12, standard 064): the U is SOLID PVC in its place, never on black — seen from the window side, under the tray:
// the tray and its chrome grille above it, the faience of the back wall at the top, the slab's cut face (concrete, its
// aggregate) behind it. The X-rays only for the principle's two sentences (« chasser ce bouchon », « cinq centimètres »).
// « Pourquoi ça marche ? » — a cut onto the U under the shower; ONE slow orbit through the whole principle
const U_IN = { ...P, tx: 149, ty: -8, tz: -23, d: 108, az: 18, el: 11, shift: 10 }; // the uKey spot lights the slab's cut face behind
const U_B = { tx: 149, ty: -8, tz: -23, d: 102, az: 14, el: 10, shift: 15 };
// « l'air doit chasser ce bouchon du coude » — closer, the outlet leg and the air in the pipe
const U_PUSH = { tx: 148, ty: -8, tz: -23, d: 94, az: 9, el: 9, shift: 20 };
const U_PUSH_B = { tx: 148, ty: -8, tz: -23, d: 92, az: 6, el: 9, shift: 15 };
// « environ cinq centimètres » — backed off, the U low (y 800–1200) under the giant figure
const LOW = { tx: 149, ty: -8, tz: -23, d: 112, az: 2, el: 8, shift: -130 };
const LOW_B = { tx: 149, ty: -8, tz: -23, d: 106, az: -2, el: 8, shift: -130 };
// « Chaque chasse la renouvelle » — the pan in section in its room (VIEW.wcHalf, v3): the S-bend big, a slow push
// retouche v5: d 165 → 172, shift 40 → −20: the tank under the header from the cut (36.31), the pan still ≈ 85 % wide
const WC_S = { ...P, tx: 0, ty: 24, tz: -28, d: 172, az: -72, el: 0, fov: 34, shift: -20 };
const WC_S_B = { tx: 0, ty: 24, tz: -28, d: 158, az: -68, el: 1, fov: 34, shift: -20 };
// « Mais une douche oubliée… » — the shower in its room: the dry grille on the tray, the faience behind, and under the
// tray through the floor's cutaway the U in section (solid), its seal going down
const SHOWER_W = { ...P, tx: 150, ty: -4, tz: -23, d: 115, az: -34, el: 16, shift: -20 };
const SHOWER_END = { tx: 150, ty: -4, tz: -23, d: 102, az: -26, el: 14, shift: -20 };

// the light: what it stands around (the halo), and how wide
const L_U = { fx: 149, fy: -8, fz: -23, fs: 45 };
const L_WC = { fx: 0, fy: 14, fz: -29, fs: 70 };
const L_SHOWER = { fx: 150, fy: -2, fz: -23, fs: 60 };

export default function acte2b({ D }) {
  const { tl, st, shot, cut, path, punch, chip } = D;
  const t = D.times({
    toprincipe: "toprincipe", passer: "principe:passer", chasser: "chasser", coude: "principe:coude", mais: "principe:Mais",
    cinq: "cinq", lourd: "lourd", torepos: "torepos", chasse: "chasse", renouvelle: "repos:renouvelle",
    mais2: "repos:Mais", oubliee: "oubliee", personne: "repos:personne", remplit: "remplit", tozero: "tozero",
  });

  /* ───────────── « Pourquoi ça marche ? » — the U in its place, under the shower, solid ───────────── */
  // the room keeps its light (room 1, sun 1: the warm bathroom around the cutaway, as on the v3 plate); nothing lit yet
  cut(t.toprincipe, SET.SCENE, U_IN, {
    ...BENCHED, room: 1, sun: 1, level: 1, section: 0, under: 1, wall: 0, explode: 0, halfWC: 0, xray: 0,
    litShower: 0, litWC: 0, litBasin: 0, ...L_U,
  });
  // one move through the whole principle: orbit → closer on the outlet leg → backed off under the figure; it never stops
  path([
    [t.toprincipe, U_IN],
    [t.passer, U_B],
    [t.chasser, U_PUSH],
    [t.coude + 0.2, U_PUSH_B],
    [t.mais + 0.35, LOW],
    [t.torepos, LOW_B],
  ], { from: "go", to: "go" });

  /* ───────────── « Pour passer, l'air doit chasser ce bouchon du coude » — X-rays: the water inside ───────────── */
  st(t.passer - 0.3, 0.5, { xray: 1, litShower: 0.8 }, "sine.inOut"); // the PVC turns to glass: the seal, lit
  st(t.passer - 0.15, 1.1, { gas: 0.7 }, "sine.inOut"); // the sewer air comes up the pipe and butts on the outlet surface
  st(t.chasser, 0.5, { push: 1 }, "power2.out"); //      it presses: the outlet surface goes down, the inlet one rises
  chip("chip-air", null, 96, 470, t.passer + 0.45, t.mais - 0.3);

  /* ───────────── « Mais environ cinq centimètres d'eau, c'est trop lourd pour l'égout » ───────────── */
  st(t.mais + 0.2, 0.5, { ruler: 1 }, "sine.out"); // dip to crest: the seal's height
  keyFigure(tl, {
    at: t.cinq - 0.15, hideAt: t.torepos - 0.33, value: 5, from: 0, count: 0.4, prefix: "≈ ",
    unit: "centimètres", kicker: "Le bouchon d'eau", tone: "veille",
  });
  st(t.lourd, 0.6, { push: 0 }, "power2.inOut"); //        the water holds: it pushes back
  st(t.lourd, 0.8, { gas: 0.15 }, "sine.inOut"); //         and the air ebbs down the pipe
  punch(t.lourd, 0.06);
  // back to the solid U before the cut: the X-rays held two sentences, no more
  st(t.lourd + 0.3, 0.5, { xray: 0, ruler: 0, litShower: 0 }, "sine.inOut");

  /* ───────────── « Chaque chasse la renouvelle » — the pan in section, the flush ───────────── */
  cut(t.torepos, SET.SCENE, WC_S, {
    ...BENCHED, room: 0.7, sun: 0.4, level: 1, section: 0, under: 1, wall: 0, explode: 0, halfWC: 1, xray: 0, ruler: 0,
    gas: 0, push: 0, litWC: 0.6, litShower: 0, litBasin: 0, flush: 0, ...L_WC,
  });
  path([
    [t.torepos, WC_S],
    [t.mais2 - 0.12, WC_S_B],
  ], { from: "go", to: "go" });
  st(t.torepos + 0.1, t.renouvelle - t.torepos - 0.1, { flush: 0.5 }, "none"); // the bowl empties through the S
  st(t.renouvelle, t.mais2 - 0.17 - t.renouvelle, { flush: 1 }, "sine.out"); //   …and refills it: a new seal, done before the cut
  st(t.renouvelle + 0.3, 0.4, { litWC: 1 }, "sine.out");

  /* ───────────── « Mais une douche oubliée… personne ne la remplit » ───────────── */
  // a cut to the shower in its room (a 150-cm truck from the WC shows an empty frame midway): the dry grille on the tray,
  // and under it, through the floor's cutaway, the U in section — solid PVC, its water a solid volume, going down
  cut(t.mais2 - 0.12, SET.SCENE, SHOWER_W, {
    ...BENCHED, room: 1, sun: 1, level: 1, section: 1, under: 1, wall: 0, explode: 0, halfWC: 0, xray: 0, ruler: 0,
    gas: 0, push: 0, litWC: 0, litShower: 0.6, litBasin: 0, flush: 1, ...L_SHOWER,
  });
  shot(t.mais2 - 0.12, t.tozero - t.mais2 + 0.12, SHOWER_END, "sine.inOut");
  st(t.oubliee, 0.8, { litShower: 0.3 }, "sine.inOut"); // forgotten: its glow fades
  st(t.oubliee - 0.2, t.remplit + 0.25 - t.oubliee, { level: 0.85 }, "sine.inOut"); // nobody fills it: the seal goes down
  punch(t.remplit, 0.06);
}
