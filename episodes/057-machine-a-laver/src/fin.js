// FIN — `toverdict` → the end (61.93 → 88.7): chute, what the film owes and the comment, like, next file, the loop.
//   chute        CUT to the hook's own frame (the machine, from the tiles, low): « Voilà son secret : ta machine reste
//                en place… » — the same machine that walked at 0 s now stands still, its corner dented, its tracks on
//                the tiles; the tub swings alone inside. On « pas » the cabinet dims (the received idea is struck), on
//                « cuve » the tub is named, on « grâce » the tub, its springs and its concrete turn veille.
//   commentaire  CUT behind it, close on the back panel: « Et la pièce oubliée derrière ? » the three heads, red · on
//                « boulons » their long rods slide out (they are named) · on « bloquent » they slide home (that is
//                how they hold the tub for the truck). « En commentaire : … retirés… ou encore là ? » — the duel, each
//                answer on its word; on « retirés » the bolts come out and drop, the caps close the holes. The camera
//                backs away all along, so that the drop lands in the frame.
//   like         CUT to the kitchen, calm: your friend among the boxes, which open on « emménage »; the machine spins
//                in place. One slow orbit carries on under…
//   abonnement   …the next file, alone in the top slot; the kitchen sinks into the evening. Nothing of the subject.
//   boucle       CUT to the hook's frame, closer (VIEW.climax): « Et pendant le match… » — every number is FIRST's on
//                the cut, the laundry turns, and the camera settles on POSE0: the last frame is the first.
// Labels: index.html has chip-boulons and chip-caches; this act's own ids (suffix -f) are made at load while the page
// lacks them (the lines to add: docs/journal/057-fin.md).
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, FIRST, POSE0, CAB } from "./world.js";

// [id, kicker, name, colour]
const EXTRA = [
  ["chip-cuve-f", "Elle bouge", "Cuve", "var(--ink)"],
  ["chip-ami-f", "Il emménage", "Ton ami", "var(--ink)"],
];
// « Malgré sa cuve qui bouge » is 24 capitals: at the kit's 118 px it runs off the frame (1 150 px wide). The title of
// this chute, at 80 px, fits between the safe margins (≈ 780 px); the strike follows. (Lines for index.html in the journal.)
function fitTitle() {
  if (typeof document === "undefined") return;
  const css = [["retitle-main", "font-size: 80px"], ["retitle-slot", "height: 82px; margin-top: 10px"], ["retitle-strike", "top: 38px; height: 8px"]];
  for (const [id, rule] of css) {
    const el = document.getElementById(id);
    if (el) el.style.cssText += `;${rule}`;
  }
}
function ensureChips() {
  if (typeof document === "undefined") return;
  let after = document.getElementById("chip-caches") ?? document.querySelector(".chip--live");
  if (!after) return;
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

const WALK = 12; // act 3's seam: the machine stands where it walked to (its tracks, its dented corner)
const numbers = (state) => Object.fromEntries(Object.entries(state).filter(([k, v]) => typeof v === "number" && k !== "set"));

/* ── the camera (plan.js coordinates; a scene pose follows the machine only with `walk` added to tz) ── */
// chute: the hook's frame, a little further and lower in the picture — the title stands over the machine
const CHUTE = { ...POSE0, tz: POSE0.tz + (WALK - FIRST.walk), d: 410, shift: -20, dof: 0 }; // the machine y ≈ 680 … 1180
const CHUTE_END = { d: 390, az: -42, el: -1, shift: -10 };
// commentaire: close on the back panel, the rods across the picture; then back and up, the tiles behind it in frame
const REAR = { ...VIEW.rear, tx: 0, ty: 50, tz: CAB.z0 + WALK - 2, d: 205, az: -116, el: 8, shift: -60 }; // the two upper heads and their rods
const REAR_MID = { az: -124, el: 12, d: 230, shift: -70 };
// (retouche 22/11) under the duel (#duel ends at y ≈ 690): the whole tub and the three heads below it, pushed off the buttons
const REAR_DUEL = { ty: 44, d: 355, az: -141, el: 10, shift: -85, side: 95, dof: 0 };
const REAR_DUEL_END = { d: 345, az: -144 };
// « retirés » — CUT close on the two upper holes, seen almost square: the heads go, the bolts drop, the caps read (y ≈ 830)
const CAPS = { ...VIEW.rear, tx: 0, ty: 64, tz: CAB.z0 + WALK, d: 150, az: -152, el: 8, shift: 70, side: 60 };
const CAPS_END = { d: 140, az: -154 };
// like + abonnement: the kitchen, your friend among the boxes, the machine on the left; one slow orbit
// (#net and #next end at y ≈ 790–820: your head stays under them, the machine on the left, the boxes between you)
const CALM = { fov: 36, side: 0, roll: 0, drift: 0.3, dof: 0, tx: 45, ty: 40, tz: 60, d: 900, az: -58, el: 30, shift: -165 }; // #net ends at y ≈ 740
const CALM_LIKE = { az: -53, el: 31, d: 900, shift: -165 };
const CALM_AMI = { az: -55.5, el: 30.5 };
// « première machine » — CUT in on the machine, nearly on the axis: it fills the band under #net (y ≈ 770–1300)
const MACHINE = { fov: 36, side: 0, roll: 0, drift: 0.3, dof: 0, tx: 10, ty: 42, tz: 20, d: 570, az: -55, el: 24, shift: -205 };
const MACHINE_END = { d: 550, az: -53 };
const CALM_ABO = { az: -50, el: 32, d: 895, shift: -230 }; // #next ends at y ≈ 820: you, lower
const CALM_END = { az: -42, el: 35, d: 910 };
// boucle: the hook's frame, closer and lower (the machine jumps at the lens), at FIRST's walk
const LOOP = { ...VIEW.climax, tz: VIEW.climax.tz + FIRST.walk };

export default function fin({ D, world }) {
  const { tl, st, cut, chip, path, punch } = D;
  ensureChips();
  fitTitle();
  const A = world.hero.A;
  const K = world.cuisine.A;
  const t = D.times({
    toverdict: "toverdict", son: "chute:son", verdict: "verdict", cuve: "chute:cuve", mais: "chute:mais", grace: "grace",
    tocta: "tocta", derriere: "comment:derrière", boulons: "boulons", bloquent: "comment:bloquent", camion: "camion",
    commentaire: "comment:commentaire", retires: "retires", encore: "encore", commentEnd: "comment$",
    like: "like", ami: "like:ami", emmenage: "like:emménage", premiere: "like:première", likeEnd: "like$",
    abo: "abo", prochain: "abo:prochain", euro: "abo:À", aboEnd: "abo$",
    toloop: "toloop", rewind: "rewind",
  });
  const toLike = t.like - 0.16; // the cut, a few frames before « Like »

  /* ════════ 61.93 · CHUTE — « Voilà son secret : ta machine reste en place, non pas malgré sa cuve qui bouge… mais grâce à elle. » ════════ */
  cut(t.toverdict, SET.SCENE, CHUTE, {
    ...STAGED, you: 0, open: 0, walk: WALK, dent: 1, knock: 0, sway: 1, bolt: 1, caps: 0, cab: 0.7,
    // (retouche 22/11) soak 0 — at 0.3 the springs glowed veille under the tub — and the cabinet at 0.7: no green on the tub before « grâce »
    rpm: 1400, clump: 1, pull: 0, through: 0, soak: 0, litCab: 0.7, litTub: 0, litSprings: 0, litWeights: FIRST.litWeights,
    litBolts: 0, litDrum: 0, mood: 0,
  });
  path([
    [t.toverdict, CHUTE],
    [t.tocta, CHUTE_END],
  ]);
  retitle(tl, { showAt: t.son - 0.05, strikeAt: t.verdict, swapAt: t.mais - 0.22, hideAt: t.tocta - 0.42 });
  D.verdict(t.verdict);
  // « non pas… » — the cabinet steps back: what moves is inside it
  st(t.verdict, 0.5, { cab: 0.3, litCab: 0 }, "power2.inOut");
  chip("chip-cuve-f", A.tub, -250, -60, t.cuve, t.tocta - 0.16);
  // « …mais grâce à elle » — the tub, its springs, its concrete: the system
  st(t.grace, 0.4, { litTub: 1, litSprings: 1, litWeights: 1 }, "power2.out");
  punch(t.grace, 0.06, { hold: 0.18, down: 0.45 });

  /* ════════ 67.69 · COMMENTAIRE — « Et la pièce oubliée derrière ? Les boulons de transport : ils bloquent la cuve pour le camion. » ════════ */
  cut(t.tocta, SET.SCENE, REAR, {
    ...STAGED, you: 0, open: 0, walk: WALK, dent: 1, knock: 0, sway: 0, bolt: 0, caps: 0, cab: 1,
    clump: 1, pull: 0, through: 0, soak: 0, litCab: 0, litTub: 0.3, litSprings: 0, litWeights: FIRST.litWeights,
    litBolts: 0.55, mood: 0,
  });
  path([
    [t.tocta, REAR],
    [t.camion, REAR_MID],
    [t.commentaire + 0.7, REAR_DUEL],
    [t.retires - 0.12, REAR_DUEL_END],
  ]);
  st(t.derriere, 0.35, { litBolts: 1 }, "power2.out"); // « derrière » — the three red heads
  st(t.boulons - 0.04, 0.45, { bolt: 0.5 }, "power2.out"); // « boulons » — their long rods slide out
  chip("chip-boulons", A.bolts, -470, -150, t.boulons, t.commentaire - 0.15);
  st(t.bloquent - 0.04, 0.3, { bolt: 0 }, "power3.in"); // « ils bloquent la cuve » — home: the tub held for the truck
  st(t.bloquent + 0.2, 0.4, { litTub: 0.55 }, "power2.out");
  st(t.camion + 0.3, 0.6, { litTub: 0.3 }, "sine.inOut");

  /* « En commentaire : derrière ta machine, ils sont retirés… ou encore là ? » — the duel; on « retirés » the gesture */
  duelCall(tl, { from: t.commentaire - 0.12, word: t.commentaire, aAt: t.retires, bAt: t.encore, to: toLike - 0.36, toneA: "veille", toneB: "signal" });
  cut(t.retires - 0.12, null, CAPS); // (retouche 22/11) the camera alone: the state goes on
  path([
    [t.retires - 0.12, CAPS],
    [toLike, CAPS_END],
  ]);
  st(t.retires - 0.04, 0.75, { bolt: 1 }, "power1.inOut");
  st(t.retires + 0.55, 0.35, { litBolts: 0 }, "power2.out");
  st(t.retires + 0.5, 0.45, { caps: 1 }, "power2.out");
  st(t.retires + 0.7, 0.8, { sway: 0.6 }, "sine.inOut"); // freed, the tub swings
  chip("chip-caches", A.bolts, -365, -175, t.retires + 0.55, toLike - 0.3); // between the caps and the captions

  /* ════════ 77.00 · LIKE — « Like pour ton ami qui emménage, avant sa première machine. » ════════ */
  cut(toLike, SET.SCENE, CALM, {
    ...STAGED, you: 1, open: 0, walk: WALK, dent: 1, knock: 0, sway: 0.6, bolt: 1, caps: 1, cab: 1,
    clump: 0.2, pull: 0, through: 0, soak: 0.2, litCab: 0.5, litTub: 0, litSprings: 0.3, litWeights: FIRST.litWeights,
    litBolts: 0, mood: 0, night: 0.4,
  });
  st(t.like - 0.5, 1.0, { rpm: 1000 }, "sine.inOut"); // (across the cut: the header never jumps)
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => (n === 1 ? "1 personne" : `${n} personnes`) });
  chip("chip-ami-f", K.you, -470, 120, t.ami, t.premiere - 0.34); // gone before the cut
  st(t.emmenage, 1.6, { open: 1 }, "power1.inOut"); // « emménage » — the boxes open, one after the other
  path([
    [toLike, CALM],
    [t.premiere - 0.12, CALM_AMI],
  ]);
  // (retouche 22/11) « …première machine »: the machine, large; then the abonnement opens on the kitchen as before
  cut(t.premiere - 0.12, null, MACHINE);
  path([
    [t.premiere - 0.12, MACHINE],
    [t.abo - 0.16, MACHINE_END],
  ]);
  cut(t.abo - 0.16, null, { ...CALM, ...CALM_LIKE });

  /* ════════ 80.73 · ABONNEMENT — « Abonne-toi : prochain dossier, la ligne de hors-jeu sur ton écran. À l'Euro… » ════════ */
  path([
    [t.abo - 0.16, { ...CALM, ...CALM_LIKE }],
    [t.prochain - 0.2, CALM_ABO],
    [t.toloop, CALM_END],
  ]);
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.euro, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });
  st(t.abo + 0.2, 3.6, { night: 0.72 }, "sine.inOut"); // the evening goes on: the panel alone speaks
  st(t.euro, 2.2, { rpm: FIRST.rpm }, "sine.inOut"); // the header reaches the first frame's reading before the loop

  /* ════════ 86.99 · BOUCLE — « Et pendant le match… » → « Ta machine avance. » ════════ */
  // every number is the first frame's on the cut; the laundry turns into its place (drum → 0), the camera onto POSE0
  cut(t.toloop, SET.SCENE, LOOP, { ...STAGED, ...numbers(FIRST), drum: FIRST.drum - 0.45 });
  D.loop({ at: t.toloop, rewindAt: t.rewind, fromD: LOOP.d });
}
