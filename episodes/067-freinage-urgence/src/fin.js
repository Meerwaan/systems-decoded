// La chute, ce que le film doit encore, les appels à l'action — et le prochain dossier en tout dernier.
// FIN — from « Voilà son secret » to « En bas, sous la pluie… » (toverdict → the end). docs/067-actes.md › fin.js.
//
//   A  « Voilà son secret : elle ne sait pas que c'est un enfant. » THE CAMERA'S EYE (flat grey, `seen`): the child is a
//      silhouette in a veille frame, « PIÉTON » above it — no face, no age. The title « Elle voit » struck on « pas ».
//   B  « Elle calcule qu'il ne te reste plus assez de temps. » the street from above, the instant of the decision (your
//      car at 18.5 m): the distance left is drawn, the stopping band unrolls on « calcule » and turns signal on « temps ».
//   C  « Alors, quelqu'un… ou un sac ? … apprises : piéton. » the eye again: the child and the bag side by side; the
//      bag gets its grey frame on « sac », the learned shapes rise on « apprises », the child his frame on « piéton ».
//   D  « En commentaire : … activée, ou coupée ? » + « Like : … » the dashboard through the glass car, from the passenger's
//      eyes, then cut on « activée » onto the switch: the menu lights on « menu », the duel « Activée / Coupée » (never answered); on « coupe » the switch goes off, on
//      « démarrage » the screen reboots and the switch is back on (it re-arms at every start).
//   E  « Abonne-toi : prochain dossier… » the street from the sky, toward the sun, rising; nothing of the subject is
//      said or shown again — far down the street a car drives in at 50 (the loop's set-up), the child waits in the gap.
//   F  « En bas, sous la pluie… » NO CUT: the camera comes down from the sky onto POSE0 while the scene runs into the
//      first frame — your car brakes from 50 (its speed lands on the one acte1 starts with), the child runs out of the
//      gap, the ball rolls, the light turns signal. The last frame IS the first (state FIRST, camera POSE0).
// On screen the label says « PIÉTON », never « ENFANT ».
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { HOME, FIRST, POSE0, STAGED, aim, onCar } from "./world.js";
import { EYE } from "./plan.js";

const P = { fov: 34, side: 0, roll: 0, drift: 0, dof: 0 };
const D_EYE = 13; // the eye's chute shot: the child ≈ 15 m away, low in the frame (« PIÉTON » under the title)
const D_EYE_C = 10; // the comment's: closer, the child and the bag side by side

/* ── the poses ── */
// A · the camera's eye, on the child (x −70, where the climax left him), framed low: « PIÉTON » hangs under the title
const EYE_A0 = aim([-70, 57, 0], onCar(EYE.pos, D_EYE), { ...P, fov: 26, shift: -40 });
const EYE_A1 = aim([-70, 57, 0], onCar(EYE.pos, D_EYE - 0.7), { ...P, fov: 26, shift: -40 });
// B · behind and above your car at the decision: your car big at the bottom, the band runs away to the child, who
//     stands under the title (planche p2, « B1 »)
const TOP_B0 = aim([0, 0, 900], [-250, 1000, 3600], { ...P, fov: 38, shift: -110 });
const TOP_B1 = { ...TOP_B0, az: TOP_B0.az + 5, d: Math.round(TOP_B0.d * 0.95) };
// C · the eye between the child and the bag (BAG at x 120, z −95)
// retouche 07/12: aimed further right and wider (x 27 → 42, fov 33 → 31 became 36 → 34): the bag stood at x ≈ 890–940,
// under TikTok's buttons (planche retouche/f2 « C »: bag ≈ 720–860, the child and « PIÉTON » ≈ 190–400)
const EYE_C0 = aim([42, 55, -45], onCar(EYE.pos, D_EYE_C), { ...P, fov: 36, shift: -30 });
const EYE_C1 = aim([42, 55, -45], onCar(EYE.pos, D_EYE_C - 0.6), { ...P, fov: 34, shift: -30 });
// D · the dashboard from the passenger's side, above the screen (VIEW.dash stands in the driver's head: a white blur,
//     planche p1): the menu under the duel and the like panels, a slow orbit through both
// retouche 07/12: no lens blur and the picture pushed up 240 px: the sunlit top of the dashboard (a bright blurred band
// between the panels and the screen, 73–82 s) now sits sharp, up under the panels (planche retouche/f2 « D3 »)
// retouche 2 (07/12): that pose looked down on the dashboard's top — a black slab across the frame (73.5), the menu
// under the panels, one 8.4 s shot. Now TWO shots: D0 from the passenger's eyes (the screen big, centre-left, under
// the duel, the windscreen and the street behind), cut on « activée » (77.1) into D2, the switch close and nearly
// face-on under the like (planche .cache/planches/067/retouche2/p3 « K »).
const DASH0 = aim(onCar([4, 103, -84], 3), onCar([44, 122, 6], 3), { ...P, fov: 38, shift: -10 });
const DASH1 = aim(onCar([4, 103, -84], 3), onCar([40, 119, -2], 3), { ...P, fov: 38, shift: -10 });
const SWITCH0 = aim(onCar([5, 103, -84], 3), onCar([14, 113, -26], 3), { ...P, fov: 34, shift: -60 });
const SWITCH1 = aim(onCar([5, 103, -84], 3), onCar([13, 112, -31], 3), { ...P, fov: 34, shift: -60 });
// E · the sky above the street: it tilts up toward the sun as the next file comes, and the loop leaves from there
// retouche 3 (07/12): VIEW.sky looked down on the wet road (82–86 s: brown, puddle stains, nothing in it). Now above
// your lane, lower, along the street toward the low sun: the lane runs to the light between the parked cars and the
// trees, the loop's car far down it (planche retouche3/p4 « S0 », « S1a », recentred on the lane)
// az of aim() lands on −179° here; POSE0 is +175°: unwrapped, the way down turns 6°, not 354° through the façades (qa 88,07 s)
const unwrap = (p) => (p.az < 0 ? { ...p, az: p.az + 360 } : p);
const SKY_E0 = unwrap(aim([-100, 150, 2600], [-160, 1300, -1100], { ...P, fov: 38, shift: 60 }));
const SKY_E1 = unwrap(aim([-100, 120, 2600], [-160, 1100, -900], { ...P, fov: 38, shift: 60 })); // el ≈ 16°: the bright haze of the street's end stays above the HUD (at 9° it sat behind its act labels: contrast, 84.6 s)

export default function fin({ D, world }) {
  const { tl, st, now, shot, cut, chip, punch } = D;
  const t = D.times({
    choc: "choc", toverdict: "toverdict", chute: "chute", pas: "verdict", elle: "chute:Elle#2", calcule: "chute:calcule",
    reste: "chute:reste", temps: "chute:temps", tocta: "tocta", sac: "comment:sac", apprises: "comment:apprises",
    pieton: "comment:piéton", en: "comment:En", commentaire: "comment:commentaire", menu: "comment:menu",
    activee: "comment:activée", coupee: "comment:coupée",
    like: "like", coupe: "like:coupe", demarrage: "like:démarrage", likeEnd: "like$",
    abo: "abo", prochain: "abo:prochain", tuyau: "abo:tuyau", aboEnd: "abo$", toloop: "toloop",
  });
  const span = (a, b) => Math.max(0.05, b - a);
  const cA = t.toverdict, cB = t.elle - 0.12, cC = t.tocta, cD = t.en - 0.12, cE = t.abo - 0.1, cF = t.toloop;
  const END = D.tEnd; // the state and the camera are the first frame's from here

  /* ── A · « Voilà son secret : elle ne sait pas que c'est un enfant. » ── */
  const EYE_STATE = {
    ...STAGED, seen: 1, drive: D_EYE, kmh: 0, ttc: 1.3, dive: 0, lamps: 0, clamp: 0, spray: 0, headlamps: 1,
    kid: 1, kidX: -70, kidZ: 0, kidYaw: 70, kidStep: 0, ball: 0, bag: 0, radar: 1, eye: 1, mood: 0,
  };
  cut(cA, null, EYE_A0, { ...EYE_STATE, box: 1, fx: -70, fy: 60, fz: 0, fs: 1600 });
  shot(cA, span(cA, cB), EYE_A1, "sine.inOut");
  chip("chip-pieton", world.sys.A.box, 0, -104, cA, cB - 0.14); // same anchor as acte3 (the last placement wins)
  retitle(tl, { showAt: t.chute + 0.4, strikeAt: t.pas, swapAt: t.calcule - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.pas);
  punch(t.pas, 0.05, { hold: 0.2, down: 0.45 });

  /* ── B · « Elle calcule qu'il ne te reste plus assez de temps. » ── */
  cut(cB, null, TOP_B0, {
    ...STAGED, drive: 18.5, kmh: 0, ttc: 1.3, dive: 0, lamps: 0, clamp: 0, spray: 0, headlamps: 1,
    kid: 1, kidX: 130, kidZ: 0, kidYaw: 0, kidStep: 0, ball: 0, box: 1, dist: 1, band: 0, tooShort: 0, mood: 0,
    fx: 0, fy: 0, fz: 1100, fs: 2800,
  });
  shot(cB, span(cB, cC), TOP_B1, "sine.inOut");
  st(t.calcule - 0.05, span(t.calcule, t.reste), { band: 1 }, "power1.inOut");
  st(t.temps - 0.04, 0.16, { tooShort: 1 }, "power2.out");

  /* ── C · « Alors, quelqu'un… ou un sac ? Sa caméra compare cette forme à celles qu'elle a apprises : piéton. » ── */
  cut(cC, null, EYE_C0, { ...EYE_STATE, drive: D_EYE_C, bag: 1, box: 0, boxBag: 0, learned: 0, fx: 30, fy: 60, fz: -50, fs: 1600 });
  shot(cC, span(cC, cD), EYE_C1, "sine.inOut");
  st(t.sac - 0.06, 0.2, { boxBag: 1 }, "power2.out");
  st(t.apprises - 0.1, 0.45, { learned: 1 }, "power2.out");
  st(t.pieton - 0.1, 0.2, { box: 1 }, "power2.out");
  chip("chip-pieton", world.sys.A.box, 0, -104, t.pieton - 0.05, cD - 0.14);

  /* ── D · « En commentaire : … activée, ou coupée ? » — « Like : pour ton ami qui la coupe à chaque démarrage. » ── */
  cut(cD, null, DASH0, {
    ...HOME, xray: 1, screen: 0.35, toggle: 1, warn: 0, ttc: 1.3, kid: 1, kidX: -70, kidZ: 0, kidYaw: 70, kidStep: 0,
    fx: -20, fy: 100, fz: 450, fs: 700,
  });
  const cD2 = t.activee - 0.12; // the switch, a few frames before « activée »
  shot(cD, span(cD, cD2), DASH1, "sine.inOut");
  cut(cD2, null, SWITCH0);
  shot(cD2, span(cD2, cE), SWITCH1, "sine.inOut");
  st(t.menu - 0.1, 0.3, { screen: 1 }, "power2.out");
  duelCall(tl, { from: t.commentaire - 0.05, aAt: t.activee - 0.05, bAt: t.coupee - 0.05, to: t.like - 0.4, toneA: "veille", toneB: "signal" });
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} personnes` });
  // « qui la coupe » : the switch goes off, the alert lamp lights · « à chaque démarrage » : the screen reboots, back on
  st(t.coupe - 0.05, 0.15, { toggle: 0, warn: 1, radar: 0, eye: 0 }, "power2.out");
  st(t.demarrage - 0.02, 0.1, { screen: 0 }, "power2.in");
  st(t.demarrage + 0.2, 0.3, { screen: 1, toggle: 1, warn: 0, radar: 1, eye: 1 }, "power2.out");

  /* ── E · « Abonne-toi : prochain dossier… » — the sky; far down the street the loop's car drives in at 50 ── */
  const T = END - cF; // the way down
  const v0 = 50 / 3.6; // m/s, the speed it drives in at
  const vEnd = (2 * 3) / (t.choc + 0.3); // m/s, the speed acte1 leaves the first frame with (drive 6 → 3, power2.out)
  const run = ((v0 + vEnd) / 2) * T; // metres braked on the way down
  const dLoop = FIRST.drive + run; // where the braking starts (at toloop)
  const brake = (u) => (v0 * T * u - 0.5 * ((v0 - vEnd) / T) * T * T * u * u) / run; // constant deceleration v0 → vEnd
  cut(cE, null, SKY_E0, {
    ...FIRST, drive: dLoop + v0 * (cF - cE), kmh: 0, ttc: 1.3, dive: 0, lamps: 0, clamp: 0, spray: 0.35,
    kidX: 234, kidYaw: 0, kidStep: 0, ballX: 140, mood: 0,
  });
  shot(cE, span(cE, cF), SKY_E1, "sine.inOut");
  st(cE, span(cE, cF), { drive: dLoop }, "none");
  // retouche 07/12: the panel comes in WITH its fact (its redacted title and its fact row sat empty for 2 s, from
  // « prochain » to « tuyau », 84 s); the rail still shows the ask from « Abonne-toi »
  nextFile(tl, { showAt: t.tuyau - 0.5, factAt: t.tuyau - 0.1, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* ── F · « En bas, sous la pluie… » — down onto the first frame, the scene running into it ── */
  shot(cF, T, POSE0, "sine.inOut", SKY_E1.d);
  st(cF, T, { drive: FIRST.drive }, brake);
  now(cF, { kmh: FIRST.kmh });
  st(cF, 0.15, { lamps: 1 }, "power2.out");
  st(cF + 0.05, 0.25, { clamp: 1 }, "power2.out");
  st(cF + 0.1, 0.4, { dive: 1, spray: 1 }, "power2.out");
  st(cF, 0.3, { mood: 1 }, "power2.out");
  st(cF, 0.35, { kidStep: 1 }, "power2.out");
  st(cF, T, { kidX: FIRST.kidX }, "sine.in"); // he leaves the gap and lands at the first frame's speed
  st(cF, T, { ballX: FIRST.ballX }, "none");
  // the loop: the act counter back to 01 and the header on the first frame's values from toloop; the camera's way
  // down is the shot above, so the director's own rewind is a no-op at the very end
  D.loop({ at: cF, rewindAt: END - 0.001 });
}
