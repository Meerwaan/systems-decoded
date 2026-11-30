// DOSSIER 060 — Heures creuses : the dressing of the place (the decorator's file — docs/recette-decorateur.md).
// Nothing here is the system, nothing stands in front of the contactor, the Linky, the line or the element. At home
// the camera is close on the system almost all the time; the place is seen whole only when it follows the 20 A line
// out of the wall toward the heater, and in the wide shot of the whole chain (« le petit commande le gros »). The
// dressing sits there, low in the bathroom, under everything the film looks at:
//   · THE WASHING MACHINE under the water heater, where it stands in so many French bathrooms: « chez toi », a room
//     one lives in — and the machine everyone runs in the heures creuses. Glass and fine lines like the rest of the
//     place, its porthole a shape known in a third of a second. Its top is a metre under the tank, under the line's
//     way into the cover, under the Linky's and the board's backgrounds in every pose of the journals.
// Tried and taken out (docs/journal/060-habillage.md): a frosted window with the noon daylight and dust in its light —
// from the couloir every camera looks up through the wall, so anything high on the far wall lands in the header or
// behind the row, and at 270 px it read as a grey slab, not as daylight.
// The FIRST frame and the loop's last frame show none of it (the hook stays as it is, no X-ray lines): the dressing
// follows the place's X-ray `shell`, but only above 0.6 — FIRST holds 0.55, every cut home (STAGED) sets 1, and the
// pull-back through the rows (`shell` → 0) takes it away with the rest.
//
//   dressHome() → { group, update({ shell, mood }, time, px) }   (group: in HOME's frame, 016's origin — plan.js)
import { makeDresser } from "@kit/details.js";
import { TANK, BATH } from "./plan.js";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};

export function dressHome() {
  const d = makeDresser({ seed: 60, tone: 0.9 });
  // the washing machine, on the floor against the bathroom's far wall (couloir.js: right behind the tank), under the heater
  d.washer({ at: [TANK.at[0] + 4, 0, BATH.z1 + 0.6 + 29], w: 60, h: 85, d: 58 });
  d.done();

  const U = { amount: 0, lamp: 1, motes: 1 };
  return {
    group: d.group,
    update({ shell = 1, mood = 0 } = {}, time = 0, px = 1) {
      U.amount = smooth(0.6, 0.95, shell) * (1 - 0.2 * clamp01(mood)); // couloir.js darkens the place 20 % in signal
      d.update(U, time, px);
    },
  };
}
