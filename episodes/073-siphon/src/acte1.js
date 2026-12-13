// 01 · MENACE — accroche, promesse, scene (0 → tobench). docs/073-actes.md « acte1.js », docs/073-actes-maj.md.
//
// THE HOOK, one move, no cut (0 → 7.1). The first frame (POSE0 / FIRST, candidate N): the pan cut in two, seen from the
// window side; the S-bend's water lit veille; the sewer air (signal) up the black drain and the S's outlet leg, stopped
// dead against the water. It moves from frame 1 by its subject (the volutes run up the drain), the camera closes in:
//   « …donnent sur l'égout »   the camera drops along the drain under the floor, to its bend toward the stack; the drain
//                              turns to glass (`xray`, two phrases), the sewer air seen inside, solid again by « sent »
//   « Rien ne les ferme… »     and climbs back up the same red channel: nothing closes it, up to the water
//   « …ça ne sent rien »       the red front stopped against the green, close (the title card has left above)
//   « une flaque d'eau »       closer still, the seal alone (CLOSE): the room's air above, the sewer's below
// THE PROMISE (7.1 → 9.95): the camera leaves the pan and slides to the shower's grille, which is dry (`level` 0.3:
//   the header turns « Sec ») and fumes (`gas`, `through`) — « pourquoi ta douche pue ? ».
// THE SCENE, two cuts: the door of the bathroom from inside (« Tu rentres »: it opens, the suitcase, then the camera
//   turns to the fuming shower on « pourri »); the pan whole in its sun (« Pas tes toilettes »), and a slide from it to
//   the shower's grille (cut on « l'égout »), low, the floor cut open (solid): under the grille the dry U, the plume above
//   (« l'égout respire… par la bonde »). Act 2 cuts at tobench.
//
// No flush in this act: with `flush` > 0 the S-bend fills to its horn and the sewer air is no longer seen in it
// (docs/073-actes-maj.md §1). No giant figure here (the two of the film are act 2b's and act 3's).
import { setAct } from "@kit/overlay.js";
import { SET, STAGED, VIEW } from "./world.js";

const CLOSE = { dof: VIEW.wcTrap.dof };
/* ── the hook's keys: the pan cut in two, from the window side (az ≈ −80) ── */
// a little closer, starting to look down the drain (the S still under the title card: y > 800)
const NEAR = { tx: 2, ty: 12, tz: -34, d: 180, az: -77, el: 4, fov: 40, shift: 0 };
// down the red drain: its bend toward the stack (y −54) at y ≈ 1000, the pan's foot at the top of the picture
const DRAIN = { tx: 14, ty: -40, tz: -52, d: 205, az: -70, el: 7, fov: 40, shift: 0 };
// back up on the S: the red front against the water, the water under the title card
// (the top of the S's arc kept under the title card, y > 800, until it has left: no red behind « ÉGOUT », check 4.02 s)
const FRONT = { tx: 0, ty: 16, tz: -30, d: 165, az: -80, el: 3, fov: 40, shift: -120 };
const FRONTIN = { d: 150, shift: -125 };
// the title card gone (≈ 4.1): the S rises into the middle of the picture
const RISE = { tx: 0, ty: 20, tz: -30, d: 100, az: -77, el: 5, fov: 38, shift: 110 };
// the seal alone (« une flaque d'eau »), close
const SEAL = { ...VIEW.wcTrap, d: 80, shift: -40, ...CLOSE }; // retouche 13/12: d 60 cropped the S (6.0 s)
/* ── the promise: from the pan to the shower's grille ── */
const GRILLE = { ...VIEW.grille, side: -90, shift: -30, ...CLOSE };
const GRILLEW = { ...GRILLE, d: 96, az: -44, el: 20, dof: 0 }; // retouche 13/12: the cut's pose, pushed in to GRILLE
/* ── the scene ── */
// the door from inside, the suitcase in front of it (docs/journal/073-salle.md)
const DOOR = { tx: 190, ty: 90, tz: 120, d: 200, az: -80, el: 4, fov: 44, shift: 40, side: 0, roll: 0, drift: 0.2, dof: 0 };
// …and turned toward the shower, which fumes (« ça sent l'œuf pourri »)
const SMELL = { tx: 160, ty: 45, tz: -5, d: 190, az: -50, el: 8, fov: 42, shift: 60, side: 0, roll: 0, drift: 0.2, dof: 0 };
// the pan whole, in its sun (« Pas tes toilettes »)
// v4: VIEW.wc (the whole WC ≈ 80 %) put its lid behind the HEADER and its foot in the cards: a step back and lower,
// the whole WC ≈ 65 % of the width, the lid under the header, the chip beside the tank
// retouche v5: d 240 → 290: the tank's top under the header (it passed behind it at 12.6)
const PAN = { ...VIEW.wc, ty: 36, d: 290, az: -40, el: 8, shift: -60, dof: 0 };
// the grille fuming (cut on « l'égout »), then low at the grille: under it, the floor cut open (solid), the dry U
// (the shower's tray and its fumes, as on « pourri »: the air breathes out of the grille)
const SLIDE = { ...VIEW.grille, d: 92, az: -28, el: 16, fov: 36, shift: -40, drift: 0.2, dof: 0 }; // retouche 13/12: the grille fuming, not the tray; v4 shift −40: the plume in the top slot, not behind the header
// down at the drain, a little above the tray: the floor cut open (`under` 1, solid slab in section since décors v3), the
// U in satin PVC under the grille, the plume above it
const LOW = { tx: 150, ty: -5, tz: -23, d: 88, az: -24, el: 14, fov: 36, shift: 30, ...CLOSE };
const LOWIN = { d: 74, az: -19 };

// where the light stands
const L_WC = { fx: 0, fy: 20, fz: -25, fs: 60 };
const L_SHOWER = { fx: 155, fy: 4, fz: -23, fs: 60 };
const L_DOOR = { fx: 170, fy: 60, fz: 90, fs: 160 };

const span = (from, to) => Math.max(0.05, to - from);

export default function acte1({ D }) {
  const { tl, st, cut, chip, punch } = D;
  const t = D.times({
    choc: "choc", rien0: "accroche:Rien", ferme: "ferme", sent: "sent", end: "accroche$",
    promesse: "promesse", flaque: "flaque", mais: "promesse:Mais", pue: "pue",
    scene: "scene", rentres: "rentres", pourri: "pourri", pastoi: "pastoi", egout2: "scene:l'égout", respire: "respire",
    bonde: "bonde", tobench: "tobench",
  });
  const rien = t.sent + 0.16; // « rien » (3.80): the last word of the hook
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* ═══ THE HOOK and THE PROMISE: one move, from the first frame to the grille ═══ */
  D.path([
    [0, { ...VIEW.hook }],
    [t.choc, NEAR],
    [t.rien0 + 0.25, DRAIN],
    [t.sent - 0.2, FRONT],
    [t.end + 0.08, FRONTIN],
    [t.end + 0.6, RISE],
    [t.flaque - 0.1, SEAL],
    [t.flaque + 0.75, { d: 72, az: -68, el: 7 }],
    [t.mais - 0.1, { d: 70, az: -67 }],
  ], { from: "go", to: "go" });
  // retouche 13/12: a cut on « Mais » to the dry grille (the 1.5 s slide across the tray showed a white, empty tray at 8.0)
  cut(t.mais - 0.1, SET.SCENE, GRILLEW, { xray: 0, under: 0, litWC: 0, halfWC: 0, gasWC: 0, ...L_SHOWER });
  D.path([
    [t.mais - 0.1, GRILLEW],
    [t.pue - 0.45, GRILLE],
    [t.scene - 0.15, { d: 52, az: -20 }],
  ], { from: "go", to: "go" });
  punch(t.choc, 0.05);
  punch(rien, 0.06);
  // v4 (décors v3: the slab is solid concrete, the drain solid PVC): on « égout » the drain turns to glass for two phrases,
  // the sewer air seen running up it from the stack to the S (« Rien ne les ferme »); solid again as the camera climbs
  // back to the S's cut face, where the air is seen anyway
  st(t.choc + 0.1, 0.4, { xray: 1 }, "sine.out");
  st(t.sent - 0.1, 0.6, { xray: 0 }, "sine.inOut");
  // the seal on its word: it lights up, and is named
  st(t.flaque - 0.25, 0.4, { litWC: 1 }, "sine.out");
  punch(t.flaque, 0.06);
  chip("chip-bouchon", null, 96, 470, t.flaque + 0.06, t.mais - 0.12);
  // the shower: dry (the header turns « Sec »), the sewer air out of its grille
  st(t.mais + 0.5, 0.8, { level: 0.3 }, "sine.inOut");
  st(t.mais + 0.5, 0.9, { gas: 1, through: 1 }, "sine.out");
  st(t.mais + 0.5, 0.9, { sewer: 0.6 });
  punch(t.pue, 0.06);
  chip("chip-douche", null, 96, 470, t.pue - 0.25, t.scene - 0.25);

  /* ═══ THE SCENE ═══ */
  // « Tu rentres »: the door from inside, it opens; the suitcase
  cut(t.scene - 0.13, SET.SCENE, DOOR, {
    ...STAGED, ...L_DOOR, level: 0.3, gas: 0.8, through: 1, under: 0, see: 0, door: 0.5, bag: 1, flush: 0, gasWC: 0, sewer: 0.5,
  });
  // retouche v6 (qa heurt 10,6 : 18,8): the door already ajar at the cut (0.5), it swings the rest over the whole shot, sine
  // (power2 0 → 1 in 0,8 s whipped its edge past the lens)
  st(t.scene - 0.05, span(t.scene - 0.05, t.rentres + 0.58), { door: 1 }, "sine.inOut");
  D.path([
    [t.scene - 0.13, DOOR],
    [t.rentres + 0.6, { tx: 185, tz: 110, d: 188, az: -78 }],
  ], { from: "go", to: "go" });
  // retouche 13/12: a cut on « ça sent » (the 30° whip pan blurred over the door frame, qa 10.9)
  cut(t.rentres + 0.6, SET.SCENE, SMELL, { door: 1, fx: 160, fy: 30, fz: -10, fs: 120 });
  D.path([
    [t.rentres + 0.6, SMELL],
    [t.pastoi - 0.4, { d: 175, az: -46 }],
  ], { from: "go", to: "go" });
  punch(t.pourri, 0.06);
  // « Pas tes toilettes »: the pan whole in its sun, calm (no X-ray: `see` 0.45 made the porcelain glow)
  // retouche v5: sun 0.55 for this shot (the sun's star burnt the lid's front at 12.6), back to 1 on the next cut
  cut(t.pastoi - 0.36, SET.SCENE, PAN, { ...L_WC, see: 0, litWC: 0, gasWC: 0, door: 1, sun: 0.55 });
  chip("chip-toilettes", null, 610, 470, t.pastoi - 0.1, t.pastoi + 0.5);
  // « …l'égout respire… par la bonde »: the slide to the shower, low at the grille; the floor opens
  D.path([
    [t.pastoi - 0.36, PAN],
    [t.pastoi + 0.3, { d: 280, az: -38 }],
    [t.egout2 - 0.12, { d: 273, az: -37 }],
  ], { from: "go", to: "go" });
  // retouche 13/12: a cut on « l'égout » to the fuming grille (the slide showed an empty white tray, 13.3), then down to it;
  // the floor opens quicker (a grey veil over the grille at 14.5)
  cut(t.egout2 - 0.12, SET.SCENE, SLIDE, { gas: 1, sun: 1, ...L_SHOWER }); // v4: gas 0.8 → 1, the plume reads in the top slot
  D.path([
    [t.egout2 - 0.12, SLIDE],
    [t.bonde - 0.3, LOW],
    [t.tobench, LOWIN],
  ], { from: "go", to: "go" });
  st(t.respire + 0.1, 0.5, { under: 1 }, "sine.inOut");
  punch(t.bonde, 0.06);
}
