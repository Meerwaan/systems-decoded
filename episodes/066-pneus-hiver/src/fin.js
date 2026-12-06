// DOSSIER 066 — the chute, what the film still owes, the calls to action, the loop (toverdict → the end).
//   chute        the road, your car stopped at the edge (winter tyres), seen three-quarters from above in X-ray: its four
//                discs glow signal — « Tes freins » struck on « pas »; « Ils freinent tes roues » the discs squeeze again;
//                « c'est ta gomme qui l'arrête » the discs die and four veille patches light under the tyres, the title
//                swaps to « Ta gomme ». A slow orbit, no cut. The account name lights on « pas ».
//   commentaire  a cut to the bench, the outer sidewall close: the empty frame of the promesse; on « flocon » the mark
//                fills it (the snowflake in the three-peak mountain, veille); on « le seul qui compte » the camera pulls
//                back to the two tyres, the summer twin (smooth sidewall, signal rim) rising behind — the duel « Le flocon
//                / Rien », each answer lit on its word. The film never answers.
//   like         a cut back to the road: your car leaves the crosswalk and drives off up the road, green rims (the
//                header 0 → 30, veille); the camera, low behind it, lets it go and cranes after it.
//   abonnement   no cut: the same move goes on, the car climbs toward the lit ski station; the next file (067) over it.
//   boucle       a cut high above the crosswalk, the two cars arriving braking; the camera comes down to the snow:
//                the last frame is the first (D.loop from the cut: every number glides back to FIRST, POSE0).
// A title or a panel has finished leaving BEFORE the cut that follows it.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, FIRST } from "./world.js";
import { MINE, TYRE, MARK, carZ, roadY } from "./plan.js";

const P = { side: 0, roll: 0, drift: 0.3, dof: 0 };

/* chute — #retitle fills the top slot (≈ 442 → 630): the car stands under it, its four tyres and their patches readable */
const CHUTE_A = { ...P, tx: MINE.x, ty: 40, tz: carZ(0), d: 1580, az: -48, el: 44, fov: 34, shift: -10, side: 70 }; // polish 07/12 18 h: closer (1750 → 1580), the car and its glowing discs fill the subject band
const CHUTE_B = { az: -32, el: 37, d: 1500 };

/* commentaire — the sidewall close (VIEW.flank: the pictogram in the centre), then the two tyres (VIEW.duel) */
const FLANK_B = { d: 68, az: -106 };
// the two tyres side by side under the duel's panel (it ends at y ≈ 790): the hero on the left, the twin on the right
// retouche 07/12: from the front three-quarters, close: the hero's lit flocon in front, the twin's smooth flank and its
// signal rim just behind it (side by side at d 640 the flocon was a dot)
const DUEL = { ...P, tx: -TYRE.w / 2, ty: 48, tz: 18, d: 235, az: -148, el: 8, fov: 32, shift: -60 };
const DUEL_B = { az: -154, d: 225 };
const L_MARK = { fx: -TYRE.w / 2, fy: TYRE.r + MARK.r * 0.8, fz: -MARK.r * 0.6, fs: 60 }; // retouche 07/12: 30 left the flank black

/* like + abo — your car drives off: from low behind-left of it to high over the climb (one move, no stop) */
const CAR_Y = 70;
const LIKE_A = { ...P, tx: MINE.x, ty: CAR_Y, tz: carZ(0), d: 1580, az: -38, el: 12, fov: 34, shift: 0 }; // polish 07/12 18 h: the whole drive-off ≈ 18 % closer

/* boucle — high above the crosswalk, the two cars arriving: the way back to POSE0 is a descent to the snow */
const MAP = { ...P, tx: 180, ty: 0, tz: 1250, d: 2600, az: -30, el: 30, fov: 36, shift: 150 };

export default function fin({ D, world, co }) {
  const { tl, st, shot, cut } = D;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", pas: "verdict", freinent: "chute:freinent", ta: "chute:Ta", gomme: "chute:gomme",
    tocta: "tocta", flocon: "comment:flocon", seul: "comment:seul", commentaire: "comment:commentaire",
    floconB: "comment:flocon#2", rien: "comment:rien",
    tolike: "like-0.12", like: "like", likeEnd: "like$", abo: "abo", prochain: "abo:prochain", toute: "abo:toute", aboEnd: "abo$",
    toloop: "toloop", rewind: "rewind",
  });

  /* ── CHUTE: « Voilà son secret : tes freins n'arrêtent pas ta voiture. Ils freinent tes roues. Ta voiture, c'est ta
     gomme qui l'arrête. » ── */
  cut(t.toverdict, SET.ROAD, CHUTE_A, {
    ...STAGED, mine: 0, other: 0, kmh: 0, kmhOther: 0, dipMine: 0, dipOther: 0, lamps: 0, skid: 0, gripMine: 1,
    walker: 0, ruler: 0, otherOn: 0, discs: 1, patches: 0, shell: 0.6, mood: 0, fx: MINE.x, fy: 40, fz: carZ(0), fs: 600,
  });
  shot(t.toverdict, t.tocta - t.toverdict, CHUTE_B, "none"); // a slow orbit (≈ 3°/s), never a held frame
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.pas, swapAt: t.gomme - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.pas);
  D.punch(t.pas, 0.05);
  st(t.pas, 0.3, { discs: 0 }, "power2.out"); // « n'arrêtent pas » : the glow dies
  st(t.freinent - 0.06, 0.25, { discs: 0.85 }, "power3.out"); // « Ils freinent tes roues » : each disc squeezes its wheel
  st(t.ta - 0.1, 0.4, { discs: 0 }, "power2.in");
  st(t.gomme - 0.08, 0.3, { patches: 1 }, "power3.out"); // « ta gomme » : four veille patches under the car
  D.punch(t.gomme, 0.06);

  /* ── COMMENTAIRE: « Et ce symbole, sur tes pneus ? Un flocon dans une montagne à trois pics : le seul qui compte pour
     la loi Montagne. En commentaire : chez toi, le flocon… ou rien ? » ── */
  cut(t.tocta, SET.BENCH, VIEW.flank, { ...BENCHED, frame: 1, ...L_MARK });
  const pull = t.seul - 0.12;
  shot(t.tocta, pull - t.tocta, FLANK_B, "none");
  st(t.flocon - 0.36, 0.4, { mark: 1 }, "power2.out"); // retouche 07/12: lit on « Un », there when « flocon » is said
  const cFlake = co.add({ title: "Flocon", sub: "Trois pics", x: 150, y: 470, tone: "system", anchor: world.tyre.A.mark });
  cFlake.show(tl, t.flocon + 0.05).hide(tl, pull - 0.3);
  // « le seul qui compte » : the camera backs off to the two tyres; the summer twin, without the mark, rises behind
  const settled = t.commentaire + 0.1;
  shot(pull, settled - pull, DUEL, "sine.inOut", VIEW.flank.d);
  st(pull, settled - pull, { fx: DUEL.tx, fy: TYRE.r, fz: DUEL.tz, fs: 70 }, "sine.inOut");
  st(pull + 0.6, 0.7, { twin: 1 }, "power2.out");
  shot(settled, t.tolike - settled, DUEL_B, "none");
  duelCall(tl, { from: t.commentaire, aAt: t.floconB, bAt: t.rien, to: t.tolike - 0.3, toneA: "veille", toneB: "signal" });

  /* ── LIKE + ABO: « Like : pour celui qui part au ski en pneus été. » « Abonne-toi : prochain dossier… » ──
     your car drives off and climbs toward the station: it gathers speed during the like (≈ 6 m/s once launched — the
     road is slowed, as everywhere), then holds it; the camera lets it go and cranes after it (one path, no stop) */
  const V = 6; // m/s, the slowed road
  const T1 = t.abo - t.tolike;
  const T2 = t.toloop - t.abo;
  const m1 = -(V * T1) / 2;
  const m2 = m1 - V * T2;
  cut(t.tolike, SET.ROAD, LIKE_A, {
    ...STAGED, mine: 0, other: 0, kmh: 0, kmhOther: 0, dipMine: 0, dipOther: 0, lamps: 0, skid: 0, gripMine: 1,
    walker: 0, ruler: 0, otherOn: 0, mood: 0, fx: MINE.x, fy: 40, fz: carZ(0), fs: 700,
  });
  st(t.tolike, T1, { mine: m1, fz: carZ(m1) }, "power1.in");
  st(t.tolike, T1, { kmh: 30 }, "none");
  st(t.abo, T2, { mine: m2, fz: carZ(m2) }, "none");
  // the camera rides with the car (a key on it every 1.4 to 2.8 s: the spline cannot lag behind), letting it go a little
  const on = (m, lead = 0) => ({ tz: carZ(m) - lead, ty: CAR_Y + roadY(carZ(m)) });
  D.path([
    [t.tolike, LIKE_A],
    [t.tolike + T1 * 0.6, { ...on(m1 * 0.36), d: 1600, az: -35, el: 12.5 }],
    [t.abo, { ...on(m1), d: 1600, az: -32, el: 13 }],
    [t.abo + T2 / 2, { ...on((m1 + m2) / 2, 60), d: 1780, az: -27, el: 14 }],
    [t.toloop, { ...on(m2, 120), d: 2000, az: -22, el: 15 }],
  ], { from: "go", to: "go" });
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} skieurs` });
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.toute - 0.1, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* ── BOUCLE: « D'ici là, sur la neige… » — high above the crosswalk, the two cars arriving braking; the camera comes
     down to the snow behind your tyre: the last frame is the first ── */
  cut(t.toloop, SET.ROAD, MAP, { ...FIRST, mine: 14, other: 14, fz: 1100, fx: -40 });
  D.loop({ at: t.toloop, rewindAt: t.toloop + 0.04, fromD: MAP.d });
}
