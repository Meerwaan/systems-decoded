// 03 · RÉPONSE — from « Onze heures trente, à Loos » to « …pas un mur chez les voisins » (tozero 48.72 → toverdict 61.61).
// In cuts while the voice goes by short breaths (one shot per breath, read in half a second), then THE moment, whole,
// without a cut: the tower comes down in its footprint, the camera takes the knock, and pulls back on the neighbours.
// Mood 1 (signal) until « voisins »; every pose is complete and every state is built on STAGED: nothing is inherited.
//
//   · 48.72 the first frame's place (POSE0), the tower standing, the cable dead at our feet: « Onze heures trente, à
//     Loos » — the header's clock runs to 11:30:00 (main.js), the tower named.
//   · 50.21 high over the circle: the 200 m line closes on « bouclé », the residents outside, nobody in. « Zéro »: the
//     punch, the clock answers.
//   · 51.88 the shot-firer's table: the exploder lights on « L'exploseur »; « lance »: the head of light leaves it,
//     drops off the table and races away along the cable to the tower 200 m off; the frame tilts up with it.
//   · 53.48 in the breath: the tower's lower half, the head arrives at its foot and climbs the risers. From here ONE
//     move to the end of the act: « cèdent » the bottom row flashes; the camera rises with the firing « niveau après
//     niveau »; pulls back to the whole tower for « Plus rien ne la porte »; follows the top down, from high enough to
//     see the slabs stack over the dust skirt; the knock when the roof meets the pile; « Quelques secondes » the pile;
//     back and up on the two neighbours, standing: « voisins » they turn veille.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, STAGED, POSE0 } from "./world.js";

/* ── the poses ── */
// the first frame's place, the tower standing; the camera eases in and turns a little the other way from the hook
const FOOT_IN = { d: POSE0.d * 0.94, az: -26, el: -28 };
// high over the circle, then a slow turn (act 1 turned left, this one turns right)
const RING0 = { ...VIEW.circle, az: -2, el: 41, side: -30 };
const RING1 = { az: 5, el: 38, d: VIEW.circle.d * 0.9 };
// the shot-firer's table: the exploder low in the frame, the cable leaving it, the tower 200 m behind
const POST0 = { ...VIEW.post };
const POST1 = { d: 265, az: -9, el: 12 };
// the frame slides up with the head (a shift: no parallax on the grid at our feet), the tower comes down into it
const POST2 = { d: 300, az: -4, el: 6, shift: -40 };
// the tower's lower half, a little from above: the cable's last stretch, the foot, the bottom rows
const LOW = { tx: -200, ty: 2300, tz: 800, d: 15500, az: -15, el: 8, fov: 40, shift: 430, side: 0, roll: 0, drift: 0.2, dof: 0 };
const LOW_IN = { d: 14800, az: -13, el: 7.5 };
// up with the firing (the top mined levels)
const UP = { ty: 5600, d: 15500, az: -10, el: 4 };
// the whole tower, its base above the captions, both neighbours at the edges
const WHOLE = { tx: 0, ty: 4300, tz: 600, d: 31500, az: -8, el: 10, fov: 44, shift: 255 };
// following the top down, and rising: the slabs are seen stacking inside the ring of dust, not behind it
const DOWN = { ty: 2400, d: 23000, az: -4, el: 19, shift: 220 };
// the pile in its footprint, from above the dust skirt (at el 15 the skirt hides the stack: planche p3)
const PILE = { tx: 0, ty: 900, tz: 600, d: 17000, az: -3, el: 28, shift: 150 };
// back and up: the pile, both neighbours whole (VIEW.wide)
const WIDE = { ...VIEW.wide, shift: 120, el: 9 };

export default function acte3({ D, world }) {
  const { tl, st, cut, chip, punch, jolt, path } = D;
  const t = D.times({
    tozero: "tozero", onze: "zero", loos: "zero:Loos", tout: "zero:Tout", boucle: "zero:bouclé$", zero: "count0",
    exploseur: "zero:L'exploseur", launch: "launch", seqEnd: "zero$",
    appuis: "reponse", cedent: "reponse:cèdent", trigger: "trigger", niveau: "reponse:niveau", niveauEnd: "reponse:après",
    plus: "reponse:Plus", porte: "reponse:porte$", descend: "reponse:descend", placeEnd: "reponse:place$",
    quelques: "reponse:Quelques", secondesEnd: "reponse:secondes$", et: "reponse:Et", voisins: "reponse:voisins",
    toverdict: "toverdict",
  });
  const tw = world.tour.A;
  const si = world.site.A;
  const sy = world.system.A;
  setAct(tl, 3, t.tozero);

  /** The header's clock answers a word. */
  const beat = (at, k = 1.16) =>
    tl.fromTo("#hud-clock", { scale: 1 }, { scale: k, duration: 0.14, ease: "power2.out", yoyo: true, repeat: 1, transformOrigin: "100% 50%", immediateRender: false }, at);

  /* ═════════════ « Onze heures trente, à Loos. » ═════════════ */
  cut(t.tozero, SET.SITE, POSE0, { ...STAGED });
  path([[t.tozero, POSE0], [t.tout - 0.1, FOOT_IN]]);
  beat(t.onze + 0.04);
  chip("chip-tour", null, 96, 470, t.onze + 0.2, t.tout - 0.24); // (same place as act 1: one chip, one placement)

  /* ═════════════ « Tout est bouclé. Zéro. » ═════════════ */
  const toRing = t.tout - 0.1;
  cut(toRing, SET.SITE, RING0, { ...STAGED, perimeter: 0.62 });
  st(toRing, t.boucle - toRing, { perimeter: 1 }, "sine.out");
  path([[toRing, RING0], [t.exploseur - 0.11, RING1]]);
  chip("chip-200", null, 96, 470, t.tout + 0.12, t.exploseur - 0.26); // (same place as act 1)
  punch(t.zero, 0.06);
  beat(t.zero + 0.02, 1.22);

  /* ═════════════ « L'exploseur lance la séquence. » ═════════════ */
  const toPost = t.exploseur - 0.11;
  cut(toPost, SET.SITE, POST0, { ...STAGED, perimeter: 1 });
  st(toPost + 0.06, 0.3, { litBox: 1 }, "sine.out");
  chip("chip-boitier", sy.box, -120, -170, t.exploseur + 0.05, t.launch + 0.36);
  // « lance »: the head slides out of the exploder and drops off the table… then races away along the 200 m
  const drop = t.launch + 0.38;
  const runEnd = t.seqEnd + 0.3;
  const toLow = t.seqEnd + 0.08;
  const runCut = 0.025 + 0.975 * ((toLow - drop) / (runEnd - drop)); // where the head is at the cut
  st(t.launch + 0.02, drop - t.launch - 0.02, { run: 0.025 }, "sine.in");
  st(drop, toLow - drop, { run: runCut }, "none");
  path([[toPost, POST0], [t.launch, POST1], [toLow, POST2]]);

  /* ═════════════ « Les appuis cèdent, niveau après niveau. » ═════════════ */
  cut(toLow, SET.SITE, LOW, { ...STAGED, perimeter: 1, run: runCut });
  st(toLow, runEnd - toLow, { run: 1 }, "none"); // (the head goes on at the same pace across the cut)
  st(runEnd - 0.04, t.trigger - 0.05 - runEnd + 0.04, { climb: 1 }, "power1.inOut"); // up the risers to the top level
  st(t.trigger, 56.3 - t.trigger, { fire: 1 }, "none"); // a level flashes as `fire` passes its rank: bottom → top
  st(t.trigger, t.plus - t.trigger, { dust: 0.12 }, "sine.out");
  punch(t.cedent, 0.06);
  chip("chip-cedent", null, 96, 470, t.cedent + 0.04, t.plus - 0.3);

  /* ═════════════ « Plus rien ne la porte : elle descend sur place. Quelques secondes. » ═════════════ */
  // the base gives slowly, then the whole mass comes down straight into its footprint, faster and faster…
  const touch = t.placeEnd; // the roof meets the pile (fall 0.85: the roof storey starts to crush)
  st(t.plus, touch - t.plus, { fall: 0.85 }, "power2.in");
  // …and is crushed into the pile, slower: the knock
  st(touch, t.secondesEnd - 0.04 - touch, { fall: 1 }, "power2.out");
  jolt(touch, 0.9);
  // the dust rolls out round the base — kept under its swell (0.55) while the pile forms: above 0.3 it hides the stack
  st(t.plus, touch - t.plus, { dust: 0.3 }, "power1.in");
  st(touch, t.secondesEnd - touch, { dust: 0.45 }, "sine.out");
  st(t.secondesEnd, t.toverdict - t.secondesEnd, { dust: 0.85 }, "sine.inOut"); // it settles and thins: the neighbours, the pile
  chip("chip-surplace", tw.pile, -80, -190, touch - 0.2, t.et - 0.15);

  /* ═════════════ « Et pas un mur chez les voisins. » ═════════════ */
  st(t.voisins - 0.04, 0.5, { safe: 1 }, "sine.out");
  st(t.voisins - 0.04, 0.3, { mood: 0 }, "sine.inOut");
  punch(t.voisins, 0.06);
  chip("chip-intacts", si.right, -250, 20, t.voisins + 0.08, t.toverdict - 0.16); // (under the corner: above it, it sits on the header's brand)

  // ONE move from the tower's foot to the neighbours: up with the fire, back for the whole, down with the top, out
  path([
    [toLow, LOW],
    [t.trigger, LOW_IN],
    [t.niveauEnd + 0.3, UP],
    [t.plus + 0.5, WHOLE],
    [t.descend + 0.25, DOWN],
    [t.quelques + 0.3, PILE],
    [t.toverdict - 0.02, WIDE],
  ]);
}
