// 02 · AUTOPSIE (2/2) — 29.85 → 46.03 (principe, repos). No setAct: acte2.js set it.
//   principe  « Pourquoi il claque ? C'est un *bilame* : deux métaux collés, qui gonflent différemment à la chaleur.
//              Alors, sous cent degrés, il se retourne d'un coup. »
//             The disc grows into its section ×8 (`section`), the camera pulls back with it and orbits to its profile;
//             the top layer swells (`warm`), the dome bulges, and on « d'un coup » it snaps (`disc`). Two giant figures,
//             alone in the top slot, the section framed under them.
//   repos     « Avant l'ébullition, très peu de vapeur : le disque ne chauffe pas. Puis l'eau bout, et un jet file vers lui.
//              Sauf qu'aujourd'hui, ce jet sort par ton *couvercle*. »
//             Cut back into the kitchen, receded (room 0.3: the glass reads on the dark), the handle side in glass (`inside`): a thin wisp in the conduit; the boil, the jet
//             that runs down to the disc (the camera follows its head); then up the conduit again to the lid, which is ajar
//             today: the jet dies, the steam leaves by the gap, tinted signal (`lost`).
// Hands over at 46.03 (tozero): the lid ajar (0.12), `lost` 1, the solid kettle. acte3.js cuts.
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED } from "./world.js";

export default function acte2b({ D }) {
  const { tl, st, cut, path, punch, jolt, chip } = D;
  const t = D.times({
    principe: "principe", claque: "principe:claque", bilame: "principe:bilame", deux: "deux", gonflent: "principe:gonflent", chaleur: "principe:chaleur",
    cent: "cent", flip: "flip", repos: "repos", chauffe: "repos:chauffe", bout: "repos:bout", jet: "jet",
    sauf: "repos:sauf", sort: "sort", couvercle: "repos:couvercle", tozero: "tozero",
  });
  const start = t.principe - 0.11; // 29.85: acte2's last frame, held

  /* ── principe: the disc becomes its section ── */
  // the state acte2 leaves (VIEW.heart, the exploded kettle, the disc lit), said in full: the seam does not show
  cut(start, SET.SCENE, VIEW.heart, {
    ...BENCHED, explode: 1, inside: 1, litDisc: 1, jet: 1, water: 0.45, lid: 0, rocker: 0, hot: 0, disc: 0, warm: 0, trip: 0, current: 0,
  });
  const SEC = { tx: 18, ty: 13.5, tz: 2, fov: 32, dof: 0, drift: 0.3 };
  // (retouche 09/12) the pull-back from the heart (az 38, d 13) to the section (az −30, d 72) in 1.1 s turned 15.6 °/s
  // at the seam (heurté 30.0): the heart holds while the section starts out of the disc, a cut a few frames before
  // « claque » to the section growing into its place, then the same slow orbit
  const secCut = t.claque - 0.12;
  const SEC0 = { ...SEC, side: 0, roll: 0, d: 74, az: -32, el: 8, shift: 40 };
  path([[start + 0.05, VIEW.heart], [secCut, { d: VIEW.heart.d * 0.97 }]], { from: "rest", to: "go" });
  cut(secCut, SET.SCENE, SEC0, {});
  path([
    [secCut, SEC0],
    [t.principe + 1.05, { d: 72, az: -30, el: 8, shift: 40 }], // the section has grown
    [t.deux, { d: 72, az: -22, el: 6, shift: -10 }], // under the first figure
    [t.chaleur, { d: 70, az: -14, el: 5, shift: -20 }],
    [t.flip, { d: 68, az: -6, el: 4, shift: -20 }], // its profile: the dome reads as it flips
    [t.repos - 0.12, { d: 67, az: -3, el: 4, shift: -20 }],
  ]);
  st(t.principe - 0.05, 1.05, { section: 1 }, "power2.inOut");
  st(t.principe, 0.6, { litDisc: 0 }, "sine.inOut");
  punch(t.bilame, 0.06);
  st(t.gonflent, t.chaleur + 0.3 - t.gonflent, { warm: 0.85 }, "sine.inOut"); // the top layer lengthens, the dome bulges
  st(t.cent - 0.3, t.flip - 0.3 - (t.cent - 0.3), { warm: 1 }, "sine.in");
  st(t.flip - 0.12, 0.06, { disc: 1 }, "none"); // « d'un coup »: the snap, the rod pushed out under its guide
  jolt(t.flip - 0.12, 0.3, 0.4);

  keyFigure(tl, { at: t.deux - 0.15, hideAt: t.cent - 0.75, value: 2, count: 0, unit: "métaux", kicker: "Collés", tone: "ink" });
  keyFigure(tl, { at: t.cent - 0.15, hideAt: t.repos - 0.15, value: 100, from: 20, count: 0.5, prefix: "< ", unit: "degrés", kicker: "Il se retourne", tone: "veille" });

  /* ── repos: back in the kitchen, the handle side in glass ── */
  const cutRepos = t.repos - 0.12;
  cut(cutRepos, SET.SCENE, VIEW.conduit, {
    ...STAGED, room: 0.3, sun: 0.4, mood: 0, you: 0, leave: 0, section: 0, explode: 0, disc: 0, warm: 0.3, trip: 0, current: 0, hot: 0, drop: 0,
    lid: 0, rocker: 1, inside: 1, see: 0.5, water: 1, boil: 0.3, steam: 0.15, lost: 0, jet: 0.15,
  });
  // the handle side from the front three-quarter: the cuve in glass on the left, the handle's column and its conduit on the right
  // (retouche 09/12) d 54 on ty 13.5: the handle's glass outline ruled the frame, the controller small at the bottom (39.5).
  // Lower and closer: the controller and its cold disc are the subject, the conduit comes down into them, the cuve beside
  const REP = { tx: 10.6, ty: 8, tz: 0, d: 36, az: 12, el: 9, fov: 34, shift: 40, side: 0, roll: 0, drift: 0.3, dof: 0 };
  path([
    [cutRepos + 0.02, REP],
    [t.chauffe, { az: 18, el: 10, d: 35 }], // a slow turn round the handle: the wisp, the cold disc
    [t.bout, { az: 24, el: 11, d: 35, ty: 8.5 }],
    [t.jet + 0.75, { tx: 10.5, ty: 6.5, az: 32, el: 14, d: 32, shift: 60 }], // down the conduit with the jet's head, to the disc
    [t.sauf - 0.12, { tx: 10.4, ty: 5.8, az: 36, el: 15, d: 28 }],
  ]);
  // « Sauf qu'aujourd'hui »: a cut to the present — the lid ajar, little water left; on « sort » the steam leaves by the gap, lost
  const cutNow = t.sauf - 0.12;
  cut(cutNow, SET.SCENE, { ...VIEW.lid, d: 82, az: -30, el: 9, shift: -40 }, {
    ...STAGED, mood: 1, you: 0, leave: 0, disc: 0, warm: 0, trip: 0, current: 0, hot: 0, drop: 0, rocker: 1,
    lid: 0.12, inside: 0, see: 0, water: 0.2, boil: 1, steam: 0.8, lost: 0, jet: 0,
  });
  path([
    [cutNow + 0.02, { ...VIEW.lid, d: 82, az: -30, el: 9, shift: -40 }],
    [t.couvercle, { d: 72, az: -38, el: 11, shift: -20 }],
    [t.tozero, { d: 70, az: -41, el: 11, shift: -20 }],
  ]);
  tl.set("#hud-shade", { scaleY: 1.32, transformOrigin: "50% 0%" }, cutRepos); // the sunlit splashback behind the header's nav
  tl.set("#hud-shade", { scaleY: 1 }, t.tozero);
  chip("chip-froid", null, 96, 470, t.repos + 1.1, t.chauffe + 0.5);
  st(t.bout - 0.1, 0.7, { boil: 1, steam: 0.7 }, "sine.inOut");
  st(t.jet - 0.25, 1.0, { jet: 1 }, "sine.inOut"); // the head runs down to the disc
  st(t.jet + 0.5, 0.6, { warm: 0.9 }, "sine.inOut");
  chip("chip-jet", null, 96, 470, t.jet + 0.15, t.sauf - 0.32);
  st(t.sort - 0.1, 0.5, { lost: 1, steam: 0.9 }, "sine.inOut");
  chip("chip-perdu", null, 620, 470, t.sort + 0.1, t.tozero - 0.15);
  punch(t.couvercle, 0.06);
}
