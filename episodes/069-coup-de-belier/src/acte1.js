// DOSSIER 069 — 01 MENACE : accroche, promesse, scene (0 → « Alors »). Four cuts: two in the promise, two in the last
// sentence (the contre-jour faces the other way; the tap is a cut on the same object from the other side).
//
// THE HOOK (0 → « Ta »). The first frame is F2d (POSE0): in the wall seen through the X-ray window, the copper run in
// enfilade and THE raccord C1 close, the tube already jumping in its collars (FIRST: `jolt` 1, a blow just went), the
// red front running down the run at us. The camera is already moving (a path that leaves at speed).
//   « Ton mur cogne »            the front reaches C1 on « cogne »: C1 whitens, the tube jumps (jolt 1), the punch
//   « Personne n'y touche »      the camera pulls back into the room: the machine in its low sun, the window, nobody
//   « c'est l'eau qui frappe »   the front comes back up the riser (the reflection) and C1 is hit again on « frappe »
//                                — the bang is the TUBE jumping in its collars, never anything coming out of the water
// THE PROMISE. Cut 1, before « Ta »: the machine's back corner turns to glass, its electrovalve shuts on « coupée » and
// the front is born at the clapet, whips the hose. Cut 2, before « une »: low in the run, the front comes at us under
// the giant « > 3 000 kilomètres-heure ». From there ONE path: the camera turns off the run and chases the front to C1,
// hit on « raccord » — C1 « saute » — three blows on « À chaque remplissage » — in on the joint, the stain spreading
// down the back of the board (« fuir ») — the plaster closes on « silence ». Cut 3, before « Ce »: the contre-jour along
// the wall, the bare tap in the foreground (« cherche-le »). Cut 4, before « sur »: the tap, the anti-bélier screws on
// (« robinet »), the push in to VIEW.system: act 2 cuts to the bench on the same angle.
//
// `jolt` has no memory (tuyau.js): every blow is a rise to 1 and a fall back (knock()). The header's « Coup au raccord »
// reads 100 × jolt: 100 % at each blow of this act (no anti-bélier yet).
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { POSE0, VIEW, LOOK } from "./world.js";

/* ── the poses ── */
// the hook: from F2d a little closer while the front hits C1 (the camera already moving on frame 0)…
// (retouche 08/12, « les 10 premières secondes », the pari of 069: a new shot every 1.2–1.6 s, each with its event; the
// tube big from frame 1; the knock seen — ring, plaster dust, camera shake —; the ride with the front; the suspense on C1)
const HOOK0 = { tx: -40, d: 37, az: -60, el: 0, shift: -150 }; // reached at 0.5 s: the camera leaves at speed WITH the front
const HOOK1 = { tx: -50, d: 31, az: -52, el: 1, shift: -150 }; // onto C1 for « cogne » (POSE0 is d 58 now)
// « Personne n'y touche »: the empty room, low from the left — the sunlit machine, the X window where the riser jumps and the
// plaster dust falls; C1 and the run under the title card (y > 800)
const ROOM_B = { tx: -45, ty: 87, tz: 6, d: 135, az: -38, el: -7, fov: 50, shift: -150, side: 0, roll: 0, drift: 0.3, dof: 0 };
const ROOM_B2 = { tx: -42, d: 102, az: -16, el: -4 }; // a track across the room while the wall knocks
// « c'est l'eau qui frappe »: low under C1, looking up the riser — the front climbs back at C1 and slams it on « frappe »
const RISER0 = { tx: -55, ty: 100, tz: -3, d: 44, az: -14, el: -26, fov: 46, shift: -170, side: 0, roll: 0, drift: 0.3, dof: 0 };
const RISER1 = { d: 37, az: -18, el: -22 };
// the electrovalve in the machine's glass corner (VIEW.valve, low): wider first (the machine's corner, the hose), then a
// snap in on « coupée »
const VALVE0 = { ...VIEW.valve, d: 62, az: 72, el: 3 }; // the machine's back corner and the hose coming in: where we are
const VALVE_MID = { d: 50, az: 68, el: 5 };
const VALVE1 = { d: 26, az: 62, el: 7 }; // low (el 7–9): at el 20 the white enamel top runs behind the header (contrast ✗)
// THE RIDE (« une onde file… »): the camera IN the cavity, 4 cm over the tube, riding with the front. The run is x = −55 + (186 − s).
const runX = (s) => -55 + (186 - s);
// behind the front, looking down the run toward C1 (−x): the collars come at the lens and pass under it
const RIDE_A = { tx: runX(96), ty: 105, tz: -3, d: 21, az: 84, el: 18, fov: 54, shift: 0, side: 0, roll: 0, drift: 0, dof: 0 };
const RIDE_B = { tx: runX(130) };
// ahead of the front, flying backward with it, looking back at it (+x): under the giant figure (target low, shift −170)
const FACE_A = { tx: runX(122), ty: 105, tz: -3, d: 17, az: -85, el: 14, fov: 58, shift: -170, side: 0, roll: 0, drift: 0, dof: 0 };
const FACE_B = { tx: runX(167), d: 13, el: 30, roll: 22 }; // closing on the front and rolling a little round the tube: the ride never holds still
// out of the wall, high from the left: C1 below, the run going off right, the front racing at it and slowing
const OUT_A = { tx: -48, ty: 102, tz: -3, d: 58, az: -40, el: 22, fov: 42, shift: -20, side: 0, roll: 0, drift: 0.3, dof: 0 };
const OUT_B = { tx: -51, d: 52, az: -36, el: 20 };
// « avant ton raccord ? »: close and low on C1 from the right, the front crawling in from the edge — held on the brink
const BRINK_A = { tx: -54, ty: 104, tz: -3, d: 31, az: 44, el: -9, fov: 40, shift: -60, side: 0, roll: 0, drift: 0, dof: LOOK.dof };
const BRINK_B = { d: 19.5, az: 35, el: -7 }; // the push in while the front hangs on the brink
// C1 and its collars (VIEW.raccord): arrived on « raccord », then a slow turn while it jumps
const RAC0 = { ...VIEW.raccord, d: 92, az: -38, el: -9 };
const RACM = { d: 82, az: -35, el: -9 }; // a push while C1 rings (« Dans le mur »), retouche 08/12
const RAC1 = { d: 74, az: -31, el: -10 };
const RAC2 = { d: 70, az: -26, el: -8 };
// closer on the joint where the drop beads and the stain spreads down the back of the board (« fuir »), then back a
// little while the plaster closes over it (« en silence »)
// (ty 100: C1 stays under the header, the stain hangs below it)
const LEAK_A = { tx: -53, ty: 100, tz: -2, d: 75, az: -24, el: -4, shift: 60, dof: 4 };
const LEAK_B = { tx: -52, ty: 88, tz: 0, d: 95, az: -14, el: 2, shift: 40, dof: 0 }; // no blur: the sunlit plaster would veil the frame
const LEAK_C = { d: 100, az: -11 };
// « Ce qui le protège, cherche-le »: cut to the contre-jour along the wall (VIEW.along, from the tap's side): the bare tap
// and its hose in the foreground, the wall and the run going off to the window's low sun; a slow push. (A path from the
// leak to the tap goes over the machine: the detergent comes up blurred in front of the lens, the sunlit plaster veils.)
// (retouche 08/12: VIEW.along put the tap at the right edge, in TikTok's buttons, its black hose eating the frame —
// now aimed at the tap itself, centre-left, the sun's shaft and the window on the wall to its left)
const ALONG0 = { ...VIEW.along, tx: 45, ty: 104, tz: 5, d: 74, az: 77, el: 2, shift: 100 };
const ALONG1 = { ...ALONG0, d: 66, az: 75, el: 1 };
// the bare tap, then the anti-bélier on it: VIEW.tap → VIEW.system (act 2 cuts to the bench from there) — a cut on the
// same object, from the other side
const TAP = VIEW.tap;
const SYSTEM = VIEW.system;

export default function acte1({ D }) {
  const { tl, st, now, cut, path, shot, punch } = D;
  const t = D.times({
    cogne: "accroche:cogne", personne: "accroche:Personne", touche: "accroche:touche", frappe: "accroche:frappe",
    ta: "promesse", coupee: "promesse:coupée", une: "promesse:une", trois: "promesse:trois", avant: "promesse:avant", raccord: "promesse:raccord",
    scene: "scene", saute: "saute", refill: "refill", force: "scene:force", fuir: "scene:fuir", silence: "scene:silence",
    ce: "scene:Ce", sur: "scene:sur", robinet: "scene:robinet", fitted: "fitted", tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /** A blow at C1: `jolt` up to `k` and back down (the tube jumps in its collars, C1 whitens if the front is on it). */
  const knock = (at, k = 1, decay = 0.8) => {
    st(at - 0.04, 0.04, { jolt: k }, "power2.out");
    st(at, decay, { jolt: 0 }, "power2.out");
  };
  /** A front that runs through C1 at `at` (from off the frame, along the run) and dies down the riser. */
  const sweep = (at) => {
    now(at - 0.2, { front: 140, surge: 0 });
    st(at - 0.2, 0.2, { front: 186 }, "none");
    st(at - 0.2, 0.1, { surge: 1 }, "sine.out");
    st(at, 0.25, { front: 240 }, "none");
    st(at + 0.08, 0.17, { surge: 0 }, "sine.in");
    now(at + 0.26, { front: -1, surge: 1 });
  };

  /** THE KNOCK seen (tuyau.js): a ring spreads from where the tube slams its collar, plaster dust flies (age 0 → 1 in 1.1 s). */
  const shock = (at, s, life = 1.1) => {
    now(at - 0.02, { shock: 0.001, shockS: s });
    st(at - 0.02, life, { shock: 1 }, "none"); // `life` < 1.1: it ages faster and is gone by the next cut
    now(at - 0.02 + life, { shock: 0 });
  };

  const PATH_C1 = 186;
  /* ───────────── THE HOOK ───────────── (retouche 08/12: four shots, each with its blow) */
  const cutRoom = t.personne - 0.12;
  const knockRoom = t.touche + 0.24; // in the breath after « touche »: the wall knocks with nobody there
  const cutRiser = t.frappe - 0.7; // a few frames before « c'est »
  const cutValve = t.ta - 0.15;
  path([[0, POSE0], [0.5, HOOK0], [cutRoom, HOOK1]]);
  // « Ton mur cogne »: the tube still jumping from the blow before (its ring still spreading, FIRST.shock 0.3); the front, very
  // bright (hot 1), reaches C1 on the word: C1 whitens, the tube slams its collar — ring, dust, the camera shaken
  st(0, 0.48, { jolt: 1 }, "none");
  st(0.48, 0.1, { jolt: 0.6 }, "sine.inOut"); // under 0.6 before the front is 13 cm from C1: no whitening before the word
  st(0, t.cogne - 0.03, { shock: 0.98 }, "none");
  st(0, t.cogne, { front: 186 }, "none");
  st(t.cogne - 0.04, 0.04, { jolt: 1 }, "power2.out");
  st(t.cogne, knockRoom - 0.1 - t.cogne, { jolt: 0.45 }, "sine.in"); // it rings on into the room shot (the riser jumps there)
  shock(t.cogne, PATH_C1);
  D.jolt(t.cogne, 1.1, 0.35);
  punch(t.cogne, 0.06);
  st(t.cogne, 0.92, { front: 291 }, "none");
  st(t.cogne + 0.55, 0.37, { surge: 0 }, "sine.in"); // it dies into the slab
  now(t.cogne + 0.94, { front: -1, surge: 1 });
  // « Personne n'y touche »: the empty room; the riser jumps behind the X window, the dust falls — and in the breath the wall knocks again
  cut(cutRoom, null, ROOM_B, {});
  path([[cutRoom, ROOM_B], [cutRiser, ROOM_B2]]);
  knock(knockRoom, 1, 0.5);
  shock(knockRoom, 161); // the run's collar next to C1: high in the room shot, clear of the captions
  // « c'est l'eau qui frappe »: under C1; the front comes back up the riser and C1 is slammed on « frappe »
  cut(cutRiser, null, RISER0, {});
  path([[cutRiser, RISER0], [cutValve, RISER1]]);
  const back = t.frappe - 0.75;
  now(back, { front: 291, surge: 0 });
  st(back, 0.75, { front: 186 }, "none");
  st(back, 0.4, { surge: 1 }, "sine.out");
  knock(t.frappe, 1, 0.5);
  shock(t.frappe, PATH_C1, cutValve - t.frappe - 0.02); // gone before the valve's cut
  D.jolt(t.frappe, 0.9, 0.3);
  punch(t.frappe, 0.05);
  st(t.frappe, cutValve - t.frappe, { front: 130 }, "none");

  /* ───────────── « Ta machine l'a coupée » — the electrovalve snaps shut: a veille flash, then the front is born red ───────────── */
  const cutRun = t.une - 0.15;
  cut(cutValve, null, VALVE0, { see: 1, valve: 1, flow: 1.2, filling: 1, front: -1, surge: 1, jolt: 0, shock: 0 });
  path([[cutValve, VALVE0], [t.coupee - 0.12, VALVE_MID], [cutRun, VALVE1]]); // in on « coupée » to the cut (qa 08/12: a snap in 0.3 s was the 3rd harshest move of the film)
  st(t.coupee - 0.04, 0.06, { valve: 0 }, "power4.in"); // the clapet drops
  st(t.coupee - 0.04, 0.1, { flow: 0 }, "power2.in");
  st(t.coupee - 0.04, 0.04, { zap: 1 }, "power2.out");
  st(t.coupee, 0.3, { zap: 0 }, "power2.in");
  st(t.coupee, 0.3, { filling: 0 }, "sine.out");
  now(t.coupee + 0.06, { front: 0 });
  st(t.coupee + 0.06, cutRun - t.coupee - 0.06, { front: 86 }, "none");
  D.chip("chip-vanne", null, 96, 470, cutValve + 0.05, cutRun - 0.1);

  /* ───────────── « une onde file à plus de 3 000 kilomètres-heure » — the ride, then the brink ───────────── */
  const cutFace = t.trois - 0.56; // before the giant figure comes up (its count starts at trois − 0.51): it never crosses a cut
  const off = t.trois + 1.42; // the figure has left…
  const cutOut = off + 0.04; // …before the camera leaves the wall (« Qu'est-ce »)
  const cutBrink = t.avant - 0.1;
  const hitAt = t.scene - 0.46; // the blow lands in the silence before « Dans le mur »: the scene pays the question
  const cutRac = t.scene - 0.14;
  // behind the front: the collars come at the lens
  cut(cutRun, null, RIDE_A, { see: 0, front: 86 });
  path([[cutRun, RIDE_A], [cutFace, RIDE_B]]);
  st(cutRun, cutFace - cutRun, { front: 120 }, "none");
  // ahead of it, flying backward: the front comes at us under the figure, it runs under the collar
  cut(cutFace, null, FACE_A, {});
  path([[cutFace, FACE_A], [cutOut, FACE_B]]);
  st(cutFace, cutOut - cutFace, { front: 165 }, "none");
  keyFigure(tl, { at: t.trois - 0.15, hideAt: off - 0.02, value: 3000, count: 0.3, prefix: "> ", unit: "kilomètres-heure", kicker: "L'onde file", tone: "signal" });
  // « Qu'est-ce qui l'arrête… »: out of the wall, the front races at C1 and slows (the time ramps down)
  cut(cutOut, null, OUT_A, {});
  path([[cutOut, OUT_A], [cutBrink, OUT_B]]);
  st(cutOut, cutBrink - cutOut, { front: 178 }, "sine.out");
  // « …avant ton raccord ? »: on the brink — the front crawls to C1 and hangs there; the blow lands after the question
  cut(cutBrink, null, BRINK_A, {});
  st(cutBrink, hitAt - 0.3 - cutBrink, { front: 182.6 }, "sine.out");
  st(hitAt - 0.3, 0.26, { front: 183.6 }, "none");
  st(hitAt - 0.04, 0.04, { front: 186 }, "power2.in");
  // (qa 08/12: jolt 1 + shake 1.3 this close made 10.0 s the harshest move of the film, 21.6: the tube's jump at 19 cm fills the frame)
  // (qa 08/12: the tube's 7 Hz jump 19 cm from the lens, ringing on, was the film's harshest stretch — the flash and the
  // slam here, the ringing on the raccord's wider shot after the cut)
  st(hitAt - 0.04, 0.04, { jolt: 0.78 }, "power2.out");
  st(hitAt, 0.25, { jolt: 0.42 }, "power2.out");
  st(cutRac, 0.04, { jolt: 0.75 }, "power2.out");
  st(cutRac + 0.04, t.saute - 0.25 - cutRac - 0.04, { jolt: 0 }, "sine.in");
  shock(hitAt, PATH_C1, 1.8); // in slow motion (age × 0.6): the time is still slowed on the brink — and 19 cm from the lens a 1.1 s spray was a smear (qa)
  D.jolt(hitAt, 0.4, 0.35);
  st(hitAt, 0.55, { front: 240 }, "none"); // (qa 08/12: 0.3 s at 19 cm from the lens was a smear)
  st(hitAt + 0.2, 0.33, { surge: 0 }, "sine.in");
  now(hitAt + 0.57, { front: -1, surge: 1, hot: 0 });
  // « Dans le mur, ton raccord saute dans ses colliers »
  D.chip("chip-raccord", null, 96, 470, t.scene + 0.25, t.refill - 0.14);
  sweep(t.saute);
  knock(t.saute, 1, 0.85);
  punch(t.saute, 0.06);
  // « À chaque remplissage »: the next fill starts (the header counts down), and the blows come again and again
  now(t.refill, { filling: 1, flow: 1.2, valve: 1 });
  for (const dt of [0.13, 0.68, 1.18]) {
    sweep(t.refill + dt);
    knock(t.refill + dt, 1, 0.42);
  }
  // « À force, il peut fuir… en silence »: the drop beads at the joint, the stain spreads; the plaster closes over it
  st(t.force + 0.4, 1.2, { leak: 1 }, "sine.inOut");
  D.chip("chip-fuite", null, 96, 470, t.fuir - 0.05, t.silence + 0.55);
  st(t.silence + 0.1, 0.6, { xray: 0 }, "sine.inOut");
  const cutAlong = t.ce - 0.14;
  path([[cutBrink, BRINK_A], [hitAt - 0.04, BRINK_B], [cutRac, { d: 19 }]]);
  cut(cutRac, null, RAC0, {});
  path([
    [cutRac, RAC0], [t.scene + 0.6, RACM], [t.saute + 0.6, RAC1], [t.force, RAC2],
    [t.fuir, LEAK_A], [t.silence + 0.35, LEAK_B], [cutAlong, LEAK_C],
  ]);

  /* ───────────── « Ce qui le protège, cherche-le sur ton robinet » — the contre-jour, then the tap ───────────── */
  // the threat is over in this act: the light turns veille on the cut (held frank), the closed plaster hides the leak
  cut(cutAlong, null, ALONG0, { xray: 0, leak: 0, jolt: 0, front: -1, surge: 1, mood: 0 });
  const cutTap = Math.min(t.sur - 0.13, t.fitted - 0.1);
  path([[cutAlong, ALONG0], [cutTap, ALONG1]]);
  cut(cutTap, null, TAP, {});
  path([[cutTap, TAP], [t.tobench, SYSTEM]]);
  st(t.fitted, 0.5, { fitted: 1 }, "power2.out");
  st(t.robinet - 0.1, 0.4, { litBody: 0.6 }, "sine.out");
  D.chip("chip-robinet", null, 96, 470, t.robinet + 0.1, t.tobench - 0.14);
  // handed to act 2 at tobench: VIEW.system, fitted 1, xray 0, see 0, jolt 0, front −1, leak 0, litBody 0.6, mood 0;
  // the next fill is running (filling 1, flow 1.2, valve 1)
}
