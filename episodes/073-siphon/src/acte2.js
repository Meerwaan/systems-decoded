// 02 · AUTOPSIE (1/2) — « Alors… on l'ouvre. », the exploded drain, the S-bend, the stack, the heart (tobench → toprincipe).
// docs/073-actes.md « acte2.js », docs/073-actes-maj.md.
//
// « Alors… » — a cut onto the shower's drain, whole, from above, on the tray's halo; the bathroom has receded around it.
// Almost still (a breath of a push) through « Alors… on ». On « l'ouvre » the parts leave THROUGH THE DRAIN HOLE, up its
// axis, one after the other (explodeOf: grille, nut, body, the U; the pipe backs off): the camera rises with the grille,
// close, then pulls back on the whole pile as it settles (« Sous la grille »), and slides down it to the U (« un coude : le
// siphon »). No wide still frame: the drain is 11 cm wide, so the camera never stops on the pile.
// « Ta cuvette a un coude pareil » — the camera travels 155 cm to the WC, which comes apart in section: its S-bend, the same
// coude, moulded in the porcelain. « Dessous, la colonne » — down through the X-ray floor and wall to the stack, the sewer's
// glow coming up. « Et au creux… » — a cut back to the exploded U, close: it opens in section, the seal lights up veille.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, BENCHED } from "./world.js";

const P = { side: 0, roll: 0, drift: 0.3, dof: 0 };
// reprise v3 (13/12): the bathroom in its own light (room 1, sun 1: the v3 key is neutral, the room in its dimness), every
// part solid. « Alors… » — the chrome grille ≈ 60 % of the width, its rim in the sun, the tiled tray behind; a breath of a push
// (higher than VIEW.bonde, el 14 → 32: the grille ≈ 65 % at y 740–1140, the tray's sun patches and the beam around it; planche v4/bonde.jpg D)
const BONDE_IN = { ...VIEW.bonde, ...P, d: 52, az: 50, el: 32, shift: 60 };
const BONDE = { ...VIEW.bonde, ...P, d: 48, az: 50, el: 32, shift: 60 };
// « l'ouvre » — a CUT a few frames before the word, 80° round (az 60 → −20, the exploded view's side), on the drain still
// shut and the same size; then the camera rises with the grille, close (the grille ≈ 30 cm up at +0.35 s)
const OPEN0 = { tx: 154, ty: 8, tz: -23, d: 62, az: -20, el: 30, fov: 34, shift: 0, ...P };
const RISE = { tx: 154, ty: 30, tz: -23, d: 90, az: -26, el: 20, fov: 34, shift: 90 };
// the whole pile settling, the camera still pulling back (never a still wide frame): grille → body (« Sous la grille »), then down to the U
const PILE = { ...VIEW.exploded, ...P, tx: 149, ty: 30, az: -30, el: 16, d: 108, shift: 110 }; // shift 160 → 110: the grille under the header (v4/suite 18.8); tx 149, d 108: the U rising bottom left stays in the frame
const PILE_OUT = { tx: 149, ty: 17, tz: -23, d: 104, az: -26, el: 12, fov: 34, shift: 90 };
// down the pile to the U (« un coude : le siphon »): the solid PVC U over the tiled tray, the shower's faience behind
const COUDE = { tx: 147, ty: 12, tz: -23, d: 86, az: -22, el: 10, fov: 32, shift: 60 }; // the outlet coupler inside the left edge
const COUDE_OUT = { tx: 147, ty: 12, tz: -23, d: 80, az: -26, el: 11, fov: 32, shift: 60 };
// « Ta cuvette » — a cut matched on the form: the WC whole, then comes apart on « pareil » (its S-bend, solid white cut face);
// the slow push while the porcelain is named
// (v4: at d 182 / 165 the pan was twice the frame, the seat in the header and the S cropped: further, the pan whole in the band)
const WC_IN = { ...VIEW.wcHalf, ...P, ty: 36, d: 330, az: -60, el: 8, shift: -60 }; // retouche 13/12: d 300 → 330, shift 35 → −60 (the cistern under the header)
const WC_HALF = { ...VIEW.wcHalf, ...P, ty: 36, d: 290, az: -72, el: 5, shift: -40 }; // retouche 13/12: ty 24 → 36, d 240 → 290, shift −40 (21,6: the cistern was in the header)
const WC_PUSH = { tx: 0, ty: 36, tz: -28, d: 275, az: -68, el: 5, fov: 34, shift: -40 }; // retouche 13/12: d 215 → 275 (23,4: idem)
// « Dessous, la colonne file à l'égout » — a CUT to the stack in its duct (under 1, wall 1: SOLID cutaways, the stack solid
// in the slice of the floor and the wall; no X-ray here), then a slow push down it toward the sewer's glow
const STACK = { ...VIEW.stack, ...P };
const STACK_OUT = { ...VIEW.stack, d: 236, el: 16, az: -20, shift: -30 };
// « Et au creux… le cœur » — a CUT under the floor to the U in its place (the floor's cutaway: tiles, screed, slab in their
// slice, the tray above, the wall behind), it opens in section on « creux », the seal lights on « cœur »; it ends on
// acte2b's SECTION (the principle starts there)
const HEART = { tx: 149, ty: -8, tz: -23, d: 96, az: -30, el: 6, fov: 32, shift: 40, ...P }; // el ≤ 6: the tray's edge a thin band above, not a white blur at the header
const HEART_END = { tx: 149, ty: -8, tz: -23, d: 82, az: -19, el: 5, fov: 32, shift: 25 };

// the light: what it stands around (the halo), and how wide
const L_DRAIN = { fx: 155, fy: 4, fz: -23, fs: 60 };
const L_PILE = { fx: 152, fy: 18, fz: -23, fs: 70 };
const L_WC = { fx: 0, fy: 4, fz: -28, fs: 70 };
const L_STACK = { fx: 50, fy: -40, fz: -75, fs: 140 };
const L_U = { fx: 149, fy: -8, fz: -23, fs: 45 };
// the room as the v3 sets light it (never brighter): what every cut of this act sets
const ROOM = { ...BENCHED, room: 1, sun: 1, sewer: 0, level: 1, section: 0, wall: 0, halfWC: 0, litWC: 0, litShower: 0, litBasin: 0 };

export default function acte2({ D, world, co }) {
  const { tl, st, shot, cut, path, punch, chip } = D;
  const A = world.siphon.A;
  const t = D.times({
    tobench: "tobench", ouvre: "ouvre", on: "ouvre:on", explode: "explode",
    sous: "eclate:Sous", grille: "grille", coude: "eclate:coude", siphon: "siphon", ta: "eclate:Ta", cuvette: "cuvette",
    porcelaine: "porcelaine", dessous: "eclate:Dessous", colonne: "colonne", 
    et: "eclate:Et", creux: "creux", coeur: "coeur", garde: "garde", toprincipe: "toprincipe",
  });
  setAct(tl, 2, t.ouvre);

  /* ───────────── « Alors… on » — the drain whole, chrome on its tiled tray, contre-jour; still ───────────── */
  cut(t.tobench, SET.SCENE, BONDE_IN, { ...ROOM, under: 0, explode: 0, ...L_DRAIN });
  shot(t.tobench, t.explode - 0.14 - t.tobench, BONDE, "sine.inOut");

  /* ───────────── « l'ouvre » — a cut, then out through the drain hole, in cascade, up its axis ───────────── */
  cut(t.explode - 0.14, SET.SCENE, OPEN0, { ...ROOM, under: 0, explode: 0, ...L_DRAIN });
  // linear: explodeOf staggers the parts and eases each one (power3.out) — grille, nut, body, U, the pipe backs off
  st(t.explode, 1.1, { explode: 1 }, "none");
  st(t.explode, 1.2, L_PILE, "sine.inOut");
  path([
    [t.explode - 0.14, OPEN0],
    [t.explode + 0.36, RISE],
    [t.grille - 0.1, PILE],
    [t.coude - 0.05, PILE_OUT],
    [t.siphon - 0.05, COUDE],
    [t.ta - 0.12, COUDE_OUT],
  ], { from: "rest", to: "go" }); // from a stop: the cut lands sharp (no smear on its first frame)

  const cGrille = co.add({ title: "Grille", x: 250, y: 470, align: "end", anchor: A.grille });
  cGrille.show(tl, t.grille - 0.2).hide(tl, t.coude + 0.15);
  const cSiphon = co.add({ title: "Siphon", x: 600, y: 520, align: "start", tone: "system", anchor: A.seal });
  cSiphon.show(tl, t.siphon - 0.24).hide(tl, t.ta - 0.45);
  punch(t.siphon, 0.06);

  /* ───────────── « Ta cuvette a un coude pareil, moulé dans sa porcelaine » ───────────── */
  // the shower's drain is put back together off screen (the heart is seen in place, under the floor)
  cut(t.ta - 0.12, SET.SCENE, WC_IN, { ...ROOM, under: 0, explode: 0, ...L_WC });
  path([
    [t.ta - 0.12, WC_IN],
    [t.porcelaine - 0.3, WC_HALF],
    [t.dessous - 0.12, WC_PUSH],
  ], { from: "go", to: "go" });
  st(t.cuvette + 0.12, 0.75, { halfWC: 1 }, "sine.inOut"); // on « pareil » the −x half has slid away: the S-bend in the porcelain
  st(t.porcelaine - 0.1, 0.4, { litWC: 0.6 }, "sine.out");
  const cCuvette = co.add({ title: "Cuvette", x: 130, y: 1150, align: "start", anchor: A.weir });
  cCuvette.show(tl, t.porcelaine - 0.52).hide(tl, t.dessous - 0.3);

  /* ───────────── « Dessous, la colonne file à l'égout » — solid cutaways, no X-ray ───────────── */
  cut(t.dessous - 0.12, SET.SCENE, STACK, { ...ROOM, under: 1, wall: 1, explode: 0, halfWC: 1, litWC: 0.6, sewer: 0.5, ...L_STACK });
  shot(t.dessous - 0.12, t.et - t.dessous, STACK_OUT, "sine.inOut");
  st(t.dessous + 0.2, 1.4, { sewer: 1 }, "sine.inOut"); // the sewer's glow comes up at the foot of the stack
  const cColonne = co.add({ title: "Colonne", x: 620, y: 880, align: "start", anchor: A.stack });
  cColonne.show(tl, t.colonne - 0.2).hide(tl, t.et - 0.4);
  punch(t.colonne, 0.06);

  /* ───────────── « Et au creux… le cœur : la garde d'eau » — the U in its place, under the floor ───────────── */
  cut(t.et - 0.12, SET.SCENE, HEART, { ...ROOM, under: 1, explode: 0, ...L_U });
  shot(t.et - 0.12, t.toprincipe - t.et + 0.1, HEART_END, "sine.inOut");
  st(t.creux, 0.5, { section: 1 }, "sine.inOut");
  st(t.coeur, 0.45, { litShower: 1 }, "sine.out");
  chip("chip-coeur", null, 96, 470, t.garde + 0.02, t.toprincipe - 0.12);
  punch(t.garde, 0.06);
}
