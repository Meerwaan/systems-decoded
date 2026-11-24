// 01 · MENACE — from the first frame to « Alors… » (0 → tobench). ONE cut in the act (the road).
//
// THE HOOK (POSE0 / FIRST, no cut at 0): under the phone in its holder, its screen, the road through the windscreen.
// It moves by its subject from frame 1: the blue dot glides off the road (`err` 0 → 0.25), and on « saute » it JUMPS
// into the field (`err` → 1 in 0.4 s). « Il a suffi d'un millionième de seconde » : the chip, and the camera rises
// along the phone towards the top of the windscreen, where THE satellite comes into the frame.
// THE PROMISE, in the same move: « Ton téléphone n'envoie rien… » — the rings stream DOWN from the satellite onto the
// phone, a marked one lands on it (nothing goes up); « il écoute des horloges, là-haut » — the camera pulls out of the
// car up the tunnel of rings (VIEW.up) and climbs to the satellite (VIEW.satSky): its bus goes X-ray, the clock beats
// inside. « Et on les règle trop lentes… exprès » — the ground clock beside it, both beating together, and on
// « lentes » the satellite's slows down a notch under the ground's.
// THE SCENE, one cut (a few frames before « De nuit ») : from the field, low, wide — the car on its road with its
// beams, the junction at the end of the road, the field in the foreground. Everything of the scene holds in that
// one frame (the junction is 95 m ahead: no frame from above holds it with the car): « Un carrefour » lights its two
// branches faintly (the T at the end of the beams), the header reads T−5,0 on « cinq » ; « Ton point bleu est dans le
// champ » puts the dot on the ground, in front of us, and the ditch goes signal between it and the road; « À gauche…
// ou à droite ? » lights one branch then the other. « Tout se joue dans ton téléphone » : the camera dives from the
// field through the car's glass onto the phone in its holder (VIEW.phone): act 2 cuts on the same phone, on the bench.
// Hand-over at tobench: eta 4.6, err 1, VIEW.phone.
import { setAct } from "@kit/overlay.js";
import { SET, STAGED, POSE0, VIEW } from "./world.js";

/* ── the poses ── */
// the hook, a breath closer
const HOOK1 = { ...POSE0, d: 37 };
// under the phone, looking up through the windscreen: the phone low, THE satellite at the top of the glass, the
// rings coming down round it (docs/journal/049-satellite.md, « hook » variant)
const SKY0 = { tx: 6, ty: 106, tz: -66, d: 46, az: -20, el: -38, fov: 56, shift: -320, side: 40, roll: 0, drift: 0, dof: 0 };
const SKY1 = { ...SKY0, d: 42, az: -24, el: -41 };
// out of the car up the rings, then the satellite: whole, then with its twin
const UP = VIEW.up;
const SAT = VIEW.satSky;
const SAT2 = { ...VIEW.satSky, d: 1380, az: -50, el: 7 };
// from the field, low and wide: the car and its beams, the ditch, the dot's place, the junction at the end of the road
const FIELD0 = { tx: 300, ty: 0, tz: -4000, d: 6250, az: 2.5, el: 7.6, fov: 66, shift: 200, side: -50, roll: 0, drift: 0.3, dof: 0 };
const FIELD1 = { ...FIELD0, d: 5860, az: 3.9, el: 7.4 };
// …the same camera, a long lens on the junction at the end of the beams (a zoom: nothing travels over the grid)
const TELE = { tx: 0, ty: 0, tz: -9900, d: 11745, az: 3.4, el: 3.7, fov: 12, shift: 0, side: 0, roll: 0, drift: 0.2, dof: 0 };
const TELE1 = { ...TELE, fov: 11 };
// …the lens open again: the dot in the field, the ditch between it and the road
const FIELD2 = { ...FIELD0, d: 5550, az: 3.4, el: 7.1, side: -120 };
// closer, from your right and behind: the front wheels that hesitate (« À gauche… ou à droite ? »)
const CAR = { tx: 0, ty: 80, tz: -150, d: 1180, az: 25.5, el: 10.7, fov: 40, shift: 120, side: 0, roll: 0, drift: 0.3, dof: 0 };
const CAR1 = { ...CAR, d: 1080, az: 27, el: 9.5 };
// the phone in its holder, from your right (act 2 cuts from here)
const PHONE = VIEW.phone;
// retouche 15/11: the dive in two (a push on the car, a cut onto the phone, a breath out of it)
const CAR2 = { ...CAR1, d: 760, az: 28, el: 8.5 };
const PHONE0 = { ...PHONE, d: 44, az: 33, el: 8 };

export default function acte1({ D }) {
  const { tl, st, now, shot, cut, chip, punch } = D;
  const t = D.times({
    saute: "saute", champ1: "choc", micro: "micro", promesse: "promesse", rien: "rien", il: "promesse:il",
    horloges: "horloges", et: "promesse:Et", lentes: "lentes", expres: "expres",
    scene: "scene", carrefour: "carrefour", cinq: "cinq", point: "scene:point", dans: "scene:le", champ: "champ",
    gauche: "gauche", droite: "droite", tout: "scene:Tout", tonphone: "tonphone", tobench: "tobench",
  });
  const toRoad = t.scene - 0.13; // the cut, a few frames before « De nuit »

  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* ── the story's clock: 6,0 → 5,0 on « cinq » → 4,6 at the bench (the road scrolls with it) ── */
  st(0, t.cinq, { eta: 5 }, "none");
  st(t.cinq, t.tobench - t.cinq, { eta: 4.6 }, "none");

  /* ── the hook: the dot glides off the road, then jumps into the field ── */
  st(0, t.saute, { err: 0.3 }, "none"); // retouche: linear, the dot glides from frame 1
  st(t.saute, 0.4, { err: 1 }, "power3.out");
  punch(t.champ1, 0.06);
  shot(0, 2.2, HOOK1, "sine.out");
  // « Il a suffi d'un millionième de seconde » : up along the phone, the satellite comes into the glass
  chip("chip-micro", null, 96, 470, t.micro, t.promesse - 0.1);
  shot(2.2, t.promesse - 2.2, SKY0, "sine.inOut");

  /* ── the promise: the rings come DOWN onto the phone; a marked one lands on it ── */
  st(t.promesse + 0.05, 0.8, { rings: 1 }, "sine.inOut");
  st(t.promesse + 0.05, t.rien + 0.2 - t.promesse, { w1: 1 }, "none");
  shot(t.promesse, t.il - 0.12 - t.promesse, SKY1, "sine.inOut");
  // « il écoute des horloges, là-haut » : out of the car up the tunnel of rings, and up to the satellite
  // retouche 15/11: a cut onto the tunnel of rings (no more flight through the car), then the climb
  cut(t.il - 0.12, SET.ROAD, UP, {});
  shot(t.il - 0.12, t.horloges + 0.75 - (t.il - 0.12), SAT, "sine.inOut", UP.d);
  st(t.horloges, 0.6, { satGlass: 1 }, "sine.inOut");
  // its clock beats (about once a second), from the moment the satellite is in the frame
  const beat0 = t.il;
  now(beat0, { beatSat: 0 });
  const satAtLentes = t.lentes - beat0; // one beat a second until « lentes »
  st(beat0, t.lentes - beat0, { beatSat: satAtLentes }, "none");
  st(t.lentes, toRoad - t.lentes, { beatSat: satAtLentes + 0.6 * (toRoad - t.lentes) }, "none"); // then slower
  // « Et on les règle trop lentes… exprès » : the ground clock beside it, in step, until « lentes »
  st(t.et, 0.5, { twin: 1 }, "sine.inOut");
  const gnd0 = t.et - beat0;
  now(t.et, { beatGnd: gnd0 });
  st(t.et, toRoad - t.et, { beatGnd: gnd0 + (toRoad - t.et) }, "none");
  shot(t.horloges + 0.75, toRoad - (t.horloges + 0.75), SAT2, "sine.inOut");
  chip("chip-orbite", null, 96, 470, t.lentes - 0.35, toRoad - 0.2);
  chip("chip-sol", null, 600, 470, t.lentes - 0.35, toRoad - 0.2);
  punch(t.lentes, 0.06);

  /* ── the scene: one cut, the field ── */
  cut(toRoad, SET.ROAD, FIELD0, { ...STAGED, err: 1 });
  shot(toRoad, t.carrefour - 0.2 - toRoad, FIELD1, "sine.inOut");
  // « Un carrefour, dans cinq secondes » : a long lens on the junction, its two branches lit — the T at the end of the beams
  st(t.carrefour - 0.1, 0.6, { branchL: 1, branchR: 1 }, "sine.inOut");
  shot(t.carrefour - 0.2, t.cinq + 0.1 - (t.carrefour - 0.2), TELE, "sine.inOut");
  shot(t.cinq + 0.1, t.point - 0.25 - (t.cinq + 0.1), TELE1, "sine.inOut");
  // « Ton point bleu est dans le champ » : the lens opens again on the dot, on the ground; the ditch goes signal
  shot(t.point - 0.25, t.champ + 0.2 - (t.point - 0.25), FIELD2, "sine.inOut");
  st(t.point - 0.2, 0.5, { branchL: 0.3, branchR: 0.3 }, "sine.inOut");
  st(t.point, 0.5, { dot: 1 }, "sine.out");
  st(t.dans, 0.5, { ditch: 1 }, "sine.inOut");
  punch(t.champ, 0.06);
  // « À gauche… ou à droite ? » : closer on the car, its wheels hesitate (and the branch you would take lights, far)
  cut(t.gauche - 0.3, SET.ROAD, CAR, {});
  shot(t.gauche - 0.3, t.tout - 0.1 - (t.gauche - 0.3), CAR1, "sine.inOut");
  st(t.gauche - 0.15, 0.55, { steer: 0.7, branchL: 1, branchR: 0.1 }, "sine.inOut");
  st(t.droite - 0.15, 0.6, { steer: -0.7, branchL: 0, branchR: 1 }, "sine.inOut");
  st(t.tout, 0.8, { steer: 0 }, "sine.inOut");
  // « Tout se joue dans ton téléphone » : the dive, through the glass onto the phone in its holder
  shot(t.tout - 0.1, t.tonphone - 0.12 - (t.tout - 0.1), CAR2, "sine.inOut");
  cut(t.tonphone - 0.12, SET.ROAD, PHONE0, {});
  shot(t.tonphone - 0.12, t.tobench - 0.3 - (t.tonphone - 0.12), PHONE, "sine.out");
}
