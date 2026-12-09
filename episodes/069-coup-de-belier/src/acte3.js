// DOSSIER 069 — 03 RÉPONSE : « Zéro. » → « Ton raccord tient. » (tozero 49,16 → toverdict 65,06). The climax.
// In cuts, one shot per breath; every cut a few frames before its sentence, its pose complete, its state complete
// ({ ...HERE, … } built on STAGED): nothing inherited from act 2.
//
// The story: the next fill ends (« Zéro », the giant 0), the machine's valve slams shut, the water stops dead and the
// FRONT is born at the clapet; it runs up the flexible — and the brass of the anti-bélier turns to glass as it gets there
// (« l'eau trouve où aller »). THE CLIMAX (standard 064, point 7: the strongest shot of the film — the biggest, the most
// mobile, the most lit): ONE travelling from the flexible into the anti-bélier, which ends on it at 24 cm, turning
// (≤ 15° in all), the key light gathered on it; the piston recoils on « recule », the air glows on « L'air », the camera
// takes the blow (jolt + punch). Then it pulls back under the giant « > 60 % absorbés », the pale front leaving toward
// the wall; and the raccord C1, in the X-ray wall, sees the thin pale front go by without moving: the header reads 38 %,
// the mood falls to veille on « tient ».
//
// Numbers (FIRST): `jolt` < 0.4 does not move the tube — 0.38 is the header's « Coup au raccord 38 % » and C1 stays still.
// `front` ≥ 72 (PATH.tee) before `trigger`: the model keeps the head glued under the piston and lets it die 14 cm later.
import * as THREE from "three";
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, STAGED, PATH, AB, ROUTE } from "./world.js";

const [AX, AY, AZ] = AB.at;
const T = (x, y, z) => ({ tx: x, ty: y, tz: z });

/* ── the poses ── */
// the machine from the front-right, low: the porthole and the display's fill light, framed LOW under the giant 0
const MACH0 = { ...VIEW.machine, ...T(10, 62, 40), d: 175, az: 30, el: 6, shift: -150, dof: 0 };
const MACH1 = { d: 160, az: 22, el: 8 };
// the electrovalve in the glass corner, close; a slow turn toward its clapet
const VAL0 = { ...VIEW.valve };
const VAL1 = { d: 26, az: 50, el: 16 };
// from the tap's side (+x): the black flexible on the painted wall; the camera FOLLOWS the front's head up it (its keys
// sit where the head is at their instant: s 14 → 67 in 1.9 s, PATH on FLEX) — then the anti-bélier, closer and closer, turning (the climax)
const FLEX0 = { ...VIEW.system, ...T(31, 75, 10), d: 52, az: 34, el: 9, fov: 34, shift: 0, dof: 0 };
const FLEX1 = { ...T(41, 78, 14), d: 48, az: 32, el: 10 };
const FLEX2 = { ...T(46, 92, 16), d: 44, az: 29, el: 11 };
const SYS1 = { ...T(AX, AY + 3, AZ), d: 32, az: 25, el: 13, shift: -60, dof: 8 };
const CLIMAX = { ...T(AX, AY + 3.5, AZ), d: 24, az: 18, el: 15, shift: -110 };
const CLIMAX1 = { d: 22, az: 8, el: 17 };
// the pull-back under « > 60 % »: the anti-bélier drops under the figure (y ≈ 820–1160)
const UNDER0 = { ...T(AX, AY + 2.5, AZ), d: 34, az: 4, el: 15, shift: -280 };
const UNDER1 = { d: 42, az: 0, el: 13 };
// C1 in the X-ray wall, close: the elbow and its collar
const RAC0 = { ...VIEW.raccord, ...T(-53, 102, -3), d: 36, az: -30, el: -8, shift: 0 }; // closer (48 → 36): fewer, softer blocks behind C1
const RAC1 = { d: 32, az: -24 };

/* ── the state ── */
// act 3's fill: the anti-bélier on the tap, at rest (the line already presses its piston a little), the wall painted
const HERE = {
  ...STAGED, fitted: 1, xray: 0, see: 0, filling: 0, flow: 0, valve: 1, front: -1, surge: 1, jolt: 0, leak: 0, bar: 0,
  inside: 0, piston: 0.1, air: 0.6, litPiston: 0, mood: 1,
};
// the light gathered on the anti-bélier for the climax (the room's sun stays)
const L_AB = { fx: AX, fy: AY + 4, fz: AZ, fs: 60 };

export default function acte3({ D }) {
  const { tl, st, now, cut, path, punch, jolt, chip } = D;
  const t = D.times({
    tozero: "tozero", zero: "zero", remplir: "zero:remplir", tovalve: "zero:Sa-0.12", claque: "claque", net: "zero:net",
    toflex: "reponse-0.12", part: "part", mais: "reponse:Mais", aller: "reponse:aller", piston: "reponse:piston",
    trigger: "trigger", recule: "reponse:recule", air: "reponse:L'air", comprime: "reponse:comprime",
    plus: "reponse:Plus", soixante: "reponse:soixante", absorbe: "reponse:absorb",
    toraccord: "reponse:Ton-0.12", raccord: "reponse:raccord", tient: "reponse:tient", toverdict: "toverdict",
  });
  setAct(tl, 3, t.tozero);

  /* 49,16 · « Zéro. La machine a fini de remplir. » — the machine's top under the giant 0; its fill light goes out */
  cut(t.tozero, SET.SCENE, MACH0, { ...HERE, see: 1, filling: 1, flow: 1.2 });
  path([[t.tozero, MACH0], [t.tovalve, MACH1]]);
  keyFigure(tl, { at: t.zero - 0.06, hideAt: t.tovalve - 0.3, value: 0, count: 0, unit: "seconde", kicker: "Fin du remplissage", tone: "signal" });
  st(t.remplir, 0.3, { filling: 0 }, "power2.in");

  /* 51,48 · « Sa vanne claque. En une fraction de seconde. L'eau est arrêtée net. » — the clapet slams; the front is born */
  cut(t.tovalve, SET.SCENE, VAL0, { ...HERE, see: 1, flow: 1.2 });
  path([[t.tovalve, VAL0], [t.toflex, VAL1]]);
  st(t.claque - 0.04, 0.08, { valve: 0, flow: 0 }, "power3.in");
  chip("chip-clapet", null, 96, 432, t.claque + 0.1, t.net - 0.5);
  now(t.net - 0.06, { front: 0 });
  st(t.net - 0.05, 0.6, { front: 5 }, "power2.out");

  /* 55,72 · « L'onde part. Mais en route, l'eau trouve où aller. Le piston recule. L'air se comprime. » — ONE travelling:
     the front up the flexible, the brass turning to glass, then the climax on the anti-bélier */
  // surge 0.58 while the front is in the hose: tuyau.js whips the hose at 8.5 Hz above 0.55 (smooth 0.55 → 1) — at 30 fps
  // that whip was 9 parasite frames (qa, retouche 08/12); back to 1 as the head enters the tee (the chamber's red, the climax)
  cut(t.toflex, SET.SCENE, FLEX0, { ...HERE, valve: 0, front: 14, surge: 0.58 });
  st(t.part - 0.2, 1.9, { front: 67 }, "none");
  st(t.mais, 1.0, { inside: 1 }, "sine.inOut");
  // PATH.tee − 0.005: the model still glues the head under the piston (climb ≥ bot − 0.01), but tuyau.js does not light
  // its head sprite at the tee (front < PATH.tee) — at 72 it made a pink blob under the anti-bélier, 58 → 61 (retouche 08/12)
  st(t.part + 1.7, 0.9, { front: PATH.tee - 0.005 }, "power2.out");
  st(t.part + 1.9, 0.8, { surge: 1 }, "sine.inOut");
  st(t.piston - 0.1, 0.25, { litPiston: 1 }, "power2.out");
  path([
    [t.toflex, FLEX0],
    [t.part + 0.4, FLEX1],
    [t.part + 1.15, FLEX2],
    [t.aller + 0.1, SYS1],
    [t.trigger, CLIMAX],
    [t.comprime + 0.1, CLIMAX1],
    [t.plus + 0.05, UNDER0],
    [t.toraccord, UNDER1],
  ]);
  st(t.aller, 1.0, L_AB, "sine.inOut");
  // the blow arrives: the piston recoils (0.9 s), the air takes it
  st(t.trigger, 0.9, { piston: 1 }, "power2.out");
  st(t.trigger + 0.1, 0.6, { air: 1 }, "power2.out");
  st(t.air - 0.05, 0.5, { air: 1.4 }, "power2.out");
  jolt(t.trigger, 0.35, 0.45);
  punch(t.recule, 0.07);
  chip("chip-recule", null, 96, 432, t.recule, t.comprime + 0.15);

  /* 61,0 · « Plus de 60 pour cent du coup… absorbé. » — the pull-back under the giant figure; the pale front leaves */
  keyFigure(tl, { at: t.soixante - 0.15, hideAt: t.toraccord - 0.3, value: 60, count: 0.25, prefix: "> ", unit: "pour cent absorbés", kicker: "Le coup", tone: "veille" });
  st(t.plus, 0.8, { surge: 0.35 }, "sine.inOut");
  st(t.plus + 0.1, 1.3, { front: PATH.c2 + 6 }, "sine.inOut"); // the chamber's red dies under the figure: the pale rest leaves
  st(t.plus + 0.4, 2.0, { piston: 0.35, air: 0.8 }, "sine.inOut");

  /* 63,68 · « Ton raccord tient. » — C1 in the X-ray wall: the thin pale front goes by, nothing moves; the header 38 % */
  cut(t.toraccord, SET.SCENE, RAC0, { ...HERE, xray: 0.7, front: 166, surge: 0.35, piston: 0.35, air: 0.8 });
  path([[t.toraccord, RAC0], [t.toverdict, RAC1]], { to: "rest" });
  st(t.toraccord + 0.02, t.toverdict - t.toraccord - 0.1, { front: 212 }, "none");
  st(t.raccord + 0.04, 0.14, { jolt: 0.38 }, "power2.out");
  st(t.tient, 0.3, { mood: 0 }, "sine.inOut");
  chip("chip-tient", new THREE.Vector3(...ROUTE.c1), 120, -300, t.tient - 0.02, t.toverdict - 0.17);
}
