// 01 · MENACE — accroche, promesse, scene; 0 → tobench (13.56). Eight shots, a new one every 1.1 to 2.6 s (Merwan: « que ça
// choque les gens avec la qualité et le rythme »), each cut in a breath of the voice, each shot moving (D.path, never a
// still frame):
//   1  0     → 1.70  POSE0: your POV, the wipers ALREADY sweeping the wet glass, the orange brush rolling at the nose
//   2  1.70  → 2.85  « en plein lavage »: against the glass, a blade crossing right in front of the brush (raccord: the blade)
//   3  2.85  → 3.85  « Personne n'a touché »: your hands still on the rim (VIEW.hands), the stalk on AUTO; the header's
//                    « Balayages » ticks to 3 on « touché »
//   4  3.85  → 5.40  « Et les rouleaux peuvent les abîmer »: high over the nose, the brush in the foreground, the blades beyond
//   5  5.40  → 6.80  « Une lumière invisible »: the glass in section at the sensor, the beam's head zigzagging (beam 0 → 1)
//   6  6.80  → 9.18  « …les a lancés. Qui va les arrêter ? »: low on the bonnet, the parked blades leap toward the lens
//   7  9.18  → 10.95 « La brosse roule vers ton capot »: VIEW.bay (the whole bay), the clock starts, chip « La brosse »
//   8  10.95 → 13.56 « L'ordre vient de derrière ton rétroviseur »: ONE dive inside the cabin, from behind the mirror to the
//                    sensor in three quarters (the mirror fades as the camera passes it, the bay dims toward the autopsy)
// Why the dive is inside: from 10.9 s the top brush sits on the bonnet, in front of the glass — a dive from outside would go
// through its strips. From inside, the threat stays in the frame beyond the glass until the last second.
// The title card (hookTitle) holds the top slot until 5.0 s: shots 1–4 keep the subject under y ≈ 790 (shift < 0).
// Exit: the sensor seen close from the driver's side (az −58), mirror 0, bay 0.55 — act 2 cuts on VIEW.exploded (az −60).
import { setAct } from "@kit/overlay.js";
import { SET, POSE0, VIEW, STAGED } from "./world.js";

const T = (x, y, z) => ({ tx: x, ty: y, tz: z });
const P = { side: 0, roll: 0, drift: 0.3, dof: 0 };

/* ── the poses (planches .cache/planches/078/acte1/p1–p3) ── */
// 2 · against the glass beside the mirror's foot, looking out: the blades just beyond the glass, the brush behind them
// (retouche 15/12: VIEW.glass showed the brush alone at 2.2 — the blades sweep under its frame. Lower, from the passenger's
// side: the blade comes down across the beaded glass from its top (1.70) to its rest (2.27), the brush behind it)
const GLASS = { ...P, ...T(20, 112, -200), d: 150, az: 15, el: 2, fov: 58, shift: -120 };
// 3 · your hands on the rim, still, the stalk on AUTO at their right (VIEW.hands, CLOSE; voiture's journal: keep it short).
// (Tried from the bonnet through the glass, p3: dark on dark, and the bay's ceiling behind the header failed the contrast.)
const HANDS = { ...VIEW.hands, shift: -100 };
// 4 · high over the nose: the brush rolling in the foreground, the windscreen and its blades beyond
// (retouche 15/12: from over the nose the brush was an orange fringe and the blades unreadable at 270 px; outside, the
// brush stands between the lens and the glass. Your seat, wider than shot 1: the brush filling the glass beyond the
// mirror, the arms rising into it from the dashboard's edge on « abîmer »)
const ROLLERS = { ...P, ...T(0, 125, -150), d: 183, az: -6.3, el: -3.7, fov: 62, shift: -120 };
// 5 · the glass in section at the sensor, edge-on from the driver's side: the beam zigzags in the glass
const SECTION = { ...P, ...T(0, 131.9, -54.4), d: 16, az: -86, el: -6, fov: 36, shift: 0 };
// 6 · low on the bonnet, looking back up the glass: the parked blades at the lens's foot, the sensor's veille at the top
// (retouche 15/12: dark glass on the dark cabin. Turned round — a contre-jour: from the dashboard's top, the blades leap
// up out of their rest into the lit orange brush beyond the beaded glass, dark on bright)
// (retouche 2 du 15/12: from there the blades at the top of their stroke left the frame. Back to the driver's eye, a
// little lower: the blade stands up the glass across the lit brush, the mirror and the sensor's veille at the top)
const BONNET = { ...P, ...T(0, 118, -120), d: 150, az: -17, el: -3.5, fov: 58, shift: -60 };
// 8 · inside, behind the mirror (the sensor lit behind it, the brush beyond the glass) → the sensor in three quarters
// (az 8 → −66 measured 96 °/s in second 12: more than a quarter turn a second — the turn is now 52°, el 28°)
const MIRROR0 = { ...P, ...T(0, 126, -55), d: 95, az: -4, el: 4, fov: 46, shift: 0 };
const SENSOR34 = { ...T(-0.6, 130.6, -53.6), d: 30, az: -58, el: -22, fov: 34 };

export default function acte1({ D }) {
  const { st, shot, cut } = D;
  const t = D.times({
    lavage: "accroche:lavage", touche: "touche", abimer: "accroche:abîmer", lances: "lances", arreter: "arreter", arreterW: "promesse:arrêter",
    capot: "scene:capot", retro: "scene:rétroviseur", tobench: "tobench",
  });
  setAct(D.tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  // the cuts, each in a breath of the voice (docs/078-actes.md « Les souffles »), a few frames before its words
  const c2 = 1.70, c3 = 2.85, c4 = 3.85, c5 = 5.40, c6 = 6.80, c7 = 9.18, c8 = 10.95;

  /* ── the wipers: they go by themselves (« Balayages » counts them) ── */
  // 0.3 on frame 0 (already sweeping) → 3 on « touché »: the header ticks while your hands stay still
  st(0, t.touche, { wipe: 3 }, "none");
  // a blade crossing mid-glass on « abîmer », then parked (5) while the light does its work
  st(t.touche, t.abimer - t.touche, { wipe: 4.25 }, "none");
  st(t.abimer, 0.9, { wipe: 5 }, "sine.out");
  // « …les a lancés »: they leap, then keep sweeping (≈ 1.1 s a stroke) to the end of the act
  st(t.lances - 0.04, 0.6, { wipe: 5.3 }, "power2.in");
  // (retouche 2 du 15/12: the top of a stroke lands on 8.0 s — the blades stand up the glass there — then the same pace)
  st(t.lances + 0.56, 8.0 - t.lances - 0.56, { wipe: 5.5 }, "sine.out");
  st(8.0, t.tobench - 8.0, { wipe: 10.66 }, "none");

  /* ── 1 · the hook: POSE0, the camera already moving in ── */
  shot(0, c2, { ...POSE0, d: 226, el: 0.4 }, "none");

  /* ── 2 · « en plein lavage » ── */
  cut(c2, SET.SCENE, GLASS, { ...STAGED });
  D.path([[c2, GLASS], [c3, { d: 142, az: 11, el: 3 }]]);
  D.punch(t.lavage, 0.06);

  /* ── 3 · « Personne n'a touché » ── */
  cut(c3, SET.SCENE, HANDS, { ...STAGED });
  D.path([[c3, HANDS], [c4, { d: 64, az: 64, el: 22 }]]);

  /* ── 4 · « Et les rouleaux peuvent les abîmer » ── */
  cut(c4, SET.SCENE, ROLLERS, { ...STAGED });
  D.path([[c4, ROLLERS], [c5, { d: 170, az: -2, el: -3 }]]);
  D.punch(t.abimer, 0.06);

  /* ── 5 · « Une lumière invisible » : the beam in the glass ── */
  cut(c5, SET.SCENE, SECTION, { ...STAGED, coupe: 1, beam: 0 });
  st(c5 + 0.15, c6 - c5 - 0.2, { beam: 1 }, "none");
  D.path([[c5, SECTION], [c6, { d: 13.5, az: -80, el: -8 }]]);

  /* ── 6 · « …les a lancés. Qui va les arrêter ? » ── */
  cut(c6, SET.SCENE, BONNET, { ...STAGED });
  D.path([[c6, BONNET], [t.arreter, { d: 143, az: -12, el: -2.5 }], [c7, { d: 139, az: -10, el: -2 }]]);
  D.punch(t.arreterW, 0.06); // the word itself (8.20), not the cue on « Qui »

  /* ── 7 · « La brosse roule vers ton capot » : the clock runs in real time ── */
  // the bay whole, high from the exit's left corner (VIEW.bay, the set's best picture): a real change of scale after six
  // close shots — the gantry, the brush on the nose, the car under it. (VIEW.profile: the door mirror ate the frame, p3.)
  cut(c7, SET.SCENE, VIEW.bay, { ...STAGED });
  st(9.30, t.tobench - 9.30, { clock: -6 + (t.tobench - 9.30) }, "none");
  D.path([[c7, VIEW.bay], [c8, { d: 560, az: -150, el: 13 }]]);
  D.chip("chip-brosse", null, 96, 470, 9.45, c8 - 0.16);
  D.punch(t.capot, 0.06);

  /* ── 8 · « L'ordre vient de derrière ton rétroviseur » : one dive, behind the mirror ── */
  cut(c8, SET.SCENE, MIRROR0, { ...STAGED });
  D.path([
    [c8, MIRROR0],
    [t.retro, { ...T(-0.3, 129, -50), d: 58, az: -28, el: -9, fov: 40 }],
    [t.tobench, SENSOR34],
  ]);
  D.punch(t.retro, 0.05);
  st(t.retro + 0.16, 0.6, { mirror: 0 }, "sine.inOut"); // gone as the camera passes it
  st(t.retro + 0.3, t.tobench - t.retro - 0.3, { bay: 0.55, wet: 0.3, flood: 0.1 }, "sine.inOut"); // toward the autopsy
}
