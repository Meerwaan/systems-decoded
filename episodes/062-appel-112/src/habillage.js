// DOSSIER 062 — Appel au 112 : the dressing of the night road (docs/recette-decorateur.md, journal docs/journal/062-habillage.md).
// The life of the place, never the phone (the system):
//   dressFosse()  the night road (fosse.js's frame: the ditch along z at x 0, the road on +x from x 190 to 890)
//     · the utility poles and their wires along the field side: a French country road has them; they give the empty
//       road its perspective into the mist (VIEW.road « La route est vide », VIEW.roadBack « Ils savent »: the rescue
//       comes along them). They start 75 m down the road (+z): none stands in the hook (POSE0), in `inside`, in the
//       close-ups on the grass, and no wire crosses the sky over the car.
// Ink only, X-ray glass and fine lines. Nothing allocated in update().
import * as THREE from "three";
import { makeDresser } from "@kit/details.js";

const POLE = { x: -330, every: 5000, from: 7500, n: 13, h: 880, arm: 150 };

export function dressFosse() {
  const poles = makeDresser({ tone: 0.8, seed: 62 });
  const wy = POLE.h - 13;
  const arms = [-POLE.arm * 0.45, 0, POLE.arm * 0.45];
  for (let k = 0; k < POLE.n; k++) {
    const z = POLE.from + k * POLE.every;
    poles.pole({ at: [POLE.x, 0, z], h: POLE.h, arm: POLE.arm });
    if (k < POLE.n - 1) for (const a of arms) poles.wire({ from: [POLE.x + a, wy, z], to: [POLE.x + a, wy, z + POLE.every], sag: 55 });
  }
  poles.done();
  const group = new THREE.Group();
  group.add(poles.group);
  return {
    group,
    /** `shell` the set's X-ray; `flip` 0 (the like, the car driving): the poles step aside, they would not scroll. */
    update({ shell = 1, flip = 1 } = {}, time = 0, px = 1) {
      poles.update({ amount: flip > 0.5 ? shell : 0 }, time, px);
    },
  };
}
