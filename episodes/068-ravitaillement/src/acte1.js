// 01 · MENACE — the hook, the promise, the scene (0 → `toouvre`). From POSE0 and FIRST, no cut on the first frame.
//
// THE HOOK AND THE PROMISE, rebuilt 08/12 (docs/journal/068-hook.md): six shots before `toscene`, each with its event.
//   0 → « Et »            POSE0: low behind-right of the probe, the basket big on the sun's halo, bucking (turb 3); push, punch « panier »
//   « Et quand tu approches… »  high behind the canopy, riding with the Rafale, pushing in; the world slows on « approches »
//   « il te fuit »        ahead of the basket, the nose coming slow… « fuit »: dodge 1 in 0.26 s, the probe lunges into the air
//   « En plein vol, son tuyau »  plugged (the foretaste); one pull-back from the Rafale to the Phénix over it
//   « te verse … par minute »    on board, down the hose with the fuel; giant « ≈ 600 kilos par minute » (veille)
//   « Comment tu l'attrapes ? »  the basket three quarters, unplugged, dancing; the probe tip slides past its rim, slow
// THE SCENE, one move from the Rafale to the basket. Cut to the Rafale front-left, lit by the sun ahead, low in the frame
// under the giant figure « ≈ 500 kilomètres-heure »; then a glide forward and round to the basket in profile (« secouent » :
// turb 1); the probe creeps up and brushes the coupling — « rien ne passe » : the ring turns signal (chip « Valve ·
// Fermée »); « Trop fort » : it rams in (knots 5), the hose goes slack, the basket is knocked off and the whip climbs
// the hose in an S while the camera pulls back to see it (« fouet », punch).
// The header: clock −14 → −9 over the act; knots 2, 0.5 on « doucement », 5 on « fort ».
// Hand-over at `toouvre` : { whip 0.85, slack 0.7, dodge 0.3, contact 0, gap 0.4, knots 5, clock −9, mood 1 }, flown =
// flownOver(toouvre) (linear from 0: act 2 holds it), streak 0.6, turb 1, ring 0, alarm 1, valve 0, flow 0, below 25.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { POSE0, STAGED, flownOver } from "./world.js";

const P = { side: 0, roll: 0, drift: 0.3, dof: 0 };
/* ── THE HOOK, rebuilt 08/12 (docs/journal/068-hook.md): six shots in 9.7 s, each with its event ── */
// 2 · « Et quand tu approches… » : high behind the canopy, riding with the Rafale (the aim moves with the probe) and
// pushing in: the canopy low, the nose and the probe running at the basket, the bright cloud sea rushing below
// (over the left shoulder, d 730, the dark canopy filled half the frame: p1 2.4) → high behind the canopy, pushing in
const OVER_A = { ...P, drift: 0, tx: 188, ty: -20, tz: 30, d: 1100, az: 82, el: 26, fov: 42, shift: -260 };
const OVER_B = { tx: 165, d: 680, az: 84, el: 22, shift: -200 };
// 3 · « il te fuit » : ahead-left of the basket, looking back at the nose that comes, lit by the sun behind the lens
const FACE = { ...P, drift: 0, tx: 80, ty: -40, tz: 20, d: 720, az: -58, el: -4, fov: 44, shift: -170 }; // d 560 / shift −10: the basket under the title, the nose half the frame (p1 3.3)
// 4 · « En plein vol, son tuyau » : one pull-back, from the plugged Rafale to the Phénix over it (behind-left: the
// Rafale in front of the tanker, the tanker across the top of the band)
const REVEAL0 = { ...P, drift: 0, tx: 500, ty: 0, tz: 60, d: 1700, az: 62, el: 4, fov: 42, shift: -40 };
const REVEAL1 = { ...P, drift: 0, tx: -1600, ty: 420, tz: -1200, d: 9000, az: 62, el: 2, fov: 42, shift: -40 };
// 5 · « te verse … par minute » : on board, down the hose from under the pod to the plugged basket, 1.4 m above it and
// 1.5 m to its left, looking down it (the sun behind the lens: the hose, the basket, the Rafale's nose lit)
const RIDE0 = { ...P, drift: 0, tx: -1225, ty: 235, tz: 0, d: 1178, az: -81.7, el: 28, fov: 50, shift: -380 }; // the Rafale under the giant figure (shift −250 / −150 put it beside it: p1 6.8)
const RIDE1 = { tx: -490, ty: 60, tz: 0, d: 1067, az: -81.3, el: 21.7, shift: -320 };
const RIDE2 = { tx: 0, ty: 0, tz: 0, d: 741, az: -77.7, el: 18.7, shift: -170 };
// 6 · « Comment tu l'attrapes ? » : the basket three quarters rear-right, unplugged, dancing; the probe tip comes in
// low right and slides past its rim
const MISS = { ...P, drift: 0, tx: 40, ty: 0, tz: 0, d: 520, az: 128, el: 6, fov: 38, shift: -40 };
// « Ton Rafale file » : front-left, lit by the sun ahead, the basket ahead of its nose, low under the giant figure
const RAF = { ...P, tx: 560, ty: -40, tz: 40, d: 1550, az: -70, el: 4, fov: 40, shift: -120 };
// « secouent » : the basket in profile, the probe behind it
const BASKET = { ...P, tx: 30, ty: 0, tz: 0, d: 720, az: 12, el: 6, fov: 34, shift: 40 };
// « Touche-le trop doucement » : the coupling and the probe tip, close (the ring)
const TOUCH = { ...P, tx: 20, ty: -25, tz: 0, d: 540, az: 20, el: 8, fov: 32, shift: -60 }; // the chip « Valve · Fermée » above the canopy
// « le tuyau part en fouet » : pulled back behind and above the basket, the lower hose, the S climbing it
// (from behind and above: the S and the slack loop are sideways and vertical — seen in profile they ran in depth)
// retouche 2 (18.2: a red ribbon alone at the top edge): higher and a little more to the side, the kink mid-frame, the
// pale tube running on above it (to the pod) and below it (to the basket, lower right) — the S reads ON a tube
const WHIP = { ...P, tx: -560, ty: 170, tz: -50, d: 1700, az: 68, el: 40, fov: 40, shift: 0 };

export default function acte1({ D, world }) {
  const { tl, st, now, path, cut, shot, punch, jolt, chip } = D;
  const SA = world.system.A;
  const RA = world.rafale.A;
  const t = D.times({
    choc: "choc", et: "accroche:Et", approche: "approche", il: "accroche:il", fuit: "fuit", verse: "promesse:verse",
    promesse: "promesse", debit: "debit", comment: "promesse:Comment", attrapes: "attrapes",
    toscene: "toscene", kmh: "kmh", les: "scene:Les", secouent: "secouent", doucement: "doucement", rien: "scene:rien",
    fort: "fort", tuyau: "scene:tuyau", fouet: "fouet", toouvre: "toouvre",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });
  // the chips no act has shown yet stay hidden (each act shows its own with D.chip)
  for (const id of ["chip-toi", "chip-debit", "chip-rien", "chip-coeur", "chip-pieton", "chip-attend", "chip-frein", "chip-ouvertes", "chip-onde"]) {
    tl.set(`#${id}`, { opacity: 0 }, 0);
  }

  const c1 = t.et - 0.12; //          over the shoulder, riding with the Rafale
  const c2 = t.il - 0.12; //          ahead of the basket, the nose coming
  const cut1 = t.promesse - 0.12; //  the pull-back to the Phénix, plugged (the foretaste)
  const c4 = t.verse - 0.2; //        on board, down the hose that pours
  const cut2 = t.comment - 0.12; //   the basket three quarters, unplugged, the probe slides past
  const cut3 = t.toscene; //          the Rafale, front-left (toscene is already a hair before « Ton »)
  const cut4 = t.les - 0.12; //       the basket in profile
  const cut5 = t.tuyau - 0.15; //     behind and above: the whip
  const F = (s, k = 1) => flownOver(s, k);

  /* ── the clock counts down across the act; the sky's pace is each shot's (a cut may set it anywhere) ── */
  st(0, t.toouvre, { clock: -9 }, "none");

  /* ───────────── 1 · 0 → c1 · « Ta perche vise un panier. » ───────────── */
  // the new first frame (POSE0): behind-right of the probe, low, the basket big on the sky, the probe at it from the
  // left, the nose below. The basket BUCKS from frame 1 (turb 1.6 → 2.6: FIRST is already shaking), the sky rushes
  // (k 3), the Rafale closes in and heaves a little; the camera pushes in, harder on « panier » (punch)
  st(0, c1, { flown: F(c1, 4) }, "none");
  st(0, 0.22, { turb: 3 }, "power2.out");
  st(t.choc + 0.35, c1 - t.choc - 0.35, { turb: 1.8 }, "sine.inOut");
  st(0, 0.3, { dodge: 0.2 }, "sine.out");
  st(0.3, 0.8, { dodge: 0.04 }, "sine.inOut");
  st(0, c1, { gap: 1.35 }, "sine.out");
  st(0, 0.5, { below: 8 }, "sine.out");
  st(0.5, 0.7, { below: 34 }, "sine.inOut");
  st(1.2, c1 - 1.2, { below: 22 }, "sine.inOut");
  st(0, 0.55, { abeam: -14 }, "sine.out");
  st(0.55, c1 - 0.55, { abeam: 6 }, "sine.inOut");
  const roll = world.rafale.group.rotation;
  tl.fromTo(roll, { x: 0 }, { x: 0.05, duration: 0.6, ease: "sine.out" }, 0);
  tl.to(roll, { x: 0, duration: c1 - 0.6, ease: "sine.inOut" }, 0.6); // level again at the cut (nothing else rolls it)
  path([
    [0, POSE0],
    [0.5, { d: 472, az: 104.6, el: 2.9 }], // it leaves at speed (first half-second 3.0 with d 530, 3.85 with d 490: target ≥ 4)
    [t.choc + 0.12, { d: 452, az: 104.2, el: 3 }],
    [c1, { d: 440, az: 103.8, el: 3.1 }],
  ]);
  punch(t.choc, 0.05, { hold: 0.18, down: 0.4 });

  /* ───────────── 2 · c1 → c2 · « Et quand tu approches… » ───────────── */
  // the camera rides with the Rafale (its aim moves with the probe): the basket grows; on « approches… » the world slows
  cut(c1, null, OVER_A, { gap: 1.35, below: 22, abeam: 0, dodge: 0, turb: 1.4, streak: 0.8, flown: F(c1, 4) });
  st(c1, t.approche - c1, { flown: F(c1, 4) + flownOver(t.approche - c1, 3) }, "none");
  st(t.approche, c2 - t.approche, { flown: F(c1, 4) + flownOver(t.approche - c1, 3) + flownOver(c2 - t.approche, 0.8) }, "sine.out");
  st(c1, t.approche + 0.3 - c1, { gap: 1.0 }, "none");
  st(t.approche + 0.3, c2 - t.approche - 0.3, { gap: 0.9 }, "sine.out");
  path([
    [c1, OVER_A],
    [c2, OVER_B],
  ]);

  /* ───────────── 3 · c2 → cut1 · « il te fuit. » ───────────── */
  // ahead of the basket, the nose coming at us, slow… and on « fuit » it all snaps: the bow wave throws the basket aside
  // (dodge 1, fast), the probe lunges into the empty air, the sky rushes again
  const f3 = F(c1, 4) + flownOver(t.approche - c1, 3) + flownOver(c2 - t.approche, 0.8);
  cut(c2, null, FACE, { gap: 0.9, turb: 1.1, flown: f3 });
  st(c2, t.fuit - 0.06 - c2, { flown: f3 + flownOver(t.fuit - 0.06 - c2, 0.4) }, "none");
  st(t.fuit - 0.06, cut1 - t.fuit + 0.06, { flown: f3 + flownOver(t.fuit - 0.06 - c2, 0.4) + flownOver(cut1 - t.fuit + 0.06, 4.5) }, "none");
  st(c2, t.fuit - 0.1 - c2, { gap: 0.72 }, "none");
  st(t.fuit - 0.1, 0.32, { gap: 0.05 }, "power2.out");
  st(t.fuit - 0.06, 0.26, { dodge: 1 }, "power2.out");
  path([
    [c2, FACE],
    [t.fuit, { d: 700, az: -59 }],
    [cut1, { d: 760, az: -61, el: -3 }], // a little back, with the basket thrown aside
  ]);
  punch(t.fuit, 0.06, { hold: 0.14, down: 0.35 });

  /* ───────────── 4 · cut1 → c4 · « En plein vol, son tuyau » ───────────── */
  // ALREADY PLUGGED (a foretaste: contact 1, valves open, the fuel running down the hose); one pull-back that leaves fast
  // from the Rafale and settles on both aircraft, the Phénix across the band above it
  cut(cut1, null, REVEAL0, {
    ...STAGED, gap: 0, below: 0, abeam: 0, contact: 1, valve: 1, flow: 1, ring: 1, alarm: 0, dodge: 0, streak: 0.6, turb: 0.7,
    flown: F(cut1), fx: -1300, fy: 400, fz: -600, fs: 6000,
  });
  st(cut1, cut2 - cut1, { flown: F(cut2) }, "none");
  shot(cut1, c4 - cut1, REVEAL1, "power2.out", REVEAL0.d);

  /* ───────────── 5 · c4 → cut2 · « te verse environ six cents kilos de carburant par minute. » ───────────── */
  // on board, down the hose with the fuel; « ≈ 600 kilos par minute » alone in the top slot, the hose and the plugged
  // Rafale under it; gone before the cut
  cut(c4, null, RIDE0, { fx: -300, fy: 150, fz: 0, fs: 1500 });
  path([
    [c4, RIDE0],
    [(c4 + cut2) / 2, RIDE1],
    [cut2, RIDE2],
  ]);
  keyFigure(tl, { at: t.debit, hideAt: cut2 - 0.27, value: 600, count: 0.4, prefix: "≈ ", unit: "kilos par minute", kicker: "Son tuyau verse", tone: "veille" });

  /* ───────────── 6 · cut2 → cut3 · « Comment tu l'attrapes ? » ───────────── */
  // the basket three quarters, unplugged, dancing; the probe tip comes in low right and slides past the rim; the world
  // slows on « attrapes »
  const f6 = F(cut3) - flownOver(cut3 - cut2, 0.6);
  cut(cut2, null, MISS, {
    ...STAGED, gap: 1.1, below: 30, abeam: -50, contact: 0, valve: 0, flow: 0, dodge: 0.1, turb: 1.4, streak: 0.6,
    flown: f6, fx: 0, fy: 0, fz: 0, fs: 150,
  });
  st(cut2, cut3 - cut2, { flown: F(cut3) }, "none"); // at 0.6 × the hook pace: the slow beat of « attrapes »
  st(cut2, cut3 - cut2, { gap: 0.15 }, "sine.inOut");
  st(cut2, cut3 - cut2, { dodge: 0.3 }, "sine.inOut"); // it sidles away from the nose that comes
  path([
    [cut2, MISS],
    [cut3, { d: 470, az: 126, el: 6.5 }],
  ]);
  punch(t.attrapes, 0.06, { hold: 0.18, down: 0.45 });

  /* ───────────── cut3 · « Ton Rafale file à environ cinq cents kilomètres-heure. » ───────────── */
  // front-left, the nose lit by the sun ahead, the basket ahead of it: « TOI » on « Ton Rafale », then the giant figure
  cut(cut3, null, RAF, { gap: 2, below: 25, abeam: 0, dodge: 0, turb: 0.7, streak: 1, flown: F(cut3), fx: 700, fy: -40, fz: 60, fs: 1500 });
  st(cut3, t.toouvre - cut3, { flown: F(t.toouvre) }, "none"); // linear from here, as before the rebuild
  chip("chip-toi", RA.canopy, -60, -210, cut3 + 0.08, t.kmh - 0.56);
  keyFigure(tl, { at: t.kmh, hideAt: cut4, value: 500, count: 0.35, prefix: "≈ ", unit: "kilomètres-heure", kicker: "Ton Rafale file", tone: "ink" });
  path([
    [cut3, RAF],
    [t.kmh, { tx: 520, d: 1420, az: -66, el: 4.5 }],
    [cut4, { tx: 480, d: 1330, az: -63, el: 5 }],
  ]);
  st(cut3, cut4 - cut3, { gap: 1.7 }, "none");

  /* ───── cut4 · « Les turbulences secouent le panier. » → « Touche-le trop doucement : rien ne passe. » → « Trop fort… et le tuyau part en fouet. » ───── */
  // the basket in profile, the probe behind it; then one move: in on the coupling, and the pull-back on the whip
  cut(cut4, null, BASKET, { streak: 0.6, fx: 30, fy: 0, fz: 0, fs: 150 });
  path([
    [cut4, BASKET],
    [t.secouent + 0.2, { d: 640, az: 14, el: 6.5 }],
    [t.doucement, TOUCH],
    [t.rien + 0.3, { az: 23, el: 7, d: 500 }],
    [t.fort, { az: 24, el: 7, d: 520, tx: 0, shift: 0 }],
    [cut5, { az: 27, el: 8, d: 600, tx: -10 }],
  ]);
  // « et le tuyau part en fouet » : a CUT behind and above (the turn az 24 → 78 in 1.6 s was the heurt at 17.1), the
  // lower hose across the frame, the S climbing it; then a slow pull-back to the hand-over pose
  cut(cut5, null, WHIP, {});
  path([
    [cut5, WHIP],
    [t.toouvre, { tx: -150, ty: -10, d: 1300, az: 80, el: 23 }], // the basket kept in the band (at ty 100 it sank to y ≈ 1580)
  ]);
  const leave = cut4;
  // the basket bucks
  st(t.secouent - 0.12, 0.5, { turb: 1 }, "sine.out");
  // the probe creeps up, too slowly, and brushes the coupling
  st(leave, t.doucement - 0.3 - leave, { gap: 0.6 }, "sine.inOut");
  st(t.doucement - 0.3, 0.4, { knots: 0.5 }, "sine.out");
  st(t.doucement - 0.3, t.rien - 0.05 - (t.doucement - 0.3), { gap: 0.04 }, "sine.out");
  now(t.rien - 0.25, { alarm: 1 });
  st(t.rien - 0.25, 0.2, { ring: 1 }, "power2.out");
  chip("chip-rien", SA.coupling, -60, -300, t.rien - 0.1, t.fort - 0.3);
  // nothing: it drifts back
  st(t.rien + 0.25, t.fort - 0.45 - t.rien - 0.25, { gap: 0.8 }, "sine.inOut");
  st(t.fort - 0.35, 0.2, { ring: 0 }, "power1.in");
  // too hard: it rams in, the drogue is shoved, the hose goes slack …
  st(t.fort - 0.3, 0.2, { knots: 5 }, "power2.out");
  st(t.fort - 0.3, 0.28, { gap: 0 }, "power2.in");
  st(t.fort - 0.04, 0.06, { contact: 1 }, "none");
  st(t.fort + 0.02, 0.3, { gap: -0.5 }, "power2.out");
  st(t.fort + 0.02, 0.5, { slack: 1 }, "sine.out");
  jolt(t.fort, 0.7, 0.45);
  // … it is knocked off, and the whip climbs the hose in an S
  st(t.fort + 0.55, 0.35, { contact: 0 }, "sine.inOut");
  st(t.fort + 0.5, t.toouvre - t.fort - 0.5, { gap: 0.4 }, "sine.out");
  st(t.fouet - 0.55, 0.55, { whip: 0.25 }, "sine.in");
  st(t.fouet, t.toouvre - t.fouet, { whip: 0.85 }, "sine.out");
  st(t.fort + 1.2, t.toouvre - t.fort - 1.2, { slack: 0.7, dodge: 0.3 }, "sine.inOut");
  st(t.fort + 0.2, t.toouvre - t.fort - 0.2, { fx: -300, fy: 150, fz: 0, fs: 1500 }, "sine.inOut");
  punch(t.fouet, 0.05, { hold: 0.16, down: 0.4 });
}
