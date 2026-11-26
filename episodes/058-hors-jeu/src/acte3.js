// 03 · « Sous le toit » → « But refusé » — `torepos` → `toverdict`. docs/058-actes.md (« acte3.js »), docs/058-actes-maj.md.
//
// The stadium, the story clock in slow motion. « Sous le toit » — a cut from the strobe of the bench to a tracking
// camera under the roof rim (the same object, now for real): its lens lights on « caméras », the cones come down. A
// cut to the bowl seen from high over the front rows, the cones landing on the players (« 22 joueurs »), and one dive
// down to them: on « squelette » the glass bodies fade and the 29 points of each light up. « Le capteur attend le
// choc » — low behind the ball rolling in to the passer, its sensor breathing through the glass; the camera rises a
// little on « Et là… » to find you running behind the passer.
// « Euro 2024, Allemagne-Danemark. » — a cut to the real match (signal): the stadium wide and low, the play in the
// middle; one move dives from there to the passer's boot, the clock slowing into the contact on « touché » (seen whole,
// no cut), and on into the ball, almost frozen, rising off the boot: the front of the shock runs to the centre, the
// sensor flares on « capteur », the trace rises above it, its peak dated on « date ». « Tu marques » — a cut behind
// you as you strike, the net bulging on « marques ».
// « L'image du contact se fige » — the whole stadium from above: on « fige » it rewinds to the contact and stops
// (T 0,000 veille); « 22 squelettes » — they come out, frozen. « Une ligne tombe » — the curtain falls on the
// second-last defender, the line runs from touchline to touchline. « Ton coéquipier la dépasse… d'une pointe de pied »
// — along the line, his boot, then his toe past it, signal. « But refusé. »
//
// Labels: this act's own ids, suffixed -c (docs/journal/058-acte3.md, « À changer ailleurs »: the lines of index.html).
// Until index.html carries them, `ensureChips` adds them to the page from the same list — the same text, the same tone.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, STAGED } from "./world.js";
import { ballAt, CONTACT_BALL } from "./plan.js";

/* ── the labels of the act (id → tone, text) ── */
const CHIPS = {
  "chip-cameras-c": ["veille", "<span>Sous le toit</span><b>Caméras de suivi</b>"],
  "chip-joueurs-c": ["ink", "<b>22 joueurs</b>"],
  "chip-squelette-c": ["veille", "<span>Squelette</span><b>29 points</b>"],
  "chip-capteur-c": ["veille", "<b>Capteur</b>"],
  "chip-toi-c": ["ink", "<b>Toi</b>"],
  "chip-euro-c": ["ink", "<span>Euro 2024</span><b>Allemagne–Danemark</b>"],
  "chip-contact-c": ["veille", "<b>Contact daté</b>"],
  "chip-but-c": ["veille", "<b>But</b>"],
  "chip-fige-c": ["ink", "<b>Image du contact</b>"],
  "chip-arret-c": ["veille", "<span>22 squelettes</span><b>À l'arrêt</b>"],
  "chip-ligne-c": ["veille", "<b>Ligne de hors-jeu</b>"],
  "chip-second-c": ["ink", "<b>Avant-dernier défenseur</b>"],
  "chip-mate-c": ["ink", "<b>Ton coéquipier</b>"],
  "chip-pointe-c": ["signal", "<b>Pointe de pied</b>"],
  "chip-refuse-c": ["signal", "<b>But refusé</b>"],
};
function ensureChips() {
  const root = document.getElementById("root");
  const before = document.getElementById("callouts");
  for (const [id, [tone, html]] of Object.entries(CHIPS)) {
    if (document.getElementById(id)) continue;
    const n = document.createElement("div");
    n.id = id;
    n.className = "chip chip--live";
    n.style.color = `var(--${tone})`;
    n.innerHTML = html;
    root.insertBefore(n, before);
  }
}

/* ── the poses ── */
const P0 = { side: 0, roll: 0, drift: 0, dof: 0 };
const CLOSE = { dof: VIEW.toe.dof };
// the tracking camera under the rim (journal stade.js: one camera large, its lens green, the cones as lines)
const RIM = { ...VIEW.roof, ...P0 };
const RIM_B = { ...RIM, az: 104, el: -13, d: 520 };
// the bowl from high over the front rows, the cones landing on the players; then down to them
// (retouche: closer and lower, on the bunch of players at clock ≈ −2,8 — x −1 400 → −700 —, the lens above the boards)
const BOWL = { tx: -1150, ty: 40, tz: 200, d: 4200, az: 6, el: 24, fov: 46, shift: 40, ...P0 };
const BOWL_B = { ...BOWL, tx: -900, ty: 70, tz: 100, d: 3000, az: -6, el: 20, fov: 40 };
const SKEL = { ...VIEW.skeletons, ...P0 };
const SKEL_B = { ...SKEL, d: 1560, az: -24, el: 12 };
// low behind the ball rolling in (its target is the ball: written per key below)
const TRACK = { d: 240, az: -52, el: 6, fov: 36, shift: -40, ...P0 };
const TRACK_B = { d: 380, az: -46, el: 9, fov: 36, shift: -200, ...P0 };
// the real match, wide and low; the dive to the passer's boot; into the ball
// (retouche 2: the stadium was still dark, the players small at 50,4 and 51,0 — now on the play itself from the cut,
// the stands behind, players ≈ 180 px at the cut and ≈ 450 px at 50,4; EURO_B reached 0,66 s after « Euro ». No
// player nearer than 10 m in frame from the cut to the boot, a6 and m2 wide of the lens: projection checked)
const EURO = { tx: -700, ty: 120, tz: 560, d: 2300, az: -118, el: 10, fov: 44, shift: 100, ...P0 };
const EURO_B = { tx: -680, ty: 90, tz: 660, d: 1150, az: -126, el: 8, fov: 40, shift: 60 };
const PASS_W = { tx: CONTACT_BALL[0], ty: 26, tz: CONTACT_BALL[2], d: 270, az: -136, el: 5, fov: 34, shift: 60 };
const IN = { d: 180, az: -146, el: 7, fov: 30, shift: -20, dof: 6 };
// behind you as you strike, the goal ahead
const GOAL = { tx: 2200, ty: 122, tz: 0, d: 3000, az: -82, el: 3.5, fov: 38, shift: 300, ...P0 };
const GOAL_B = { ...GOAL, d: 2850, az: -79 };
// the whole stadium from above, frozen (journal stade.js: twenty skeletons, the line from touchline to touchline)
// (retouche: VIEW.wide put the lens inside the roof's glass — the pale wedge at the left edge — and the bodies at 7 px:
// now the heart of the play, close, the lens inside the bowl; on « 22 » it pulls out to the 22, still under the rim)
// (retouche 2: still dots on black at 58,0 — now the image of the contact itself, high three-quarter from the +z side:
// the passer and his ball low left, the runners rewinding in from the right and freezing round him — you, m1, your
// team-mate, the second-last defender —, players 190 to 280 px; then the same pull-out to the 22)
const WIDE = { tx: -390, ty: 60, tz: 312, d: 1900, az: -18, el: 20, fov: 44, shift: 138, ...P0 };
const WIDE_A = { ...WIDE, d: 1800, az: -16 };
const WIDE_B = { tx: -900, ty: 0, tz: 0, d: 5400, az: -8, el: 38, fov: 54, shift: 60, ...P0 };
// the line falling on the second-last defender
const FALL = { tx: 0, ty: 90, tz: -260, d: 620, az: -120, el: 16, fov: 34, shift: 120, ...P0 };
const FALL_B = { ...FALL, d: 600, az: -126, el: 15 };
// (retouche) then up and round behind him, along the line: it runs away to the far touchline and out under the lens
const LINE_V = { tx: 0, ty: 60, tz: -60, d: 1500, az: -168, el: 26, fov: 40, shift: 120, ...P0 };
// along the line: the team-mate's boot, then the toe past it
const MATE = { tx: -24, ty: 14, tz: 0, d: 215, az: 12, el: 8, fov: 36, shift: 90, ...P0, ...CLOSE };
const TOE = { ...VIEW.toe };
const TOE_B = { ...TOE, d: 76, az: 0, el: 7 };

export default function acte3({ D, world }) {
  const { tl, st, cut, path } = D;
  const SA = world.stade.A;
  const HA = world.hero.A;
  ensureChips();
  const t = D.times({
    torepos: "torepos", cameras: "repos:caméras", suivent: "repos:suivent", vingt: "repos:22", chacun: "repos:Chacun",
    squelette: "repos:squelette", lecapteur: "repos:capteur", choc: "repos:choc", etla: "repos:Et", tu: "repos:tu", marquer: "repos:marquer",
    repos$: "repos$", tozero: "tozero", euro: "zero", contact: "contact", au: "zero:Au", capteur: "zero:capteur",
    date: "zero:date", lecontact: "zero:contact", tuM: "zero:Tu", goal: "goal", reponse: "reponse", trigger: "trigger",
    vingt2: "reponse:22", une: "reponse:Une", fall: "fall", avant: "reponse:avant", adversaire: "reponse:adversaire",
    ton: "reponse:Ton", coequipier: "reponse:coéquipier", pointe: "pointe", but: "reponse:But", refuse: "refuse",
    toverdict: "toverdict",
  });

  /** A label of this act: one follow, shown in windows ([from, to], …). */
  const tag = (id, anchor, dx, dy, windows) => {
    D.follow(id, anchor, dx, dy);
    for (const [a, z] of windows) {
      D.show(`#${id}`, a, 0.2);
      D.hide(`#${id}`, z, 0.12);
    }
  };
  const TOP = [null, 96, 470]; // the fixed place of the top slot

  /* ───────────── the story clock (written once: the shots that follow the ball read it) ───────────── */
  const tBall = t.lecapteur - 0.24; // the cut to the ball, a few frames before « Le capteur »
  const tSlow = t.contact - 1.16; // the clock brakes into the contact
  const tGoal = t.tuM - 0.14; // the cut behind you, before « Tu marques »
  const tNet = t.goal + 0.24; // the ball in the net (just after « marques »)
  const tWide = t.reponse - 0.12; // the cut to the whole stadium, before « L'image du contact »
  const tRew = 0.6; // the rewind on « fige »
  const C = { a: -3.4, b: -2.2, c: -1.75, d: -0.6, e: 0.06, f: 0.6, g: 1.62, h: 1.9, i: 2.05 };
  const lin = (x, x0, x1, y0, y1) => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  /** The clock at film time `time`, on the linear stretches the camera follows the ball through. */
  const clk = (time) => (time < tBall ? lin(time, t.torepos, tBall, C.a, C.b) : time < t.tozero ? lin(time, tBall, t.tozero, C.b, C.c) : lin(time, t.contact, tGoal, 0, C.e));
  const ballP = [0, 0, 0];
  /** The pose of a key that follows the ball: `pose` around the ball's centre at film time `time` (+ `up` cm). */
  const onBall = (time, pose, up = 0) => {
    ballAt(clk(time), ballP);
    return [time, { tx: ballP[0], ty: ballP[1] + up, tz: ballP[2], ...pose }];
  };

  /* ───────────── « Sous le toit, les caméras suivent les 22 joueurs. » ───────────── */
  // the tracking camera under the rim: the same object as the last camera of the bench, for real now
  cut(t.torepos, SET.STADE, RIM, { ...STAGED, clock: C.a, cams: 0.25, mood: 0, heart: 0.6, xray: 0.55,
    fx: -500, fy: 3500, fz: 4300, fs: 900 });
  st(t.torepos, tBall - t.torepos, { clock: C.b }, "none");
  path([[t.torepos, RIM], [t.vingt - 0.14, RIM_B]], { to: "go" });
  st(t.cameras - 0.04, 0.5, { cams: 1 }, "power2.out");
  tag("chip-cameras-c", SA.cams[2], -260, 110, [[t.cameras, t.vingt - 0.26]]);

  // the bowl from high, the cones on the players, and the dive down to them
  const tBowl = t.vingt - 0.14;
  cut(tBowl, SET.STADE, BOWL, { cams: 0.45, fx: -900, fy: 90, fz: 100, fs: 2200 });
  path([[tBowl, BOWL], [t.chacun - 0.2, BOWL_B], [t.squelette, SKEL], [tBall - 0.02, SKEL_B]], { to: "go" });
  st(tBowl + 0.4, tBall - tBowl - 0.4, { fs: 1500 }, "sine.inOut");
  tag("chip-joueurs-c", SA.mate, 40, -70, [[t.vingt, t.chacun - 0.1]]);
  st(t.squelette - 0.1, 0.6, { skel: 1, bodies: 0.3 }, "sine.inOut");
  tag("chip-squelette-c", SA.second, 46, -40, [[t.squelette + 0.05, tBall - 0.14]]);

  /* ───────────── « Le capteur attend le choc. Et là… tu vas marquer. » — low behind the ball ───────────── */
  cut(tBall, SET.STADE, onBall(tBall, TRACK, 6)[1], { ...STAGED, clock: C.b, cams: 0.25, skel: 1, bodies: 0.35, mood: 0,
    xray: 0.75, heart: 0.9, fx: -2500, fy: 11, fz: 1950, fs: 260 });
  st(tBall, t.tozero - tBall, { clock: C.c }, "none");
  path([onBall(tBall, TRACK, 6), onBall(t.choc, TRACK, 6), onBall(t.etla, { ...TRACK, az: -55, d: 270 }, 8),
    onBall(t.marquer, TRACK_B, 10), onBall(t.tozero - 0.02, { ...TRACK_B, az: -43, d: 400 }, 10)], { to: "go" });
  ballAt(C.c, ballP);
  st(tBall, t.tozero - tBall, { fx: ballP[0], fz: ballP[2] }, "none");
  st(t.lecapteur, 0.5, { heart: 1.6 }, "sine.inOut");
  st(t.lecapteur + 0.5, 1.2, { heart: 1.0 }, "sine.inOut");
  tag("chip-capteur-c", HA.sensor, -230, -120, [[t.lecapteur, t.etla - 0.1], [t.capteur, t.tuM - 0.3]]);
  tag("chip-toi-c", SA.you, 30, -60, [[t.tu, t.tozero - 0.14], [t.tuM, tWide - 0.14]]);
  D.punch(t.marquer, 0.06, { hold: 0.15, down: 0.4 });

  /* ───────────── « Euro 2024, Allemagne-Danemark. Le ballon est touché. » — the real match ───────────── */
  setAct(tl, 3, t.tozero);
  cut(t.tozero, SET.STADE, EURO, { ...STAGED, clock: C.c, cams: 0.25, skel: 0, bodies: 1, mood: 1, xray: 0.55, heart: 1.0,
    fx: -400, fy: 0, fz: 300, fs: 4200 });
  st(t.tozero, tSlow - t.tozero, { clock: C.d }, "none");
  st(tSlow, t.contact - tSlow, { clock: 0 }, "sine.out");
  tag("chip-euro-c", ...TOP, [[t.euro + 0.04, t.contact - 0.7]]);
  // one move: the stadium → the passer's boot (the contact seen whole) → into the ball, rising off the boot
  path([[t.tozero, EURO], [t.euro + 0.66, EURO_B], [t.contact - 0.06, PASS_W],
    onBall(t.au, { ...IN, d: 200, az: -142, el: 6 }, 8), onBall(t.capteur, IN, 13), onBall(t.date + 0.4, { ...IN, az: -152, d: 172 }, 13),
    onBall(tGoal - 0.02, { ...IN, az: -156, d: 166, el: 8 }, 13)], { to: "go" });
  st(t.tozero + 0.5, t.contact - t.tozero - 0.5, { fx: CONTACT_BALL[0], fy: 20, fz: CONTACT_BALL[2], fs: 160 }, "sine.inOut");
  st(t.contact - 0.16, 0.16, { squash: 0.55 }, "power2.in");
  st(t.contact + 0.3, 0.6, { squash: 0 }, "sine.inOut");
  ballAt(C.e, ballP);
  st(t.contact, tGoal - t.contact, { clock: C.e, fx: ballP[0], fy: ballP[1], fz: ballP[2] }, "none");

  /* ───────────── « Au centre du ballon, le capteur date le contact. » ───────────── */
  st(t.contact + 0.2, 0.8, { xray: 0.9, fs: 70 }, "sine.inOut");
  st(t.au, t.capteur - t.au, { wave: 0.7 }, "sine.in");
  st(t.capteur - 0.05, 0.3, { heart: 2.2 }, "power2.out");
  // (retouche) the glass bodies go while the boot is out of frame: the passer's follow-through came back pale at the right edge
  st(t.capteur - 0.25, 0.4, { bodies: 0 }, "sine.inOut");
  st(t.capteur - 0.4, 0.5, { trace: 1 }, "sine.out");
  st(t.date - 0.04, 0.3, { spike: 1 }, "power2.out");
  st(t.lecontact, 0.5, { wave: 1 }, "sine.out");
  tag("chip-contact-c", HA.peak, -300, 24, [[t.date + 0.02, tGoal - 0.12]]);

  /* ───────────── « Tu marques. » — behind you as you strike, the net ───────────── */
  cut(tGoal, SET.STADE, GOAL, { ...STAGED, clock: C.f, cams: 0.25, skel: 0, bodies: 1, mood: 1, xray: 0.55, heart: 1.2,
    wave: 0, trace: 0, spike: 0, squash: 0, fx: 1000, fy: 0, fz: 150, fs: 2600 });
  st(tGoal, tNet - tGoal, { clock: C.g }, "none");
  st(tNet, tWide - tNet, { clock: C.h }, "power2.out");
  path([[tGoal, GOAL], [tWide - 0.02, GOAL_B]], { to: "go" });
  tag("chip-but-c", SA.net, -60, -150, [[t.goal + 0.04, tWide - 0.14]]);
  D.punch(t.goal, 0.06);

  /* ───────────── « L'image du contact se fige. 22 squelettes, à l'arrêt. » — the whole stadium, rewound ───────────── */
  cut(tWide, SET.STADE, WIDE, { ...STAGED, clock: C.h, cams: 0.25, skel: 0, bodies: 1, mood: 1, heart: 1.2,
    fx: -500, fy: 0, fz: 400, fs: 5200 });
  st(tWide, t.trigger - tWide, { clock: C.i }, "none");
  // (retouche 2) the rewind snaps back while the runners are still off the right edge, and slows into the freeze
  // in frame: at 58,0 they were streaks at the edge (power2.inOut)
  st(t.trigger, tRew, { clock: 0 }, "power3.out");
  path([[tWide, WIDE], [t.vingt2 - 0.1, WIDE_A], [t.une - 0.14, WIDE_B]], { to: "go" });
  tag("chip-fige-c", ...TOP, [[t.reponse + 0.06, t.vingt2 - 0.14]]);
  st(t.vingt2 - 0.05, 0.6, { skel: 1, bodies: 0.25 }, "sine.inOut");
  tag("chip-arret-c", ...TOP, [[t.vingt2 + 0.04, t.une - 0.28]]);

  /* ───────────── « Une ligne tombe sur l'avant-dernier adversaire. » ───────────── */
  const tFall = t.une - 0.12;
  cut(tFall, SET.STADE, FALL, { ...STAGED, clock: 0, cams: 0.25, skel: 1, bodies: 0.25, mood: 1, heart: 1.2,
    line: 0, sweep: 0, second: 0, fx: 0, fy: 100, fz: -260, fs: 800 });
  path([[tFall, FALL], [t.avant + 0.25, FALL_B], [t.ton - 0.14, LINE_V]], { to: "go" });
  st(t.fall - 0.06, 0.5, { line: 0.7 }, "power2.in");
  st(t.fall + 0.44, 0.3, { line: 1 }, "sine.out");
  st(t.avant - 0.04, 0.4, { second: 1 }, "power2.out");
  st(t.adversaire, t.ton - 0.3 - t.adversaire, { sweep: 1 }, "sine.inOut");
  tag("chip-ligne-c", ...TOP, [[t.fall + 0.3, t.ton - 0.26]]);
  tag("chip-second-c", SA.second, -470, -20, [[t.avant + 0.02, t.adversaire + 0.1]]); // (retouche) gone before the swing pushes it off the left edge

  /* ───────────── « Ton coéquipier la dépasse… d'une pointe de pied. But refusé. » ───────────── */
  const tToe = t.ton - 0.12;
  cut(tToe, SET.STADE, MATE, { ...STAGED, clock: 0, cams: 0.25, skel: 1, bodies: 0.5, mood: 1, heart: 1.2,
    line: 1, sweep: 1, second: 1, toe: 0, fx: 2, fy: 6, fz: 0, fs: 160 });
  path([[tToe, MATE], [t.pointe - 0.1, TOE], [t.toverdict - 0.02, TOE_B]], { to: "go" });
  st(t.pointe - 0.04, 0.3, { toe: 1, fs: 120 }, "power2.out");
  tag("chip-mate-c", SA.mateToe, -260, -250, [[t.coequipier, t.pointe - 0.16]]);
  tag("chip-pointe-c", SA.mateToe, -250, -140, [[t.pointe + 0.04, t.toverdict - 0.14]]);
  tag("chip-refuse-c", ...TOP, [[t.but, t.toverdict - 0.14]]);
  D.punch(t.refuse, 0.06, { hold: 0.2, down: 0.5 });
  void t.suivent; void t.repos$; void t.tu;
}
