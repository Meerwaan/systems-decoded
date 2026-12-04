// 01 · MENACE — from the first frame to "Alors…" (0 → tobench). docs/062-actes.md › acte1.js.
//
// THE HOOK. POSE0 / FIRST: low in the wet grass, the car of glass on its roof against its beams in the mist, the rear
// wheel spinning, the phone in the grass under your hand; its screen lights up on « 112 » in the first half-second.
// One move glides from the car down to the phone in the grass (« Ton téléphone parle à ta place »): on « place » the
// green wave leaves the screen. On « Vingt » the giant 20, and a long pull-back BY RATIO from the phone to the wide
// shot (VIEW.wide sits on the same line, az −47): the wave climbs to the antenna on its hill.
// THE PROMISE. A cut to the call centre (« …aux secours »), its map still empty; a cut back to the phone: the two
// green buttons, the bubble turns signal on « bouton ».
// THE SCENE. From the phone, back into the car of glass: you upside down in your belt; up over the car and along the
// road (a cut: it looks +z, away from everything), empty, into the mist. A cut to your hand: the screen types 1, 1, 2, the call goes through, « Où êtes-vous ? ». A rise by ratio to the maquette seen from above: the
// ditch is nowhere (« rien »). Back down by ratio to the phone, which searches: the header's clock starts on
// « cherche ». Act 2 cuts to the bench at `tobench`.
//
// Four cuts, not two: the road (VIEW.road, looking +z) is ≈ 90° from you in the car and ≈ 100° from the hand, with
// 0,4 to 0,6 s of breath around it — a move would be a whip pan through the car of glass (tried: a smear).
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, STAGED, ROOMED, VIEW } from "./world.js";

const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };
/* ── the poses ── */
// low in the grass behind the phone, the car of glass above it on the same line (the phone ≥ 150 px, its screen)
const LOW = { ...VIEW.phoneGrass, d: 112, az: -60, el: 28, shift: 110 };
// retouche 01/12: the car holds the frame on « …sur le toit » (a slow push), a cut to the phone before « Ton téléphone »
const HOOK1 = { ...VIEW.hook, d: 880 };
const LOW0 = { ...LOW, d: 132, az: -68 };
// the wide shot the pull-back lands on: the ditch low, the antenna above it (VIEW.wide, one step closer)
const WIDE = { ...VIEW.wide };
// retouche 01/12: the pull-back ×1 650 in 2,5 s was jerky — a cut before « Vingt » on the ditch from 140 m, then out
const MID = { ...VIEW.wide, d: 14000 };
// the call centre, pushed a little
const ROOM0 = { ...VIEW.room };
const ROOM1 = { ...VIEW.room, d: 370, az: 2, el: 9 };
// the phone in the grass: the two buttons (a push, the angle turning)
const BTN0 = { ...VIEW.phoneGrass, d: 96, az: -78, el: 32, shift: 170 };
const BTN1 = { ...VIEW.phoneGrass, d: 80, az: -66, el: 38, shift: 170 };
// inside the car of glass, you upside down
const INSIDE = { ...VIEW.inside };
// the empty road into the mist
const ROAD0 = { ...VIEW.road, d: 3600, az: 169 };
const ROAD1 = { ...VIEW.road, d: 3150, az: 175 };
// your hand, the thumb typing 112
const DIAL0 = { ...VIEW.phoneGrass, d: 92, az: -74, el: 36, shift: 170 };
const DIAL1 = { ...VIEW.phoneGrass, d: 78, az: -62, el: 40, shift: 170 };
// straight above: the ditch a dark point in the countryside
const TOP = { ...VIEW.top, az: -40, d: 260000 };
const TOP1 = { ...TOP, d: 230000 };
// back down on the phone, which searches
const SEEK = { ...VIEW.phoneGrass, d: 88, az: -68, el: 36 };
const SEEK0 = { ...SEEK, d: 118, az: -78 };
// inside the car, a step back for the cut that lands there
const INSIDE0 = { ...VIEW.inside, d: 330 };

export default function acte1({ D }) {
  const { tl, st, now, shot, cut, chip, punch } = D;
  const t = D.times({
    choc: "choc", place: "place", k20: "k20", secours: "secours", bouton: "bouton", sonne: "sonne", bas: "bas",
    vide: "vide", fais: "scene:fais", le: "scene:le", tape112: "tape112", demande: "demande", rien: "rien",
    cherche: "cherche", tobench: "tobench",
  });
  setAct(tl, 1, 0);
  for (const id of ["chip-toi", "chip-ou", "chip-antenne", "chip-secours"]) tl.set(document.getElementById(id), { opacity: 0 }, 0);
  D.captionStyle({ hit: 0.25 });

  /* ── all act long: the rear wheel spins in the air, ≈ one turn a second ── */
  st(0, t.tobench, { wheel: 0.6 + t.tobench }, "none");

  /* ── 0 → place: the screen lights on « 112 »; the camera glides from the car down to the phone ── */
  st(0.1, 0.4, { screen: 1, calling: 1 }, "power2.out");
  const toPhone = t.place - 1.28; // just before « Ton téléphone »
  shot(0, toPhone, HOOK1, "sine.inOut");
  cut(toPhone, SET.SCENE, LOW0);
  shot(toPhone, t.place - toPhone, LOW, "sine.out");
  punch(t.choc, 0.06);
  // « …parle à ta place » : the green wave leaves the screen for the sky
  st(t.place, t.k20 - t.place, { send: 0.12 }, "sine.out");

  /* ── k20 → secours: twenty seconds at most; the long pull-back by ratio, following the wave to the antenna ── */
  keyFigure(tl, { at: t.k20, hideAt: 5.75, value: 20, count: 0.4, unit: "secondes", kicker: "Au plus", tone: "veille" });
  const toRoom = t.secours - 0.14; // the cut lands just before « secours »
  const toMid = t.k20 - 0.1;
  cut(toMid, SET.SCENE, MID);
  shot(toMid, toRoom - toMid, WIDE, "sine.inOut", MID.d);
  st(t.k20 + 0.3, 1.2, { sky: 1 }, "sine.inOut");
  st(t.k20, toRoom - 0.3 - t.k20, { send: 0.45 }, "sine.inOut");
  st(toRoom - 0.3, 0.3, { send: 0.62 }, "sine.in");

  /* ── secours: the call centre, its map still empty ── */
  cut(toRoom, SET.ROOM, ROOM0, { ...ROOMED, zone: 0 });
  const toBtn = t.bouton - 1.3; // in the breath before « Sauf si… »
  shot(toRoom, toBtn - toRoom, ROOM1, "sine.out");
  chip("chip-secours", null, 96, 470, toRoom + 0.12, toBtn - 0.14);

  /* ── bouton: back to the phone, the two green buttons; the bubble turns signal ── */
  cut(toBtn, SET.SCENE, BTN0, { ...STAGED, calling: 0, buttons: 1, wrong: 0, sky: 0, send: 0 });
  const leave = t.sonne - 0.7;
  shot(toBtn, leave - toBtn, BTN1, "sine.inOut");
  st(t.bouton - 0.12, 0.2, { wrong: 1 }, "power2.out");
  punch(t.bouton, 0.06);

  /* ── sonne → bas: back into the car of glass, you upside down ── */
  const toRoad = t.vide - 0.62; // in the breath before « La route est vide »
  cut(leave, SET.SCENE, INSIDE0); // retouche 01/12: the move phone → car whipped through the glass (qa 10,3)
  shot(leave, toRoad - leave, INSIDE, "sine.out");
  st(leave + 0.3, 0.4, { buttons: 0, wrong: 0, screen: 0.7 }, "sine.inOut");
  chip("chip-toi", null, 96, 470, t.sonne + 0.04, toRoad - 0.14);

  /* ── vide: a cut to the talus, the empty road into the mist (it looks +z: half a turn from you) ── */
  const toDial = t.fais - 0.2;
  cut(toRoad, SET.SCENE, ROAD0, { ...STAGED, calling: 0, screen: 0.7 });
  shot(toRoad, toDial - toRoad, ROAD1, "sine.out");

  /* ── tape112: a cut to your hand; the thumb types 1, 1, 2 ── */
  // the hand stays beside the phone (reach 0): over the lit screen it blows out into a white blob — the digits say it
  cut(toDial, SET.SCENE, DIAL0, { ...STAGED, calling: 0, screen: 1, dial: 1, taps: 0 });
  st(t.fais - 0.04, 0.08, { taps: 1 }, "none");
  st(t.le - 0.04, 0.08, { taps: 2 }, "none");
  st(t.tape112 - 0.04, 0.08, { taps: 3 }, "none");
  const up = t.rien - 0.1; // retouche 01/12: cuts, not a rise ×5 800 in 0,8 s (qa 14,7 / 17,1)
  shot(toDial, up - toDial, DIAL1, "sine.inOut");
  // the call goes through; « Où êtes-vous ? »
  st(t.demande - 0.3, 0.3, { calling: 1, dial: 0 }, "power2.out");
  chip("chip-ou", null, 96, 470, t.demande - 0.12, up - 0.14);

  /* ── rien: a rise by ratio to the maquette from above; the ditch is nowhere ── */
  const down = t.cherche - 1.24; // just before « Ton téléphone, lui… »
  cut(up, SET.SCENE, TOP, { high: 1 });
  shot(up, down - up, TOP1, "sine.out");
  punch(t.rien, 0.05);

  /* ── cherche: back down by ratio to the phone, which searches; the header's clock starts ── */
  cut(down, SET.SCENE, SEEK0, { high: 0 });
  shot(down, t.tobench - down, SEEK, "sine.inOut");
  now(t.cherche, { pos: 1 });
  st(t.cherche, t.tobench - t.cherche, { search: 19 }, "none");
}
