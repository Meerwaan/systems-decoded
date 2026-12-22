// 01 · MENACE — accroche, promesse, scene (0 → `tobench`, 13.65 s).
//   1  0 → 4.70       POSE0, no cut: he tugs on « tire », and the camera dives past him into the drum (« mille tours »)
//   2  4.70 → 7.27    cut on the round of the porthole: the drum is AT REST, the lock still holds · the key figure, 2 minutes
//   3  7.27 → 9.04    cut: the socket; the plug comes out on « débranchée », then he, before the dead machine: « elle s'ouvre ? » (cut 8.33)
//   4  9.04 → 12.57   cut: the room, the door that trembles, his whole weight on « plus fort »
//   5  12.57 → 13.65  cut: inside the steel, the shut case that takes the blows — « Un verrou »
// The camera never settles (D.path): 6 to 15° between two keys. acte2 cuts at `tobench` on the same case, same place.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { VIEW, SET, STAGED, POSE0 } from "./world.js";

export default function acte1({ D }) {
  const { tl, st, now, cut, path, punch, chip } = D;
  const t = D.times({
    tire: "accroche:tire", derriere: "accroche:derrière", mille: "accroche:mille",
    promesse: "promesse", bloquer: "promesse:bloquer", minutes: "promesse:minutes", et: "promesse:et", debranchee: "promesse:débranchée", elle: "promesse:elle",
    scene: "scene", tremble: "scene:tremble", tire2: "scene:tire", fort: "scene:fort", arrete: "scene:l'arrête", verrou: "scene:verrou",
    tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  // 1 · the room, the child, the drum. One dive.
  const c2 = t.promesse - 0.13;
  path([
    [0, POSE0],
    [t.tire - 0.75, { tx: 14.5, ty: 42, tz: 43, d: 204, az: -26, el: -3 }],
    [t.tire + 0.35, { tx: 18, ty: 42.5, tz: 45, d: 190, az: -30, el: 0, shift: -255 }],
    // never a limb without its body: he is whole (head, back, arms), then ONE fast pass to the left leaves him behind and fills the frame with the drum
    [t.derriere + 0.17, { tx: 20.5, ty: 43, tz: 46, d: 180, az: -34, el: 1, shift: -250 }],
    [t.derriere + 0.42, { tx: -8, ty: 46, tz: 33, d: 68, az: -20, el: 3, shift: -150, side: 0 }],
    [c2, { tx: -2, ty: 46.5, tz: 32, d: 46, az: -11, el: 4, shift: -110 }],
  ]);
  // frame 1 is already an event: he heaves at once, gives, heaves again — then the big one on « tire »
  // (22/12: a heave every half-second; never under 0.42: below it he stands up and his foot leaves the machine)
  st(0.0, 0.18, { pull: 1 }, "power2.out");
  st(0.24, 0.24, { pull: 0.42 }, "sine.inOut");
  st(0.5, 0.2, { pull: 1 }, "power3.out");
  st(0.8, 0.26, { pull: 0.45 }, "sine.inOut");
  st(1.08, 0.2, { pull: 0.95 }, "power3.out");
  st(1.38, 0.34, { pull: 0.5 }, "sine.inOut");
  st(t.tire - 0.1, 0.3, { pull: 1 }, "power3.out");
  punch(t.tire, 0.06);

  // 2 · finished: nothing turns any more, and the lock still holds the door
  cut(c2, SET.SCENE, VIEW.lock, {
    ...STAGED, kid: 0, grip: 1, pull: 0, pane: 1, motor: 0, turn: 0.12, spin: 0, power: 0, heat: 0.7, bend: 1, slide: 0, door: 0,
    live: 0.5, fx: 14, fy: 47, fz: 36, fs: 40,
  });
  const fig = t.minutes - 0.25;
  const c3 = t.et - 0.09; // the breath after « minutes »
  path([
    [c2, { ...VIEW.lock, tx: 17.5, d: 70, az: 13, el: 7, shift: 90 }],
    [t.bloquer - 0.1, { ...VIEW.lock, tx: 19.5, d: 58, az: 22, el: 9, shift: 60 }],
    [fig + 0.1, { ...VIEW.lock, tx: 21, d: 55, az: 30, el: 11, shift: -65 }],
    [c3, { ...VIEW.lock, tx: 22.5, d: 46, az: 39, el: 13, shift: -95 }],
  ]);
  punch(t.bloquer, 0.06);
  chip("chip-verrou", null, 96, 470, t.promesse + 0.27, fig - 0.2);
  keyFigure(tl, { at: fig, count: 0, value: 2, unit: "minutes", kicker: "Machine finie, porte tenue", tone: "veille", hideAt: c3 - 0.01 });
  // 3 · unplugged: the plug leaves the wall on the word
  const out = t.debranchee + 0.36; // inside the long word: the plug is out as it ends
  const c3b = t.elle - 0.05;
  const c4 = t.scene - 0.14;
  cut(c3, SET.SCENE, VIEW.plug, {
    ...STAGED, kid: 0, grip: 1, pull: 0, pane: 1, motor: 0, turn: 0.12, spin: 0, power: 0, heat: 0.7, bend: 1, slide: 0, door: 0, live: 0.5,
    fx: 57, fy: 57, fz: -24, fs: 24, // the light comes to the plug
  });
  path([
    [c3, { ...VIEW.plug, tx: 57.5, ty: 56, tz: -28, d: 60, az: 40, el: 12, shift: 40 }],
    [out + 0.1, { ...VIEW.plug, tx: 57.5, ty: 56, tz: -27, d: 48, az: 33, el: 9, shift: 40 }],
    [c3b, { ...VIEW.plug, tx: 57, ty: 56, tz: -26, d: 52, az: 26, el: 7, shift: 40 }],
  ]);
  st(out, 0.28, { plug: 0 }, "power3.out");
  now(out + 0.1, { lamp: 0.08, live: 0 });
  chip("chip-fiche", null, 96, 470, out, c3b - 0.12);
  // « elle s'ouvre ? » — the same machine, dead; his hands on the handle: he waits (the film answers at the end)
  cut(c3b, SET.SCENE, VIEW.scene, {
    ...STAGED, lamp: 0.08, plug: 0, motor: 0, turn: 0.12, spin: 0, power: 0, heat: 0.7, bend: 1, slide: 0, door: 0, grip: 1, pull: 0.15,
  });
  path([
    [c3b, { ...VIEW.scene, tx: 14, d: 188, az: -14, el: 2, shift: -165 }],
    [c4, { ...VIEW.scene, tx: 12, d: 168, az: -22, el: 1, shift: -160 }],
  ]);

  // 4 · back to the running drum: the door, the child, the blows
  cut(c4, SET.SCENE, VIEW.scene, {
    ...STAGED, motor: 1, turn: 0, spin: 1, power: 1, heat: 1, bend: 1, slide: 0, door: 0, tremble: 1, grip: 1, pull: 0.4,
  });
  const c5 = t.verrou - 0.2;
  path([
    [c4, { ...VIEW.scene, tx: 14, tz: 46, d: 160, az: -24, el: 1, shift: -140 }],
    [t.tire2, { ...VIEW.scene, tx: 18, d: 168, az: -31, el: 3, shift: -120 }],
    [t.fort + 0.25, { ...VIEW.scene, tx: 26, d: 174, az: -37, el: 4, shift: -110 }],
    [c5, { ...VIEW.scene, tx: 26, tz: 54, d: 153, az: -45, el: 5, shift: -100 }],
  ]);
  st(t.tire2, t.fort - t.tire2 + 0.1, { pull: 1 }, "power2.in");
  punch(t.fort, 0.06);

  // 5 · what stops him
  cut(c5, SET.SCENE, VIEW.climax, {
    ...STAGED, kid: 0, pane: 1, motor: 1, turn: 0, spin: 1, power: 1, heat: 1, bend: 1, slide: 0, door: 0, tremble: 1, pull: 0,
    live: 0.5, fx: 23.5, fy: 46, fz: 29, fs: 22,
  });
  path([
    [c5, { ...VIEW.climax, d: 50, az: 28, el: 6 }],
    [t.tobench, { ...VIEW.climax, d: 38, az: 42, el: 10 }],
  ]);
  D.show("#chip-verrou", t.verrou, 0.2); // the same label, at the same place
  D.hide("#chip-verrou", t.tobench - 0.13, 0.12);
}
