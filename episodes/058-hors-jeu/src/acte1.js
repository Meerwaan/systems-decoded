// 01 · MENACE — from the first frame to « Alors… » (0 → tobench). Two cuts, three moves; since the retouch of
// 22/11, three more cuts (« Et », « Ta tâche », « pile ») where the moves swept too fast (journal 058-acte1).
//
// THE HOOK (0 → 1.20). The first frame is POSE0 / FIRST: low on the grass, just behind the ball that leaves the
// passer's boot (clock 0.02), its sensor glowing through the glass. At a fixed camera the ball leaves the frame by the
// left in half a second: the camera FLIES WITH IT from frame 1 (its aim rides the ball, a little behind, while it turns
// round it — the passer's boot and the players slide past behind), the squash lets go, the ball spins and rises.
// THE PROMISE (1.20 → 9.02), one move after a cut matched on the shape (the ball → the boot), the story clock crawling
// (×70) while the toe is still planted on the line:
//   « Un orteil te l'annule »         behind your team-mate's boot, the goal far behind; on « annule » his toe lights
//   « …même pas le tien »             the camera climbs his leg and swings out: him on the left, you on the right
//   « Avec l'ancienne marge… »        back down on the toe: on « marge » the 5-cm band covers it
//   « …ce but comptait »              the clock ramps (the replay runs fast) and the camera rises to the goal: the net
//                                     swells on « comptait »
//   « Mais qui l'a refusé : »         « But refusé » on the goal
//   « la machine… ou un humain ? »    a tilt from the goal up to the cameras under the roof (they light) and down to
//                                     the referee by the right post
// THE SCENE (9.02 → 17.98), a cut that rewinds to T−2 s, then ONE path: the ball rolling to the passer, the line of
// defence, along it to your team-mate at its height, low on the two boots at the line, and back to the ball, which is
// hit on « part » (clock 0) — the camera then settles on VIEW.pass, the clock frozen, the sensor breathing: act 2 cuts
// to the bench from that exact picture.
// The ball's last 20 cm before the passer's foot pass between his feet: the camera is in transit, 6 m away, then.
// Labels are the act's own (`chip-…-a`): one follow per label, shown in windows.
import { setAct } from "@kit/overlay.js";
import { reaim } from "@kit/direct.js";
import { POSE0, VIEW, STAGED, SET } from "./world.js";
import { ballAt, lineX, CONTACT_BALL } from "./plan.js";

const P = { side: 0, roll: 0, drift: 0, dof: 0 };
const b = (clock) => ballAt(clock, [0, 0, 0]);

/* ── the promise ── */
// low behind your team-mate's boot, from his right (his left sole, in the air, stays behind his right leg): the toe at
// the line across the bottom, the goal far on the right — the same frame comes back for the old margin
const TOEC = { tx: 3, ty: 4, tz: 0, d: 90, az: -72, el: 6, fov: 38, shift: 120, ...P };
// him and you, from above his right shoulder: him on the left, further, his toe at the line; you on the right, nearer
// (the climb goes up first, from above his back: the camera passes 2 m over your head, never through you)
const CLIMB = { tx: 3, ty: 70, tz: 0, d: 260, az: -68, el: 42, fov: 38, shift: 0 };
const TOI = { tx: -92, ty: 90, tz: 200, d: 850, az: -45, el: 28, fov: 40, shift: 120, side: 0 };
// …and down again steeply over the toe (the camera stays 2 m above your head on its way back)
const DESC = { tx: 3, ty: 20, tz: 0, d: 380, az: -70, el: 55, fov: 38, shift: 60 };
// the toe again, the band standing across it
const MARGE = { tx: 3, ty: 4, tz: 0, d: 95, az: -80, el: 6, fov: 38, shift: 120, side: 0 };
// the goal, from 5 m above the pitch behind the line; then the same camera tilted up to the camera under the roof
// above the goal (long lens), then down to the referee by the right post
const GOALV = { tx: 2200, ty: 120, tz: -60, d: 2400, az: -100, el: 9, fov: 32, shift: 20, side: 0 };
const MACH = { tx: 3100, ty: 3560, tz: 1300, d: 4880, az: -118, el: -40, fov: 14, shift: 0 };
const REFV = { tx: 1047, ty: 105, tz: 110, d: 1514, az: -109, el: 15, fov: 24, shift: 0, side: -150 };
// the four are taken from about the same place (≈ 5 m above the pitch, behind the line): the path runs between them
// re-aimed 3 m ahead, so that the camera turns where it stands instead of flying toward what it aims at
const near = (pose) => reaim(pose, 300);

/* ── the scene ── */
const MATEV = { tx: -240, ty: 90, tz: -150, d: 820, az: -20, el: 24, fov: 34, shift: 40 };
const PASSA = { tx: CONTACT_BALL[0], ty: 14, tz: CONTACT_BALL[2], d: 600, az: -120, el: 10, fov: 32, shift: 60 };

export default function acte1({ D, world }) {
  const { tl, st, cut, path, punch } = D;
  const SA = world.stade.A;
  const HA = world.hero.A;
  const t = D.times({
    orteil: "accroche:orteil", annule: "choc", et: "accroche:Et", tien: "accroche:tien",
    marge: "promesse:marge", comptait: "promesse:comptait", refuse: "promesse:refusé",
    machine: "promesse:machine", humain: "promesse:humain",
    toscene: "toscene", arrive: "scene:arrive", devant: "scene:Devant", defense: "scene:défense", coequipier: "scene:coéquipier",
    tache: "scene:tâche", depasse: "scene:dépasse", pile: "scene:pile", part: "scene:part", alors: "ouvre", tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /** A label of this act: one follow, shown in windows ([from, to], …). Its id ends in -a (index.html). */
  const tag = (id, anchor, dx, dy, windows) => {
    const el = document.getElementById(`${id}-a`) ? `${id}-a` : id;
    D.follow(el, anchor, dx, dy);
    for (const [a, z] of windows) {
      D.show(`#${el}`, a, 0.2);
      D.hide(`#${el}`, z, 0.12);
    }
  };
  /** The light stands round what the frame is about. */
  const light = (at, dur, [x, y, z], s, ease = "sine.inOut") => st(at, dur, { fx: x, fy: y, fz: z, fs: s }, ease);

  /* ═════════════ THE HOOK — the ball leaves the boot ═════════════ */
  const toToe = t.annule - 0.6; // a cut on the shape (the ball → the boot), three frames before « orteil »
  const c0 = POSE0;
  const b0 = b(0.02);
  const hookClock = (at) => 0.02 + (0.1 - 0.02) * (at / toToe);
  const ride = (at, more) => {
    const p = b(hookClock(at));
    return { tx: c0.tx + 0.9 * (p[0] - b0[0]), ty: c0.ty + 0.9 * (p[1] - b0[1]), tz: c0.tz + 0.9 * (p[2] - b0[2]), ...more };
  };
  path([
    [0, POSE0],
    [toToe * 0.33, ride(toToe * 0.33, { d: 118, az: -136, el: -3.5 })],
    [toToe * 0.67, ride(toToe * 0.67, { d: 121, az: -131, el: -3 })],
    [toToe, ride(toToe, { d: 124, az: -127, el: -2.5 })],
  ]);
  st(0, toToe, { clock: 0.1 }, "none");
  st(0, 0.4, { squash: 0 }, "power2.out");
  const bEnd = b(0.1);
  light(0, toToe, bEnd, 300, "none");
  tag("chip-capteur", HA.sensor, -70, -230, [[0.3, toToe - 0.14]]);

  /* ═════════════ THE PROMISE — one move ═════════════ */
  cut(toToe, SET.STADE, TOEC, { clock: 0.1, toe: 0, band: 0, fx: 3, fy: 10, fz: 0, fs: 160 });
  // the clock crawls while the toe is planted (−0.09 → 0.16), then the replay runs to the goal, then slow again
  const ramp = t.marge + 0.42;
  st(toToe, ramp - toToe, { clock: 0.15 }, "none");
  st(ramp, 0.8, { clock: 1.85 }, "sine.inOut");
  st(ramp + 0.8, t.toscene - ramp - 0.8, { clock: 2.5 }, "none");
  // the toe holds (a slow push) until a cut, three frames before « Et », lands above his back: the climb from the toe
  // at 90 cm swept the frame at 330 °/s (qa 058 draft: heurté at 2.0 s)
  const toClimb = t.et - 0.1;
  const CLIMBC = { ...CLIMB, ...P };
  path([
    [toToe, TOEC],
    [t.annule + 0.1, { d: 84, az: -75 }],
    [toClimb, { d: 80, az: -76 }],
  ]);
  cut(toClimb, SET.STADE, CLIMBC, { fx: 10, fy: 80, fz: 0, fs: 400 }); // the light is already on him
  path([
    [toClimb, CLIMBC],
    [t.tien + 0.06, TOI],
    [t.marge - 0.45, DESC],
    [t.marge - 0.04, MARGE],
    [ramp, { d: 90, az: -83 }],
    [t.comptait + 0.18, near(GOALV)],
    // only a push on the goal, the aim held: a drift of 5 °/s ran the net's mesh and the stands' lines one cell a
    // frame (qa 058 draft: image parasite at 6.70 s)
    [t.refuse + 0.2, near({ ...GOALV, d: 2300 })],
    [t.machine + 0.16, near(MACH)],
    [t.humain + 0.15, near(REFV)],
    [t.toscene, near({ ...REFV, tx: 1065, d: 1450, az: -110 })],
  ]);
  // « orteil… l'annule »
  st(t.annule, 0.25, { toe: 1 }, "power2.out");
  punch(t.annule, 0.06);
  tag("chip-orteil", SA.mateToe, -90, -300, [[t.orteil, t.annule + 0.3]]); // named on « orteil », lit on « annule »
  light(t.et, 0.6, [10, 80, 0], 400);
  // « …même pas le tien »: him, then you
  tag("chip-mate", SA.mate, 40, -100, [[t.et + 0.2, t.tien + 0.26], [t.coequipier, t.tache - 0.2]]);
  tag("chip-toi", SA.you, -40, -250, [[t.tien - 0.05, t.tien + 0.4]]);
  light(t.tien - 0.4, 0.6, [-97, 90, 204], 900);
  // « Avec l'ancienne marge… » the band over the toe; « …ce but comptait » the net swells
  light(t.marge - 0.55, 0.6, [3, 10, 0], 220);
  st(t.marge, 0.15, { band: 1 }, "power2.out");
  tag("chip-marge", SA.mateToe, -110, -200, [[t.marge, ramp + 0.1]]);
  light(ramp, 0.8, [2000, 120, 0], 1600);
  punch(t.comptait, 0.06);
  tag("chip-but", SA.net, -60, -230, [[t.comptait, t.refuse - 0.3]]);
  // « Mais qui l'a refusé : »
  st(t.refuse, 0.2, { band: 0 }, "power2.out");
  tag("chip-refuse", SA.goal, -110, -170, [[t.refuse - 0.15, t.machine - 0.1]]);
  // « la machine… ou un humain ? »
  st(t.machine, 0.45, { cams: 1 }, "power2.out");
  light(t.machine - 0.2, 0.6, [2600, 1500, 300], 5000);
  tag("chip-machine", SA.cams[6], -120, 70, [[t.machine, t.humain - 0.12]]);
  light(t.humain - 0.3, 0.6, [1030, 100, 110], 900);
  tag("chip-humain", SA.ref, -70, -180, [[t.humain, t.toscene - 0.14]]);

  /* ═════════════ THE SCENE — rewound to T−2 s, one path ═════════════ */
  const sceneClock = (at) => -2 + (2 * (at - t.toscene)) / (t.part - t.toscene);
  const bi = (at, up = 8) => {
    const p = b(sceneClock(at));
    return { tx: p[0], ty: p[1] + up, tz: p[2] };
  };
  // from 7 m behind the ball, a long lens at grass height: the ball on the right, the passer it rolls to standing on
  // the left, the defenders just beyond him, against the dark stands; the grass is a thin band under them, down in the
  // captions — at d 330 / fov 36 / el 3 it filled two thirds of the frame and the passer was a speck 21 m away
  // (relecture 058: 9.02 → 10.6)
  const BALLIN = { ...bi(t.toscene), d: 680, az: -58, el: -0.8, fov: 19, shift: 40, ...P, side: -140 };
  cut(t.toscene, SET.STADE, BALLIN, {
    ...STAGED, clock: -2, line: 1, sweep: 0, mood: 1, heart: 1.2, xray: 0.55, squash: 0,
    fx: BALLIN.tx, fy: 11, fz: BALLIN.tz, fs: 350,
  });
  st(t.toscene, t.part - t.toscene, { clock: 0 }, "none");
  const lx = (at) => lineX(sceneClock(at)) - 5;
  const toBoots = t.tache - 0.08;
  const kTo2 = t.depasse + 0.1;
  const toPass = t.pile - 0.1;
  // the camera rides behind the ball until a cut, a few frames before « Devant », on the line of defence: through a
  // long lens the 23-m swing from the ball to the line smeared the frame
  const toDef = t.devant - 0.1;
  const DEFC = { ...VIEW.defence, d: 2450 };
  path([
    [t.toscene, BALLIN],
    [toDef, { ...bi(toDef), d: 600, az: -57 }],
  ]);
  cut(toDef, SET.STADE, DEFC, { fx: -340, fy: 80, fz: 0, fs: 1500 }); // the light already on the line
  path([
    [toDef, DEFC],
    [t.defense - 0.06, VIEW.defence],
    [t.coequipier + 0.65, MATEV],
    [toBoots, { d: 760 }],
  ]);
  // « Ta tâche… »: a cut, a few frames before the word, low along the line: his boot near, the second-last
  // defender's 2.6 m further on the same line (the dive from 8 m to the grass blurred the frame: qa, heurté at 13.3 s)
  const BOOTS = { tx: lx(toBoots) - 20, ty: 6, tz: -30, d: 210, az: -10, el: 9, fov: 40, shift: 100, ...P };
  cut(toBoots, SET.STADE, BOOTS);
  path([
    [toBoots, BOOTS],
    [kTo2, { tx: lx(kTo2) - 20, d: 200, az: -20, el: 10 }],
    [toPass, { tx: lx(toPass) - 20, d: 196, az: -23 }],
  ]);
  // « …pile quand le ballon part »: a cut on the passer, a few frames before « pile », from 7 m (never close on the
  // ball between his feet), pushed to the contact — the 10-m flight back from the line left the frame empty at 15.9 s
  const PASSC = { ...PASSA, d: 720, el: 12, ...P };
  cut(toPass, SET.STADE, PASSC, { fx: CONTACT_BALL[0], fy: 11, fz: CONTACT_BALL[2], fs: 160 });
  path([
    [toPass, PASSC],
    [t.part, PASSA],
    [t.tobench, VIEW.pass],
  ], { to: "rest" });
  // « Le ballon arrive. »
  light(t.toscene + 0.1, 0.9, [bi(t.arrive + 0.4).tx, 11, bi(t.arrive + 0.4).tz], 400);
  tag("chip-passeur", SA.passer, -220, -170, [[t.arrive - 0.2, toDef - 0.12]]);
  // « Devant, la ligne de défense. » (the light stands on the line from the cut at toDef)
  st(t.defense - 0.35, 0.7, { sweep: 0.6 }, "sine.inOut");
  tag("chip-defense", SA.line, -120, -300, [[t.defense - 0.05, t.coequipier - 0.3]]);
  // « Ton coéquipier est à sa hauteur. » (chip-mate, above)
  light(t.coequipier - 0.2, 0.8, [-250, 80, -130], 600);
  // « Ta tâche : dire s'il la dépasse… »
  light(t.tache - 0.2, 0.7, [-180, 10, -110], 300);
  tag("chip-ligne", null, 96, 470, [[t.tache + 0.1, t.depasse + 0.45]]);
  // « …pile quand le ballon part. » — the contact, then the frozen instant
  // (the light stands on the contact from the cut at toPass)
  st(t.part, 0.07, { squash: 0.45 }, "power3.out");
  punch(t.part, 0.06);
  st(t.part, 0.35, { heart: 1.6 }, "power2.out");
  st(t.alors - 0.2, 0.7, { heart: 1.4 }, "sine.inOut");
  st(t.part + 0.2, t.tobench - t.part - 0.3, { xray: 0.6, fs: 70 }, "sine.inOut");
}
