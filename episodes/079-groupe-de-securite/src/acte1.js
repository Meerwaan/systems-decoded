// 01 · MENACE — the first frame → « Alors… » (0 → tobench 15.80). The hook in five shots (a new one every 0.8 to
// 2.8 s, each a match on the drop, the hose, the copper or the tank's shape), then the scene in two long moves.
//
//   0.00  D' (POSE0): under the heater, the brass group huge, the white dome behind, the heat lamp lit; the BEAD slides
//         down inside the translucent hose (the subject moves from frame 1) — the camera rises a hair
//   0.80  cut, matched on the bead: the hose's end, macro — the bead arrives, becomes the drop that swells on
//         « goutte », falls, and the camera tilts down with it to the funnel where it lands (crown)
//   1.50  cut, change of scale: the whole heater in its laundry room at night, dripping in rhythm — « ce n'est pas une
//         fuite » — then ONE move down the copper to the group, which lights veille on « protège » (chip ÉVACUATION)
//   4.35  cut on the tank's lower half: the paint thins on « chauffe », the red element shows inside; the camera sinks
//         toward the cold inlet
//   5.68  cut, the hose's end again: on « recrache » a drop swells, falls, the camera follows it into the funnel
//   6.68  cut, SAME frame: the end dry, crusted white, a signal edge — « s'il ne goutte jamais ? » (punch « jamais »)
//   8.91  tonight: the heater wide, cold (03:04:10, 4,0 bars); on « chauffe » the heat lamp lights and the hot band
//         rises in the paint — then one move: into the tank in X-ray (the water swells, the arrows push), up the hot
//         riser to the shut cross on « fermé »
//  12.45  cut: under the tank, down the cold inlet to the group on « bloc »; the valve's body opens (section), the
//         scale appears in the nozzle on « calcaire » (punch); it closes again as the camera pulls back to VIEW.group,
//         where act 2 cuts to the bench (benchCut from VIEW.group).
// The header: 03:12:04 / 7,0 bars through the hook (it IS the drop of « Une goutte »), then 03:04:10 / 4,0 → 03:10:40 /
// 6,3 from « Cette nuit » to the bench, in `none` (a clock never brakes).
import { setAct } from "@kit/overlay.js";
import { VIEW, CLOCK, LOOK } from "./world.js";

const P = { side: 0, roll: 0, drift: 0.2, dof: 0 };
const CLOSE = { dof: LOOK.dof };
/* ── the poses (checked on .cache/planches/079/acte1/p1–p3) ── */
// the hose's end, macro (hook): the end at y ≈ 850, the drop under it; the funnel enters as the camera tilts down
const END_HOOK = { ...P, ...CLOSE, tx: 96, ty: 26, tz: 35, d: 28, az: -28, el: 10, fov: 30, shift: -20 };
// the hose's end, macro (« recrache »): a little wider, the end higher in the frame
const END = { ...P, ...CLOSE, tx: 96, ty: 25.5, tz: 35, d: 30, az: -24, el: 12, fov: 30, shift: 60 };
// the dry end (« s'il ne goutte jamais ? »): the crust ring big, under the cards' zone
const DRY = { ...P, ...CLOSE, tx: 96, ty: 26.5, tz: 35, d: 28, az: -20, el: 12, fov: 30, shift: 40 };
// the whole heater in the room, three-quarter, the group and the hose under it (ballon ≈ 42 % of the width)
const TANK = { ...P, tx: 80, ty: 105, tz: 31, d: 300, az: -26, el: 2, fov: 40, shift: -30 };
// the group under the tank, lit on « protège »
const GROUP_LIT = { tx: 91, ty: 55, tz: 32, d: 100, az: -18, el: 4, fov: 30, shift: -40 };
// the tank's lower half: the element shows as the paint thins
const LOW = { ...P, tx: 80, ty: 104, tz: 31, d: 210, az: -34, el: -4, fov: 36, shift: -60 };
// tonight (retouche 3): the whole heater in its room, cold (TANK's frame), pushed in quickly
const NIGHT_IN = { ...TANK, d: 310, az: -28 };
// « il chauffe » (retouche 3): under the heater's foot, image 0's side, wider — the lamp lights, the hot band rises
const HEAT_FOOT = { ...P, tx: 84, ty: 88, tz: 31, d: 135, az: 12, el: -36, fov: 46, shift: 60 };
// « L'eau gonfle » (retouche 3): into the tank in X-ray
const SWELL = { ...P, tx: 78, ty: 116, tz: 31, d: 270, az: -24, el: 3, fov: 40, shift: -80 };
// the pause after « jamais ? » (retouche 3): the group close, shut tight (the crust in its outlet)
const GROUP_HELD = { ...P, tx: 91, ty: 57, tz: 32, d: 84, az: -32, el: 6, fov: 30, shift: 0 };
// « goutte jamais ? » (retouche 3): the crusted end from the other side, tighter
const DRY_B = { ...P, ...CLOSE, tx: 96, ty: 26.6, tz: 35, d: 18, az: 42, el: 6, fov: 30, shift: 50 };
// under the tank: the cold inlet and the union, the group below
const INLET = { ...P, ...CLOSE, tx: 88, ty: 74, tz: 31, d: 82, az: -34, el: 4, fov: 30, shift: 0 };
// the valve's body cut open, the nozzle with its scale
const NOZZLE = { tx: 93, ty: 57, tz: 31, d: 46, az: -36, el: 10, fov: 30, shift: -40 };
// the hot riser, under the shut cross: the camera rises to it on « fermé »
const RISER = { ...P, tx: 50, ty: 150, tz: 10, d: 125, az: -25, el: -4, fov: 36, shift: 0 };

export default function acte1({ D, world }) {
  const { tl, st, cut, path, punch, chip } = D;
  const t = D.times({
    choc: "choc", ce: "accroche:Ce", tuyau: "accroche:tuyau", protege: "protege", promesse: "promesse",
    chauffe1: "promesse:chauffe", recrache: "recrache", tien: "promesse:Et", jamais: "jamais",
    tonight: "tonight", chauffe: "scene:chauffe", gonfle: "gonfle", ballon: "scene:ballon", ferme: "ferme", sortie: "sortie", bloc: "bloc",
    bouche: "bouche", calcaire: "scene:calcaire", tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* ── 0 → 0.80 · D': the bead slides down the hose; the camera rises a hair ── */
  // retouche 2: the pearl runs twice as fast (0.05 → 0.58 in 0.8 s: it reaches the cards' edge on the cut) and the camera
  // pushes in and turns with it — the first half second moves by its subject (FIRST and POSE0 untouched)
  // retouche 3: the pearl reaches 0.82 by the cut (0.42) and the camera leaves image 0 from rest (0.04 unchanged), then
  // pushes and swings round with the pearl
  st(0, 0.42, { bead: 0.82 }, "none");
  // 15/12 (lit first second 31 % → ≥ 37 %): the lit D' shot holds to 0.80 — the 0 → 0.42 move is unchanged, the camera
  // keeps pushing and swinging with the pearl, and the dark macro of the hose's end comes at 0.80 instead of 0.42
  st(0.42, 0.38, { bead: 0.96 }, "none");
  path([[0, VIEW.hook], [0.42, { ty: 73.5, az: 27, d: 47 }], [0.8, { ty: 76, az: 35, d: 41 }]], { from: "rest", to: "go" });

  /* ── 0.80 · the hose's end: the bead arrives, the drop swells on « goutte », falls, lands ── */
  // retouche 3 (first half-second, motion 1.0 → > 3): the macro comes at 0.42, inside the first half-second (the cut is
  // the subject's: the pearl reaches the end); 0.04 is untouched. The drop still swells on « goutte » and falls after it.
  const c1 = 0.8;
  cut(c1, null, END_HOOK, { bead: 0.96, drop: 0.25 });
  st(c1, 0.05, { bead: 1 }, "none");
  st(c1 + 0.05, t.choc - c1 - 0.05, { drop: 0.6 }, "sine.out");
  st(t.choc + 0.06, 0.2, { drop: 0.85 }, "power2.in");
  st(t.choc + 0.26, 0.3, { drop: 1 }, "none");
  path([[c1, END_HOOK], [t.choc + 0.1, { ty: 25.4, az: -31, d: 26 }], [t.choc + 0.3, { ty: 24.2 }], [t.ce - 0.14, { ty: 22.8, az: -25 }]], { to: "go" });

  /* ── 1.50 · the whole heater, dripping; down the copper to the group, lit on « protège » ── */
  const c2 = t.ce - 0.14;
  cut(c2, null, TANK, { drop: 0, drip: 1, bead: 0 });
  const c3 = t.promesse - 0.14; // 4.35: the next cut
  path([
    [c2, TANK],
    [t.tuyau - 0.25, { tx: 88, ty: 70, d: 165, az: -23, el: 2, fov: 34, shift: 0 }],
    [t.protege + 0.05, { ...GROUP_LIT }],
    [c3, { tx: 92, ty: 51, d: 90, az: -15, el: 5, shift: -50 }],
  ], { to: "go" });
  st(t.protege - 0.05, 0.3, { lit: 1 }, "power2.out");
  chip("chip-tuyau", world.system.A.hoseEnd, -60, -160, t.protege - 0.06, c3 - 0.14);

  /* ── 4.35 · the tank's lower half: the paint thins on « chauffe », the element shows ── */
  cut(c3, null, LOW, { lit: 0, skin: 0.9, drip: 1 });
  st(t.chauffe1 - 0.3, 0.7, { skin: 0.3 }, "sine.inOut");
  const c4 = t.recrache - 0.08; // 5.68
  path([[c3, LOW], [c4, { tx: 82, ty: 96, d: 185, az: -26, el: -6, shift: -40 }]], { to: "go" });

  /* ── 5.68 · « recrache »: a drop swells at the hose's end, falls, the camera follows it into the funnel ── */
  cut(c4, null, END, { skin: 0.8, drip: 0, drop: 0.45 });
  st(c4, 0.17, { drop: 0.6 }, "none");
  st(c4 + 0.17, 0.2, { drop: 0.85 }, "power2.in");
  st(c4 + 0.37, 0.35, { drop: 1 }, "none");
  const c5 = t.tien - 0.15; // 6.68
  path([[c4, END], [c4 + 0.55, { ty: 23.2 }], [c5, { ty: 22.8, az: -21 }]], { to: "go" });

  /* ── 6.68 · the same frame, dry: the crust, its signal edge — « s'il ne goutte jamais ? » ── */
  cut(c5, null, DRY, { drop: 0, tartre: 1 });
  // retouche 2 (7–11 s, motion 0.5–0.8): one real push onto the crust, round it, on « s'il ne goutte jamais ? »
  // retouche 3 (7–11 s, motion 1.1 · 1.0 · 0.5 · 1.9 → ≥ 2.5): a new shot every 0.75 – 0.95 s, each on its words
  const c5b = t.jamais - 0.56; // 7.40, « s'il ne goutte jamais ? »: the crust from the other side, tighter, arcing round it
  const c5g = t.jamais + 0.29; // 8.25, the pause after the question: the group that holds it all in, pushed in fast
  path([[c5, DRY], [c5b, { d: 19, az: 12, ty: 26.7, shift: 55 }]], { to: "go" });
  cut(c5b, null, DRY_B); // d stays above 15 (world.js hides the funnel under it: no pop inside the shot)
  path([[c5b, DRY_B], [t.jamais, { az: 12, d: 16.4 }], [c5g, { az: -6, d: 15.4, ty: 26.5 }]], { to: "go" });
  punch(t.jamais, 0.06);
  cut(c5g, null, GROUP_HELD);
  path([[c5g, GROUP_HELD], [t.tonight, { d: 60, az: -12, ty: 56 }]], { to: "go" });

  /* ── 8.91 · « Cette nuit, il chauffe. » the heater wide and cold; the heat lamp lights on « chauffe » ── */
  // « Cette nuit » : the whole heater in its room, cold — the bulb dimmed (0.3: white enamel WITH its modelling, no blown
  // mass), a quick push in; « il chauffe » : cut under its foot (image 0's angle, wider), the lamp lights; « L'eau gonfle » :
  // cut into the tank in X-ray, the bulb back to 1
  cut(t.tonight, null, NIGHT_IN, {
    clock: CLOCK.night, bar: 4, tartre: 0, drop: 0, drip: 0, bead: 0, lift: 0, heat: 0, skin: 1, warm: 0.3, lit: 0, bulb: 0.3,
  });
  st(t.tonight, t.tobench - t.tonight, { bar: 6.3, clock: CLOCK.night + 6.5 }, "none");
  st(t.chauffe - 0.1, 0.35, { heat: 1 }, "power2.out");
  st(t.chauffe - 0.1, 0.8, { skin: 0.78 }, "sine.out");
  chip("chip-chauffe", world.ballon.A.element, -60, -200, t.chauffe + 0.05, t.gonfle - 0.55); // retouche 3: out before the 10.40 cut
  // « L'eau gonfle » : into the tank in X-ray, the water swells, the arrows push
  st(t.gonfle - 0.5, 0.5, { skin: 0 }, "sine.inOut");
  st(t.gonfle - 0.05, 0.9, { swell: 0.6 }, "sine.out");
  st(t.gonfle - 0.05, 0.4, { push: 1 }, "power2.out");
  st(t.tonight, t.tobench - t.tonight, { warm: 0.85 }, "none");
  // « le ballon est fermé » : up the hot riser to the shut cross
  st(t.ferme - 0.1, 0.25, { shut: 1 }, "back.out(2)");
  chip("chip-ferme", world.ballon.A.shut, 70, -120, t.ferme - 0.04, t.sortie - 0.25);
  const c6 = t.sortie - 0.13; // 12.45
  // retouche 2 (7–11 s): « Cette nuit, il chauffe » opens on the tank's lower half — the promise's « chauffe » frame,
  // cold — the lamp lights there, and the camera pulls back to the whole tank by « gonfle » (one move, never still)
  const c5c = t.chauffe - 0.2; // 9.62
  const c5d = t.gonfle - 0.42; // 10.40
  path([[t.tonight, NIGHT_IN], [c5c, { d: 218, az: -10, ty: 97 }]], { to: "go" });
  cut(c5c, null, HEAT_FOOT);
  path([[c5c, HEAT_FOOT], [c5d, { d: 104, az: -4, el: -27 }]], { to: "go" });
  cut(c5d, null, SWELL, { bulb: 1 });
  path([[c5d, SWELL], [t.ballon - 0.2, { tx: 78, ty: 140, d: 240, az: -18, el: 4, shift: -90 }]], { to: "go" });
  // « le ballon est fermé »: a cut on the hot riser (from the tank to the cross is a quarter turn: a cut), it rises to the cross
  cut(t.ballon - 0.2, null, RISER);
  path([[t.ballon - 0.2, RISER], [t.ferme + 0.05, { ty: 172, el: -7, d: 118 }], [c6, { ty: 176, d: 110, az: -28 }]], { to: "go" });

  /* ── 12.45 · « Seule sortie : ce bloc. » down the cold inlet to the group; « Bouché par le calcaire ? » ── */
  cut(c6, null, INLET, { skin: 1, push: 0, swell: 0, shut: 0 });
  chip("chip-groupe", world.system.A.soupape, -80, -180, t.bloc - 0.08, t.bouche - 0.12);
  st(t.bouche - 0.05, 0.4, { section: 1 }, "power2.out");
  st(t.calcaire - 0.12, 0.3, { tartre: 1 }, "none"); // the nozzle's crust appears on « calcaire » (it shows past 0.3)
  punch(t.calcaire, 0.06);
  chip("chip-calcaire", world.system.A.nozzle, 100, -60, t.calcaire - 0.06, t.tobench - 0.12);
  st(t.tobench - 0.55, 0.45, { section: 0 }, "sine.inOut"); // the body shuts again: act 2 opens it on the bench
  path([
    [c6, INLET],
    [t.bloc - 0.05, { tx: 87, ty: 60, d: 84, az: -32, el: 8, shift: 30 }],
    [t.calcaire - 0.05, { ...NOZZLE }],
    [t.tobench, { ...VIEW.group }],
  ], { to: "go" });
}
