// 03 · RÉPONSE — `tozero` (48,07) → `toverdict` (61,93): 1 400 rpm, the laundry stuck on one side, the locked tub,
// the whole blow into the cabinet that hammers and walks; then the bolts out: the same blow shakes the tub, and the
// machine stays put. In cuts (four), one shot per breath — and THE RELEASE IS SEEN WHOLE: no cut between « Libère »
// and « place » (one move from the bolts dropping to the whole machine standing still).
//   48,07 cut  VIEW.drum: into the drum through the porthole — rpm 0 → 1 400 (the header climbs to 500 kg), the ball
//              stuck (« collé »)
//   50,82 cut  (retouche) wide on the tub in its cabinet: its arrow (« tire »), « Ta cuve
//              devrait bouger » (the springs, the room it should swing in), the red heads at the back flare
//              (« bloquée »: the blow starts down the rods), the signal floods the cabinet (« carrosserie »)
//   55,95 cut  VIEW.climax (the hook's frame, stronger): it hammers (« tape », the camera takes it), it walks (« avance »,
//              two notches toward the lens)
//   57,71 cut  VIEW.free (behind-left, high): the bolts come out and drop on the tiles (« Libère »), the tub swings,
//              the blow dies in the springs (« secoue »), the camera backs off on the whole machine standing still,
//              its edges turn veille and the mood with them (« place »: the system has won)
// What the picture never says: that the concrete makes it walk (`through` lights only with the bolts in; bolts out,
// `soak`); the walk stays a few centimetres (10 → 12, two notches); the bolts are not named (the comment's answer):
// « la pièce oubliée »; nobody is hurt (nobody is in the room).
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, STAGED, FIRST } from "./world.js";

/* ── the labels of this act that index.html does not hold yet (À changer ailleurs: the same lines go there) ── */
const CHIPS_D = [
  ["chip-tambour-d", "Mille quatre cents tours", "Tambour", "ink"],
  ["chip-cuve-d", "Ta cuve", "Devrait bouger", "ink"],
  ["chip-bloquee-d", "Elle est", "Bloquée", null],
  ["chip-avance-d", "Sur le carrelage", "Elle avance", null],
  ["chip-oubli-d", "La pièce oubliée", "Retirée", "veille"],
  ["chip-ressorts-d", "Elle oscille", "Ressorts", "veille"],
];
function ensureChips() {
  if (typeof document === "undefined") return;
  const ref = document.getElementById("chip-colle");
  if (!ref) return;
  for (const [id, kicker, label, tone] of CHIPS_D) {
    if (document.getElementById(id)) continue;
    const el = document.createElement("div");
    el.id = id;
    el.className = "chip chip--live";
    if (tone) el.style.color = `var(--${tone})`;
    el.innerHTML = `<span>${kicker}</span><b>${label}</b>`;
    ref.parentNode.insertBefore(el, ref);
  }
}

/* ── the walk (cm): act 1 handed the machine over at 10; two notches on « avance » ── */
const W0 = 10;
const W1 = W0 + 1;
const W2 = W1 + 1; // 12 at the hand-over
/** A pose of VIEW set on the machine at walk 0 (model.js's convention): its aim moved by the walk. */
const at = (pose, w) => ({ ...pose, tz: pose.tz + w });

/* ── the poses ── */
// « 1400 tours. »: into the drum through the porthole (VIEW.drum, seen by model.js)
const DRUM = at(VIEW.drum, W0);
// « Il tire. Ta cuve devrait bouger. »: cut wide on the tub in its cabinet, three quarters (VIEW.inside's family).
// Retouche: the arrow's tip runs 62 cm from the drum's centre and sweeps right (51,3) → up (53,4) → left (55,7):
// at d 465 with the picture slid left then right (`side` 60 → −20), it stays at x 70 → 880, y ≥ 445 (worked out)
const PULL = { tx: 0, ty: 47, tz: W0, d: 470, az: -26, el: 9, fov: 30, shift: 20, side: 60, dof: 0 };
// « Elle tape. Elle avance. »: the hook's frame, stronger (VIEW.climax, seen with the walk on tz)
const CLIMAX = { ...at(VIEW.climax, W0), d: 236, side: -110 };
// « Libère la cuve »: behind-left, high, nearer the back panel: the three bolts come out and drop on the tiles
// (VIEW.rear's family: the rods seen across, not end-on). Retouche: aimed lower and looking down (el 18), so that
// the heads (y ≈ 500 → 960) AND the tiles they land on (y ≈ 1110 → 1225, above the captions) are in the picture
const FREE0 = { ...VIEW.free, tx: 0, ty: 34, tz: -20 + W2, d: 300, az: -132, el: 18, fov: 34, shift: 125, side: 40 };

export default function acte3({ D, world }) {
  const { tl, st, cut, path, chip, punch, jolt } = D;
  const A = world.hero.A;
  ensureChips();

  const t = D.times({
    tozero: "tozero", zero: "zero", tours: "zero:tours", colle: "zero:collé", tire: "zero:tire",
    cuve: "zero:cuve", bouger: "zero:bouger", elle: "zero:elle", bloquee: "bloquee",
    tout: "reponse", carrosserie: "carrosserie", tape: "tape2", avance: "avance2",
    trigger: "trigger", libere: "reponse:libère", cuve2: "reponse:cuve", meme: "reponse:même", secoue: "secoue",
    et: "reponse:et", place: "reponse:place", toverdict: "toverdict",
  });
  const tClimax = t.carrosserie + 0.67; // the breath after « carrosserie », three frames before « Elle tape »
  const tEnd = t.toverdict;

  /* ════════ 48,07 · into the drum ════════ */
  cut(t.tozero, SET.SCENE, DRUM, {
    ...STAGED, you: 0, open: 0, walk: W0, knock: 0.6, sway: 0, bolt: 0, caps: 0, dent: 1, skin: 0.4, cab: 0.5,
    rpm: 0, drum: 0.055, clump: 0.2, pull: 0, litBolts: 0.6, litWeights: FIRST.litWeights, litSprings: 0, litTub: 0, mood: 1,
  });
  setAct(tl, 3, t.zero);
  // the laundry turns in a stroboscope (≈ 0.09 turn per second, the whole act): the subject moves on every frame
  // (0.055 at the cut: as « tire » ends the ball sits up-right at ≈ 45° — its arrow whole, under the header —, it is
  // straight up only once the camera is back at d 440, and points left on the cut to the climax)
  st(t.tozero, tEnd - t.tozero, { drum: 1.255 }, "none");

  // « 1400 tours. » — the header climbs with it (0 → 1 400 rpm, 0 → 500 kg: never a jump on the cut). Retouche
  // (qa 48,3 s): it leaves from the cut, fast first — under SPIN.smear the holed barrel turns and its holes flicker
  // in the close-up; past 200 rpm in two frames, the barrel is smooth
  st(t.tozero, 0.9, { rpm: 1400 }, "power2.out");
  chip("chip-tambour-d", A.drum, -120, -150, t.tours, t.colle - 0.14);

  // « Ton linge s'est collé d'un côté. » — the spread laundry gathers into one red ball
  st(t.colle, 0.4, { clump: 1 }, "power2.out");
  chip("chip-colle", A.laundry, -420, -60, t.colle, t.cuve - 0.16);

  // « Il tire. » — its arrow shoots out along the radius
  st(t.tire, 0.3, { pull: 1 }, "power3.out");
  punch(t.tire, 0.06);

  // « Ta cuve devrait bouger. » — backed off: the tub in its cabinet, the springs that should let it swing
  st(t.tire + 0.2, 1.1, { skin: 1, cab: 0.75 }, "sine.inOut");
  st(t.cuve, 0.3, { litTub: 0.3 }, "power2.out");
  chip("chip-cuve-d", A.tub, -180, -150, t.cuve, t.elle - 0.14);
  st(t.bouger, 0.4, { litSprings: 0.3 }, "power2.out");

  // « Elle est bloquée. » — the red heads at the back flare, the blow starts down their rods
  st(t.elle, 0.25, { litBolts: 1, litTub: 0 }, "power2.out");
  st(t.bloquee, 0.5, { through: 0.4 }, "power2.out");
  chip("chip-bloquee-d", A.bolts, -330, -210, t.elle, t.tout + 0.1);
  punch(t.bloquee, 0.06);

  // « Tout le coup passe dans la carrosserie. » — the signal runs into the panels, the feet; the cabinet hammers harder
  st(t.tout, 0.9, { through: 0.6, knock: 0.8 }, "sine.inOut");
  st(t.carrosserie, 0.45, { through: 1, cab: 0.9 }, "power2.out");
  chip("chip-carrosserie", A.cab, -220, -120, t.carrosserie, tClimax - 0.15);
  punch(t.carrosserie, 0.06, { hold: 0.15, down: 0.4 });

  // the camera. Retouche (qa 50,6 s, the worst of the film: d 141 → 330 in 1,2 s): no more pull-back out of the
  // drum — the close-up pushes in slowly while the ball forms, then a CUT three frames before « Il » (50,92) to the
  // tub in its cabinet, wide enough for the arrow; that shot drifts slowly and enters the climax cut moving
  const tPull = t.tire - 0.3;
  path([
    [t.tozero, DRUM],
    [t.colle, { d: 141, az: -9, el: 5 }],
    [tPull, { d: 136, az: -8, el: 5 }],
  ]);
  cut(tPull, null, PULL);
  path([
    [tPull, PULL],
    [t.bouger + 0.2, { d: 465, az: -34, el: 12, shift: 10, side: 30 }],
    [t.tout, { d: 450, az: -30, el: 11, side: 0 }],
    [tClimax, { d: 440, az: -26, el: 10, side: -20 }],
  ]);

  /* ════════ 55,95 · « Elle tape. Elle avance. » ════════ */
  cut(tClimax, SET.SCENE, CLIMAX, {
    ...STAGED, you: 0, open: 0, walk: W0, knock: 1, sway: 0, bolt: 0, caps: 0, dent: 1, skin: 1, cab: 1,
    rpm: 1400, clump: 1, pull: 1, through: 1, soak: 0, litBolts: 1, litWeights: FIRST.litWeights, litSprings: 0,
    litTub: 0, mood: 1,
  });
  jolt(t.tape, 0.7, 0.4);
  st(t.avance, 0.3, { walk: W1 }, "power2.out");
  st(t.avance + 0.36, 0.3, { walk: W2 }, "power2.out");
  chip("chip-avance-d", A.foot, -470, -200, t.avance, t.trigger - 0.16);
  path([
    [tClimax, CLIMAX],
    [t.trigger, { d: 214, az: -27, el: -8 }],
  ]);

  /* ════════ 57,71 · the release, seen whole ════════ */
  cut(t.trigger, SET.SCENE, FREE0, {
    ...STAGED, you: 0, open: 0, walk: W2, knock: 1, sway: 0, bolt: 0, caps: 0, dent: 1, skin: 1, cab: 1,
    rpm: 1400, clump: 1, pull: 0, through: 1, soak: 0, litBolts: 1, litWeights: FIRST.litWeights, litSprings: 0,
    litTub: 0.1, litCab: 0, mood: 1,
  });
  // « Libère la cuve : » — the three bolts come out and drop on the tiles behind it
  // Retouche (relecture 58,0–58,5: the fall was 5 frames, off the picture): out of the panel in 0,45 s, then the
  // fall in 0,5 s, linear — each bolt drops in a third of a second, y as the square of time (it accelerates); they
  // land 58,55 → 58,71, lit until they are down. The hammering dies with them (the bolts ride on the cabinet)
  st(t.libere, 0.45, { bolt: 0.754 }, "none");
  st(t.libere + 0.45, 0.5, { bolt: 1 }, "none");
  st(t.libere, 0.8, { knock: 0.3 }, "sine.inOut");
  st(t.libere + 0.95, 0.4, { litBolts: 0 }, "power2.out");
  chip("chip-oubli-d", A.bolts, -366, 33, t.libere, t.cuve2 - 0.04); // between the upper heads and the lower one
  chip("chip-liberee", A.tub, -250, -200, t.cuve2 + 0.1, t.secoue - 0.14);

  // « le même coup la secoue… » — the tub swings on its springs, the blow dies in them; the cabinet stops hammering
  st(t.meme - 0.17, 0.5, { sway: 1, knock: 0, through: 0 }, "sine.inOut");
  st(t.meme - 0.17, 0.6, { soak: 1 }, "power2.out");
  st(t.meme + 0.16, 0.3, { pull: 1 }, "power3.out"); // « le même coup »: the same arrow, back (it left with the cut: the bolts are the subject)
  st(t.secoue, 0.4, { litSprings: 0.6, litTub: 0.4 }, "power2.out"); // the freed tub, alive
  chip("chip-ressorts-d", A.springR, 30, -50, t.secoue, t.et + 0.4);

  // « …et ta machine reste en place. » — it stands still: its edges turn veille, and the mood (the system has won)
  st(t.et, 1.2, { soak: 0.3 }, "sine.inOut");
  st(t.place, 0.4, { litCab: 1, mood: 0 }, "power2.inOut");
  chip("chip-place", A.cab, -420, -130, t.place, tEnd - 0.16);
  punch(t.place, 0.06, { hold: 0.15, down: 0.4 });

  // Retouche (qa 57,9 s): the shot opens still and holds while the bolts drop, then backs off at an even pace to the
  // same last pose as before (the hand-over to fin.js is unchanged)
  path([
    [t.trigger, FREE0],
    [t.cuve2 + 0.4, { d: 312, az: -131 }],
    [t.secoue, { ty: 38, tz: -12 + W2, d: 360, az: -127, el: 18, fov: 33, shift: 100 }],
    [tEnd, { tx: 0, ty: 44, tz: -6 + W2, d: 560, az: -116, el: 18, fov: 30, shift: 60, side: 0 }],
  ], { from: "stop" });
}
