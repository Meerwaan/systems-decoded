// 01 · MENACE — the hook, the promise, the scene (0 → tobench 21,66). Six cuts since the retouche of 22/11 (the
// long moves over the cockpit, back to the tanks and under the wing crossed propeller discs and black frames).
//
// 0 → 4,2 · ON YOUR BOAT (POSE0, a long lens): the Canadair comes at you at its real speed out of the burning evening,
// levelling a wing; the camera rides your boat (onMap: it moves with the sea), the lens opening slowly; on « l'eau »
// the hull digs in, the sheets of spray burst, and the slow motion starts — the plane keeps sliding, nothing brakes.
// CUT 1 · ITS FLANK: a low travelling along the left side, closing on the step while the scoops drink (« avale »).
// CUT « Toi » · FROM YOUR BOAT, behind you at the helm: your boat big, the plane coming at it down the run.
// CUT 2 · IN FRONT, HIGH, LOOKING BACK: the plane, the hill burning behind it. « Devant » : the camera pulls back down
// the run toward your boat — the 400 m draw themselves between you and the plane — and settles on your boat in the
// middle of them. CUT « Douze secondes pour lui » · the belly from behind-left-high, the tanks glowing on « ventre ».
// CUT « Toi, moitié moins » · your boat again, the same frame, the plane twice as close. CUT · the time stops (the run
// freezes, the spray hangs) while the camera turns round the step to VIEW.belly, where act 2 cuts to the bench.
import { setAct } from "@kit/overlay.js";
import { POSE0, FIRST, VIEW, HANDOFF, MAPVIEW, onMap, mapToWorld, BOAT, WATER } from "./world.js";

const D2R = Math.PI / 180;
/** A pose from where the camera stands (`cam`), what it looks at (`look`), and how far down that line it aims
 *  (`dist`: a near aim point keeps the moves before and after it close to the plane). Scene cm. */
const aim = (cam, look, dist, extra = {}) => {
  const v = [look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]];
  const L = Math.hypot(v[0], v[1], v[2]);
  const u = v.map((x) => x / L);
  const D = dist ?? L; // (null: aim at `look` itself)
  return {
    tx: cam[0] + u[0] * D, ty: cam[1] + u[1] * D, tz: cam[2] + u[2] * D, d: D,
    az: Math.atan2(-u[0], -u[2]) / D2R, el: Math.asin(-u[1]) / D2R, side: 0, roll: 0, drift: 0.3, dof: 0, ...extra,
  };
};

/* ── the poses (scene cm: the plane at the origin, nose −z; az 0 behind it, −90 its left flank, ±180 in front) ── */
const P = { side: 0, roll: 0, drift: 0.3, dof: 0 };
// the flank, a low travelling from three-quarter rear-left to abeam: it closes on the step while the scoops drink
// (« avale ») and opens again (retouche 22/11: FLANK1 d 5600 → 4700, FLANK2 az −88 → −86 — 4,5–7 s read as still)
const FLANK0 = { ...P, tx: 0, ty: 200, tz: -150, d: 6800, az: -114, el: 4, fov: 32, shift: 130 };
const FLANK1 = { tx: 0, ty: 170, tz: -100, d: 4700, az: -100, el: 3, fov: 32, shift: 120 };
const FLANK2 = { tx: 0, ty: 180, tz: -200, d: 5900, az: -86, el: 4, fov: 32, shift: 130 };
// « Toi » (twice): from your boat, behind you at the helm — your boat big in front, the plane coming at it down the
// run, the hill burning behind it (a MAP pose: through onMap, the camera rides the sea with your boat)
const BOATV = { ...MAPVIEW.overBoat, shift: 400 };
// the hill: in front of the plane, high, looking back — the plane at the bottom, the hill burning behind it
const HILL0 = { ...P, tx: 0, ty: 300, tz: 0, d: 7000, az: 177, el: 4, fov: 36, shift: -200 };
const HILL1 = { d: 6200, az: 172, el: 3.5 }; // (el 7 lifted the burning ridge under the header by 12,1 s: relecture 12,22)
// « Douze secondes pour lui… son ventre » : the whole hull from its left side, a little behind, a push toward the
// tanks glowing as they fill (from behind-left-high, d 2600, the wing's glass filled the frame: relecture 17,5 s)
const TANKS0 = { ...P, tx: 0, ty: 120, tz: -155, d: 4400, az: -84, el: 8, fov: 30, shift: 120 };
const TANKS = { ty: 70, d: 3200, az: -80, el: 16 };
const TANKS1 = { d: 3000, az: -77, el: 18 };
// « Toi, moitié moins » : under the left wing at the water, your boat ahead (a long lens)
// (x −900, y 150: from −700, 170 the left propeller's disc veiled the top half grey — retouche 22/11 b, 19,3 s)
const LOW = [-900, 150, 300];
// the time stops: round the step to act 2's picture
const ROUND = { tx: -100, ty: 115, tz: -100, d: 1050, az: -62, el: 0, fov: 30, shift: 120 };
const BELLY = { ...VIEW.belly };

export default function acte1({ D, world }) {
  const { tl, st, shot, cut, path, chip, punch } = D;
  const A = world.plane.A;
  const C = world.cote.A;
  const t = D.times({
    avion: "accroche:avion", choc: "choc", touch: "touch", poser: "poser", accrocheEnd: "accroche$",
    promesse: "promesse", avale: "avale", tonnes: "tonnes1", arreter: "arreter", toi1: "promesse:Toi", combien: "combien1",
    promesseEnd: "promesse$", scene: "scene", colline: "scene:colline", brule: "brule", devant: "devant", quatre: "scene:quatre", metres: "metres",
    raser: "raser", bateau: "scene:bateau", milieu: "milieu", secondes: "secondes", ventre: "ventre", toi2: "scene:Toi",
    moitie: "moitie", sceneEnd: "scene$", alors: "ouvre", tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* ── the run: the story's speed to the touch, then the slow motion, then the time stops ── */
  const slowAt = t.toi2; //            the run starts to brake
  const freezeAt = t.sceneEnd + 0.3; // …and holds (« le temps suspendu »)
  const v = (2 * HANDOFF.run) / (2 * (slowAt - t.touch) + (freezeAt - slowAt)); // ≈ 6 m of run per film second
  const runAt = (time) => {
    if (time <= t.touch) return -90 + (90 * time) / t.touch;
    if (time <= slowAt) return v * (time - t.touch);
    const u = Math.min(1, (time - slowAt) / (freezeAt - slowAt));
    const r1 = v * (slowAt - t.touch);
    return r1 + (HANDOFF.run - r1) * (1 - (1 - u) * (1 - u)); // power2.out
  };
  st(0, t.touch, { run: 0, alt: HANDOFF.alt, pitch: HANDOFF.pitch }, "none");
  st(t.touch, slowAt - t.touch, { run: runAt(slowAt), water: runAt(slowAt) / WATER.run }, "none");
  st(slowAt, freezeAt - slowAt, { run: HANDOFF.run, water: HANDOFF.water }, "power2.out");
  /** your boat (its middle, at a standing man's chest) where it stands in the scene at `time` */
  const boatAt = (time, y = 150) => mapToWorld(BOAT.x, y, BOAT.z, runAt(time), 0, HANDOFF.alt);
  /** a shot held FROM your boat (`pose` in map cm): the camera rides the sea exactly — the run's own curve (it brakes
   *  after slowAt) is the ease, so nothing slides under it */
  const ride = (t0, t1, pose) => {
    const r0 = runAt(t0);
    const r1 = runAt(t1);
    shot(t0, t1 - t0, onMap(pose, r1, 0, HANDOFF.alt), (u) => (runAt(t0 + u * (t1 - t0)) - r0) / (r1 - r0));
  };

  /* ═════════ « Un avion fonce sur ton bateau. Il touche l'eau… sans se poser. » — on your boat ═════════ */
  const cut1 = t.promesse - 0.16; // in the breath, a few frames before « En douze secondes »
  // the camera PUSHES off your bow toward the plane (retouche 22/11 b: qa 0,5 in the first half-second): fast from
  // image 1, 35 m of sea crossed and 5 m toward the axis by the touch, slowing; the lens opens late so the plane goes
  // ≈ 50 % → 56 % (0,35 s) → 61 % (0,95) → 65 % of the width at the touch. tz and ty stay on the sea's straight line
  // (keys on a line: the path keeps it straight). Image 0 is POSE0 itself.
  const altAt = (time) => FIRST.alt + ((HANDOFF.alt - FIRST.alt) * time) / t.touch;
  const PUSH = [[0.35, 0.5, 20], [0.95, 0.82, 20.6], [1.75, 0.96, 23], [t.touch, 1, 26.5]]; // [time, push, fov]
  const { tx: PX, d: PD } = MAPVIEW.prow;
  const pushAt = (k, fov, time) => onMap({ ...MAPVIEW.prow, tx: PX - 527 * k, d: PD - 3500 * k, fov }, runAt(time), 0, altAt(time));
  path([[0, POSE0], ...PUSH.map(([time, k, fov]) => [time, pushAt(k, fov, time)])]);
  // after the touch it rides the sea from there, the lens opening on the spray
  shot(t.touch, cut1 - t.touch, pushAt(1, 30, cut1), "none");
  // the pilot levels a wing on the way in: the plane itself moves from image 1 (bank 0 at 0: image 0 untouched)
  st(0, 0.65, { bank: -6 }, "power2.out");
  st(0.65, 1.35, { bank: 0 }, "sine.inOut");
  chip("chip-canadair-a", A.cockpit, -230, -150, t.avion, t.touch - 0.25);
  punch(t.choc, 0.06);
  // « l'eau » : the hull digs in, the sheets of spray burst, the wake starts
  st(t.touch, 0.15, { spray: 1 }, "power2.out");
  st(t.touch, 1.2, { wake: 1 }, "sine.out");
  chip("chip-gerbe-a", A.step, -330, 40, t.touch + 0.1, cut1 - 0.12);
  punch(t.poser, 0.05, { up: 0.08, hold: 0.12, down: 0.35 });

  /* ═════════ « En douze secondes, il avale environ six tonnes d'eau. Sans s'arrêter. » — its flank ═════════ */
  const cut2 = t.scene - 0.17;
  // (no `run` nor `water` here: the tweens 2,60 → 19,02 carry them — a cut that put them back froze them on any seek
  // from 0 and started the brake at 19,02 from 49 m instead of 101: ton bateau out of frame at 19,3 in `look`)
  const seaState = { alt: HANDOFF.alt, pitch: HANDOFF.pitch, spray: 1, wake: 1, scoops: 1 };
  cut(cut1, null, FLANK0, seaState);
  st(t.avale - 0.1, 0.7, { intake: 1 }, "sine.out"); // the water rushes up the ducts on « avale »
  chip("chip-eau-a", null, 96, 470, t.tonnes - 0.16, t.arreter + 0.45);
  punch(t.arreter, 0.06);
  const cutToi = t.toi1 - 0.15; // a few frames before « Toi »
  path([
    [cut1, FLANK0],
    [t.avale + 0.4, FLANK1],
    [cutToi - 0.02, FLANK2],
  ]);
  // « Toi, tu t'écartes de combien ? » : CUT to your boat, the plane coming at it (the old move over the cockpit
  // crossed a propeller disc and ended on black — qa 8,5 s heurté, relecture 9,0 s)
  cut(cutToi, null, onMap(BOATV, runAt(cutToi), 0, HANDOFF.alt));
  ride(cutToi, cut2, { ...BOATV, ty: 200, fov: 27.5 }); // (the camera sinks 1 m: your boat rises off the subtitles)
  chip("chip-bateau-a", C.boat, 40, -120, t.combien, cut2 - 0.12);
  punch(t.combien, 0.06);

  /* ═════════ « Derrière lui, la colline brûle. Devant, quatre cents mètres… ton bateau au milieu. » ═════════ */
  cut(cut2, null, HILL0, { ...seaState, intake: 1 });
  chip("chip-colline-a", C.fire, 100, 80, t.colline, t.devant - 0.45); // gone before the crane swings it
  punch(t.brule, 0.06);
  st(t.quatre, t.raser - t.quatre, { strip: 1 }, "sine.inOut"); // the 400 m draw themselves on the sea
  chip("chip-mer-a", null, 96, 470, t.metres - 0.2, t.bateau - 0.1);
  chip("chip-bateau-a", C.boat, 40, -120, t.bateau, t.secondes - 0.3);

  /* ═════════ « Douze secondes pour lui, pour remplir son ventre. Toi, moitié moins. » … « Alors… » ═════════ */
  const cutTanks = t.secondes - 0.15; // a few frames before « secondes »
  const cutToi2 = t.toi2 - 0.12; //     …before « Toi »
  const cutR = t.sceneEnd + 0.05; //    in the silence after « moins »
  st(t.ventre - 0.7, 0.5, { litTanks: 0.7 }, "sine.out"); // the belly filling: the tanks glow
  chip("chip-ventre-a", A.tanks, -320, -60, t.ventre, cutToi2);
  punch(t.ventre, 0.06);
  chip("chip-toi-a", C.boat, -196, -250, t.toi2 + 0.04, t.sceneEnd - 0.1); // centred over you (the boat now mid-frame)
  // « Devant » : the camera pulls back down the run toward your boat (it was a crane that ended on a black frame and
  // one line at 14,3 s): the 400 m between you and the plane, the hill lit behind — then it settles on your boat
  const bR = boatAt(t.raser + 0.1, 100);
  const bM = boatAt(t.milieu, 100);
  const bE = boatAt(cutTanks - 0.02, 100);
  const onBoat = (b, extra) => ({ tx: b[0], ty: b[1], tz: b[2], az: 175, el: 16, shift: -150, ...extra });
  path([
    [cut2, HILL0],
    [t.devant - 0.6, HILL1],
    [t.raser + 0.1, aim([bR[0] - 50, 1100, bR[2] - 3500], [700, -833, bR[2] + 8500], 6000, { fov: 52, shift: 60 })],
    [t.milieu, onBoat(bM, { d: 3600, fov: 40 })],
    [cutTanks - 0.02, onBoat(bE, { d: 3300, fov: 38 })],
  ]);
  // « Douze secondes pour lui… son ventre » : CUT to the belly (the old move back from the boat crossed a propeller)
  cut(cutTanks, null, TANKS0, { strip: 0 }); // (the lines would cross the belly's picture)
  path([[cutTanks, TANKS0], [t.ventre, TANKS], [cutToi2 - 0.02, TANKS1]]);
  // « Toi, moitié moins. » : CUT back to your boat, the same frame as « Toi, tu t'écartes » — the plane twice as close
  // (the plane's eye: the lens that showed it at 8 % (fov 20) closed to 9, aimed where the run puts it — BOATV lost the
  // boat at 19,3 s only because the cuts 4,20 / 10,55 put `run` back: fixed at seaState)
  const toiPose = (time, fov) => aim(LOW, boatAt(time, 135), 2000, { fov, shift: 0 });
  cut(cutToi2, null, toiPose(cutToi2, 9), { litTanks: 0 });
  path([[cutToi2, toiPose(cutToi2, 9)], [cutR - 0.02, toiPose(cutR - 0.02, 8.4)]]);
  // the time stops: CUT under the plane, the camera turns round the step while the spray hangs, to act 2's picture
  cut(cutR, null, ROUND);
  st(cutR, 0.55, { seethru: 1 }, "sine.inOut"); // under the belly the sea turns to glass: the scoops in it
  path([[cutR, ROUND], [t.alors + 0.25, BELLY]], { from: "rest", to: "rest" });
}
