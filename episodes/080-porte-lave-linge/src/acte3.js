// 03 · RÉPONSE — zero, reponse (`tozero` → `toverdict`): THE RACE. The drum still turns, the blade cools; nothing links them.
// One shot per breath, each one already moving: the child on the handle · the resistance dies · the drum that does not
// stop · the blade cools · the door holds · the race (the drum stops FIRST, the blade still bent) · THE CLACK, one shot, no cut:
// the blade straightens, the pawl leaves the slot, the slide drops, and only then the hook goes.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, SHOW, LOCK, BENCHED, STAGED, SECTION, RPM, L, coast } from "./world.js";

const P = { shift: 0, side: 0, roll: 0, drift: 0, dof: 0 };
const T = (tx, ty, tz) => ({ tx, ty, tz });

export default function acte3({ D }) {
  const { tl, st, cut, path, punch, jolt, chip } = D;
  const t = D.times({
    tozero: "tozero", zero: "zero", courant: "zero:courant", coupe: "zero:coupé", tourne: "zero:tambour", encore: "zero:encore",
    reponse: "reponse", porte: "reponse:porte", tient: "reponse:tient", tambour: "reponse:tambour", ralentit: "reponse:ralentit",
    arrete: "arrete", redresse: "reponse:redresse", trigger: "trigger", libre: "reponse:libre", toverdict: "toverdict",
  });
  setAct(tl, 3, t.zero);

  // each shot opens in the breath before its sentence
  const c2 = t.courant - 0.07, c3 = t.tourne - 0.19, c4 = t.reponse - 0.16, c5 = t.porte - 0.25, c6 = t.tambour - 0.26, c7 = t.redresse - 0.64;
  const RUN = { motor: 1, spin: 1 };
  const HOT = { heat: 1, bend: 1, slide: 0, door: 0 };

  // « Zéro. » — the same handle the threshold was flying to, the child on it
  const A = { ...P, ...T(17, 45, 46), d: 172, az: -36, el: 1, fov: 42, shift: -70, side: 40 };
  cut(t.tozero, SET.SCENE, A, { ...STAGED, ...RUN, ...HOT, power: 1, grip: 1, pull: 0.55, tremble: 1 });
  path([[t.tozero, A], [c2, { d: 150, az: -31 }]]);
  jolt(t.zero + 0.03, 0.35, 0.4);

  // « Courant coupé. » — in the lock: the resistance against the blade's foot goes out
  const B = { ...P, ...L(SHOW, -0.2, -1.6, -0.4), d: 27, az: -58, el: 10, fov: 34, shift: 120, side: 35, dof: 8 };
  cut(c2, SET.SCENE, B, { ...BENCHED, ...RUN, ...HOT, place: 0.6, section: 1, power: 1 }); // 22/12: the race in the light, and larger
  path([[c2, B], [c3, { d: 24, az: -50, el: 7 }]]);
  st(t.coupe - 0.02, 0.14, { power: 0 }, "power2.out");
  st(t.coupe, c3 - t.coupe, { heat: 0.94 }, "none");

  // « Le tambour tourne encore. » — toward the glass, full speed
  const E = { ...P, ...T(-4, 46, 33), d: 74, az: -27, el: 3, fov: 42, shift: 40 }; // the drum fills the frame, the child is out of it
  cut(c3, SET.SCENE, E, { ...STAGED, kid: 0, ...RUN, ...HOT, power: 0, grip: 1, pull: 0.55, tremble: 1 });
  path([[c3, E], [t.encore, { ...T(-3, 46, 33), d: 56, az: -15, el: 4 }], [c4, { ...T(-2, 46, 32), d: 48, az: -9 }]]);
  punch(t.encore, 0.05, { hold: 0.08, down: 0.2 });
  chip("chip-encore", null, 96, 470, t.encore - 0.24, c4 - 0.14);

  // « La lame refroidit. » — the glow goes down toward the foot
  const F = { ...P, ...L(SHOW, 0, -0.4, 0.5), d: 34, az: -60, el: 11, fov: 34, shift: 135, dof: 10 };
  cut(c4, SET.SCENE, F, { ...BENCHED, ...RUN, ...HOT, place: 0.6, section: 1, power: 0 });
  path([[c4, F], [c5, { d: 26, az: -50, el: 7 }]]);
  st(c4 + 0.12, c5 - c4 - 0.14, { heat: 0.78 }, "sine.inOut");

  // « La porte tient. » — all his weight, low, from the side; the door shakes and does not give
  const G = { ...P, ...T(18, 42, 56), d: 166, az: -52, el: -2, fov: 42, shift: -105 };
  cut(c5, SET.SCENE, G, { ...STAGED, ...RUN, bend: 1, slide: 0, door: 0, heat: 0.78, power: 0, grip: 1, pull: 0.75, tremble: 1 });
  path([[c5, G], [c6, { d: 140, az: -40, el: 1 }]]);
  st(c5 + 0.05, 0.4, { pull: 1 }, "power2.out");
  chip("chip-tient", null, 96, 470, t.tient - 0.08, c6 - 0.13);

  // « Le tambour ralentit… s'arrête. » — THE RACE: the drum behind, the blade in front, still bent and still warm at its foot
  const H = { ...P, ...L(SHOW, 0, 0, 0.9), d: 62, az: -64, el: 9, fov: 34, shift: -76, side: -138, dof: 0 };
  cut(c6, SET.SCENE, H, { ...BENCHED, ...RUN, place: 0.75, bend: 1, slide: 0, section: 1, power: 0, heat: 0.76 });
  path([[c6, H], [t.ralentit + 0.3, { d: 55, az: -57, el: 7 }], [c7, { d: 49, az: -49, el: 5 }]]);
  coast(D, c6 + 0.16, t.arrete + 0.1);
  st(c6 + 0.1, c7 - c6 - 0.1, { heat: 0.66 }, "none");
  // the figure reads the drum itself (as the header does): the number, the header and the picture stop on the same frame
  const fig = keyFigure(tl, { at: c6 + 0.16, hideAt: c7 - 0.02, value: 0, count: 0, unit: "tours par minute", kicker: "Le tambour", tone: "veille" });
  fig.classList.add("fig--stack");
  fig.querySelector(".fig__v").id = "fig-tambour";
  D.readout("fig-tambour", () => `${Math.round((RPM * D.W.spin) / 10) * 10}`.replace(/\B(?=(\d{3})+(?!\d))/g, " "));
  tl.fromTo(fig.querySelector(".fig__v"), { scale: 1.14, transformOrigin: "0% 60%" }, { scale: 1, duration: 0.3, ease: "power3.out", immediateRender: false }, t.arrete + 0.1);

  // « La lame se redresse. Clac : libre. » — THE CLIMAX, one shot: the blade, the pawl, the slide, the hook
  const K = { ...P, ...L(LOCK.home, 0.2, 0.2, 1.2), d: 34.5, az: 46.5, el: 13, fov: 40, shift: 110, side: -30, dof: 10 };
  cut(c7, SET.SCENE, K, { ...SECTION, motor: 0, spin: 0, power: 0, heat: 0.8, bend: 1, slide: 0, door: 0, lamp: 0.55, place: 0.45 });
  path([
    [c7, K],
    [t.redresse, { d: 32.5, az: 45, el: 10, side: -35 }],
    [t.trigger, { d: 30.5, az: 43.5, el: 6, side: 40 }],
    [t.libre - 0.05, { ...L(LOCK.home, -1, 0.1, 2.4), d: 33.5, az: 38, el: 4, side: 50 }],
    [t.toverdict, { ...L(LOCK.home, -1.6, 0.1, 3), d: 37.5, az: 32, el: 3 }],
  ]);
  st(c7 + 0.05, t.trigger - c7 - 0.1, { heat: 0 }, "sine.in");
  st(t.redresse - 0.16, t.trigger - t.redresse + 0.12, { bend: 0 }, "sine.inOut");
  st(t.trigger, 0.08, { slide: 1 }, "power3.in");
  jolt(t.trigger + 0.07, 0.6, 0.45);
  st(t.trigger + 0.17, t.toverdict - t.trigger - 0.17, { door: 10 }, "power1.inOut");
  st(t.trigger + 0.07, 0.6, { lamp: 0.75, place: 0.6 }, "power2.out"); // the light comes in as the door lets go
  chip("chip-libre", null, 96, 640, t.libre - 0.06, t.toverdict - 0.13);
}
