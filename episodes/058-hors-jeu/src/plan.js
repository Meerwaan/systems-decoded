// DOSSIER 058 — Hors-jeu : where everything stands. Centimetres, Y up. No import: world.js, model.js and stade.js
// all read it, and it is the only place a position is written.
//
// AXES. x along the pitch: the ATTACKED GOAL IS AT +x (the attackers run toward +x, the defenders run back toward it);
// z across the pitch; y up. ORIGIN: on the grass, where the offside line of the instant of the pass (clock 0) crosses
// your teammate's run. « Past the line » = nearer the goal = x > 0.
// AZIMUTH (kit/lib/stage.js: camera = target + d·(sin az·cos el, sin el, cos az·cos el)) — checked on the stubs:
//   az 0 stands on the +z side, looking toward −z · az −90 stands on the −x side, behind the attack, looking toward
//   the goal · az 90 behind the goal, facing the attackers · ±180 on the −z side.
//   Looking toward +x (az −90), +z is on the RIGHT of the picture.
//   The key light comes from −x, +y, +z: az −20 … −110 sees the attackers lit from behind them / beside them.
//
// TRUE SCALE: a pitch 105 × 68 m, players 1.76 m (kit/lib/figure.js), the ball 22 cm, the old margin 5 cm. Nothing is
// measured on screen but what the voice says (16 cm, 5 cm). The teammate's toe passes the line by TOE.over (3 cm):
// reconstituted, never displayed (the voice says « d'une pointe de pied » — at most 5 cm, heise).
// THE STORY CLOCK (`clock`, world.js): story seconds, 0 = the passer's contact — the instant the law judges. The
// players and the ball are functions of it: a frozen clock is a frozen stadium; a clock run backwards rewinds it.

/** The pitch. Goal lines at x = PITCH.goal (attacked, +x) and PITCH.back; touchlines at z = ±PITCH.half. */
export const PITCH = {
  length: 10500, width: 6800, half: 3400,
  goal: 2200, back: 2200 - 10500, // −8300
  halfway: 2200 - 5250, // −3050
  mark: 12, // the width of a painted line
  circle: 915, // the centre circle, the penalty arc
  box: { depth: 1650, half: 2016 }, // penalty area, from the goal line
  small: { depth: 550, half: 916 }, // goal area
  spot: 1100, // penalty spot, from the goal line
  stripe: 525, // the mowing stripes, across x (twenty over the length)
};
/** The attacked goal: posts 7.32 m apart, bar at 2.44 m, its net 2 m deep behind the line. */
export const GOAL = { x: PITCH.goal, half: 366, height: 244, depth: 200, post: 6 };

/** The stadium around it (seen like an X-ray: glass and fine lines). Distances are OUTSIDE the lines. */
export const STADIUM = {
  boards: { out: 500, height: 90 }, // advertising boards (no text, ever)
  stands: { from: 700, to: 4200, top: 2600, corner: 2000 }, // the bowl: from its front row to its back, its height there
  roof: { rim: 900, back: 4800, y: 3700, slope: 300 }, // the inner rim hangs above the front rows; it rises `slope` to the back
};
/** The tracking cameras under the roof rim: ten (UEFA, Euro 2024 — the voice never counts them). [x, y, z]. */
const RIM_Y = STADIUM.roof.y - 120;
const SIDE_Z = PITCH.half + STADIUM.roof.rim;
const END_X = PITCH.goal + STADIUM.roof.rim;
const BACK_X = PITCH.back - STADIUM.roof.rim;
export const CAMS = [
  [-5600, RIM_Y, SIDE_Z], [-3050, RIM_Y, SIDE_Z], [-500, RIM_Y, SIDE_Z],
  [-5600, RIM_Y, -SIDE_Z], [-3050, RIM_Y, -SIDE_Z], [-500, RIM_Y, -SIDE_Z],
  [END_X, RIM_Y, 1300], [END_X, RIM_Y, -1300],
  [BACK_X, RIM_Y, 1300], [BACK_X, RIM_Y, -1300],
];
/** What every camera aims at (the middle of the play): the cones of the act « Sous le toit » land around it. */
export const CAM_AIM = [-600, 0, 0];

/** The offside line: at x = 0 at clock 0 (the instant of the pass). Before the pass it is where the defenders' line is
 *  (`lineX`): the line of defence moves back with them; from the pass on, the judged line stays where it was. */
export const LINE = { x: 0, width: 4, band: 5, defSpeed: 255 }; // `band`: the old margin, 5 cm toward the goal (in favour of the attacker)
export const lineX = (clock) => LINE.x - LINE.defSpeed * Math.max(0, -clock);
/** The teammate's toe passes the line by `over` at clock 0 (reconstituted; never shown as a number). */
export const TOE = { over: 3 };

/** The twenty-two players, and the referee. `toe`: where the LEADING toe tip is at clock 0, [x, z] — the décor solves
 *  the stride so that it lands there exactly at clock 0 (for MATE and SECOND that is the whole film). `v`: [vx, vz]
 *  in cm per story second; `face`: where the body faces (degrees from +x toward +z; 0 = toward the attacked goal).
 *  Both teams run toward +x. The last defender is the keeper; the SECOND-LAST is SECOND, the deepest outfield
 *  defender (largest x): the line lies on him. Only MATE is past it. All placements are reconstituted (`sources`). */
export const ROSTER = [
  // the defending team (their goal is at +x)
  { id: "gkd", team: "def", role: "keeper", toe: [2050, 60], v: [0, -20], face: 180 },
  { id: "second", team: "def", role: "second", toe: [0, -260], v: [255, 0], face: 0 },
  { id: "d1", team: "def", toe: [-60, -1300], v: [250, 0], face: 0 },
  { id: "d3", team: "def", toe: [-45, 700], v: [250, 0], face: 0 },
  { id: "d4", team: "def", toe: [-80, 1500], v: [245, 0], face: 0 },
  { id: "m1", team: "def", toe: [-300, 380], v: [300, -40], face: -8 },
  { id: "m2", team: "def", toe: [-600, -700], v: [280, 0], face: 0 },
  { id: "m3", team: "def", toe: [-900, 1700], v: [260, 0], face: 0 },
  { id: "m4", team: "def", toe: [-500, -1900], v: [270, 0], face: 0 },
  { id: "f1", team: "def", toe: [-2000, 200], v: [150, 0], face: 0 },
  { id: "f2", team: "def", toe: [-2200, -1100], v: [150, 0], face: 0 },
  // your team (attacking +x)
  { id: "passer", team: "att", role: "passer", toe: [-700, 650], v: [0, 0], face: -26 },
  { id: "mate", team: "att", role: "mate", toe: [TOE.over, 0], v: [260, 0], face: 0 },
  { id: "you", team: "att", role: "you", toe: [-260, 420], v: [400, -130], face: -18 },
  { id: "a4", team: "att", toe: [-150, -1150], v: [300, 0], face: 0 },
  { id: "a5", team: "att", toe: [-400, 1900], v: [280, 0], face: 0 },
  { id: "a6", team: "att", toe: [-1500, -400], v: [250, 0], face: 0 },
  { id: "a7", team: "att", toe: [-1700, 1500], v: [240, 0], face: 0 },
  { id: "a8", team: "att", toe: [-2000, -1500], v: [220, 0], face: 0 },
  { id: "a9", team: "att", toe: [-2200, 400], v: [200, 0], face: 0 },
  { id: "a10", team: "att", toe: [-2500, -600], v: [200, 0], face: 0 },
  { id: "gka", team: "att", role: "keeper", toe: [-3150, 0], v: [60, 0], face: 0 }, // compressed (reconstitution): up to the halfway line (x −3050), not at his goal
];
/** The referee (no skeleton: the cameras track the twenty-two players). */
export const REF = { toe: [620, 110], v: [180, 0], face: 0 }; // 6 m beyond the line, just right of the goal mouth: in the frame behind your team-mate (toeGoal), at the right post
/** Where a player's leading toe is at story time `clock` (the décor adds the stride on top for the others). */
export const toeAt = (p, clock) => [p.toe[0] + p.v[0] * clock, p.toe[1] + p.v[1] * clock];
export const PLAYER = (id) => ROSTER.find((p) => p.id === id);

/** The ball: 22 cm. Its story (clock): it rolls in to the passer (−2 → 0), leaves his foot at 0 (CONTACT), flies to
 *  you (0 → STRIKE), you shoot (STRIKE → GOALT), it falls in the net. */
export const BALL = { r: 11 };
export const T = { start: -4, contact: 0, strike: 0.9, goal: 1.6, rest: 2.4 };
const P_IN = [-2400, BALL.r, 1900];
export const P_PASS = [-680, BALL.r, 640]; // the ball against the passer's boot, clock 0
const P_STRIKE = [110, BALL.r, 304]; // the ball against YOUR boot, clock T.strike (you are behind the line at clock 0)
const P_NET = [GOAL.x + 130, 140, -180];
const P_REST = [GOAL.x + 110, BALL.r, -160];
const lerp = (a, b, u) => a + (b - a) * u;
const clamp01 = (u) => Math.min(1, Math.max(0, u));
/** The ball's centre at story time `clock`, written into `out` ([x, y, z]). Pure arithmetic: safe 16 times a frame. */
export function ballAt(clock, out = [0, 0, 0]) {
  let a, b, u, lift = 0;
  if (clock < T.contact) {
    a = P_IN; b = P_PASS;
    u = 1 - Math.pow(Math.max(0, -clock) / 2, 0.85); // rolls in, a little slower at the end
    u = Math.min(1, u);
  } else if (clock < T.strike) {
    a = P_PASS; b = P_STRIKE; u = clock / T.strike;
    lift = 170 * 4 * u * (1 - u); // a lofted flick
  } else if (clock < T.goal) {
    a = P_STRIKE; b = P_NET; u = (clock - T.strike) / (T.goal - T.strike);
  } else {
    a = P_NET; b = P_REST; u = clamp01((clock - T.goal) / (T.rest - T.goal));
    u = 1 - (1 - u) * (1 - u);
  }
  out[0] = lerp(a[0], b[0], u);
  out[1] = lerp(a[1], b[1], u) + lift;
  out[2] = lerp(a[2], b[2], u);
  if (clock < T.start + 2 && clock < T.contact) { // before −2: further back on the same line
    const k = (-2 - clock) * 900;
    out[0] = P_IN[0] - k * 0.67; out[2] = P_IN[2] + k * 0.33;
  }
  return out;
}
export const CONTACT_BALL = P_PASS;
/** The kick's direction at the contact (the passer's flick), on the grass: the ball's local +x is turned to it. */
export const KICK_DIR = [P_STRIKE[0] - P_PASS[0], 0, P_STRIKE[2] - P_PASS[2]];

/** THE BENCH — the lab. The ball stands on the origin (its centre at y = BALL.r). Around it, the demonstrations of
 *  act 2 (model.js → buildLab): PROVISIONAL places, set on the stubs, to be tuned by the model's agent. */
export const LAB = {
  ball: [0, BALL.r, 0],
  kicker: [-34, 0, -16], // the kicker's planted foot, on the −z side (away from the bench cameras): the boot strikes the ball's −x side, toward +x
  strobe: [-30, 0, -150], // the strip of line on the bench floor (along z), the two photograms of a runner across it
  stride: 16, // between two camera images, at 8 m/s: 16 cm (8 × 0.02, `sources`)
  samples: 10, // the sensor measures ten times between two images (500 ÷ 50)
  cam: [-130, 300, -40], // ONE tracking camera on its mast, aimed at the strobe (pose of « Les caméras filment » to find on a board)
  booth: [0, 0, 0], // the video referee's desk (SET.BOOTH: the ball is hidden there)
};
