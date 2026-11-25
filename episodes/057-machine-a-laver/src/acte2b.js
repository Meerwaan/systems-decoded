// 02 · AUTOPSIE — `toprincipe` (« Pourquoi du béton ? ») → `tozero` (« 1400 tours »).
//
// THE PRINCIPLE, on the bench, on the piece itself (one camera, D.path, from the cut to the next cut):
//   « Pourquoi du béton ? »                     the unit alone, its tub turned to glass: the drum inside, the laundry
//                                               fallen in ONE red ball at the bottom (the drum is still), the concrete lit;
//   « À 23 tours par seconde, »                 the drum spins up — the header climbs to 1 400 tr/min, the steel smears —
//                                               and the ball starts round the wall (a stroboscope: ≤ 0.35 turn a second);
//   « un kilo de linge mal placé tire comme 500 kilos. »
//                                               the ball is named; on « tire » its arrow shoots out along the radius; the
//                                               camera opens to the left and, on « 500 », the cast-iron weight lands at
//                                               the arrow's tip (the header reads 500 kg). Punch « 500 »;
//   « Plus la cuve est lourde… moins ce coup la bouge. »
//                                               the camera runs right to the twin tub WITHOUT concrete, beside ours; on
//                                               « coup » the same blow on both: the twin thrown, ours barely. Punch « bouge »;
//                                               the drum spins down before the cut (the header never jumps on a cut).
// AT REST, in the kitchen (one slow orbit round the machine, D.path):
//   « Ta cuve n'est pas fixée : »               the machine as it should be — no bolts —, the tub swinging gently in its glass;
//   « elle pend à des ressorts, freinée par des amortisseurs. »
//                                               the springs and dampers light up, each named on its word; on « freinée »
//                                               the swing dies into them (soak: veille heads die in the legs);
//   « Elle peut bouger. »                       the swing comes back, full.
// CUT behind the machine, close on the back panel: three transport bolts, pulled out, at their holes — the tub swinging.
//   « Mais ce soir… elle ne peut plus. »        on « plus » the bolts slam home, the swing stops dead, the room turns signal.
// Labels: this act's own ids (suffix -c), made at load while index.html lacks them (docs/journal/057-acte2b.md).
import { SET, VIEW, BENCHED, STAGED } from "./world.js";

// [id, kicker, name, colour]: the same words as index.html's chip-23, chip-1kg…, ids of this act only
const EXTRA = [
  ["chip-beton-c", "Contrepoids", "Béton", "var(--veille)"],
  ["chip-23-c", "Vingt-trois tours", "Par seconde", "var(--ink)"],
  ["chip-1kg-c", "Mal placé", "Un kilo de linge", null],
  ["chip-500-c", "Il tire comme", "Cinq cents kilos", null],
  ["chip-sans-c", "", "Sans béton", null],
  ["chip-avec-c", "", "Avec béton", "var(--veille)"],
  ["chip-cuve-c", "Pas fixée", "Cuve", "var(--ink)"],
  ["chip-ressorts-c", "", "Ressorts", "var(--veille)"],
  ["chip-amortisseurs-c", "", "Amortisseurs", "var(--veille)"],
  ["chip-libre-c", "Ta cuve", "Peut bouger", "var(--veille)"],
  ["chip-bloquee-c", "Ce soir", "Bloquée", null],
];
function ensureChips() {
  if (typeof document === "undefined") return;
  const ref = document.getElementById("chip-23") ?? document.querySelector(".chip--live");
  if (!ref) return;
  let after = ref;
  for (const [id, kicker, name, colour] of EXTRA) {
    if (document.getElementById(id)) continue;
    const el = document.createElement("div");
    el.id = id;
    el.className = "chip chip--live";
    if (colour) el.style.color = colour;
    el.innerHTML = kicker ? `<span>${kicker}</span><b>${name}</b>` : `<b>${name}</b>`;
    after.parentNode.insertBefore(el, after.nextSibling);
    after = el;
  }
}

/* ── the camera on the bench (bench coordinates) ── */
// the tub of glass and its two blocks, left of centre: the right column carries the labels
const FACE = { tx: 0, ty: 29, tz: 0, d: 360, az: -14, el: 7, fov: 30, shift: 110, side: 140, roll: 0, drift: 0.3, dof: 0 };
// « 500 »: opened to the left — the weight (x −66) on the left, the tub on the right, the arrow between them
const WEIGHT = { tx: -17, ty: 24, tz: 8, d: 600, az: 16, el: 8, shift: 230, side: 0 }; // the tub above the buttons
// « Plus la cuve est lourde… »: the two tubs side by side (the twin at x 80), ≈ 80 % of the width
const COMPARE = { tx: 46, ty: 28, tz: 0, d: 600, az: -14, el: 10, shift: 200, side: 0 };

/* ── the camera in the kitchen (plan.js coordinates; the machine has walked WALK cm toward +z) ── */
const WALK = 10; // act 1's seam (docs/journal/057-acte1.md): the machine stands where it walked to
const REST = { ...VIEW.rest, tz: VIEW.rest.tz + WALK, dof: 0 };
const REAR = { ...VIEW.rear, tz: VIEW.rear.tz + WALK };

export default function acte2b({ D, world }) {
  const { st, chip, punch } = D;
  const A = world.hero.A;
  const t = D.times({
    toprincipe: "toprincipe", beton: "principe:béton", a: "principe:à", tours: "principe:23", seconde: "principe:seconde",
    un: "principe:un", kilo: "principe:kilo", tire: "principe:tire", cinq: "principe:500", kilos: "principe:kilos$",
    plus: "principe:plus", lourde: "principe:lourde", coup: "principe:coup", bouge: "principe:bouge",
    torepos: "torepos", cuve: "repos:cuve", fixee: "fixee", pend: "repos:pend", ressorts: "repos:ressorts",
    freinee: "repos:freinée", amort: "repos:amortisseurs", peut: "repos:peut", mais: "repos:mais", ne: "repos:ne",
    plusR: "plus", tozero: "tozero",
  });
  ensureChips();

  /* ═════════════ THE PRINCIPLE — the bench ═════════════ */
  D.cut(t.toprincipe, SET.BENCH, FACE, {
    ...BENCHED, skin: 0, clump: 1, drum: 0, pull: 0, rpm: 0, litWeights: 1, litTub: 0.2, litDrum: 0.15,
  });
  const leaveBench = t.torepos - 0.02;
  D.path([
    [t.toprincipe + 0.02, FACE],
    [t.seconde, { d: 330, az: -4, el: 8 }], // round to the right while the drum spins up: the ball climbs the LEFT wall, seen from the right
    [t.cinq, WEIGHT], //                         the weight lands in a frame that is all but still
    [t.plus + 0.34, COMPARE],
    [leaveBench, { d: COMPARE.d * 0.97, az: -11 }], // the twin, thrown, stays in the frame
  ]);

  // « Pourquoi du béton ? »
  chip("chip-beton-c", null, 690, 560, t.beton, t.a - 0.1);

  // « À 23 tours par seconde, » — the header climbs (rpm), the ball starts round the wall
  st(t.a, t.seconde - t.a, { rpm: 1400 }, "power1.in");
  st(t.a, t.cinq - t.a, { drum: -0.25 }, "sine.inOut"); // bottom → left wall (a quarter turn, always in sight): where the weight lands
  chip("chip-23-c", null, 150, 1170, t.tours, t.un - 0.1); // under the tub, above the captions: never on the tub

  // « un kilo de linge mal placé tire comme 500 kilos. »
  chip("chip-1kg-c", A.laundry, -290, -110, t.kilo, t.cinq - 0.3);
  st(t.tire - 0.04, 0.35, { pull: 1 }, "power2.out");
  st(t.seconde + 0.6, t.cinq - t.seconde - 0.6, { fx: -24, fs: 70 }, "sine.inOut"); // the light opens with the frame
  st(t.cinq - 0.27, 0.35, { weight: 1 }, "none"); // model.js: the impact is at 0.78 of the fall → on « 500 »
  punch(t.cinq, 0.06);
  st(t.kilos + 0.02, 0.3, { pull: 0 }, "power2.in"); // the arrow goes back in: it never sweeps through the header
  chip("chip-500-c", null, 96, 930, t.cinq, t.kilos + 0.08); // a fixed place under the weight: never on the slab, never cut by the pan

  // « Plus la cuve est lourde… moins ce coup la bouge. »
  st(t.kilos + 0.15, 0.5, { twin: 1 }, "sine.out");
  st(t.kilos - 0.1, 0.9, { fx: 40, fs: 100 }, "sine.inOut");
  st(t.cinq + 0.2, t.coup - 0.1 - (t.cinq + 0.2), { drum: -0.64 }, "sine.inOut"); // on round, over the top to up-right: the arrows clear of the twin, the blow away from ours
  chip("chip-sans-c", null, 640, 990, t.plus + 0.2, leaveBench - 0.14);
  chip("chip-avec-c", null, 150, 990, t.lourde, leaveBench - 0.14);
  st(t.coup - 0.06, 0.3, { pull: 0.75 }, "power2.out"); // « coup »: the pull again, on both — up and right, clear of the twin
  st(t.coup, 0.8, { shove: 1 }, "none"); // the same blow on both: its peak on « bouge »
  punch(t.bouge, 0.05, { hold: 0.12, down: 0.33 }); // let go before the cut
  st(t.bouge + 0.12, leaveBench - (t.bouge + 0.12), { rpm: 0 }, "power2.out"); // ≥ 0.4 s: the header falls, never jumps

  /* ═════════════ AT REST — the kitchen ═════════════ */
  D.cut(t.torepos, SET.SCENE, REST, {
    ...STAGED, you: 0, open: 0, walk: WALK, knock: 0, sway: 0.5, rpm: 0, drum: 0, clump: 0, bolt: 1, caps: 0,
    cab: 0.6, litWeights: 0.35, litSprings: 0, litBolts: 0, soak: 0, mood: 0,
  });
  const leaveRest = t.mais - 0.12;
  // the transport bolts lie dropped behind (bolt 1): unseen until the voice speaks of them (the rear cut puts them back)
  const boltScale = world.hero.parts.bolts.scale;
  D.tl.set(boltScale, { x: 1e-4, y: 1e-4, z: 1e-4 }, t.torepos);
  D.tl.set(boltScale, { x: 1, y: 1, z: 1 }, leaveRest);
  D.path([
    [t.torepos + 0.02, REST],
    [t.ressorts, { az: -46, el: 15, d: 450, ty: 52 }], // round to the side, up to the springs
    [t.amort, { az: -50, el: 10, d: 440, ty: 38 }], //   …and down to the dampers
    [leaveRest - 0.02, { az: -54, el: 11, d: 420, ty: 44 }],
  ]);

  // « Ta cuve n'est pas fixée : » — it swings in its glass, a gap all round
  chip("chip-cuve-c", null, 96, 470, t.cuve, t.ressorts - 0.2);
  st(t.fixee, 0.5, { sway: 0.8 }, "sine.inOut");

  // « elle pend à des ressorts, freinée par des amortisseurs. »
  st(t.ressorts - 0.1, 0.35, { litSprings: 1 }, "sine.out");
  chip("chip-ressorts-c", A.springL, -330, -40, t.ressorts, t.peut - 0.05);
  st(t.freinee, 1.0, { soak: 1 }, "none"); //               the swing dies into the legs…
  st(t.freinee, 0.9, { sway: 0.3 }, "sine.out"); //          …braked
  chip("chip-amortisseurs-c", A.damperL, -330, 50, t.amort, t.peut - 0.05);

  // « Elle peut bouger. »
  st(t.peut - 0.05, 0.45, { sway: 1.1 }, "sine.out");
  chip("chip-libre-c", null, 96, 470, t.peut, leaveRest - 0.14);

  /* ═════════════ « Mais ce soir… elle ne peut plus. » — behind it, the bolts ═════════════ */
  D.cut(leaveRest, SET.SCENE, REAR, { bolt: 0.5, litBolts: 0.7, litTub: 0.3, litSprings: 0.4, soak: 0, sway: 1 });
  D.path([
    [leaveRest + 0.02, REAR],
    [t.tozero - 0.02, { d: REAR.d * 0.88, az: REAR.az + 5, el: REAR.el + 1 }],
  ]);
  st(t.plusR - 0.06, 0.2, { bolt: 0 }, "power3.in"); //   they slam home…
  st(t.plusR + 0.1, 0.12, { sway: 0 }, "power2.out"); //  …the swing stops dead
  st(t.plusR - 0.04, 0.2, { litBolts: 1, litSprings: 0, mood: 1 }, "power2.out");
  punch(t.plusR, 0.06, { hold: 0.1, down: 0.22 }); // let go before act 3's cut
  // from the pause after « soir » (≈ 1.1 s on screen), gone exactly on act 3's cut
  chip("chip-bloquee-c", null, 96, 470, Math.max(leaveRest + 0.25, t.plusR - 0.75), t.tozero - 0.12);
}
