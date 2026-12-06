// 01 · MENACE — from the first frame to « Alors… » (0 → ouvre). Plan: docs/067-actes.md › acte1.js, recalé by
// docs/067-actes-maj.md (the first frame is the chef's: in your lane, 30 cm off the road, 9 m past the child).
//
// THE HOOK, a flash-forward of the climax (0 → 4.38):
//   pile      POSE0: the child runs across inside its veille frame, your car dives behind him and stops on « pile »
//             (constant deceleration: power2.out on `drive` IS a falling speed), rebounds; he slows and turns to it
//   sans toi  a cut into the cabin, front-left low: on « Sans » the body turns to glass — you, the foot off the pedal,
//             the caliper clamped
//   enfant    a cut into the car's camera (`seen`): a flat silhouette crossing; the frame locks on « enfant »,
//             NO label (the screen never writes an age)
// THE PROMESSE: a cut, we rise over the street toward the sun, the parked cars light their sensors on « neuve »;
//   then a cut between the parked cars: a shape in the shade of the gap, the bag on the road, the camera turning
//   from one to the other (« quelqu'un… » / « sac »).
// THE SCENE (one rolling car, 40 → 24 m from the line, the camera tied to it):
//   above your bonnet down the street to the sun (the giant 50), the lens closes on the gap, the ball rolls out;
//   on « Derrière » the parked cars go glass: the raincoat behind them (nothing green on him: `kidX` > 160).
//   A cut into your cabin (glass): you, eyes on the dashboard; on « Elle » the camera pulls back to the front, and on
//   « si » the radar and the camera light (veille) — the two points in one frame.
//   « Trouve ce qui l'a vu »: a cut to your car stopped, whole, painted (HOME), a slow approach that lands ON
//   VIEW.front at `ouvre`: act 2 opens on that very pose.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { FIRST, POSE0, VIEW, STAGED, HOME, aim, onCar } from "./world.js";

/* ── the scene's rolling car: one straight line in time, every pose of the scene is tied to it ── */
const ROLL = { d0: 40, d1: 24 }; // metres before the line, from the scene's cut to the cut on « Trouve »

export default function acte1({ D }) {
  const { tl, st, now, shot, cut, path, chip, punch } = D;
  const t = D.times({
    choc: "choc", sans: "accroche:Sans", et: "accroche:Et", enfant: "accroche:enfant",
    promesse: "promesse", neuve: "promesse:neuve", comment: "promesse:Comment", quelqu: "promesse:quelqu", sac: "promesse:sac",
    scene: "scene", fifty: "scene:50", un: "scene:Un", roule: "scene:roule", garees: "scene:garées",
    derriere: "scene:Derrière", kid: "scene:enfant", toi: "scene:Toi", elle: "scene:Elle", si: "scene:si",
    trouve: "trouve", ouvre: "ouvre",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* the cuts: a few frames before the sentence that calls them */
  const cCabin = t.sans - 0.12;
  const cEye = t.et - 0.12;
  const cFleet = t.promesse - 0.12;
  const cShapes = t.comment - 0.12;
  const cScene = t.scene - 0.12;
  const cInside = t.toi - 0.12;
  const cFront = t.trouve - 0.12;

  /* ══ 0 → cCabin · « Ta voiture pile. » — POSE0 ══ */
  const HALT = 3.0;
  const stopAt = t.choc + 0.3; // the car is still on « pile » + 0.3
  st(0, stopAt, { drive: HALT, kmh: 0, fz: 100 * HALT + 200 }, "power2.out"); // a constant deceleration
  st(stopAt - 0.04, 0.22, { dive: -0.3 }, "power2.out"); // the nose comes back up past level…
  st(stopAt + 0.18, 0.55, { dive: 0 }, "sine.inOut"); //    …and settles
  st(stopAt - 0.25, 0.4, { spray: 0 }, "power1.out");
  // the child: still running when the car dives, he slows, stops and turns to it (no foot slides: the stride
  // follows the distance run)
  st(0, stopAt + 0.15, { kidX: FIRST.kidX - 46 }, "power1.out");
  st(stopAt - 0.35, 0.5, { kidStep: 0 }, "sine.inOut");
  st(stopAt - 0.2, 0.55, { kidYaw: 70 }, "sine.inOut");
  st(0, cCabin + 1.4, { ballX: FIRST.ballX - 150 }, "none"); // the ball rolls on across the foreground
  shot(0, cCabin, { d: POSE0.d * 0.93, az: POSE0.az - 1.5 }, "none", POSE0.d); // a slow push, still running at the cut
  punch(t.choc, 0.06);

  /* ══ cCabin → cEye · « Sans toi. » — your cabin, the body to glass on « Sans » ══ */
  // front-left, low: you seated, your legs to the pedals, the front wheel and its caliper (checked: planche e1, « B »)
  // retouche 07/12: wider and from the side, a touch behind — the whole glass cabin, you smaller, the head under the
  // title-card, the foot short of the pedal (its signal ring rises with the glass) — planche retouche/a1b « E »
  // retouche 3 (07/12): the side view saw the pedal's ring edge-on (it faces the seat): unreadable at 270 px. Now from
  // behind-left (az ≈ −62): the ring faces us, the leg and the foot short of it, you whole on the right, the head under
  // the title, the picture pushed 70 px left off TikTok's buttons (planche retouche3/p1 « A1 C1 »)
  const cabinHook = (k) => aim(onCar([-38, 66, -45], HALT), onCar([-38 - 560 * k, 66 + 180 * k, -45 + 300 * k], HALT), { fov: 34, shift: -60, side: 70 });
  cut(cCabin, null, cabinHook(1), {
    ...STAGED, drive: HALT, kmh: 0, lamps: 1, clamp: 1, spray: 0, kid: 1, ball: 1, box: 0, radar: 0, eye: 0,
    fx: 0, fy: 80, fz: 100 * HALT + 200, fs: 600, mood: 1,
  });
  shot(cCabin, cEye - cCabin, { ...cabinHook(0.94), az: cabinHook(0.94).az + 4 }, "none");
  st(t.sans - 0.04, 0.36, { xray: 1, pedalMark: 1 }, "power2.out");

  /* ══ cEye → cFleet · « Et elle ne sait pas que c'est un enfant. » — the car's eye, the frame on « enfant » ══ */
  const EYE_V = { ...VIEW.camView, fov: 40, drift: 0.2 }; // wider than VIEW.camView: the silhouette ≈ 30 % of the height, its frame whole
  cut(cEye, null, EYE_V, {
    ...STAGED, xray: 0, seen: 1, drive: HALT, kmh: 0, dive: 0, lamps: 1, clamp: 1, spray: 0,
    kid: 1, kidX: 165, kidZ: 0, kidYaw: 0, kidStep: 1, ball: 0, box: 0, radar: 1, eye: 1,
    fx: 120, fy: 60, fz: 0, fs: 700, mood: 1,
  });
  st(cEye, cFleet - cEye + 0.1, { kidX: 90 }, "none"); // he crosses the eye's field, from the gap side
  shot(cEye, cFleet - cEye, { d: EYE_V.d * 0.94 }, "none", EYE_V.d);
  st(t.enfant - 0.1, 0.18, { box: 1 }, "power2.out");

  /* ══ cFleet → cShapes · « Depuis juillet, toute voiture neuve doit en être capable. » ══ */
  // along the row of parked cars on the right, toward the sun (checked: planche e1, « E »), then we rise over it
  const FLEET_LOW = { ...aim([220, 60, 900], [-120, 260, -1300], { shift: 60 }), drift: 0 };
  const FLEET_HIGH = { ...aim([230, 50, 800], [-40, 440, -1150], { shift: 60 }), drift: 0 };
  cut(cFleet, null, FLEET_LOW, {
    ...STAGED, ttc: -1, kmh: 0, drive: 40, dive: 0, lamps: 0, clamp: 0, spray: 0, kid: 0, ball: 0,
    radar: 0, eye: 0, fx: 0, fy: 0, fz: 600, fs: 3000, mood: 0,
  });
  shot(cFleet, cShapes - cFleet, FLEET_HIGH, "none");
  st(t.neuve - 0.12, 0.45, { fleet: 1 }, "power2.out");
  chip("chip-neuves", null, 96, 470, t.promesse + 0.18, cShapes - 0.14);

  /* ══ cShapes → cScene · « Comment sait-elle que c'est quelqu'un… pas un sac ? » — face to face ══ */
  const SH = VIEW.shapes;
  cut(cShapes, null, { ...SH, az: SH.az - 4, drift: 0 }, {
    ...STAGED, ttc: -1, kmh: 0, drive: 40, dive: 0, lamps: 0, clamp: 0, spray: 0,
    kid: 1, kidX: 250, kidZ: 0, kidYaw: 0, kidStep: 0, ball: 0, bag: 1,
    fx: 190, fy: 50, fz: -40, fs: 500, mood: 1,
  });
  path([
    [cShapes, { ...SH, az: SH.az - 4, drift: 0 }],
    [t.quelqu, { tx: SH.tx + 25, tz: SH.tz + 10, az: SH.az + 2 }], // on the shape in the gap
    [t.sac, { tx: SH.tx - 25, tz: SH.tz - 25, az: SH.az + 8, d: SH.d * 0.94 }], // then on the bag
    [cScene, { az: SH.az + 10, d: SH.d * 0.92 }],
  ]);

  /* ══ cScene → cInside · « Rue mouillée, à 50. Un ballon roule… Derrière lui, un enfant court. » ══ */
  const rollAt = (time) => ROLL.d0 + ((ROLL.d1 - ROLL.d0) * (time - cScene)) / (cFront - cScene);
  const bonnet = (time, fov, x = 200) => aim([x, 30 + (x - 200) / 4, 0], [0, 175, 100 * rollAt(time) + 120], { fov, shift: 40 });
  cut(cScene, null, bonnet(cScene, 26), {
    ...STAGED, ttc: -1, kmh: 50, drive: ROLL.d0, dive: 0, lamps: 0, clamp: 0, spray: 1, headlamps: 1,
    kid: 1, kidX: 345, kidZ: 0, kidYaw: 0, kidStep: 0, ball: 1, ballX: 240, radar: 0, eye: 0,
    fx: 150, fy: 60, fz: 1400, fs: 2600, mood: 1,
  });
  st(cScene, cFront - cScene, { drive: ROLL.d1 }, "none");
  path([
    [cScene, bonnet(cScene, 26)],
    [t.un, bonnet(t.un, 20)],
    [t.garees, bonnet(t.garees, 9, 170)], // the long lens closes on the gap: the ball ≈ 25 px at 270
    [cInside, bonnet(cInside, 8, 255)], //   …and on what runs behind it
  ]);
  keyFigure(tl, { at: t.fifty - 0.15, hideAt: t.roule + 0.3, value: 50, unit: "kilomètres-heure", kicker: "Rue mouillée", tone: "signal" });
  st(t.roule - 0.2, t.garees - t.roule + 0.4, { ballX: 100 }, "sine.out"); // the ball comes out of the gap
  st(t.derriere - 0.06, 0.4, { parkedXray: 1 }, "power2.out"); // through the parked cars…
  st(t.derriere - 0.1, 0.3, { kidStep: 1 }, "power2.out");
  st(t.derriere - 0.1, cInside - t.derriere + 0.1, { kidX: 290 }, "none"); // …the raincoat runs (nothing green: > 160)
  punch(t.kid, 0.06);

  /* ══ cInside → cFront · « Toi, tu n'as rien vu… Elle, si. » — the cabin in glass, rolling ══ */
  const inCar = (time, at, from, extra) => aim(onCar(at, rollAt(time)), onCar(from, rollAt(time)), { fov: 34, shift: 60, ...extra });
  // retouche 07/12: ONE wide three-quarters front-left on your glass car, a slow push (the CAB → SENS swing in 0.6 s
  // read as a jolt at 17.7 s, and you filled the frame): you inside, small, and the grille and the windscreen's top
  // where the radar and the camera light on « si » (planche retouche/a1 « insideW »)
  const WIDE = (time, k) => inCar(time, [-25, 82, -90], [-25 - 620 * k, 82 + 168 * k, -90 - 560 * k], { shift: 40 });
  cut(cInside, null, WIDE(cInside, 1), {
    ...STAGED, ttc: -1, kmh: 50, xray: 1, driver: 1, parkedXray: 0, spray: 0, lamps: 0, clamp: 0, dive: 0,
    kid: 1, kidStep: 0, ball: 1, radar: 0, eye: 0, fx: 0, fy: 80, fz: 100 * rollAt(cInside) + 235, fs: 700, mood: 1,
  });
  st(cInside, cFront - cInside, { fz: 100 * ROLL.d1 + 235 }, "none"); // the light rides with the car
  const mid = (cInside + cFront) / 2;
  path([
    [cInside, WIDE(cInside, 1)],
    [mid, WIDE(mid, 0.95)],
    [cFront, WIDE(cFront, 0.9)],
  ]);
  st(t.toi, cFront - t.toi, { ballX: 30 }, "none");
  st(t.si - 0.08, 0.3, { radar: 1, eye: 1 }, "power2.out");
  st(t.si - 0.04, 0.4, { beam: 0.7, cone: 0.7 }, "power2.out"); // what they see: the fan, the cone (both stop short of the gap)

  /* ══ cFront → ouvre · « Trouve ce qui l'a vu. » — your car stopped, whole, painted; land on VIEW.front ══ */
  cut(cFront, null, { ...VIEW.front, d: VIEW.front.d * 1.12, az: VIEW.front.az - 5 }, { ...HOME, ttc: -1, headlamps: 1 });
  shot(cFront, t.ouvre - cFront, VIEW.front, "sine.out", VIEW.front.d * 1.12);
  void now;
}
