// 03 · RÉPONSE — from « Le carrefour. » to « Ton point bleu revient sur la route. » (tozero → toverdict).
// In cuts, one shot per breath (the voice is cut short here). Every cut is laid a few frames before its sentence,
// the first one with a complete state (built on STAGED): nothing is inherited from the bench.
//
// Three places, each seen two or three times, so the eye learns them:
//   · THE SKY, from above and behind THE satellite (the architect's candidate C): the satellite big in the
//     foreground, its marked ring diving to the car far below — « Trois signaux », then the fourth one, from the
//     side where the fourth satellite stands;
//   · THE CROSSING, from high over the car (closer than VIEW.climax, which put the crossing under TikTok's buttons
//     and the car under the captions): the car on the left, the ditch, the dot in the field on the right, the circles
//     on the ground meeting on it. Then the fourth misses; then the four close on the car;
//   · THE QUARTZ, in the phone gone glass in its holder: red and trembling (« retarde »), then green (« heure »).
// The story's clock runs all through: `eta` 4,6 → 0 (linear), the car reaches the junction as the dot comes back on
// the road — the T, which only strikes at eta ≤ 2 (route.js), is in the last frame, ahead of the car.
// The big moment (« Les quatre se resserrent ») is seen whole, no cut on it: the camera is already moving, the four
// circles close on the asphalt and go veille (`mood` 0 there, not before), and the same move goes on down to the car.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, STAGED } from "./world.js";

const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };
/* ── the poses (found with `look`, .cache/planches/049/acte3/) ── */
// « Le carrefour » : over the junction itself, 90 m ahead of the car (retouche 15/11: the old view from behind the car
// left the T a dark line at the horizon; the car, 90 m back, cannot be readable in the same frame)
const ROAD0 = { ...P, tx: 0, ty: 0, tz: -9200, d: 4000, az: -12, el: 44, fov: 40, shift: 0 };
const ROAD1 = { ...ROAD0, d: 3700, az: -9 };
// the sky from above and behind THE satellite: its ring dives to the car, the dot in the field below
const SKY0 = { ...P, tx: 300, ty: 600, tz: 0, d: 7600, az: 150, el: 46, fov: 40, shift: 0 };
const SKY1 = { ...SKY0, az: 143, d: 7200 };
// the fourth satellite (left, behind the car), from above and behind it, like SKY for the first: the satellite big
// top right, its ring diving to the car (retouche 15/11: the low view left the satellites tiny, the car under the captions)
const FOUR0 = { ...P, tx: -1200, ty: 1600, tz: 500, d: 7600, az: -72, el: 38, fov: 40, shift: 0 };
const FOUR1 = { ...FOUR0, az: -66, d: 7300 };
// the crossing, from high over the car: car left, ditch, dot in the field right (subject in y 520–900)
const CROSS0 = { ...P, tx: 450, ty: 0, tz: -200, d: 4400, az: -14, el: 62, fov: 40, shift: 0 };
const CROSS1 = { ...CROSS0, d: 4100, az: -10 };
const NEAR0 = { ...P, tx: 380, ty: 0, tz: -220, d: 3700, az: -22, el: 57, fov: 40, shift: 0 };
const NEAR1 = { ...NEAR0, d: 3350, az: -17 };
const SNAP0 = { ...P, tx: 400, ty: 0, tz: -250, d: 4000, az: -6, el: 61, fov: 40, shift: 0 };
const SNAP1 = { ...SNAP0, tx: 300, tz: -300, d: 3700, az: -9, el: 58 };
// down to the car at the junction: the dot under it, the T ahead
const HOME = { ...P, tx: 100, ty: 0, tz: -600, d: 3000, az: -12, el: 46, fov: 40, shift: 260 };
// the quartz through the glass phone, twice from two sides
const Q0 = { ...VIEW.quartzCar };
const Q1 = { ...Q0, d: 19, az: 36 };
const R0 = { ...VIEW.quartzCar, az: 18, el: 14, d: 21 };
const R1 = { ...R0, az: 24, d: 18 };

export default function acte3({ D }) {
  const { tl, st, shot, cut, punch } = D;
  const t = D.times({
    zero: "zero", tozero: "tozero",
    trois: "zero:trois", signaux: "signaux", trois2: "zero:trois#2", spheres: "spheres",
    ton: "zero:ton", retarde: "retarde", elles: "zero:elles", croisent: "croisent", champ: "danschamp",
    quatrieme: "quatrieme", une: "reponse:une", sphere4: "sphere4",
    corrigeTon: "reponse:ton", corrige: "corrige", heure: "sonheure",
    les: "reponse:les", trigger: "trigger", snap: "snap",
    pointTon: "reponse:ton#2", revient: "revient", surroute: "surroute", toverdict: "toverdict",
  });
  const lead = 0.12; // a cut lands this much before the word that motivates it
  setAct(tl, 3, t.zero);

  /* « Le carrefour. » — the junction ahead, the ditch, the dot in the field */
  cut(t.tozero, SET.ROAD, ROAD0, { ...STAGED, eta: 4.6, err: 1, dot: 1, ditch: 1, quartz: 1, tremble: 1, sats: 3, qBeat: 0 });
  shot(t.tozero, t.trois - lead - t.tozero, ROAD1, "sine.out");
  // the story's clock, all through (laid after the cut, which sets where it starts): the car reaches the junction
  // as the dot comes back on the road
  st(t.tozero, t.surroute + 0.15 - t.tozero, { eta: 0 }, "none");
  st(t.tozero, t.toverdict - t.tozero, { qBeat: 16 }, "none"); // the quartz beats about once a second

  /* « Trois signaux. » — the three marked rings leave their satellites together */
  cut(t.trois - lead, null, SKY0);
  shot(t.trois - lead, t.trois2 - t.trois, SKY1, "sine.inOut");
  // the rings land before the cut to the crossing (retouche 15/11: at 1,25 s they swept the CROSS frame at full speed)
  st(t.trois, Math.min(1.25, t.trois2 - lead - 0.04 - t.trois), { w1: 1, w2: 1, w3: 1 }, "sine.in");

  /* « Trois sphères. » — their circles on the ground, one by one */
  cut(t.trois2 - lead, null, CROSS0);
  shot(t.trois2 - lead, t.ton - t.trois2, CROSS1, "sine.inOut");
  st(t.trois2, 0.7, { spheres: 3 }, "sine.out");

  /* « Ton téléphone retarde d'un millionième. » — the quartz, red, trembling (the header says 0,000 001 S) */
  cut(t.ton - lead, null, Q0, { peek: 1 });
  shot(t.ton - lead, t.elles - t.ton, Q1, "sine.inOut");

  /* « Elles se croisent… dans le champ. » — the three circles meet on the dot, past the ditch */
  cut(t.elles - lead, null, NEAR0, { peek: 0 });
  shot(t.elles - lead, t.quatrieme - t.elles, NEAR1, "sine.inOut");
  punch(t.champ, 0.06);

  /* « Un quatrième signal. » — the fourth satellite fades in, its ring dives */
  cut(t.quatrieme - lead, null, FOUR0, { w4: 0, spheres: 0 }); // the spheres would wall this frame in orange: back on the next cut
  shot(t.quatrieme - lead, t.une - t.quatrieme, FOUR1, "sine.inOut");
  st(t.quatrieme, 0.5, { sats: 4 }, "sine.out");
  st(t.quatrieme + 0.16, 1.1, { w4: 1 }, "sine.in");

  /* « Une quatrième sphère. » — the fourth circle misses the dot in the field */
  const CROSS4 = { ...CROSS0, tx: 270, tz: 120 }; // recentred: the odd (ink) arc runs mid-frame, above the captions
  const CROSS4b = { ...CROSS4, d: 4100, az: -10 };
  cut(t.une - lead, null, CROSS4, { spheres: 3 });
  shot(t.une - lead, t.corrigeTon - t.une, CROSS4b, "sine.inOut");
  st(t.sphere4 - 0.15, 0.6, { spheres: 4 }, "sine.out");

  /* « Ton téléphone corrige sa propre heure. » — the quartz settles, green on « heure » */
  cut(t.corrigeTon - lead, null, R0, { peek: 1 });
  shot(t.corrigeTon - lead, t.les - t.corrigeTon, R1, "sine.inOut");
  st(t.corrige, t.heure - t.corrige, { tremble: 0 }, "sine.inOut");
  st(t.heure - 0.25, 0.3, { quartz: 0 }, "power2.inOut");
  punch(t.heure, 0.06);

  /* « Les quatre se resserrent. » — seen whole: the camera already moving, the four circles close on the car */
  cut(t.les - lead, null, SNAP0, { peek: 0 });
  shot(t.les - lead, t.pointTon - t.les + lead, SNAP1, "sine.in");
  st(t.trigger, 0.5, { err: 0 }, "power2.inOut");
  st(t.trigger + 0.15, 0.3, { mood: 0 }, "power2.inOut");

  /* « Ton point bleu revient sur la route. » — the same move goes on down to the car, the ditch lets go, the T ahead */
  shot(t.pointTon, t.toverdict - t.pointTon, HOME, "sine.out");
  st(t.revient - 0.1, 0.6, { ditch: 0 }, "sine.inOut");
}
