// 02 · AUTOPSIE (suite) — the principle and the rest, from « Pourquoi ça marche ? » to « …n'a pas bougé »
// (principe − 0.12 → tozero). docs/067-actes.md › acte2b.js, docs/067-actes-maj.md, journal docs/journal/067-acte2b.md.
//
// THE PRINCIPLE IS SHOWN ON THE STREET, from behind your car, sun in our back (it lights your car's tail and throws its
// shadow ahead): your car big at the bottom, your lane running up to the pedestrian standing on the line (signal).
//   « la distance » the measure draws from your bumper to his feet · « ta vitesse » the second label beside it (the
//   header reads 50) · « le temps » the header's clock wakes up and counts down (drive / 13.9) · « Il le compare » the
//   19 m band unrolls from the bumper and stops SHORT of him (all veille: there is still room) · « 19 mètres » the giant
//   figure, the camera tilted so the band and the pedestrian sit under it.
// THE REST, in three short shots on your rolling car: « Dès 20 » three-quarters behind — the speed passes 20 and the
//   radar's fan and the camera's cone wake up on « 20 » · « Elle n'agit que si toi » the car turns to glass round you ·
//   « Et ton pied… » the camera goes down to the footwell: the foot hovering beside the pedal, outlined on « bougé ».
// The (only) X-ray of the act: 43.8 → 47.69, two sentences; act 3 cuts back to the painted car.
// On screen the pedestrian is « PIÉTON », never « ENFANT » (no label on him here).
import { keyFigure } from "@kit/blocks.js";
import { STAGED, aim, onCar } from "./world.js";

const KMH_S = 50 / 3.6; // 13.9 m/s: the header's « avant le choc » is drive / KMH_S

/* ── the principle: the lane from behind your car (poses checked on .cache/planches/067/acte2b) ── */
const DR0 = 25, DR1 = 24; // your nose, metres before the line, over the principle (slow motion: 24 m > 19.3 m band, 4.7 m to spare)
const LANE = { tx: 40, ty: 0, tz: 2200, fov: 40, side: 0, roll: 0, drift: 0.2, dof: 0 };
const K0 = { ...LANE, tx: 0, ty: 70, tz: 100 * DR0 + 235, d: 950, az: -24, el: 18, shift: 0 }; // « Pourquoi ça marche ? » your car big
const K1 = { ...LANE, d: 2594, az: -7, el: 16.8, shift: -30 }; // « la distance »: the pedestrian between the two labels (x ≈ 450, y ≈ 570–630), the car above the captions
const K2 = { ...LANE, d: 2480, az: -4, el: 16.5, shift: -30 }; // « …le temps avant le choc »
const K4 = { ...LANE, tz: 2000, d: 3250, az: -1, el: 16.5, shift: -120 }; // « 19 mètres »: band and pedestrian under the figure
const K5 = { ...LANE, tz: 2000, d: 3150, az: 1.5, el: 16, shift: -125 };

/* ── the rest: tied to your rolling car (a pose per drive) ── */
const CHASE = (dr, daz = 0) => { const p = aim(onCar([0, 80, 0], dr), onCar([-480, 380, 760], dr), { fov: 34, shift: -200 }); return { ...p, az: p.az + daz, drift: 0, dof: 0 }; };
// retouche 07/12: the cabin and the footwell were close-ups (giant glass legs, « et ton pied… » unreadable at 270 px):
// the cabin is now acte1's wide three-quarters front (your whole glass car, you small inside), and the footwell the
// hook's side view (« Sans toi », 1.2 s): the whole cabin from the side, a touch behind, the pedal ringed, your foot
// short of it — the same picture as the hook, on purpose (planches retouche/a2c, a3)
const CABIN = (dr, k) => { const p = aim(onCar([-25, 82, -90], dr), onCar([-25 - 620 * k, 82 + 168 * k, -90 - 560 * k], dr), { fov: 34, shift: 40 }); return { ...p, drift: 0.15, dof: 0 }; };
// retouche 3 (07/12): the side view cut your head at the right edge and saw the ring edge-on — now the hook's new
// pose, from behind-left: the ring faces us, the leg and the still foot, you whole (planche retouche3/p1 « A1 C1 »)
const PEDAL = (dr, k) => { const p = aim(onCar([-38, 66, -45], dr), onCar([-38 - 560 * k, 66 + 180 * k, -45 + 300 * k], dr), { fov: 34, shift: -60, side: 70 }); return { ...p, drift: 0.15, dof: 0 }; };
const DC0 = 41, DC1 = 38.6, DC2 = 36.4; // chase, then cabin and footwell

export default function acte2b({ D, world }) {
  const { st, now, cut, shot, chip, punch } = D;
  const t = D.times({
    principe: "principe", distance: "principe:distance", vitesse: "principe:vitesse", temps: "principe:temps",
    compare: "principe:compare", arreter: "principe:t'arrêter", a50: "principe:50", n19: "principe:19",
    repos: "repos", n20: "repos:20", agit: "repos:n'agit", toi: "repos:toi", et: "repos:Et", bouge: "repos:bougé",
    tozero: "tozero",
  });
  const c0 = t.principe - 0.12; // acte2 hands over here (the control unit in close-up)
  const cR = t.repos - 0.12; //   the rest
  const cC = t.agit - 0.24; //    the cabin (« Elle n'agit… »)
  const end = t.tozero; //        act 3 cuts here

  /* ── « Pourquoi ça marche ? Le calculateur divise la distance par ta vitesse : le temps avant le choc. » ── */
  cut(c0, null, K0, {
    ...STAGED, drive: DR0, kmh: 50, ttc: -1, dive: 0, lamps: 0, clamp: 0, spray: 0.3, headlamps: 1, radar: 1, eye: 1,
    kid: 1, kidX: 150, kidZ: 0, kidYaw: 0, kidStep: 0, ball: 0, mood: 0, fx: 0, fy: 60, fz: 1300, fs: 2200,
  });
  st(c0, cR - c0, { drive: DR1 }, "none"); // the car creeps on (slow motion): the clock below counts it down
  shot(c0, t.distance - 0.1 - c0, K1, "sine.inOut", K0.d); // the pull-back reveals the lane before the measure draws
  shot(t.distance - 0.1, t.compare - t.distance, K2, "sine.inOut");
  st(t.distance, 0.6, { dist: 1 }, "power1.inOut"); // the measure: bumper → his feet
  chip("chip-distance", null, 96, 470, t.distance, t.temps - 0.14); // (same place as acte2: one placement per chip)
  chip("chip-vitesse", null, 560, 470, t.vitesse - 0.05, t.temps - 0.14);
  const ttcAt = (time) => (DR0 + (DR1 - DR0) * (time - c0) / (cR - c0)) / KMH_S;
  now(t.temps - 0.05, { ttc: ttcAt(t.temps - 0.05) }); // « le temps »: the header's clock wakes up…
  st(t.temps - 0.05, cR - t.temps + 0.05, { ttc: ttcAt(cR) }, "none"); // …and counts down with the car
  // retouche 07/12: off the bright parked cars of the top left (pale there, 36 s), down on the dark asphalt of the lane
  chip("chip-temps", null, 96, 800, t.temps, t.compare - 0.2);

  /* ── « Il le compare à ce qu'il faut pour t'arrêter : à 50, environ 19 mètres. » ── */
  st(t.compare, t.arreter + 0.12 - t.compare, { band: 1 }, "none"); // the band unrolls from the bumper, stops short of him
  shot(t.compare - 0.1, t.n19 - 0.75 - (t.compare - 0.1), K4, "sine.inOut"); // tilt: everything under the figure
  shot(t.n19 - 0.75, cR - (t.n19 - 0.75), K5, "sine.inOut");
  chip("chip-arret", world.sys.A.bandEnd, -420, -150, t.arreter - 0.04, t.a50 + 0.25);
  keyFigure(D.tl, { at: t.n19 - 0.15, hideAt: cR, value: 19, unit: "mètres", kicker: "Pour t'arrêter, à 50", tone: "veille" });

  /* ── « Dès 20 kilomètres-heure, elle guette les piétons. » ── */
  cut(cR, null, CHASE(DC0), {
    ...STAGED, drive: DC0, kmh: 14, ttc: -1, dive: 0, lamps: 0, clamp: 0, spray: 0.3, headlamps: 1, radar: 1, eye: 1,
    kid: 0, ball: 0, mood: 0, fx: 0, fy: 60, fz: 100 * DC0 + 235, fs: 900,
  });
  st(cR, cC - cR, { drive: DC1 }, "none");
  shot(cR, cC - cR, CHASE(DC1, 7), "none"); // tied to the car, a slow orbit on top
  st(cR, t.n20 - cR, { kmh: 20 }, "none"); // the speed reaches 20…
  st(t.n20, 0.45, { beam: 1, cone: 0.5 }, "power2.out"); // …and on « 20 » the radar's fan and the camera's cone wake up
  st(t.n20 + 0.3, cC - 0.1 - t.n20 - 0.3, { kmh: 50 }, "power1.inOut");
  keyFigure(D.tl, { at: t.n20 - 0.08, count: 0.12, hideAt: cC, value: 20, unit: "kilomètres-heure", kicker: "Elle guette dès", tone: "veille" });

  /* ── « Elle n'agit que si toi, tu ne réagis pas. » ── */
  cut(cC, null, CABIN(DC1, 1), { beam: 0, cone: 0, kmh: 50 });
  st(cC, end - cC, { drive: DC2 }, "none");
  st(t.agit, 0.45, { xray: 1 }, "power2.inOut"); // your car turns to glass round you
  const cFoot = t.et - 0.12;
  const driveAt = (time) => DC1 + (DC2 - DC1) * (time - cC) / (end - cC);
  shot(cC, cFoot - cC, CABIN(driveAt(cFoot), 0.93), "sine.inOut");
  chip("chip-dabord", null, 96, 470, t.toi - 0.05, cFoot - 0.1);

  /* ── « Et ton pied… n'a pas bougé. » ── */
  cut(cFoot, null, PEDAL(driveAt(cFoot), 0.95), {});
  shot(cFoot, end - cFoot, PEDAL(DC2, 0.86), "none"); // tied to the car: a slow push on the pedal
  st(cFoot + 0.15, 0.3, { pedalMark: 1 }, "power2.out"); // retouche 07/12: ringed from the cut (was on « bougé »): the pedal reads on « pied »
  chip("chip-pied", null, 96, 760, t.bouge - 0.04, end - 0.14);
  punch(t.bouge, 0.05, { up: 0.08, hold: 0.1, down: 0.25 });
}
