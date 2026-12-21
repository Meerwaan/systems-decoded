// 01 · MENACE — accroche, promesse, scene (0 → toopen 15.96). docs/077-actes.md « acte1.js », 077-actes-maj.md (it wins).
//
// THE HOOK (POSE0 / FIRST: the white charger in its socket, three quarters, low, the signal rings of the whine already
//   beating — `ring` runs from frame 1 —, the title card above it). A new picture or a true change of scale every 1.2 to
//   2.3 s up to 10 s, every cut a match (the same charger, the same rings, the cable it feeds):
//     0     the charger, the camera already sliding in (path « go »)            « Ton chargeur siffle. »
//     1.22  the bed: from above the sleeper, the table, the charger's rings      « À côté de ton lit. »
//     2.80  back on the charger, close: `hot` ripples on « feu » and dies        « Tu penses au feu. »
//     4.1   the camera backs off round the rings (scale)                        « Ce sifflement ? »
//     5.65  the shell turns to glass: the green packets on the rings' beat       « C'est souvent son mode économie. »
// THE PROMISE (passe 5, no hand): the charger slides one notch out of its socket on « débrancher » (6.62), a second angle (8.92).
// THE SCENE: the phone 98 → 99 (10.22) · the skirting, the rings faster and the camera pushing into them (11.86) · from the bed's
//   edge, through the nightstand, the charger far off (13.48: you listen; no head) · down the cable to the charger, VIEW.whole
//   reached at rest on toopen (14.60 → 15.96).
// `ring` runs "none" without a jump: 2.0 /s, then 3.5 /s from « s'accentue »'s cut — 38 on toopen (acte2 goes on from 38).
import { setAct } from "@kit/overlay.js";
import { POSE0, VIEW, STAGED } from "./world.js";

const P = { side: 0, roll: 0, drift: 0.3, dof: 0 };
// the hook's slide: from POSE0, a little closer and further round (never d ≤ 17: the rings would graze the lens)
const HOOK_END = { d: 26.5, az: -47, el: -9 }; // passe 5: a slow push round the front, the charger vibrating (`whine`). Was, passe 4: { d 38.5, az −104 }: a slow push and turn along the skirting, the charger drifting toward the centre (toward −93 it left by the left edge)
// the bed, from the skirting: the sleeper's head on the pillow under the title card, the lamp lit above the table, the charger's
// cable rising up the table's corner on the left (the match: what it feeds). From the bed's side the table hides the socket.
// (passe 4: wide, from the room on the window side: the lamp lit on its nightstand, the sleeper's head on the pillow against its
// glow (≤ 1/5 of the frame), the duvet, and the charger small at the skirting below — the whole sentence in one picture.
// From the foot of the bed the head was a dark ball on a dark headboard.)
// (passe 5: a touch higher (el 8) — the lamp lit on its nightstand (lamp 0.7: it no longer burns), the pillow striped by the
// street lamp's bands, the duvet; no head on screen; the phone and the charger's cable at the left)
const BED = { ...P, tx: 60, ty: 48, tz: 26, d: 205, az: -64, el: 8, fov: 34, shift: -300, side: 200 }; // side: the bed off the buttons column
const BED_END = { d: 194, az: -68, el: 7 };
// the charger close (VIEW.near), under the title card; then backing off round the rings, then in again as the shell turns glass
const NEAR = VIEW.near;
// the hand, from its side (VIEW.hand, az −70): it comes in from up and right and stops a centimetre off the shell
// (retouche 15/12: longer lens, further back — the hand, nearer the lens than the charger, read as half the frame at d 36 fov 34;
// at d 52 fov 23 the charger keeps its size and the hand shrinks to ≤ 1/3)
// (passe 4: wider, from the window side, the lamp behind — the hand ≤ 1/4 of the frame; the picture pushed right (side −220)
// so the forearm leaves by the right edge, the bed's side, and its end never shows)
// (passe 5: NO HAND on screen. « débrancher »: the charger, seen from the side, slides one notch out of its socket (`pull` 1.4:
// the pins show between the shell and the plate, still in their holes); « Lequel ? »: a second angle, the charger held there)
// (passe 6: « débrancher » IN PROFILE, at the wall's skin, from the window side: the charger comes right out (`pull` 3.6) and its
// brass pins catch the raking light between the shell and the plate)
const HAND = { ...P, tx: 0.3, ty: 20.6, tz: 4.2, d: 35, az: -84, el: 3, fov: 34, shift: 110, side: 0 };
const HAND2 = { ...P, tx: 0.5, ty: 20.5, tz: 2.8, d: 30, az: -40, el: 14, fov: 34, shift: 60, side: 0 };
// the phone, its screen (VIEW.phone, further: « 98 % » whole in the frame)
const PHONE = { ...VIEW.phone, tx: 27, d: 36 };
// the skirting again (POSE0's side), wider, then pushing into the rings as they speed up
const PLINTHE = { ...P, tx: 0.4, ty: 21, tz: 3, d: 36, az: -58, el: -4, fov: 36, shift: 140 };
// the bed again, from the skirting (BED, closer): the head on the pillow lifts toward the socket. (VIEW.pillow, from above the
// pillow, kept the head as a dark blur in the corner: the raised head did not read — planche p3, 14.2 s.)
// (passe 5: no head — the shot is YOURS: from the bed's edge by the pillow (camera ≈ (64, 51, 26)), through the open side of
// the nightstand, the charger in its socket far off, small, its rings beating: you are the one listening)
// (passe 6: FROM THE PILLOW, the camera behind and above it (≈ (143, 111, 49)): the pillow sharp along the bottom, the charger far off in
// its socket, its rings beating. No line from the pillow's height clears the nightstand's top: `table` 0 takes it, its lamp and
// the phone out of the frame for this shot only — the lamp still lights)
const PILLOW = { ...P, tx: 0.5, ty: 20.5, tz: 3, d: 175, az: 72, el: 31, fov: 27, shift: 260, side: 0 };
// from above, the charger and its cable's loop on the lit parquet, diving down to the charger whole (VIEW.whole)
const CABLE = { ...P, tx: 3, ty: 23, tz: 6, d: 64, az: -20, el: 42, fov: 34, shift: 0 };
const WHOLE = VIEW.whole;

// the light: what it stands around
const L_CHARGER = { fx: STAGED.fx, fy: STAGED.fy, fz: STAGED.fz, fs: STAGED.fs };
const L_ROOM = { fx: 40, fy: 40, fz: 25, fs: 60 };
const L_PHONE = { fx: 25, fy: 51, fz: 30, fs: 14 };

export default function acte1({ D }) {
  const { tl, st, now, cut, path, punch } = D;
  const t = D.times({
    siffle: "accroche:siffle", lit: "accroche:lit", feu: "accroche:feu", ce: "accroche:ce", eco: "accroche:économie",
    debrancher: "promesse:débrancher", lequel: "promesse:lequel",
    scene: "scene", plein: "scene:plein", accentue: "scene:s'accentue", tu: "scene:tu", chargeur: "scene:chargeur",
    toopen: "toopen",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  const tBed = 1.171, tNear = 2.558, tHand = 5.746, tHand2 = 7.869, tPhone = t.scene - 0.12, tPlinthe = 10.226; // débit 18/12 (était 1.22, 2.8, 6.62, 8.92, 11.86)
  const tPillow = 11.769, tCable = 12.686; // débit 18/12 (était 13.48, 14.6)

  /* ── the whine's clock: one ring per packet, never a jump back ── */
  const r1 = 2.0 * tPlinthe; // 23.72
  st(0, tPlinthe, { ring: r1 }, "none");
  st(tPlinthe, t.toopen - tPlinthe, { ring: 38 }, "none"); // 3.5 /s: « s'accentue »

  /* ── the hook ── */
  path([[0, POSE0], [tBed - 0.02, HOOK_END]]);
  punch(t.siffle, 0.06, { hold: 0.14, down: 0.22 }); // let go before the cut (1.22)

  cut(tBed, null, BED, { ...L_ROOM, lamp: 0.7 }); // passe 5: the shade no longer burns under the title card
  path([[tBed, BED], [tNear - 0.02, BED_END]]);

  cut(tNear, null, NEAR, { ...L_CHARGER, lamp: 1 });
  path([
    [tNear, NEAR],
    [t.ce - 0.05, { d: 21, az: -33, el: 7 }],
    [4.95, { d: 31, az: -27, el: 5, shift: -160 }], // « Ce sifflement ? »: back off, the rings round the shell
    [t.eco + 0.1, { d: 22.5, az: -23, el: 6, shift: -150 }], // in again as the shell turns glass
    [tHand - 0.02, { d: 22, az: -21, shift: 40 }], // the title card gone (6.28): the glass charger rises above the cards
  ]);
  st(t.feu - 0.1, 0.28, { hot: 0.4 }, "power2.out");
  st(t.feu + 0.3, 0.55, { hot: 0 }, "sine.inOut"); // gone by 4.25
  st(t.feu - 0.1, 0.25, { dread: 1 }, "power2.out"); st(t.feu + 0.75, 0.3, { dread: 0 }, "sine.inOut"); // the fire imagined, gone before « Ce sifflement ? »
  punch(t.feu, 0.06);
  st(t.eco - 0.25, 0.4, { see: 1 }, "sine.inOut"); // glass on « économie »: the packets inside, on the rings' beat
  punch(t.eco, 0.05, { hold: 0.18, down: 0.35 });

  /* ── the promise ── */
  cut(tHand, null, HAND, { see: 0, hot: 0, dread: 0, reach: 0, touch: 0, pull: 0 });
  path([
    [tHand, HAND],
    [t.debrancher, { d: 33.5, az: -87, el: 3.5 }],
    [tHand2 - 0.02, { d: 32.5, az: -88 }],
  ]);
  st(t.debrancher - 0.3, 0.45, { pull: 3.6 }, "power2.out"); // passe 6: out on « débrancher », the brass pins in the light (was a notch, 1.4)
  st(t.debrancher + 0.1, 0.35, { whine: 0 }, "sine.out"); // unplugged, it no longer whines
  punch(t.debrancher, 0.05, { hold: 0.12, down: 0.3 });

  cut(tHand2, null, HAND2, {});
  path([[tHand2, HAND2], [tPhone - 0.02, { d: 28.5, az: -33, el: 15 }]]);

  /* ── the scene ── */
  cut(tPhone, null, PHONE, { reach: 0, pull: 0, whine: 1, ...L_PHONE });
  path([[tPhone, PHONE], [t.plein, { tx: 27.5, d: 33, az: -23, el: 35 }], [tPlinthe - 0.02, { tx: 28, d: 31.5, az: -18, el: 34 }]]);
  st(tPhone, 0.4, { screen: 1 }, "sine.out");
  now(t.plein - 0.02, { charge: 99 });

  cut(tPlinthe, null, PLINTHE, { ...L_CHARGER });
  path([[tPlinthe, PLINTHE], [t.accentue, { d: 27, az: -50, el: -3 }], [tPillow - 0.02, { d: 21, az: -43, el: -2, shift: 120 }]]);
  punch(t.accentue, 0.06);

  cut(tPillow, null, PILLOW, { ...L_ROOM, table: 0 });
  path([[tPillow, PILLOW], [tCable - 0.02, { d: 167, az: 71.3, el: 30.6 }]]); // a slow push toward the charger (no head, no `wake`)

  cut(tCable, null, CABLE, { ...L_CHARGER, table: 1 });
  path([
    [tCable, CABLE],
    [t.chargeur + 0.3, { tx: 1.5, ty: 22, tz: 5, d: 37, az: -35, el: 24 }],
    [t.toopen, WHOLE],
  ], { to: "rest" });
  punch(t.chargeur, 0.05);
}
