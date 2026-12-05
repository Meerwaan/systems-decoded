// DOSSIER 064 — the chute, what the film owes, the calls to action, the loop (toverdict → the end).
//   chute       « Voilà le piège : tirer le levier trop tôt, pour rester en l'air… cale ton rotor. » — in the air, the
//               helicopter in glass (skin 0), the system solid inside: the lever close, a ghost shows the pull, the lever
//               comes UP on « tirer » (the blades bite, the header's descent drops to 2, the rising air stops); the
//               camera backs off the lever to the whole helicopter while the rotor slows — on « cale » the disc turns
//               signal (nr under NR_LOW, frank). « Sans moteur, pour voler, il faut descendre. » — the lever goes DOWN,
//               the disc back to veille, the air rises through it again, the descent reads 9 again. #retitle: « Tirer pour
//               tenir » struck on « cale », « Descendre pour voler » on « descendre ». The account name lights on « cale ».
//   comment 1   « Et le sol, tu le freines avec quoi ? Avec l'élan de tes pales… » — the rotor in profile, the last metres,
//               slow: the ground's lines turn signal on « sol », the energy ring on « l'élan », it empties while the lever
//               comes up, the nose lifts and the skids touch on « reste ».
//   comment 2   « En commentaire : toi, tu remontes en hélico… ou plus jamais ? » — the left front door: it opens on
//               « remontes », it slams on « jamais ». duelCall, the film never answers.
//   like        « …ton ami qui croit qu'un hélico tombe comme une pierre » — the four step out on the grass, alive; a slow
//               orbit from behind-left that goes on under the next file (abo), the rotor running down.
//   boucle      a cut to the first frame, a little further, the state of FIRST — the rotor already turning FORWARD into
//               FIRST.rotor, alt and travel gliding into FIRST (the helicopter keeps coming down): nothing turns back.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, STAGED, POSE0, turnsOver, NR_LOW } from "./world.js";

const P = { fov: 30, side: 0, roll: 0, drift: 0.3, dof: 0 };
const T = (x, y, z) => ({ tx: x, ty: y, tz: z });
const numbers = (state) => Object.fromEntries(Object.entries(state).filter(([k, v]) => typeof v === "number" && k !== "set"));

/* chute — the lever close (under #retitle: the handle low in the frame), then the whole helicopter */
const LEVER_C = { ...P, ...T(-118, 82, -8), d: 210, az: -80, el: 40, shift: -20, dof: 8 };
const LEVER_OUT = { d: 250, az: -72, el: 36 };
const AIR_FROM = { ...T(0, 190, 0), d: 2150, az: -56, el: 10, shift: -30, dof: 0 };
const AIR_WHOLE = { ...T(0, 190, 0), d: 2500, az: -48, el: 8, shift: -35, dof: 0 };
const AIR_END = { d: 2700, az: -36, el: 6 };
const L_LEVER = { fx: -118, fy: 82, fz: -8, fs: 150 };
const L_CRAFT = { fx: 10, fy: 190, fz: 0, fs: 900 };
/* comment 1 — the rotor in profile, the last metres */
const PROF = { ...P, ...T(0, 200, 0), d: 3000, az: -6, el: 7, fov: 34, shift: 60 };
const PROF_END = { d: 2600, az: -15, el: 6 };
/* comment 2 → like → abo — ONE slow orbit on the landed helicopter, from front-left (the door swings toward us) round to
   behind-left (the four standing on the grass in front of its flank) */
const ORBIT0 = { ...P, ...T(-70, 120, 110), d: 1500, az: -28, el: 13, fov: 36, shift: -30 };
/* boucle — POSE0, further */
const LOOP_FROM = { ...POSE0, d: POSE0.d * 1.12 };
// how the helicopter moves in the first seconds (acte1: alt 9 → 4 and travel 0 → 12 over `tobench`): the loop comes into
// FIRST at that pace, so frame 0 carries on the same motion
const SINK = 0.8; //   m/s, alt (acte1's SINK, retouche 04/12)
const FLY = 3.5; //    m/s, travel (acte1's FLY)

export default function fin({ D }) {
  const { tl, st, cut, shot, path, punch } = D;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", tirer: "chute:tirer", rester: "chute:rester", verdict: "verdict",
    sans: "chute:Sans", voler: "chute:voler", descendre: "chute:descendre",
    tocta: "tocta", sol: "comment:sol", elan: "comment:l'élan", pales: "comment:pales", reste: "comment:reste",
    commentaire: "comment:commentaire", remontes: "comment:remontes", jamais: "comment:jamais",
    like: "like", likeEnd: "like$", abo: "abo", prochain: "abo:prochain", dans: "abo:Dans", aboEnd: "abo$",
    toloop: "toloop", rewind: "rewind",
  });
  const toDoor = t.commentaire - 0.21; // a few frames before « En commentaire »
  // (retouche 04/12) on the ground, nothing threatens: NR held just over NR_LOW (under it the disc is signal, model.js)
  const ON_GROUND = NR_LOW + 0.005;
  const toLike = t.like - 0.12;

  // THE ROTOR NEVER STOPS: `rotor` grows piecewise with `nr` (the engine side of the freewheel stays still: slip = rotor)
  let R = 0;
  const spin = (t0, t1, nr0, nr1) => {
    R += turnsOver(nr0, nr1, t1 - t0);
    st(t0, t1 - t0, { rotor: R, slip: R }, "none");
  };

  /* ── CHUTE ── */
  cut(t.toverdict, SET.SCENE, LEVER_C, {
    ...STAGED, skin: 0, shell: 0.7, crew: 0.3, alt: 150, travel: 0, nose: 0, smoke: 0.4, flow: 0.6,
    lever: 0.55, ghost: 0, ghostAt: 0.55, rotor: R, slip: R, nr: 1, n2: 0, clutch: 0, clock: 1, vz: 9, mood: 1, ...L_LEVER,
  });
  // the lever close (it holds through « tirer le levier trop tôt »), then a cut on « pour rester en l'air » to the whole
  // craft: backing out of the glass bubble in one move laid a white band of glass over the lens (64.3 s, planche p3)
  const toWhole = t.rester - 0.24; // « pour rester » — the consequence, on the rotor
  path([[t.toverdict, LEVER_C], [toWhole, LEVER_OUT]]);
  cut(toWhole, SET.SCENE, { ...P, ...AIR_FROM }, { ...L_CRAFT, crew: 1 });
  path([[toWhole, { ...P, ...AIR_FROM }], [t.verdict, AIR_WHOLE], [t.tocta, AIR_END]]);
  // the ghost shows the pull, the lever follows it on « tirer »: the blades bite, the rising air stops, the descent slows
  st(t.tirer - 0.45, 0.2, { ghost: 1 }, "power2.out");
  st(t.tirer - 0.35, 0.3, { ghostAt: 1 }, "sine.inOut");
  st(t.tirer, 0.6, { lever: 1 }, "power2.out");
  st(t.tirer + 0.62, 0.2, { ghost: 0 }, "power2.in");
  st(t.tirer + 0.1, 0.6, { flow: 0 }, "power2.out");
  st(t.tirer + 0.1, 1.1, { vz: 2 }, "sine.out");
  // the rotor pays for it: it slows… and stalls on « cale » (across NR_LOW in one go)
  const stall = t.verdict - 0.04;
  spin(t.toverdict, t.tirer + 0.3, 1, 1);
  st(t.tirer + 0.3, stall - t.tirer - 0.3, { nr: NR_LOW + 0.02 }, "sine.in");
  spin(t.tirer + 0.3, stall, 1, NR_LOW + 0.02);
  st(stall, 0.18, { nr: 0.72 }, "power2.out");
  spin(stall, t.sans + 0.08, NR_LOW, 0.72);
  // « Sans moteur, pour voler, il faut descendre »: veille, the lever DOWN, the air rises again, the craft comes down
  st(t.sans - 0.1, 0.25, { mood: 0 }, "power2.out");
  st(t.sans - 0.25, 0.2, { ghost: 1, ghostAt: 1 }, "power2.out");
  st(t.sans - 0.05, 0.3, { ghostAt: 0 }, "sine.inOut");
  st(t.sans + 0.08, 0.55, { lever: 0 }, "power2.out");
  st(t.sans + 0.7, 0.2, { ghost: 0 }, "power2.in");
  st(t.sans + 0.08, 0.3, { nr: 0.95 }, "power2.out");
  spin(t.sans + 0.08, t.sans + 0.38, 0.72, 0.95);
  st(t.sans + 0.38, 1.2, { nr: 1 }, "sine.out");
  spin(t.sans + 0.38, t.tocta, 0.95, 1);
  // (retouche) the air rises again once #retitle is gone (it rose behind « Descendre pour voler »)
  st(t.tocta - 0.28, 0.25, { flow: 1 }, "power2.out");
  st(t.sans + 0.1, 0.9, { vz: 9 }, "sine.inOut");
  st(t.toverdict, t.sans - t.toverdict, { alt: 141 }, "sine.out");
  st(t.sans, t.tocta - t.sans, { alt: 118 }, "sine.in");
  // the received idea, struck on « cale »; the truth lands on « descendre »
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.verdict, swapAt: t.descendre - 0.05, hideAt: t.tocta - 0.42 });
  // (retouche) « Descendre pour voler » ran off the right margin at 98 px: the line at 80 % from its left edge
  tl.set("#retitle-b", { scale: 0.8, transformOrigin: "0% 60%" }, t.chute);
  D.verdict(t.verdict);
  punch(t.verdict, 0.06);
  punch(t.descendre, 0.05, { hold: 0.18, down: 0.45 });

  /* ── COMMENT 1: the last metres, slow — the blades' momentum is the brake ── */
  cut(t.tocta, SET.SCENE, PROF, {
    ...STAGED, skin: 1, alt: 4, travel: 0, nose: 0, smoke: 0.3, flow: 1, lever: 0.1, rotor: R, slip: R, nr: 1, n2: 0,
    clutch: 0, clock: 1, vz: 4, mood: 0, threat: 0, ring: 0, energy: 1,
  });
  path([[t.tocta, PROF], [toDoor, PROF_END]]);
  const touch = t.reste + 0.2;
  st(t.sol - 0.05, 0.15, { threat: 1 }, "power2.out");
  st(t.tocta, t.elan - t.tocta, { alt: 1.2, vz: 3 }, "none");
  st(t.elan, touch - t.elan, { alt: 0, vz: 0.6 }, "sine.out");
  st(t.elan - 0.1, 0.3, { ring: 1 }, "power2.out");
  st(t.elan, touch - t.elan - 0.1, { lever: 0.85 }, "sine.inOut");
  st(t.pales - 0.1, touch - t.pales + 0.1, { energy: 0.1 }, "sine.inOut");
  st(t.pales - 0.1, touch - t.pales + 0.1, { nr: 0.9 }, "sine.in");
  spin(t.tocta, t.pales - 0.1, 1, 1);
  spin(t.pales - 0.1, toDoor, 1, 0.9);
  st(t.elan, 1.1, { nose: 5 }, "sine.inOut");
  st(t.elan + 1.1, touch - t.elan - 1.1, { nose: 0 }, "sine.inOut");
  st(t.tocta, touch - t.tocta, { travel: 3 }, "sine.out");
  st(touch - 0.05, 0.1, { threat: 0, vz: 0 }, "power2.out");
  st(touch - 0.1, toDoor - touch + 0.1, { skid: 0.45 }, "power2.out");
  st(touch - 0.1, 0.4, { flow: 0 }, "power2.in");
  D.jolt(touch, 0.25, 0.35);

  /* ── COMMENT 2 → LIKE → ABO: one slow orbit. The door opens on « remontes », slams on « jamais »; on « Like » it opens
     again and the four step out on the grass, alive — the orbit goes on under the next file ── */
  cut(toDoor, SET.SCENE, ORBIT0, {
    ...STAGED, skin: 1, alt: 0, travel: 3, nose: 0, smoke: 0.2, skid: 0.6, lever: 0.2, door: 0, out: 0, rotor: R, slip: R,
    nr: ON_GROUND, n2: 0, clutch: 0, clock: 1, vz: 0, mood: 0, ...L_CRAFT,
  });
  path([
    [toDoor, ORBIT0],
    [t.like, { az: 0, el: 14, d: 1550, tz: 140 }],
    [t.abo + (t.toloop - t.abo) / 2, { az: 32, el: 15, d: 1650 }],
    [t.toloop, { az: 52, el: 16, d: 1750 }],
  ]);
  st(t.remontes - 0.1, 0.45, { door: 1 }, "power2.out");
  st(t.jamais - 0.06, 0.26, { door: 0 }, "power2.in");
  duelCall(tl, { from: toDoor + 0.12, aAt: t.remontes, bAt: t.jamais, to: toLike - 0.3, toneA: "veille", toneB: "signal" });
  punch(t.jamais + 0.2, 0.05, { hold: 0.15, down: 0.4 }); // the slam, as the door lands
  st(t.like + 0.05, 0.4, { door: 1 }, "power2.out");
  st(t.like + 0.3, 2.6, { out: 1 }, "sine.inOut");
  st(toDoor, t.like - toDoor, { nr: ON_GROUND }, "none");
  spin(toDoor, t.like, ON_GROUND, ON_GROUND);
  st(t.like, t.abo - t.like, { nr: ON_GROUND }, "none");
  spin(t.like, t.abo, ON_GROUND, ON_GROUND);
  st(t.abo, t.toloop - t.abo, { nr: ON_GROUND }, "none");
  spin(t.abo, t.toloop, ON_GROUND, ON_GROUND);
  st(toDoor, t.toloop - toDoor, { smoke: 0 }, "none");
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} ${n > 1 ? "amis" : "ami"}` });
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.dans - 0.1, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* ── BOUCLE: the first frame, the helicopter still coming down into it, the rotor turning forward into FIRST ── */
  const first = D.first;
  const span = D.tEnd - t.toloop;
  cut(t.toloop, first.set, LOOP_FROM, {
    ...numbers(first),
    rotor: first.rotor - turnsOver(first.nr, first.nr, span),
    alt: first.alt + SINK * span,
    travel: first.travel - FLY * span,
  });
  st(t.toloop, span, { rotor: first.rotor, alt: first.alt, travel: first.travel }, "none");
  shot(t.toloop, span, POSE0, "sine.out", LOOP_FROM.d);
  // D.loop's own glide would bring rotor, alt and travel back with an ease that stops them (and the rotor would brake):
  // here they arrive on FIRST at tEnd by themselves, in motion, so the loop is asked at tEnd — nothing is « away » then
  D.loop({ at: t.toloop, rewindAt: D.tEnd - 5e-5, fromD: POSE0.d });
  void t.rester; void t.rewind;
}
