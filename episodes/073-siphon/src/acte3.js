// 03 · RÉPONSE — « Zéro. Tu pars. » to « …le bouchon se reforme. » (tozero → toverdict). The climax.
// docs/073-actes.md « acte3.js » (+ 073-actes-maj.md: the climax `rise` proven here, the bath mat kept out of it).
// In cuts, one shot per breath; the climax is ONE crane move in the room, cut in a few frames before « l'égout ».
//   · the door (« Zéro. Tu pars. »): the suitcase in front of the open door, the giant 0 above; the door closes, the
//     suitcase is gone with you, the sun drops;
//   · the U in section (« Donc l'eau du coude… s'évapore »): wisps off both surfaces, the level going down, the days
//     passing on the sun's patch above (two slow breaths, never a flicker);
//   · closer, on the dip (« Le niveau baisse. Plus de bouchon »): the surface reaches the top of the bend, the passage
//     opens, the header says « Sec », the light turns signal;
//   · « l'égout monte »: cut to the grille in the lit room, from beyond the right wall: the plume is born there and the
//     camera cranes up with it, orbits and pushes in (≥ 60 % of the width from 47.6): the strongest shot;
//   · « Tu rouvres l'eau… »: the shower rains through the plume, in the same moving frame;
//   · « …le bouchon se reforme »: cut back to the U in section (solid, no glass): the stream fills it, the passage
//     closes, the volutes are cut by the water, the seal lights veille — the light goes back to veille on « reforme ».
// v4 (13/12, décors v3 au standard 064): no camera in the concrete any more, no glass: the U is seen in section (solid),
// the room from beyond the right wall (VIEW.climax's side); planches .cache/planches/073/v4/.
// Every cut's pose is complete and its state says everything ({ ...STAGED / BENCHED, … }).
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, STAGED, BENCHED, VIEW } from "./world.js";

/* ── the poses (VIEW and the sets' journals; read on the planches) ── */
const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
// v4 (décors v3): the room from inside facing the door (VIEW.door), the suitcase in the foreground, a little lower in the
// frame: the giant 0 stands above it; a slow push
const DOOR0 = { ...P, ...VIEW.door, tx: 180, ty: 70, tz: 118, d: 170, az: -72, el: 8, shift: -110 };
const DOOR1 = { az: -67, d: 160 };
// the U in place, in section (VIEW.section: the floor cut open SOLID, the U cut in half), a very slow push that turns
const SEC0 = { ...P, ...VIEW.section, d: 72, shift: -30 };
const SEC1 = { az: -8, d: 62, shift: -10 };
// the dip, close (VIEW.dip, CLOSE)
const DIP0 = { ...VIEW.dip, tx: 147, ty: -9, d: 44, az: -4, el: 6, shift: 0 };
const DIP1 = { az: 6, d: 40, el: 10 };
// v4 THE CLIMAX (073-actes-maj « Reprise image v3 », point 7 du 064). No more climb inside the floor: a CUT a few frames
// before « l'égout » from the dip (the air slipping over it) to the grille in the room, from beyond the right wall, low:
// the plume is born there — and the camera cranes up with it, orbits and pushes in, never stopping (ty, az, d all
// monotone): the plume fills the frame, the WC and the window against the light behind, the shower raining through it
// retouche 13/12: close and from above from the first frame (the plume ≥ 60 % of the width as it is born, the grille above
// the captions, y ≈ 1100 → 1220), the lit tray and floor behind it in the sun's patch; a crane + orbit, never stopping
// retouche v5: d × 1.2 and shift lowered: the plume's top under the header (it rose behind it, 46.5–48.2), ≈ 80 % wide
const CLIMAX0 = { ...P, tx: 150, ty: 20, tz: -20, d: 62, az: 82, el: 46, fov: 58, shift: 75 }; // v6: d 62 (≥ 60 % at birth), the grille above the captions; the top held by siphon.js (vCeil)
const CLIMAX1 = { tx: 148, ty: 30, tz: -19, d: 91, az: 95, el: 38, fov: 58, shift: 140 };
const CLIMAX2 = { tx: 146, ty: 36, tz: -19, d: 101, az: 106, el: 32, fov: 58, shift: 110 };
// « le bouchon se reforme »: back down to the U in section (the same frame as the evaporation): it fills, it lights
const REFORM0 = { ...P, ...VIEW.section, d: 70, shift: 10 };
const REFORM1 = { az: -8, d: 62 };

/* ── the light: what it stands around, and how wide ── */
const L_DOOR = { fx: 175, fy: 80, fz: 120, fs: 220 }; // v4: wide enough to catch the suitcase's top (planche v4 p4 dH)
const L_U = { fx: 149, fy: -8, fz: -23, fs: 50 };
const L_ROOM = { fx: 155, fy: 30, fz: -23, fs: 90 };

const span = (from, to) => Math.max(0.05, to - from);

export default function acte3({ D, world }) {
  const { tl, st, now, cut, path, punch, chip } = D;
  const t = D.times({
    tozero: "tozero", zero: "zero:Zéro", tu: "zero:Tu", pars: "pars",
    toevap: "zero:Donc-0.1", evapore: "evapore",
    niveau: "reponse:niveau", baisse: "baisse", plus: "plus", bouchon: "reponse:bouchon",
    egout: "reponse:l'égout", monte: "monte", tu2: "reponse:Tu", rouvres: "rouvres",
    toreform: "reponse:bouchon#2-0.24", reforme: "reponse:reforme",
    toverdict: "toverdict",
  });
  setAct(tl, 3, t.tozero);

  /* ───────────── « Zéro. Tu pars. » ───────────── */
  // the suitcase in front of the open door, the landing lit behind. The giant 0 is the day you leave; on « Tu » the door
  // swings shut, the suitcase is gone with you, the bathroom goes dim (never above FIRST)
  cut(t.tozero, SET.SCENE, DOOR0, {
    ...STAGED, door: 0.85, bag: 1, level: 1, under: 0, see: 0, flush: 0, rain: 0, gas: 0, gasWC: 0, through: 0, sewer: 0.3, mood: 1, ...L_DOOR,
  });
  // retouche v6 (qa heurt 41,6 : 14,0, then 17,0 with the swing spread): the door swinging shut a metre from the lens IS the
  // jolt. A CUT a few frames before « pars »: the same door, shut, the suitcase gone with you, the light already down — the
  // giant 0 has left before it; then a slow push on the shut door to the next cut
  const tgone = t.pars - 0.12;
  path([[t.tozero, DOOR0], [tgone, DOOR1]], { to: "go" });
  keyFigure(tl, { at: t.tozero + 0.06, hideAt: tgone - 0.42, value: 0, count: 0, unit: "le départ", kicker: "Jour", tone: "ink" });
  const SHUT0 = { ...DOOR0, tx: 185, ty: 90, tz: 120, d: 360, az: -80, el: 4, shift: -20 }; // the whole door, the empty floor (shut.jpg B)
  cut(tgone, SET.SCENE, SHUT0, {
    ...STAGED, door: 0, bag: 0, level: 1, under: 0, see: 0, flush: 0, rain: 0, gas: 0, gasWC: 0, through: 0, sewer: 0.3, mood: 1,
    sun: 0.3, room: 0.7, ...L_DOOR,
  });
  path([[tgone, SHUT0], [t.toevap, { d: 345, az: -79 }]], { to: "go" });

  /* ───────── « Donc l'eau du coude… s'évapore. Le niveau baisse. Plus de bouchon : l'égout monte. Tu rouvres l'eau… » ───────── */
  // ONE move, from the U in section to the room: the wisps, closer on the dip as the level reaches it, the passage opens —
  // and the camera climbs with the sewer air, out of the floor's opening, round to the plume in the lit room
  cut(t.toevap, SET.SCENE, SEC0, {
    ...BENCHED, room: 0.5, sun: 0.3, section: 1, under: 1, wall: 0, halfWC: 0, explode: 0, see: 0, xray: 0, level: 1,
    litWC: 0, litShower: 0, litBasin: 0, sewer: 0.6, mood: 0, ...L_U,
  });
  const g0 = t.egout - 0.2; // the cut to the room, a few frames before « l'égout »
  path([
    [t.toevap, SEC0],
    [t.niveau - 0.1, SEC1],
    [t.plus - 0.15, DIP0],
    [g0, DIP1],
  ], { to: "go" });
  cut(g0, SET.SCENE, CLIMAX0, { under: 0, room: 1, sun: 1, vapor: 0, through: 0.2, ...L_ROOM });
  path([
    [g0, CLIMAX0],
    [t.rouvres - 0.05, CLIMAX1],
    [t.toreform, CLIMAX2],
  ], { to: "go" });
  // the evaporation: wisps, the level going down by days (the sun's patch above breathes twice: day, night, day)
  st(t.toevap + 0.15, 0.7, { vapor: 1 }, "sine.out");
  st(t.toevap + 0.2, span(t.toevap + 0.2, t.niveau), { level: 0.62 }, "none");
  const day = (t.niveau - t.toevap) / 4;
  for (let i = 0; i < 2; i++) {
    st(t.toevap + (2 * i) * day, day, { sun: 0.8 }, "sine.inOut");
    st(t.toevap + (2 * i + 1) * day, day, { sun: 0.3 }, "sine.inOut");
  }
  punch(t.evapore, 0.06);
  // « Le niveau baisse »: the surface reaches the top of the bend (still closed)
  st(t.niveau, span(t.niveau, t.plus - 0.1), { level: 0.53 }, "sine.inOut");
  st(t.niveau, 0.8, { gas: 0.5 }, "sine.out"); // the sewer air waits under the water, against it
  // « Plus de bouchon »: the passage opens (level 0.45) — the header turns « Sec », the light signal
  st(t.plus, 0.4, { level: 0.45, vapor: 0.3 }, "sine.out");
  st(t.plus + 0.08, 0.3, { mood: 1 }, "power2.out");
  chip("chip-ouvert", null, 96, 470, t.plus + 0.15, g0 - 0.1);
  // the first volutes slip over the dip (seen in the U); on the cut, the plume is born at the grille and climbs with the
  // camera (through: how high it reaches, 175 cm at 1)
  st(t.plus + 0.1, 0.5, { gas: 1 }, "sine.out");
  st(t.plus + 0.15, span(t.plus + 0.15, g0), { through: 0.2 }, "sine.inOut");
  // retouche v5: through 0.45 (reach ≈ 79 cm): the plume's top stays under the header (it touched it at 48.2), wider instead
  // retouche v6 (soft smoke, wider): through 0.3, its top ≥ 60 px under the header
  st(g0 + 0.02, span(g0 + 0.02, t.rouvres), { through: 0.3 }, "power1.out");
  punch(t.monte, 0.05);
  // « Tu rouvres l'eau… »: the shower rains through the plume, in the same moving frame
  st(t.rouvres - 0.05, 0.35, { rain: 1 }, "sine.out");

  /* ───────────── « …le bouchon se reforme. » ───────────── */
  // back down to the U in section: the stream fills it, the passage closes on the air (cut dead at the water: siphon.js),
  // the seal lights veille on « reforme », and the light goes back to veille with it
  cut(t.toreform, SET.SCENE, REFORM0, {
    ...BENCHED, room: 0.5, sun: 0.8, section: 1, under: 1, wall: 0, halfWC: 0, explode: 0, see: 0, xray: 0, level: 0.45,
    rain: 1, gas: 1, through: 1, vapor: 0, sewer: 0.6, litWC: 0, litShower: 0, litBasin: 0, mood: 1, ...L_U,
  });
  path([[t.toreform, REFORM0], [t.toverdict, REFORM1]], { to: "go" });
  st(t.toreform + 0.05, span(t.toreform + 0.05, t.reforme + 0.25), { level: 1 }, "sine.in");
  st(t.reforme - 0.1, 0.8, { gas: 0 }, "sine.out");
  now(t.reforme + 0.75, { through: 0 });
  st(t.reforme, 0.3, { litShower: 1 }, "power2.out");
  st(t.reforme, 0.35, { mood: 0 }, "power2.out");
  st(t.reforme + 0.45, span(t.reforme + 0.45, t.toverdict - 0.1), { rain: 0 }, "sine.inOut");
  punch(t.reforme, 0.06);
  chip("chip-reforme", null, 96, 470, t.reforme + 0.1, t.toverdict - 0.2);
}
